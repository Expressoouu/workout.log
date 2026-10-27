import Dexie from 'dexie';
import dexieCloud from 'dexie-cloud-addon';

// Ids are strings (Dexie Cloud has no auto-increment): create them with newId() at every insert.
export const newId = () => crypto.randomUUID();

const DB_URL = process.env.NEXT_PUBLIC_DEXIE_CLOUD_URL;
export const syncEnabled = !!DB_URL;

// Not "workouts": that's the old auto-increment database, migrated once by lib/migrate.js and kept as a backup.
export const db = new Dexie('workout-log', { addons: [dexieCloud] });
db.version(1).stores({ exercises: 'id', templates: 'id', sessions: 'id, date', settings: 'key' });

// The module is also loaded during the static build, where IndexedDB doesn't exist.
if (DB_URL && typeof indexedDB !== 'undefined') db.cloud.configure({ databaseUrl: DB_URL, requireAuth: false });

export const all = (store) => db.table(store).toArray();
export const put = (store, obj) => db.table(store).put(obj);
export const del = (store, id) => db.table(store).delete(id);

const STORES = ['exercises', 'templates', 'sessions'];
// Dexie Cloud adds its own "$…" tables; they are not user data.
const dataTables = () => db.tables.filter((t) => !t.name.startsWith('$'));

export async function exportAll() {
  return Object.fromEntries(await Promise.all(dataTables().map(async (t) => [t.name, await t.toArray()])));
}

// Replaces all data with the backup's contents. Tables missing from the backup (e.g. settings) are left alone.
export async function importAll(data) {
  if (!STORES.every((s) => Array.isArray(data[s]))) throw new Error('Not a valid backup file');
  if (STORES.some((s) => data[s].some((o) => typeof o.id !== 'string'))) {
    throw new Error('This backup is from an older version (numeric ids) and cannot be restored. Open the old app to migrate it first.');
  }
  await db.transaction('rw', dataTables(), async () => {
    for (const t of dataTables()) {
      if (!Array.isArray(data[t.name])) continue;
      await t.clear();
      await t.bulkPut(data[t.name]);
    }
  });
}
