import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Helper function to create a db instance
const createDb = (filename) => {
  const filePath = join(__dirname, '..', 'data/db', filename);
  const adapter = new JSONFile(filePath);
  return new Low(adapter, {});
};

// Create and export instances for each database file
export const db = {
  users: createDb('users.json'),
  groups: createDb('groups.json'),
  sessions: createDb('sessions.json'),
};

// Initialize all databases by reading their contents
export const initDatabase = async () => {
  for (const key in db) {
    await db[key].read();
    // Set default data if file is empty
    db[key].data = db[key].data || { [key]: [] };
    await db[key].write();
  }
};
