import { Stack } from 'expo-router';

export default function HistoryLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'History', headerShown: false }} />
      <Stack.Screen name="[projectId]" options={{ title: 'Project Detail', headerShown: false }} />
    </Stack>
  );
}
