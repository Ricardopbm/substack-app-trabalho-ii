import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing } from '@/constants/theme';
import type { AnotacaoModeracao } from '@/models/usuario';

export function AnotacaoModeracaoItem({ anotacao }: { anotacao: AnotacaoModeracao }) {
  const data = new Date(anotacao.criadaEm);
  return (
    <View style={styles.cartao}>
      <Text style={styles.autor}>{anotacao.autor}</Text>
      <Text style={styles.data}>
        {data.toLocaleDateString('pt-BR')} às{' '}
        {data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </Text>
      <Text style={styles.texto}>{anotacao.texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: { padding: Spacing.md, gap: Spacing.sm, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  autor: { color: Colors.primary, fontSize: 17, fontWeight: '700' },
  data: { color: Colors.textSecondary, fontSize: 13 },
  texto: { color: Colors.text, fontSize: 17, lineHeight: 25 },
});
