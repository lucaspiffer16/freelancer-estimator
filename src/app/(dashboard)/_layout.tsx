import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function DashboardLayout() {
  const { t } = useTranslation();

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: t('dashboard.title'), headerShown: false }} />
      <Stack.Screen name="new-project" options={{ title: t('project.create_title') }} />
      <Stack.Screen name="estimate/[projectId]" />
    </Stack>
  );
}
