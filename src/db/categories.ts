import { useSQLiteContext } from 'expo-sqlite';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import type { Category } from '@/types';

export function useSearchCategories(query: string) {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['categories', 'search', query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const rows = await db.getAllAsync<Category>(
        'SELECT * FROM categories WHERE name LIKE ? ORDER BY usages DESC LIMIT 10',
        `%${query}%`
      );
      return rows;
    },
    enabled: query.trim().length > 0,
    staleTime: 30000,
  });
}

export function useIncrementCategoryUsage() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      await db.runAsync(
        'INSERT INTO categories (name, usages) VALUES (?, 1) ON CONFLICT(name) DO UPDATE SET usages = usages + 1',
        name
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
