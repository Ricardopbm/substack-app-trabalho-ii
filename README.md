# Substack — Trabalho I

Projeto acadêmico em React Native, Expo e TypeScript, inspirado no Substack.

## Funcionalidades implementadas

O feed apresenta quatro notas locais em uma FlatList. O detalhe mostra a nota selecionada. O formulário tem título, conteúdo e autor com useState e confirmação de publicação simulada. O visual usa tema escuro, destaques em laranja, avatares com iniciais e uma barra inferior simbólica.

## Três telas

- `app/index.tsx`: lista as notas e permite abrir o detalhe e a criação.
- `app/note.tsx`: recebe o parâmetro `id` e procura a nota correspondente.
- `app/create.tsx`: formulário com três campos controlados e publicação simulada.
- `app/_layout.tsx`: configura a navegação Stack e os cabeçalhos; não é uma quarta tela.

## Executar

```sh
npm install
npx expo start
```

Abra o projeto no Expo Go compatível com o SDK 57 ou em um emulador Android configurado.

## Testes

As funcionalidades foram testadas manualmente no celular, com funcionamento confirmado. O roteiro funcional inclui:

1. No início, role a lista e confira as quatro notas.
2. Toque em cada nota e confira se o autor e o conteúdo correspondem ao item selecionado.
3. Volte pela seta do cabeçalho.
4. Abra “Criar nota” e volte novamente.
5. Também abra “Criar nota” a partir do detalhe e confira a volta para a nota.
6. Digite título, conteúdo (inclusive várias linhas) e autor. Confira se o teclado permite rolar até o botão.
7. Toque em “Publicar”: deve aparecer a confirmação e os três campos devem ficar vazios.
8. Volte ao feed: as mesmas quatro notas permanecem, pois a publicação é simulada.

Para verificar os tipos:

```sh
npm run typecheck
```

## Como a navegação funciona

O Expo Router transforma os arquivos de `app/` em rotas. `index.tsx` é a rota inicial, `note.tsx` corresponde a `/note` e `create.tsx` a `/create`.

`router.push({ pathname: '/note', params: { id: item.id } })` abre a nota e envia um identificador. `useLocalSearchParams` recebe esse identificador na tela de destino. `posts.find((item) => item.id === id)` localiza a nota no array local. Um identificador ausente ou inexistente mostra “Nota não encontrada”.

## Dados, tipos e componente

- `type/Post.ts`: a interface Post define os campos e tipos de uma nota.
- `data/posts.ts`: array tipado com quatro notas. As duas primeiras transcrevem os textos dos prints fornecidos (Gustavo Siqueira e João Victor); as duas últimas têm textos e autores fictícios. As atribuições dos textos dos prints foram preservadas como aparecem na referência, sem verificação de autoria das citações.
- `component/PostCard.tsx`: recebe a nota pela prop `post` e a ação opcional `onPress`. No feed é clicável; no detalhe apenas apresenta o conteúdo. As curtidas são números estáticos.

A FlatList recebe o array em `data`, usa o id como chave em `keyExtractor` e desenha cada item com `renderItem`. Para experimentar, acrescente uma nota com id único ao array e observe o novo cartão no feed. Nenhum dado é consultado na internet.

`Stack` mantém o histórico das telas abertas e fornece a ação de voltar. `StyleSheet.create` organiza os estilos.

## Screenshots do aplicativo implementado

### Feed

<img src="screenshots/imagem1.jpeg" alt="Feed com quatro notas e barra inferior" width="320" />

### Detalhe da nota

<img src="screenshots/imagem2.jpeg" alt="Detalhe de uma nota selecionada" width="320" />

### Nova nota

<img src="screenshots/imagem3.jpeg" alt="Formulário com título, conteúdo, autor e botão Publicar" width="320" />

## Barra inferior e avatares

O feed e o detalhe também usam `component/BottomNavigation.tsx`, com os cinco itens visuais da referência. A barra fica fora da lista/rolagem e respeita a área segura inferior do celular. Seus itens são Views, sem ações de toque ou rotas adicionais. Os ícones de `@expo/vector-icons` são empacotados com o aplicativo.

O PostCard exibe um círculo com as iniciais dos dois primeiros nomes do autor (Gustavo Siqueira → GS). `trim` remove espaços das pontas, `split` separa os nomes, `slice` seleciona até dois, `map` extrai as primeiras letras e `join` junta o resultado. `toUpperCase` deixa as letras maiúsculas. Esse valor é calculado a partir de `post.author`, sem useState ou imagens externas. O mesmo cartão é usado no feed e no detalhe.

## Como o formulário funciona

`app/create.tsx` usa três estados independentes: `title`, `content` e `author`. Cada `useState('')` começa com texto vazio e retorna o valor atual e uma função para atualizá-lo.

`component/FormField.tsx` é reutilizado nos três campos. Suas props tipadas incluem `label`, `value`, `onChangeText`, `placeholder` e `multiline`. O componente desenha o rótulo e o TextInput; os valores pertencem à tela.

O caminho de uma digitação é: TextInput chama `onChangeText` → o setter atualiza o estado → React renderiza a tela novamente → `value` recebe o novo texto. O campo de conteúdo usa `multiline` para aceitar várias linhas.

`publishNote` fecha o teclado, mostra um Alert e limpa os três estados. Não há banco, persistência, inserção no feed nem validação de campos obrigatórios nesta etapa. ScrollView permite rolar o formulário e usa `automaticallyAdjustKeyboardInsets` para ajustar o espaço do teclado no iOS.

## Escopo

Todos os dados são mockados localmente em `data/posts.ts`. Não há backend, banco de dados, autenticação ou integração com APIs. As curtidas e a barra inferior são apenas visuais; a publicação não persiste dados. Os recursos usados pela interface são locais e não dependem de downloads de imagens.

Para entregar em ZIP, inclua o código, o arquivo `package-lock.json`, este README e a pasta `screenshots`. Não inclua `node_modules`, `.expo` ou `dist`.
