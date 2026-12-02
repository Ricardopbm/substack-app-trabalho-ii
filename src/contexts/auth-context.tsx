import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import type { Sessao, Usuario } from '@/models/usuario';
import { api, ApiError } from '@/services/api';
import { apagarToken, lerToken, salvarToken } from '@/services/armazenamento';

// Sessão compartilhada, autenticação e restauração do token.

interface AuthContextValue {

  usuario: Usuario | null;

  token: string | null;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<void>;
  aviso: string | null;
  carregando: boolean;
  abertura: 'restaurando' | 'erro' | 'pronto';
  erroAbertura: string | null;
  restaurarSessao: () => Promise<void>;
  sair: (motivo?: 'voluntaria' | 'expirada') => Promise<void>;
  executarAutenticado: <T>(operacao: (token: string) => Promise<T>) => Promise<T>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {

  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [carregando, setCarregando] = useState(false);
  // Aguarda a validação antes de liberar login ou app.
  const [abertura, setAbertura] = useState<'restaurando' | 'erro' | 'pronto'>('restaurando');
  const [erroAbertura, setErroAbertura] = useState<string | null>(null);
  const restauracaoAtual = useRef(0);
  const remocaoPendente = useRef(false);
  const envioEmAndamento = useRef(false);
  const [aviso, setAviso] = useState<string | null>(null);
  // Ignora o 401 de uma sessão anterior.
  const sessaoAtual = useRef<Sessao | null>(null);

  useEffect(() => {
    void restaurarSessao();
    return () => { restauracaoAtual.current++; };
  }, []);

  async function restaurarSessao() {
    const tentativa = ++restauracaoAtual.current;
    setAbertura('restaurando');
    setErroAbertura(null);
    try {
      // Repete a remoção pendente sem restaurar a sessão.
      if (remocaoPendente.current) {
        await apagarToken();
        remocaoPendente.current = false;
        if (tentativa === restauracaoAtual.current) setAbertura('pronto');
        return;
      }
      const token = await lerToken();
      if (tentativa !== restauracaoAtual.current) return;
      if (token) {
        const usuario = await api.perfil(token);
        if (tentativa !== restauracaoAtual.current) return;
        const restaurada = { token, usuario };
        sessaoAtual.current = restaurada;
        setSessao(restaurada);
        setAviso(null);
      }
      setAbertura('pronto');
    } catch (erro) {
      if (tentativa !== restauracaoAtual.current) return;
      if (erro instanceof ApiError && erro.status === 401) {
        await sair('expirada');
        return;
      }
      // Preserva o token e bloqueia o acesso até validar.
      setErroAbertura(erro instanceof ApiError
        ? `${erro.message} Sua sessão continua salva. Tente novamente.`
        : 'Não foi possível acessar a sessão no aparelho. Tente novamente.');
      setAbertura('erro');
    }
  }

  // Login e cadastro compartilham o estado de espera.
  async function autenticar(operacao: () => Promise<Sessao>) {
    if (envioEmAndamento.current) return;
    envioEmAndamento.current = true;
    setCarregando(true);
    try {
      const novaSessao = await operacao();
      await salvarToken(novaSessao.token);
      sessaoAtual.current = novaSessao;
      setAviso(null);
      setSessao(novaSessao);

    } finally {

      envioEmAndamento.current = false;
      setCarregando(false);
    }
  }

  async function entrar(email: string, senha: string) {
    await autenticar(() => api.login(email, senha));
  }

  async function cadastrar(nome: string, email: string, senha: string) {
    await autenticar(() => api.cadastrar(nome, email, senha));
  }

  async function sair(motivo: 'voluntaria' | 'expirada' = 'voluntaria') {
    restauracaoAtual.current++;
    const anterior = sessaoAtual.current;
    sessaoAtual.current = null;
    setAviso(motivo === 'expirada' ? 'Sua sessão expirou. Entre novamente.' : null);
    // Encerra a sessão local antes de avisar o servidor.
    setSessao(null);
    setAbertura('restaurando');
    remocaoPendente.current = true;
    try {
      await apagarToken();
      remocaoPendente.current = false;
      setErroAbertura(null);
      setAbertura('pronto');
    } catch {
      setErroAbertura('Não foi possível apagar a sessão do aparelho. Tente novamente para concluir a saída.');
      setAbertura('erro');
    }
    if (anterior && motivo === 'voluntaria') {
      await api.sair(anterior.token).catch(() => {});
    }
  }

  async function executarAutenticado<T>(operacao: (token: string) => Promise<T>): Promise<T> {
    const tokenDaChamada = sessaoAtual.current?.token;
    if (!tokenDaChamada) throw new ApiError(401, 'Faça login para continuar.');

    try {
      return await operacao(tokenDaChamada);
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 401 &&
          sessaoAtual.current?.token === tokenDaChamada) {
        await sair('expirada');
      }
      // 403 e erros de conexão não encerram a sessão.
      throw erro;
    }
  }

  return (
    <AuthContext
      value={{
        usuario: sessao?.usuario ?? null,
        token: sessao?.token ?? null,
        aviso,
        carregando,
        abertura,
        erroAbertura,
        restaurarSessao,
        entrar,
        cadastrar,
        sair,
        executarAutenticado,
      }}>
      {children}
    </AuthContext>
  );
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);
  if (contexto === null) {
    throw new Error('useAuth() só pode ser usado dentro de <AuthProvider>.');
  }
  return contexto;
}
