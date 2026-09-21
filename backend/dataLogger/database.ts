import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data-logger");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, {
    recursive: true,
  });
}
console.log("SQLite DATA_DIR:", DATA_DIR);
console.log("SQLite process.cwd():", process.cwd());

function getDatabasePath(databaseName: string) {
  return path.join(DATA_DIR, databaseName);
}

export function createDatabase(databaseName: string) {
  const db = new Database(getDatabasePath(databaseName));

  db.exec(`
    CREATE TABLE IF NOT EXISTS samples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      value REAL NOT NULL
    );
  `);

  return db;
}

export function saveSample(databaseName: string, value: number) {
  const db = createDatabase(databaseName);

  const statement = db.prepare(`
    INSERT INTO samples (timestamp, value)
    VALUES (?, ?)
  `);

  statement.run(new Date().toISOString(), value);

  db.close();
}

export function getSamples(databaseName: string) {
  const db = createDatabase(databaseName);

  const samples = db
    .prepare(
      `
      SELECT id, timestamp, value
      FROM samples
      ORDER BY timestamp ASC
    `,
    )
    .all();

  db.close();

  return samples;
}
