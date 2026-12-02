import { Post } from '@/models/Post';

export const posts: Post[] = [
  {
    id: '1',
    author: 'Gustavo Siqueira',
    createdAt: '4d',
    title: 'A democracia elege os piores.',
    content: 'Aristóteles já dizia que uma democracia corrompida poderia se transformar em demagogia.\n\nUma população mal instruída é mais fácil de manipular.\n\nPor isso, quem vence as eleições não é quem tem as melhores ideias, mas quem tem a melhor lábia.\n\nSe cada pessoa tem um voto e o governo não entrega boa educação, basta persuadir a maioria.',
    likes: 261,
  },
  {
    id: '2',
    author: 'João Victor',
    createdAt: '6d',
    title: '"Quando um homem não consegue encontrar um sentido profundo de significado, ele se distrai com prazer."',
    content: '– Viktor Frankl',
    likes: 350,
  },
  {
    id: '3',
    author: 'Clara Mendes',
    createdAt: '2h',
    title: 'Ler sem pressa também é um hábito.',
    content: 'Hoje li dez páginas e parei em uma frase. Voltei, li de novo e anotei o que ela me fez pensar.\n\nÀs vezes, a melhor parte de um livro acontece quando a gente fecha a capa e continua conversando com ele.\n\nQuero tentar isso mais vezes: menos preocupação com a quantidade, mais atenção ao que fica.',
    likes: 18,
  },
  {
    id: '4',
    author: 'Pedro Lima',
    createdAt: '5h',
    title: 'Meu primeiro aplicativo começou com um botão.',
    content: 'A primeira versão só tinha um botão que abria outra tela. Parecia pouco, mas foi ali que comecei a entender como as peças se conectam.\n\nDepois veio uma lista. Agora, um campo que lembra o que eu digitei.\n\nEstou aprendendo a construir uma coisa por vez e a explicar cada passo antes de seguir para o próximo.',
    likes: 27,
  },
];
