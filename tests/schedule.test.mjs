import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_SETTINGS,isTimeString,normalizeSettings,nextOccurrence,withinCatchUpWindow} from '../core/schedule.js';

test('defaults are safe and use local scheduled times',()=>{
  assert.equal(DEFAULT_SETTINGS.morningEnabled,true);
  assert.equal(DEFAULT_SETTINGS.eveningEnabled,true);
  assert.equal(isTimeString('07:00'),true);
  assert.equal(isTimeString('23:59'),true);
  assert.equal(isTimeString('24:00'),false);
  assert.equal(isTimeString('7:00'),false);
});
test('corrupt preference values are normalized',()=>{
  assert.deepEqual(normalizeSettings({language:'xx',morningEnabled:'no',eveningTime:'33:55'}),DEFAULT_SETTINGS);
});
test('valid user preferences are preserved',()=>{
  assert.deepEqual(normalizeSettings({language:'en',morningEnabled:false,eveningEnabled:false,morningTime:'05:15',eveningTime:'19:40'}),{
    language:'en',morningEnabled:false,eveningEnabled:false,morningTime:'05:15',eveningTime:'19:40',
    countSoundEnabled:true,reminderSoundEnabled:true,soundVolume:.7
  });
});
test('nextOccurrence schedules later today when possible',()=>{
  const now = new Date(2026,10,17,6,0);
  const result = new Date(nextOccurrence('07:00',now));
  assert.equal(result.getDate(),17);assert.equal(result.getHours(),7);assert.equal(result.getMinutes(),0);
});
test('nextOccurrence schedules tomorrow when the time has passed',()=>{
  const now = new Date(2026,10,17,19,0);
  const result = new Date(nextOccurrence('07:00',now));
  assert.equal(result.getDate(),18);assert.equal(result.getHours(),7);
  assert.throws(()=>nextOccurrence('90:00',now));
});
test('missed reminder recovery is limited to 90 minutes',()=>{
  const now = Date.now();
  assert.equal(withinCatchUpWindow(now-45*60*1000,now),true);
  assert.equal(withinCatchUpWindow(now-100*60*1000,now),false);
  assert.equal(withinCatchUpWindow(now+1000,now),false);
});

test('sound defaults migrate older settings and volume clamps invalid values',()=>{
  const migrated=normalizeSettings({morningTime:'06:30'});
  assert.equal(migrated.countSoundEnabled,true);assert.equal(migrated.reminderSoundEnabled,true);assert.equal(migrated.soundVolume,.7);
  assert.equal(normalizeSettings({soundVolume:4}).soundVolume,1);
  assert.equal(normalizeSettings({soundVolume:-1}).soundVolume,0);
  assert.equal(normalizeSettings({soundVolume:NaN}).soundVolume,.7);
  assert.equal(normalizeSettings({soundVolume:'0'}).soundVolume,.7);
  assert.equal(normalizeSettings({countSoundEnabled:false,reminderSoundEnabled:false}).reminderSoundEnabled,false);
});
