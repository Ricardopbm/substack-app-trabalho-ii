import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing } from '@/constants/theme';
import type { Anotacao } from '@/models/usuario';

export function AnotacaoDetalhe({ anotacao }: { anotacao: Anotacao }) {
  const data = new Date(anotacao.criadaEm);
  return (
    <View style={styles.cartao}>
      <Text style={styles.rotulo}>MINHA ANOTAÇÃO</Text>
      <Text style={styles.data}>
        {data.toLocaleDateString('pt-BR')} às{' '}
        {data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </Text>
      <View style={styles.divisor} />
      <Text style={styles.texto} selectable>{anotacao.texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: { padding: Spacing.lg, gap: Spacing.md, backgroundColor: Colors.surface,
    borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
  rotulo: { color: Colors.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  data: { color: Colors.textSecondary, fontSize: 14 },
  divisor: { height: 1, backgroundColor: Colors.border },
  texto: { color: Colors.text, fontSize: 19, lineHeight: 29 },
});
