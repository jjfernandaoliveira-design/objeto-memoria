/* Objeto Memória • Configuração
   Chaves de armazenamento, paletas, humores, ícones, setores e utilidades de data usadas em todo o app. */

const STORAGE_KEY = 'objeto_memoria_v7_ufabc_2027';


const EDITORIAL_PALETTES = {
  terracotta_oliva: {
    name: 'Terracota & Oliva Artesanal',
    description: 'Papel quente, argila terracota e verde oliva orgânico.',
    cream: '#FAF7F0',
    paper: '#FFFFFF',
    sand: '#E6DEC8',
    ink: '#231F1D',
    muted: '#6E655F',
    primary: '#B85D43'
  },
  linho_salvia: {
    name: 'Papel Linho & Sálvia',
    description: 'Fundo linho suave com contraste mineral e acento sálvia.',
    cream: '#F4F6F1',
    paper: '#FFFFFF',
    sand: '#DCE2D5',
    ink: '#1F2622',
    muted: '#5E6B63',
    primary: '#587A64'
  },
  argila_ocre: {
    name: 'Argila Quente & Ocre',
    description: 'Atmosfera de caderno de atelier com dourado ocre.',
    cream: '#FBF5EA',
    paper: '#FFFDF9',
    sand: '#E8D9BE',
    ink: '#2A2118',
    muted: '#756656',
    primary: '#B97A2E'
  },
  noite_areia: {
    name: 'Noite Calma & Areia',
    description: 'Modo escuro acolhedor de baixo brilho para leitura noturna.',
    cream: '#1B1917',
    paper: '#252220',
    sand: '#3A3531',
    ink: '#F3EDE2',
    muted: '#A89F94',
    primary: '#D47A5E'
  }
};

const MOOD_PRESETS = {
  energia: {
    label: 'Com energia / Fluindo',
    minutes: 45,
    color: '#6B8258',
    icon: '✸',
    desc: 'Aproveite o embalo com leveza e feche o bloco sem pressa.',
    split: 'Sessão de inglês + 25m de Graduação'
  },
  equilibrada: {
    label: 'Equilibrada / Constante',
    minutes: 30,
    color: '#56748E',
    icon: '◐',
    desc: 'Ritmo sustentável para manter a constância e registrar uma síntese.',
    split: 'Sessão de inglês + 10m de Graduação'
  },
  cansada: {
    label: 'Cansada / Dispersa',
    minutes: 15,
    color: '#C59348',
    icon: '☁',
    desc: 'Reduzimos a meta sem culpa: o essencial hoje é apenas manter o fio vivo.',
    split: '10m de Inglês + 5m de revisão rápida'
  },
  dificil: {
    label: 'Dia difícil / Sobrecarga',
    minutes: 5,
    color: '#8A5A7A',
    icon: '☾',
    desc: 'Modo acolhimento: 5 minutos já contam como presença completa hoje.',
    split: '5m de leitura ou 1 check rápido'
  }
};

// Perguntas da escrita do dia (editáveis em Pesquisa de si)
const SELF_QUESTIONS_DEFAULT = [
  'Que crença moveu o que eu fiz hoje?',
  'Como eu me olhei hoje?',
  'Algo que pensei hoje foi julgamento, suposição ou preconceito? Sobre quem?',
  'Onde fui coerente comigo hoje? E onde não fui?',
  'O que eu quis realizar hoje, e que ação me levou até lá?',
  'Que parte de quem eu quero ser apareceu hoje?',
  'A que eu estou apegada demais neste momento?',
  'O que eu faria amanhã se já fosse quem eu quero ser?',
  'Que modelo do que é "certo" eu segui hoje sem perceber?',
  'O que deste dia eu gostaria que ficasse para quem vem depois?'
];

const ICON_CATALOG = [
  { id: 'compass', label: 'Bússola (Trajetória)' },
  { id: 'book', label: 'Livro (Graduação)' },
  { id: 'globe', label: 'Idioma (Inglês)' },
  { id: 'archive', label: 'Arquivo (Arcabouço)' },
  { id: 'spark', label: 'Estrela (Evolução)' },
  { id: 'feather', label: 'Pena (Escrita)' },
  { id: 'moon', label: 'Lua (Sonhos)' },
  { id: 'layers', label: 'Camadas (Projeto)' }
];

const CONSUMPTION_SECTORS = [
  { id: 'Livros', label: 'Livros & Ensaios', color: '#C59348' },
  { id: 'Cinema & Séries', label: 'Cinema & Séries', color: '#8A5A7A' },
  { id: 'Artigos & Web', label: 'Artigos & Web', color: '#56748E' },
  { id: 'Podcasts & Aulas', label: 'Podcasts & Aulas', color: '#6B8258' }
];

function getTodaySlashDate() {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${d}/${m}/${y}`;
}

function getEditorialShortDate() {
  const now = new Date();
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  return `${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

function getEditorialLongDate() {
  const now = new Date();
  const weekdays = ['DOMINGO', 'SEGUNDA-FEIRA', 'TERÇA-FEIRA', 'QUARTA-FEIRA', 'QUINTA-FEIRA', 'SEXTA-FEIRA', 'SÁBADO'];
  const months = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
  return `${weekdays[now.getDay()]}, ${now.getDate()} DE ${months[now.getMonth()]} DE ${now.getFullYear()}`;
}
