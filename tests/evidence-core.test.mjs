import test from 'node:test';
import assert from 'node:assert/strict';
import {ADHKAR,entriesFor,normalizeProgress,countCompleted} from '../core/catalog.js';
import {incrementRecitation} from '../core/counter.js';
const today='2026-11-28', get=id=>ADHKAR.find(e=>e.id===id);

test('every card supplies bilingual narrator, attributed grade, count, timing and benefit',()=>{
  const allowed=new Set(['sunnah.com','dorar.net','quran.com']);
  for(const item of ADHKAR){
    const e=item.evidence;
    for(const key of ['virtueAr','virtueEn','timingAr','timingEn','countAr','countEn'])assert.ok(e[key]?.trim(),`${item.id}: ${key}`);
    assert.ok(e.hadiths.length,item.id);
    for(const h of e.hadiths){
      for(const key of ['labelAr','labelEn','narratorAr','narratorEn','gradeAr','gradeEn'])assert.ok(h[key]?.trim(),`${item.id}: ${key}`);
      assert.equal(new URL(h.url).protocol,'https:');assert.ok(allowed.has(new URL(h.url).hostname));
    }
  }
});
test('daily goals never appear as independent morning or evening goals',()=>{
  assert.equal(entriesFor('daily').length,4);
  for(const id of ['tahlil-daily','istighfar-daily','ayat-al-kursi','salawat-general']){
    assert.ok(entriesFor('daily').some(e=>e.id===id));
    for(const s of ['morning','evening'])assert.ok(!entriesFor(s).some(e=>e.id===id));
  }
  assert.ok(!entriesFor('daily').some(e=>e.id==='tasbih'));
  assert.equal(get('tasbih').countScope,'period');
  assert.equal(get('tahlil-daily').countScope,'day');
});
test('legacy progress retains valid counts and moves completed Quran reading without summing periods',()=>{
  const old={day:today,morning:{tasbih:12,contentment:2,'ayat-al-kursi':1,reliance:1},evening:{tasbih:6,'ayat-al-kursi':1}};
  const p=normalizeProgress(old,today);
  assert.equal(p.morning.tasbih,12);assert.equal(p.morning.contentment,2);assert.equal(p.evening.tasbih,6);
  assert.equal(p.daily['ayat-al-kursi'],1);assert.equal(p.daily['tahlil-daily'],undefined);
  assert.equal(p.morning.reliance,undefined);assert.equal(old.morning.reliance,1);
});
test('daily hundred survives period navigation, caps exactly and rejects incorrect sections',()=>{
  let p;
  for(let i=0;i<99;i++)p=incrementRecitation(p,'daily','tahlil-daily',today).progress;
  p=incrementRecitation(p,'morning','contentment',today).progress;
  p=incrementRecitation(p,'evening','contentment',today).progress;
  assert.equal(p.daily['tahlil-daily'],99);assert.equal(countCompleted(p,'daily'),0);
  const end=incrementRecitation(p,'daily','tahlil-daily',today);
  assert.equal(end.sound,'complete');assert.equal(end.progress.daily['tahlil-daily'],100);
  assert.equal(incrementRecitation(end.progress,'daily','tahlil-daily',today).changed,false);
  assert.throws(()=>incrementRecitation(p,'morning','tahlil-daily',today));
  assert.throws(()=>incrementRecitation(p,'evening','istighfar-daily',today));
  assert.deepEqual(normalizeProgress(end.progress,'2026-11-29'),{day:'2026-11-29',morning:{},evening:{},daily:{}});
});
test('Quran locations, Fajr timing and bedtime-specific protection stay explicit',()=>{
  assert.equal(get('ayat-al-kursi').evidence.quran[0].url,'https://quran.com/2/255');
  assert.match(get('ayat-al-kursi').evidence.timingAr,/النوم/);
  for(const [id,surah]of [['surah-ikhlas',112],['surah-falaq',113],['surah-nas',114]])assert.equal(get(id).evidence.quran[0].url,`https://quran.com/${surah}`);
  assert.match(get('beneficial-knowledge').evidence.timingAr,/بعد السلام من صلاة الفجر/);
  assert.match(get('sayyid-al-istighfar').evidence.virtueAr,/موقناً/);
});
test('source-sensitive variants never blend counts, URLs or hadith wording',()=>{
  assert.ok(get('evening-refuge').evidence.hadiths.some(h=>h.url==='https://sunnah.com/tirmidhi:3604b'));
  assert.ok(!get('knower-unseen').text.includes('أَقْتَرِفَ'));
  assert.equal(get('tahlil-period').repeats,1);assert.ok(!get('tahlil-period').text.includes('يُحْيِي'));
  assert.match(get('istighfar-daily').evidence.notesAr,/المائة في مسلم/);
  assert.equal(get('salawat-general').hisnNumber,null);
});
test('strict selection does not quietly reintroduce deferred timed reports',()=>{
  for(const id of ['reliance','gratitude-morning','gratitude-evening','bodily-wellbeing','day-blessings','night-blessings','salawat-ten','hasbi-allah','witnessing-morning'])assert.equal(get(id),undefined);
  assert.equal(get('salawat-general').repeats,1);
});
