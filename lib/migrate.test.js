import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseId, migrate } from './defaults.js';

test('migrate remaps numeric ids and foreign keys to strings', () => {
  const r = migrate({
    exercises: [{ id: 1, name: 'Back Squat', group: 'Quads' }, { id: 2, name: 'Mine', group: 'Custom' }, { id: 3, name: 'Mine', group: 'Custom' }],
    templates: [{ id: 1, name: 'Leg day', items: [{ exerciseId: 1 }, { exerciseId: 99 }] }],
    sessions: [{ id: 5, date: '2026-10-01', items: [{ exerciseId: 2 }, { exerciseId: 99 }] }],
  });
  assert.equal(r.exercises[0].id, exerciseId('Back Squat')); // default keeps its fixed id
  assert.equal(new Set(r.exercises.map((e) => e.id)).size, 3);
  assert.equal(r.templates[0].items[0].exerciseId, r.exercises[0].id);
  assert.equal(r.sessions[0].items[0].exerciseId, r.exercises[1].id);
  assert.equal(r.sessions[0].items[1].exerciseId, r.templates[0].items[1].exerciseId); // dangling ids stay consistent
  assert.ok([...r.exercises, ...r.templates, ...r.sessions].every((x) => typeof x.id === 'string'));
});
