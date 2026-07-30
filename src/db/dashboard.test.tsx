import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { useDashboardStats } from './dashboard';

jest.mock('expo-sqlite', () => ({
  useSQLiteContext: jest.fn(),
}));

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
}

interface MockRow {
  [key: string]: unknown;
}

function createMockDb() {
  const tables: Record<string, Array<Record<string, unknown>>> = {
    projects: [],
    estimate_versions: [],
  };

  const db = {
    getFirstAsync: jest.fn(async <T,>(sql: string, ..._params: unknown[]): Promise<T | null> => {
      if (sql.includes('COUNT(*)')) {
        const count = tables.projects.filter((p) =>
          tables.estimate_versions.some((ev) => ev.project_id === p.id)
        ).length;
        return { count } as T;
      }
      if (sql.includes('AVG(ev.recommended_value)')) {
        const projectIds = [...new Set(tables.estimate_versions.map((ev) => ev.project_id))];
        const avgs = projectIds.map((pid) => {
          const versions = tables.estimate_versions
            .filter((ev) => ev.project_id === pid)
            .sort((a, b) => (b.version_number as number) - (a.version_number as number));
          return versions[0]?.recommended_value as number | undefined;
        }).filter((v): v is number => v != null);
        const avg = avgs.length > 0 ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null;
        return { avg } as T;
      }
      return null;
    }),
    getAllAsync: jest.fn(async <T,>(sql: string): Promise<T[]> => {
      if (sql.includes('estimate_versions') && sql.includes('projects')) {
        const projectIds = [...new Set(tables.estimate_versions.map((ev) => ev.project_id))];
        const rows = projectIds.map((pid) => {
          const versions = tables.estimate_versions
            .filter((ev) => ev.project_id === pid)
            .sort((a, b) => (b.version_number as number) - (a.version_number as number));
          const latest = versions[0];
          const project = tables.projects.find((p) => p.id === pid);
          return {
            id: pid,
            name: project?.name ?? '',
            client_name: project?.client_name ?? '',
            currency: project?.currency ?? 'USD',
            created_at: project?.created_at ?? 0,
            recommended_value: latest?.recommended_value ?? 0,
            risk_level: latest?.risk_level ?? 'low',
          };
        }).sort((a, b) => (b.created_at as number) - (a.created_at as number)).slice(0, 5);
        return rows as T[];
      }
      return [] as T[];
    }),
    runAsync: jest.fn(),
    _tables: tables,
    _insertProject(project: Record<string, unknown>) {
      tables.projects.push(project);
    },
    _insertEstimateVersion(ev: Record<string, unknown>) {
      tables.estimate_versions.push(ev);
    },
  };

  return db;
}

describe('useDashboardStats', () => {
  it('returns empty state when no data exists', async () => {
    const db = createMockDb();
    (useSQLiteContext as jest.Mock).mockReturnValue(db);

    const queryClient = createQueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = await renderHook(() => useDashboardStats(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.project_count).toBe(0);
    expect(result.current.data?.average_ticket).toBeNull();
    expect(result.current.data?.recent_projects).toEqual([]);
  });

  it('returns updated data after inserting a project with estimate version', async () => {
    const db = createMockDb();
    (useSQLiteContext as jest.Mock).mockReturnValue(db);

    const queryClient = createQueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = await renderHook(() => useDashboardStats(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.project_count).toBe(0);

    db._insertProject({ id: 1, name: 'Test Project', client_name: 'Client', currency: 'USD', created_at: 1000 });
    db._insertEstimateVersion({ project_id: 1, version_number: 1, recommended_value: 5000, risk_level: 'low' });

    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    await waitFor(() => {
      expect(result.current.data?.project_count).toBe(1);
    });
    expect(result.current.data?.average_ticket).toBe(5000);
    expect(result.current.data?.recent_projects).toHaveLength(1);
    expect(result.current.data?.recent_projects[0].name).toBe('Test Project');
  });
});
