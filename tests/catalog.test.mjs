import test from 'node:test';
import assert from 'node:assert/strict';
import {ADHKAR, entriesFor, dayKey, normalizeProgress, countCompleted} from '../core/catalog.js';

const today = '2026-11-17';

test('expanded set contains distinct sourced entries', () => {
  assert.equal(ADHKAR.length, 23);
  assert.equal(new Set(ADHKAR.map(x => x.id)).size, ADHKAR.length);
  assert.equal(entriesFor('morning').length, 15);
  assert.equal(entriesFor('evening').length, 14);
  for (const item of ADHKAR) {
    assert.ok(item.text.length > 10);
    assert.ok(item.evidence.hadiths.length);
    assert.equal(new URL(item.source).protocol, 'https:');
    assert.ok(Number.isInteger(item.repeats) && item.repeats > 0);
  }
});
test('group filtering includes shared adhkar only', () => {
  assert.ok(entriesFor('morning').some(x => x.id === 'morning-opening'));
  assert.ok(!entriesFor('morning').some(x => x.id === 'evening-opening'));
  assert.ok(entriesFor('evening').some(x => x.id === 'evening-opening'));
  assert.ok(!entriesFor('evening').some(x => x.id === 'morning-opening'));
  assert.throws(() => entriesFor('all'));
});
test('morning and evening starter data preserve verified repeat counts', () => {
  assert.equal(ADHKAR.find(x => x.id === 'contentment').repeats, 3);
  assert.equal(ADHKAR.find(x => x.id === 'tasbih').repeats, 100);
});
test('progress resets each calendar day', () => {
  const old = {day:'2026-11-16',morning:{tasbih:80},evening:{tasbih:30}};
  assert.deepEqual(normalizeProgress(old,today), {day:today,morning:{},evening:{},daily:{}});
});
test('progress clamps invalid and oversized counts', () => {
  const saved = {day:today,morning:{tasbih:500,contentment:-7,'morning-opening':'2'},evening:{tasbih:'NaN'}};
  const p = normalizeProgress(saved,today);
  assert.equal(p.morning.tasbih,100);
  assert.equal(p.morning.contentment,0);
  assert.equal(p.morning['morning-opening'],1);
  assert.equal(p.evening.tasbih,undefined);
});
test('completed items require the correct number of repetitions', () => {
  const p = normalizeProgress({day:today,morning:{'morning-opening':1,contentment:3,tasbih:100}},today);
  assert.equal(countCompleted(p,'morning'),3);
  assert.equal(countCompleted(p,'evening'),0);
});
test('dayKey uses local calendar fields', () => {
  assert.equal(dayKey(new Date(2026,10,17,23,59)),today);
});

test('new cards preserve period-specific variants and counts', () => {
  const byId=id=>ADHKAR.find(x=>x.id===id);
  for(const id of ['surah-ikhlas','surah-falaq','surah-nas','bismillah-protection']) assert.equal(byId(id).repeats,3);
  assert.equal(byId('ayat-al-kursi').repeats,1);
  assert.equal(byId('morning-glorification').section,'morning');
  assert.equal(byId('evening-refuge').section,'evening');
  assert.equal(byId('evening-refuge').repeats,3);
  assert.match(byId('dominion-evening').text,/اللَّيْلَةِ/);
  assert.match(byId('beneficial-knowledge').evidence.timingAr,/بعد السلام من صلاة الفجر/);
  assert.match(byId('fitrah-evening').text,/أَمْسَيْنَا/);
});
test('book reference links remain correct and general salawat cites its actual source',()=>{
  for(const item of ADHKAR) {
    if(item.hisnNumber) assert.equal(Number(item.source.split('/').at(-1)),item.hisnNumber+1);
    else assert.equal(item.source,'https://sunnah.com/bukhari:3370');
  }
});
