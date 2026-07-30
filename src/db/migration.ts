import type { SQLiteDatabase } from 'expo-sqlite';

const DB_VERSION = 5;

async function columnExists(db: SQLiteDatabase, table: string, column: string): Promise<boolean> {
  const rows = await db.getAllAsync<{ name: string }>(
    `PRAGMA table_info(${table})`
  );
  return rows.some((r) => r.name === column);
}

async function addCurrencyColumn(db: SQLiteDatabase) {
  const has = await columnExists(db, 'projects', 'currency');
  if (has) return;
  await db.execAsync(`ALTER TABLE projects ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD'`);
  const confirmed = await columnExists(db, 'projects', 'currency');
  if (!confirmed) {
    await db.runAsync(`ALTER TABLE projects ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD'`);
  }
}

async function ensureIntegrity(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<Record<string, string>>('PRAGMA quick_check');
  const result = rows?.[0];
  const ok = result && Object.values(result).some((v) => String(v).trim() === 'ok');
  if (ok) return;
  await db.execAsync('VACUUM');
}

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion >= DB_VERSION) return;

  await ensureIntegrity(db);

  if (currentVersion === 0) {
    await db.execAsync(`PRAGMA journal_mode = 'wal';`);
    await db.execAsync(`PRAGMA foreign_keys = ON;`);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id     INTEGER PRIMARY KEY AUTOINCREMENT,
        name   TEXT    NOT NULL UNIQUE,
        usages INTEGER NOT NULL DEFAULT 1
      );
      CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);
      CREATE INDEX IF NOT EXISTS idx_categories_usages ON categories(usages DESC);

      CREATE TABLE IF NOT EXISTS projects (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        name          TEXT    NOT NULL,
        client_name   TEXT    NOT NULL DEFAULT '',
        category_id   INTEGER,
        currency      TEXT    NOT NULL DEFAULT 'USD',
        created_at    INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updated_at    INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_projects_category_id ON projects(category_id);

      CREATE TABLE IF NOT EXISTS estimate_versions (
        id                    INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id            INTEGER NOT NULL,
        version_number        INTEGER NOT NULL DEFAULT 1,
        total_hours             REAL NOT NULL DEFAULT 0,
        buffer_hours            REAL NOT NULL DEFAULT 0,
        buffer_percent          REAL NOT NULL DEFAULT 0,
        total_hours_with_buffer REAL NOT NULL DEFAULT 0,
        hourly_rate             REAL NOT NULL DEFAULT 0,
        base_value              REAL NOT NULL DEFAULT 0,
        contingency_value       REAL NOT NULL DEFAULT 0,
        recommended_value       REAL NOT NULL DEFAULT 0,
        effective_hourly_rate   REAL NOT NULL DEFAULT 0,
        risk_level              TEXT NOT NULL DEFAULT 'low'
                                CHECK (risk_level IN ('low','medium','high','critical')),
        feature_complexity      TEXT NOT NULL DEFAULT 'medium'
                                CHECK (feature_complexity IN ('low','medium','high')),
        notes                TEXT NOT NULL DEFAULT '',
        created_at           INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        UNIQUE (project_id, version_number)
      );
      CREATE INDEX IF NOT EXISTS idx_estimate_versions_project_id
        ON estimate_versions(project_id, version_number DESC);

      CREATE TABLE IF NOT EXISTS estimate_features (
        id                   INTEGER PRIMARY KEY AUTOINCREMENT,
        estimate_version_id  INTEGER NOT NULL,
        sort_order           INTEGER NOT NULL DEFAULT 0,
        name                 TEXT    NOT NULL,
        hours                REAL    NOT NULL DEFAULT 0 CHECK (hours >= 0),
        complexity           TEXT    NOT NULL DEFAULT 'medium'
                             CHECK (complexity IN ('low','medium','high')),
        FOREIGN KEY (estimate_version_id) REFERENCES estimate_versions(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_estimate_features_version_id
        ON estimate_features(estimate_version_id, sort_order);

      CREATE TABLE IF NOT EXISTS risk_factor_responses (
        id                   INTEGER PRIMARY KEY AUTOINCREMENT,
        estimate_version_id  INTEGER NOT NULL UNIQUE,
        scope_clarity        INTEGER NOT NULL DEFAULT 3 CHECK (scope_clarity BETWEEN 1 AND 5),
        tech_familiarity     INTEGER NOT NULL DEFAULT 3 CHECK (tech_familiarity BETWEEN 1 AND 5),
        deadline_pressure    INTEGER NOT NULL DEFAULT 3 CHECK (deadline_pressure BETWEEN 1 AND 5),
        client_relationship  INTEGER NOT NULL DEFAULT 3 CHECK (client_relationship BETWEEN 1 AND 5),
        overall_risk_score   REAL,
        created_at           INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updated_at           INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (estimate_version_id) REFERENCES estimate_versions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS settings (
        key         TEXT    PRIMARY KEY,
        value       TEXT    NOT NULL,
        updated_at  INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      ) WITHOUT ROWID;

      INSERT OR IGNORE INTO settings (key, value) VALUES
        ('hourly_rate',           '100'),
        ('buffer_percent',        '20'),
        ('contingency_percent',   '10'),
        ('risk_low_max',          '7'),
        ('risk_medium_max',       '12'),
        ('risk_high_max',         '16'),
        ('buffer_low',            '5'),
        ('buffer_medium',         '15'),
        ('buffer_high',           '25'),
        ('buffer_critical',       '40'),
        ('complexity_low_mult',   '0.8'),
        ('complexity_medium_mult','1.0'),
        ('complexity_high_mult',  '1.3');
    `);
  }

  if (currentVersion === 1) {
    await addCurrencyColumn(db);
  }

  if (currentVersion === 2 || currentVersion === 3) {
    await addCurrencyColumn(db);
  }

  if (currentVersion >= 1 && currentVersion < DB_VERSION) {
    await db.execAsync(`
      INSERT OR IGNORE INTO settings (key, value) VALUES
        ('buffer_low', '5'),
        ('buffer_medium', '15'),
        ('buffer_high', '25'),
        ('buffer_critical', '40');
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${DB_VERSION}`);
}

export async function resetDatabase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA foreign_keys = OFF;');
  await db.execAsync('DROP TABLE IF EXISTS risk_factor_responses;');
  await db.execAsync('DROP TABLE IF EXISTS estimate_features;');
  await db.execAsync('DROP TABLE IF EXISTS estimate_versions;');
  await db.execAsync('DROP TABLE IF EXISTS projects;');
  await db.execAsync('DROP TABLE IF EXISTS categories;');
  await db.execAsync('DROP TABLE IF EXISTS settings;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  await db.execAsync('PRAGMA user_version = 0');
  await migrateDbIfNeeded(db);
}
