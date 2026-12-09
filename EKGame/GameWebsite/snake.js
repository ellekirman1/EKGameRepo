(() => {
  const grid = document.querySelector('.game-grid');
  if (!grid) return;
  const cells = Array.from(grid.querySelectorAll('td'));
  const status = document.querySelector('#game-status');
  const restart = document.querySelector('#restart-game');
  const dialog = document.querySelector('#death-dialog');
  const deathTitle = document.querySelector('#death-title');
  const mathDialog = document.querySelector('#math-dialog');
  const mathForm = document.querySelector('#math-form');
  const answerInput = document.querySelector('#math-answer');
  const feedback = document.querySelector('#math-feedback');
  const countdown = document.querySelector('#question-countdown');
  const snitchAnnouncement = document.querySelector('#snitch-announcement');
  const wrongFlash = document.querySelector('#wrong-answer-flash');
  let wrongFlashAnimation = null;
  const goldBurst = document.querySelector('#gold-burst');
  const secondsFormat = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'unit', unit: 'second', unitDisplay: 'long'
  });
  const mathMessages = {
    en: ['Addition question', 'Your answer', 'Check answer', 'Not quite. Try again!', 'You won!'],
    'zh-Hans': ['加法题', '你的答案', '检查答案', '不太对，再试一次！', '你赢了！'],
    hi: ['जोड़ का सवाल', 'आपका उत्तर', 'उत्तर जाँचें', 'फिर से कोशिश करें!', 'आप जीत गए!'],
    es: ['Pregunta de suma', 'Tu respuesta', 'Comprobar', '¡Inténtalo de nuevo!', '¡Has ganado!'],
    ar: ['مسألة جمع', 'إجابتك', 'تحقق من الإجابة', 'حاول مرة أخرى!', 'لقد فزت!'],
    fr: ['Question d’addition', 'Votre réponse', 'Vérifier', 'Essayez encore !', 'Vous avez gagné !'],
    bn: ['যোগের প্রশ্ন', 'আপনার উত্তর', 'উত্তর যাচাই করুন', 'আবার চেষ্টা করুন!', 'আপনি জিতেছেন!'],
    pt: ['Questão de adição', 'Sua resposta', 'Verificar', 'Tente novamente!', 'Você ganhou!'],
    ru: ['Задача на сложение', 'Ваш ответ', 'Проверить', 'Попробуйте ещё раз!', 'Вы выиграли!'],
    ur: ['جمع کا سوال', 'آپ کا جواب', 'جواب چیک کریں', 'دوبارہ کوشش کریں!', 'آپ جیت گئے!']
  };
  const mathWords = mathMessages[document.documentElement.lang] || mathMessages.en;
  document.querySelector('#math-title').textContent = mathWords[0];
  document.querySelector('#answer-label').textContent = mathWords[1];
  document.querySelector('#submit-answer').textContent = mathWords[2];
  const messages = {
    en: ['Press an arrow key to start.', 'You died!', 'Play again'],
    'zh-Hans': ['按方向键开始。', '你死了！', '再玩一次'],
    hi: ['शुरू करने के लिए तीर कुंजी दबाएँ।', 'आप मर गए!', 'फिर से खेलें'],
    es: ['Pulsa una flecha para empezar.', '¡Has muerto!', 'Jugar de nuevo'],
    ar: ['اضغط على أحد مفاتيح الأسهم للبدء.', 'لقد متّ!', 'العب مجددًا'],
    fr: ['Appuyez sur une flèche pour commencer.', 'Vous êtes mort !', 'Rejouer'],
    bn: ['শুরু করতে একটি তীরচিহ্নের কী চাপুন।', 'আপনি মারা গেছেন!', 'আবার খেলুন'],
    pt: ['Pressione uma seta para começar.', 'Você morreu!', 'Jogar novamente'],
    ru: ['Нажмите стрелку, чтобы начать.', 'Вы погибли!', 'Играть снова'],
    ur: ['شروع کرنے کے لیے تیر والی کلید دبائیں۔', 'آپ مر گئے!', 'دوبارہ کھیلیں']
  };
  const words = messages[document.documentElement.lang] || messages.en;
  const scoreLabels = {
    en: ['Score', 'High score'], 'zh-Hans': ['得分', '最高分'],
    hi: ['स्कोर', 'सर्वोच्च स्कोर'], es: ['Puntuación', 'Récord'],
    ar: ['النقاط', 'أعلى نتيجة'], fr: ['Score', 'Meilleur score'],
    bn: ['স্কোর', 'সর্বোচ্চ স্কোর'], pt: ['Pontuação', 'Recorde'],
    ru: ['Счёт', 'Рекорд'], ur: ['اسکور', 'سب سے زیادہ اسکور']
  };
  const labels = scoreLabels[document.documentElement.lang] || scoreLabels.en;
  document.querySelectorAll('[data-score-label]').forEach(element => {
    element.textContent = labels[element.dataset.scoreLabel === 'score' ? 0 : 1];
  });
  let username = '';
  try { username = (localStorage.getItem('guessit-username') || '').trim(); } catch {}
  document.querySelector('#score-username').textContent = username;
  const scoreKey = username ? `guessit-highscore:growth-v1:${encodeURIComponent(username)}` : null;
  function readBest() {
    try {
      const value = Number(localStorage.getItem(scoreKey));
      return Number.isSafeInteger(value) && value >= 0 ? value : 0;
    } catch { return 0; }
  }
  let score = 0, best = scoreKey ? readBest() : 0;
  const scoreFormat = new Intl.NumberFormat(document.documentElement.lang);
  function showScores() {
    document.querySelectorAll('[data-score-value]').forEach(element => {
      element.textContent = scoreFormat.format(element.dataset.scoreValue === 'score' ? score : best);
    });
  }
  let syncingScore = false, syncAgain = false, scoreRetry = null;
  async function syncBest() {
    if (!username) return;
    if (syncingScore) { syncAgain = true; return; }
    syncingScore = true;
    clearTimeout(scoreRetry);
    const syncStatus = document.querySelector('#score-sync-status');
    try {
      do {
        syncAgain = false;
        let saved;
        if (window.GuessitScores) {
          saved = { score: await window.GuessitScores.sync(username, best) };
        } else {
          const response = await fetch('/api/highscore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, score: best }),
            keepalive: true
          });
          if (!response.ok) throw new Error('Score save failed');
          saved = await response.json();
        }
        if (!Number.isSafeInteger(saved.score) || saved.score < 0) throw new Error('Invalid score');
        best = Math.max(best, saved.score, readBest());
        try { localStorage.setItem(scoreKey, String(best)); } catch {}
        showScores();
      } while (syncAgain);
      syncStatus.textContent = window.GuessitScores ? 'High score saved online.' : '';
    } catch (error) {
      console.error('High score sync failed:', error);
      syncStatus.textContent = `High score has not synced yet. ${error.message || 'Check your connection.'}`;
      scoreRetry = setTimeout(syncBest, 15000);
    } finally {
      syncingScore = false;
    }
  }
  syncBest();
  window.addEventListener('online', syncBest);
  function awardGrowthPoints(growth) {
    score += growth;
    best = Math.max(best, score, scoreKey ? readBest() : 0);
    if (scoreKey) {
      try { localStorage.setItem(scoreKey, String(best)); } catch {}
    }
    showScores();
    syncBest();
  }
  const size = 8;
  const stepDuration = 220;
  const sameCell = (a, b) => a.row === b.row && a.col === b.col;
  const inBounds = cell => cell.row >= 0 && cell.row < size && cell.col >= 0 && cell.col < size;
  let hunter = [], mistakes = 0, hunterElapsed = 0, pendingGrowth = 0;
  let snitch = null, snitchElapsed = 0, snitchIntroTimer = null;
  function stopSnitchIntro() {
    clearTimeout(snitchIntroTimer);
    snitchIntroTimer = null;
    snitchAnnouncement.hidden = true;
    goldBurst.replaceChildren();
  }
  function emptyCells() {
    return cells.map((_, index) => ({ row: Math.floor(index / size), col: index % size }))
      .filter(cell => ![...snake, ...hunter].some(segment => sameCell(segment, cell)));
  }
  function revealSnitch() {
    clearTimeout(timer);
    timer = null;
    stopQuestionTimer();
    food = null;
    const empty = emptyCells();
    if (!empty.length) { endGame(); return; }
    snitch = empty[Math.floor(Math.random() * empty.length)];
    snitchElapsed = 0;
    paused = true;
    nextDirection = null;
    draw();
    status.textContent = 'Get the golden snitch to win!';
    goldBurst.replaceChildren();
    for (let i = 0; i < 48; i++) {
      const spark = document.createElement('span');
      spark.className = 'gold-spark';
      const angle = Math.PI * 2 * i / 48;
      const radius = 25 + Math.random() * 40;
      spark.style.setProperty('--burst-x', `${Math.cos(angle) * radius}vw`);
      spark.style.setProperty('--burst-y', `${Math.sin(angle) * radius}vh`);
      spark.style.setProperty('--burst-turn', `${Math.floor(Math.random() * 720)}deg`);
      spark.style.setProperty('--burst-delay', `${(i % 6) * 60}ms`);
      goldBurst.append(spark);
    }
    snitchAnnouncement.hidden = false;
    // The CSS message flashes once per second, exactly three times.
    snitchIntroTimer = setTimeout(() => {
      stopSnitchIntro();
      if (dead) return;
      paused = false;
      timer = setTimeout(tick, stepDuration);
    }, 3000);
  }
  function moveSnitch() {
    if (!snitch) return;
    const options = Object.values(directions)
      .map(d => ({ row: snitch.row + d.row, col: snitch.col + d.col }))
      .filter(cell => inBounds(cell) && ![...snake, ...hunter].some(segment => sameCell(segment, cell)));
    // One adjacent square every two blue-snake steps; a trapped snitch waits.
    if (options.length) snitch = options[Math.floor(Math.random() * options.length)];
  }
  const hunterInterval = () => 160 + 1160 * Math.pow(0.8, Math.max(0, mistakes - 1));
  function showHunter() {
    document.querySelector('#hunter-status').textContent = mistakes
      ? `Red snake: ${mistakes} mistake${mistakes === 1 ? '' : 's'} · length ${hunter.length}/${mistakes + 1} · ${(hunterInterval() / 1000).toFixed(2)}s per move`
      : 'Red snake: sleeping';
  }
  function spawnHunter() {
    if (hunter.length) return;
    const empty = cells.map((_, index) => ({ row: Math.floor(index / size), col: index % size }))
      .filter(cell => !snake.some(segment => sameCell(segment, cell)) && (!food || !sameCell(food, cell)) && (!snitch || !sameCell(snitch, cell)));
    // Start as far from the player as possible; never spawn on either snake or a question.
    empty.sort((a, b) => distance(b, snake[0]) - distance(a, snake[0]));
    if (empty.length) hunter = [empty[0]];
  }
  const distance = (a, b) => Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
  function moveHunter() {
    if (!mistakes) return;
    spawnHunter();
    if (!hunter.length) return;
    const growing = hunter.length < mistakes + 1;
    const blocked = [...hunter.slice(0, growing ? undefined : -1), ...snake.slice(1)];
    const canEnter = cell => inBounds(cell) && (!snitch || !sameCell(snitch, cell)) && !blocked.some(segment => sameCell(segment, cell));
    const neighbors = cell => Object.values(directions)
      .map(d => ({ row: cell.row + d.row, col: cell.col + d.col })).filter(canEnter);
    let target = snake[0];
    for (let i = 0; i < 3; i++) {
      const ahead = { row: target.row + direction.row, col: target.col + direction.col };
      if (!canEnter(ahead)) break;
      target = ahead;
    }
    // Breadth-first search finds a route to an interception square, around obstacles.
    function route(destination) {
      const queue = [{ cell: hunter[0], first: null }];
      const seen = new Set([`${hunter[0].row},${hunter[0].col}`]);
      for (let index = 0; index < queue.length; index++) {
        const { cell, first } = queue[index];
        if (sameCell(cell, destination) && first) return first;
        for (const next of neighbors(cell)) {
          const key = `${next.row},${next.col}`;
          if (seen.has(key)) continue;
          seen.add(key);
          queue.push({ cell: next, first: first || next });
        }
      }
      return null;
    }
    const next = route(target) || route(snake[0]) ||
      neighbors(hunter[0]).sort((a, b) => distance(a, target) - distance(b, target))[0];
    if (!next) return; // A trapped hunter waits instead of crossing its own body.
    hunter = [next, ...hunter.slice(0, growing ? undefined : -1)];
    showHunter();
    if (snake.some(segment => sameCell(segment, next))) {
      draw();
      endGame();
    } else if (food && sameCell(food, next)) {
      spawnFood();
    }
  }
  let snake, direction, nextDirection, timer = null, dead = false;
  let food = null, paused = false, currentQuestion = null;
  let questionTimer = null, questionDeadline = 0;
  function stopQuestionTimer() {
    clearInterval(questionTimer);
    questionTimer = null;
  }
  function endGame(won = false) {
    clearTimeout(timer);
    timer = null;
    stopQuestionTimer();
    stopSnitchIntro();
    dead = true;
    paused = false;
    if (mathDialog.open) mathDialog.close();
    if (!won) grid.classList.add('game-over');
    status.textContent = won ? 'Golden snitch caught!' : '';
    deathTitle.textContent = won ? mathWords[4] : words[1];
    dialog.showModal();
  }
  function updateCountdown() {
    if (!paused || dead || !currentQuestion) return;
    const remaining = Math.max(0, questionDeadline - Date.now());
    countdown.textContent = secondsFormat.format(Math.ceil(remaining / 1000));
    if (remaining === 0) endGame();
  }
  const directions = {
    ArrowUp: { row: -1, col: 0, angle: '-90deg' },
    ArrowDown: { row: 1, col: 0, angle: '90deg' },
    ArrowLeft: { row: 0, col: -1, angle: '180deg' },
    ArrowRight: { row: 0, col: 1, angle: '0deg' }
  };
  function draw(previous = null) {
    cells.forEach(cell => {
      cell.classList.remove('snake-body', 'snake-head', 'hunter-body', 'hunter-head');
      cell.replaceChildren();
    });
    snake.forEach((segment, index) => {
      const cell = cells[segment.row * size + segment.col];
      cell.classList.add(index === 0 ? 'snake-head' : 'snake-body');
      const appearance = document.createElement('span');
      appearance.className = 'snake-segment';
      cell.append(appearance);
      if (index === 0) cell.style.setProperty('--head-angle', direction.angle);
      const from = previous?.[index];
      if (from && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        appearance.animate([
          { transform: `translate(${(from.col - segment.col) * 100}%, ${(from.row - segment.row) * 100}%)` },
          { transform: 'translate(0, 0)' }
        ], { duration: 220, easing: 'linear' });
      }
    });
    hunter.forEach((segment, index) => {
      const cell = cells[segment.row * size + segment.col];
      cell.classList.add(index === 0 ? 'hunter-head' : 'hunter-body');
      const appearance = document.createElement('span');
      appearance.className = 'hunter-segment';
      cell.append(appearance);
    });
    if (snitch) {
      const mark = document.createElement('span');
      mark.className = 'golden-snitch';
      mark.title = 'Golden snitch — catch it to win!';
      cells[snitch.row * size + snitch.col].append(mark);
    }
    if (food) {
      const mark = document.createElement('span');
      mark.className = 'question-food';
      mark.textContent = '?';
      cells[food.row * size + food.col].append(mark);
    }
  }
  function spawnFood() {
    if (snitch) { food = null; return; }
    const empty = emptyCells();
    food = empty.length ? empty[Math.floor(Math.random() * empty.length)] : null;
  }

  function askQuestion() {
    clearTimeout(timer);
    timer = null;
    paused = true;
    currentQuestion = window.GuessitQuestions.create(document.documentElement.lang, mathWords[0]);
    document.querySelector('#math-title').textContent = currentQuestion.title;
    const prompt = document.querySelector('#math-question');
    prompt.textContent = currentQuestion.prompt;
    prompt.dir = currentQuestion.numeric ? 'ltr' : document.documentElement.dir;
    answerInput.type = currentQuestion.numeric ? 'number' : 'text';
    answerInput.inputMode = currentQuestion.numeric ? 'numeric' : 'text';
    answerInput.spellcheck = false;
    answerInput.value = '';
    feedback.textContent = currentQuestion.hint || 'Correct answer: +1 box. A mistake strengthens the red snake.';
    stopQuestionTimer();
    questionDeadline = Date.now() + currentQuestion.duration;
    updateCountdown();
    questionTimer = setInterval(updateCountdown, 100);
    mathDialog.showModal();
    answerInput.focus();
  }
  function reset() {
    wrongFlashAnimation?.cancel();
    wrongFlashAnimation = null;
    score = 0;
    best = Math.max(best, scoreKey ? readBest() : 0);
    showScores();
    stopQuestionTimer();
    clearTimeout(timer);
    timer = null;
    dead = false;
    paused = false;
    pendingGrowth = 0;
    stopSnitchIntro();
    snitch = null;
    snitchElapsed = 0;
    hunter = [];
    mistakes = 0;
    hunterElapsed = 0;
    currentQuestion = null;
    showHunter();
    if (mathDialog.open) mathDialog.close();
    snake = [{ row: 3, col: 4 }, { row: 3, col: 3 }, { row: 3, col: 2 }];
    direction = directions.ArrowRight;
    nextDirection = null;
    grid.classList.remove('game-over');
    status.textContent = words[0];
    restart.textContent = words[2];
    deathTitle.textContent = words[1];
    if (dialog.open) dialog.close();
    spawnFood();
    draw();
  }
  function tick() {
    if (dead || paused) return;
    direction = nextDirection || direction;
    nextDirection = null;
    const head = { row: snake[0].row + direction.row, col: snake[0].col + direction.col };
    if (head.row < 0 || head.row >= size || head.col < 0 || head.col >= size ||
        snake.slice(0, pendingGrowth ? undefined : -1).some(segment => sameCell(segment, head)) ||
        hunter.some(segment => sameCell(segment, head))) {
      endGame();
      return;
    }
    const eating = food && head.row === food.row && head.col === food.col;
    const previous = snake;
    snake = [head, ...snake.slice(0, pendingGrowth ? undefined : -1)];
    if (pendingGrowth) pendingGrowth--;
    if (eating) food = null;
    if (snitch && sameCell(head, snitch)) {
      snitch = null;
      draw(previous);
      endGame(true);
      return;
    }
    if (snitch) {
      snitchElapsed += stepDuration;
      if (snitchElapsed >= stepDuration * 2) {
        snitchElapsed -= stepDuration * 2;
        moveSnitch();
      }
    }
    // Both snakes share the play clock, so answering questions pauses the chase.
    if (mistakes && !eating) {
      hunterElapsed += stepDuration;
      while (hunterElapsed >= hunterInterval() && !dead) {
        hunterElapsed -= hunterInterval();
        moveHunter();
      }
      if (dead) return;
    }
    draw(previous);
    // Finish sliding into the square before pausing for a question.
    timer = setTimeout(() => {
      if (eating) askQuestion();
      else tick();
    }, stepDuration);
  }
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const requested = directions[event.key];
    if (!requested) return;
    event.preventDefault();
    if (dead || paused || nextDirection) return;
    // Accept one turn per step and prevent reversing into the neck.
    if (requested.row === -direction.row && requested.col === -direction.col) return;
    nextDirection = requested;
    if (timer === null) {
      status.textContent = '';
      tick();
    }
  });
  dialog.addEventListener('cancel', event => event.preventDefault());
  mathDialog.addEventListener('cancel', event => event.preventDefault());
  function finishQuestion(correct, growth = 0) {
    if (!paused || dead || !currentQuestion) return;
    stopQuestionTimer();
    if (correct) {
      pendingGrowth += growth;
      awardGrowthPoints(growth);
      status.textContent = currentQuestion.tiers
        ? `Rarity ${growth}/4! +${growth} box${growth === 1 ? '' : 'es'} and +${growth} point${growth === 1 ? '' : 's'}.`
        : `Correct! +${growth} box${growth === 1 ? '' : 'es'}.`;
    } else {
      wrongFlashAnimation?.cancel();
      wrongFlashAnimation = wrongFlash.animate([
        { opacity: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.12 : 0.3 },
        { opacity: 0 }
      ], { duration: 450, easing: 'ease-out' });
      mistakes++;
      hunterElapsed = 0;
      spawnHunter();
      showHunter();
      status.textContent = `Wrong answer! ${mistakes === 1
        ? 'The red snake is awake. It starts very slowly.' : 'The red snake gets longer and faster.'}`;
    }
    paused = false;
    mathDialog.close();
    currentQuestion = null;
    if (score >= 10 && !snitch) {
      revealSnitch();
      return;
    }
    spawnFood();
    draw();
    if (!food && !snitch) {
      endGame();
      return;
    }
    // Give the player a full step to steer after the dialog closes.
    timer = setTimeout(tick, stepDuration);
  }
  mathForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!paused || dead || !currentQuestion) return;
    if (Date.now() >= questionDeadline) {
      endGame();
      return;
    }
    const growth = window.GuessitQuestions.growth(currentQuestion, answerInput.value);
    finishQuestion(growth > 0, growth);
  });
  restart.addEventListener('click', reset);
  reset();
})();
