(() => {
  const bellButton = document.getElementById('snd');
  if (!bellButton || document.getElementById('chant')) return;

  const button = document.createElement('button');
  button.id = 'chant';
  button.type = 'button';
  button.textContent = 'Chant off';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', 'Turn soft Rama naamam chanting on or off');
  button.title = 'Soft Rama naamam background chant';
  bellButton.insertAdjacentElement('afterend', button);

  const chant = new Audio('rama-chant.mp3');
  chant.loop = true;
  chant.preload = 'none';
  chant.volume = 0.12;

  const setState = (playing) => {
    button.textContent = playing ? 'Chant on' : 'Chant off';
    button.setAttribute('aria-pressed', String(playing));
  };

  button.addEventListener('click', async () => {
    if (!chant.paused) {
      chant.pause();
      chant.currentTime = 0;
      setState(false);
      return;
    }
    try {
      await chant.play();
      setState(true);
    } catch (error) {
      setState(false);
      button.textContent = 'Tap to retry';
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !chant.paused) {
      chant.pause();
      chant.currentTime = 0;
      setState(false);
    }
  });
})();
