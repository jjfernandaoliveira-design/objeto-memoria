/* Objeto Memória • Calendário acadêmico padrão
   Datas padrão de cada quadrimestre. As datas que você edita no app ficam salvas no caderno e têm prioridade. */

const ACADEMIC_CALENDAR_DEFAULT = {
  Q1: {
    label: '1º Quadrimestre (Q1)',
    start: '01/02/2027',
    end12Weeks: '24/04/2027',
    effectiveEnd: '07/05/2027',
    recessStart: '08/05/2027',
    schoolDays: 72,
    holidays: 10,
    makeupDays: 7,
    exceptions: 3
  },
  Q2: {
    label: '2º Quadrimestre (Q2)',
    start: '24/05/2027',
    end12Weeks: '14/08/2027',
    effectiveEnd: '27/08/2027',
    recessStart: '28/08/2027',
    schoolDays: 72,
    holidays: 5,
    makeupDays: 3,
    exceptions: 6
  },
  Q3: {
    label: '3º Quadrimestre (Q3)',
    start: '13/09/2027',
    end12Weeks: '04/12/2027',
    effectiveEnd: '17/12/2027',
    recessStart: '18/12/2027',
    schoolDays: 72,
    holidays: 9,
    makeupDays: 8,
    exceptions: 3
  }
};
