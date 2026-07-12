import initSqlJs, { type Database, type SqlValue } from "sql.js";

const DB_STORAGE_KEY = "uscados-sqlite";
const IDB_NAME = "uscados";
const IDB_STORE = "kv";
const SCHEMA_VERSION = 1;
const WASM_PATH = "/sql-wasm.wasm";

const SEED_CHORES: Array<{ name: string; uscados: number }> = [
  { name: "Diska", uscados: 5 },
  { name: "Dammsuga", uscados: 8 },
  { name: "Torka golv", uscados: 10 },
  { name: "Tvätta", uscados: 6 },
  { name: "Stryka", uscados: 7 },
  { name: "Städa badrum", uscados: 12 },
  { name: "Ta ut soporna", uscados: 4 },
  { name: "Laga mat", uscados: 15 },
  { name: "Handla mat", uscados: 8 },
  { name: "Vattna blommor", uscados: 3 },
];

let dbPromise: Promise<Database> | null = null;

function getSchemaVersion(db: Database): number {
  try {
    const rows = db.exec("SELECT version FROM schema_version LIMIT 1");
    if (rows.length && rows[0].values.length) {
      return rows[0].values[0][0] as number;
    }
  } catch {
    // Table doesn't exist yet
  }
  return 0;
}

function setSchemaVersion(db: Database, version: number) {
  db.run("DELETE FROM schema_version");
  db.run("INSERT INTO schema_version (version) VALUES (?)", [version]);
}

function seedChores(db: Database) {
  const count = db.exec("SELECT COUNT(*) as c FROM chores");
  const existing = count.length ? (count[0].values[0][0] as number) : 0;
  if (existing > 0) return;

  const now = new Date().toISOString();
  for (const chore of SEED_CHORES) {
    db.run("INSERT INTO chores (name, uscados, created_at) VALUES (?, ?, ?)", [
      chore.name,
      chore.uscados,
      now,
    ]);
  }
}

function runMigrations(db: Database) {
  db.run(`CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)`);

  const version = getSchemaVersion(db);

  if (version === 0) {
    db.run(`
      CREATE TABLE IF NOT EXISTS persons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS chores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        uscados INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS chore_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        chore_id INTEGER NOT NULL,
        person_id INTEGER NOT NULL,
        uscados INTEGER NOT NULL,
        completed_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (chore_id) REFERENCES chores(id) ON DELETE CASCADE,
        FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
      );
    `);
    setSchemaVersion(db, SCHEMA_VERSION);
    seedChores(db);
    return;
  }

  if (getSchemaVersion(db) < SCHEMA_VERSION) {
    setSchemaVersion(db, SCHEMA_VERSION);
  }

  seedChores(db);
}

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(IDB_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbGet(key: string): Promise<Uint8Array | null> {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => {
      const value = req.result;
      resolve(value instanceof Uint8Array ? value : null);
    };
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key: string, value: Uint8Array): Promise<void> {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadPersistedDb(): Promise<Uint8Array | null> {
  if (typeof window === "undefined") return null;
  return idbGet(DB_STORAGE_KEY);
}

async function persistDb(db: Database) {
  if (typeof window === "undefined") return;

  const data = db.export();
  try {
    await idbSet(DB_STORAGE_KEY, data);
  } catch (error) {
    if (
      error instanceof DOMException &&
      (error.name === "QuotaExceededError" || error.code === 22)
    ) {
      throw new Error("QUOTA_EXCEEDED");
    }
    throw error;
  }
}

export async function withDb<T>(fn: (db: Database) => T): Promise<T> {
  const db = await getBrowserDb();
  try {
    const result = fn(db);
    await persistDb(db);
    return result;
  } catch (error) {
    if (error instanceof Error && error.message === "QUOTA_EXCEEDED") {
      throw error;
    }
    console.error("Database error:", error);
    throw new Error("DB_ERROR");
  }
}

export async function getBrowserDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const SQL = await initSqlJs({ locateFile: () => WASM_PATH });
      const saved = await loadPersistedDb();

      let db: Database;
      if (saved) {
        db = new SQL.Database(saved);
        runMigrations(db);
        await persistDb(db);
      } else {
        db = new SQL.Database();
        runMigrations(db);
        await persistDb(db);
      }

      return db;
    })();
  }

  return dbPromise;
}

export interface Person {
  id: number;
  name: string;
  createdAt: string;
}

export interface Chore {
  id: number;
  name: string;
  uscados: number;
  createdAt: string;
}

export interface ChoreLog {
  id: number;
  choreId: number;
  choreName: string;
  personId: number;
  personName: string;
  uscados: number;
  completedAt: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: number;
  name: string;
  totalUscados: number;
}

export interface ChoreLogInput {
  choreId: number;
  personId: number;
  completedAt: string;
}

function queryAll<T>(db: Database, sql: string, params: SqlValue[] = []): T[] {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

export async function listPersons(): Promise<Person[]> {
  return withDb((db) => {
    const rows = queryAll<{ id: number; name: string; created_at: string }>(
      db,
      "SELECT id, name, created_at FROM persons ORDER BY name"
    );
    return rows.map((r) => ({ id: r.id, name: r.name, createdAt: r.created_at }));
  });
}

export async function createPerson(name: string): Promise<Person> {
  return withDb((db) => {
    db.run("INSERT INTO persons (name, created_at) VALUES (?, ?)", [
      name,
      new Date().toISOString(),
    ]);
    const row = queryAll<{ id: number; name: string; created_at: string }>(
      db,
      "SELECT id, name, created_at FROM persons WHERE id = last_insert_rowid()"
    )[0];
    return { id: row.id, name: row.name, createdAt: row.created_at };
  });
}

export async function deletePerson(id: number): Promise<void> {
  return withDb((db) => {
    db.run("DELETE FROM chore_logs WHERE person_id = ?", [id]);
    db.run("DELETE FROM persons WHERE id = ?", [id]);
  });
}

export async function listChores(): Promise<Chore[]> {
  return withDb((db) => {
    const rows = queryAll<{ id: number; name: string; uscados: number; created_at: string }>(
      db,
      "SELECT id, name, uscados, created_at FROM chores ORDER BY name"
    );
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      uscados: r.uscados,
      createdAt: r.created_at,
    }));
  });
}

export async function createChore(name: string, uscados: number): Promise<Chore> {
  return withDb((db) => {
    db.run("INSERT INTO chores (name, uscados, created_at) VALUES (?, ?, ?)", [
      name,
      uscados,
      new Date().toISOString(),
    ]);
    const row = queryAll<{ id: number; name: string; uscados: number; created_at: string }>(
      db,
      "SELECT id, name, uscados, created_at FROM chores WHERE id = last_insert_rowid()"
    )[0];
    return {
      id: row.id,
      name: row.name,
      uscados: row.uscados,
      createdAt: row.created_at,
    };
  });
}

export async function updateChore(id: number, name: string, uscados: number): Promise<Chore> {
  return withDb((db) => {
    db.run("UPDATE chores SET name = ?, uscados = ? WHERE id = ?", [name, uscados, id]);
    const row = queryAll<{ id: number; name: string; uscados: number; created_at: string }>(
      db,
      "SELECT id, name, uscados, created_at FROM chores WHERE id = ?",
      [id]
    )[0];
    return {
      id: row.id,
      name: row.name,
      uscados: row.uscados,
      createdAt: row.created_at,
    };
  });
}

export async function deleteChore(id: number): Promise<void> {
  return withDb((db) => {
    db.run("DELETE FROM chore_logs WHERE chore_id = ?", [id]);
    db.run("DELETE FROM chores WHERE id = ?", [id]);
  });
}

export async function listChoreLogs(): Promise<ChoreLog[]> {
  return withDb((db) => {
    const rows = queryAll<{
      id: number;
      chore_id: number;
      chore_name: string;
      person_id: number;
      person_name: string;
      uscados: number;
      completed_at: string;
      created_at: string;
    }>(
      db,
      `SELECT cl.id, cl.chore_id, c.name as chore_name, cl.person_id, p.name as person_name,
              cl.uscados, cl.completed_at, cl.created_at
       FROM chore_logs cl
       JOIN chores c ON c.id = cl.chore_id
       JOIN persons p ON p.id = cl.person_id
       ORDER BY cl.completed_at DESC`
    );
    return rows.map((r) => ({
      id: r.id,
      choreId: r.chore_id,
      choreName: r.chore_name,
      personId: r.person_id,
      personName: r.person_name,
      uscados: r.uscados,
      completedAt: r.completed_at,
      createdAt: r.created_at,
    }));
  });
}

export async function createChoreLog(data: ChoreLogInput): Promise<ChoreLog> {
  return withDb((db) => {
    const chore = queryAll<{ uscados: number; name: string }>(
      db,
      "SELECT uscados, name FROM chores WHERE id = ?",
      [data.choreId]
    )[0];
    if (!chore) throw new Error("CHORE_NOT_FOUND");

    db.run(
      `INSERT INTO chore_logs (chore_id, person_id, uscados, completed_at, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.choreId,
        data.personId,
        chore.uscados,
        data.completedAt,
        new Date().toISOString(),
      ]
    );

    const logId = db.exec("SELECT last_insert_rowid() as id")[0].values[0][0] as number;
    const person = queryAll<{ name: string }>(
      db,
      "SELECT name FROM persons WHERE id = ?",
      [data.personId]
    )[0];

    return {
      id: logId,
      choreId: data.choreId,
      choreName: chore.name,
      personId: data.personId,
      personName: person.name,
      uscados: chore.uscados,
      completedAt: data.completedAt,
      createdAt: new Date().toISOString(),
    };
  });
}

export async function deleteChoreLog(id: number): Promise<void> {
  return withDb((db) => {
    db.run("DELETE FROM chore_logs WHERE id = ?", [id]);
  });
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  return withDb((db) => {
    const rows = queryAll<{ id: number; name: string; total_uscados: number }>(
      db,
      `SELECT p.id, p.name, COALESCE(SUM(cl.uscados), 0) as total_uscados
       FROM persons p
       LEFT JOIN chore_logs cl ON p.id = cl.person_id
       GROUP BY p.id
       ORDER BY total_uscados DESC, p.name ASC`
    );
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      totalUscados: r.total_uscados,
    }));
  });
}
