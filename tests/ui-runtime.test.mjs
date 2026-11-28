import test from 'node:test';
import assert from 'node:assert/strict';
import {executeUi,storageMock,settle} from './dom-harness.mjs';
import {incrementRecitation} from '../core/counter.js';
import {normalizeSettings as adhkariSettings} from '../core/schedule.js';
const root=new URL('../',import.meta.url);

function adhkariMock(initial={}) {
  const storage=storageMock(initial),messages=[];
  const behavior={countFailure:false,testResult:{ok:true,audioRequested:true,audioOk:true,notificationOk:true}};
  const chrome={storage:storage.storage,runtime:{getURL:path=>'chrome-extension://local-test/'+path,sendMessage:async message=>{
    messages.push(message);
    if(message.type==='adhkari:count') {
      if(behavior.countFailure)return {ok:false};
      const result=incrementRecitation(storage.data.progress,message.section,message.entryId);
      await storage.storage.local.set({progress:result.progress});return {ok:true,...result};
    }
    if(message.type==='adhkari:update-settings') {
      const settings=adhkariSettings({...storage.data.settings,...message.patch});
      await storage.storage.local.set({settings});return {ok:true,settings};
    }
    if(message.type==='adhkari:test')return behavior.testResult;
    if(message.type==='adhkari:reschedule')return {ok:true};
    throw new Error('Unexpected UI request: '+message.type);
  }}};
  return {chrome,data:storage.data,messages,behavior};
}
const loadAdhkari=(backend,options={})=>executeUi({root,html:'ui/popup.html',modules:['core/catalog.js','core/schedule.js','ui/sounds.js','ui/app.js'],chrome:backend.chrome,search:'?section=morning',...options});
test('actual Adhkari numeric button counts 0/3 to 3/3, requests tick tick complete, and stays on the completed dhikr',async()=>{
  const backend=adhkariMock({settings:{language:'en'}}),ui=await loadAdhkari(backend);
  await ui.click('#next-button');
  assert.equal(ui.element('#item-title').textContent,'Contentment in faith');
  assert.equal(ui.element('#counter-status').textContent,'0 / 3');
  for(let count=1;count<=3;count++){
    // Click the displayed number itself, verifying real HTML ancestry and bubbling.
    await ui.click('#counter-status');
    assert.equal(ui.element('#counter-status').textContent,`${count} / 3`);
  }
  assert.deepEqual(ui.sounds.map(sound=>sound.src.split('/').at(-1)),['tick.wav','tick.wav','complete.wav']);
  assert.equal(ui.element('#item-title').textContent,'Contentment in faith','completion must not jump to the next item');
  assert.equal(ui.element('#count-button').disabled,true);
  assert.equal(ui.element('#counter-title').textContent,'This dhikr is complete');
  await ui.click('#counter-status');assert.equal(backend.data.progress.morning.contentment,3);
  assert.equal(ui.sounds.length,3,'a completed counter cannot play an additional sound');
  assert.equal(backend.messages.filter(message=>message.type==='adhkari:count').length,3);
});

test('actual Adhkari UI restores saved counts and keeps morning/evening independent',async()=>{
  const backend=adhkariMock({settings:{language:'en'}}),ui=await loadAdhkari(backend);
  await ui.click('#next-button');await ui.click('#counter-status');
  const reopened=await loadAdhkari(backend);await reopened.click('#next-button');
  assert.equal(reopened.element('#counter-status').textContent,'1 / 3');
  await reopened.click('#tab-evening');await reopened.click('#next-button');
  assert.equal(reopened.element('#counter-status').textContent,'0 / 3');
  await reopened.click('#counter-status');await reopened.click('#tab-morning');await reopened.click('#next-button');
  assert.equal(reopened.element('#counter-status').textContent,'1 / 3');
  assert.equal(backend.data.progress.morning.contentment,1);assert.equal(backend.data.progress.evening.contentment,1);
});

test('actual Adhkari mute setting preserves counting and Arabic/English switches preserve progress',async()=>{
  const backend=adhkariMock(),ui=await loadAdhkari(backend);
  assert.equal(ui.document.documentElement.dir,'rtl');
  await ui.click('#next-button');await ui.change('#count-sound-enabled',{checked:false});await ui.click('#counter-status');
  assert.equal(backend.data.progress.morning.contentment,1);assert.equal(ui.sounds.length,0);
  await ui.click('#language-button');await settle();
  assert.equal(ui.document.documentElement.lang,'en');assert.equal(ui.element('#counter-status').textContent,'1 / 3');
  await ui.change('#count-sound-enabled',{checked:true});await ui.click('#counter-status');
  assert.equal(ui.sounds.length,1);assert.ok(ui.sounds[0].src.endsWith('/tick.wav'));
  await ui.click('#language-button');await settle();assert.equal(ui.document.documentElement.lang,'ar');
  assert.equal(backend.data.progress.morning.contentment,2);
});

test('actual Adhkari failures are visible without claiming a saved count or successful reminder audio',async()=>{
  const backend=adhkariMock({settings:{language:'en'}}),ui=await loadAdhkari(backend);
  backend.behavior.countFailure=true;await ui.click('#counter-status');
  assert.equal(ui.element('#counter-status').textContent,'0 / 1');
  assert.match(ui.element('#counter-feedback').textContent,/Could not confirm/);assert.equal(ui.sounds.length,0);
  backend.behavior.testResult={ok:false,audioRequested:true,audioOk:false,notificationOk:true};
  await ui.click('#test-button');assert.match(ui.element('#feedback').textContent,/Sound did not start/);
  assert.equal(ui.element('#test-button').disabled,false);
});

test('actual Adhkari reports playback rejection after saving the counter',async()=>{
  const backend=adhkariMock({settings:{language:'en'}}),ui=await loadAdhkari(backend,{audioFailure:true});
  await ui.click('#counter-status');await settle();
  assert.equal(backend.data.progress.morning['morning-opening'],1);
  assert.match(ui.element('#counter-feedback').textContent,/Sound did not start/);
  assert.equal(ui.element('#count-button').disabled,true);
});
