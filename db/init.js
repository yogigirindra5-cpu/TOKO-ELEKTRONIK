const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DEFAULT_DB_FILE = path.join(__dirname, 'database.sqlite');
const SCHEMA_FILE = path.join(__dirname, 'schema.sql');
const SEEDS_FILE = path.join(__dirname, 'seeds.sql');

// Use `DB_PATH` environment variable to point to an existing DB file.
// If `DB_PATH` is provided and the file exists, the script will NOT modify it.
// If `DB_PATH` is provided and the file does NOT exist, the script will exit
// with an error to avoid creating or overwriting a user's database.
const DB_PATH_ENV = process.env.DB_PATH;
const DB_FILE = DB_PATH_ENV ? path.resolve(DB_PATH_ENV) : DEFAULT_DB_FILE;

function init() {
  if (!fs.existsSync(SCHEMA_FILE)) {
    console.error('Schema file not found:', SCHEMA_FILE);
    process.exit(1);
  }

  const schema = fs.readFileSync(SCHEMA_FILE, 'utf8');
  const seedsExist = fs.existsSync(SEEDS_FILE);

  // If DB_PATH is provided and the file exists, do NOT modify it.
  if (DB_PATH_ENV) {
    if (fs.existsSync(DB_FILE)) {
      console.log('DB_PATH provided and file exists. Leaving existing DB untouched:', DB_FILE);
      process.exit(0);
    } else {
      console.error('DB_PATH provided but file does NOT exist. Refusing to create:', DB_FILE);
      process.exit(1);
    }
  }

  // If default DB file already exists, do not overwrite it unless --force is passed.
  const force = process.argv.includes('--force');
  if (fs.existsSync(DB_FILE) && !force) {
    console.log('Database already exists at', DB_FILE, '- not modifying. Use --force to re-run schema.');
    process.exit(0);
  }

  const db = new sqlite3.Database(DB_FILE, (err) => {
    if (err) {
      console.error('Failed to open database:', err);
      process.exit(1);
    }
    console.log('Opened database at', DB_FILE);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec(schema, (err) => {
      if (err) {
        console.error('Failed to execute schema:', err);
        db.close();
        process.exit(1);
      }
      console.log('Schema executed successfully.');
      if (seedsExist) {
        const seeds = fs.readFileSync(SEEDS_FILE, 'utf8');
        db.exec(seeds, (err) => {
          if (err) {
            console.error('Failed to execute seeds:', err);
            db.close();
            process.exit(1);
          }
          console.log('Seeds executed successfully.');
          db.close();
        });
      } else {
        db.close();
      }
    });
  });
}

init();
