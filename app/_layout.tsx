import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerStyle: { backgroundColor: '#161718' },
        headerTintColor: '#eeeeee',
        contentStyle: { backgroundColor: '#161718' },
      }}>
        <Stack.Screen name="index" options={{ title: 'Início' }} />
        <Stack.Screen name="note" options={{ title: 'Nota' }} />
        <Stack.Screen name="create" options={{ title: 'Nova nota' }} />
      </Stack>
    </>
  );
}
