import { useSQLiteContext } from 'expo-sqlite';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import type { Setting } from '@/types';

export function useSettings() {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const rows = await db.getAllAsync<Setting>('SELECT * FROM settings');
      const map: Record<string, string> = {};
      for (const row of rows) {
        map[row.key] = row.value;
      }
      return map;
    },
    staleTime: Infinity,
  });
}

export function useUpdateSetting() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, strftime(\'%s\', \'now\'))', key, value);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });
}
