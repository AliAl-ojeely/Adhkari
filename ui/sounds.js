const clips = new Map();

/** Called following a real counter interaction; only packaged files are played. */
export async function playCountSound(kind, settings) {
  if (!settings.countSoundEnabled || settings.soundVolume <= 0) return;
  if (!['tick', 'complete'].includes(kind)) return;
  const clip = new Audio(chrome.runtime.getURL(`audio/${kind}.wav`));
  clip.volume = settings.soundVolume;
  // A short tail from a rapid tap is harmless; cap overlap to avoid a volume burst.
  const active = clips.get(kind) || [];
  while (active.length >= 3) { const old = active.shift(); old.pause(); }
  active.push(clip); clips.set(kind, active);
  const release = () => { const index = active.indexOf(clip); if (index >= 0) active.splice(index, 1); };
  clip.addEventListener('ended', release, { once: true });
  clip.addEventListener('error', release, { once: true });
  try { await clip.play(); } catch (error) { release(); throw error; }
}
