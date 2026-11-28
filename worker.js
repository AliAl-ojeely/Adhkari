import { DEFAULT_SETTINGS, normalizeSettings, nextOccurrence, withinCatchUpWindow } from './core/schedule.js';
import { incrementRecitation } from './core/counter.js';
import { createReminderPlayer } from './core/reminder-audio.js';

const KEYS = ['morning', 'evening'];
const ALARM_PREFIX = 'adhkari:daily:';
const SNOOZE_PREFIX = 'adhkari:snooze:';
const playReminder = createReminderPlayer(chrome);
let notificationQueue = Promise.resolve();
let progressQueue = Promise.resolve();
let scheduleQueue = Promise.resolve();
let preferencesQueue = Promise.resolve();

async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return normalizeSettings(settings || DEFAULT_SETTINGS);
}

function dateToken(epoch = Date.now()) {
  const d = new Date(epoch);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

async function deliverReminder(section, { force = false } = {}) {
  const { lastNotified = {} } = await chrome.storage.local.get('lastNotified');
  if (!force && lastNotified[section] === dateToken()) return { ok: true, skipped: true };
  const settings = await getSettings();
  const ar = settings.language !== 'en';
  const name = section === 'morning' ? (ar ? 'الصباح' : 'morning') : (ar ? 'المساء' : 'evening');
  const status = { section, at: Date.now(), notificationOk: false, audioRequested: settings.reminderSoundEnabled && settings.soundVolume > 0, audioOk: false };
  const notificationTask = chrome.notifications.create(`adhkari-${section}-${Date.now()}`, {
    type: 'basic', iconUrl: 'icons/icon128.png',
    title: ar ? `أذكاري | حان وقت أذكار ${name}` : `Adhkari | Your ${name} remembrance`,
    message: ar ? 'افتح الأذكار واقرأها بهدوء. يمكنك تأجيل التذكير لمدة 15 دقيقة.' : 'Open your adhkar, or snooze the reminder for 15 minutes.',
    buttons: [{ title: ar ? 'فتح الأذكار' : 'Open adhkar' }, { title: ar ? 'بعد 15 دقيقة' : 'Snooze 15 min' }],
    silent: true, priority: 0
  }).then(() => { status.notificationOk = true; }, () => { status.notificationError = 'Notification could not be shown'; });
  // Play even when OS notifications fail; a visual banner is not the sound source.
  const soundTask = status.audioRequested
    ? playReminder(settings.soundVolume).then(() => { status.audioOk = true; }, error => { status.audioError = String(error.message || error); })
    : Promise.resolve();
  await Promise.all([notificationTask, soundTask]);
  status.ok = status.notificationOk && (!status.audioRequested || status.audioOk);
  if (!force && (status.notificationOk || status.audioOk)) {
    lastNotified[section] = dateToken();
    await chrome.storage.local.set({ lastNotified });
  }
  await chrome.storage.local.set({ lastReminderStatus: status });
  return status;
}

function notify(section, options) {
  const pending = notificationQueue.then(() => deliverReminder(section, options));
  notificationQueue = pending.catch(() => {});
  return pending;
}

async function schedulePeriods(sections = KEYS) {
  const settings = await getSettings();
  const { scheduledFor = {} } = await chrome.storage.local.get('scheduledFor');
  for (const section of sections) {
    await chrome.alarms.clear(ALARM_PREFIX + section);
    if (!settings[section + 'Enabled']) {
      await chrome.alarms.clear(SNOOZE_PREFIX + section);
      delete scheduledFor[section];
      continue;
    }
    const when = nextOccurrence(settings[section + 'Time']);
    await chrome.alarms.create(ALARM_PREFIX + section, { when });
    scheduledFor[section] = when;
  }
  await chrome.storage.local.set({ scheduledFor });
}

function scheduleReminders(sections = KEYS) {
  const pending = scheduleQueue.then(() => schedulePeriods(sections));
  scheduleQueue = pending.catch(() => {});
  return pending;
}

/** Reconcile missing alarms after every worker cold start without postponing live alarms. */
function repairMissingAlarms() {
  const pending = scheduleQueue.then(async () => {
    const settings = await getSettings();
    const { scheduledFor = {} } = await chrome.storage.local.get('scheduledFor');
    for (const section of KEYS) {
      const name = ALARM_PREFIX + section;
      const alarm = await chrome.alarms.get(name);
      if (!settings[section + 'Enabled']) {
        if (alarm) await chrome.alarms.clear(name);
        await chrome.alarms.clear(SNOOZE_PREFIX + section);
        delete scheduledFor[section];
        continue;
      }
      if (alarm) {
        // An existing overdue alarm may already be queued for dispatch. Leave it alone.
        scheduledFor[section] = alarm.scheduledTime;
        continue;
      }
      const savedTime = scheduledFor[section];
      if (withinCatchUpWindow(savedTime, Date.now())) await notify(section);
      const when = Number.isFinite(savedTime) && savedTime > Date.now()
        ? savedTime : nextOccurrence(settings[section + 'Time']);
      await chrome.alarms.create(name, { when });
      scheduledFor[section] = when;
    }
    await chrome.storage.local.set({ scheduledFor });
  });
  scheduleQueue = pending.catch(() => {});
  return pending;
}

function updateSettings(patch) {
  const pending = preferencesQueue.then(async () => {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('Invalid settings patch');
    const before = await getSettings();
    const allowed = Object.keys(DEFAULT_SETTINGS);
    const accepted = Object.fromEntries(Object.entries(patch).filter(([key]) => allowed.includes(key)));
    const settings = normalizeSettings({ ...before, ...accepted });
    await chrome.storage.local.set({ settings });
    const affected = KEYS.filter(section => settings[section + 'Enabled'] !== before[section + 'Enabled'] || settings[section + 'Time'] !== before[section + 'Time']);
    if (affected.length) await scheduleReminders(affected);
    return { ok: true, settings };
  });
  preferencesQueue = pending.catch(() => {});
  return pending;
}

function openReader(section) {
  return chrome.tabs.create({ url: chrome.runtime.getURL(`ui/reader.html?section=${section}`) });
}

function countRecitation(section, entryId) {
  const pending = progressQueue.then(async () => {
    const { progress } = await chrome.storage.local.get('progress');
    const result = incrementRecitation(progress, section, entryId);
    if (result.changed) await chrome.storage.local.set({ progress: result.progress });
    return { ok: true, ...result };
  });
  progressQueue = pending.catch(() => {});
  return pending;
}

chrome.runtime.onInstalled.addListener(() => { repairMissingAlarms().catch(console.error); });
chrome.runtime.onStartup.addListener(() => { repairMissingAlarms().catch(console.error); });
chrome.alarms.onAlarm.addListener(alarm => {
  (async () => {
    if (alarm.name.startsWith(ALARM_PREFIX)) {
      const section = alarm.name.slice(ALARM_PREFIX.length);
      if (!KEYS.includes(section)) return;
      try { if ((await getSettings())[section + 'Enabled']) await notify(section); }
      finally { await scheduleReminders([section]); }
    } else if (alarm.name.startsWith(SNOOZE_PREFIX)) {
      const section = alarm.name.slice(SNOOZE_PREFIX.length);
      if (KEYS.includes(section) && (await getSettings())[section + 'Enabled']) await notify(section, { force: true });
    }
  })().catch(console.error);
});
chrome.notifications.onClicked.addListener(id => {
  const match = /^adhkari-(morning|evening)-/.exec(id);
  if (match) openReader(match[1]).catch(console.error);
});
chrome.notifications.onButtonClicked.addListener((id, index) => {
  const match = /^adhkari-(morning|evening)-/.exec(id);
  if (!match) return;
  if (index === 0) openReader(match[1]).catch(console.error);
  if (index === 1) {
    getSettings().then(settings => {
      if (settings[match[1] + 'Enabled']) return chrome.alarms.create(SNOOZE_PREFIX + match[1], { when: Date.now() + 15 * 60 * 1000 });
    }).catch(console.error);
  }
  chrome.notifications.clear(id).catch(console.error);
});
chrome.runtime.onMessage.addListener((request, sender, reply) => {
  if (sender.id && sender.id !== chrome.runtime.id) return false;
  let action;
  if (request?.type === 'adhkari:update-settings') action = updateSettings(request.patch);
  else if (request?.type === 'adhkari:reschedule') action = scheduleReminders().then(() => ({ ok: true }));
  else if (request?.type === 'adhkari:test') action = notify(request.section === 'evening' ? 'evening' : 'morning', { force: true });
  else if (request?.type === 'adhkari:count') action = countRecitation(request.section, request.entryId);
  else return false;
  action.then(reply, error => reply({ ok: false, error: String(error.message || error) }));
  return true;
});

// Alarm persistence is not guaranteed across all browser restarts. A worker may
// also start for a popup message, so recovery must not depend only on onStartup.
repairMissingAlarms().catch(console.error);
