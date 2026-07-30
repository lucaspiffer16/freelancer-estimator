import { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ThemeProvider, useTheme } from '@/theme';
import { migrateDbIfNeeded } from '@/db';
import { initLocale } from '@/i18n';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30000,
    },
  },
});

function TabNavigator() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: theme.background, borderTopColor: theme.border },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
      }}
    >
      <Tabs.Screen name="(dashboard)" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="(history)" options={{ title: 'History' }} />
      <Tabs.Screen name="(settings)" options={{ title: 'Settings' }} />
    </Tabs>
  );
}

export default function RootLayout() {
  useEffect(() => {
    initLocale();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SQLiteProvider databaseName="freelance-estimator.db" onInit={migrateDbIfNeeded}>
        <ThemeProvider>
          <TabNavigator />
        </ThemeProvider>
      </SQLiteProvider>
    </QueryClientProvider>
  );
}
