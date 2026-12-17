/* Objeto Memória • Modelo inicial
   Pontos de partida pensados para o objetivo do caderno: materializar a vida que você quer,
   com 2027 sem Instagram, X e TikTok, inglês para formar frases, escrita diária e atenção cuidada.
   Tudo é editável e pode ser apagado. O recomeço (Estúdio) pode acrescentar este modelo de novo. */
const MODELO_INICIAL = {
  habits: [
    { id: 'hab-ingles', label: 'Inglês', color: '#6B8258' },
    { id: 'hab-sem-redes', label: 'Dia sem redes', color: '#7C78A6' },
    { id: 'hab-leitura', label: 'Leitura', color: '#C59348' },
    { id: 'hab-exercicio', label: 'Movimento', color: '#B85D43' },
    { id: 'hab-descanso', label: 'Dormir cedo', color: '#56748E' }
  ],
  affirmations: [
    { id: 'aff-modelo-1', text: 'Sou alguém que vive com intenção, mesmo com os atravessamentos de existir no mundo.', habits: [], created: '' },
    { id: 'aff-modelo-2', text: 'Sou alguém que escolhe onde coloca a atenção.', habits: ['hab-sem-redes'], created: '' },
    { id: 'aff-modelo-3', text: 'Sou alguém que forma frases em inglês todos os dias.', habits: ['hab-ingles'], created: '' },
    { id: 'aff-modelo-4', text: 'Sou uma boa ancestral.', habits: ['escrita'], created: '' }
  ],
  dreams: [
    { id: 'dream-modelo-1', title: 'Um ano inteiro sem Instagram, X e TikTok', why: 'Viver bem e feliz, com a atenção no que eu escolho.',
      area: 'Corpo', horizon: 'ano', status: 'sonhando', step: 'Tirar os três apps da tela inicial', color: '#7C78A6', created: '' },
    { id: 'dream-modelo-2', title: 'Falar inglês sem travar', why: 'Eu já entendo muito. Quero conseguir montar as frases e dizer o que penso.',
      area: 'Estudo', horizon: 'ano', status: 'sonhando', step: 'Fazer a sessão de inglês de hoje', color: '#6B8258', created: '' }
  ],
  goals: [
    { id: 'goal-sem-redes', area: 'Identidade', title: 'Ficar sem Instagram, X e TikTok em 2027', progress: 0, planned: 0, reviewed: 0, statusTag: 'Não iniciado', reviewNote: '' },
    { id: 'goal-ingles', area: 'Inglês', title: 'Fazer a sessão de inglês 5 dias por semana', progress: 0, planned: 0, reviewed: 0, statusTag: 'Não iniciado', reviewNote: '' },
    { id: 'goal-escrita', area: 'Pesquisa de si', title: 'Escrever a escrita do dia na maioria dos dias', progress: 0, planned: 0, reviewed: 0, statusTag: 'Não iniciado', reviewNote: '' }
  ],
  weeklyChecks: [
    { id: 'wchk-ingles', text: 'Fazer as 5 sessões de inglês da semana', done: false },
    { id: 'wchk-prazos', text: 'Olhar os prazos e compromissos da próxima semana', done: false },
    { id: 'wchk-releitura', text: 'Reler as escritas da semana (Pesquisa de si)', done: false }
  ]
};
