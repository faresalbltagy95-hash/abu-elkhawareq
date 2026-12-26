const DB_NAME = 'abu_elkhawareq_db';
const DB_VERSION = 1;

export const STORES = [
  'subjects',
  'lessons',
  'sources',
  'voiceNotes',
  'flashcards',
  'questions',
  'mistakes',
  'examHistory',
  'studySessions',
  'studyPlan',
  'settings',
];

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const createStore = (name, keyPath = 'id', indexes = []) => {
        if (!db.objectStoreNames.contains(name)) {
          const store = db.createObjectStore(name, { keyPath });
          indexes.forEach(([idxName, path, unique = false]) => {
            store.createIndex(idxName, path, { unique });
          });
        }
      };

      createStore('subjects', 'id');
      createStore('lessons', 'id', [['subjectId', 'subjectId']]);
      createStore('sources', 'id', [['subjectId', 'subjectId'], ['lessonId', 'lessonId']]);
      createStore('voiceNotes', 'id', [['subjectId', 'subjectId'], ['lessonId', 'lessonId']]);
      createStore('flashcards', 'id', [['subjectId', 'subjectId'], ['lessonId', 'lessonId']]);
      createStore('questions', 'id', [['subjectId', 'subjectId'], ['lessonId', 'lessonId']]);
      createStore('mistakes', 'id', [['subjectId', 'subjectId'], ['questionId', 'questionId']]);
      createStore('examHistory', 'id', [['subjectId', 'subjectId']]);
      createStore('studySessions', 'id', [['subjectId', 'subjectId'], ['dateKey', 'dateKey']]);
      createStore('studyPlan', 'id', [['subjectId', 'subjectId'], ['dateKey', 'dateKey']]);
      createStore('settings', 'key');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

function runTx(storeName, mode, operation) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        const req = operation(store);
        if (req && typeof req === 'object' && 'onsuccess' in req) {
          req.onsuccess = () => {
            result = req.result;
          };
          req.onerror = () => reject(req.error);
        }
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      })
  );
}

export const db = {
  getAll: (store) => runTx(store, 'readonly', (s) => s.getAll()),
  get: (store, key) => runTx(store, 'readonly', (s) => s.get(key)),
  put: (store, value) => runTx(store, 'readwrite', (s) => s.put(value)),
  delete: (store, key) => runTx(store, 'readwrite', (s) => s.delete(key)),
  clear: (store) => runTx(store, 'readwrite', (s) => s.clear()),
  async getSetting(key, fallback = null) {
    const row = await this.get('settings', key);
    return row ? row.value : fallback;
  },
  setSetting(key, value) {
    return this.put('settings', { key, value });
  },
  async putMany(storeName, items) {
    if (!items || !items.length) return;
    const database = await openDB();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      items.forEach((item) => store.put(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },
  async deleteBySubject(subjectId) {
    const relatedStores = [
      'lessons',
      'sources',
      'voiceNotes',
      'flashcards',
      'questions',
      'mistakes',
      'examHistory',
      'studySessions',
      'studyPlan',
    ];
    for (const storeName of relatedStores) {
      const rows = await this.getAll(storeName);
      const toDelete = rows.filter((r) => r.subjectId === subjectId);
      for (const r of toDelete) {
        await this.delete(storeName, r.id);
      }
    }
    await this.delete('subjects', subjectId);
  },
  async deleteByLesson(lessonId) {
    const relatedStores = ['sources', 'voiceNotes', 'flashcards', 'questions', 'mistakes'];
    for (const storeName of relatedStores) {
      const rows = await this.getAll(storeName);
      const toDelete = rows.filter((r) => r.lessonId === lessonId);
      for (const r of toDelete) {
        await this.delete(storeName, r.id);
      }
    }
    await this.delete('lessons', lessonId);
  },
};

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(dataUrl, fallbackType = 'application/octet-stream') {
  try {
    const parts = dataUrl.split(',');
    const meta = parts[0] || '';
    const b64 = parts[1] || '';
    const mimeMatch = meta.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : fallbackType;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  } catch {
    return new Blob([], { type: fallbackType });
  }
}

export async function exportFullBackup() {
  const payload = {
    app: 'abu-elkhawareq',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {},
  };

  for (const store of STORES) {
    const rows = await db.getAll(store);
    if (store === 'sources' || store === 'voiceNotes') {
      const serialized = [];
      for (const row of rows) {
        const copy = { ...row };
        if (copy.blob instanceof Blob) {
          copy._blobDataUrl = await blobToBase64(copy.blob);
          copy._blobType = copy.blob.type || copy.mimeType || 'application/octet-stream';
          delete copy.blob;
        }
        serialized.push(copy);
      }
      payload.data[store] = serialized;
    } else {
      payload.data[store] = rows;
    }
  }
  return payload;
}

export async function importFullBackup(payload) {
  if (!payload || payload.app !== 'abu-elkhawareq' || !payload.data) {
    throw new Error('ملف النسخة الاحتياطية غير صالح');
  }
  for (const store of STORES) {
    await db.clear(store);
    const rows = Array.isArray(payload.data[store]) ? payload.data[store] : [];
    if (store === 'sources' || store === 'voiceNotes') {
      const restored = rows.map((row) => {
        const copy = { ...row };
        if (copy._blobDataUrl) {
          copy.blob = base64ToBlob(copy._blobDataUrl, copy._blobType);
          delete copy._blobDataUrl;
          delete copy._blobType;
        }
        return copy;
      });
      await db.putMany(store, restored);
    } else {
      await db.putMany(store, rows);
    }
  }
}
