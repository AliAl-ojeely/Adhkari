import test from 'node:test';
import assert from 'node:assert/strict';

function fakeChrome(initial = {}) {
  const callbacks = {};
  const state = { stored: {}, alarms: new Map(), notifications: [], opened: [], audio: [], offscreenOpen: false, offscreenCreates: 0, soundFails: false, notificationFails: false, alarmGets: 0, ...initial };
  const read = async keys => structuredClone(Object.fromEntries((Array.isArray(keys) ? keys : [keys]).filter(key => Object.hasOwn(state.stored,key)).map(key => [key,state.stored[key]])));
  const chrome = {
    runtime: { id:'adhkari', onInstalled:{addListener:f=>callbacks.installed=f}, onStartup:{addListener:f=>callbacks.startup=f}, onMessage:{addListener:f=>callbacks.message=f},getURL:path=>`chrome-extension://test/${path}`,
      getContexts:async()=>state.offscreenOpen?[{}]:[],sendMessage:async message=>{state.audio.push(message);return state.soundFails?{ok:false,error:'blocked'}:{ok:true};} },
    offscreen:{createDocument:async()=>{state.offscreenCreates++;state.offscreenOpen=true;}},
    storage: {local:{get:read,set:async data=>Object.assign(state.stored,structuredClone(data))}},
    alarms: {get:async key=>{state.alarmGets++;const alarm=state.alarms.get(key);return alarm?{name:key,scheduledTime:alarm.when}:undefined;},clear:async key=>state.alarms.delete(key),create:async (key,options)=>{state.alarms.set(key,options)},onAlarm:{addListener:f=>callbacks.alarm=f}},
    notifications:{create:async (id,options)=>{if(state.notificationFails)throw Error('notification disabled');state.notifications.push({id,options});return id;},clear:async()=>true,onClicked:{addListener:f=>callbacks.clicked=f},onButtonClicked:{addListener:f=>callbacks.button=f}},
    tabs:{create:async options=>{state.opened.push(options);return options}}
  };
  return {chrome,callbacks,state};
}
async function until(ok) {
  for(let i=0;i<100;i++){if(ok())return;await new Promise(resolve=>setTimeout(resolve,4));}
  throw Error('Asynchronous operation did not complete');
}
function request(callbacks,message) {
  return new Promise((resolve,reject)=>{try{callbacks.message(message,{id:'adhkari'},resolve);}catch(error){reject(error);}});
}
let fixtureIndex=0;
async function fixture(initial) {
  const setup=fakeChrome(initial);globalThis.chrome=setup.chrome;
  await import(`../worker.js?runtime-test=${++fixtureIndex}`);
  await until(()=>setup.state.alarmGets>=2);
  return setup;
}

test('worker schedules local reminders, sounds a closed-popup test and respects disabled snoozes',async()=>{
  const {callbacks,state}=await fixture();
  callbacks.installed();
  await until(()=>state.stored.scheduledFor?.morning && state.stored.scheduledFor?.evening);
  assert.ok(state.alarms.get('adhkari:daily:morning').when > Date.now());
  let answer=await request(callbacks,{type:'adhkari:test',section:'morning'});
  assert.equal(answer.ok,true);assert.equal(answer.audioOk,true);assert.equal(answer.notificationOk,true);
  assert.equal(state.notifications.length,1);assert.match(state.notifications[0].options.title,/الصباح/);
  assert.equal(state.notifications[0].options.silent,true);assert.equal(state.audio.length,1);
  assert.equal(state.audio[0].volume,.7);assert.equal(state.offscreenCreates,1);
  callbacks.button(state.notifications[0].id,0);
  await until(()=>state.opened.length===1);assert.match(state.opened[0].url,/reader\.html\?section=morning/);
  state.stored.settings={morningEnabled:false,eveningEnabled:true};
  answer=await request(callbacks,{type:'adhkari:reschedule'});
  assert.equal(answer.ok,true);assert.equal(state.alarms.has('adhkari:daily:morning'),false);
  callbacks.alarm({name:'adhkari:snooze:morning'});await new Promise(resolve=>setTimeout(resolve,25));
  assert.equal(state.notifications.length,1);assert.equal(state.audio.length,1);
});
test('reminder audio still plays if OS notification creation rejects',async()=>{
  const {callbacks,state}=await fixture();state.notificationFails=true;
  const answer=await request(callbacks,{type:'adhkari:test',section:'evening'});
  assert.equal(answer.audioOk,true);assert.equal(answer.notificationOk,false);assert.equal(answer.ok,false);
  assert.equal(state.audio.length,1);
});
test('audio failure preserves visual notification and is reported to the UI',async()=>{
  const {callbacks,state}=await fixture();state.soundFails=true;
  const answer=await request(callbacks,{type:'adhkari:test',section:'morning'});
  assert.equal(answer.ok,false);assert.equal(answer.audioOk,false);assert.equal(answer.notificationOk,true);
  assert.match(state.stored.lastReminderStatus.audioError,/blocked/);
});
test('muted reminder setting or zero volume does not create an audio document',async()=>{
  const {callbacks,state}=await fixture();state.stored.settings={reminderSoundEnabled:false};
  let answer=await request(callbacks,{type:'adhkari:test',section:'morning'});
  assert.equal(answer.ok,true);assert.equal(answer.audioRequested,false);assert.equal(state.offscreenCreates,0);
  state.stored.settings={reminderSoundEnabled:true,soundVolume:0};
  answer=await request(callbacks,{type:'adhkari:test',section:'morning'});
  assert.equal(answer.audioRequested,false);assert.equal(state.offscreenCreates,0);
});
test('simultaneous duplicate daily alarms produce only one sound and keep the other period schedule',async()=>{
  const {callbacks,state}=await fixture();
  const untouched=Date.now()+3000;state.alarms.set('adhkari:daily:evening',{when:untouched});
  state.stored.scheduledFor={evening:untouched};
  callbacks.alarm({name:'adhkari:daily:morning'});callbacks.alarm({name:'adhkari:daily:morning'});
  await until(()=>state.stored.lastNotified?.morning && state.stored.scheduledFor?.morning);
  await new Promise(resolve=>setTimeout(resolve,15));
  assert.equal(state.audio.length,1);assert.equal(state.notifications.length,1);
  assert.equal(state.alarms.get('adhkari:daily:evening').when,untouched);
});
test('concurrent reader and popup increments serialize and never overcount',async()=>{
  const {callbacks,state}=await fixture();
  const results=await Promise.all(Array.from({length:5},()=>request(callbacks,{type:'adhkari:count',section:'morning',entryId:'contentment'})));
  assert.deepEqual(results.map(r=>r.sound),['tick','tick','complete',null,null]);
  assert.equal(state.stored.progress.morning.contentment,3);
  assert.equal(state.stored.progress.evening.contentment,undefined);
  assert.equal(state.audio.length,0,'counter sound is played in the interactive UI, not the reminder document');
});
test('malformed count messages fail without storing invalid entries',async()=>{
  const {callbacks,state}=await fixture();
  const result=await request(callbacks,{type:'adhkari:count',section:'morning',entryId:'missing'});
  assert.equal(result.ok,false);assert.equal(state.stored.progress,undefined);
});
test('restart catches up a recent missed reminder with sound and schedules tomorrow',async()=>{
  const {callbacks,state}=await fixture();
  state.stored.settings={morningEnabled:true,eveningEnabled:false};
  state.stored.scheduledFor={morning:Date.now()-45*60*1000};state.alarms.delete('adhkari:daily:morning');callbacks.startup();
  await until(()=>state.stored.lastNotified?.morning && state.stored.scheduledFor?.morning>Date.now());
  assert.equal(state.audio.length,1);assert.equal(state.notifications.length,1);
});

test('cold worker startup restores a missing future alarm at its saved time',async()=>{
  const future=Date.now()+120_000;
  const {state}=await fixture({stored:{settings:{eveningEnabled:false},scheduledFor:{morning:future}}});
  assert.equal(state.alarms.get('adhkari:daily:morning').when,future);
  assert.equal(state.audio.length,0);
});
test('cold worker startup preserves an already queued overdue alarm exactly',async()=>{
  const due=Date.now()-60_000;
  const {state}=await fixture({stored:{settings:{eveningEnabled:false},scheduledFor:{morning:due}},alarms:new Map([['adhkari:daily:morning',{when:due}]])});
  assert.equal(state.alarms.get('adhkari:daily:morning').when,due);
  assert.equal(state.stored.scheduledFor.morning,due);
  assert.equal(state.audio.length,0,'existing overdue alarm is left for its normal event');
});
test('cold worker catches up a lost recent alarm once, then deduplicates a late event',async()=>{
  const due=Date.now()-10*60_000;
  const {callbacks,state}=await fixture({stored:{settings:{eveningEnabled:false},scheduledFor:{morning:due}}});
  assert.equal(state.audio.length,1);
  assert.ok(state.alarms.get('adhkari:daily:morning').when>Date.now());
  callbacks.alarm({name:'adhkari:daily:morning'});
  await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(state.audio.length,1);
});
test('cold worker does not play a stale missing alarm outside the catchup window',async()=>{
  const {state}=await fixture({stored:{settings:{eveningEnabled:false},scheduledFor:{morning:Date.now()-3*60*60_000}}});
  assert.equal(state.audio.length,0);assert.ok(state.alarms.get('adhkari:daily:morning').when>Date.now());
});
test('concurrent settings patches preserve unrelated preferences and do not postpone alarms',async()=>{
  const {callbacks,state}=await fixture();
  const morningWhen=state.alarms.get('adhkari:daily:morning').when;
  const replies=await Promise.all([
    request(callbacks,{type:'adhkari:update-settings',patch:{reminderSoundEnabled:false}}),
    request(callbacks,{type:'adhkari:update-settings',patch:{language:'en'}}),
    request(callbacks,{type:'adhkari:update-settings',patch:{soundVolume:.3}})
  ]);
  assert.ok(replies.every(reply=>reply.ok));
  assert.equal(state.stored.settings.reminderSoundEnabled,false);
  assert.equal(state.stored.settings.language,'en');assert.equal(state.stored.settings.soundVolume,.3);
  assert.equal(state.alarms.get('adhkari:daily:morning').when,morningWhen);
  assert.equal(replies.at(-1).settings.reminderSoundEnabled,false);
});
test('time and enabled patches update only the changed reminder period',async()=>{
  const {callbacks,state}=await fixture();
  const eveningWhen=state.alarms.get('adhkari:daily:evening').when;
  let reply=await request(callbacks,{type:'adhkari:update-settings',patch:{morningTime:'05:10'}});
  assert.equal(reply.ok,true);assert.equal(state.stored.settings.morningTime,'05:10');
  assert.equal(new Date(state.alarms.get('adhkari:daily:morning').when).getHours(),5);
  assert.equal(new Date(state.alarms.get('adhkari:daily:morning').when).getMinutes(),10);
  assert.equal(state.alarms.get('adhkari:daily:evening').when,eveningWhen);
  reply=await request(callbacks,{type:'adhkari:update-settings',patch:{morningEnabled:false}});
  assert.equal(reply.ok,true);assert.equal(state.alarms.has('adhkari:daily:morning'),false);
});
