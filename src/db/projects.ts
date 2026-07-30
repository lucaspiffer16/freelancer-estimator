import { useSQLiteContext } from 'expo-sqlite';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import type { Currency, Project } from '@/types';

export function useProjects() {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      return db.getAllAsync<Project>('SELECT * FROM projects ORDER BY created_at DESC');
    },
  });
}

export function useProject(id: number) {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['projects', id],
    queryFn: async () => {
      return db.getFirstAsync<Project>('SELECT * FROM projects WHERE id = ?', id);
    },
  });
}

export function useCreateProject() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, client_name, category_id, currency }: { name: string; client_name: string; category_id?: number | null; currency?: Currency }) => {
      const result = await db.runAsync(
        'INSERT INTO projects (name, client_name, category_id, currency) VALUES (?, ?, ?, ?)',
        name,
        client_name,
        category_id ?? null,
        currency ?? 'USD'
      );
      return result.lastInsertRowId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpdateProject() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, name, client_name, category_id }: { id: number; name: string; client_name: string; category_id?: number | null }) => {
      await db.runAsync(
        'UPDATE projects SET name = ?, client_name = ?, category_id = ?, updated_at = strftime(\'%s\', \'now\') WHERE id = ?',
        name,
        client_name,
        category_id ?? null,
        id
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteProject() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const versions = await db.getAllAsync<{ id: number }>(
        'SELECT id FROM estimate_versions WHERE project_id = ?', id
      );
      await db.runAsync('DELETE FROM projects WHERE id = ?', id);
      return versions.map(v => v.id);
    },
    onSuccess: (versionIds, projectId) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.removeQueries({ queryKey: ['projects', projectId] });
      queryClient.removeQueries({ queryKey: ['estimates', projectId] });
      for (const vid of versionIds) {
        queryClient.removeQueries({ queryKey: ['features', vid] });
        queryClient.removeQueries({ queryKey: ['risk', vid] });
      }
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDuplicateProject() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const project = await db.getFirstAsync<Project>('SELECT * FROM projects WHERE id = ?', id);
      if (!project) throw new Error('Project not found');

      const newId = await db.runAsync(
        'INSERT INTO projects (name, client_name, category_id, currency) VALUES (?, ?, ?, ?)',
        `${project.name} (cópia)`,
        project.client_name,
        project.category_id,
        project.currency
      );

      return newId.lastInsertRowId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
