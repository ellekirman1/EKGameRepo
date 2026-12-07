const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');

function game(overrides = {}) {
  const elements = new Map();
  function element() {
    return {
      textContent: '', value: '', open: false, dataset: {}, children: [], handlers: {},
      classList: { add() {}, remove() {} }, style: { setProperty() {} },
      append(child) { this.children.push(child); }, replaceChildren() { this.children = []; },
      addEventListener(name, handler) { this.handlers[name] = handler; },
      showModal() { this.open = true; }, close() { this.open = false; }, focus() {}, animate(frames, options) { this.animation = { frames, options, cancelled: false };
        const animation = this.animation; return { cancel() { animation.cancelled = true; } }; }
    };
  }
  const cells = Array.from({ length: 64 }, element);
  const document = {
    documentElement: { lang: 'en' },
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, element());
      return elements.get(selector);
    },
    querySelectorAll() { return []; }, createElement: element, addEventListener() {}
  };
  document.querySelector('.game-grid').querySelectorAll = () => cells;
  let now = 1000, nextId = 0;
  const timers = new Map();
  const delays = new Map();
  const context = {
    window: { matchMedia: () => ({ matches: true }), addEventListener() {} }, document, Intl,
    localStorage: { getItem: () => null, setItem() {} },
    Date: { now: () => now }, Math: Object.create(Math),
    setTimeout(fn, delay) { timers.set(++nextId, fn); delays.set(nextId, delay); return nextId; },
    clearTimeout(id) { timers.delete(id); delays.delete(id); },
    setInterval(fn) { timers.set(++nextId, fn); return nextId; },
    clearInterval(id) { timers.delete(id); }
  };
  Object.assign(context, overrides);
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, 'questions.js'), 'utf8'), context);
  // Test-only access to the closure; the browser bundle exposes no debug API.
  const source = fs.readFileSync(path.join(root, 'snake.js'), 'utf8').replace('  reset();\n})();', `
    window.gameTest = {
      reset, tick, askQuestion, updateCountdown, moveHunter, finishQuestion, hunterInterval,
      state: () => ({ snake, hunter, mistakes, pendingGrowth, paused, dead, food, score, hunterElapsed, snitch, snitchElapsed }),
      setup: values => {
        if (values.snake) snake = values.snake;
        if (values.hunter) hunter = values.hunter;
        if ('food' in values) food = values.food;
        if ('snitch' in values) snitch = values.snitch;
        if ('score' in values) score = values.score;
        if ('mistakes' in values) mistakes = values.mistakes;
        if ('pendingGrowth' in values) pendingGrowth = values.pendingGrowth;
        if ('hunterElapsed' in values) hunterElapsed = values.hunterElapsed;
        if (values.direction) direction = directions[values.direction];
      }
    };
    reset();
  })();`);
  vm.runInContext(source, context);
  return { ...context.window.gameTest, questions: context.window.GuessitQuestions,
    elements, timers, context, advance: ms => { now += ms; },
    runTimeout(delay) {
      const entry = [...delays].find(([, ms]) => ms === delay);
      assert(entry, `Expected a timeout of ${delay}ms`);
      const [id] = entry;
      const fn = timers.get(id);
      timers.delete(id);
      delays.delete(id);
      now += delay;
      fn();
    }
  };
}

test('database high score loads, imports local best, and saves earned points', async () => {
  const requests = [];
  const storage = new Map([['guessit-username', 'Player'], ['guessit-highscore:growth-v1:Player', '3']]);
  const g = game({
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    fetch: async (url, options) => {
      requests.push({ url, ...JSON.parse(options.body) });
      return { ok: true, json: async () => ({ score: 7 }) };
    }
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(requests[0].score, 3);
  assert.equal(storage.get('guessit-highscore:growth-v1:Player'), '7');
  g.setup({ score: 7 });
  g.askQuestion();
  g.finishQuestion(true, 1);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(requests[1], { url: '/api/highscore', username: 'Player', score: 8 });
  assert.equal(storage.get('guessit-highscore:growth-v1:Player'), '8');
});

test('failed database saves keep the local score and show a retry message', async () => {
  const g = game({
    localStorage: { getItem: key => key === 'guessit-username' ? 'Player' : '4', setItem() {} },
    fetch: async () => { throw new Error('Offline'); }
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.match(g.elements.get('#score-sync-status').textContent, /has not synced/);
  g.askQuestion();
  g.finishQuestion(true, 1);
  assert.equal(g.state().score, 1);
});

test('math is 60%, rarity rounds are 20%, with no synonym or antonym rounds', () => {
  let math = 0, naming = 0;
  for (let i = 0; i < 100; i++) {
    const g = game();
    g.context.Math.random = () => (i + 0.5) / 100;
    const q = g.questions.create('en', 'Addition');
    if (q.numeric) math++;
    if (q.tiers) naming++;
    assert(!/synonym|antonym/i.test(q.title));
  }
  assert.equal(math, 60);
  assert.equal(naming, 20);
});

test('common and niche food/tool answers earn tiers 1–4, with invalid answers earning zero', () => {
  const g = game();
  for (const [roll, answers] of [[0.825, ['hammer', 'chisel', 'spokeshave', 'froe']],
    [0.875, ['pizza', 'sushi', 'gnocchi', 'khachapuri']]]) {
    g.context.Math.random = () => roll;
    const q = g.questions.create('en', 'Addition');
    answers.forEach((answer, i) => assert.equal(g.questions.growth(q, ` ${answer.toUpperCase()} `), i + 1));
    assert.equal(g.questions.growth(q, 'made up answer'), 0);
    assert.equal(q.duration, 5000);
    q.tiers.forEach((tier, i) => tier.forEach(answer => assert.equal(g.questions.growth(q, answer), i + 1)));
  }
});

test('wrong submissions resume play, spawn safely, and progressively strengthen hunter', () => {
  const g = game();
  g.askQuestion();
  g.elements.get('#math-answer').value = 'wrong answer';
  g.elements.get('#math-form').handlers.submit({ preventDefault() {} });
  assert.equal(g.state().dead, false);
  assert.equal(g.state().paused, false);
  assert.equal(g.state().mistakes, 1);
  assert.equal(g.state().hunter.length, 1);
  assert(g.hunterInterval() >= 1300);
  assert(!g.state().snake.some(s => s.row === g.state().hunter[0].row && s.col === g.state().hunter[0].col));
  const slow = g.hunterInterval();
  g.askQuestion();
  g.finishQuestion(false);
  assert.equal(g.state().mistakes, 2);
  assert(g.hunterInterval() < slow);
  g.moveHunter();
  g.moveHunter();
  assert.equal(g.state().hunter.length, 3);
});

test('an unanswered question ends the game without strengthening the hunter', () => {
  const g = game();
  g.askQuestion();
  g.advance(9000);
  g.updateCountdown();
  g.updateCountdown();
  g.elements.get('#math-form').handlers.submit({ preventDefault() {} });
  assert.equal(g.state().mistakes, 0);
  assert.equal(g.state().dead, true);
  assert.equal(g.elements.get('#math-dialog').open, false);
});

test('a submission at the deadline ends the game even before the countdown refreshes', () => {
  const g = game();
  g.context.Math.random = () => 0.825;
  g.askQuestion();
  g.elements.get('#math-answer').value = 'hammer';
  g.advance(5000);
  g.elements.get('#math-form').handlers.submit({ preventDefault() {} });
  assert.equal(g.state().dead, true);
  assert.equal(g.state().score, 0);
  assert.equal(g.state().mistakes, 0);
  assert.equal(g.elements.get('#math-dialog').open, false);
  assert.equal(g.elements.get('#death-dialog').open, true);
});

test('a niche answer grows exactly four distinct boxes over subsequent movement', () => {
  const g = game();
  g.context.Math.random = () => 0.825;
  g.setup({ snake: [{ row: 2, col: 2 }, { row: 2, col: 1 }, { row: 2, col: 0 }], food: null });
  g.askQuestion();
  g.elements.get('#math-answer').value = 'froe';
  g.elements.get('#math-form').handlers.submit({ preventDefault() {} });
  assert.equal(g.state().pendingGrowth, 4);
  assert.equal(g.state().score, 4);
  g.setup({ food: null });
  for (let i = 0; i < 4; i++) g.tick();
  assert.equal(g.state().snake.length, 7);
  assert.equal(g.state().pendingGrowth, 0);
  assert.equal(new Set(g.state().snake.map(s => `${s.row},${s.col}`)).size, 7);
});

test('hunter waits initially and does not move while a question is open', () => {
  const g = game();
  g.setup({ snake: [{ row: 4, col: 0 }], hunter: [{ row: 0, col: 0 }], mistakes: 1, food: null });
  const before = JSON.stringify(g.state().hunter);
  for (let i = 0; i < 5; i++) g.tick();
  assert.equal(JSON.stringify(g.state().hunter), before);
  g.askQuestion();
  g.tick();
  assert.equal(JSON.stringify(g.state().hunter), before);
  g.finishQuestion(true, 1);
  g.setup({ food: null });
  g.tick();
  assert.notEqual(JSON.stringify(g.state().hunter), before);
});

test('hunter aims ahead of blue instead of directly at its head', () => {
  const g = game();
  g.setup({ snake: [{ row: 4, col: 2 }, { row: 4, col: 1 }],
    hunter: [{ row: 2, col: 4 }], mistakes: 1, direction: 'ArrowRight', food: null });
  g.moveHunter();
  assert.equal(g.state().hunter[0].row, 3);
  assert.equal(g.state().hunter[0].col, 4);
  g.moveHunter();
  assert.equal(g.state().hunter[0].row, 4);
  assert.equal(g.state().hunter[0].col, 4);
});

test('collisions end the game in either direction', () => {
  const g = game();
  g.setup({ hunter: [{ row: 3, col: 5 }] });
  g.tick();
  assert.equal(g.state().dead, true);
  g.reset();
  g.setup({ snake: [{ row: 0, col: 0 }], direction: 'ArrowUp', hunter: [{ row: 0, col: 1 }], mistakes: 1 });
  g.moveHunter();
  assert.equal(g.state().dead, true);
});

test('growth prevents entering a tail cell that is not vacating', () => {
  const g = game();
  g.setup({ snake: [{ row: 2, col: 2 }, { row: 2, col: 3 }, { row: 3, col: 3 }, { row: 3, col: 2 }],
    direction: 'ArrowDown', pendingGrowth: 1 });
  g.tick();
  assert.equal(g.state().dead, true);
});

test('restart clears the hunter, growth, mistakes, score, and timers', () => {
  const g = game();
  g.askQuestion();
  g.finishQuestion(false);
  g.askQuestion();
  g.finishQuestion(true, 4);
  g.reset();
  const state = g.state();
  assert.equal(state.hunter.length, 0);
  assert.equal(state.mistakes, 0);
  assert.equal(state.pendingGrowth, 0);
  assert.equal(state.score, 0);
  assert.equal(state.snake.length, 3);
  assert.equal(state.paused, false);
  assert.equal(g.timers.size, 0);
});


test('score ten reveals the snitch with a three-second pause and gold burst, but no instant win', () => {
  const g = game();
  g.setup({ score: 9, hunter: [{ row: 0, col: 0 }], mistakes: 1 });
  g.askQuestion();
  g.finishQuestion(true, 1);
  const state = g.state();
  assert.equal(state.score, 10);
  assert(state.snitch);
  assert.equal(state.food, null);
  assert.equal(state.paused, true);
  assert.equal(state.dead, false);
  assert.equal(g.elements.get('#snitch-announcement').hidden, false);
  assert.equal(g.elements.get('#gold-burst').children.length, 48);
  assert(![...state.snake, ...state.hunter].some(s => s.row === state.snitch.row && s.col === state.snitch.col));
  const positions = JSON.stringify([state.snake, state.hunter, state.snitch]);
  g.tick();
  g.elements.get('#math-form').handlers.submit({ preventDefault() {} });
  g.updateCountdown();
  assert.equal(JSON.stringify([g.state().snake, g.state().hunter, g.state().snitch]), positions);
  assert.equal(g.state().dead, false);
  assert.equal(g.state().mistakes, 1);
  g.runTimeout(3000);
  assert.equal(g.state().paused, false);
  assert.equal(g.elements.get('#snitch-announcement').hidden, true);
  assert.equal(g.elements.get('#gold-burst').children.length, 0);
});

test('snitch moves exactly one adjacent square per two blue snake steps', () => {
  const g = game();
  g.context.Math.random = () => 0;
  g.setup({ snake: [{ row: 6, col: 0 }], food: null, snitch: { row: 0, col: 4 } });
  g.tick();
  assert.equal(g.state().snitch.row, 0);
  assert.equal(g.state().snitch.col, 4);
  g.tick();
  assert.equal(g.state().snitch.row, 1);
  assert.equal(g.state().snitch.col, 4);
  g.tick();
  assert.equal(g.state().snitch.row, 1);
  assert.equal(g.state().snitch.col, 4);
});

test('eating the snitch wins before it can move away', () => {
  const g = game();
  g.setup({ score: 10, snake: [{ row: 6, col: 0 }], food: null, snitch: { row: 6, col: 1 } });
  g.tick();
  assert.equal(g.state().dead, true);
  assert.equal(g.state().snitch, null);
  assert.equal(g.elements.get('#death-title').textContent, 'You won!');
  assert.equal(g.elements.get('#death-dialog').open, true);
  assert.equal(g.timers.size, 0);
});

test('restart during the announcement cancels the reveal timer and clears the snitch', () => {
  const g = game();
  g.setup({ score: 9 });
  g.askQuestion();
  g.finishQuestion(true, 4);
  g.reset();
  assert.equal(g.state().snitch, null);
  assert.equal(g.state().snitchElapsed, 0);
  assert.equal(g.state().paused, false);
  assert.equal(g.state().score, 0);
  assert(g.state().food);
  assert.equal(g.elements.get('#snitch-announcement').hidden, true);
  assert.equal(g.elements.get('#gold-burst').children.length, 0);
  assert.equal(g.timers.size, 0);
});

test('a snitch surrounded by snake segments waits instead of overlapping them', () => {
  const g = game();
  g.setup({ snake: [{ row: 6, col: 0 }], snitch: { row: 0, col: 0 }, food: null,
    hunter: [{ row: 1, col: 0 }, { row: 0, col: 1 }] });
  g.tick();
  g.tick();
  assert.equal(g.state().snitch.row, 0);
  assert.equal(g.state().snitch.col, 0);
});

test('open city and singer rounds reward all four rarity tiers and accept aliases', () => {
  const g = game();
  for (const [roll, prompt, answers] of [
    [0.925, 'Name a city.', ['London', 'Lisbon', 'Vaduz', 'Thimphu']],
    [0.975, 'Name a singer.', ['Taylor Swift', 'Hozier', 'Mitski', 'Vashti Bunyan']]
  ]) {
    g.context.Math.random = () => roll;
    const q = g.questions.create('en', 'Addition');
    assert.equal(q.prompt, prompt);
    assert.equal(q.duration, 5000);
    answers.forEach((answer, index) => assert.equal(g.questions.growth(q, answer), index + 1));
    q.tiers.forEach((tier, index) => tier.forEach(answer => {
      assert.equal(g.questions.growth(q, `  ${answer.toUpperCase()}  `), index + 1);
    }));
    assert.equal(g.questions.growth(q, 'made up answer'), 0);
  }
  const aliases = game();
  aliases.context.Math.random = () => 0.975;
  const singer = aliases.questions.create('en', 'Addition');
  assert.equal(g.questions.growth(singer, 'Beyoncé'), g.questions.growth(singer, 'Beyonce'));
  aliases.context.Math.random = () => 0.925;
  const city = aliases.questions.create('en', 'Addition');
  assert.equal(g.questions.growth(city, 'NYC'), g.questions.growth(city, 'New York City'));
});

test('growth points accumulate and crossing ten triggers the snitch without requiring ten answers', () => {
  const g = game();
  g.context.Math.random = () => 0.975;
  for (const [growth, expected] of [[1, 1], [3, 4], [4, 8]]) {
    g.askQuestion();
    g.finishQuestion(true, growth);
    assert.equal(g.state().score, expected);
    assert.equal(g.state().snitch, null);
  }
  g.askQuestion();
  g.finishQuestion(true, 4);
  assert.equal(g.state().score, 12);
  assert.equal(g.state().pendingGrowth, 12);
  assert(g.state().snitch);
  assert.equal(g.state().paused, true);
});

test('wrong answers award no growth points', () => {
  const g = game();
  g.setup({ score: 4 });
  g.context.Math.random = () => 0.925;
  g.askQuestion();
  g.elements.get('#math-answer').value = 'not a city';
  g.elements.get('#math-form').handlers.submit({ preventDefault() {} });
  assert.equal(g.state().score, 4);
  assert.equal(g.state().pendingGrowth, 0);
  assert.equal(g.state().mistakes, 1);
});


test('questions never repeat even after exhausting the bank or restarting', () => {
  const g = game();
  g.context.Math.random = () => 0;
  const seen = new Set();
  const mathTypes = new Set();
  for (let i = 0; i < 1200; i++) {
    if (i === 300) g.reset();
    const q = g.questions.create('en', 'Addition');
    assert(!seen.has(q.prompt), q.prompt);
    seen.add(q.prompt);
    if (q.numeric) {
      mathTypes.add(q.title);
      assert(g.questions.accepts(q, String(q.answer)));
      assert(!g.questions.accepts(q, String(q.answer + 1)));
      const [a, operator, b] = q.prompt.split(' ');
      const expected = { '+': () => +a + +b, '−': () => a - b,
        '×': () => a * b, '÷': () => a / b }[operator]();
      assert.equal(q.answer, expected);
    }
  }
  assert.equal(mathTypes.size, 4);
});

test('wrong answers flash red once and restarting clears the effect', () => {
  const g = game();
  g.askQuestion();
  g.finishQuestion(true, 1);
  assert.equal(g.elements.get('#wrong-answer-flash').animation, undefined);
  g.askQuestion();
  g.finishQuestion(false);
  const animation = g.elements.get('#wrong-answer-flash').animation;
  assert(animation.frames[0].opacity > 0 && animation.frames[0].opacity < 1);
  assert.equal(animation.frames[1].opacity, 0);
  assert.equal(animation.options.duration, 450);
  g.reset();
  assert.equal(animation.cancelled, true);
});
