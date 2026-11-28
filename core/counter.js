import { dayKey, entriesFor, normalizeProgress } from './catalog.js';

/** Pure, capped counter update. Period counts stay independent; daily goals have one map. */
export function incrementRecitation(saved, section, entryId, today = dayKey()) {
  const entry = entriesFor(section).find(item => item.id === entryId);
  if (!entry) throw new Error('Unknown remembrance');
  const progress = normalizeProgress(saved, today);
  const previous = progress[section][entry.id] || 0;
  if (previous >= entry.repeats) return { progress, changed: false, sound: null, complete: true };
  const next = previous + 1;
  progress[section][entry.id] = next;
  return { progress, changed: true, sound: next === entry.repeats ? 'complete' : 'tick', complete: next === entry.repeats };
}
