// Dados em memória: reiniciar o servidor apaga as sessões.

import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';

const usuarios = new Map(); // id     -> { id, nome, email, papel, senhaHash, salt, criadoEm }
const sessoes = new Map(); // token  -> usuarioId
const anotacoes = new Map(); // id     -> { id, usuarioId, texto, criadaEm }

// Armazena hash e salt, sem guardar a senha original.
function gerarHash(senha, salt = randomBytes(16).toString('hex')) {
  const hash = scryptSync(senha, salt, 64).toString('hex');
  return { salt, hash };
}

function senhaConfere(usuario, senha) {
  const { hash } = gerarHash(senha, usuario.salt);

  return timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(usuario.senhaHash, 'hex'));
}

// Remove os dados de senha da resposta.
function publico(usuario) {
  const { senhaHash, salt, ...resto } = usuario;
  return resto;
}

export function buscarUsuarioPorEmail(email) {
  const alvo = email.trim().toLowerCase();
  for (const usuario of usuarios.values()) {
    if (usuario.email === alvo) return usuario;
  }
  return null;
}

export function criarUsuario({ nome, email, senha, papel = 'usuario' }) {
  const { salt, hash } = gerarHash(senha);
  const usuario = {
    id: randomUUID(),
    nome: nome.trim(),
    email: email.trim().toLowerCase(),
    papel,
    senhaHash: hash,
    salt,
    criadoEm: new Date().toISOString(),
  };
  usuarios.set(usuario.id, usuario);
  return publico(usuario);
}

export function autenticar(email, senha) {
  const usuario = buscarUsuarioPorEmail(email);
  if (!usuario || !senhaConfere(usuario, senha)) return null;
  return publico(usuario);
}

export function listarUsuarios() {
  return [...usuarios.values()].map((usuario) => ({
    ...publico(usuario),
    totalAnotacoes: listarAnotacoes(usuario.id).length,
  }));
}

// Associa um token aleatório ao usuário.
export function criarSessao(usuarioId) {
  const token = randomUUID();
  sessoes.set(token, usuarioId);
  return token;
}

export function usuarioDaSessao(token) {
  const usuarioId = sessoes.get(token);
  if (!usuarioId) return null;
  const usuario = usuarios.get(usuarioId);
  return usuario ? publico(usuario) : null;
}

export function encerrarSessao(token) {
  return sessoes.delete(token);
}

export function listarAnotacoes(usuarioId) {
  return [...anotacoes.values()]
    .filter((anotacao) => anotacao.usuarioId === usuarioId)
    .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
}

export function criarAnotacao(usuarioId, texto) {
  const anotacao = {
    id: randomUUID(),
    usuarioId,
    texto: texto.trim(),
    criadaEm: new Date().toISOString(),
  };
  anotacoes.set(anotacao.id, anotacao);
  return anotacao;
}

export function buscarAnotacao(id) {
  return anotacoes.get(id) ?? null;
}

export function listarAnotacoesModeracao() {
  return [...anotacoes.values()]
    .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
    .map((anotacao) => ({
      ...anotacao,
      autor: usuarios.get(anotacao.usuarioId).nome,
    }));
}

// Contas demonstrativas recriadas ao iniciar o servidor.
export const CONTAS_DE_TESTE = [
  { nome: 'Administrador', email: 'admin@ifrs.edu.br', senha: 'admin123', papel: 'admin' },
  { nome: 'Moderadora', email: 'moderador@ifrs.edu.br', senha: 'mod123', papel: 'moderador' },
  { nome: 'Ana', email: 'ana@ifrs.edu.br', senha: '123456', papel: 'usuario' },
];

for (const conta of CONTAS_DE_TESTE) {
  const usuario = criarUsuario(conta);
  if (conta.papel === 'usuario') {
    criarAnotacao(usuario.id, 'Revisar o material da Aula 5 (navegação).');
    criarAnotacao(usuario.id, 'Trazer o carregador para a aula de quinta.');
  }
}
