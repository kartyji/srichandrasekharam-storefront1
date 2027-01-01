(() => {
  const oldBell = document.getElementById('snd');
  if (oldBell) {
    // Turn off the original bell before hiding its control.
    if (/bell\s+on/i.test(oldBell.textContent || '')) oldBell.click();
    oldBell.hidden = true;
  }

  const controls = oldBell && oldBell.parentElement;
  const button = document.createElement('button');
  button.id = 'chant-mute';
  button.type = 'button';
  button.textContent = 'Mute chant';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', 'Mute or unmute the soft Rama chant');
  button.title = 'Mute or unmute background chant';
  if (controls) controls.appendChild(button);

  const chant = new Audio('./Aatma%20Rama%20Ananda%20Ramana.mp3');
  chant.loop = true;
  chant.preload = 'none';
  chant.volume = 0.20;
  let muted = false;
  const sync = () => {
    button.textContent = muted ? 'Unmute chant' : 'Mute chant';
    button.setAttribute('aria-pressed', String(muted));
    chant.muted = muted;
  };
  button.addEventListener('click', () => { muted = !muted; sync(); });
  const startButton = document.getElementById('go');
  if (startButton) startButton.addEventListener('click', () => {
    if ((startButton.textContent || '').trim().toLowerCase() === 'start') {
      chant.play().catch(() => {});
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) chant.pause();
  });
  sync();
})();
