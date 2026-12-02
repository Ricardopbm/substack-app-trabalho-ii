import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { Campo } from '@/components/campo';
import { Header } from '@/components/header';
import { MensagemErro } from '@/components/mensagem-erro';

import { PrimaryButton } from '@/components/primary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';

// O cadastro bem-sucedido já inicia uma sessão.
export default function CadastroScreen() {
  const { cadastrar, carregando } = useAuth();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function handleCadastrar() {
    if (carregando) return;
    Keyboard.dismiss();
    setErro(null);
    try {
      await cadastrar(nome, email, senha);
    } catch (e) {

      setErro(e instanceof Error ? e.message : 'Não foi possível cadastrar.');
    }
  }

  return (
    <ScrollView
      style={styles.tela}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <Header title="Criar conta" subtitle="A conta vale enquanto o servidor estiver no ar" />

      <View style={styles.formulario}>
        <Campo
          rotulo="Nome"
          value={nome}
          onChangeText={setNome}
          placeholder="Como quer ser chamado"
          autoComplete="name"
        />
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
          placeholder="Pelo menos 6 caracteres"
          secureTextEntry
          onSubmitEditing={handleCadastrar}
        />

        <MensagemErro>{erro}</MensagemErro>

        <PrimaryButton
          label={carregando ? 'Criando conta…' : 'Criar conta e entrar'}
          onPress={handleCadastrar}
          disabled={carregando || !nome || !email || !senha}
        />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
});
