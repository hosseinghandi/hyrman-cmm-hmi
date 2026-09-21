const Database = require("better-sqlite3");

const db = new Database(":memory:");

db.exec("CREATE TABLE test (value INTEGER)");
db.prepare("INSERT INTO test (value) VALUES (?)").run(123);

const row = db.prepare("SELECT value FROM test").get();

console.log("Electron SQLite OK:", row.value);

db.close();
