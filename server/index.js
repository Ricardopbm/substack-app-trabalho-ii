// API baseada na Aula 6, com dados em memória.

import cors from 'cors';
import express from 'express';
import os from 'node:os';

import * as banco from './banco.js';

const PORTA = Number(process.env.PORT ?? 3000);
// Atraso em milissegundos para demonstrar o carregamento.
const ATRASO_MS = Number(process.env.ATRASO ?? 400);

const app = express();

app.use(cors());

app.use((req, res, next) => {
  res.on('finish', () => {
    console.log(`${req.method} ${req.path} -> ${res.statusCode}`);
  });
  setTimeout(next, ATRASO_MS);
});

app.use(express.json());

// Exige uma sessão válida; caso contrário, retorna 401.
function autenticado(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  const usuario = tipo === 'Bearer' && token ? banco.usuarioDaSessao(token) : null;

  if (!usuario) {
    return res.status(401).json({ mensagem: 'Faça login para continuar.' });
  }

  req.usuario = usuario;
  req.token = token;
  next();
}

// Restringe o acesso por papel; sem permissão, retorna 403.
function somentePapeis(...papeis) {
  return (req, res, next) => {
    if (!papeis.includes(req.usuario.papel)) {
      return res.status(403).json({ mensagem: 'Você não tem permissão para acessar isto.' });
    }
    next();
  };
}

app.get('/', (req, res) => {
  res.json({
    mensagem: 'Servidor da Aula 6 no ar.',
    contasDeTeste: banco.CONTAS_DE_TESTE,
    rotas: [
      'POST /auth/cadastro',
      'POST /auth/login',
      'GET  /auth/me',
      'POST /auth/logout',
      'GET  /anotacoes',
      'GET  /anotacoes/:id',
      'POST /anotacoes',
      'GET  /usuarios (admin)',
      'GET  /moderacao/anotacoes (moderador, admin)',
    ],
  });
});

app.post('/auth/cadastro', (req, res) => {
  const { nome, email, senha } = req.body ?? {};

  if (!nome?.trim() || !email?.trim() || !senha) {
    return res.status(400).json({ mensagem: 'Informe nome, e-mail e senha.' });
  }
  if (!email.includes('@')) {
    return res.status(400).json({ mensagem: 'E-mail inválido.' });
  }
  if (senha.length < 6) {
    return res.status(400).json({ mensagem: 'A senha precisa ter pelo menos 6 caracteres.' });
  }
  if (banco.buscarUsuarioPorEmail(email)) {

    return res.status(409).json({ mensagem: 'Já existe uma conta com esse e-mail.' });
  }

  const usuario = banco.criarUsuario({ nome, email, senha });

  const token = banco.criarSessao(usuario.id);
  res.status(201).json({ token, usuario });
});

app.post('/auth/login', (req, res) => {
  const { email, senha } = req.body ?? {};

  if (!email?.trim() || !senha) {
    return res.status(400).json({ mensagem: 'Informe e-mail e senha.' });
  }

  const usuario = banco.autenticar(email, senha);
  if (!usuario) {
    // Não revela se o e-mail está cadastrado.
    return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
  }

  const token = banco.criarSessao(usuario.id);
  res.json({ token, usuario });
});

app.get('/auth/me', autenticado, (req, res) => {
  res.json(req.usuario);
});

app.post('/auth/logout', autenticado, (req, res) => {
  banco.encerrarSessao(req.token);
  res.status(204).end();
});

// Filtra pelo usuário do token, não por um ID enviado pelo cliente.
app.get('/anotacoes', autenticado, (req, res) => {
  res.json(banco.listarAnotacoes(req.usuario.id));
});

app.get('/anotacoes/:id', autenticado, (req, res) => {
  const anotacao = banco.buscarAnotacao(req.params.id);
  // Retorna o mesmo 404 para anotação inexistente ou alheia.
  if (!anotacao || anotacao.usuarioId !== req.usuario.id) {
    return res.status(404).json({ mensagem: 'Anotação não encontrada.' });
  }
  res.json(anotacao);
});

app.post('/anotacoes', autenticado, (req, res) => {
  const { texto } = req.body ?? {};
  if (!texto?.trim()) {
    return res.status(400).json({ mensagem: 'A anotação não pode ficar vazia.' });
  }
  res.status(201).json(banco.criarAnotacao(req.usuario.id, texto));
});

app.get('/moderacao/anotacoes', autenticado, somentePapeis('moderador', 'admin'), (req, res) => {
  res.json(banco.listarAnotacoesModeracao());
});

app.get('/usuarios', autenticado, somentePapeis('admin'), (req, res) => {
  res.json(banco.listarUsuarios());
});

app.use((req, res) => {
  res.status(404).json({ mensagem: `Rota não encontrada: ${req.method} ${req.path}` });
});

// Responde erros em JSON para o app.
app.use((erro, req, res, next) => {
  const status = erro.status ?? 500;
  if (status === 500) console.error(erro);
  res.status(status).json({
    mensagem: status === 400 ? 'Corpo da requisição inválido.' : 'Erro interno no servidor.',
  });
});

// Aceita conexões de outros dispositivos da rede.
app.listen(PORTA, '0.0.0.0', () => {
  console.log(`Servidor da Aula 6 ouvindo na porta ${PORTA}`);
  console.log(`  local:  http://localhost:${PORTA}`);
  for (const interfaces of Object.values(os.networkInterfaces())) {
    for (const rede of interfaces ?? []) {
      if (rede.family === 'IPv4' && !rede.internal) {
        console.log(`  rede:   http://${rede.address}:${PORTA}`);
      }
    }
  }
  console.log('\nContas de teste:');
  for (const conta of banco.CONTAS_DE_TESTE) {
    console.log(`  ${conta.email} / ${conta.senha}  (${conta.papel})`);
  }
  console.log('');
});
