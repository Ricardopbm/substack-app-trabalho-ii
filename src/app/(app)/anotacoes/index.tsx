import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { AnotacaoItem } from '@/components/anotacao-item';
import { Campo } from '@/components/campo';
import { EmptyState } from '@/components/empty-state';
import { Header } from '@/components/header';
import { MensagemErro } from '@/components/mensagem-erro';

import { PrimaryButton } from '@/components/primary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import type { Anotacao } from '@/models/usuario';
import { api } from '@/services/api';

// Lista e cria anotações do usuário autenticado.
export default function AnotacoesScreen() {
  const { executarAutenticado } = useAuth();

  const [anotacoes, setAnotacoes] = useState<Anotacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [texto, setTexto] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    setErro(null);
    setCarregando(true);
    try {
      setAnotacoes(await executarAutenticado((token) => api.listarAnotacoes(token)));
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível carregar.');
    } finally {
      setCarregando(false);
    }
  }

  async function adicionar() {
    setErro(null);
    setSalvando(true);
    try {
      const nova = await executarAutenticado((token) => api.criarAnotacao(token, texto));

      setAnotacoes((atuais) => [nova, ...atuais]);
      setTexto('');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <FlatList
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      data={anotacoes}
      keyExtractor={(anotacao) => anotacao.id}
      renderItem={({ item }) => <AnotacaoItem anotacao={item} onPress={() =>
        router.push({ pathname: '/anotacoes/[id]', params: { id: item.id } })
      } />}
      ItemSeparatorComponent={() => <View style={styles.separador} />}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.cabecalho}>
          <Header title="Minhas anotações" subtitle="Só as suas — o servidor filtra pelo token" />
          <View style={styles.formulario}>
            <Campo
              rotulo="Nova anotação"
              value={texto}
              onChangeText={setTexto}
              placeholder="O que você não quer esquecer?"
              onSubmitEditing={adicionar}
            />
            <PrimaryButton
              label={salvando ? 'Salvando…' : 'Adicionar'}
              onPress={adicionar}
              disabled={salvando || !texto.trim()}
            />
          </View>
          <MensagemErro>{erro}</MensagemErro>
          {erro ? (
            <PrimaryButton label="Tentar de novo" variant="secondary" onPress={carregar} />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        carregando ? (
          <EmptyState titulo="Carregando…" />
        ) : erro ? undefined : (
          <EmptyState
            titulo="Nenhuma anotação ainda"
            descricao="Escreva a primeira no campo acima."
          />
        )
      }
      ListFooterComponent={
        <View style={styles.rodape}>

        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  conteudo: {
    padding: Spacing.lg,
  },
  cabecalho: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  formulario: {
    gap: Spacing.sm,
  },
  separador: {
    height: Spacing.sm,
  },
  rodape: {
    marginTop: Spacing.lg,
  },
});
