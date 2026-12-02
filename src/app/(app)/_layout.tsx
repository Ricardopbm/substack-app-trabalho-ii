import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';

// Acrescenta permissões por papel à proteção de sessão.
export default function AppLayout() {
  const { usuario } = useAuth();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        contentStyle: { backgroundColor: Colors.background },
      }}>
      <Stack.Screen name="index" options={{ title: 'Início' }} />
      <Stack.Screen name="anotacoes/index" options={{ title: 'Minhas anotações' }} />
      <Stack.Screen name="anotacoes/[id]" options={{ title: 'Anotação' }} />
      <Stack.Screen name="perfil" options={{ title: 'Perfil' }} />
      <Stack.Screen name="note" options={{ title: 'Nota do feed' }} />
      <Stack.Screen name="create" options={{ title: 'Nova nota (simulação)' }} />

      <Stack.Protected guard={usuario?.papel === 'admin'}>
        <Stack.Screen name="admin" options={{ title: 'Administração' }} />
      </Stack.Protected>
      <Stack.Protected guard={usuario?.papel === 'moderador' || usuario?.papel === 'admin'}>
        <Stack.Screen name="moderacao" options={{ title: 'Moderação' }} />
      </Stack.Protected>
    </Stack>
  );
}
