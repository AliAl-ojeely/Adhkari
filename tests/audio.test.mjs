import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { createReminderPlayer } from '../core/reminder-audio.js';

function apiFixture() {
  const state = { open: false, creates: 0, messages: [], failCreate: false, failPlay: false };
  const api = {
    runtime: { getURL: p => `chrome-extension://adhkari/${p}`, getContexts: async () => state.open ? [{}] : [],
      sendMessage: async message => { state.messages.push(message); return state.failPlay ? { ok: false, error: 'blocked' } : { ok: true }; } },
    offscreen: { createDocument: async options => { state.creates++; assert.deepEqual(options.reasons, ['AUDIO_PLAYBACK']);
      await new Promise(resolve => setTimeout(resolve, 5));
      if (state.failCreate) throw Error('create failed'); state.open = true;
    } }
  };
  return { state, api };
}
test('concurrent audio requests create one document and reuse the open one', async () => {
  const { state, api } = apiFixture(); const play = createReminderPlayer(api);
  await Promise.all([play(.7), play(.4)]);
  assert.equal(state.creates, 1); assert.equal(state.messages.length, 2);
  assert.equal(state.messages[0].target, 'adhkari:audio');
  await play(.3); assert.equal(state.creates, 1);
});
test('the audio document is recreated after the browser closes it for silence', async () => {
  const { state, api } = apiFixture(); const play = createReminderPlayer(api);
  await play(.7); state.open = false; await play(.7);
  assert.equal(state.creates, 2);
});
test('audio document creation failures do not poison later retries', async () => {
  const { state, api } = apiFixture(); const play = createReminderPlayer(api);
  state.failCreate = true; await assert.rejects(play(.7), /create failed/);
  state.failCreate = false; await play(.7); assert.equal(state.creates, 2);
});
test('playback failures are reported instead of claiming success', async () => {
  const { state, api } = apiFixture(); const play = createReminderPlayer(api);
  state.failPlay = true; await assert.rejects(play(.7), /blocked/);
});
test('all three cues are distinct local mono PCM files with nonzero samples', async () => {
  const files = await Promise.all(['tick','complete','reminder'].map(name => readFile(new URL(`../audio/${name}.wav`, import.meta.url))));
  for (const bytes of files) {
    assert.equal(bytes.toString('ascii',0,4),'RIFF'); assert.equal(bytes.toString('ascii',8,12),'WAVE');
    assert.equal(bytes.readUInt16LE(20),1); assert.equal(bytes.readUInt16LE(22),1);
    assert.equal(bytes.readUInt32LE(24),44100); assert.equal(bytes.readUInt16LE(34),16);
    assert.ok(bytes.subarray(44).some(value => value !== 0));
  }
  assert.ok(files[0].length < files[1].length && files[1].length < files[2].length);
});
test('offscreen plays the bundled reminder, validates sender, coalesces overlaps and reports blocking', async () => {
  let listener; const clips = [];
  class FakeAudio {
    constructor(url) { this.url = url; this.paused = true; this.ended = false; clips.push(this); }
    addEventListener() {}
    play() { if (this.fail) return Promise.reject(Object.assign(Error('blocked'), { name: 'NotAllowedError' })); this.paused = false; return Promise.resolve(); }
  }
  const context = vm.createContext({ Audio: FakeAudio, chrome: { runtime: { id: 'adhkari', getURL: p => p, onMessage: { addListener: fn => listener = fn } } } });
  vm.runInContext(await readFile(new URL('../audio/offscreen.js', import.meta.url),'utf8'), context);
  const send = message => new Promise(resolve => listener(message, { id: 'adhkari' }, resolve));
  assert.equal(listener({ target: 'adhkari:audio',type: 'play-reminder' }, { id: 'other' }, () => {}), false);
  assert.equal(clips.length,0);
  let answer = await send({ target:'adhkari:audio',type:'play-reminder',volume:.4 });
  assert.equal(answer.ok,true); assert.equal(clips[0].url,'audio/reminder.wav'); assert.equal(clips[0].volume,.4);
  answer = await send({ target:'adhkari:audio',type:'play-reminder',volume:.9 });
  assert.equal(answer.coalesced,true); assert.equal(clips.length,1);
  clips[0].ended = true;
  FakeAudio.prototype.play = function() { return Promise.reject(Object.assign(Error('blocked'),{name:'NotAllowedError'})); };
  answer = await send({ target:'adhkari:audio',type:'play-reminder',volume:100 });
  assert.equal(answer.ok,false); assert.match(answer.error,/blocked/); assert.equal(clips[1].volume,1);
});
