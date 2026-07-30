import { migrateDbIfNeeded } from './migration';

function mockDb() {
  const tables: Record<string, string[]> = {};
  let version = 0;

  return {
    getFirstAsync: async <T>(sql: string): Promise<T | null> => {
      if (sql === 'PRAGMA user_version') return { user_version: version } as T;
      return null;
    },
    execAsync: async (sql: string) => {
      if (sql.includes('user_version =')) {
        const match = sql.match(/user_version = (\d+)/);
        if (match) version = Number(match[1]);
        return;
      }
      if (sql.includes('CREATE TABLE IF NOT EXISTS projects')) {
        tables.projects = ['id', 'name', 'client_name', 'category_id', 'created_at', 'updated_at'];
        if (sql.includes('currency')) {
          tables.projects.push('currency');
        }
      }
      if (sql.includes('ALTER TABLE projects ADD COLUMN currency')) {
        if (tables.projects && !tables.projects.includes('currency')) {
          tables.projects.push('currency');
        }
      }
    },
    getAllAsync: async (_sql: string) => [],
    runAsync: async (_sql: string, ..._params: any[]) => ({ lastInsertRowId: 1 }),
    getTables: () => tables,
    getVersion: () => version,
  };
}

describe('migrateDbIfNeeded', () => {
  it('adds currency column when migrating from version 0', async () => {
    const db = mockDb();
    await migrateDbIfNeeded(db as any);
    expect(db.getTables().projects).toContain('currency');
    expect(db.getVersion()).toBe(3);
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
    expect(db.getVersion()).toBe(3);
  });

  it('does not re-run migration when already at version 3', async () => {
    const db = mockDb();
    db.execAsync('PRAGMA user_version = 3');
    const tablesBefore = { ...db.getTables() };
    await migrateDbIfNeeded(db as any);
    expect(db.getVersion()).toBe(3);
  });
});
