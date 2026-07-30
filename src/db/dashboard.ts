import { useSQLiteContext } from 'expo-sqlite';
import { useQuery } from '@tanstack/react-query';

import type { DashboardStats } from '@/types';

export function useDashboardStats() {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const projectCountRow = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM projects p
         WHERE EXISTS (SELECT 1 FROM estimate_versions ev WHERE ev.project_id = p.id)`
      );

      const avgTicketRow = await db.getFirstAsync<{ avg: number | null }>(
        `SELECT AVG(ev.recommended_value) as avg
         FROM estimate_versions ev
         INNER JOIN (
           SELECT project_id, MAX(version_number) as max_version
           FROM estimate_versions GROUP BY project_id
         ) latest ON ev.project_id = latest.project_id AND ev.version_number = latest.max_version`
      );

      const recentProjects = await db.getAllAsync<DashboardStats['recent_projects'][0]>(
        `SELECT p.id, p.name, p.client_name, p.currency, p.created_at, ev.recommended_value, ev.risk_level
          FROM projects p
         INNER JOIN estimate_versions ev ON ev.project_id = p.id
         INNER JOIN (
           SELECT project_id, MAX(version_number) as max_version
           FROM estimate_versions GROUP BY project_id
         ) latest ON ev.project_id = latest.project_id AND ev.version_number = latest.max_version
         ORDER BY p.created_at DESC LIMIT 5`
      );

      return {
        project_count: projectCountRow?.count ?? 0,
        average_ticket: avgTicketRow?.avg ?? null,
        recent_projects: recentProjects,
      };
    },
    staleTime: 30000,
  });
}
