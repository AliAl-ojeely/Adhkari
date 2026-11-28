// Only the extension worker can address this page; no page scripts or remote media.
let playing = null;
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || message?.target !== 'adhkari:audio' || message.type !== 'play-reminder') return false;
  const volume = typeof message.volume === 'number' && Number.isFinite(message.volume) ? Math.max(0, Math.min(1, message.volume)) : 0.7;
  if (playing && !playing.paused && !playing.ended) {
    reply({ ok: true, coalesced: true });
    return false;
  }
  const clip = new Audio(chrome.runtime.getURL('audio/reminder.wav'));
  playing = clip;
  clip.volume = volume;
  clip.addEventListener('ended', () => { if (playing === clip) playing = null; }, { once: true });
  clip.addEventListener('error', () => { if (playing === clip) playing = null; }, { once: true });
  clip.play().then(() => reply({ ok: true }), error => {
    if (playing === clip) playing = null;
    reply({ ok: false, error: error.name === 'NotAllowedError' ? 'Audio playback was blocked by the browser' : 'Reminder audio could not be played' });
  });
  return true;
});
