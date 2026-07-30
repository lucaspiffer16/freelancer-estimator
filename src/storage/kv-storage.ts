import { SQLiteStorage } from 'expo-sqlite/kv-store';

const DATABASE_NAME = 'freelance-estimator-kv.db';

export const kvStorage = new SQLiteStorage(DATABASE_NAME);
