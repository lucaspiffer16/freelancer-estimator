import { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { House, ClockCounterClockwise, GearSix } from 'phosphor-react-native';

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
  const { t } = useTranslation();
  const iconSize = 24;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: theme.background, borderTopColor: theme.border },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
      }}
    >
      <Tabs.Screen
        name="(dashboard)"
        options={{
          title: t('dashboard.title'),
          tabBarIcon: ({ color }) => <House color={color as string} size={iconSize} />,
        }}
      />
      <Tabs.Screen
        name="(history)"
        options={{
          title: t('history.title'),
          tabBarIcon: ({ color }) => <ClockCounterClockwise color={color as string} size={iconSize} />,
        }}
      />
      <Tabs.Screen
        name="(settings)"
        options={{
          title: t('settings.title'),
          tabBarIcon: ({ color }) => <GearSix color={color as string} size={iconSize} />,
        }}
      />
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
