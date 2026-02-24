# Database notes

This project ships SQL schema and seeds in `db/schema.sql` and `db/seeds.sql`.

If you already have an existing database you DO NOT want modified, do NOT run the normal init which would create/modify `db/database.sqlite`.

Options to use your existing DB safely:

- Point the app to your existing SQLite file using the `DB_PATH` environment variable. Example:

```powershell
set DB_PATH=C:\path\to\your\existing.db
npm run init-db
```

When `DB_PATH` is set, the `db/init.js` script will refuse to create or modify the database and will exit with a message if the file does not exist.

- If you want the init script to create/overwrite the default `db/database.sqlite`, run:

```bash
npm run init-db -- --force
```

- To apply schema/seeds directly to a DB file (without Node native modules), use the SQLite CLI:

```bash
sqlite3 db/database.sqlite < db/schema.sql
sqlite3 db/database.sqlite < db/seeds.sql
```

If you need help connecting to a non-SQLite database (Postgres/MySQL), tell me the DB type and connection details (host, port, user, db name) and I will provide configuration and migration steps.

Using environment variables
-------------------------
You can store DB connection settings in a `.env` file. A template is provided at the project root: `.env.example`.

Steps:

1. Copy the example to `.env` and edit values:

```powershell
copy .env.example .env
```

2. If using SQLite, set `DB_TYPE=sqlite` and `DB_PATH` to your DB file path. If you want the init script to *not* touch your existing DB, set `DB_PATH` and ensure the file exists.

3. If using Postgres, set `DB_TYPE=postgres` and fill `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, and `PG_DATABASE`.

4. Run the appropriate init/commands (see above). For Node init script you can pass a custom DB path via environment:

```powershell
set DB_PATH=C:\path\to\old.db
npm run init-db
```

