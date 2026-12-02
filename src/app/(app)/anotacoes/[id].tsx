import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnotacaoDetalhe } from '@/components/anotacao-detalhe';
import { MensagemErro } from '@/components/mensagem-erro';
import { PrimaryButton } from '@/components/primary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import type { Anotacao } from '@/models/usuario';
import { api, ApiError } from '@/services/api';

type Estado =
  | { tipo: 'carregando' }
  | { tipo: 'erro'; mensagem: string }
  | { tipo: 'sucesso'; anotacao: Anotacao };

export default function DetalheScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const { executarAutenticado } = useAuth();
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativa = true;
    setEstado({ tipo: 'carregando' });

    async function carregar() {
      if (typeof id !== 'string' || !id.trim()) {
        setEstado({ tipo: 'erro', mensagem: 'Anotação não encontrada.' });
        return;
      }
      try {
        const anotacao = await executarAutenticado((token) => api.buscarAnotacao(token, id));
        if (ativa) setEstado({ tipo: 'sucesso', anotacao });
      } catch (erro) {
        if (!ativa) return;
        setEstado({ tipo: 'erro', mensagem: erro instanceof ApiError
          ? erro.status === 404 ? 'Anotação não encontrada.' : erro.message
          : 'Não foi possível carregar a anotação.' });
      }
    }

    void carregar();

    return () => { ativa = false; };
  }, [id, tentativa, executarAutenticado]);

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      {estado.tipo === 'carregando' && (
        <View style={styles.espera}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.mensagem}>Carregando anotação…</Text>
        </View>
      )}
      {estado.tipo === 'erro' && (
        <View style={styles.erro}>
          <MensagemErro>{estado.mensagem}</MensagemErro>
          <PrimaryButton label="Tentar de novo" onPress={() => setTentativa((valor) => valor + 1)} />
        </View>
      )}
      {estado.tipo === 'sucesso' && <AnotacaoDetalhe anotacao={estado.anotacao} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Colors.background },
  conteudo: { padding: Spacing.lg, paddingBottom: Spacing.xl },
  espera: { paddingVertical: 64, alignItems: 'center', gap: Spacing.md },
  mensagem: { color: Colors.textSecondary, fontSize: 16 },
  erro: { gap: Spacing.md },
});
