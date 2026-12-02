# Reprodução da evidência do requisito 4.6

O script usa o código real de `src/contexts/auth-context.tsx`. A API e o armazenamento são simulados, e nenhum token real é usado. Não modifica `app.json` nem altera as dependências do app.

Na raiz do projeto, depois de `npm ci`, execute no PowerShell:

```powershell
$env:CONTEXT_TEST_MODULES = Join-Path $env:TEMP 'substack-context-tests-58'
npm install --prefix "$env:CONTEXT_TEST_MODULES" --no-audit --no-fund react@19.3.0 react-test-renderer@19.3.0
node scripts/verificar-contexto.cjs
```

O `react-test-renderer` é uma ferramenta legada e emite aviso de depreciação. Aqui foi usado apenas no experimento isolado, não no aplicativo. O resultado não mede FPS, latência ou aparência no celular.

## Procedimento

1. Compilar o mesmo arquivo com e sem o plugin React Compiler instalado no projeto (alvo React 19).
2. Montar o provider e um leitor que chama `useAuth()`.
3. Esperar a restauração inicial sem token terminar; excluir essas renderizações da contagem comparativa.
4. Disparar três atualizações independentes no pai, sem alterar sessão ou outras informações do contexto.
5. Contar renders extras no leitor e comparar a identidade do `value`, `entrar`, `cadastrar` e `sair`.
6. Fazer um login simulado e conferir que o usuário atualizado chega ao leitor.

O filho tem elemento estável e `React.memo`, para que a contagem isole mudanças propagadas pelo contexto, e não apenas a renderização normal herdada do pai. O teste não usa StrictMode. O plugin é executado diretamente pelo Babel; não é uma medição da interface nativa via Metro.

## Resultado registrado em 23/11/2026

React 19.3.0; React Compiler 1.0.0. Os dois cenários produziram três renders extras após as três atualizações do pai. Os quatro valores comparados trocaram de referência. O login também atualizou o consumidor nos dois cenários.

Com o plugin habilitado, seu diagnóstico foi:

```text
(BuildHIR::lowerStatement) Handle TryStatement without a catch clause
```

Isso corresponde ao `try/finally` de `autenticar`: a versão instalada pulou a otimização desse provider. Não é uma falha da autenticação nem justificativa para inserir um `catch` que esconda erros. A análise não presume que outras versões do compilador terão o mesmo comportamento.

A saída completa está em [evidencia-contexto.json](evidencia-contexto.json). Mudanças futuras no provider ou nas versões exigem repetir o experimento antes de reutilizar os números.
