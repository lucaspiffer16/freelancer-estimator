import React, { type ReactElement, type ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
}

interface ProvidersProps {
  children: ReactNode;
  queryClient?: QueryClient;
}

function Providers({ children, queryClient }: ProvidersProps) {
  const qc = queryClient ?? createTestQueryClient();
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

function customRender(ui: ReactElement, options?: RenderOptions & { queryClient?: QueryClient }) {
  const { queryClient, ...renderOptions } = options ?? {};
  return render(ui, {
    wrapper: (props) => <Providers {...props} queryClient={queryClient} />,
    ...renderOptions,
  });
}

export { customRender as render, createTestQueryClient };
export { screen, userEvent, waitFor } from '@testing-library/react-native';
