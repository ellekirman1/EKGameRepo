(() => {
  let backend;
  window.GuessitScores = {
    async sync(username, score) {
      if (!backend) {
        backend = import('./cloud-scores.mjs').catch(error => {
          backend = null;
          throw error;
        });
      }
      return (await backend).syncScore(username, score);
    }
  };
})();
