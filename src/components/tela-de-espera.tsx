import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

interface TelaDeEsperaProps {
  visivel: boolean;
}

export function TelaDeEspera({ visivel }: TelaDeEsperaProps) {
  return (
    <Modal visible={visivel} animationType="none" onRequestClose={() => {}}>
      <View style={styles.tela} accessibilityViewIsModal>
        <ActivityIndicator size="large" color={Colors.primary} accessibilityLabel="Carregando" />
        <Text style={styles.mensagem} accessibilityRole="alert">Aguarde, estamos verificando seus dados…</Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  mensagem: { color: Colors.text, fontSize: 18, textAlign: 'center' },
});
