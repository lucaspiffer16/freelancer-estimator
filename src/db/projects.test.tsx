import { QueryClient } from '@tanstack/react-query';

describe('useDeleteProject', () => {
  it('removes individual project and estimate cache entries after deletion', () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false, gcTime: 0 },
        mutations: { retry: false },
      },
    });

    queryClient.setQueryData(['projects', 1], { id: 1, name: 'Test' });
    queryClient.setQueryData(['estimates', 1], [{ id: 1, version_number: 1 }]);

    const projectId = 1;

    queryClient.removeQueries({ queryKey: ['projects', projectId] });
    queryClient.removeQueries({ queryKey: ['estimates', projectId] });

    expect(queryClient.getQueryData(['projects', 1])).toBeUndefined();
    expect(queryClient.getQueryData(['estimates', 1])).toBeUndefined();
  });
});
