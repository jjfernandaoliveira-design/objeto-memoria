// Rodar:  node --test Objeto_Memoria_Integrada.test.js   (ou: npm test)
// Sem dependências. Lê o index.html e os scripts que ele carrega, testa o código real do app
// (js/logica.js) e faz checagens estáticas no código de todas as telas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const DIR = process.env.OM_DIR ? path.resolve(process.env.OM_DIR) : __dirname;
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
const indexHtml = read('index.html');
const scriptFiles = [...indexHtml.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const jsSources = Object.fromEntries(scriptFiles.map(f => [f, read(f)]));
// "html" = todo o código do app (página + scripts), usado nas checagens estáticas
const html = indexHtml + '\n' + Object.values(jsSources).join('\n');
const block = /\/\/ <OM-LOGIC>([\s\S]*?)\/\/ <\/OM-LOGIC>/.exec(jsSources['js/logica.js'] || '');
assert.ok(block, 'bloco OM-LOGIC não encontrado em js/logica.js');
const OM = vm.runInNewContext(block[1] + '\nOM;', {
  crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob, Uint8Array
});
const plain = o => JSON.parse(JSON.stringify(o)); // evita diferença de protótipo entre contextos do vm
const D = (d, m, y) => new Date(y, m - 1, d);

test('Scripts: todos os arquivos .js e os <script> inline têm sintaxe válida', () => {
  assert.ok(scriptFiles.length >= 10, 'index.html deveria carregar os scripts do app');
  Object.entries(jsSources).forEach(([f, code]) => assert.doesNotThrow(() => new vm.Script(code, { filename: f }), `${f} com erro de sintaxe`));
  [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => assert.doesNotThrow(() => new vm.Script(m[1]), `script inline #${i}`));
});

test('Projeto: o service worker guarda todos os arquivos que o app carrega', () => {
  const sw = read('sw.js');
  const core = [...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  const linked = [...indexHtml.matchAll(/(?:href|src)="((?:css|js|data)\/[^"]+)"/g)].map(m => m[1]);
  linked.forEach(f => assert.ok(core.includes(f), `${f} não está na lista do sw.js`));
  core.filter(f => f).forEach(f => assert.ok(fs.existsSync(path.join(DIR, f)), `${f} está no sw.js mas não existe`));
});

test('HTML: datas não são mais salvas a cada tecla nem validadas por regex duplicada', () => {
  assert.equal(/oninput="[^"]*'(date|deadline)'/.test(html), false);
  const outsideLogic = html.replace(block[0], '');
  assert.equal(outsideLogic.includes('(\\d{2})\\/(\\d{2})\\/(\\d{4})'), false, 'ainda há parser de data duplicado');
  assert.equal(html.includes('placeholder="DD/MM"'), false);
});

test('parseBr: aceita datas reais, inclusive bissexto', () => {
  assert.equal(OM.formatBr(OM.parseBr('05/03/2027')), '05/03/2027');
  assert.ok(OM.parseBr('29/02/2028'));
  assert.ok(OM.parseBr(' 24/04/2027 '));
});

test('parseBr: rejeita datas impossíveis (o JS "corrigiria" sozinho)', () => {
  for (const bad of ['31/02/2027', '29/02/2027', '31/04/2027', '00/01/2027', '10/13/2027', '1/1/2027',
                     '10/10/27', '10/10/1999', '10/10/2101', '', null, undefined, 'abc', '2027-03-05'])
    assert.equal(OM.parseBr(bad), null, String(bad));
});

test('normalizeBr: formatos comuns viram DD/MM/AAAA', () => {
  const n = s => OM.normalizeBr(s, 2027);
  assert.equal(n('5/3/27'), '05/03/2027');
  assert.equal(n('05-03-2027'), '05/03/2027');
  assert.equal(n('05.03'), '05/03/2027');
  assert.equal(n('0503'), '05/03/2027');
  assert.equal(n('05032027'), '05/03/2027');
  assert.equal(n('050327'), '05/03/2027');
  assert.equal(n('  '), '');
});

test('normalizeBr: devolve null para entradas inválidas', () => {
  for (const bad of ['31/02', '32/01/2027', 'amanhã', '05/03/202', '1/2/3/4', '0503202'])
    assert.equal(OM.normalizeBr(bad, 2027), null, bad);
});

test('repetição espaçada: caixas avançam 1 → 3 → 7 → 14 → 30 → 60 dias', () => {
  let item = {}, day = D(1, 3, 2027);
  const seen = [];
  for (let i = 0; i < OM.SR_INTERVALS.length; i++) {
    const r = OM.srSchedule(item, 'good', day);
    seen.push(r.interval);
    item = { ...item, ...r };
    if (!r.mastered) day = OM.parseBr(r.nextReview);
  }
  assert.deepEqual(seen.slice(0, 5), [3, 7, 14, 30, 60]); // 1ª revisão boa já vai para a caixa 1
  assert.equal(item.mastered, true);
  assert.equal(item.nextReview, '');
});

test('repetição espaçada: "errei" volta para amanhã e zera a caixa', () => {
  const r = OM.srSchedule({ box: 4, lastReview: '01/01/2027' }, 'again', D(10, 1, 2027));
  assert.equal(r.box, 0);
  assert.equal(r.nextReview, '11/01/2027');
  assert.equal(r.mastered, false);
});

test('repetição espaçada: revisar duas vezes no mesmo dia não promove de caixa', () => {
  const day = D(10, 1, 2027);
  const first = OM.srSchedule({ box: 1 }, 'good', day);
  const second = OM.srSchedule({ box: first.box, lastReview: first.lastReview }, 'good', day);
  assert.equal(second.box, first.box);
});

test('repetição espaçada: "fácil" pula uma caixa; virar mês/ano funciona', () => {
  assert.equal(OM.srSchedule({ box: 0 }, 'easy', D(1, 1, 2027)).box, 2);
  assert.equal(OM.srSchedule({ box: 0 }, 'again', D(31, 12, 2027)).nextReview, '01/01/2028');
});

test('repetição espaçada: srIsDue (vencido, hoje, futuro, sem agenda, dominado)', () => {
  const today = D(10, 1, 2027);
  assert.equal(OM.srIsDue({ nextReview: '09/01/2027' }, today), true);
  assert.equal(OM.srIsDue({ nextReview: '10/01/2027' }, today), true);
  assert.equal(OM.srIsDue({ nextReview: '11/01/2027' }, today), false);
  assert.equal(OM.srIsDue({}, today), true);
  assert.equal(OM.srIsDue({ nextReview: '31/02/2027' }, today), true);
  assert.equal(OM.srIsDue({ mastered: true, nextReview: '' }, today), false);
});

test('repetição espaçada: item antigo (só reviewCount) migra para a caixa certa', () => {
  assert.equal(OM.srSchedule({ reviewCount: 1 }, 'good', D(1, 1, 2027)).box, 2);
  assert.equal(OM.srSchedule({ reviewCount: 0 }, 'hard', D(1, 1, 2027)).interval, 1);
});

test('Pomodoro: pausa curta, e longa a cada 4 focos (25m e 45m)', () => {
  assert.deepEqual(plain(OM.pomodoroNext('focus', 25, 0)), { phase: 'break', minutes: 5, long: false, focusDone: 1 });
  assert.deepEqual(plain(OM.pomodoroNext('focus', 25, 3)), { phase: 'break', minutes: 15, long: true, focusDone: 4 });
  assert.equal(OM.pomodoroNext('focus', 45, 0).minutes, 10);
  assert.equal(OM.pomodoroNext('focus', 45, 7).minutes, 20);
  assert.deepEqual(plain(OM.pomodoroNext('break', 45, 4)), { phase: 'focus', minutes: 45, long: false, focusDone: 4 });
});

test('Pomodoro: tempo restante vem do relógio (sem deriva) e nunca fica negativo', () => {
  const end = 1_000_000;
  assert.equal(OM.remainingSeconds(end, end - 90_000), 90);
  assert.equal(OM.remainingSeconds(end, end - 1), 1);
  assert.equal(OM.remainingSeconds(end, end + 5000), 0);
  assert.equal(OM.fmtClock(25 * 60), '25:00');
  assert.equal(OM.fmtClock(65), '01:05');
});

test('micropasso: duração "25m"/"45m" vira minutos, com fallback seguro', () => {
  assert.equal(OM.parseDurationMin('25m'), 25);
  assert.equal(OM.parseDurationMin('45m'), 45);
  assert.equal(OM.parseDurationMin('50'), 50);
  assert.equal(OM.parseDurationMin('0m'), 25);
  assert.equal(OM.parseDurationMin('lixo', 30), 30);
  assert.equal(OM.parseDurationMin(undefined), 25);
});

test('HTML: texto do usuário não vai dentro de aspas simples de onclick (apóstrofo quebrava o JS)', () => {
  // ids internos (s.id, r.kind, r.domainId, r.extraId) são seguros; texto livre não
  assert.equal(/onclick="[^"]*\('\$\{escapeXml\((?!s\.id|r\.)/.test(html), false);
});

test('virada do dia: zera minutos, arquiva o dia anterior e leva prioridades pendentes', () => {
  const log = {
    date: '03/12/2026', mood: 'cansada', completedMinutes: 40, minimumDayMode: true,
    checklist: [{ id: 'c1', text: 'Inglês', done: true }],
    topPriorities: [{ id: 'p1', text: 'Feita', done: true }, { id: 'p2', text: 'Pendente', done: false }, { id: 'p3', text: '', done: false }],
    shutdown: { accomplishedToday: 'Li o capítulo 2', tomorrowPriority1: 'Fichar capítulo 3' }
  };
  const r = plain(OM.rollDay(log, '04/12/2026'));
  assert.equal(r.log.date, '04/12/2026');
  assert.equal(r.log.completedMinutes, 0);
  assert.equal(r.log.minimumDayMode, false);
  assert.equal(r.log.checklist[0].done, false);
  assert.equal(r.log.checklist[0].text, 'Inglês');
  assert.deepEqual(r.log.topPriorities.map(p => p.text), ['Pendente', '', '']);
  assert.ok(r.log.topPriorities.every(p => !p.done));
  assert.deepEqual(r.log.shutdown, { accomplishedToday: '', tomorrowPriority1: 'Fichar capítulo 3' });
  assert.deepEqual(r.entry, { date: '03/12/2026', mood: 'cansada', completedMinutes: 40, prioritiesDone: 1, accomplished: 'Li o capítulo 2' });
});

test('virada do dia: mesmo dia não muda nada; dia vazio não gera registro', () => {
  assert.equal(OM.rollDay({ date: '04/12/2026', completedMinutes: 30 }, '04/12/2026'), null);
  const r = OM.rollDay({ date: '01/12/2026', completedMinutes: 0, topPriorities: [] }, '04/12/2026');
  assert.equal(r.entry, null);
  assert.equal(r.log.topPriorities.length, 3);
});

test('HTML: correções de texto, timer do Inglês, tag do marco e importação', () => {
  assert.equal(html.includes('2 revisões = dominado'), false);
  assert.ok(html.includes('id="newTrajTag"'));
  assert.equal(/timerSeconds--/.test(html), false, 'timer do Inglês ainda conta por ticks');
  assert.equal(/state = \{ \.\.\.getDefaultState\(\), \.\.\./.test(html), false, 'ainda há importação com mescla rasa');
});

test('sync: chaves em ordem diferente não contam como mudança', () => {
  assert.equal(OM.stableStringify({ a: 1, b: { c: [1, { d: 2, e: 3 }] } }), OM.stableStringify({ b: { c: [1, { e: 3, d: 2 }] }, a: 1 }));
});

test('sync: o lado editado por último vence, mas dias de ambos os aparelhos são preservados', () => {
  const today = '04/12/2026';
  const local = { meta: { updatedAt: 100 }, identity: { title: 'Antigo' },
    dailyLog: { date: today, completedMinutes: 20 },
    plannerHistory: [{ date: '02/12/2026', completedMinutes: 30, accomplished: 'celular' }],
    dailyActivityLog: { '02/12/2026': 30, '03/12/2026': 10 } };
  const remote = { meta: { updatedAt: 200 }, identity: { title: 'Novo' },
    dailyLog: { date: today, completedMinutes: 15 },
    plannerHistory: [{ date: '01/12/2026', completedMinutes: 45, accomplished: 'notebook' }],
    dailyActivityLog: { '03/12/2026': 25 } };
  const m = plain(OM.mergeStates(local, remote, today));
  assert.equal(m.identity.title, 'Novo');
  assert.deepEqual(m.plannerHistory.map(h => h.date), ['02/12/2026', '01/12/2026']);
  assert.deepEqual(m.dailyActivityLog, { '02/12/2026': 30, '03/12/2026': 25 });
  assert.equal(m.dailyLog.completedMinutes, 20);
  assert.equal(m.meta.updatedAt, 200);
});

test('sync: dia de ontem não arquivado em um aparelho entra no histórico combinado', () => {
  const today = '04/12/2026';
  const local = { meta: { updatedAt: 50 }, dailyLog: { date: '03/12/2026', completedMinutes: 40, shutdown: { accomplishedToday: 'Fichamento' } }, plannerHistory: [] };
  const remote = { meta: { updatedAt: 90 }, dailyLog: { date: today, completedMinutes: 5 }, plannerHistory: [] };
  const m = plain(OM.mergeStates(local, remote, today));
  assert.equal(m.dailyLog.date, today);
  assert.equal(m.plannerHistory[0].date, '03/12/2026');
  assert.equal(m.plannerHistory[0].completedMinutes, 40);
});

test('sync: ao conectar um aparelho novo, a nuvem vence mesmo sendo mais antiga', () => {
  const m = plain(OM.mergeStates({ meta: { updatedAt: 999 }, identity: { title: 'Padrão' } },
                                 { meta: { updatedAt: 1 }, identity: { title: 'Meu caderno' } }, '04/12/2026', true));
  assert.equal(m.identity.title, 'Meu caderno');
});

test('HTML: o token de sincronização não entra no estado exportado', () => {
  assert.ok(html.includes("const SYNC_KEY = 'objeto_memoria_sync_v1'"));
  assert.equal(/state\.(syncToken|token)\b/.test(html), false);
});

test('visão do ano: dias, minutos, meses e sequências', () => {
  const mins = { '30/12/2026': 10, '31/12/2026': 20, '01/01/2027': 15, '02/01/2027': 30, '05/01/2027': 5, '01/02/2027': 45 };
  const s = plain(OM.yearStats(2027, mins, D(2, 1, 2027)));
  assert.equal(s.activeDays, 4);
  assert.equal(s.totalMinutes, 95);
  assert.equal(s.longestStreak, 2);
  assert.equal(s.currentStreak, 4); // atravessa a virada do ano
  assert.deepEqual(s.months[0], { activeDays: 3, minutes: 50 });
  assert.deepEqual(s.months[1], { activeDays: 1, minutes: 45 });
  assert.equal(OM.yearStats(2027, mins, D(4, 1, 2027)).currentStreak, 0);
  assert.equal(OM.yearStats(2027, mins, D(6, 1, 2027)).currentStreak, 1); // hoje vazio: conta a partir de ontem
});

test('diário: a linha do dia vai para o histórico na virada', () => {
  const r = plain(OM.rollDay({ date: '03/12/2026', completedMinutes: 0, reflection: '  Dia de chuva, li no ônibus  ' }, '04/12/2026'));
  assert.equal(r.entry.note, 'Dia de chuva, li no ônibus');
  assert.equal(r.log.reflection, '');
});

test('sync: nota do dia, hábitos e revisões de ambos os aparelhos', () => {
  const local = { meta: { updatedAt: 300 }, dailyLog: { date: '04/12/2026' },
    plannerHistory: [{ date: '02/12/2026', completedMinutes: 50 }],
    habitLog: { '01/12/2026': ['hab-a'], '02/12/2026': ['hab-a', 'hab-b'] },
    reviewArchive: [{ id: 'rev-1', archivedAt: 1 }] };
  const remote = { meta: { updatedAt: 100 }, dailyLog: { date: '04/12/2026' },
    plannerHistory: [{ date: '02/12/2026', completedMinutes: 10, note: 'escrito no celular' }],
    habitLog: { '02/12/2026': ['hab-b'], '03/12/2026': ['hab-c'] },
    reviewArchive: [{ id: 'rev-2', archivedAt: 2 }] };
  const m = plain(OM.mergeStates(local, remote, '04/12/2026'));
  assert.equal(m.plannerHistory[0].completedMinutes, 50);
  assert.equal(m.plannerHistory[0].note, 'escrito no celular');
  assert.deepEqual(m.habitLog, { '01/12/2026': ['hab-a'], '02/12/2026': ['hab-a', 'hab-b'], '03/12/2026': ['hab-c'] });
  assert.deepEqual(m.reviewArchive.map(r => r.id), ['rev-2', 'rev-1']);
});

test('horários: lê o texto das disciplinas e calcula créditos', () => {
  assert.deepEqual(plain(OM.parseSchedule('Seg 19:00–21:00 (semanal) • Qua 21:00–23:00 (quinzenal I)')), [
    { day: 0, start: '19:00', end: '21:00', quinzenal: '' },
    { day: 2, start: '21:00', end: '23:00', quinzenal: 'I' }]);
  assert.deepEqual(plain(OM.parseSchedule('Quarta-feira 19h00 às 21h00 (quinzenal II); Sáb 8:00-10:00')), [
    { day: 2, start: '19:00', end: '21:00', quinzenal: 'II' },
    { day: 5, start: '08:00', end: '10:00', quinzenal: '' }]);
  assert.deepEqual(plain(OM.parseSchedule('a combinar')), []);
  assert.equal(['3 - 0 - 4', '3 - 0 - 4', '4 - 0 - 4', '4 - 0 - 4'].reduce((a, t) => a + OM.tpiCredits(t), 0), 14);
  assert.equal(OM.tpiCredits(''), 0);
});

test('agenda .ics: prazos do dia inteiro e aulas repetidas com quinzenal', () => {
  const cal = { start: '01/02/2027', effectiveEnd: '07/05/2027' };
  const course = { id: 'c1', name: 'Bases; Epistemológicas, Ciência', campus: 'SBC',
    schedule: 'Seg 19:00–21:00 (semanal) • Qua 21:00–23:00 (quinzenal II)' };
  const evs = OM.classEvents(course, cal);
  assert.equal(evs[0].date, '01/02/2027');
  assert.equal(evs[1].date, '10/02/2027'); // quarta da 2ª semana
  assert.match(evs[1].rrule, /INTERVAL=2;UNTIL=20270507T235959/);
  const ics = OM.buildIcs([{ uid: 'p1', title: 'Entrega P1', date: '24/04/2027' }, ...evs, { uid: 'x', title: 'sem data', date: '' }], new Date(Date.UTC(2026, 11, 4, 15)));
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270424\r\nDTEND;VALUE=DATE:20270425/);
  assert.match(ics, /DTSTART:20270201T190000\r\nDTEND:20270201T210000\r\nRRULE:FREQ=WEEKLY;INTERVAL=1/);
  assert.match(ics, /SUMMARY:Bases\\; Epistemológicas\\, Ciência/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 3);
  assert.ok(ics.split('\r\n').every(l => l.length <= 75));
  assert.match(ics, /END:VCALENDAR\r\n$/);
});

test('criptografia: ida e volta, senha errada falha, nada legível no envelope', async () => {
  const data = { diario: 'Hoje revi a entrevista com Dona Ana', n: [1, 2, 3] };
  const env = await OM.encryptJson(data, 'senha forte 123');
  assert.equal(OM.isEncrypted(env), true);
  assert.equal(JSON.stringify(env).includes('entrevista'), false);
  assert.deepEqual(plain(await OM.decryptJson(env, 'senha forte 123')), data);
  await assert.rejects(() => OM.decryptJson(env, 'senha errada'));
  const env2 = await OM.encryptJson(data, 'senha forte 123', env.salt);
  assert.equal(env2.salt, env.salt);
  assert.notEqual(env2.iv, env.iv);
});

test('HTML: nenhuma função declarada duas vezes (a segunda apagaria a primeira em silêncio)', () => {
  const names = Object.values(jsSources).flatMap(code => [...code.matchAll(/^(?:async )?function (\w+)\s*\(/gm)].map(m => m[1]));
  assert.ok(names.length > 100);
  const dup = names.filter((n, i) => names.indexOf(n) !== i);
  assert.deepEqual(dup, []);
});

test('CSS: o Tailwind vem gerado com o projeto (sem CDN) e "hidden" vence "flex"', () => {
  assert.equal(indexHtml.includes('cdn.tailwindcss.com'), false);
  const tw = read('css/tailwind.css');
  assert.ok(tw.length > 10000, 'css/tailwind.css parece vazio: rode npm run css');
  assert.ok(tw.lastIndexOf('.hidden{') > tw.indexOf('.flex{'), '.hidden precisa vir depois de .flex');
  // classes usadas pelas janelas e pela tela Hoje estão no CSS gerado
  ['.backdrop-blur-sm{', '.max-h-\\[90vh\\]{', '.lg\\:grid-cols-\\[minmax'].forEach(c => assert.ok(tw.includes(c), `falta ${c} no CSS gerado`));
});

test('migração v1 → v2: calendário renomeado e "Fios de Hoje" viram post-its sem perder nada', () => {
  const old = { academicCalendar2027: { Q1: { start: '01/02/2027' } }, inboxItems: [{ id: 'inb-1', text: 'já existia' }],
    dailyLog: { date: '04/12/2026', checklist: [
      { id: 'chk-1', text: 'Check-in', done: false },            // modelo padrão: some
      { id: 'chk-9', text: 'Ligar para a gráfica', done: false }, // escrito por você: vira post-it
      { id: 'chk-8', text: 'Feito', done: true }] } };            // concluído: some
  const m = plain(OM.migrate(old));
  assert.equal(m.schemaVersion, OM.SCHEMA_VERSION);
  assert.deepEqual(m.academicCalendar, { Q1: { start: '01/02/2027' } });
  assert.equal('academicCalendar2027' in m, false);
  assert.equal('checklist' in m.dailyLog, false);
  assert.deepEqual(m.inboxItems.map(i => i.text), ['Ligar para a gráfica', 'já existia']);
  assert.deepEqual(plain(OM.migrate(m)), m, 'migrar de novo não muda nada');
  assert.equal(OM.migrate({ schemaVersion: 99 }).schemaVersion, 99, 'dados de versão mais nova não são rebaixados');
});

test('carimbo: itens novos, editados e apagados (inclusive dentro de outros itens)', () => {
  const prev = { arcabouco: [{ id: 'a1', title: 'x' }, { id: 'a2', title: 'y' }],
    quadCourses: [{ id: 'c1', name: 'Bases', activities: [{ id: 't1', title: 'ler' }, { id: 't2', title: 'fichar' }] }] };
  const next = JSON.parse(JSON.stringify(prev));
  next.arcabouco[0].title = 'x editado';
  next.arcabouco.push({ id: 'a3', title: 'novo' });
  next.arcabouco.splice(1, 1);                        // a2 apagado
  next.quadCourses[0].activities.splice(1, 1);       // t2 apagado
  next.quadCourses[0].activities[0].title = 'ler cap. 2';
  const tomb = OM.stampChanges(prev, next, 500);
  assert.deepEqual(next.arcabouco.map(a => a._u), [500, 500]);
  assert.equal(next.quadCourses[0]._u, 500);
  assert.equal(next.quadCourses[0].activities[0]._u, 500);
  assert.deepEqual(plain(tomb), { a2: 500, t2: 500 });
  // sem mudança: sem carimbo novo
  const again = JSON.parse(JSON.stringify(next));
  assert.deepEqual(plain(OM.stampChanges(next, again, 900)), {});
  assert.equal(again.arcabouco[0]._u, 500);
});

test('mescla item a item: edições diferentes nos dois aparelhos se somam', () => {
  const today = '04/12/2026';
  const base = { dailyLog: { date: today }, arcabouco: [{ id: 'a1', title: 'original', _u: 1 }, { id: 'a2', title: 'outro', _u: 1 }] };
  const celular = JSON.parse(JSON.stringify(base)); const computador = JSON.parse(JSON.stringify(base));
  // no celular (sem internet): edita a1 e cria a3
  celular.arcabouco[0] = { id: 'a1', title: 'editado no celular', _u: 50 };
  celular.arcabouco.push({ id: 'a3', title: 'criado no celular', _u: 50 });
  celular.meta = { updatedAt: 50 };
  // no computador, depois: edita a2 e apaga nada
  computador.arcabouco[1] = { id: 'a2', title: 'editado no computador', _u: 80 };
  computador.meta = { updatedAt: 80 };
  const m = plain(OM.mergeStates(celular, computador, today));
  assert.deepEqual(m.arcabouco.map(a => a.title), ['editado no celular', 'editado no computador', 'criado no celular']);
});

test('mescla item a item: apagado num aparelho não volta; editado depois de apagado continua', () => {
  const today = '04/12/2026';
  const t = Date.now();
  const A = { meta: { updatedAt: t }, dailyLog: { date: today }, tombstones: { x1: t - 1000, x2: t - 1000 }, inboxItems: [] };
  const B = { meta: { updatedAt: t - 2000 }, dailyLog: { date: today }, inboxItems: [
    { id: 'x1', text: 'velho', _u: t - 5000 },  // apagado em A depois: some
    { id: 'x2', text: 'editado depois', _u: t } // editado em B depois de A apagar: fica
  ] };
  const m = plain(OM.mergeStates(A, B, today));
  assert.deepEqual(m.inboxItems.map(i => i.id), ['x2']);
  assert.deepEqual(Object.keys(m.tombstones).sort(), ['x1', 'x2']);
});

test('mescla item a item: listas dentro de itens (entregas de uma disciplina)', () => {
  const today = '04/12/2026';
  const A = { meta: { updatedAt: 200 }, dailyLog: { date: today }, quadCourses: [{ id: 'c1', name: 'Bases', _u: 200,
    activities: [{ id: 't1', title: 'ler', _u: 1 }, { id: 't3', title: 'nova no A', _u: 200 }] }] };
  const B = { meta: { updatedAt: 150 }, dailyLog: { date: today }, quadCourses: [{ id: 'c1', name: 'Bases', _u: 150,
    activities: [{ id: 't1', title: 'ler cap. 2', _u: 150 }, { id: 't2', title: 'nova no B', _u: 150 }] }] };
  const m = plain(OM.mergeStates(A, B, today));
  assert.deepEqual(m.quadCourses[0].activities.map(a => a.title), ['ler cap. 2', 'nova no B', 'nova no A']);
});

test('lápides antigas (mais de 120 dias) são descartadas', () => {
  const now = 200 * 86400000;
  assert.deepEqual(plain(OM.pruneTombstones({ velho: 1, novo: now - 86400000 }, now)), { novo: now - 86400000 });
});

test('nuvem por mês: divide e junta sem perder nada, e lê os formatos antigos', () => {
  const st = { identity: { title: 'X' }, inboxItems: [{ id: 'i1' }],
    plannerHistory: [{ date: '02/01/2027', completedMinutes: 20 }, { date: '30/12/2026', completedMinutes: 10 }],
    dailyActivityLog: { '30/12/2026': 10, '02/01/2027': 20 }, habitLog: { '02/01/2027': ['hab-a'] },
    arcabouco: [{ id: 'a3', date: '05/02/2027', title: 'fev' }, { id: 'a2', date: '03/01/2027', title: 'jan' }, { id: 'a1', date: '', title: 'sem data' }],
    quadCourses: [{ id: 'c1', deadline: '07/05/2027' }, { id: 'c2', deadline: '27/08/2027' }],
    routedPostits: { arcabouco: [{ id: 'p2', createdAt: '02/02/2027' }, { id: 'p1', createdAt: '01/01/2027' }], ingles: [] } };
  const files = plain(OM.splitForCloud(st));
  assert.deepEqual(Object.keys(files).sort(), ['objeto-memoria-2026-12.json', 'objeto-memoria-2027-01.json', 'objeto-memoria-2027-02.json',
    'objeto-memoria-2027-05.json', 'objeto-memoria-2027-08.json', 'objeto-memoria-sem-data.json', 'objeto-memoria.json']);
  ['plannerHistory', 'arcabouco', 'quadCourses', 'routedPostits'].forEach(k => assert.equal(k in files['objeto-memoria.json'], false, k));
  assert.deepEqual(files['objeto-memoria-2027-01.json'].habitLog, { '02/01/2027': ['hab-a'] });
  assert.equal('quadCourses' in files['objeto-memoria-2027-01.json'], false, 'arquivo do mês só com o que tem');
  const back = plain(OM.joinFromCloud(files));
  assert.deepEqual(back.arcabouco.map(x => x.id), ['a3', 'a2', 'a1']);
  assert.deepEqual(back.quadCourses.map(x => x.id), ['c1', 'c2']);
  assert.deepEqual(back.routedPostits, st.routedPostits);
  assert.deepEqual(OM.stableStringify(back), OM.stableStringify(st));
  // formato antigo: um arquivo só, ou núcleo + arquivos por ano
  assert.equal(plain(OM.joinFromCloud({ 'objeto-memoria.json': st })).arcabouco.length, 3, 'arquivo único');
  const legacy = plain(OM.joinFromCloud({ 'objeto-memoria.json': { identity: {}, arcabouco: [{ id: 'z' }] },
    'objeto-memoria-2027.json': { plannerHistory: [{ date: '02/01/2027' }], dailyActivityLog: { '02/01/2027': 5 }, habitLog: {} } }));
  assert.equal(legacy.plannerHistory.length, 1); assert.equal(legacy.arcabouco[0].id, 'z');
  // na transição entre aparelhos, o item repetido fica com a versão editada por último
  const mix = plain(OM.joinFromCloud({ 'objeto-memoria.json': { arcabouco: [{ id: 'q', _u: 1, title: 'velho' }] },
    'objeto-memoria-2027-01.json': { arcabouco: [{ id: 'q', _u: 9, title: 'novo', date: '01/01/2027' }] } }));
  assert.equal(mix.arcabouco.length, 1); assert.equal(mix.arcabouco[0].title, 'novo');
  assert.equal(OM.joinFromCloud({ 'outro.json': {} }), null);
  assert.equal(OM.isCloudFile('objeto-memoria-2031.json'), true);
  assert.equal(OM.isCloudFile('objeto-memoria-2031-04.json'), true);
  assert.notEqual(OM.hashString('abc'), OM.hashString('abd'));
});

test('inglês: a conferência aceita forma curta ou longa, maiúsculas e pontuação', () => {
  assert.equal(OM.answerMatches("I'm", ['I am']), true);
  assert.equal(OM.answerMatches('i am', ["I'm"]), true);
  assert.equal(OM.answerMatches('I’ve been studying.', ["I've been studying"]), true, 'apóstrofo curvo do celular');
  assert.equal(OM.answerMatches('  Could   you ', ['Could you']), true);
  assert.equal(OM.answerMatches('can not', ["can't"]), true);
  assert.equal(OM.answerMatches('trying understand', ['trying to understand']), false);
  assert.equal(OM.answerMatches('', ['']), false);
  assert.equal(OM.joinSentence('If I', 'make a mistake', ", I'll write it down."), "If I make a mistake, I'll write it down.");
  assert.equal(OM.joinSentence('', "I'm", 'here.'), "I'm here.");
});

test('inglês: a voz escolhida é feminina e natural; masculinas, infantis e de efeito ficam de fora', () => {
  const v = (name, lang = 'en-US', localService = true) => ({ name, lang, localService });
  const s = x => OM.scoreFemaleVoice(x);
  // o bug antigo: "Female" contém "male" e era descartada
  assert.ok(s(v('Google UK English Female', 'en-GB')) > 0);
  // vozes masculinas naturais do Edge não podem ganhar das femininas
  assert.ok(s(v('Microsoft Andrew Online (Natural) - English (United States)', 'en-US', false)) < 0);
  assert.ok(s(v('Microsoft Brian Online (Natural) - English (United States)', 'en-US', false)) < 0);
  assert.ok(s(v('Google UK English Male', 'en-GB')) < 0);
  assert.ok(s(v('Daniel', 'en-GB')) < 0);
  assert.ok(s(v('Bells')) < 0, 'voz de efeito');
  assert.ok(s(v('Microsoft Ana Online (Natural) - English (United States)', 'en-US', false)) < 0, 'voz infantil');
  assert.ok(s(v('Luciana', 'pt-BR')) < 0, 'não é inglês');
  const ranked = [v('Samantha'), v('Microsoft Ava Online (Natural) - English (United States)', 'en-US', false),
    v('Microsoft Andrew Online (Natural) - English (United States)', 'en-US', false), v('Zira'), v('Google US English')]
    .sort((a, b) => s(b) - s(a)).map(x => x.name);
  assert.match(ranked[0], /Ava/);
  assert.ok(s(v('Ava (Premium)')) > s(v('Samantha')));
});

test('trilha de inglês 2027: 48 semanas completas, conferência coerente e inglês falado', () => {
  const ctx = vm.runInNewContext(read('data/trilha-ingles.js') + '\n({ T: TRILHA_INGLES, C: TRILHA_CONTEUDO, F: TRILHA_FASES });');
  const { T, C, F } = ctx;
  assert.equal(C.length, 40);
  assert.equal(T.length, 48);
  assert.equal(T.filter(w => w.kind === 'revisao').length, 8);
  assert.deepEqual([...new Set(C.map(w => w.fase))], [1, 2, 3, 4]);
  assert.equal(F.length, 4);
  const ids = new Set();
  const robotic = /\b(I am going|I have been|I will not|it is not|do not)\b/;
  C.forEach(w => {
    const tag = `semana ${w.n}`;
    ['tema', 'estrutura', 'intro', 'armadilha'].forEach(k => assert.ok(w[k], `${tag}: falta ${k}`));
    ['action', 'verb', 'connector', 'reason'].forEach(k => assert.ok(w.molde && w.molde[k], `${tag}: falta molde.${k}`));
    assert.ok(w.exemplo.en && w.exemplo.pt, `${tag}: exemplo`);
    assert.equal(w.frases.length, 4, tag); assert.equal(w.montar.length, 3, tag);
    assert.equal(w.transformar.length, 3, tag); assert.equal(w.traduzir.length, 3, tag); assert.equal(w.lab.length, 2, tag);
    w.frases.forEach(f => { assert.ok(f.en && f.pt, tag); assert.equal(robotic.test(f.en), false, `${tag}: frase robótica: ${f.en}`); });
    [...w.montar, ...w.transformar, ...w.traduzir].forEach(it => { assert.equal(ids.has(it.id), false, `id repetido ${it.id}`); ids.add(it.id); });
    w.montar.forEach(it => {
      assert.ok(it.pt, it.id);
      // as peças embaralhadas, na ordem certa, batem com a frase
      const chips = OM.sentenceChips(it.en, it.id);
      const words = it.en.replace(/[.,!?;:]+/g, ' ').trim().split(/\s+/);
      assert.equal(chips.length, words.length, it.id);
      assert.ok(OM.answerMatches(words.join(' '), [it.en, ...it.accept]), it.id);
      assert.notEqual(chips.join(' '), words.join(' '), `${it.id}: não embaralhou`);
    });
    [...w.transformar, ...w.traduzir].forEach(it => {
      assert.ok(it.answer, it.id);
      it.accept.forEach(x => assert.ok(x.trim(), `${it.id}: alternativa vazia`));
      assert.equal(robotic.test(it.answer), false, `${it.id}: resposta robótica`);
    });
    w.transformar.forEach(it => assert.ok(it.instr && it.base, it.id));
    w.traduzir.forEach(it => assert.ok(it.pt, it.id));
  });
  [1, 10, 20, 30, 40].forEach(n => assert.ok(C.find(w => w.n === n).marco, `marco da semana ${n}`));
  T.filter(w => w.kind === 'revisao').forEach(w => {
    assert.equal(w.frases.length, 5); assert.equal(w.montar.length, 5); assert.ok(w.montar.every(Boolean));
    assert.ok(w.transformar.every(Boolean) && w.traduzir.every(Boolean));
  });
});

test('trilha: sessões da semana, ritmo previsto e próxima sessão', () => {
  const c = { frases: 4, montar: 3, transformar: 3, traduzir: 3, lab: 2, molde: true };
  const all = m => [0, 1, 2, 3, 4].flatMap(s => OM.trackSessionPlan(c, s, m));
  const count = (m, type) => all(m).filter(x => x.type === type).length;
  // todo item da semana aparece exatamente uma vez
  ['montar', 'transformar', 'traduzir', 'lab'].forEach(k => assert.equal(count(20, k), c[k], k));
  assert.equal(count(15, 'lembrar'), 0);
  assert.equal(count(20, 'lembrar'), 4);
  assert.equal(count(15, 'erros'), 1);
  assert.equal(count(25, 'erros'), 5);
  assert.deepEqual(plain(OM.trackSessionPlan(c, 0, 20)).map(x => x.type), ['molde', 'ouvir', 'montar']);
  assert.equal(OM.trackSessionPlan({ ...c, molde: false }, 0, 20)[0].type, 'ouvir');
  // ritmo: 5 sessões por semana, de segunda a sexta
  assert.equal(OM.trackPlannedSessions('04/01/2027', D(3, 1, 2027)), 0);
  assert.equal(OM.trackPlannedSessions('04/01/2027', D(4, 1, 2027)), 1);
  assert.equal(OM.trackPlannedSessions('04/01/2027', D(8, 1, 2027)), 5);
  assert.equal(OM.trackPlannedSessions('04/01/2027', D(10, 1, 2027)), 5);
  assert.equal(OM.trackPlannedSessions('04/01/2027', D(11, 1, 2027)), 6);
  assert.equal(OM.trackPlannedSessions('04/01/2027', D(31, 12, 2027)), 240);
  assert.deepEqual(plain(OM.trackNextSession({})), { week: 0, session: 0 });
  assert.deepEqual(plain(OM.trackNextSession({ '0-0': {}, '0-1': {}, '0-3': {} })), { week: 0, session: 2 });
  assert.equal(OM.trackNextSession(Object.fromEntries(Array.from({ length: 240 }, (_, i) => [`${Math.floor(i / 5)}-${i % 5}`, {}]))), null);
  // o embaralhamento é estável
  assert.deepEqual(plain(OM.sentenceChips('I usually read on the bus.', 'a')), plain(OM.sentenceChips('I usually read on the bus.', 'a')));
  assert.equal(OM.sentenceChips('Where do you live?', 'b').includes('where'), true, 'primeira palavra sem maiúscula');
  assert.equal(OM.sentenceChips("I'm working from home today.", 'c').includes("I'm"), true, 'I continua maiúsculo');
});

test('trilha: progresso de dois aparelhos é somado na sincronização', () => {
  const base = { meta: { updatedAt: 1 }, english: { track: { done: { '0-0': { date: '04/01/2027', min: 20 } }, answers: { 's1-m1': { ok: true } } } } };
  const other = { meta: { updatedAt: 2 }, english: { track: { done: { '0-1': { date: '05/01/2027', min: 20 } }, answers: { 's1-t1': { ok: false } } } } };
  const m = plain(OM.mergeStates(base, other, '05/01/2027'));
  assert.deepEqual(Object.keys(m.english.track.done).sort(), ['0-0', '0-1']);
  assert.deepEqual(Object.keys(m.english.track.answers).sort(), ['s1-m1', 's1-t1']);
});

test('agenda: eventos da trilha e feed assinável', () => {
  const T = vm.runInNewContext(read('data/trilha-ingles.js') + '\nTRILHA_INGLES;');
  const ev = plain(OM.trackEvents(T, { start: '04/01/2027', time: '07:30', minutes: 25 }));
  const sess = ev.find(e => e.uid === 'ingles-sessao');
  assert.equal(sess.startTime, '07:30'); assert.equal(sess.endTime, '07:55');
  assert.match(sess.rrule, /BYDAY=MO,TU,WE,TH,FR;UNTIL=20271205T235959/);
  assert.equal(ev.filter(e => e.uid.startsWith('ingles-semana-')).length, 48);
  assert.equal(ev.filter(e => e.uid.startsWith('ingles-marco-')).length, 5);
  assert.equal(ev.find(e => e.uid === 'ingles-semana-2').date, '11/01/2027');
  const ics = OM.buildIcs(ev, new Date(Date.UTC(2027, 0, 1)), { feed: true }).replace(/\r\n /g, '');
  assert.match(ics, /X-WR-TIMEZONE:America\/Sao_Paulo/);
  assert.match(ics, /REFRESH-INTERVAL;VALUE=DURATION:PT6H/);
  assert.match(ics, /TRIGGER:-PT5M/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 54);
  assert.equal((ics.match(/BEGIN:VALARM/g) || []).length, 6, 'temas da semana sem alarme');
  assert.doesNotMatch(OM.buildIcs(ev), /X-WR-TIMEZONE/, 'arquivo baixado continua igual');
  assert.match(html, /function publishAgenda/);
  assert.match(html, /gist\.githubusercontent\.com\/\$\{f\.login\}\/\$\{f\.gistId\}\/raw/);
});

test('migração v3: exemplos antigos do Caderno de Erros são trocados só se não foram editados', () => {
  const m = plain(OM.migrate({ schemaVersion: 2, english: { mistakes: [
    { id: 'mst-1', original: 'I am agree with this plan for today.', natural: 'x' },
    { id: 'mst-2', original: 'Editado por mim', natural: 'y' },
    { id: 'mst-9', original: 'I am agree with this plan for today.', natural: 'z' }] } }));
  assert.equal(m.schemaVersion, OM.SCHEMA_VERSION);
  assert.equal(m.english.mistakes[0].natural, 'I agree with this plan.');
  assert.equal(m.english.mistakes[1].original, 'Editado por mim');
  assert.equal(m.english.mistakes[2].natural, 'z');
});

test('migração v4: o ciclo antigo de 6 dias sai, o Caderno de Erros fica', () => {
  const m = plain(OM.migrate({ schemaVersion: 3, english: { weekPlan: { activeDay: 2 }, focusTopic: 'x', mistakes: [{ id: 'mst-7', natural: 'ok' }] } }));
  assert.equal(m.schemaVersion, OM.SCHEMA_VERSION);
  assert.equal('weekPlan' in m.english, false);
  assert.equal(m.english.mistakes[0].id, 'mst-7');
});

test('prazos: linguagem neutra, tom só quando importa e vários avisos', () => {
  assert.equal(OM.dueLabel(0), 'hoje'); assert.equal(OM.dueLabel(1), 'amanhã'); assert.equal(OM.dueLabel(6), 'em 6 dias');
  assert.equal(OM.dueLabel(-1), 'era ontem'); assert.equal(OM.dueLabel(-9), 'era há 9 dias');
  assert.equal(OM.dueTone(-2), 'passou'); assert.equal(OM.dueTone(2), 'perto'); assert.equal(OM.dueTone(5), 'tranquilo');
  assert.equal(OM.daysBetween('28/02/2027', '03/03/2027'), 3);
  const ics = OM.buildIcs([{ uid: 'p1', title: 'Entrega', date: '10/03/2027', alarm: ['-P2DT15H', '-PT15H'] }]);
  assert.equal((ics.match(/BEGIN:VALARM/g) || []).length, 2);
  assert.match(ics, /TRIGGER:-P2DT15H/);
  // os prazos atrasados que pedem decisão não somem da tela Hoje depois de 3 dias
  assert.match(html, /diff <= 14 && \(diff >= -3 \|\| ref\)/);
  assert.match(html, /function dlMove/); assert.match(html, /function dlStartFocus/);
  // sem contagem de atraso na trilha e check-in automático só se pedido
  assert.doesNotMatch(jsSources['js/ingles.js'], /sessão\(ões\) atrás/);
  assert.match(html, /state\.uiPrefs && state\.uiPrefs\.autoCheckin/);
});

test('toque: voltar fecha camadas, deslizar respeita campos e abas declaradas', () => {
  const g = jsSources['js/gestos.js'];
  assert.match(g, /addEventListener\('popstate'/);
  assert.match(g, /history\.pushState/);
  assert.match(g, /passive: true/, 'gestos não podem travar a rolagem');
  assert.match(g, /input, textarea, select, \[contenteditable="true"\]/);
  // as barras de abas que o gesto troca
  assert.match(jsSources['js/paineis.js'], /data-swipe-tabs role="tablist"[\s\S]*setEvoTab/);
  assert.match(jsSources['js/paineis.js'], /data-swipe-tabs role="tablist"[\s\S]*selectQuadTerm/);
  assert.match(jsSources['js/planejador.js'], /data-swipe-tabs/);
  assert.match(jsSources['js/ingles.js'], /data-swipe-tabs/);
  assert.match(read('css/app.css'), /touch-action: manipulation/);
});

test('identidade: ramo novo na migração, afirmação do dia e evidências', () => {
  const m = plain(OM.migrate({ schemaVersion: 4, branches: [{ id: 'trajetoria' }, { id: 'evolucao' }], mapLayout: {} }));
  assert.equal(m.branches[0].id, 'si');
  assert.equal(m.branches[1].id, 'sonhos', 'quadro dos sonhos logo depois');
  assert.equal(m.branches.length, 4);
  assert.equal(plain(OM.migrate(m)).branches.filter(b => b.id === 'si').length, 1, 'não duplica');
  const removido = plain(OM.migrate({ schemaVersion: 5, branches: [{ id: 'trajetoria' }] }));
  assert.equal(removido.branches.some(b => b.id === 'si'), false, 'quem já está na v5 e tirou o ramo não o recebe de volta');
  assert.equal(plain(OM.migrate({ schemaVersion: 7, branches: [{ id: 'si' }] })).branches.length, 1, 'idem para o quadro dos sonhos');
  assert.equal(OM.pickForDay(['a', 'b'], '16/12/2026'), OM.pickForDay(['a', 'b'], '16/12/2026'));
  assert.notEqual(OM.pickForDay(['a', 'b'], '16/12/2026'), OM.pickForDay(['a', 'b'], '17/12/2026'));
  assert.equal(OM.pickForDay([], '16/12/2026'), null);
  const ev = plain(OM.selfEvidence({ habits: ['hab-ingles', 'escrita'] },
    { '16/12/2026': ['hab-ingles'], '10/12/2026': ['hab-ingles'], '09/12/2026': ['hab-ingles'] },
    { '15/12/2026': { text: 'escrevi' }, '14/12/2026': { text: '   ' } }, '16/12/2026'));
  assert.deepEqual(ev, { total: 3, by: { 'hab-ingles': 2, escrita: 1 } });
  assert.equal(OM.wordCount('  uma  frase só '), 3);
});

test('identidade: a escrita do dia vai para o arquivo do mês e soma entre aparelhos', () => {
  const st = { selfWritings: { '16/12/2026': { q: 'Q', text: 'a', at: 1 }, '02/01/2027': { q: 'Q', text: 'b', at: 1 } } };
  const files = plain(OM.splitForCloud(st));
  assert.equal('selfWritings' in files['objeto-memoria.json'], false);
  assert.deepEqual(Object.keys(files['objeto-memoria-2026-12.json'].selfWritings), ['16/12/2026']);
  assert.deepEqual(plain(OM.joinFromCloud(files)).selfWritings, st.selfWritings);
  const a = { meta: { updatedAt: 1 }, selfWritings: { '16/12/2026': { text: 'versão do celular', at: 5 } } };
  const b = { meta: { updatedAt: 2 }, selfWritings: { '16/12/2026': { text: 'versão antiga', at: 3 }, '17/12/2026': { text: 'outro dia', at: 4 } } };
  const m = plain(OM.mergeStates(a, b, '17/12/2026'));
  assert.equal(m.selfWritings['16/12/2026'].text, 'versão do celular');
  assert.equal(m.selfWritings['17/12/2026'].text, 'outro dia');
});

test('calma: campos de dados abrem só ao toque e listas longas têm "mostrar mais"', () => {
  // as telas do dia a dia não deixam caixas de texto abertas para os dados
  ['js/prazos.js', 'js/identidade.js'].forEach(f => assert.doesNotMatch(jsSources[f], /oninput="(dlStep|selfUpdate)/, f));
  assert.doesNotMatch(jsSources['js/hoje.js'], /oninput="updateTopPriorityText/);
  assert.doesNotMatch(jsSources['js/paineis.js'], /oninput="updateArcaboucoField/);
  assert.doesNotMatch(jsSources['js/inbox.js'], /oninput="updateRoutedPostitField/);
  ['arcabouco', 'repertorio', 'trajetoria', "'timeline-'", "'postits-'", "'erros'", "'escritas'"].forEach(k => assert.ok(html.includes(k), k));
  // nenhum atributo de classe quebrado
  assert.doesNotMatch(html, /class=""[a-z]/);
  assert.match(jsSources['js/calma.js'], /function activateEdit/);
});

test('graduação: disciplinas de anos anteriores não geram aulas no ano novo', () => {
  assert.match(jsSources['js/acoes.js'], /courseYear\(c\) === getTermYear/);
  assert.match(jsSources['js/mapa.js'], /function coursesOf/);
});

test('sonhos: sonho do dia, lembranças e fotos na nuvem', () => {
  const dreams = [{ id: 'a', title: 'Morar perto do mar', status: 'sonhando', step: '' },
    { id: 'b', title: 'Congresso na Argentina', status: 'caminho', step: 'Ver as datas', horizon: 'ano' },
    { id: 'c', title: 'Já vivido', status: 'realizado', step: 'x', realizedAt: '16/12/2025' }];
  for (let i = 0; i < 20; i++) {
    const d = plain(OM.dreamForDay(dreams, OM.formatBr(OM.addDays(new Date(2027, 0, 1), i))));
    assert.equal(d.id, 'b', 'prefere o que tem próximo passo e nunca o vivido');
  }
  assert.equal(OM.dreamForDay([], '16/12/2026'), null);
  const mem = plain(OM.memoriesFor('16/12/2026', { writings: { '16/11/2026': { text: 'um mês atrás', q: 'Q' } },
    history: [{ date: '16/12/2025', note: 'um ano atrás' }], arcabouco: [], dreams }));
  assert.deepEqual(mem.map(m => [m.when, m.kind]), [['Há um ano', 'linha'], ['Há um ano', 'sonho'], ['Há um mês', 'escrita']]);
  // cada foto num arquivo; foto sem sonho não vai para a nuvem
  const st = { dreams: [{ id: 'd1', imageId: 'img-1' }], dreamImages: { 'img-1': 'data:image/jpeg;base64,AAA', 'img-orfa': 'data:x' } };
  const files = plain(OM.splitForCloud(st));
  assert.deepEqual(Object.keys(files).sort(), ['objeto-memoria-img-img-1.json', 'objeto-memoria.json']);
  assert.equal('dreamImages' in files['objeto-memoria.json'], false);
  assert.deepEqual(plain(OM.joinFromCloud(files)).dreamImages, { 'img-1': 'data:image/jpeg;base64,AAA' });
  assert.equal(OM.isCloudFile('objeto-memoria-img-img-123.json'), true);
  // imagens soltas do quadro também sobem
  const solta = plain(OM.splitForCloud({ dreams: [], boardImages: [{ id: 'b1', imageId: 'img-9' }], dreamImages: { 'img-9': 'data:y' } }));
  assert.ok('objeto-memoria-img-img-9.json' in solta);
  const t = OM.seededTilt('d1');
  assert.ok(t >= -2 && t <= 2); assert.equal(t, OM.seededTilt('d1'));
});

test('prazos e compromissos: horário opcional vira evento marcado na agenda', () => {
  const p = jsSources['js/prazos.js'];
  assert.match(p, /function addDeadlineFromToday/);
  assert.match(p, /type="time" id="dlNewTime"/);
  assert.match(jsSources['js/acoes.js'], /g\.time \? \{ startTime: g\.time, endTime: addMinutesToTime/);
  const ics = OM.buildIcs([{ uid: 'c1', title: 'Consulta', date: '18/12/2026', startTime: '15:00', endTime: '16:30', alarm: ['-P1D', '-PT30M'] }]);
  assert.match(ics, /DTSTART:20261218T150000/); assert.match(ics, /DTEND:20261218T163000/); assert.match(ics, /TRIGGER:-PT30M/);
});

test('recomeçar: zera histórico e progresso, mantém estrutura e vale para os outros aparelhos', () => {
  const MOD = vm.runInNewContext(read('data/modelo.js') + '\nMODELO_INICIAL;');
  const st = {
    plannerHistory: [{ date: '10/12/2026' }], dailyActivityLog: { '10/12/2026': 40 }, habitLog: { '10/12/2026': ['hab-ingles'] },
    selfWritings: { '10/12/2026': { text: 'teste' } }, inboxItems: [{ id: 'i' }], routedPostits: { si: [{ id: 'p' }] },
    habits: [{ id: 'hab-ingles', label: 'Inglês' }], arcabouco: [{ id: 'a' }],
    generalDeadlines: [{ id: 'g1', done: true }, { id: 'g2', done: false, date: '01/02/2027' }],
    quadCourses: [{ id: 'c', name: 'X', absences: 3, bibliography: [{ id: 'b', status: 'concluido', notes: 'n' }], activities: [{ id: 'act', status: 'concluido', subtasks: [{ id: 's', done: true }] }] }],
    english: { track: { prefs: { minutes: 25 }, done: { '0-0': {} }, answers: { x: {} } }, mistakes: [{ id: 'm' }] },
    self: { affirmations: [{ id: 'mine', text: 'minha' }, { id: 'velha', text: 'v', archived: '01/12/2026' }] },
    dreams: [{ id: 'd', status: 'caminho' }], dailyLog: { topPriorities: [{ text: 'x' }], completedMinutes: 40 }, meta: { updatedAt: 1 } };
  const r = plain(OM.resetNotebook(st, { modelo: MOD }, '01/01/2027', 1000));
  assert.deepEqual([r.plannerHistory.length, Object.keys(r.habitLog).length, Object.keys(r.selfWritings).length, r.inboxItems.length, r.routedPostits.si.length], [0, 0, 0, 0, 0]);
  assert.deepEqual(r.generalDeadlines.map(g => g.id), ['g2']);
  assert.equal(r.quadCourses[0].name, 'X'); assert.equal(r.quadCourses[0].absences, 0);
  assert.equal(r.quadCourses[0].bibliography[0].status, 'pendente'); assert.equal(r.quadCourses[0].activities[0].subtasks[0].done, false);
  assert.deepEqual(r.english.track.done, {}); assert.equal(r.english.track.prefs.minutes, 25); assert.equal(r.english.mistakes.length, 0);
  assert.ok(r.self.affirmations.some(a => a.id === 'mine')); assert.ok(!r.self.affirmations.some(a => a.id === 'velha'));
  assert.ok(r.self.affirmations.some(a => a.id === 'aff-modelo-2'));
  assert.equal(r.habits.filter(h => h.id === 'hab-ingles').length, 1, 'modelo não duplica');
  assert.ok(r.habits.some(h => h.id === 'hab-sem-redes'));
  assert.equal(r.dreams.find(d => d.id === 'd').status, 'sonhando');
  assert.equal(r.arcabouco.length, 1, 'conhecimento fica, a menos que se peça');
  assert.equal(plain(OM.resetNotebook(st, { conhecimento: true, sonhos: true, frases: true }, '01/01/2027')).arcabouco.length, 0);
  assert.equal(r.dailyLog.topPriorities[0].text, ''); assert.equal(r.dailyLog.completedMinutes, 0);
  assert.equal(r.meta.resetAt, 1000);
  // o aparelho que não recomeçou adota o recomeço inteiro, mesmo editado depois
  const outro = { ...st, meta: { updatedAt: 99999 } };
  const m = plain(OM.mergeStates(outro, r, '01/01/2027'));
  assert.equal(m.plannerHistory.length, 0); assert.equal(m.meta.resetAt, 1000);
  // o modelo inicial só traz o que foi dito: sem redes, inglês, escrita, atenção
  assert.ok(MOD.dreams.some(d => /Instagram/.test(d.title)));
});

test('formação EAD: acesso a cada 15 dias e horas das unidades', () => {
  const f = OM.newFormacao();
  assert.equal(f.units.length, 8); assert.equal(f.totalHours, 80); assert.equal(f.modules, 5);
  assert.equal(OM.accessStatus(f, '17/12/2026').unknown, true);
  f.lastAccess = '10/12/2026';
  let st = OM.accessStatus(f, '17/12/2026');
  assert.deepEqual([st.due, st.left, st.tone], ['25/12/2026', 8, 'tranquilo']);
  assert.equal(OM.accessStatus(f, '21/12/2026').tone, 'perto');
  assert.equal(OM.accessStatus(f, '24/12/2026').tone, 'urgente');
  assert.equal(OM.accessStatus(f, '26/12/2026').tone, 'passou');
  assert.equal(OM.accessStatus({ ...f, lastAccess: '17/12/2026' }, '17/12/2026').accessedToday, true);
  f.units[0].done = true; f.units[1].done = true;
  assert.deepEqual(plain(OM.courseHours(f)), { total: 80, done: 20, units: 8, unitsDone: 2 });
  // quem já usa o app recebe a formação na atualização, sem duplicar
  const m = OM.migrate({ schemaVersion: 7, branches: [] });
  assert.equal(m.formacoes.length, 1);
  assert.equal(OM.migrate({ schemaVersion: 7, formacoes: [f] }).formacoes.length, 1);
});
