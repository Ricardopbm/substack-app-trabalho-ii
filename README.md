# Substack — Trabalho II

**Aluno:** Ricardo Paz Bicca Minuto
**Vídeo:** [Assistir à apresentação](https://youtu.be/1rm3bm9nLyM)

App inspirado no Substack, com autenticação, anotações e permissões. Usa React Native, Expo e TypeScript, com a base da [Aula 6](https://github.com/vfmachado/tads-apps-2026-2/tree/main/Aula06) e persistência estudada na Aula 7. A licença está em `LICENSE-Aula06`.

O feed e o formulário local são demonstrativos. Curtidas e comentários usam estado local: não são salvos no servidor nem sincronizados entre telas; comentários são descartados ao sair do detalhe. As funções conectadas ao servidor ficam em **Minhas anotações**, **Perfil**, **Moderação** e **Administração**; a barra inferior é simbólica.

## Executar

Use Node.js 24 LTS. Na pasta do projeto, abra dois terminais.

Servidor:

```powershell
cd server
npm ci
npm start
```

App, na raiz:

```powershell
npm ci
npx expo start
```

No celular, use Expo Go compatível com o SDK 58 e a mesma rede do computador. Se a conexão automática à API falhar, informe o endereço exibido pelo servidor:

```powershell
$env:EXPO_PUBLIC_API_URL = 'http://IP_DO_COMPUTADOR:3000'
npx expo start
```

| Conta | E-mail | Senha |
| --- | --- | --- |
| Ana (usuario) | ana@ifrs.edu.br | 123456 |
| Moderadora (moderador) | moderador@ifrs.edu.br | mod123 |
| Administrador (admin) | admin@ifrs.edu.br | admin123 |

O servidor guarda dados em memória, sem banco de dados. Reiniciá-lo invalida os tokens e remove os cadastros e anotações adicionados; as contas e anotações demonstrativas são recriadas.

## Requisitos implementados

### 4.1 — Sessão expirada

Em `src/contexts/auth-context.tsx`, `executarAutenticado` centraliza as chamadas autenticadas: um `ApiError` com status **401** da sessão atual chama `sair('expirada')`, limpa a sessão e apresenta o aviso no login (`src/app/(auth)/login.tsx`). O `Stack.Protected` em `src/app/_layout.tsx` reage ao estado e libera o login, sem navegação manual. **403** chega à tela como erro de permissão e não desloga. Todas as requisições passam por `src/services/api.ts`.

### 4.2 — Espera durante login e cadastro

O contexto expõe `carregando` durante `entrar` e `cadastrar`, encerrando a espera no `finally`. O layout raiz mostra `src/components/tela-de-espera.tsx`, um modal de tela inteira. **O formulário permanece montado por baixo**, preservando campos e estado local; se a chamada falhar, o formulário registra o erro e ele aparece quando a espera termina. Login e cadastro ficam em `src/app/(auth)/`.

### 4.3 — Detalhe da anotação

A lista `src/app/(app)/anotacoes/index.tsx` abre `[id].tsx` passando somente o ID. A tela consulta `api.buscarAnotacao` e apresenta carregamento, erro ou sucesso; `src/components/anotacao-detalhe.tsx` mostra texto e data formatada. Em `server/index.js` e `server/banco.js`, `GET /anotacoes/:id` exige token e retorna **404 tanto para ID inexistente quanto para anotação alheia**. A rota fica em **(app)** para herdar a proteção de sessão do layout raiz. Fora desse grupo, sem outro guard, a tela poderia abrir sem login; o servidor ainda recusaria a consulta.

### 4.4 — Moderador

A conta moderadora pode consultar todas as anotações com seus autores, assim como o admin. Ana não pode. O app protege a tela e oculta o link conforme o papel; o servidor verifica a permissão com `somentePapeis`, independentemente da interface. Administração continua exclusiva do admin. Arquivos alterados ou criados para esse requisito:

| Arquivo | Alteração |
| --- | --- |
| `server/banco.js` | Conta moderadora e consulta de anotações com autores. |
| `server/index.js` | Middleware reutilizável, rota de moderação e informações em `GET /`. |
| `src/models/usuario.ts` | Papel `moderador` e tipo da anotação com autor. |
| `src/services/api.ts` | Consulta autenticada `listarModeracao`. |
| `src/app/(app)/_layout.tsx` | Guard de moderador/admin. |
| `src/app/(app)/index.tsx` | Link visível para os papéis permitidos. |
| `src/app/(auth)/login.tsx` | Atalho para a conta moderadora. |
| `src/app/(app)/moderacao.tsx` | Lista remota com carregamento e erro. |
| `src/components/anotacao-moderacao-item.tsx` | Cartão com autor, texto e data. |
| `README.md` | Conta de teste, rota e explicação. |

### 4.5 — Persistência da sessão

`src/services/armazenamento.ts` salva o token com AsyncStorage após login/cadastro e o remove ao sair, inclusive por 401. Na abertura, o contexto lê o token e valida com `GET /auth/me`: válido restaura a sessão; ausente libera login; 401 descarta o token e mostra login com aviso. `src/app/abertura.tsx` mostra espera enquanto o layout raiz mantém os grupos de login e app indisponíveis, evitando que o login pisque. **Servidor fora do ar (status 0):** o token é preservado, as telas privadas continuam bloqueadas e aparece a opção de tentar novamente.

### 4.6 — Funções e renderizações

Cada renderização do `AuthProvider` pode criar novas funções e um novo objeto `value`. Quando a identidade do `value` muda, os consumidores do contexto são atualizados, mesmo que o campo usado por algum deles não tenha mudado. Em uma árvore grande, isso pode causar trabalho desnecessário.

O app é pequeno, mas seu desempenho no celular ainda não foi medido. `app.json` habilita `reactCompiler`, mas isso não garante otimização de todos os componentes. No experimento, o compilador instalado pulou o provider por uma limitação ao processar o `try/finally` sem `catch` de `autenticar`.

**Evidência:** três atualizações do pai, sem mudar a sessão, causaram três renders extras no leitor do contexto, tanto com quanto sem o compilador. As referências do `value` e das funções mudaram nos dois casos. O teste usa o provider real com API e armazenamento simulados; não mede desempenho nativo. A [saída registrada](docs/evidencia-contexto.json) e o [procedimento de reprodução](docs/experimento-contexto.md) estão disponíveis como apoio.

Sem o Compiler, seria possível usar `useCallback` nas funções e `useMemo` no `value`, com as dependências corretas, incluindo as funções auxiliares utilizadas. Isso evita mudanças de referência desnecessárias, mas não impede atualizações legítimas quando a sessão ou o carregamento mudam. Não foi acrescentada memoização manual sem necessidade de desempenho demonstrada.

## Rotas do servidor

| Método | Rota | Acesso / resultado |
| --- | --- | --- |
| GET | `/` | Público: contas de teste e rotas. |
| POST | `/auth/cadastro` | Público: cria usuário e sessão. |
| POST | `/auth/login` | Público: valida credenciais e cria sessão. |
| GET | `/auth/me` | Token válido: próprio usuário. |
| POST | `/auth/logout` | Token válido: encerra sessão. |
| GET | `/anotacoes` | Token válido: próprias anotações. |
| POST | `/anotacoes` | Token válido: cria anotação. |
| GET | `/anotacoes/:id` | Autor: detalhe; inexistente ou alheia: 404. |
| GET | `/moderacao/anotacoes` | Moderador/admin: todas as anotações com autor. |
| GET | `/usuarios` | Admin: usuários cadastrados. |

Nas rotas protegidas, token ausente ou inválido resulta em **401**; sessão válida sem o papel necessário resulta em **403**.

## Capturas de tela

### Tela de espera

<img src="screenshots/espera.jpg" alt="Tela de espera durante a verificação dos dados de login" width="300" />

### Detalhe de uma anotação

<img src="screenshots/detalhe-anotacao.png" alt="Detalhe da anotação com texto e data" width="300" />

### Moderação

<img src="screenshots/moderacao.png" alt="Moderação com anotações e seus autores" width="300" />

### Sessão expirada

<img src="screenshots/sessao-expirada.jpg" alt="Login com aviso de sessão expirada" width="300" />

## Uso de inteligência artificial

Utilizei o ChatGPT/Codex como apoio nas tarefas que solicitei ao longo do desenvolvimento, conforme minhas dúvidas, escolhas e orientações de escopo, coesão e clareza das explicações, revisão dos passo a passos acima. As propostas foram discutidas e ajustadas ao objetivo do trabalho. Esse uso não garante a ausência de erros nem substitui minha responsabilidade por compreender, revisar e explicar o trabalho entregue.
