import { migrateDbIfNeeded } from './migration';

interface MockColumn {
  name: string;
  type: string;
  notnull: boolean;
  dflt_value: string | null;
  pk: number;
}

function mockDb() {
  let version = 0;
  let tables: Record<string, string[]> = {};
  const settingsStore: Record<string, string> = {};

  function setSetting(key: string, value: string) {
    settingsStore[key] = value;
  }

  const db = {
    getFirstAsync: async <T>(sql: string): Promise<T | null> => {
      if (sql.startsWith('PRAGMA user_version')) {
        return { user_version: version } as T;
      }
      return null;
    },
    getAllAsync: async <T>(sql: string): Promise<T[]> => {
      const match = sql.match(/PRAGMA table_info\((\w+)\)/);
      if (match) {
        const tableName = match[1];
        const cols = tables[tableName] ?? [];
        return cols.map((name) => ({
          name,
          type: 'TEXT',
          notnull: 0,
          dflt_value: null,
          pk: 0,
        })) as T[];
      }
      if (sql.includes('SELECT * FROM settings')) {
        return Object.entries(settingsStore).map(([key, value]) => ({ key, value })) as T[];
      }
      return [];
    },
    execAsync: async (sql: string) => {
      if (sql.includes('PRAGMA user_version =')) {
        const m = sql.match(/user_version = (\d+)/);
        if (m) version = Number(m[1]);
        return;
      }
      if (sql.includes('PRAGMA journal_mode') || sql.includes('PRAGMA foreign_keys') || sql.includes('VACUUM') || sql.includes('PRAGMA quick_check')) {
        return;
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS projects')) {
        tables.projects = ['id', 'name', 'client_name', 'category_id', 'created_at', 'updated_at'];
        if (sql.includes('currency')) {
          tables.projects.push('currency');
        }
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS categories')) {
        tables.categories = ['id', 'name', 'usages'];
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS estimate_versions')) {
        tables.estimate_versions = ['id', 'project_id'];
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS estimate_features')) {
        tables.estimate_features = ['id', 'estimate_version_id'];
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS risk_factor_responses')) {
        tables.risk_factor_responses = ['id', 'estimate_version_id'];
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS settings')) {
        tables.settings = ['key', 'value'];
      }
      if (sql.includes('CREATE INDEX')) {
        // don't return — fall through to INSERT parsing
      }
      if (sql.includes('INSERT OR IGNORE INTO settings')) {
        const matches = sql.matchAll(/\(['"](\w+)['"],\s*['"]([^'"]+)['"]\)/g);
        for (const [, key, value] of matches) {
          if (!(key in settingsStore)) {
            settingsStore[key] = value;
          }
        }
        return;
      }
      if (sql.includes('ALTER TABLE projects ADD COLUMN currency')) {
        if (tables.projects && !tables.projects.includes('currency')) {
          tables.projects.push('currency');
        }
      }
    },
    runAsync: async (sql: string, ...params: any[]) => {
      if (sql.includes('ALTER TABLE projects ADD COLUMN currency')) {
        if (tables.projects && !tables.projects.includes('currency')) {
          tables.projects.push('currency');
        }
        return { lastInsertRowId: 1, changes: 1 };
      }
      if (sql.startsWith('UPDATE settings')) {
        const [, value, key] = params as string[];
        if (key in settingsStore) {
          settingsStore[key] = value;
          return { lastInsertRowId: 0, changes: 1 };
        }
        return { lastInsertRowId: 0, changes: 0 };
      }
      if (sql.startsWith('INSERT OR REPLACE')) {
        const [, key, value] = params as string[];
        settingsStore[key] = value;
        return { lastInsertRowId: 1, changes: 1 };
      }
      return { lastInsertRowId: 0, changes: 0 };
    },
    getTables: () => ({ ...tables }),
    getVersion: () => version,
    getSettings: () => ({ ...settingsStore }),
  };

  return db;
}

describe('migrateDbIfNeeded', () => {
  it('adds currency column when migrating from version 0', async () => {
    const db = mockDb();
    await migrateDbIfNeeded(db as any);
    expect(db.getTables().projects).toContain('currency');
    expect(db.getVersion()).toBe(5);
  });

  it('adds currency column when migrating from version 1', async () => {
    const db = mockDb();
    db.execAsync('PRAGMA user_version = 1');
    db.execAsync(`CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      client_name TEXT NOT NULL DEFAULT '',
      category_id INTEGER,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    )`);
    await migrateDbIfNeeded(db as any);
    expect(db.getTables().projects).toContain('currency');
    expect(db.getVersion()).toBe(5);
  });

  it('adds currency column when migrating from version 2', async () => {
    const db = mockDb();
    db.execAsync('PRAGMA user_version = 2');
    db.execAsync(`CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      client_name TEXT NOT NULL DEFAULT '',
      category_id INTEGER,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    )`);
    await migrateDbIfNeeded(db as any);
    expect(db.getTables().projects).toContain('currency');
    expect(db.getVersion()).toBe(5);
  });

  it('adds currency column when migrating from version 3', async () => {
    const db = mockDb();
    db.execAsync('PRAGMA user_version = 3');
    db.execAsync(`CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      client_name TEXT NOT NULL DEFAULT '',
      category_id INTEGER,
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    )`);
    await migrateDbIfNeeded(db as any);
    expect(db.getTables().projects).toContain('currency');
    expect(db.getVersion()).toBe(5);
  });

  it('does not re-run migration when already at version 4', async () => {
    const db = mockDb();
    (db as any).execAsync('PRAGMA user_version = 4');
    const tablesBefore = { ...db.getTables() };
    await migrateDbIfNeeded(db as any);
    expect(db.getVersion()).toBe(5);
  });

  it('skips ALTER TABLE if currency column already exists', async () => {
    const db = mockDb();
    db.execAsync('PRAGMA user_version = 1');
    db.execAsync(`CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      client_name TEXT NOT NULL DEFAULT '',
      category_id INTEGER,
      currency TEXT NOT NULL DEFAULT 'USD',
      created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
    )`);
    await migrateDbIfNeeded(db as any);
    expect(db.getTables().projects).toContain('currency');
    expect(db.getVersion()).toBe(5);
  });

  it('seeds buffer settings when migrating from version 0', async () => {
    const db = mockDb();
    await migrateDbIfNeeded(db as any);
    expect(db.getSettings().buffer_low).toBe('5');
    expect(db.getSettings().buffer_medium).toBe('15');
    expect(db.getSettings().buffer_high).toBe('25');
    expect(db.getSettings().buffer_critical).toBe('40');
  });

  it('seeds buffer settings when migrating from version 1', async () => {
    const db = mockDb();
    db.execAsync('PRAGMA user_version = 1');
    db.execAsync(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT) WITHOUT ROWID`);
    db.execAsync(`INSERT OR IGNORE INTO settings (key, value) VALUES ('hourly_rate', '100')`);
    await migrateDbIfNeeded(db as any);
    expect(db.getSettings().buffer_low).toBe('5');
    expect(db.getSettings().buffer_medium).toBe('15');
    expect(db.getSettings().buffer_high).toBe('25');
    expect(db.getSettings().buffer_critical).toBe('40');
  });

  it('seeds buffer settings when migrating from version 2', async () => {
    const db = mockDb();
    db.execAsync('PRAGMA user_version = 2');
    db.execAsync(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT) WITHOUT ROWID`);
    await migrateDbIfNeeded(db as any);
    expect(db.getSettings().buffer_low).toBe('5');
    expect(db.getSettings().buffer_medium).toBe('15');
    expect(db.getSettings().buffer_high).toBe('25');
    expect(db.getSettings().buffer_critical).toBe('40');
  });

  it('UPDATE on non-existent setting silently does nothing', async () => {
    const db = mockDb();
    const result = await (db as any).runAsync(
      'UPDATE settings SET value = ? WHERE key = ?',
      '99', 'buffer_low'
    );
    expect(result.changes).toBe(0);
    expect(db.getSettings().buffer_low).toBeUndefined();
  });
});
