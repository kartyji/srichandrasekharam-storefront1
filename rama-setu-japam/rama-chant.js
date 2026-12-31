(() => {
  const oldBell = document.getElementById('snd');
  if (oldBell) {
    oldBell.hidden = true;
    // Disable the game's old bell sound; the background chant replaces it.
    oldBell.click();
  }

  const button = document.createElement('button');
  button.id = 'chant-mute';
  button.type = 'button';
  button.textContent = 'Mute chant';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', 'Mute or unmute the soft Rama chant');
  button.title = 'Mute or unmute background chant';
  const controls = oldBell && oldBell.parentElement;
  if (controls) controls.appendChild(button);

  const chant = new Audio(encodeURI('Aatma Rama Ananda Ramana.mp3'));
  chant.loop = true;
  chant.preload = 'none';
  chant.volume = 0.20; // Fixed app-level volume: 20% of source audio; mute only.

  let muted = false;
  const sync = () => {
    button.textContent = muted ? 'Unmute chant' : 'Mute chant';
    button.setAttribute('aria-pressed', String(muted));
    chant.muted = muted;
  };
  button.addEventListener('click', () => {
    muted = !muted;
    sync();
  });

  // Start only after the player explicitly presses Start in the welcome panel.
  const startButton = document.getElementById('go');
  if (startButton) {
    startButton.addEventListener('click', () => {
      if (startButton.textContent.trim().toLowerCase() !== 'start') return;
      chant.play().catch(() => {
        // A later user interaction can start playback if the browser blocks it.
      });
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) chant.pause();
  });
  sync();
})();