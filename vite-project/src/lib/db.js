import { openDB } from 'idb';

const DB_NAME = 'BookReadingDB';
const DB_VERSION = 1;
const STORE_NAME = 'notes';

export const db = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      const store = db.createObjectStore(STORE_NAME, {
        keyPath: 'id',
        autoIncrement: true
      });
      store.createIndex('title', 'title');
      store.createIndex('createdAt', 'createdAt');
      store.createIndex('updatedAt', 'updatedAt');
    }
  }
});

export const noteStore = {
  async getAll() {
    const database = await db;
    return database.getAll(STORE_NAME);
  },

  async getById(id) {
    const database = await db;
    return database.get(STORE_NAME, id);
  },

  async create(note) {
    const database = await db;
    const now = new Date().toISOString();
    return database.add(STORE_NAME, {
      ...note,
      createdAt: now,
      updatedAt: now
    });
  },

  async update(note) {
    const database = await db;
    const now = new Date().toISOString();
    return database.put(STORE_NAME, {
      ...note,
      updatedAt: now
    });
  },

  async delete(id) {
    const database = await db;
    return database.delete(STORE_NAME, id);
  },

  async search(query) {
    const database = await db;
    const notes = await database.getAll(STORE_NAME);
    const lowerQuery = query.toLowerCase();
    return notes.filter(note => 
      note.title.toLowerCase().includes(lowerQuery) ||
      note.content.toLowerCase().includes(lowerQuery)
    );
  }
};
