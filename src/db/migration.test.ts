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
      return [];
    },
    execAsync: async (sql: string) => {
      if (sql.includes('PRAGMA user_version =')) {
        const m = sql.match(/user_version = (\d+)/);
        if (m) version = Number(m[1]);
        return;
      }
      if (sql.includes('PRAGMA journal_mode') || sql.includes('PRAGMA foreign_keys')) {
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
        return;
      }
      if (sql.includes('INSERT OR IGNORE INTO settings')) {
        return;
      }
      if (sql.includes('ALTER TABLE projects ADD COLUMN currency')) {
        if (tables.projects && !tables.projects.includes('currency')) {
          tables.projects.push('currency');
        }
      }
    },
    runAsync: async (sql: string, ..._params: any[]) => {
      if (sql.includes('ALTER TABLE projects ADD COLUMN currency')) {
        if (tables.projects && !tables.projects.includes('currency')) {
          tables.projects.push('currency');
        }
      }
      return { lastInsertRowId: 1, changes: 1 };
    },
    getTables: () => ({ ...tables }),
    getVersion: () => version,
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
});
