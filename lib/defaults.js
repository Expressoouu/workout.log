import { LIBRARY } from './exercise-library.js';
import { CUSTOM, SCHEDULES } from './my-schedules.js';

// Default rows get FIXED ids derived from their name, so every device seeds the same rows and synced devices don't duplicate them.
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const exerciseId = (name) => `ex-${slug(name)}`;
export const templateId = (name) => `tpl-${slug(name)}`;

const GROUPS = new Map([
  ...Object.entries(LIBRARY).flatMap(([group, names]) => names.map((n) => [n, group])),
  ...Object.entries(CUSTOM).map(([n, group]) => [n, group]),
]);

// Fixed id for a default exercise/schedule name (case-insensitive), or undefined for the user's own.
const byName = new Map([...GROUPS.keys()].map((n) => [n.toLowerCase(), exerciseId(n)]));
const byTemplate = new Map(SCHEDULES.map((s) => [s.name.toLowerCase(), templateId(s.name)]));
export const defaultExerciseId = (name) => byName.get(name.toLowerCase());
export const defaultTemplateId = (name) => byTemplate.get(name.toLowerCase());

export function defaultRows() {
  return {
    exercises: [...GROUPS].map(([name, group]) => ({ id: exerciseId(name), name, group })),
    templates: SCHEDULES.map((s) => ({
      id: templateId(s.name),
      name: s.name,
      items: s.items.map((n) => ({ exerciseId: exerciseId(n), sets: 3, reps: 10, weight: 0 })),
    })),
  };
}

// Old numeric ids -> UUIDs (defaults keep their fixed ids), rewriting every foreign key.
export function migrate(old) {
  const ids = new Map();
  const remap = (oldId) => ids.get(oldId) ?? ids.set(oldId, crypto.randomUUID()).get(oldId); // unknown ids (deleted exercises) stay consistent
  const used = new Set();
  const pick = (fixed) => (fixed && !used.has(fixed) ? used.add(fixed) && fixed : crypto.randomUUID()); // two same-named rows must not collapse into one
  const items = (list) => list.map((it) => ({ ...it, exerciseId: remap(it.exerciseId) }));

  const exercises = (old.exercises ?? []).map((e) => {
    ids.set(e.id, pick(defaultExerciseId(e.name)));
    return { ...e, id: ids.get(e.id) };
  });
  return {
    exercises,
    templates: (old.templates ?? []).map((t) => ({ ...t, id: pick(defaultTemplateId(t.name)), items: items(t.items) })),
    sessions: (old.sessions ?? []).map((s) => ({ ...s, id: crypto.randomUUID(), items: items(s.items) })),
  };
}
