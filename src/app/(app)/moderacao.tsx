import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { AnotacaoModeracaoItem } from '@/components/anotacao-moderacao-item';
import { EmptyState } from '@/components/empty-state';
import { Header } from '@/components/header';
import { MensagemErro } from '@/components/mensagem-erro';
import { PrimaryButton } from '@/components/primary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import type { AnotacaoModeracao } from '@/models/usuario';
import { api, ApiError } from '@/services/api';

export default function ModeracaoScreen() {
  const { executarAutenticado } = useAuth();
  const [anotacoes, setAnotacoes] = useState<AnotacaoModeracao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativa = true;
    setCarregando(true);
    setErro(null);
    setAnotacoes([]);
    async function carregar() {
      try {
        const dados = await executarAutenticado((token) => api.listarModeracao(token));
        if (ativa) setAnotacoes(dados);
      } catch (erro) {
        if (ativa) setErro(erro instanceof ApiError ? erro.message : 'Não foi possível carregar as anotações.');
      } finally {
        if (ativa) setCarregando(false);
      }
    }
    void carregar();
    return () => { ativa = false; };
  }, [executarAutenticado, tentativa]);

  return (
    <FlatList
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      data={anotacoes}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <AnotacaoModeracaoItem anotacao={item} />}
      ItemSeparatorComponent={() => <View style={styles.separador} />}
      ListHeaderComponent={
        <View style={styles.cabecalho}>
          <Header title="Moderação" subtitle="Anotações de todos os usuários" />
          <MensagemErro>{erro}</MensagemErro>
          <PrimaryButton label={carregando ? 'Carregando…' : erro ? 'Tentar de novo' : 'Atualizar'}
            variant="secondary" disabled={carregando} onPress={() => setTentativa((valor) => valor + 1)} />
        </View>
      }
      ListEmptyComponent={carregando
        ? <ActivityIndicator size="large" color={Colors.primary} accessibilityLabel="Carregando anotações" />
        : erro ? undefined : <EmptyState titulo="Nenhuma anotação encontrada" />}
    />
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Colors.background },
  conteudo: { padding: Spacing.lg, paddingBottom: Spacing.xl },
  cabecalho: { gap: Spacing.md, marginBottom: Spacing.lg },
  separador: { height: Spacing.md },
});
