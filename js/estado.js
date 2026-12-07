/* Objeto Memória • Estado do caderno
   Modelo inicial do caderno, complemento de campos faltantes e virada do dia. */

const ACADEMIC_YEAR = OM.parseBr(ACADEMIC_CALENDAR_DEFAULT.Q1.start).getFullYear();
// Valida um campo de data digitado. '' = vazio (ok se opcional), null = inválida (já avisou o usuário).
function cleanDateField(raw, required = false) {
  const n = OM.normalizeBr(raw, ACADEMIC_YEAR);
  if (n === '') { if (required) { showToast('Informe a data (DD/MM/AAAA)'); return null; } return ''; }
  if (n === null) { showToast('Data inválida. Use DD/MM/AAAA, por exemplo 05/03/' + ACADEMIC_YEAR); return null; }
  return n;
}

function getDefaultState() {
  return {
    identity: {
      eyebrow: 'CADERNO VIVO • ARTEFATO BIOGRÁFICO',
      title: 'Objeto Memória',
      subtitle: 'trajetória de vida',
      centerLabel: 'JORNADA',
      centerSub: 'núcleo vivo'
    },
    theme: {
      paletteKey: 'terracotta_oliva',
      cream: '#FAF7F0',
      paper: '#FFFFFF',
      sand: '#E6DEC8',
      ink: '#231F1D',
      muted: '#6E655F',
      primary: '#B85D43'
    },
    mapLayout: {
      centerX: 230,
      centerY: 310,
      centerRadius: 84,
      nodeRadius: 34,
      spreadHeight: 460,
      capsuleWidth: 360,
      fontScale: 1.0,
      showCapsules: true,
      filledNodeCircles: false
    },
    branches: [
      {
        id: 'trajetoria',
        label: 'Trajetória',
        subtitle: 'marcos, leituras livres & repertório',
        color: '#C59348',
        icon: 'compass',
        visible: true,
        custom: false,
        x: 490,
        y: 80
      },
      {
        id: 'graduacao',
        label: 'Graduação',
        subtitle: 'Q1 2027 SBC • 4 disciplinas & calendário',
        color: '#56748E',
        icon: 'book',
        visible: true,
        custom: false,
        x: 513,
        y: 195
      },
      {
        id: 'ingles',
        label: 'Inglês',
        subtitle: 'imersão diária, escuta & fala',
        color: '#6B8258',
        icon: 'globe',
        visible: true,
        custom: false,
        x: 535,
        y: 310
      },
      {
        id: 'arcabouco',
        label: 'Arcabouço',
        subtitle: 'fichamentos, conceitos & conexões',
        color: '#8A5A7A',
        icon: 'archive',
        visible: true,
        custom: false,
        x: 513,
        y: 425
      },
      {
        id: 'evolucao',
        label: 'Evolução',
        subtitle: 'constância, ciclos & síntese viva',
        color: '#B85D43',
        icon: 'spark',
        visible: true,
        custom: false,
        x: 490,
        y: 540
      }
    ],
    customBranchesData: {},
    academicCalendar: ACADEMIC_CALENDAR_DEFAULT,
    schemaVersion: OM.SCHEMA_VERSION,
    tombstones: {},
    dailyLog: {
      date: getTodaySlashDate(),
      lastAutoCheckinDate: '',
      mood: 'equilibrada',
      targetMinutes: 30,
      completedMinutes: 15,
      classesToday: ['course-bir0004', 'course-bcl0306'],
      reflection: '',
      minimumDayMode: false,
      topPriorities: [
        { id: 'prio-1', text: 'Organizar fichamentos base do Q1 (Bases Epistemológicas & Estado)', done: false },
        { id: 'prio-2', text: 'Manter 15m diários de Inglês', done: false },
        { id: 'prio-3', text: '', done: false }
      ],
      dailyReminder: {
        enabled: false,
        time: '20:00',
        lastTriggeredDate: ''
      },
      shutdown: {
        accomplishedToday: '',
        tomorrowPriority1: ''
      }
    },
    plannerHistory: [
      {
        date: '01/12/2026',
        mood: 'equilibrada',
        completedMinutes: 30,
        prioritiesDone: 2,
        accomplished: 'Mapeamento da grade Q1 2027 (SBC Noturno) + 15m de Inglês'
      }
    ],
    plannerGoals: [
      {
        id: 'goal-1',
        area: 'Graduação',
        title: 'Cumprir 100% das leituras e fichamentos do Q1 2027 (01/02 a 07/05/2027)',
        progress: 0,
        planned: 0,
        reviewed: 0,
        statusTag: 'Não iniciado',
        reviewNote: 'Início das aulas em 01/02/2027 • 4 disciplinas (14 créditos presenciais) prontas'
      },
      {
        id: 'goal-2',
        area: 'Inglês',
        title: 'Manter constância de 15m diários por 30 dias',
        progress: 40,
        planned: 40,
        reviewed: 40,
        reviewNote: 'Ritmo sustentável mantido'
      },
      {
        id: 'goal-3',
        area: 'Trajetória',
        title: 'Consolidar sistema vivo de estudos e rotina noturna em SBC',
        progress: 65,
        planned: 70,
        reviewed: 65,
        reviewNote: 'Grade semanal e calendário 2027 integrados'
      }
    ],
    inboxItems: [
      {
        id: 'inb-1',
        text: 'Separar fichário e leituras iniciais para 01/02/2027 (início do Q1 em SBC)',
        tag: 'Leitura',
        color: '#CFE0EC',
        targetDomain: 'graduacao',
        createdAt: getTodaySlashDate()
      }
    ],
    routedPostits: {
      jornada: [],
      graduacao: [],
      ingles: [],
      trajetoria: [],
      arcabouco: [],
      evolucao: []
    },
    inboxLegendPresets: [
      { id: 'leg-1', label: 'Ideia', color: '#F6E7B4', targetDomain: 'arcabouco' },
      { id: 'leg-2', label: 'Lembrete', color: '#F4D5C6', targetDomain: 'jornada' },
      { id: 'leg-3', label: 'Leitura', color: '#CFE0EC', targetDomain: 'graduacao' },
      { id: 'leg-4', label: 'Tarefa', color: '#D6E4CD', targetDomain: 'jornada' },
      { id: 'leg-5', label: 'Insight', color: '#E6D4E3', targetDomain: 'trajetoria' }
    ],
    weeklyPlan: {
      weekLabel: 'Grade Q1 2027 • SBC Noturno',
      days: {
        seg: {
          focus: '19h Bases Epistemológicas • 21h Biodiversidade',
          tasks: 'BIR0004-15 (19h–21h semanal) + BCL0306-15 (21h–23h semanal) • SBC'
        },
        ter: {
          focus: '19h Estado e Poder • 21h Sist. Internacional',
          tasks: 'BHO0101-15 (19h–21h semanal) + BHO1335-15 (21h–23h semanal) • SBC'
        },
        qua: {
          focus: 'Quinzenal: 19h Biodiv. (II) / 21h Bases (I)',
          tasks: 'Alterna entre BCL0306-15 (Quinzenal II) e BIR0004-15 (Quinzenal I) + 15m Inglês'
        },
        qui: {
          focus: '19h Sist. Internacional • 21h Estado e Poder',
          tasks: 'BHO1335-15 (19h–21h semanal) + BHO0101-15 (21h–23h semanal) • SBC'
        },
        sex: {
          focus: 'Janela Livre • Leituras & Fichamentos Q1',
          tasks: 'Bloco focado para TPI (16h estudo individual) + 15m Inglês'
        },
        sab: {
          focus: 'Revisão Semanal (15m) + Leituras',
          tasks: 'Consolidar fichamentos no Arcabouço e calibrar semana'
        },
        dom: {
          focus: 'Descanso & Leitura Livre',
          tasks: 'Preparar mochila/materiais para segunda-feira em SBC'
        }
      },
      generalChecks: [
        { id: 'wchk-1', text: 'Manter constância de 15m no Inglês (6 dias)', done: false },
        { id: 'wchk-2', text: 'Cumprir bloco de leitura de sexta-feira (TPI Q1)', done: false },
        { id: 'wchk-3', text: 'Conferir semana quinzenal (I ou II) antes de quarta-feira', done: false }
      ],
      monthlyReview: { wins: '', adjustments: '' },
      weeklyReview: {
        wins: '',
        adjustments: ''
      }
    },
    generalDeadlines: [
      {
        id: 'gdl-q1-start',
        title: 'Início das aulas — 1º Quadrimestre 2027 (Q1)',
        date: '01/02/2027',
        category: 'Calendário 2027',
        done: false
      },
      {
        id: 'gdl-q1-12w',
        title: 'Fim das 12 semanas regulares — Q1 2027',
        date: '24/04/2027',
        category: 'Calendário 2027',
        done: false
      },
      {
        id: 'gdl-q1-end',
        title: 'Término efetivo (reposições) — Q1 2027 (Recesso: 08/05)',
        date: '07/05/2027',
        category: 'Calendário 2027',
        done: false
      },
      {
        id: 'gdl-q2-start',
        title: 'Início das aulas — 2º Quadrimestre 2027 (Q2)',
        date: '24/05/2027',
        category: 'Calendário 2027',
        done: false
      },
      {
        id: 'gdl-q2-end',
        title: 'Término efetivo (reposições) — Q2 2027 (Recesso: 28/08)',
        date: '27/08/2027',
        category: 'Calendário 2027',
        done: false
      },
      {
        id: 'gdl-q3-start',
        title: 'Início das aulas — 3º Quadrimestre 2027 (Q3)',
        date: '13/09/2027',
        category: 'Calendário 2027',
        done: false
      },
      {
        id: 'gdl-q3-end',
        title: 'Término efetivo (reposições) — Q3 2027 (Recesso: 18/12)',
        date: '17/12/2027',
        category: 'Calendário 2027',
        done: false
      }
    ],
    textStyles: {
      fontPreset: 'editorial_serif_sans',
      headingWeight: '600',
      bodySizePx: 14,
      letterSpacing: 'normal',
      italicSubtitle: true
    },
    selectedTerm: 'Q1',
    quinzenalWeek: 'I',
    activeCourseId: 'course-bir0004',
    quadCourses: [
      {
        id: 'course-bir0004',
        term: 'Q1',
        code: 'BIR0004-15',
        turma: 'A1-Noturno',
        campus: 'São Bernardo do Campo',
        tpi: '3 - 0 - 4',
        schedule: 'Seg 19:00–21:00 (semanal) • Qua 21:00–23:00 (quinzenal I)',
        name: 'BIR0004-15 • Bases Epistemológicas da Ciência Moderna',
        deadline: '07/05/2027',
        absences: 0,
        maxAbsences: 9,
        absenceLogs: [],
        assessments: [
          { id: 'av-bir-1', title: 'P1 — Avaliação Parcial', weight: 5, score: '', date: '' },
          { id: 'av-bir-2', title: 'P2 — Avaliação Final', weight: 5, score: '', date: '' }
        ],
        conceptUFABC: '',
        bibliography: [
          {
            id: 'bib-bir-1',
            title: 'Ementa & Bibliografia Base — Bases Epistemológicas da Ciência Moderna',
            status: 'pendente',
            date: '01/02/2027',
            notes: 'Turma A1-Noturno (SBC) • TPI (3-0-4). Aulas às segundas (19h–21h) e quartas quinzenais I (21h–23h).'
          }
        ],
        activities: [
          {
            id: 'act-bir-1',
            title: 'Organizar fichamentos semanais e acompanhar cronograma quinzenal (I)',
            status: 'em_andamento',
            date: '24/04/2027',
            subtasks: [
              { id: 'sub-bir-1', text: 'Separar textos da primeira metade do Q1', duration: '25m', done: false },
              { id: 'sub-bir-2', text: 'Consolidar síntese epistemológica no Arcabouço', duration: '45m', done: false }
            ]
          }
        ],
        studyBlocks: [
          {
            id: 'blk-bir-1',
            type: 'Horário & TPI',
            title: 'BIR0004-15 • Turma A1 (SBC Noturno)',
            content: 'Segunda-feira das 19:00 às 21:00 (semanal) | Quarta-feira das 21:00 às 23:00 (quinzenal I) | TPI: 3 - 0 - 4 (4h semanais de estudo individual).',
            status: 'pendente',
            date: '01/02/2027'
          }
        ]
      },
      {
        id: 'course-bcl0306',
        term: 'Q1',
        code: 'BCL0306-15',
        turma: 'B1-Noturno',
        campus: 'São Bernardo do Campo',
        tpi: '3 - 0 - 4',
        schedule: 'Seg 21:00–23:00 (semanal) • Qua 19:00–21:00 (quinzenal II)',
        name: 'BCL0306-15 • Biodiversidade: Interações entre Organismos e Ambiente',
        deadline: '07/05/2027',
        absences: 0,
        maxAbsences: 9,
        absenceLogs: [],
        assessments: [
          { id: 'av-bcl-1', title: 'P1 — Avaliação Parcial', weight: 5, score: '', date: '' },
          { id: 'av-bcl-2', title: 'P2 — Avaliação Final', weight: 5, score: '', date: '' }
        ],
        conceptUFABC: '',
        bibliography: [
          {
            id: 'bib-bcl-1',
            title: 'Ementa & Leituras Introdutórias — Biodiversidade e Ecologia',
            status: 'pendente',
            date: '01/02/2027',
            notes: 'Turma B1-Noturno (SBC) • TPI (3-0-4). Aulas às segundas (21h–23h) e quartas quinzenais II (19h–21h).'
          }
        ],
        activities: [
          {
            id: 'act-bcl-1',
            title: 'Mapear conceitos-chave de interações ecológicas e evolução',
            status: 'pendente',
            date: '24/04/2027',
            subtasks: [
              { id: 'sub-bcl-1', text: 'Revisar cronograma das quartas quinzenais (II)', duration: '25m', done: false }
            ]
          }
        ],
        studyBlocks: [
          {
            id: 'blk-bcl-1',
            type: 'Horário & TPI',
            title: 'BCL0306-15 • Turma B1 (SBC Noturno)',
            content: 'Segunda-feira das 21:00 às 23:00 (semanal) | Quarta-feira das 19:00 às 21:00 (quinzenal II) | TPI: 3 - 0 - 4 (4h semanais de estudo individual).',
            status: 'pendente',
            date: '01/02/2027'
          }
        ]
      },
      {
        id: 'course-bho0101',
        term: 'Q1',
        code: 'BHO0101-15',
        turma: 'A1-Noturno',
        campus: 'São Bernardo do Campo',
        tpi: '4 - 0 - 4',
        schedule: 'Ter 19:00–21:00 (semanal) • Qui 21:00–23:00 (semanal)',
        name: 'BHO0101-15 • Estado e Relações de Poder',
        deadline: '07/05/2027',
        absences: 0,
        maxAbsences: 12,
        absenceLogs: [],
        assessments: [
          { id: 'av-bho01-1', title: 'P1 — Fichamento & Ensaio', weight: 5, score: '', date: '' },
          { id: 'av-bho01-2', title: 'P2 — Avaliação Final', weight: 5, score: '', date: '' }
        ],
        conceptUFABC: '',
        bibliography: [
          {
            id: 'bib-bho01-1',
            title: 'Leituras Clássicas — Formação do Estado Moderno e Teorias do Poder',
            status: 'pendente',
            date: '02/02/2027',
            notes: 'Turma A1-Noturno (SBC) • TPI (4-0-4). Encontros semanais às terças (19h–21h) e quintas (21h–23h).'
          }
        ],
        activities: [
          {
            id: 'act-bho01-1',
            title: 'Fichamentos teóricos semanais (bloco de sexta-feira)',
            status: 'pendente',
            date: '24/04/2027',
            subtasks: [
              { id: 'sub-bho01-1', text: 'Estruturar quadro comparativo de autores sobre Estado e soberania', duration: '45m', done: false }
            ]
          }
        ],
        studyBlocks: [
          {
            id: 'blk-bho01-1',
            type: 'Horário & TPI',
            title: 'BHO0101-15 • Turma A1 (SBC Noturno)',
            content: 'Terça-feira das 19:00 às 21:00 (semanal) | Quinta-feira das 21:00 às 23:00 (semanal) | TPI: 4 - 0 - 4.',
            status: 'pendente',
            date: '01/02/2027'
          }
        ]
      },
      {
        id: 'course-bho1335',
        term: 'Q1',
        code: 'BHO1335-15',
        turma: 'A1-Noturno',
        campus: 'São Bernardo do Campo',
        tpi: '4 - 0 - 4',
        schedule: 'Ter 21:00–23:00 (semanal) • Qui 19:00–21:00 (semanal)',
        name: 'BHO1335-15 • Formação do Sistema Internacional',
        deadline: '07/05/2027',
        absences: 0,
        maxAbsences: 12,
        absenceLogs: [],
        assessments: [
          { id: 'av-bho13-1', title: 'P1 — Análise Histórica', weight: 5, score: '', date: '' },
          { id: 'av-bho13-2', title: 'P2 — Avaliação Final', weight: 5, score: '', date: '' }
        ],
        conceptUFABC: '',
        bibliography: [
          {
            id: 'bib-bho13-1',
            title: 'Bibliografia Base — Paz de Vestfália, Ordem Internacional e Geopolítica',
            status: 'pendente',
            date: '02/02/2027',
            notes: 'Turma A1-Noturno (SBC) • TPI (4-0-4). Encontros semanais às terças (21h–23h) e quintas (19h–21h).'
          }
        ],
        activities: [
          {
            id: 'act-bho13-1',
            title: 'Linha do tempo histórica e síntese de relações internacionais',
            status: 'pendente',
            date: '24/04/2027',
            subtasks: [
              { id: 'sub-bho13-1', text: 'Registrar marcos históricos do sistema interestatal no Arcabouço', duration: '45m', done: false }
            ]
          }
        ],
        studyBlocks: [
          {
            id: 'blk-bho13-1',
            type: 'Horário & TPI',
            title: 'BHO1335-15 • Turma A1 (SBC Noturno)',
            content: 'Terça-feira das 21:00 às 23:00 (semanal) | Quinta-feira das 19:00 às 21:00 (semanal) | TPI: 4 - 0 - 4.',
            status: 'pendente',
            date: '01/02/2027'
          }
        ]
      }
    ],
    english: {
      streakDays: 0,
      todayMinutes: 0,
      completedTodayDate: '',
            mistakes: [
        {
          id: 'mst-1',
          dayOrigin: 1,
          original: 'I am agree with this plan.',
          natural: 'I agree with this plan.',
          context: '"Agree" já é verbo: não leva "am" antes ("I\'m agree" é tradução de "estou de acordo").',
          reviewCount: 0,
          mastered: false,
          date: getTodaySlashDate()
        },
        {
          id: 'mst-2',
          dayOrigin: 2,
          original: 'I\'m studying here for two years.',
          natural: 'I\'ve been studying here for two years.',
          context: 'Para algo que começou e continua, use I\'ve been + -ing (não o presente, como em português).',
          reviewCount: 1,
          mastered: false,
          date: getTodaySlashDate()
        }
      ],
      track: { prefs: { start: '04/01/2027', minutes: 20, time: '07:00', weekend: true }, done: {}, answers: {}, labs: {}, marcos: {}, weekend: {} }
    },
    trajectory: [
      {
        id: 'tr-1',
        period: '2027 • 1º Quadrimestre (Q1)',
        title: 'Ingresso no Ciclo Q1 2027 • Campus São Bernardo do Campo (Noturno)',
        tag: 'Graduação UFABC',
        summary: '14 créditos semanais: Bases Epistemológicas da Ciência Moderna, Biodiversidade, Estado e Relações de Poder e Formação do Sistema Internacional (01/02/2027 a 07/05/2027).'
      },
      {
        id: 'tr-2',
        period: '2026 • Preparação & Método',
        title: 'Consolidação do Caderno Vivo & Sistema de Estudos',
        tag: 'Projeto Autoral',
        summary: 'Integração entre calendário acadêmico, grade noturna, bilinguismo e design de sistemas pessoais de memória.'
      }
    ],
    freeConsumption: [
      {
        id: 'fc-1',
        sector: 'Livros',
        title: 'A Poética do Espaço — Gaston Bachelard',
        author: 'Gaston Bachelard',
        status: 'em_curso',
        period: 'Dez 2026',
        reflection: 'Como os espaços íntimos da casa e do caderno moldam a imaginação e a memória afetiva.'
      },
      {
        id: 'fc-2',
        sector: 'Artigos & Web',
        title: 'Tools for Thought & Calm Interfaces',
        author: 'Ensaios de Design',
        status: 'concluido',
        period: 'Nov 2026',
        reflection: 'Ferramentas duradouras respeitam o silêncio visual e não transformam curiosidade em cobrança.'
      },
      {
        id: 'fc-3',
        sector: 'Cinema & Séries',
        title: 'Dias Perfeitos (Perfect Days — Wim Wenders)',
        author: 'Wim Wenders',
        status: 'concluido',
        period: 'Out 2026',
        reflection: 'Rituais mínimos repetidos com presença transformam o cotidiano em contemplação.'
      }
    ],
    arcabouco: [
      {
        id: 'arc-1',
        source: 'Q1 2027 • Campus São Bernardo do Campo',
        category: 'Planejamento',
        date: '02/12/2026',
        title: 'Arquitetura da Grade Q1 2027 (14 créditos • Noturno)',
        body: 'Segunda: Bases Epistemológicas (19h) + Biodiversidade (21h). Terça: Estado e Relações de Poder (19h) + Formação do Sistema Internacional (21h). Quarta: alternância quinzenal entre Biodiversidade (II, 19h) e Bases Epistemológicas (I, 21h). Quinta: Formação do Sistema Internacional (19h) + Estado e Relações de Poder (21h). Sexta livre para leituras e fichamentos.'
      },
      {
        id: 'arc-2',
        source: 'Calendário Acadêmico 2027',
        category: 'Marco',
        date: '02/12/2026',
        title: 'Ciclos Letivos 2027 (Q1, Q2 e Q3 — 72 dias letivos cada)',
        body: 'Q1: 01/02 a 07/05/2027 (12 sem. até 24/04; 10 feriados; 7 reposições; recesso 08/05). Q2: 24/05 a 27/08/2027 (12 sem. até 14/08; 5 feriados; 3 reposições; 6 excepcionalidades; recesso 28/08). Q3: 13/09 a 17/12/2027 (12 sem. até 04/12; 9 feriados; 8 reposições; recesso 18/12).'
      }
    ],
    domainCustomBlocks: {
      jornada: [],
      graduacao: [],
      ingles: [],
      trajetoria: [],
      arcabouco: [],
      evolucao: []
    },
    sectionLabels: {
      jornada_eyebrow: 'Check-in de Presença',
      jornada_title: 'Como você está chegando hoje?',
      jornada_meta_sub: 'Meta & Ritmo de Hoje',
      jornada_checklist_sub: 'Fios de Hoje (Checklist)',
      graduacao_eyebrow: 'Ciclos & Disciplinas',
      graduacao_pomodoro_sub: 'Pomodoro Acadêmico',
      graduacao_bib_sub: 'Bibliografia & Fichamentos',
      graduacao_act_sub: 'Entregas & Micropassos',
      ingles_eyebrow: 'Semana Conectada • 6 Dias',
      ingles_lab_sub: '4. Laboratório Pessoal • Crie suas 2 frases do dia',
      ingles_errors_sub: '5. Caderno de Erros',
      trajetoria_shelf_eyebrow: 'Repertório Cultural & Consumo Livre',
      trajetoria_shelf_title: 'Minha Estante',
      trajetoria_shelf_sub: 'Leituras livres, cinema, ensaios e podcasts sem peso de prazo acadêmico.',
      trajetoria_bio_eyebrow: 'Linha Biográfica',
      trajetoria_bio_title: 'Marcos, Projetos & Formação',
      arcabouco_eyebrow: 'Acervo Consolidado',
      arcabouco_title: 'Arcabouço de Pesquisa',
      evolucao_grad_eyebrow: 'Graduação • Progresso por Disciplina',
      evolucao_grad_title: 'Andamento das Matérias & Frequência',
      evolucao_eng_eyebrow: 'Inglês • Adesão & Ritmo',
      
      evolucao_free_eyebrow: 'Trajetória • Consumo Livre Setorizado',
      evolucao_free_title: 'Leituras & Repertório Cultural'
    },
    pomodoroCycles: 4,
    dailyActivityLog: {},
    lastBackupDate: getTodaySlashDate(),
    habits: [
      { id: 'hab-ingles', label: 'Inglês', color: '#6B8258' },
      { id: 'hab-leitura', label: 'Leitura', color: '#C59348' },
      { id: 'hab-exercicio', label: 'Exercício', color: '#B85D43' },
      { id: 'hab-descanso', label: 'Dormir cedo', color: '#56748E' }
    ],
    habitLog: {},
    reviewArchive: [],
    meta: { updatedAt: 0 }
  };
}

// Leitura direta do localStorage: usada só para migrar dados antigos e como reserva sem IndexedDB.
function loadStateFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('Erro ao ler o localStorage:', e);
    return null;
  }
}
