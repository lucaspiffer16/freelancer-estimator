import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@/theme';

export default function DashboardLayout() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerTitleStyle: { color: theme.text },
      }}
    >
      <Stack.Screen name="index" options={{ title: t('dashboard.title'), headerShown: false }} />
      <Stack.Screen name="new-project" />
      <Stack.Screen name="estimate/[projectId]" />
    </Stack>
  );
}
