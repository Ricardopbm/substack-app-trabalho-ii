import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TelaDeEspera } from '@/components/tela-de-espera';

import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/contexts/auth-context';

// Compartilha a sessão e protege as rotas.
export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RotasDoApp />
    </AuthProvider>
  );
}

function RotasDoApp() {
  const { usuario, carregando, abertura } = useAuth();
  const logado = usuario !== null;
  const pronto = abertura === 'pronto';

  return (
    <>
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        contentStyle: { backgroundColor: Colors.background },
      }}>

      <Stack.Protected guard={!pronto}>
        <Stack.Screen name="abertura" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={pronto && !logado}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={pronto && logado}>
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={pronto}>
        <Stack.Screen name="+not-found" options={{ title: 'Rota não encontrada' }} />
      </Stack.Protected>
    </Stack>
    {/* Mantém o formulário montado durante a espera. */}
    <TelaDeEspera visivel={carregando} />
    </>
  );
}
