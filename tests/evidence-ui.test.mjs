import test from 'node:test';
import assert from 'node:assert/strict';
import {executeUi, storageMock, settle} from './dom-harness.mjs';
import {ADHKAR, entriesFor} from '../core/catalog.js';
import {incrementRecitation} from '../core/counter.js';
import {normalizeSettings} from '../core/schedule.js';
const root = new URL('../', import.meta.url);

function backend(initial = {}) {
  const store = storageMock(initial), messages = [];
  const chrome = {storage: store.storage, runtime: {
    getURL: path => `chrome-extension://local-test/${path}`,
    sendMessage: async message => {
      messages.push(message);
      if (message.type === 'adhkari:count') {
        const result = incrementRecitation(store.data.progress, message.section, message.entryId);
        await store.storage.local.set({progress: result.progress});
        return {ok: true, ...result};
      }
      if (message.type === 'adhkari:update-settings') {
        const settings = normalizeSettings({...store.data.settings, ...message.patch});
        await store.storage.local.set({settings});
        return {ok: true, settings};
      }
      if (message.type === 'adhkari:test') return {ok: true, audioRequested: true, audioOk: true, notificationOk: true};
      throw new Error(`Unexpected request: ${message.type}`);
    }
  }};
  return {chrome, messages, data: store.data};
}
function open(store, search = '?section=morning') {
  return executeUi({root, html: 'ui/popup.html', modules: ['core/catalog.js', 'core/schedule.js', 'ui/sounds.js', 'ui/app.js'], chrome: store.chrome, search});
}

function allText(ui) { return ui.element('#evidence-body').textContent; }

test('actual source panel renders cited hadith, narrator, grading and benefit in both UI languages', async () => {
  const store = backend(), ui = await open(store), entry = entriesFor('morning')[0];
  assert.ok(entry.evidence?.hadiths?.length, 'the displayed card must carry research metadata');
  const hadith = entry.evidence.hadiths[0];
  for (const expected of [hadith.labelAr, hadith.narratorAr, hadith.gradeAr, entry.evidence.virtueAr]) {
    assert.ok(expected, 'source fields must not be empty');
    assert.ok(allText(ui).includes(expected), expected);
  }
  const links = ui.element('#evidence-body').querySelectorAll('a');
  assert.ok(links.some(link => link.href === hadith.url));
  assert.ok(links.every(link => link.target === '_blank' && link.rel === 'noopener noreferrer'));
  await ui.click('#language-button'); await settle();
  for (const expected of [hadith.labelEn, hadith.narratorEn, hadith.gradeEn, entry.evidence.virtueEn]) assert.ok(allText(ui).includes(expected), expected);
  assert.equal(ui.element('#evidence-title').textContent, 'Source & benefit');
  assert.deepEqual(ui.errors, []);
});

test('Quran cards expose their verse location and the matching source without inserting HTML', async () => {
  const entry = ADHKAR.find(item => item.evidence?.quran?.length);
  assert.ok(entry, 'catalogue includes Quran with explicit verse references');
  const section = entry.section === 'both' ? 'morning' : entry.section;
  const ui = await open(backend(), `?section=${section}`);
  await ui.click(`#entry-option-${entry.id}`);
  assert.equal(ui.element('#dhikr-text').textContent, entry.text);
  for (const reference of entry.evidence.quran) {
    assert.ok(allText(ui).includes(reference.labelAr));
    assert.ok(ui.element('#evidence-body').querySelectorAll('a').some(link => link.href === reference.url));
  }
  assert.equal(ui.element('#evidence-body').innerHTML, '', 'dynamic evidence is constructed with DOM text nodes, not HTML interpolation');
});

test('source details remain open while counting and translating, and close for a new card', async () => {
  const store = backend(), ui = await open(store);
  ui.element('#item-evidence').open = true;
  await ui.click('#counter-status');
  assert.equal(ui.element('#item-evidence').open, true);
  await ui.click('#language-button');
  assert.equal(ui.element('#item-evidence').open, true);
  await ui.click('#next-button');
  assert.equal(ui.element('#item-evidence').open, false);
  assert.equal(ui.element(`#entry-option-${entriesFor('morning')[1].id}`).getAttribute('aria-pressed'), 'true');
});

test('daily navigation uses one persistent daily count and reminder tests always target a reminder period', async () => {
  const store = backend({settings: {language: 'en'}}), ui = await open(store);
  await ui.click('#tab-daily');
  const entry = entriesFor('daily')[0];
  assert.equal(ui.element('#hero-title').textContent, 'Daily remembrance');
  await ui.click('#counter-status');
  assert.equal(store.data.progress.daily[entry.id], 1);
  await ui.click('#tab-evening');
  await ui.click('#tab-daily');
  assert.equal(ui.element('#counter-status').textContent, `1 / ${entry.repeats}`);
  const reopened = await open(store, '?section=daily');
  assert.equal(reopened.element('#counter-status').textContent, `1 / ${entry.repeats}`);
  await reopened.click('#test-button');
  const request = store.messages.filter(message => message.type === 'adhkari:test').at(-1);
  assert.ok(['morning', 'evening'].includes(request.section));
  assert.deepEqual(ui.errors, []);
  assert.deepEqual(reopened.errors, []);
});

test('mouse dragging scrolls blank space but leaves text and buttons available for normal interaction', async () => {
  const ui = await open(backend());
  const root = ui.document.scrollingElement;
  root.scrollHeight = 2000; root.clientHeight = 600; root.scrollTop = 0;
  const pointer = {pointerType: 'mouse', button: 0, pointerId: 1, clientY: 200};
  await ui.element('#reading-region').dispatch('pointerdown', pointer);
  const moved = await ui.document.dispatch('pointermove', {...pointer, clientY: 120});
  assert.equal(root.scrollTop, 80);
  assert.equal(moved.defaultPrevented, true);
  await ui.document.dispatch('pointerup', pointer);
  assert.equal(ui.element('#reading-region').classList.contains('is-dragging'), false);
  for (const target of ['#dhikr-text', '#count-button', '#entry-picker']) {
    await ui.element(target).dispatch('pointerdown', pointer);
    const ignored = await ui.document.dispatch('pointermove', {...pointer, clientY: 50});
    assert.equal(root.scrollTop, 80);
    assert.equal(ignored.defaultPrevented, false);
    await ui.document.dispatch('pointerup', pointer);
  }
  const nativeWheel = await ui.document.dispatch('wheel', {deltaY: 100});
  assert.equal(nativeWheel.defaultPrevented, false);
});
