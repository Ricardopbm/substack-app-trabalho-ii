import Constants from 'expo-constants';

import type { Anotacao, AnotacaoModeracao, Sessao, Usuario, UsuarioResumo } from '@/models/usuario';

// Centraliza as chamadas HTTP e os erros da API.

// Usa o computador do Expo como servidor, salvo URL configurada.
const hostDoExpo = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${hostDoExpo}:3000`;

// Mantém o status HTTP; falhas de conexão usam status 0.
export class ApiError extends Error {
  constructor(
    public status: number,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = 'ApiError';
  }
}

interface Opcoes {
  metodo?: 'GET' | 'POST';
  corpo?: unknown;

  token?: string | null;
}

async function requisicao<T>(caminho: string, { metodo = 'GET', corpo, token }: Opcoes = {}) {
  const controlador = new AbortController();
  const limite = setTimeout(() => controlador.abort(), 8000);
  try {
    const resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      signal: controlador.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
    if (resposta.status === 204) return undefined as T;
    const texto = await resposta.text();
    let dados: unknown = null;
    try { dados = JSON.parse(texto); } catch { /* Erro HTTP pode vir sem JSON. */ }
    if (!resposta.ok) {
      const mensagem = typeof dados === 'object' && dados !== null &&
        'mensagem' in dados && typeof dados.mensagem === 'string'
        ? dados.mensagem : `Erro ${resposta.status}`;
      throw new ApiError(resposta.status, mensagem);
    }
    if (dados === null) throw new ApiError(0, 'O servidor enviou uma resposta inválida.');
    return dados as T;
  } catch (erro) {
    if (erro instanceof ApiError) throw erro;
    throw new ApiError(0, controlador.signal.aborted
      ? 'O servidor demorou demais para responder.'
      : `Não foi possível conectar em ${API_URL}. O servidor está rodando?`);
  } finally {
    clearTimeout(limite);
  }
}

export const api = {
  login: (email: string, senha: string) =>
    requisicao<Sessao>('/auth/login', { metodo: 'POST', corpo: { email, senha } }),

  cadastrar: (nome: string, email: string, senha: string) =>
    requisicao<Sessao>('/auth/cadastro', { metodo: 'POST', corpo: { nome, email, senha } }),

  sair: (token: string) => requisicao<void>('/auth/logout', { metodo: 'POST', token }),

  perfil: (token: string | null) => requisicao<Usuario>('/auth/me', { token }),

  listarAnotacoes: (token: string | null) => requisicao<Anotacao[]>('/anotacoes', { token }),

  buscarAnotacao: (token: string, id: string) =>
    requisicao<Anotacao>(`/anotacoes/${encodeURIComponent(id)}`, { token }),

  criarAnotacao: (token: string | null, texto: string) =>
    requisicao<Anotacao>('/anotacoes', { metodo: 'POST', corpo: { texto }, token }),

  listarUsuarios: (token: string | null) => requisicao<UsuarioResumo[]>('/usuarios', { token }),

  listarModeracao: (token: string) => requisicao<AnotacaoModeracao[]>('/moderacao/anotacoes', { token }),
};
