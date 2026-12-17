/* Objeto Memória • Lógica pura (testada)
   Funções sem tela nem armazenamento: datas, revisão espaçada, Pomodoro, mescla entre aparelhos,
   versão do formato, nuvem por ano, agenda .ics e criptografia. Testes: Objeto_Memoria_Integrada.test.js */

// <OM-LOGIC>
// Lógica pura (sem DOM): datas BR, repetição espaçada e Pomodoro. Coberta por testes automáticos.
const OM = (() => {
  const pad = n => String(n).padStart(2, '0');
  function parseBr(s) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s == null ? '' : s).trim());
    if (!m) return null;
    const d = +m[1], mo = +m[2], y = +m[3];
    if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || d < 1) return null;
    const dt = new Date(y, mo - 1, d);
    // rejeita datas que o JS "corrige" sozinho (ex.: 31/02 virando 03/03)
    return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null;
  }
  const formatBr = dt => pad(dt.getDate()) + '/' + pad(dt.getMonth() + 1) + '/' + dt.getFullYear();
  const addDays = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
  // Aceita 5/3/27, 05-03-2027, 05.03, 0503, 05032027. Retorna 'DD/MM/AAAA', '' (vazio) ou null (inválida).
  function normalizeBr(raw, defaultYear = new Date().getFullYear()) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    let p;
    if (/^\d{4}$/.test(s)) p = [s.slice(0, 2), s.slice(2)];
    else if (/^\d{6,8}$/.test(s)) p = [s.slice(0, 2), s.slice(2, 4), s.slice(4)];
    else p = s.split(/[\/.\-\s]+/);
    if (p.length < 2 || p.length > 3 || p.some(x => !/^\d{1,4}$/.test(x))) return null;
    let y = p[2] === undefined ? String(defaultYear) : (p[2].length === 2 ? '20' + p[2] : p[2]);
    if (y.length !== 4) return null;
    const out = pad(+p[0]) + '/' + pad(+p[1]) + '/' + y;
    return parseBr(out) ? out : null;
  }

  // Repetição espaçada (caixas estilo Leitner): dias até a próxima revisão por caixa.
  const SR_INTERVALS = [1, 3, 7, 14, 30, 60];
  function srSchedule(item, grade, today = new Date()) {
    const t = formatBr(today);
    let box = Number.isInteger(item.box) ? item.box : Math.min(item.reviewCount || 0, SR_INTERVALS.length - 1);
    const already = item.lastReview === t; // revisar 2x no mesmo dia não promove de caixa
    if (grade === 'again') box = 0;
    else if (grade === 'good' && !already) box += 1;
    else if (grade === 'easy' && !already) box += 2;
    const mastered = box >= SR_INTERVALS.length;
    const interval = mastered ? 0 : SR_INTERVALS[box];
    return { box: Math.min(box, SR_INTERVALS.length), interval, mastered, lastReview: t,
             nextReview: mastered ? '' : formatBr(addDays(today, interval)) };
  }
  function srIsDue(item, today = new Date()) {
    if (item.mastered) return false;
    const d = parseBr(item.nextReview);
    if (!d) return true; // itens antigos, sem agenda, vencem hoje
    return d <= new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }

  // Pomodoro
  function parseDurationMin(v, fallback = 25) {
    const m = /^\s*(\d{1,3})\s*(m|min)?\s*$/i.exec(String(v == null ? '' : v));
    const n = m ? +m[1] : NaN;
    return n >= 1 && n <= 180 ? n : fallback;
  }
  // Chamada quando uma fase termina. A cada 4 focos, a pausa é longa.
  function pomodoroNext(phase, baseMin, focusDone) {
    if (phase === 'focus') {
      const done = focusDone + 1, long = done % 4 === 0, big = baseMin >= 45;
      return { phase: 'break', minutes: big ? (long ? 20 : 10) : (long ? 15 : 5), long, focusDone: done };
    }
    return { phase: 'focus', minutes: baseMin, long: false, focusDone };
  }
  const remainingSeconds = (endAt, now) => Math.max(0, Math.ceil((endAt - now) / 1000));
  const fmtClock = s => pad(Math.floor(s / 60)) + ':' + pad(s % 60);

  // Virada do dia: devolve { log, entry } com o dia novo zerado e o registro do dia anterior
  // para o Histórico (entry = null se o dia não teve atividade). Devolve null se ainda é o mesmo dia.
  function rollDay(log, today) {
    if (!log || log.date === today) return null;
    const prios = Array.isArray(log.topPriorities) ? log.topPriorities : [];
    const hasText = p => String((p && p.text) || '').trim() !== '';
    const doneCount = prios.filter(p => hasText(p) && p.done).length;
    const shutdown = log.shutdown || {};
    const accomplished = String(shutdown.accomplishedToday || '').trim();
    const minutes = Number(log.completedMinutes) || 0;
    const note = String(log.reflection || '').trim();
    const entry = (minutes > 0 || doneCount > 0 || accomplished || note) ? {
      date: log.date, mood: log.mood || 'equilibrada', completedMinutes: minutes,
      prioritiesDone: doneCount, accomplished: accomplished || 'Dia registrado automaticamente',
      ...(note ? { note } : {})
    } : null;
    // prioridades não concluídas passam para o dia novo; as concluídas saem
    const pending = prios.filter(p => hasText(p) && !p.done);
    const topPriorities = [0, 1, 2].map(i => ({
      id: (prios[i] && prios[i].id) || 'prio-' + (i + 1),
      text: pending[i] ? pending[i].text : '',
      done: false
    }));
    const next = {
      ...log, date: today, completedMinutes: 0, minimumDayMode: false, reflection: '',
      ...(Array.isArray(log.checklist) ? { checklist: log.checklist.map(c => ({ ...c, done: false })) } : {}),
      topPriorities,
      shutdown: { accomplishedToday: '', tomorrowPriority1: shutdown.tomorrowPriority1 || '' }
    };
    return { log: next, entry };
  }

  // JSON com chaves ordenadas: compara estados sem depender da ordem das chaves.
  function stableStringify(v) {
    if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
    if (v && typeof v === 'object') {
      return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort()
        .map(k => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
    }
    return JSON.stringify(v === undefined ? null : v);
  }

  // ===================== VERSÃO DO FORMATO DOS DADOS =====================
  // Cada mudança de formato ganha um passo aqui. Dados antigos (de backups, da nuvem ou de
  // outro aparelho com versão anterior) passam por todos os passos até a versão atual.
  const SCHEMA_VERSION = 8;
  function migrate(raw) {
    const s = JSON.parse(JSON.stringify(raw || {}));
    let v = Number(s.schemaVersion) || 1;
    if (v < 2) {
      // v2: o calendário acadêmico deixa de ter o ano no nome do campo
      if (s.academicCalendar2027 && !s.academicCalendar) s.academicCalendar = s.academicCalendar2027;
      delete s.academicCalendar2027;
      // v2: a lista "Fios de Hoje" saiu (hábitos e prioridades cobrem o mesmo papel);
      // itens escritos por você e não concluídos viram post-its no Inbox, para nada se perder
      const seeds = ['chk-1', 'chk-2', 'chk-3'];
      const list = (s.dailyLog && Array.isArray(s.dailyLog.checklist)) ? s.dailyLog.checklist : [];
      const keep = list.filter(c => c && !c.done && String(c.text || '').trim() && !seeds.includes(c.id));
      if (keep.length) {
        s.inboxItems = Array.isArray(s.inboxItems) ? s.inboxItems : [];
        keep.forEach(c => s.inboxItems.unshift({ id: 'inb-' + c.id, text: c.text, tag: 'Tarefa', color: '#DCE8D2', createdAt: (s.dailyLog && s.dailyLog.date) || '' }));
      }
      if (s.dailyLog) delete s.dailyLog.checklist;
      v = 2;
    }
    if (v < 3) {
      // v3: os dois exemplos do Caderno de Erros que vinham prontos foram reescritos em inglês natural;
      // só são trocados se continuarem exatamente como vieram (se você editou, fica como está)
      const seeds = {
        'mst-1': { from: 'I am agree with this plan for today.', original: 'I am agree with this plan.', natural: 'I agree with this plan.',
          context: '"Agree" já é verbo: não leva "am" antes ("I\'m agree" é tradução de "estou de acordo").' },
        'mst-2': { from: 'I am trying to fix it because needs fresh numbers.', original: 'I\'m studying here for two years.',
          natural: 'I\'ve been studying here for two years.',
          context: 'Para algo que começou e continua, use I\'ve been + -ing (não o presente, como em português).' }
      };
      const list = s.english && Array.isArray(s.english.mistakes) ? s.english.mistakes : [];
      list.forEach(m => {
        const seed = m && seeds[m.id];
        if (seed && m.original === seed.from) Object.assign(m, { original: seed.original, natural: seed.natural, context: seed.context });
      });
      v = 3;
    }
    if (v < 4) {
      // v4: o ciclo de 6 dias deu lugar à trilha do ano (state.english.track); o Caderno de Erros continua
      if (s.english) {
        delete s.english.weekPlan;
        delete s.english.focusTopic;
      }
      v = 4;
    }
    if (v < 5) {
      // v5: camada de identidade. Novo ramo "Pesquisa de si" no topo do mapa, se ainda não existir.
      if (Array.isArray(s.branches) && !s.branches.some(b => b && b.id === 'si')) {
        s.branches.unshift({ ...SELF_BRANCH });
        realignBranches(s);
      }
      v = 5;
    }
    if (v < 6) {
      // v6: textos do modelo inicial que ainda falavam dos 15 minutos e do ciclo de 6 dias
      const swap = { 'imersão diária, escuta & fala': 'trilha 2027: montar frases e falar',
        'Manter 15m diários de Inglês': 'Fazer a sessão de inglês da trilha',
        'Manter constância de 15m diários por 30 dias': 'Fazer a sessão de inglês 5 dias por semana',
        'Manter constância de 15m no Inglês (6 dias)': 'Fazer as 5 sessões de inglês da semana',
        'Revisão Semanal (15m) + Leituras': 'Revisão da semana + Leituras' };
      const fix = o => { if (o && typeof o === 'object') for (const k of Object.keys(o)) {
        const val = o[k];
        if (typeof val === 'string') { if (swap[val]) o[k] = swap[val]; else if (val.endsWith('+ 15m Inglês')) o[k] = val.replace('+ 15m Inglês', '+ Inglês (sessão da trilha)'); }
        else if (val && typeof val === 'object') fix(val);
      } };
      ['branches', 'dailyLog', 'plannerGoals', 'weeklyPlan'].forEach(k => fix(s[k]));
      v = 6;
    }
    if (v < 7) {
      // v7: Quadro dos sonhos, logo depois de "Pesquisa de si"
      if (Array.isArray(s.branches) && !s.branches.some(b => b && b.id === 'sonhos')) {
        const i = s.branches.findIndex(b => b && b.id === 'si');
        s.branches.splice(i >= 0 ? i + 1 : 0, 0, { ...DREAM_BRANCH });
        realignBranches(s);
      }
      if (s.identity && s.identity.ownerName === undefined) s.identity.ownerName = 'Julia';
      v = 7;
    }
    if (v < 8) {
      // v8: formação EAD com acesso obrigatório a cada 15 dias
      if (!Array.isArray(s.formacoes)) s.formacoes = [];
      if (!s.formacoes.some(f => f && f.id === 'form-edpop')) s.formacoes.push(newFormacao());
      v = 8;
    }
    s.schemaVersion = Math.max(v, SCHEMA_VERSION);
    return s;
  }

  const SELF_BRANCH = { id: 'si', label: 'Pesquisa de si', subtitle: 'quem estou me tornando, escrita & releitura',
    color: '#7A6650', icon: 'feather', visible: true, custom: false, x: 470, y: 60 };
  const DREAM_BRANCH = { id: 'sonhos', label: 'Quadro dos sonhos', subtitle: 'o que eu quero viver',
    color: '#7C78A6', icon: 'moon', visible: true, custom: false, x: 500, y: 120 };
  // mesma conta do botão "Realinhar" do Estúdio
  function realignBranches(s) {
    const vis = s.branches.filter(b => b && b.visible !== false);
    const ml = s.mapLayout || {};
    const cy = ml.centerY || 310, spread = ml.spreadHeight || 460;
    vis.forEach((b, i) => {
      b.y = vis.length === 1 ? cy : Math.round(cy - spread / 2 + i * (spread / (vis.length - 1)));
      const norm = vis.length > 1 ? (i / (vis.length - 1)) * 2 - 1 : 0;
      b.x = Math.round(535 - Math.abs(norm) * 45);
    });
  }

  // ===================== MESCLA ITEM A ITEM =====================
  // Todo item de lista com "id" ganha "_u" (quando foi editado pela última vez).
  // Itens apagados viram lápides em state.tombstones { id: quando }, para não voltarem na mescla.
  const isPlain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const isItem = x => isPlain(x) && typeof x.id === 'string' && x.id !== '';
  const isIdArray = a => Array.isArray(a) && a.length > 0 && a.every(isItem);
  const SKIP_KEYS = new Set(['meta', 'tombstones', '_u']);
  const withoutU = x => { if (!isPlain(x)) return x; const c = { ...x }; delete c._u; return c; };

  // Compara o estado anterior com o novo e carimba o que mudou. Devolve as lápides novas.
  function stampChanges(prev, next, now) {
    const tomb = {};
    const stampNew = node => {
      if (Array.isArray(node)) node.forEach(stampNew);
      else if (isPlain(node)) {
        if (isItem(node)) node._u = now;
        Object.keys(node).forEach(k => { if (!SKIP_KEYS.has(k)) stampNew(node[k]); });
      }
    };
    const walk = (p, n) => {
      if (Array.isArray(n) && (isIdArray(n) || isIdArray(p))) {
        const pm = new Map((Array.isArray(p) ? p : []).filter(isItem).map(x => [x.id, x]));
        n.forEach(item => {
          if (!isItem(item)) return;
          const old = pm.get(item.id);
          pm.delete(item.id);
          if (!old) { stampNew(item); return; }
          if (stableStringify(withoutU(old)) !== stableStringify(withoutU(item))) {
            item._u = now;
            walk(old, item);
          } else if (old._u && !item._u) item._u = old._u;
        });
        pm.forEach((x, id) => { tomb[id] = now; });
      } else if (isPlain(n) && isPlain(p)) {
        Object.keys(n).forEach(k => { if (!SKIP_KEYS.has(k)) walk(p[k], n[k]); });
        // listas inteiras que sumiram de um objeto: seus itens viram lápides
        Object.keys(p).forEach(k => { if (!(k in n) && isIdArray(p[k])) p[k].forEach(x => { tomb[x.id] = now; }); });
      } else if (isPlain(n) || Array.isArray(n)) {
        if (p === undefined) stampNew(n);
      }
    };
    walk(prev, next);
    return tomb;
  }

  function mergeIdArrays(b, o, tomb) {
    const alive = x => !(tomb[x.id] && tomb[x.id] >= (Number(x._u) || 0));
    const om = new Map(o.filter(isItem).map(x => [x.id, x]));
    const bm = new Map(b.filter(isItem).map(x => [x.id, x]));
    const out = [];
    b.forEach(x => {
      if (!isItem(x)) { out.push(x); return; }
      const y = om.get(x.id);
      let v = x;
      if (y) v = (Number(y._u) || 0) > (Number(x._u) || 0) ? mergeValue(y, x, tomb) : mergeValue(x, y, tomb);
      if (alive(v)) out.push(v);
    });
    o.forEach((y, i) => {
      if (!isItem(y) || bm.has(y.id) || !alive(y)) return;
      // entra logo depois do vizinho que já estava antes dele na outra lista
      let pos = 0;
      for (let j = i - 1; j >= 0; j--) {
        const idx = out.findIndex(z => isItem(z) && isItem(o[j]) && z.id === o[j].id);
        if (idx >= 0) { pos = idx + 1; break; }
      }
      out.splice(pos, 0, y);
    });
    return out;
  }
  // b = lado editado por último (vence nos valores simples); o = outro lado
  function mergeValue(b, o, tomb) {
    if (isPlain(b) && isPlain(o)) {
      const out = {};
      Object.keys(b).forEach(k => { out[k] = (k in o && !SKIP_KEYS.has(k)) ? mergeValue(b[k], o[k], tomb) : b[k]; });
      Object.keys(o).forEach(k => { if (!(k in b)) out[k] = o[k]; });
      return out;
    }
    if (Array.isArray(b) && Array.isArray(o) && (isIdArray(b) || isIdArray(o))) return mergeIdArrays(b, o, tomb);
    return b;
  }

  const TOMB_DAYS = 120;
  function pruneTombstones(tomb, now = Date.now()) {
    const out = {};
    Object.entries(tomb || {}).forEach(([id, t]) => { if (now - Number(t) < TOMB_DAYS * 86400000) out[id] = Number(t); });
    return out;
  }

  // Combina o estado deste aparelho com o da nuvem, item por item.
  // Registros por dia (histórico, minutos, hábitos) são somados dos dois lados.
  function mergeStates(local, remote, today, preferRemote = false) {
    const clone = o => JSON.parse(JSON.stringify(o || {}));
    const norm = s => {
      s = clone(s);
      s.plannerHistory = Array.isArray(s.plannerHistory) ? s.plannerHistory : [];
      s.dailyActivityLog = s.dailyActivityLog && typeof s.dailyActivityLog === 'object' ? s.dailyActivityLog : {};
      const r = rollDay(s.dailyLog, today);
      if (r) {
        if (r.entry && !s.plannerHistory.some(h => h && h.date === r.entry.date)) s.plannerHistory.unshift(r.entry);
        s.dailyLog = r.log;
      }
      return s;
    };
    // Recomeço: se um aparelho recomeçou o caderno depois do que o outro tem, vale o recomeço inteiro
    // (o que o outro tinha de antes não volta pela mescla).
    const resetOf = s => (s && s.meta && Number(s.meta.resetAt)) || 0;
    if (resetOf(local) !== resetOf(remote)) {
      const newer = resetOf(local) > resetOf(remote) ? local : remote;
      const n = norm(newer);
      return n;
    }
    const L = norm(local), R = norm(remote);
    const t = s => (s.meta && Number(s.meta.updatedAt)) || 0;
    const base = preferRemote || t(R) > t(L) ? R : L;
    const other = base === R ? L : R;

    const tomb = {};
    [other.tombstones, base.tombstones].forEach(tb => Object.entries(tb || {}).forEach(([id, ts]) => { tomb[id] = Math.max(tomb[id] || 0, Number(ts) || 0); }));
    const out = mergeValue(base, other, tomb);
    out.tombstones = pruneTombstones(tomb);

    const act = { ...other.dailyActivityLog };
    Object.entries(base.dailyActivityLog).forEach(([d, m]) => { act[d] = Math.max(Number(act[d]) || 0, Number(m) || 0); });
    out.dailyActivityLog = act;

    const byDate = new Map();
    const undated = base.plannerHistory.filter(h => !h || !h.date);
    [...other.plannerHistory, ...base.plannerHistory].forEach(h => {
      if (!h || !h.date) return;
      const prev = byDate.get(h.date);
      if (!prev) { byDate.set(h.date, h); return; }
      const win = (Number(h.completedMinutes) || 0) >= (Number(prev.completedMinutes) || 0) ? h : prev;
      const lose = win === h ? prev : h;
      byDate.set(h.date, { ...win, note: win.note || lose.note || undefined });
    });
    const key = h => { const d = parseBr(h.date); return d ? d.getTime() : 0; };
    out.plannerHistory = [...byDate.values()].sort((a, b) => key(b) - key(a)).concat(undated.filter(Boolean));

    // hábitos: datas dos dois lados; na mesma data vale o lado editado por último
    out.habitLog = { ...(other.habitLog || {}), ...(base.habitLog || {}) };
    // escrita do dia: na mesma data fica a versão escrita por último
    const sw = { ...(other.selfWritings || {}) };
    Object.entries(base.selfWritings || {}).forEach(([d, w]) => { if (!sw[d] || (Number(w && w.at) || 0) >= (Number(sw[d] && sw[d].at) || 0)) sw[d] = w; });
    if (Object.keys(sw).length) out.selfWritings = sw;
    out.reviewArchive = (out.reviewArchive || []).slice().sort((a, b) => (Number(b.archivedAt) || 0) - (Number(a.archivedAt) || 0));

    if (out.dailyLog && other.dailyLog && out.dailyLog.date === other.dailyLog.date) {
      out.dailyLog.completedMinutes = Math.max(Number(out.dailyLog.completedMinutes) || 0, Number(other.dailyLog.completedMinutes) || 0);
    }
    out.meta = { ...(out.meta || {}), updatedAt: Math.max(t(L), t(R)) };
    return out;
  }

  // ===================== NUVEM DIVIDIDA POR MÊS =====================
  // objeto-memoria.json guarda o núcleo (configurações, prazos, inglês, hábitos definidos...).
  // O que cresce todo dia vai para objeto-memoria-AAAA-MM.json, pelo mês do item:
  // histórico do dia, minutos, hábitos marcados, Arcabouço, post-its e disciplinas (pelo prazo).
  // Assim, uma edição de hoje só reenvia o arquivo do mês, e não o caderno inteiro.
  // Os arquivos antigos por ano (objeto-memoria-AAAA.json) continuam sendo lidos.
  const CLOUD_CORE = 'objeto-memoria.json';
  const IMAGES_FILE = 'objeto-memoria-imagens.json'; // formato antigo (todas as fotos num arquivo)
  const IMG_FILE_RE = /^objeto-memoria-img-[\w-]+\.json$/;
  const imgFileName = id => `objeto-memoria-img-${String(id).replace(/[^\w-]/g, '')}.json`;
  const yearFileName = y => `objeto-memoria-${y}.json`;
  const monthFileName = k => k === 'sem-data' ? 'objeto-memoria-sem-data.json' : `objeto-memoria-${k}.json`;
  const YEAR_FILE_RE = /^objeto-memoria-(\d{4})\.json$/;
  const MONTH_FILE_RE = /^objeto-memoria-(\d{4})-(\d{2})\.json$/;
  const yearOf = br => { const m = /\d{2}\/\d{2}\/(\d{4})$/.exec(String(br || '')); return m ? m[1] : 'sem-data'; };
  const monthOf = v => {
    const t = String(v || '').trim();
    let m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(t); if (m) return `${m[3]}-${m[2]}`;
    m = /^(\d{4})-(\d{2})-\d{2}/.exec(t); return m ? `${m[1]}-${m[2]}` : 'sem-data';
  };
  const CHUNKED = ['plannerHistory', 'dailyActivityLog', 'habitLog', 'arcabouco', 'quadCourses', 'routedPostits', 'selfWritings'];
  const emptyChunk = () => ({ plannerHistory: [], dailyActivityLog: {}, habitLog: {}, arcabouco: [], quadCourses: [], routedPostits: {}, selfWritings: {} });
  function splitForCloud(st) {
    const core = { ...st };
    CHUNKED.forEach(k => delete core[k]);
    const months = {};
    const m = k => (months[k] = months[k] || emptyChunk());
    (st.plannerHistory || []).forEach(h => m(monthOf(h && h.date)).plannerHistory.push(h));
    Object.entries(st.dailyActivityLog || {}).forEach(([d, v]) => { m(monthOf(d)).dailyActivityLog[d] = v; });
    Object.entries(st.habitLog || {}).forEach(([d, ids]) => { m(monthOf(d)).habitLog[d] = ids; });
    Object.entries(st.selfWritings || {}).forEach(([d, w]) => { m(monthOf(d)).selfWritings[d] = w; });
    (st.arcabouco || []).forEach(it => m(monthOf(it && it.date)).arcabouco.push(it));
    (st.quadCourses || []).forEach(c => m(monthOf(c && c.deadline)).quadCourses.push(c));
    Object.entries(st.routedPostits || {}).forEach(([dom, list]) => (list || []).forEach(p => {
      const ch = m(monthOf(p && p.createdAt));
      (ch.routedPostits[dom] = ch.routedPostits[dom] || []).push(p);
    }));
    // a lista de ramos dos post-its fica no núcleo, mesmo vazia
    core.routedPostitDomains = Object.keys(st.routedPostits || {});
    // fotos do quadro dos sonhos: arquivo próprio, que só muda quando uma foto muda
    delete core.dreamImages;
    const files = { [CLOUD_CORE]: core };
    // uma foto por arquivo, e só as que algum sonho usa (foto de sonho apagado sai da nuvem)
    const used = new Set([...(st.dreams || []), ...(st.boardImages || [])].map(d => d && d.imageId).filter(Boolean));
    Object.entries(st.dreamImages || {}).forEach(([id, data]) => { if (used.has(id)) files[imgFileName(id)] = { dreamImages: { [id]: data } }; });
    Object.entries(months).forEach(([k, data]) => {
      // só grava o que o mês tem, para o arquivo ficar pequeno
      const slim = {};
      Object.entries(data).forEach(([key, v]) => { if (Array.isArray(v) ? v.length : Object.keys(v).length) slim[key] = v; });
      files[monthFileName(k)] = slim;
    });
    return files;
  }
  // Junta os arquivos lidos da nuvem. Aceita também os formatos antigos (um arquivo só, ou núcleo + anos).
  function joinFromCloud(files) {
    const core = files[CLOUD_CORE];
    if (!core) return null;
    const st = { ...core,
      plannerHistory: [...(core.plannerHistory || [])], dailyActivityLog: { ...(core.dailyActivityLog || {}) }, habitLog: { ...(core.habitLog || {}) },
      arcabouco: [...(core.arcabouco || [])], quadCourses: [...(core.quadCourses || [])], routedPostits: {},
      selfWritings: { ...(core.selfWritings || {}) } };
    (core.routedPostitDomains || []).forEach(dom => { st.routedPostits[dom] = []; });
    Object.entries(core.routedPostits || {}).forEach(([dom, list]) => { st.routedPostits[dom] = [...(list || [])]; });
    delete st.routedPostitDomains;
    const imgNames = Object.keys(files).filter(n => n === IMAGES_FILE || IMG_FILE_RE.test(n));
    if (imgNames.length || core.dreamImages) {
      st.dreamImages = { ...(core.dreamImages || {}) };
      imgNames.forEach(n => Object.assign(st.dreamImages, (files[n] && files[n].dreamImages) || {}));
    }
    const legacy = Object.keys(files).filter(n => YEAR_FILE_RE.test(n)).sort();
    const monthly = Object.keys(files).filter(n => MONTH_FILE_RE.test(n)).sort();
    const noDate = files['objeto-memoria-sem-data.json'] ? ['objeto-memoria-sem-data.json'] : [];
    // mais recente primeiro para o que é mostrado do novo para o antigo; disciplinas na ordem em que vieram
    const newestFirst = [...monthly].reverse().concat(noDate);
    const oldestFirst = noDate.concat(monthly);
    const keepNewer = (list, item) => {
      if (!item || item.id == null) { list.push(item); return; }
      const i = list.findIndex(x => x && x.id === item.id);
      if (i < 0) list.push(item);
      else if ((Number(item._u) || 0) > (Number(list[i]._u) || 0)) list[i] = item;
    };
    newestFirst.forEach(n => (files[n].arcabouco || []).forEach(it => keepNewer(st.arcabouco, it)));
    oldestFirst.forEach(n => (files[n].quadCourses || []).forEach(c => keepNewer(st.quadCourses, c)));
    newestFirst.forEach(n => Object.entries(files[n].routedPostits || {}).forEach(([dom, list]) => {
      st.routedPostits[dom] = st.routedPostits[dom] || [];
      (list || []).forEach(p => keepNewer(st.routedPostits[dom], p));
    }));
    [...legacy, ...noDate, ...monthly].forEach(n => {
      const f = files[n] || {};
      (f.plannerHistory || []).forEach(h => { if (!st.plannerHistory.some(x => x && h && x.date === h.date && x.date)) st.plannerHistory.push(h); });
      Object.entries(f.dailyActivityLog || {}).forEach(([d, v]) => { st.dailyActivityLog[d] = Math.max(Number(st.dailyActivityLog[d]) || 0, Number(v) || 0); });
      Object.entries(f.habitLog || {}).forEach(([d, ids]) => { if (!st.habitLog[d]) st.habitLog[d] = ids; });
      Object.entries(f.selfWritings || {}).forEach(([d, w]) => { if (!st.selfWritings[d] || (Number(w && w.at) || 0) > (Number(st.selfWritings[d].at) || 0)) st.selfWritings[d] = w; });
    });
    if (!Object.keys(st.selfWritings).length && !core.selfWritings) delete st.selfWritings;
    const key = h => { const d = parseBr(h && h.date); return d ? d.getTime() : 0; };
    st.plannerHistory.sort((a, b) => key(b) - key(a));
    return st;
  }
  const isCloudFile = n => n === CLOUD_CORE || n === IMAGES_FILE || IMG_FILE_RE.test(n) || YEAR_FILE_RE.test(n) || MONTH_FILE_RE.test(n) || n === 'objeto-memoria-sem-data.json';
  // Impressão digital curta de um texto (FNV-1a), para saber se um arquivo mudou sem guardar o conteúdo.
  function hashString(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return str.length + '-' + h.toString(16);
  }

  // Números do ano a partir de { 'DD/MM/AAAA': minutos }.
  function yearStats(year, mins, today = new Date()) {
    const val = dt => Number(mins[formatBr(dt)]) || 0;
    const months = Array.from({ length: 12 }, () => ({ activeDays: 0, minutes: 0 }));
    let activeDays = 0, totalMinutes = 0, longestStreak = 0, run = 0;
    const end = new Date(year, 11, 31);
    for (let d = new Date(year, 0, 1); d <= end; d = addDays(d, 1)) {
      const m = val(d);
      if (m > 0) {
        activeDays++; totalMinutes += m; run++;
        months[d.getMonth()].activeDays++; months[d.getMonth()].minutes += m;
        if (run > longestStreak) longestStreak = run;
      } else run = 0;
    }
    // sequência atual: conta para trás a partir de hoje (ou de ontem, se hoje ainda está vazio)
    let currentStreak = 0;
    let d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!val(d)) d = addDays(d, -1);
    while (val(d) > 0 && currentStreak < 3660) { currentStreak++; d = addDays(d, -1); }
    return { activeDays, totalMinutes, longestStreak, currentStreak, months };
  }

  // Horários de aula escritos à mão: "Seg 19:00–21:00 (semanal) • Qua 21:00–23:00 (quinzenal I)".
  // day: 0 = segunda ... 6 = domingo; quinzenal: '', 'I' ou 'II'.
  const DAY_KEYS = { seg: 0, ter: 1, qua: 2, qui: 3, sex: 4, sab: 5, dom: 6 };
  function parseSchedule(str) {
    const out = [];
    const re = /(seg|ter|qua|qui|sex|s[áa]b|dom)[a-zçáéíóúãõâêô-]*\.?\s+(\d{1,2})[:h](\d{2})\s*(?:–|—|-|às|as|a)\s*(\d{1,2})[:h](\d{2})\s*(?:\(([^)]*)\))?/gi;
    let m;
    while ((m = re.exec(String(str == null ? '' : str)))) {
      const key = m[1].toLowerCase().replace('á', 'a');
      const freq = (m[6] || '').toLowerCase();
      const quinzenal = /quinzenal\s*(ii|2)\b/.test(freq) ? 'II' : /quinzenal\s*(i|1)\b/.test(freq) ? 'I' : '';
      out.push({ day: DAY_KEYS[key], start: pad(+m[2]) + ':' + m[3], end: pad(+m[4]) + ':' + m[5], quinzenal });
    }
    return out;
  }
  // Créditos UFABC pelo TPI "T - P - I": teoria + prática.
  function tpiCredits(tpi) {
    const n = String(tpi || '').match(/\d+/g);
    return n && n.length >= 2 ? (+n[0]) + (+n[1]) : 0;
  }

  // Agenda (.ics) para Google Agenda, Apple Calendário, Outlook.
  // Evento: { uid, title, date: 'DD/MM/AAAA', startTime?: 'HH:MM', endTime?, rrule?, category?, description? }
  function icsText(s) {
    return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function icsFold(line) {
    const parts = [];
    while (line.length > 73) { parts.push(line.slice(0, 73)); line = ' ' + line.slice(73); }
    parts.push(line);
    return parts.join('\r\n');
  }
  // opts.feed = agenda assinada (Google Agenda): fuso de São Paulo e pedido de atualização a cada 6 h
  function buildIcs(events, now = new Date(), opts = {}) {
    const ymd = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    const hm = t => String(t).replace(':', '') + '00';
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Objeto Memoria//Caderno Vivo//PT-BR',
                   'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsText(opts.name || 'Objeto Memória')];
    if (opts.feed) lines.push('X-WR-TIMEZONE:' + (opts.timezone || 'America/Sao_Paulo'),
      'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H');
    (events || []).forEach(ev => {
      const d = parseBr(ev.date);
      if (!d) return;
      lines.push('BEGIN:VEVENT', 'UID:' + icsText(ev.uid) + '@objeto-memoria', 'DTSTAMP:' + stamp);
      if (ev.startTime) {
        lines.push('DTSTART:' + ymd(d) + 'T' + hm(ev.startTime), 'DTEND:' + ymd(d) + 'T' + hm(ev.endTime || ev.startTime));
      } else {
        lines.push('DTSTART;VALUE=DATE:' + ymd(d), 'DTEND;VALUE=DATE:' + ymd(addDays(d, 1)));
      }
      if (ev.rrule) lines.push('RRULE:' + ev.rrule);
      lines.push('SUMMARY:' + icsText(ev.title));
      if (ev.category) lines.push('CATEGORIES:' + icsText(ev.category));
      if (ev.description) lines.push('DESCRIPTION:' + icsText(ev.description));
      if (ev.alarm !== false) {
        const triggers = Array.isArray(ev.alarm) ? ev.alarm : [ev.alarm || (ev.startTime ? '-PT30M' : '-P1D')];
        triggers.forEach(tr => lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(ev.title), 'TRIGGER:' + tr, 'END:VALARM'));
      }
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }
  // Aulas semanais/quinzenais como eventos repetidos, do início ao fim do quadrimestre.
  function classEvents(course, cal) {
    const start = parseBr(cal && cal.start), end = parseBr(cal && (cal.effectiveEnd || cal.end12Weeks));
    if (!start || !end) return [];
    const until = ymdStr(end) + 'T235959';
    return parseSchedule(course.schedule).map((s, i) => {
      const offset = (s.day - ((start.getDay() + 6) % 7) + 7) % 7;
      const first = addDays(start, offset + (s.quinzenal === 'II' ? 7 : 0));
      return {
        uid: `${course.id}-aula-${i}`, title: course.name, date: formatBr(first),
        startTime: s.start, endTime: s.end, category: 'Aula',
        rrule: `FREQ=WEEKLY;INTERVAL=${s.quinzenal ? 2 : 1};UNTIL=${until}`,
        description: [course.campus, course.turma, s.quinzenal ? 'Quinzenal ' + s.quinzenal : 'Semanal'].filter(Boolean).join(' • ')
      };
    });
  }
  const ymdStr = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());

  // Criptografia (AES-GCM 256, chave derivada da senha com PBKDF2-SHA256).
  const toB64 = bytes => {
    const b = new Uint8Array(bytes); let s = '';
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const fromB64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
  const ENC_ITER = 250000;
  const keyCache = new Map();
  function deriveKey(pass, saltB64, iter) {
    const k = pass + '|' + saltB64 + '|' + iter;
    if (!keyCache.has(k)) {
      keyCache.set(k, (async () => {
        const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: fromB64(saltB64), iterations: iter, hash: 'SHA-256' },
          base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      })());
    }
    return keyCache.get(k);
  }
  const isEncrypted = x => Boolean(x && x.format === 'om-enc-v1');
  async function encryptJson(obj, pass, saltB64) {
    saltB64 = saltB64 || toB64(crypto.getRandomValues(new Uint8Array(16)));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pass, saltB64, ENC_ITER);
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    return { format: 'om-enc-v1', kdf: 'PBKDF2-SHA256', iter: ENC_ITER, salt: saltB64, iv: toB64(iv), data: toB64(data) };
  }
  async function decryptJson(env, pass) {
    const key = await deriveKey(pass, env.salt, env.iter || ENC_ITER);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(env.iv) }, key, fromB64(env.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  // ===================== INGLÊS: conferência de respostas =====================
  // Ignora maiúsculas, pontuação e espaços; aceita forma curta ou longa (I'm = I am, can't = cannot).
  const CONTRACTIONS = [
    [/\bi'm\b/g, 'i am'], [/\bi've\b/g, 'i have'], [/\bi'll\b/g, 'i will'], [/\bi'd\b/g, 'i would'],
    [/\b(it|that|there|what|he|she)'s\b/g, '$1 is'], [/\b(you|we|they)'re\b/g, '$1 are'],
    [/\b(you|we|they)'ve\b/g, '$1 have'], [/\b(you|we|they|he|she|it)'ll\b/g, '$1 will'],
    [/\bwon't\b/g, 'will not'], [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'],
    [/\b(do|does|did|is|are|was|were|have|has|had|would|could|should)n't\b/g, '$1 not']
  ];
  function normalizeAnswer(str) {
    let t = String(str == null ? '' : str).toLowerCase()
      .replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”()]+/g, ' ').replace(/\s+/g, ' ').trim();
    CONTRACTIONS.forEach(([re, rep]) => { t = t.replace(re, rep); });
    return t;
  }
  function answerMatches(typed, answers) {
    const t = normalizeAnswer(typed);
    return t !== '' && (answers || []).some(a => normalizeAnswer(a) === t);
  }
  // Junta partes de uma frase sem deixar espaço antes de vírgula ou ponto.
  function joinSentence(...parts) {
    return parts.filter(x => x != null && String(x).trim() !== '').join(' ')
      .replace(/\s+([,.!?;:])/g, '$1').replace(/\s+/g, ' ').trim();
  }

  // ===================== RECOMEÇAR O CADERNO =====================
  // Zera o histórico e o progresso e mantém a estrutura (disciplinas, calendário, hábitos, ramos, aparência).
  // opts: { conhecimento: apaga Arcabouço, Estante e Trajetória; sonhos: apaga sonhos e imagens;
  //         frases: apaga as frases de quem estou me tornando; modelo: objeto com o modelo inicial a acrescentar }
  function resetNotebook(st, opts = {}, todayBr, now = Date.now()) {
    const s = JSON.parse(JSON.stringify(st || {}));
    s.plannerHistory = [];
    s.dailyActivityLog = {};
    s.habitLog = {};
    s.reviewArchive = [];
    s.selfWritings = {};
    s.inboxItems = [];
    s.tombstones = {};
    s.lastSeenDate = todayBr;
    s.routedPostits = Object.fromEntries(Object.keys(s.routedPostits || {}).map(k => [k, []]));
    const dl = s.dailyLog || {};
    s.dailyLog = { ...dl, date: todayBr, lastAutoCheckinDate: '', completedMinutes: 0, reflection: '', minimumDayMode: false,
      topPriorities: [1, 2, 3].map(i => ({ id: 'prio-' + i, text: '', done: false })),
      shutdown: { accomplishedToday: '', tomorrowPriority1: '' } };
    if (s.weeklyPlan) {
      s.weeklyPlan.generalChecks = (s.weeklyPlan.generalChecks || []).map(c => ({ ...c, done: false }));
      s.weeklyPlan.weeklyReview = { wins: '', adjustments: '' };
      s.weeklyPlan.monthlyReview = { wins: '', adjustments: '' };
    }
    s.plannerGoals = (s.plannerGoals || []).map(g => ({ ...g, progress: 0, planned: 0, reviewed: 0, reviewNote: '', statusTag: 'Não iniciado' }));
    s.generalDeadlines = (s.generalDeadlines || []).filter(g => !g.done).map(g => ({ ...g, nextStep: '' }));
    s.quadCourses = (s.quadCourses || []).map(c => ({ ...c, absences: 0, absenceLogs: [], studyBlocks: [],
      assessments: (c.assessments || []).map(a => ({ ...a, score: '' })),
      bibliography: (c.bibliography || []).map(b => ({ ...b, status: 'pendente', notes: '' })),
      activities: (c.activities || []).map(a => ({ ...a, status: 'pendente', subtasks: (a.subtasks || []).map(x => ({ ...x, done: false, spentMinutes: 0 })) })) }));
    const eng = s.english || {};
    const prefs = (eng.track && eng.track.prefs) || {};
    s.english = { ...eng, streakDays: 0, todayMinutes: 0, completedTodayDate: '', mistakes: [],
      track: { prefs, done: {}, answers: {}, labs: {}, marcos: {}, weekend: {}, mini: {} } };
    const self = s.self || {};
    s.self = { ...self, monthly: {}, letters: {}, affirmations: opts.frases ? [] : (self.affirmations || []).filter(a => !a.archived) };
    if (opts.conhecimento) { s.arcabouco = []; s.freeConsumption = []; s.trajectory = []; }
    if (opts.sonhos) { s.dreams = []; s.boardImages = []; s.dreamImages = {}; }
    else s.dreams = (s.dreams || []).map(d => d.status === 'realizado' ? d : { ...d, status: 'sonhando' });
    // modelo inicial: acrescenta o que ainda não existe (pelo id), sem duplicar
    const m = opts.modelo;
    if (m) {
      const addById = (list, items) => { const have = new Set((list || []).map(x => x && x.id)); return [...(list || []), ...(items || []).filter(x => !have.has(x.id))]; };
      s.habits = addById(s.habits, m.habits);
      s.self.affirmations = addById(s.self.affirmations, m.affirmations);
      s.dreams = addById(m.dreams, s.dreams);
      s.plannerGoals = addById(m.goals, s.plannerGoals);
      if (s.weeklyPlan) s.weeklyPlan.generalChecks = addById(s.weeklyPlan.generalChecks, m.weeklyChecks);
    }
    s.meta = { ...(s.meta || {}), resetAt: now, updatedAt: now };
    return s;
  }

  // ===================== IDENTIDADE =====================
  // Afirmação do dia: gira entre as afirmações ativas, uma por dia, sempre a mesma no mesmo dia.
  function dayIndex(br) { const d = parseBr(br); return d ? Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) : 0; }
  function pickForDay(list, br, offset = 0) {
    if (!list || !list.length) return null;
    const i = ((dayIndex(br) + offset) % list.length + list.length) % list.length;
    return list[i];
  }
  // Evidências: dias, nos últimos 7 até hoje, em que um hábito ligado à afirmação foi marcado (e escritas, se ligadas).
  function selfEvidence(aff, habitLog, writings, todayBr) {
    const out = {};
    const t = parseBr(todayBr);
    if (!aff || !t) return { total: 0, by: out };
    for (let i = 0; i < 7; i++) {
      const d = formatBr(addDays(t, -i));
      (aff.habits || []).forEach(h => {
        if (h === 'escrita') { if (writings && writings[d] && String(writings[d].text || '').trim()) out[h] = (out[h] || 0) + 1; }
        else if ((habitLog && habitLog[d] || []).includes(h)) out[h] = (out[h] || 0) + 1;
      });
    }
    return { total: Object.values(out).reduce((a, b) => a + b, 0), by: out };
  }
  // inclinação leve e estável de cada recorte do quadro (entre -2° e 2°): sempre a mesma para o mesmo sonho
  function seededTilt(id) { const h = parseInt(hashString(String(id)).split('-')[1], 16) || 0; return Math.round(((h % 400) / 100 - 2) * 10) / 10; }
  function wordCount(text) { return (String(text || '').trim().match(/\S+/g) || []).length; }

  // ===================== SONHOS E LEMBRANÇAS =====================
  // Sonho do dia: entre os não realizados com próximo passo (os deste ano aparecem duas vezes mais).
  function dreamForDay(dreams, br) {
    const pool = [];
    (dreams || []).filter(d => d && d.status !== 'realizado' && String(d.title || '').trim()).forEach(d => {
      pool.push(d);
      if (d.horizon === 'ano') pool.push(d);
    });
    const withStep = pool.filter(d => String(d.step || '').trim());
    return pickForDay(withStep.length ? withStep : pool, br);
  }
  // Lembranças: o que aconteceu exatamente 1 mês, 6 meses ou 1 ano antes de hoje.
  // sources: { writings: {data: {text}}, history: [{date, note}], arcabouco: [{date, title}], dreams: [{realizedAt, title}] }
  const MEMORY_OFFSETS = [[365, 'Há um ano'], [182, 'Há seis meses'], [30, 'Há um mês']];
  function memoriesFor(todayBr, src) {
    const t = parseBr(todayBr);
    if (!t) return [];
    const out = [];
    MEMORY_OFFSETS.forEach(([days, label]) => {
      const d = formatBr(addDays(t, -days));
      const w = src.writings && src.writings[d];
      if (w && String(w.text || '').trim()) out.push({ when: label, date: d, kind: 'escrita', text: w.text, q: w.q || '' });
      (src.history || []).filter(h => h && h.date === d && String(h.note || '').trim()).forEach(h => out.push({ when: label, date: d, kind: 'linha', text: h.note }));
      (src.dreams || []).filter(x => x && x.realizedAt === d).forEach(x => out.push({ when: label, date: d, kind: 'sonho', text: x.title }));
      (src.arcabouco || []).filter(a => a && a.date === d && String(a.title || '').trim()).slice(0, 1).forEach(a => out.push({ when: label, date: d, kind: 'arcabouco', text: a.title }));
    });
    return out;
  }

  // ===================== PRAZOS SEM PÂNICO =====================
  // Texto neutro para a distância até o prazo, e um tom só quando importa (perto ou passado).
  function dueLabel(diff) {
    if (diff === 0) return 'hoje';
    if (diff === 1) return 'amanhã';
    if (diff > 1) return `em ${diff} dias`;
    if (diff === -1) return 'era ontem';
    return `era há ${-diff} dias`;
  }
  function dueTone(diff) { return diff < 0 ? 'passou' : diff <= 2 ? 'perto' : 'tranquilo'; }
  // Dias entre duas datas DD/MM/AAAA (b - a)
  // Formação EAD: a plataforma exige um acesso a cada N dias para não perder a matrícula.
  // Conta a partir do último acesso registrado; o prazo é o último dia em que o acesso ainda vale.
  function accessStatus(f, todayBr) {
    const every = Math.max(1, Number(f && f.accessEvery) || 15);
    const last = parseBr(f && f.lastAccess);
    if (!last) return { unknown: true, every };
    const due = formatBr(addDays(last, every));
    const left = daysBetween(todayBr, due);
    const sinceLast = daysBetween(f.lastAccess, todayBr);
    const tone = left < 0 ? 'passou' : left <= 2 ? 'urgente' : left <= 5 ? 'perto' : 'tranquilo';
    return { every, due, left, sinceLast, tone, accessedToday: sinceLast === 0 };
  }
  function newFormacao() {
    return { id: 'form-edpop', title: 'Formação em Educação Popular (EAD)', url: '', accessEvery: 15, lastAccess: '', accessLog: [],
      totalHours: 80, modules: 5,
      units: Array.from({ length: 8 }, (_, i) => ({ id: 'form-edpop-u' + (i + 1), title: 'Unidade ' + (i + 1), hours: 10, done: false })) };
  }
  function courseHours(f) {
    const units = (f && f.units) || [];
    const total = Number(f && f.totalHours) || units.reduce((a, u) => a + (Number(u.hours) || 0), 0);
    const done = units.filter(u => u.done).reduce((a, u) => a + (Number(u.hours) || 0), 0);
    return { total, done, units: units.length, unitsDone: units.filter(u => u.done).length };
  }
  function daysBetween(a, b) {
    const x = parseBr(a), y = parseBr(b);
    return x && y ? Math.round((y - x) / 86400000) : null;
  }

  // ===================== INGLÊS: trilha do ano =====================
  // Embaralhamento estável: a mesma frase sempre aparece na mesma ordem embaralhada.
  function seededShuffle(arr, seed) {
    const a = arr.slice();
    let h = parseInt(hashString(String(seed)).split('-')[1], 16) || 1;
    const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // Peças para montar a frase: sem pontuação e sem a maiúscula do começo (que entregaria a primeira palavra).
  function sentenceChips(en, seed) {
    const words = String(en || '').replace(/[.,!?;:"“”]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (words.length && !/^I('|$)/.test(words[0])) words[0] = words[0].charAt(0).toLowerCase() + words[0].slice(1);
    let out = seededShuffle(words, seed || en);
    if (out.length > 2 && out.join(' ') === words.join(' ')) out = out.slice(1).concat(out[0]);
    return out;
  }
  // As sessões da semana. counts = quantos itens a semana tem; minutes = 15, 20 ou 25.
  // 15 min: o essencial. 20 min: + dizer as frases de memória. 25 min: + revisão do Caderno de Erros todo dia.
  const TRACK_SESSIONS = ['Entender', 'Montar', 'Transformar', 'Traduzir', 'Produzir'];
  function trackSessionPlan(counts, s, minutes = 20) {
    const c = { frases: 0, montar: 0, transformar: 0, traduzir: 0, lab: 0, molde: false, ...(counts || {}) };
    const range = (type, from, to) => { const o = []; for (let i = from; i < Math.min(to, c[type]); i++) o.push({ type, idx: i }); return o; };
    let steps;
    if (s === 0) steps = [...(c.molde ? [{ type: 'molde' }] : []), { type: 'ouvir' }, ...range('montar', 0, 1)];
    else if (s === 1) steps = [...range('montar', 1, 99), ...range('transformar', 0, 1)];
    else if (s === 2) steps = [...range('transformar', 1, 99), ...range('traduzir', 0, 1)];
    else if (s === 3) steps = [...range('traduzir', 1, 99)];
    else steps = [...range('lab', 0, 99)];
    if (minutes >= 20 && s >= 1) steps.push({ type: 'lembrar' });
    if (minutes >= 25 || s === 3) steps.push({ type: 'erros' });
    return steps;
  }
  // Quantas sessões já deveriam estar feitas hoje (5 por semana, de segunda a sexta), a partir do início da trilha.
  function trackPlannedSessions(startBr, today = new Date(), totalWeeks = 48) {
    const start = parseBr(startBr);
    if (!start) return 0;
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const days = Math.round((t - start) / 86400000);
    if (days < 0) return 0;
    const week = Math.floor(days / 7), dow = days % 7; // 0 = segunda
    return Math.min(totalWeeks * 5, week * 5 + Math.min(dow + 1, 5));
  }
  // Primeira sessão ainda não feita. done = { 'semana-sessão': {...} }
  function trackNextSession(done, totalWeeks = 48) {
    for (let w = 0; w < totalWeeks; w++) for (let s = 0; s < 5; s++) if (!(done && done[w + '-' + s])) return { week: w, session: s };
    return null;
  }
  // Eventos de inglês para a agenda: sessão diária (seg a sex) e o tema de cada semana na segunda-feira.
  function trackEvents(track, prefs) {
    const p = { start: '04/01/2027', time: '07:00', minutes: 20, ...(prefs || {}) };
    const start = parseBr(p.start);
    if (!start || !Array.isArray(track) || !track.length) return [];
    const endDay = addDays(start, track.length * 7 - 1);
    const [hh, mm] = String(p.time || '07:00').split(':').map(Number);
    const endMin = hh * 60 + mm + Number(p.minutes || 20);
    const endTime = pad(Math.floor(endMin / 60) % 24) + ':' + pad(endMin % 60);
    const ev = [{
      uid: 'ingles-sessao', title: `Inglês • ${p.minutes} min`, date: formatBr(start),
      startTime: p.time, endTime, category: 'Inglês', alarm: '-PT5M',
      rrule: `FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;UNTIL=${ymdStr(endDay)}T235959`,
      description: 'Sessão da trilha de inglês no Objeto Memória: abra o app em Hoje ou Inglês.'
    }];
    track.forEach((w, i) => {
      const label = w.kind === 'revisao' ? w.tema : `Semana ${w.n}: ${w.tema}`;
      ev.push({ uid: `ingles-semana-${i + 1}`, title: `Inglês • ${label}`, date: formatBr(addDays(start, i * 7)),
        category: 'Inglês', alarm: false, description: [w.estrutura, w.intro].filter(Boolean).join('\n\n') });
      if (w.marco) ev.push({ uid: `ingles-marco-${i + 1}`, title: 'Inglês • Marco: gravar 1 minuto', date: formatBr(addDays(start, i * 7 + 4)),
        category: 'Inglês', description: w.marco });
    });
    return ev;
  }

  // ===================== INGLÊS: escolha da voz =====================
  // Nota para cada voz do aparelho: só inglês; vozes femininas conhecidas e "naturais/neurais" sobem;
  // vozes masculinas, infantis e de efeito (Bells, Whisper...) ficam de fora.
  const FEMALE_VOICES = /\b(ava|emma|jenny|aria|michelle|sonia|libby|natasha|clara|emily|molly|leah|luna|samantha|allison|zoe|karen|moira|tessa|fiona|martha|serena|kate|stephanie|susan|nicky|victoria|hazel|zira|catherine|heather|kendra|kimberly|salli|joanna|ivy|amy|olivia|ruth|danielle|female|google us english)\b/;
  const MALE_VOICES = /\b(male|man|daniel|alex|fred|tom|aaron|arthur|gordon|lee|oliver|rishi|evan|nathan|ralph|david|mark|james|george|ryan|guy|andrew|brian|christopher|eric|roger|steffan|thomas|william|liam|davis|jason|tony|eddy|reed|rocko|grandpa|junior|albert|matthew|joey|justin|kevin|brandon|noah|connor|elliot|ethan|william|russell|richard|sean|mitchell|prabhat|ravi)\b/;
  const CHILD_OR_EFFECT = /\b(ana|maisie|bells|bubbles|whisper|zarvox|superstar|trinoids|organ|jester|cellos|boing|wobble|bad news|good news|princess|grandma|shelley|sandy|flo|kathy|espeak|festival|novelty)\b/;
  function scoreFemaleVoice(voice) {
    const name = String((voice && voice.name) || '').toLowerCase();
    const lang = String((voice && voice.lang) || '').toLowerCase().replace('_', '-');
    if (!lang.startsWith('en')) return -100;
    if (MALE_VOICES.test(name)) return -80;
    if (CHILD_OR_EFFECT.test(name)) return -70;
    let score = 0;
    if (FEMALE_VOICES.test(name)) score += 40;
    if (/natural|neural/.test(name)) score += 60;
    else if (/online/.test(name)) score += 30;
    if (/premium/.test(name)) score += 55;
    else if (/enhanced/.test(name)) score += 45;
    if (lang === 'en-us') score += 14;
    else if (/^en-(gb|au|ie|ca|nz)/.test(lang)) score += 10;
    // as mais naturais, quando existem no aparelho
    if (/\bava\b/.test(name)) score += 12;
    if (/\b(jenny|emma)\b/.test(name)) score += 10;
    if (/\b(aria|samantha|zoe|allison)\b/.test(name)) score += 7;
    if (/google us english|google uk english female/.test(name)) score += 6;
    if (voice && voice.localService === false) score += 3;
    return score;
  }

  return { accessStatus, courseHours, newFormacao, normalizeAnswer, answerMatches, joinSentence, scoreFemaleVoice,
           resetNotebook, dueLabel, dueTone, daysBetween, dreamForDay, memoriesFor, DREAM_BRANCH, IMAGES_FILE, seededTilt, pickForDay, selfEvidence, wordCount, SELF_BRANCH,
           seededShuffle, sentenceChips, TRACK_SESSIONS, trackSessionPlan, trackPlannedSessions, trackNextSession, trackEvents,
           parseBr, formatBr, addDays, normalizeBr, SR_INTERVALS, srSchedule, srIsDue,
           parseDurationMin, pomodoroNext, remainingSeconds, fmtClock, rollDay,
           stableStringify, mergeStates, yearStats, parseSchedule, tpiCredits,
           buildIcs, classEvents, isEncrypted, encryptJson, decryptJson,
           SCHEMA_VERSION, migrate, stampChanges, mergeValue, pruneTombstones,
           CLOUD_CORE, splitForCloud, joinFromCloud, isCloudFile, hashString };
})();
// </OM-LOGIC>
