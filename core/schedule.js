export const DEFAULT_SETTINGS = Object.freeze({
  language: 'ar', morningEnabled: true, eveningEnabled: true,
  morningTime: '07:00', eveningTime: '18:00',
  countSoundEnabled: true, reminderSoundEnabled: true, soundVolume: 0.7
});

export function isTimeString(value) {
  if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) return false;
  const [h, m] = value.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

export function normalizeSettings(value = {}) {
  const safe = value && typeof value === 'object' ? value : {};
  return {
    language: safe.language === 'en' ? 'en' : 'ar',
    morningEnabled: typeof safe.morningEnabled === 'boolean' ? safe.morningEnabled : true,
    eveningEnabled: typeof safe.eveningEnabled === 'boolean' ? safe.eveningEnabled : true,
    morningTime: isTimeString(safe.morningTime) ? safe.morningTime : DEFAULT_SETTINGS.morningTime,
    eveningTime: isTimeString(safe.eveningTime) ? safe.eveningTime : DEFAULT_SETTINGS.eveningTime,
    countSoundEnabled: typeof safe.countSoundEnabled === 'boolean' ? safe.countSoundEnabled : true,
    reminderSoundEnabled: typeof safe.reminderSoundEnabled === 'boolean' ? safe.reminderSoundEnabled : true,
    soundVolume: typeof safe.soundVolume === 'number' && Number.isFinite(safe.soundVolume)
      ? Math.max(0, Math.min(1, safe.soundVolume)) : DEFAULT_SETTINGS.soundVolume
  };
}

/** Returns the next scheduled occurrence in the user's LOCAL timezone. */
export function nextOccurrence(time, after = new Date()) {
  if (!isTimeString(time)) throw new Error('Invalid reminder time');
  const [hour, minute] = time.split(':').map(Number);
  const next = new Date(after.getTime());
  next.setHours(hour, minute, 0, 0);
  if (next.getTime() <= after.getTime()) next.setDate(next.getDate() + 1);
  return next.getTime();
}

export function withinCatchUpWindow(scheduledTime, now, maxDelayMs = 90 * 60 * 1000) {
  return Number.isFinite(scheduledTime) && scheduledTime <= now && now - scheduledTime <= maxDelayMs;
}
