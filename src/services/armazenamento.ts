import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = '@substack-trabalho-ii/sessao';

export async function salvarToken(token: string) {
  await AsyncStorage.setItem(CHAVE, JSON.stringify({ versao: 1, token }));
}

export async function apagarToken() {
  await AsyncStorage.removeItem(CHAVE);
}

export async function lerToken(): Promise<string | null> {
  const texto = await AsyncStorage.getItem(CHAVE);
  if (texto === null) return null;
  let dado: unknown;
  try {
    dado = JSON.parse(texto);
  } catch {
    await apagarToken();
    return null;
  }
  if (typeof dado === 'object' && dado !== null &&
      'versao' in dado && dado.versao === 1 &&
      'token' in dado && typeof dado.token === 'string' && dado.token.trim()) {
    return dado.token;
  }
  await apagarToken();
  return null;
}
