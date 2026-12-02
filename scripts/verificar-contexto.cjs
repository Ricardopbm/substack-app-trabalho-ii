// Experimento isolado: não altera app.json nem usa contas/armazenamento reais.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const babel = require('@babel/core');
const ts = require('typescript');

if (!process.env.CONTEXT_TEST_MODULES) {
  throw new Error('Defina CONTEXT_TEST_MODULES com a pasta temporária das dependências do experimento. Veja README.');
}
const testRequire = createRequire(path.resolve(process.env.CONTEXT_TEST_MODULES, 'package.json'));
const React = testRequire('react');
const { create, act } = testRequire('react-test-renderer');
global.IS_REACT_ACT_ENVIRONMENT = true;
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/contexts/auth-context.tsx'), 'utf8');

function carregarProvider(compilar) {
  const avisos = [];
  const transformed = compilar ? babel.transformSync(source, {
    filename: 'auth-context.tsx', configFile: false, babelrc: false,
    parserOpts: { plugins: ['typescript', 'jsx'] },
    plugins: [[require.resolve('babel-plugin-react-compiler'), {
      target: '19',
      logger: { logEvent(_arquivo, evento) {
        if (evento.kind === 'CompileError') avisos.push(evento.detail?.options?.reason ?? 'CompileError');
      } },
    }]],
  }).code : source;
  const output = ts.transpileModule(transformed, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const mod = { exports: {} };
  const usuario = { id: 'teste', nome: 'Teste', email: 'teste@example.test', papel: 'usuario' };
  class ApiError extends Error {}
  const api = {
    login: async () => ({ token: 'token-de-teste', usuario }),
    cadastrar: async () => ({ token: 'token-de-teste', usuario }),
    sair: async () => {},
  };
  const armazenamento = { lerToken: async () => null, salvarToken: async () => {}, apagarToken: async () => {} };
  vm.runInNewContext(output, {
    exports: mod.exports, module: mod,
    require: (name) => name === '@/services/api' ? { api, ApiError }
      : name === '@/services/armazenamento' ? armazenamento : testRequire(name),
  });
  return { ...mod.exports, avisos, codigoMemoizado: transformed.includes('react/compiler-runtime') };
}

async function medir(compilar) {
  const { AuthProvider, useAuth, codigoMemoizado, avisos } = carregarProvider(compilar);
  let leituras = 0;
  let contexto;
  let atualizarPai;
  const Leitor = React.memo(function Leitor() {
    contexto = useAuth();
    leituras++;
    return null;
  });
  // Filho estável e memoizado isolam as atualizações vindas do contexto.
  const filho = React.createElement(Leitor);
  function Pai() {
    const [, setContador] = React.useState(0);
    atualizarPai = () => setContador((valor) => valor + 1);
    return React.createElement(AuthProvider, null, filho);
  }
  let renderer;
  await act(async () => { renderer = create(React.createElement(Pai)); });
  assert.equal(contexto.abertura, 'pronto');
  const antes = leituras;
  const referencias = contexto;
  for (let i = 0; i < 3; i++) await act(async () => atualizarPai());
  const depois = leituras;
  const resultado = {
    compiler: compilar, codigoMemoizado, avisos, atualizacoesDoPai: 3,
    rendersExtrasDoLeitor: depois - antes,
    mesmoValue: contexto === referencias,
    mesmaEntrar: contexto.entrar === referencias.entrar,
    mesmaCadastrar: contexto.cadastrar === referencias.cadastrar,
    mesmaSair: contexto.sair === referencias.sair,
  };
  await act(async () => { await contexto.entrar('teste', 'senha'); });
  assert.equal(contexto.usuario.id, 'teste');
  resultado.rendersDuranteLogin = leituras - depois;
  assert.ok(resultado.rendersDuranteLogin > 0, 'Mudanças reais precisam chegar ao consumidor.');
  await act(async () => renderer.unmount());
  return resultado;
}

(async () => {
  const resultados = [await medir(false), await medir(true)];
  console.log(JSON.stringify({
    react: React.version,
    compiler: require('babel-plugin-react-compiler/package.json').version,
    resultados,
  }, null, 2));
})().catch((erro) => { console.error(erro); process.exitCode = 1; });
