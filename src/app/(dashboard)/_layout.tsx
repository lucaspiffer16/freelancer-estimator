import { Stack } from 'expo-router';

export default function DashboardLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Dashboard', headerShown: false }} />
      <Stack.Screen name="new-project" options={{ title: 'New Project', headerShown: false }} />
      <Stack.Screen name="estimate/[projectId]" options={{ title: 'Estimate', headerShown: false }} />
    </Stack>
  );
}
