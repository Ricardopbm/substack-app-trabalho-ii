import { Link } from 'expo-router';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Campo } from '@/components/campo';
import { Header } from '@/components/header';
import { MensagemErro } from '@/components/mensagem-erro';

import { PrimaryButton } from '@/components/primary-button';

import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';

// Formulário de login; a sessão fica no contexto.

export default function LoginScreen() {
  const { entrar, aviso, carregando } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function handleEntrar() {
    if (carregando) return;
    Keyboard.dismiss();
    setErro(null);
    try {
      await entrar(email, senha);

    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível entrar.');
    }
  }

  function usarConta(contaEmail: string, contaSenha: string) {
    setEmail(contaEmail);
    setSenha(contaSenha);
    setErro(null);
  }

  return (
    <ScrollView
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <Header title="Entrar" subtitle="Use uma conta de teste ou crie a sua" />
      {aviso ? <Text accessibilityRole="alert" style={styles.aviso}>{aviso}</Text> : null}

      <View style={styles.formulario}>
        <Campo
          rotulo="E-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="voce@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Campo
          rotulo="Senha"
          value={senha}
          onChangeText={setSenha}
          placeholder="••••••"
          secureTextEntry
          onSubmitEditing={handleEntrar}
        />

        <MensagemErro>{erro}</MensagemErro>

        <PrimaryButton
          label={carregando ? 'Entrando…' : 'Entrar'}
          onPress={handleEntrar}
          disabled={carregando || !email || !senha}
        />
      </View>

      <View style={styles.grupo}>
        <Text style={styles.rotulo}>Contas de teste</Text>
        <View style={styles.atalhos}>
          <PrimaryButton
            label="Ana (usuária)"
            variant="secondary"
            onPress={() => usarConta('ana@ifrs.edu.br', '123456')}
          />
          <PrimaryButton
            label="Moderadora"
            variant="secondary"
            onPress={() => usarConta('moderador@ifrs.edu.br', 'mod123')}
          />
          <PrimaryButton
            label="Administrador"
            variant="secondary"
            onPress={() => usarConta('admin@ifrs.edu.br', 'admin123')}
          />
        </View>
      </View>

      <Link href="/cadastro" style={styles.link}>
        Ainda não tem conta? Cadastre-se
      </Link>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  aviso: {
    color: Colors.primary,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Spacing.sm,
    fontSize: 16,
  },
  tela: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  conteudo: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  formulario: {
    gap: Spacing.md,
  },
  grupo: {
    gap: Spacing.sm,
  },
  rotulo: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
  },
  atalhos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  link: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    color: Colors.primary,
  },
});
