import { entriesFor, dayKey, normalizeProgress, countCompleted } from '../core/catalog.js';
import { DEFAULT_SETTINGS, normalizeSettings } from '../core/schedule.js';
import { playCountSound } from './sounds.js';

const I18N = {
  ar: {
    brand: 'أذكاري', tagline: 'لحظات هادئة من الذكر',
    morning: 'الصباح', evening: 'المساء', morningTitle: 'أذكار الصباح', eveningTitle: 'أذكار المساء',
    morningSubtitle: 'ابدأ يومك بطمأنينة وذكر.', eveningSubtitle: 'اختم يومك بسكينة وذكر.',
    completed: (a, b) => `${a} من ${b} مكتملة`, count: 'اضغط للعدّ', done: 'اكتمل ✓',
    remaining: n => n === 1 ? 'متبقٍ مرة واحدة' : n === 2 ? 'متبقٍ مرتان' : `متبقٍ ${formatCounter(n)} ${n <= 10 ? 'مرات' : 'مرة'}`,
    finished: 'أتممت هذا الذكر', hint: 'اضغط الرقم بعد كل قراءة.', finishedHint: 'تقبّل الله منك. تابع عندما تكون مستعدًا.',
    counterLabel: (n, total) => `عدّ الذكر: ${formatCounter(n)} من ${formatCounter(total)}`, previous: 'السابق', next: 'التالي', settings: 'التذكير والصوت',
    morningReminder: 'تذكير الصباح', eveningReminder: 'تذكير المساء', time: 'الوقت',
    countSound: 'صوت العدّ والإكمال', reminderSound: 'صوت التذكير', volume: 'مستوى الصوت',
    test: 'اختبار الصوت والتذكير', testing: 'جارٍ الاختبار…', note: 'يعمل التذكير والنافذة مغلقة، ما دام المتصفح يعمل والجهاز مستيقظًا. تأكد من أن صوت الجهاز غير مكتوم.',
    pilot: 'مجموعة موسّعة من حصن المسلم · قيد المراجعة', saved: 'تم حفظ الإعدادات', tested: 'شُغّل صوت التذكير وأُرسل الإشعار.',
    testedMuted: 'أُرسل الإشعار. صوت التذكير مكتوم في إعداداتك.', audioError: 'لم يبدأ الصوت. تحقق من إعدادات الصوت في المتصفح والجهاز.',
    notificationError: 'شُغّل الصوت، لكن تعذّر إظهار الإشعار. تحقق من إذن الإشعارات.', error: 'تعذر تنفيذ الإجراء. حاول مجددًا.',
    savingError: 'تعذّر تأكيد الحفظ. تحقق من الرقم قبل الضغط مجددًا.'
  },
  en: {
    brand: 'Adhkari', tagline: 'A quiet moment of remembrance',
    morning: 'Morning', evening: 'Evening', morningTitle: 'Morning Adhkar', eveningTitle: 'Evening Adhkar',
    morningSubtitle: 'Begin with a moment of calm.', eveningSubtitle: 'Close your day with remembrance.',
    completed: (a, b) => `${a} of ${b} completed`, count: 'Tap to count', done: 'Complete ✓',
    remaining: n => `${formatCounter(n)} ${n === 1 ? 'recitation' : 'recitations'} left`, finished: 'This dhikr is complete',
    hint: 'Tap the number after each recitation.', finishedHint: 'Continue when you are ready.', counterLabel: (n, total) => `Recitation counter: ${n} of ${total}`,
    previous: 'Previous', next: 'Next', settings: 'Reminders & sound', morningReminder: 'Morning reminder', eveningReminder: 'Evening reminder', time: 'Local time',
    countSound: 'Counter & completion sound', reminderSound: 'Reminder sound', volume: 'Volume',
    test: 'Test sound & reminder', testing: 'Testing…', note: 'Reminders play with this window closed while the browser is running and the device is awake. Check that your device is not muted.',
    pilot: 'Expanded Hisn al-Muslim selection · Review edition', saved: 'Settings saved', tested: 'Reminder sound started and notification sent.',
    testedMuted: 'Notification sent. Reminder sound is muted in your settings.', audioError: 'Sound did not start. Check browser and device audio settings.',
    notificationError: 'Sound started, but the notification failed. Check notification permission.', error: 'The action failed. Please try again.',
    savingError: 'Could not confirm the saved count. Check the number before tapping again.'
  }
};

const $ = id => document.getElementById(id);
const state = { section: 'morning', index: 0, settings: { ...DEFAULT_SETTINGS }, progress: normalizeProgress(null), counting: false, testing: false };
const querySection = new URLSearchParams(location.search).get('section');
if (querySection === 'morning' || querySection === 'evening') state.section = querySection;
else if (new Date().getHours() >= 15) state.section = 'evening';
let settingsQueue = Promise.resolve();
const pendingSettingPatches = new Set();
function settingsWithPending(stored) {
  return normalizeSettings(Object.assign({}, stored, ...pendingSettingPatches));
}

function t() { return I18N[state.settings.language]; }
function setText(id, value) { $(id).textContent = value; }
function formatCounter(number) { return number.toLocaleString(state.settings.language === 'ar' ? 'ar-EG' : 'en-US'); }

function render() {
  state.progress = normalizeProgress(state.progress, dayKey());
  const labels = t(), items = entriesFor(state.section);
  state.index = Math.max(0, Math.min(state.index, items.length - 1));
  const entry = items[state.index];
  const current = state.progress[state.section]?.[entry.id] || 0;
  const complete = current >= entry.repeats;
  const done = countCompleted(state.progress, state.section);
  document.documentElement.lang = state.settings.language;
  document.documentElement.dir = state.settings.language === 'ar' ? 'rtl' : 'ltr';
  setText('brand-name', labels.brand); setText('brand-subtitle', labels.tagline);
  setText('language-button', state.settings.language === 'ar' ? 'EN' : 'عربي');
  setText('hero-title', labels[state.section + 'Title']); setText('hero-subtitle', labels[state.section + 'Subtitle']);
  setText('hero-progress', labels.completed(formatCounter(done), formatCounter(items.length)));
  const percent = (100 * done) / items.length;
  $('progress-fill').style.width = `${percent}%`;
  document.querySelector('.progress-track').setAttribute('aria-valuenow', String(percent));
  for (const section of ['morning', 'evening']) {
    setText(`tab-${section}-text`, labels[section]);
    $(`tab-${section}`).classList.toggle('selected', state.section === section);
    $(`tab-${section}`).setAttribute('aria-pressed', String(state.section === section));
  }
  setText('item-number', `${formatCounter(state.index + 1)} / ${formatCounter(items.length)}`);
  setText('item-title', state.settings.language === 'ar' ? entry.titleAr : entry.titleEn);
  setText('dhikr-text', entry.text);
  setText('item-source', entry.reference); $('item-source').href = entry.source;
  setText('counter-title', complete ? labels.finished : labels.remaining(entry.repeats - current));
  setText('counter-hint', complete ? labels.finishedHint : labels.hint);
  setText('counter-status', `${formatCounter(current)} / ${formatCounter(entry.repeats)}`);
  setText('count-button-text', complete ? labels.done : labels.count);
  $('count-button').disabled = complete || state.counting;
  $('count-button').setAttribute('aria-label', labels.counterLabel(current, entry.repeats));
  $('count-button').classList.toggle('is-complete', complete);
  $('count-button').classList.toggle('is-long-count', entry.repeats >= 100);
  $('count-button').style.setProperty('--count-progress', `${current / entry.repeats * 100}%`);
  setText('previous-text', labels.previous); setText('next-text', labels.next);
  $('previous-button').disabled = state.index === 0; $('next-button').disabled = state.index === items.length - 1;
  setText('settings-header', labels.settings);
  setText('morning-enabled-label', labels.morningReminder); setText('evening-enabled-label', labels.eveningReminder);
  setText('morning-time-label', labels.time); setText('evening-time-label', labels.time);
  setText('count-sound-label', labels.countSound); setText('reminder-sound-label', labels.reminderSound);
  setText('volume-label', labels.volume); setText('volume-value', `${Math.round(state.settings.soundVolume * 100)}%`);
  $('sound-volume').value = String(Math.round(state.settings.soundVolume * 100));
  $('sound-volume').setAttribute('aria-label', labels.volume);
  $('count-sound-enabled').checked = state.settings.countSoundEnabled;
  $('reminder-sound-enabled').checked = state.settings.reminderSoundEnabled;
  $('test-button').disabled = state.testing;
  setText('test-button', state.testing ? labels.testing : labels.test); setText('settings-note', labels.note); setText('pilot-note', labels.pilot);
  for (const section of ['morning', 'evening']) {
    $(`${section}-enabled`).checked = state.settings[`${section}Enabled`];
    $(`${section}-time`).value = state.settings[`${section}Time`];
    $(`${section}-time`).disabled = !state.settings[`${section}Enabled`];
  }
}

function updateSettings(patch) {
  pendingSettingPatches.add(patch);
  state.settings = settingsWithPending(state.settings);
  render();
  const pending = settingsQueue.then(async () => {
    try {
      const result = await chrome.runtime.sendMessage({ type: 'adhkari:update-settings', patch });
      if (!result?.ok || !result.settings) throw new Error('Settings could not be saved');
      pendingSettingPatches.delete(patch);
      state.settings = settingsWithPending(result.settings);
      setText('feedback', t().saved);
    } catch (error) {
      pendingSettingPatches.delete(patch);
      try { const stored = await chrome.storage.local.get('settings'); state.settings = settingsWithPending(stored.settings); } catch {}
      throw error;
    } finally { render(); }
  });
  settingsQueue = pending.catch(() => {});
  return pending;
}

async function count() {
  if (state.counting) return;
  state.progress = normalizeProgress(state.progress, dayKey());
  const section = state.section, entry = entriesFor(section)[state.index];
  if ((state.progress[section][entry.id] || 0) >= entry.repeats) return;
  state.counting = true; render(); setText('counter-feedback', '');
  try {
    const result = await chrome.runtime.sendMessage({ type: 'adhkari:count', section, entryId: entry.id });
    if (!result?.ok || !result.progress) throw new Error('Count was not saved');
    state.progress = normalizeProgress(result.progress, dayKey());
    if (result.changed) {
      playCountSound(result.sound, state.settings).catch(() => setText('counter-feedback', t().audioError));
      $('count-button').classList.remove('just-counted');
      void $('count-button').offsetWidth;
      $('count-button').classList.add('just-counted');
    }
  } catch (error) {
    console.error(error);
    try { const stored = await chrome.storage.local.get('progress'); state.progress = normalizeProgress(stored.progress, dayKey()); } catch {}
    setText('counter-feedback', t().savingError);
  }
  finally { state.counting = false; render(); }
}

async function start() {
  const stored = await chrome.storage.local.get(['settings', 'progress', 'lastReminderStatus']);
  state.settings = normalizeSettings(stored.settings); state.progress = normalizeProgress(stored.progress, dayKey());
  render();
  if (stored.lastReminderStatus?.audioRequested && !stored.lastReminderStatus.audioOk) setText('feedback', t().audioError);
  $('language-button').addEventListener('click', () => updateSettings({ language: state.settings.language === 'ar' ? 'en' : 'ar' }).catch(reportError));
  for (const section of ['morning', 'evening']) {
    $(`tab-${section}`).addEventListener('click', () => { state.section = section; state.index = 0; setText('counter-feedback', ''); render(); });
    $(`${section}-enabled`).addEventListener('change', e => updateSettings({ [`${section}Enabled`]: e.target.checked }).catch(reportError));
    $(`${section}-time`).addEventListener('change', e => updateSettings({ [`${section}Time`]: e.target.value }).catch(reportError));
  }
  $('count-sound-enabled').addEventListener('change', e => updateSettings({ countSoundEnabled: e.target.checked }).catch(reportError));
  $('reminder-sound-enabled').addEventListener('change', e => updateSettings({ reminderSoundEnabled: e.target.checked }).catch(reportError));
  $('sound-volume').addEventListener('input', e => setText('volume-value', `${e.target.value}%`));
  $('sound-volume').addEventListener('change', e => updateSettings({ soundVolume: Number(e.target.value) / 100 }).catch(reportError));
  $('count-button').addEventListener('click', count);
  $('previous-button').addEventListener('click', () => { state.index--; setText('counter-feedback', ''); render(); });
  $('next-button').addEventListener('click', () => { state.index++; setText('counter-feedback', ''); render(); });
  $('test-button').addEventListener('click', async () => {
    state.testing = true; render();
    try {
      await settingsQueue;
      const result = await chrome.runtime.sendMessage({ type: 'adhkari:test', section: state.section });
      const message = result?.audioRequested && !result.audioOk ? t().audioError
        : result?.audioOk && !result.notificationOk ? t().notificationError
        : result?.ok ? (result.audioRequested ? t().tested : t().testedMuted) : t().error;
      setText('feedback', message);
    } catch (error) { reportError(error); }
    finally { state.testing = false; render(); }
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.progress) state.progress = normalizeProgress(changes.progress.newValue, dayKey());
    if (changes.settings) state.settings = settingsWithPending(changes.settings.newValue);
    if (changes.progress || changes.settings) render();
  });
  // Long-lived reader tabs roll over locally as well as on the next counter tap.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  setInterval(() => { if (state.progress.day !== dayKey()) render(); }, 30_000);
}
function reportError(error) { console.error(error); setText('feedback', t().error); }
start().catch(reportError);
