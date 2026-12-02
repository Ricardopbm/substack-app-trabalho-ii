

export type Papel = 'admin' | 'moderador' | 'usuario';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  criadoEm: string;
}

export interface Sessao {
  token: string;
  usuario: Usuario;
}

export interface Anotacao {
  id: string;
  texto: string;
  criadaEm: string;
}

export interface AnotacaoModeracao extends Anotacao {
  autor: string;
}

export interface UsuarioResumo extends Usuario {
  totalAnotacoes: number;
}
