import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { decryptApiKey, encryptApiKey } from "../src/server/auth/crypto.ts";

if (!process.env.SESSION_SECRET?.trim() && !process.env.APP_KEY?.trim()) {
  console.error("Set SESSION_SECRET before running this script.");
  process.exit(1);
}

let dbPath =
  process.env.MARMALADE_DB_PATH ||
  process.env.SPROUT_DB_PATH;

if (!dbPath) {
  const marmaladePath = path.join(process.cwd(), "data", "marmalade.db");
  const sproutPath = path.join(process.cwd(), "data", "sprout.db");
  if (fs.existsSync(marmaladePath)) {
    dbPath = marmaladePath;
  } else if (fs.existsSync(sproutPath)) {
    dbPath = sproutPath;
  } else {
    dbPath = marmaladePath;
  }
}

if (!fs.existsSync(dbPath)) {
  console.error("Database not found at", dbPath);
  process.exit(1);
}

console.log("Using database:", dbPath);
const db = new Database(dbPath);
const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
  .all();

let updated = 0;
for (const { name } of tables) {
  const columns = db.prepare(`PRAGMA table_info(${JSON.stringify(name)})`).all();
  const textCols = columns.filter((c) => /TEXT|CHAR|CLOB/i.test(c.type) || !c.type);
  if (textCols.length === 0) continue;
  const pk = columns.find((c) => c.pk === 1)?.name;
  if (!pk) continue;
  const colNames = textCols.map((c) => c.name);
  const rows = db.prepare(`SELECT ${[pk, ...colNames].map((c) => `"${c}"`).join(", ")} FROM "${name}"`).all();
  for (const row of rows) {
    for (const col of colNames) {
      const value = row[col];
      if (typeof value !== "string" || !value.startsWith("enc:v1:")) continue;
      const plain = decryptApiKey(value);
      if (!plain) {
        console.warn(`Could not decrypt ${name}.${col} for ${pk}=${row[pk]}`);
        continue;
      }
      const rewritten = encryptApiKey(plain);
      if (rewritten !== value) {
        db.prepare(`UPDATE "${name}" SET "${col}" = ? WHERE "${pk}" = ?`).run(rewritten, row[pk]);
        updated += 1;
        console.log(`Re-encrypted ${name}.${col} for ${pk}=${row[pk]}`);
      }
    }
  }
}

console.log(`Done. Updated ${updated} value(s).`);
