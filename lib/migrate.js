import Dexie from 'dexie';
import { db } from './db.js';
import { defaultRows, migrate } from './defaults.js';

const OLD_DB = 'workouts';

// First open of the new database: copy the old auto-increment one (left on disk as a backup), or seed defaults.
// Own file (not db.js) because it imports db. The "init" row makes it run once per device.
db.on('ready', async () => {
  if (await db.settings.get('init')) return;

  let old;
  if (await Dexie.exists(OLD_DB)) {
    const o = await new Dexie(OLD_DB).open();
    old = Object.fromEntries(await Promise.all(o.tables.map(async (t) => [t.name, await t.toArray()])));
    o.close();
  }

  const rows = old ? migrate(old) : defaultRows();
  await db.transaction('rw', db.exercises, db.templates, db.sessions, db.settings, async () => {
    if (await db.settings.get('init')) return; // another tab got there first
    await db.exercises.bulkPut(rows.exercises);
    await db.templates.bulkPut(rows.templates);
    await db.sessions.bulkPut(rows.sessions ?? []);
    await db.settings.put({ key: 'init', value: old ? 'migrated' : 'seeded' });
  });
});
