import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultRows, defaultExerciseId, exerciseId } from './defaults.js';

test('default ids are strings, unique, and stable', () => {
  const { exercises, templates } = defaultRows();
  for (const rows of [exercises, templates]) {
    assert.ok(rows.every((r) => typeof r.id === 'string'));
    assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  }
  assert.deepEqual(defaultRows(), defaultRows());
});

test('every schedule item points at a default exercise', () => {
  const { exercises, templates } = defaultRows();
  const ids = new Set(exercises.map((e) => e.id));
  for (const t of templates) for (const it of t.items) assert.ok(ids.has(it.exerciseId), `${t.name}: ${it.exerciseId}`);
});

test('defaultExerciseId matches by name, ignoring case', () => {
  assert.equal(defaultExerciseId('back squat'), exerciseId('Back Squat'));
  assert.equal(defaultExerciseId('My Own Lift'), undefined);
});
