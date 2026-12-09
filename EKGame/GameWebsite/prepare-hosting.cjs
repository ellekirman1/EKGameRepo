// Copy only the game's public assets; never upload the local score database.
const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'public');
fs.mkdirSync(output, { recursive: true });
for (const file of ['index.html', 'guessit.html', 'settings.html', 'styles.css',
  'app.js', 'questions.js', 'snake.js', 'cloud-scores.js', 'cloud-scores.mjs']) {
  fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
}
