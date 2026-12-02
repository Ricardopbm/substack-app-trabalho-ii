import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/primary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';

export default function AberturaScreen() {
  const { abertura, erroAbertura, restaurarSessao } = useAuth();
  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Substack</Text>
      {abertura === 'erro' ? (
        <>
          <Text style={styles.mensagem} accessibilityRole="alert">{erroAbertura}</Text>
          <PrimaryButton label="Tentar novamente" onPress={() => { void restaurarSessao(); }} />
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.mensagem}>Conferindo sua sessão…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: Colors.background, padding: Spacing.lg, gap: Spacing.lg },
  titulo: { color: Colors.primary, fontSize: 30, fontWeight: '700' },
  mensagem: { color: Colors.text, fontSize: 17, lineHeight: 25, textAlign: 'center' },
});
