import { Link, usePathname } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/header';

import { Colors, Spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  const pathname = usePathname();

  return (
    <View style={styles.tela}>
      <Header title="Rota não encontrada" subtitle="Nenhum arquivo corresponde a este caminho" />

      <Text style={styles.caminho}>{pathname}</Text>

      <Link href="/" style={styles.link}>
        Voltar para o início
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: Colors.background,
  },
  caminho: {
    fontSize: 15,
    fontFamily: 'monospace',
    color: Colors.danger,
  },
  link: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
});
