/* Objeto Memória • Inglês: trilha de 2027
   48 semanas (40 de conteúdo + 8 de revisão), 5 sessões por semana (segunda a sexta).
   Cada sessão tem um foco: Entender, Montar, Transformar, Traduzir, Produzir.
   O progresso fica em state.english.track e é somado entre aparelhos (nada se perde na sincronização). */

const TRACK_DEFAULT_PREFS = { start: '04/01/2027', minutes: 20, time: '07:00', weekend: true };
const TRACK_WEEKS = TRILHA_INGLES.length;

// Estado só da tela (não vai para o armazenamento)
const engUi = { week: null, session: null, chips: {}, show: {}, pt: false };

function getTrack() {
  state.english = state.english || {};
  const t = state.english.track = state.english.track || {};
  t.prefs = { ...TRACK_DEFAULT_PREFS, ...(t.prefs || {}) };
  ['done', 'answers', 'labs', 'marcos', 'weekend', 'mini'].forEach(k => { if (!t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {}; });
  return t;
}

function trackStatus() {
  const t = getTrack();
  const doneKeys = Object.keys(t.done).filter(k => /^\d+-[0-4]$/.test(k));
  const planned = OM.trackPlannedSessions(t.prefs.start, new Date(), TRACK_WEEKS);
  const next = OM.trackNextSession(t.done, TRACK_WEEKS);
  const start = OM.parseBr(t.prefs.start);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const beforeStart = Boolean(start && today < start);
  const diff = doneKeys.length - planned;
  const todayDone = Object.values(t.done).some(d => d && d.date === getTodaySlashDate());
  // sem contagem de atraso: a trilha mostra só o que já foi feito e a próxima sessão
  const todayMini = Boolean(t.mini && t.mini[getTodaySlashDate()]);
  let text;
  if (!next) text = 'Trilha completa. Parabéns!';
  else if (todayDone) text = 'Sessão de hoje feita.';
  else if (todayMini) text = 'Hoje você já fez um pedaço. Conta.';
  else if (beforeStart) text = `Começa em ${t.prefs.start}. O que fizer antes já vale.`;
  else text = 'Uma sessão por vez, de onde você parou.';
  const monthKey = getTodaySlashDate().slice(3);
  const monthDays = new Set([...Object.values(t.done).map(d => d && d.date), ...Object.keys(t.mini)].filter(d => d && d.slice(3) === monthKey)).size;
  return { t, done: doneKeys.length, planned, next, diff, beforeStart, todayDone, todayMini, text, monthDays,
           minutes: Object.values(t.done).reduce((a, d) => a + (Number(d && d.min) || 0), 0)
                  + Object.values(t.mini).reduce((a, m) => a + (Number(m) || 0), 0) };
}

function weekLabel(w, i) {
  return w.kind === 'revisao' ? w.tema : `Semana ${w.n}: ${w.tema}`;
}
function trackCounts(w) {
  return { frases: w.frases.length, montar: w.montar.length, transformar: w.transformar.length,
           traduzir: w.traduzir.length, lab: w.lab.length, molde: Boolean(w.molde) };
}
function currentEngView() {
  const st = trackStatus();
  const nx = st.next || { week: TRACK_WEEKS - 1, session: 4 };
  const week = engUi.week == null ? nx.week : engUi.week;
  const session = engUi.session == null ? (week === nx.week ? nx.session : 0) : engUi.session;
  return { st, week, session };
}

// ===================== TELA =====================
function renderInglesView() {
  const { st, week, session } = currentEngView();
  const t = st.t;
  const w = TRILHA_INGLES[week];
  const fase = TRILHA_FASES.find(f => f.n === w.fase) || TRILHA_FASES[0];
  if (!timerRunning && timerSeconds % 60 === 0) timerSeconds = Number(t.prefs.minutes) * 60;
  const mins = OM.fmtClock(timerSeconds);
  const pct = Math.round((st.done / (TRACK_WEEKS * 5)) * 100);
  const weekDone = s => Boolean(t.done[`${week}-${s}`]);
  const isWeekend = session === 5;
  const key = isWeekend ? `${week}-fds` : `${week}-${session}`;
  const sessionDone = Boolean(t.done[key]);
  const steps = isWeekend ? null : OM.trackSessionPlan(trackCounts(w), session, Number(t.prefs.minutes));
  const mistakes = state.english.mistakes || [];
  const activeMistakes = mistakes.filter(m => !m.mastered);
  const focus = Boolean(engUi.focus);

  return `
    <div class="drawer-card p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="editorial-mono text-[10.5px] uppercase text-olive font-semibold">${focus ? `Foco • ${escapeXml(w.kind === 'revisao' ? 'Revisão' : 'Semana ' + w.n)} • ${escapeXml(isWeekend ? 'Fim de semana' : OM.TRACK_SESSIONS[session])}` : `Trilha 2027 • Fase ${fase.n}: ${escapeXml(fase.nome)}`}</span>
        <div class="flex items-center gap-2 editorial-mono text-xs">
          <span id="timerDisplay" class="keep-mono tabular-nums font-semibold text-ink">${mins}</span>
          <button type="button" onclick="toggleStudyTimer()" class="tactile-btn px-3 py-1 rounded-full bg-cream border border-sand hover:border-olive">${timerRunning ? 'Pausar' : '▶ ' + t.prefs.minutes + 'm'}</button>
        </div>
      </div>

      ${focus ? '' : `
      <div class="space-y-1.5">
        <div class="flex items-baseline justify-between gap-2 text-[11px]">
          <span class="text-muted">${st.done} de ${TRACK_WEEKS * 5} sessões • ${escapeXml(st.text)}</span>
          <span class="editorial-mono text-[10.5px] text-olive font-semibold">${pct}%</span>
        </div>
        <div class="w-full h-2 rounded-full bg-cream overflow-hidden border border-sand/60"><div class="h-full rounded-full bg-olive" style="width:${pct}%"></div></div>
      </div>

      ${renderEnglishVoiceBarHtml()}

      <div class="flex items-center gap-1.5">
        <button type="button" onclick="engGoWeek(${week - 1})" ${week === 0 ? 'disabled' : ''} aria-label="Semana anterior" class="shrink-0 w-8 h-8 rounded-full bg-cream border border-sand text-sm disabled:opacity-30">‹</button>
        <select onchange="engGoWeek(Number(this.value))" aria-label="Escolher semana" class="min-w-0 flex-1 px-2.5 py-1.5 rounded-xl bg-paper border border-sand text-xs text-ink">
          ${TRILHA_INGLES.map((x, i) => {
            const n = [0, 1, 2, 3, 4].filter(s => t.done[`${i}-${s}`]).length;
            return `<option value="${i}" ${i === week ? 'selected' : ''}>${n === 5 ? '✓ ' : ''}${escapeXml(weekLabel(x, i))}</option>`;
          }).join('')}
        </select>
        <button type="button" onclick="engGoWeek(${week + 1})" ${week >= TRACK_WEEKS - 1 ? 'disabled' : ''} aria-label="Próxima semana" class="shrink-0 w-8 h-8 rounded-full bg-cream border border-sand text-sm disabled:opacity-30">›</button>
      </div>
      `}

      <div>
        <h3 class="editorial-serif text-2xl sm:text-3xl font-semibold text-ink leading-tight">${escapeXml(w.kind === 'revisao' ? w.tema : w.tema)}</h3>
        <p class="text-xs text-muted mt-0.5">${escapeXml(w.kind === 'revisao' ? 'Mistura das últimas cinco semanas' : w.estrutura)} • ${OM.formatBr(OM.addDays(OM.parseBr(t.prefs.start) || new Date(), week * 7))}</p>
      </div>

      ${focus ? '' : `<div class="grid grid-cols-5 ${t.prefs.weekend ? 'sm:grid-cols-6' : ''} gap-1.5" role="tablist" data-swipe-tabs>
        ${OM.TRACK_SESSIONS.map((name, s) => `
          <button type="button" role="tab" aria-selected="${s === session}" onclick="engGoSession(${s})"
            class="tactile-btn py-1.5 px-1 rounded-xl border text-center ${s === session ? 'bg-olive text-cream border-olive' : weekDone(s) ? 'bg-olive/10 text-ink border-olive/40' : 'bg-cream/70 text-ink border-sand'}">
            <div class="editorial-mono text-[10px] font-semibold">${['Seg', 'Ter', 'Qua', 'Qui', 'Sex'][s]} ${weekDone(s) ? '✓' : ''}</div>
            <div class="text-[10px] truncate ${s === session ? 'text-cream/90' : 'text-muted'}" title="${name}">${name === 'Transformar' ? '<span class="sm:hidden">Transf.</span><span class="hidden sm:inline">Transformar</span>' : name}</div>
          </button>`).join('')}
        ${t.prefs.weekend ? `
          <button type="button" role="tab" aria-selected="${isWeekend}" onclick="engGoSession(5)"
            class="tactile-btn col-span-5 sm:col-span-1 py-1.5 px-1 rounded-xl border border-dashed text-center ${isWeekend ? 'bg-ochre text-cream border-ochre' : t.done[`${week}-fds`] ? 'bg-ochre/10 text-ink border-ochre/50' : 'bg-cream/70 text-ink border-sand'}">
            <div class="editorial-mono text-[10px] font-semibold">Fim de semana ${t.done[`${week}-fds`] ? '✓' : ''}</div>
            <div class="text-[10px] ${isWeekend ? 'text-cream/90' : 'text-muted'}">opcional</div>
          </button>` : ''}
      </div>`}

      ${isWeekend ? renderWeekendSessionHtml(w, week) : `
        <p class="text-[11px] text-muted leading-relaxed">${sessionGuide(session, t.prefs.minutes)}</p>
        ${session > 0 && w.molde ? renderMoldeHtml(w, true) : ''}
        ${session === 0 && w.kind === 'conteudo' && ![1, 2, 3, 4].some(s => t.done[`${week}-${s}`]) ? renderQuickTestHtml(w, week) : ''}
        ${steps.map((step, i) => renderTrackStepHtml(w, week, step, i + 1)).join('')}
        ${session === 4 && w.marco ? renderMarcoHtml(w, week) : ''}
      `}

      <button type="button" onclick="engCompleteSession()" class="tactile-btn w-full py-3 rounded-full ${sessionDone ? 'bg-olive' : 'bg-ink'} text-cream editorial-mono text-xs font-semibold">
        ${sessionDone ? `✓ Sessão concluída em ${escapeXml(t.done[key].date)}` : isWeekend ? 'Concluir revisão do fim de semana' : `Concluir sessão (${t.prefs.minutes} min)`}
      </button>
      ${!sessionDone && !st.todayDone && !st.todayMini && !isWeekend ? `
        <button type="button" onclick="engMini()" class="w-full -mt-1 py-2 rounded-full bg-paper border border-sand editorial-mono text-[10.5px] text-ink">Fiz só um pedaço hoje (conta 5 min)</button>
        <p class="text-[10.5px] text-muted text-center -mt-1">O que ficou continua aqui amanhã, exatamente onde parou.</p>` : ''}
    </div>

    ${focus ? `<button type="button" onclick="engUi.focus = false; rerenderEnglish()" class="w-full py-2 editorial-mono text-[10.5px] text-muted underline">Sair do foco e ver a trilha inteira</button>` : `
    ${renderMistakesCardHtml(mistakes, activeMistakes)}
    ${renderTrackSettingsHtml(t)}`}
  `;
}

function sessionGuide(s, minutes) {
  const mic = canListen() ? ' Toque no microfone para dizer a frase em vez de escrever: falar é o objetivo.' : '';
  const base = [
    'Hoje é para entender a estrutura: leia o molde, ouça as frases e repita em voz alta junto com a voz (duas vezes cada).',
    'Monte as frases tocando nas palavras na ordem certa. Depois de acertar, ouça e repita em voz alta.',
    'Transforme as frases: é aqui que a estrutura começa a sair sem pensar. Escreva e fale em voz alta.',
    'Traduza do português sem olhar o molde. Se sua frase for diferente da prevista, compare e decida você mesma.',
    'Produza frases suas, sobre a sua vida. Escreva, leia em voz alta e, se quiser, copie para o Claude corrigir.'
  ][s];
  return base + (s === 2 || s === 3 ? mic : '') + (minutes >= 20 && s > 0 ? ' No fim, diga de memória as frases da semana.' : '');
}

function renderMoldeHtml(w, compact) {
  if (!w.molde) return '';
  const blocks = `
    <div class="flex flex-wrap items-center gap-1.5 editorial-mono text-xs">
      <span class="px-2.5 py-1 rounded-lg bg-olive/15 text-olive font-semibold">${escapeXml(w.molde.action)}</span>
      <span class="px-2.5 py-1 rounded-lg bg-cream border border-sand text-ink">${escapeXml(w.molde.verb)}</span>
      <span class="px-2.5 py-1 rounded-lg bg-terracotta/15 text-terracotta font-semibold">${escapeXml(w.molde.connector)}</span>
      <span class="px-2.5 py-1 rounded-lg bg-cream border border-sand text-ink">${escapeXml(w.molde.reason)}</span>
    </div>`;
  if (compact) return `
    <details class="p-3 rounded-2xl bg-cream/50 border border-sand">
      <summary class="cursor-pointer editorial-mono text-[10.5px] uppercase tracking-wider text-slateBlue font-semibold">Rever o molde da semana</summary>
      <div class="mt-2.5 space-y-2">${blocks}<p class="text-xs text-ink">${escapeXml(w.exemplo.en)}</p><p class="text-[11px] text-terracotta">⚠ ${escapeXml(w.armadilha)}</p></div>
    </details>`;
  return `
    <div class="p-4 rounded-2xl bg-paper border border-sand space-y-3">
      <div class="flex items-center justify-between gap-2">
        <span class="editorial-mono text-[10px] uppercase tracking-wider text-slateBlue font-semibold">Molde da semana</span>
        <button type="button" data-say="${escapeXml(w.exemplo.en)}" onclick="speakEnglishText(this.dataset.say)" class="shrink-0 px-2.5 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] inline-flex items-center gap-1">${getAudioIconSvg()}<span>Ouvir</span></button>
      </div>
      <p class="text-xs text-ink/90 leading-relaxed">${escapeXml(w.intro)}</p>
      ${blocks}
      <div class="p-3 rounded-xl bg-cream/60 border border-sand text-xs space-y-0.5">
        <p class="font-medium text-ink">${escapeXml(w.exemplo.en)}</p>
        <p class="text-muted italic">${escapeXml(w.exemplo.pt)}</p>
      </div>
      <p class="text-[11px] text-terracotta leading-snug">⚠ ${escapeXml(w.armadilha)}</p>
    </div>`;
}

function stepShell(n, title, color, inner) {
  return `
    <div class="p-4 rounded-2xl bg-cream/55 border border-sand space-y-2.5">
      <span class="editorial-mono text-[10px] uppercase tracking-wider ${color} font-semibold">${n}. ${title}</span>
      ${inner}
    </div>`;
}

function renderTrackStepHtml(w, week, step, n) {
  const t = getTrack();
  if (step.type === 'molde') return w.molde ? renderMoldeHtml(w, false) : stepShell(n, 'A semana', 'text-slateBlue', `<p class="text-xs text-ink/90">${escapeXml(w.intro)}</p>`);
  if (step.type === 'ouvir') {
    const all = w.frases.map(f => f.en).join(' ');
    return stepShell(n, 'Ouvir e repetir', 'text-olive', `
      <div class="flex flex-wrap gap-1.5">
        <button type="button" data-say="${escapeXml(all)}" onclick="speakEnglishText(this.dataset.say)" class="tactile-btn px-3 py-1 rounded-full bg-olive text-cream editorial-mono text-[10.5px] inline-flex items-center gap-1">${getAudioIconSvg()}<span>Ouvir tudo</span></button>
        <button type="button" onclick="engTogglePt()" class="tactile-btn px-3 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10.5px]">${engUi.pt ? 'Ocultar tradução' : 'Ver tradução'}</button>
      </div>
      <div class="space-y-1">
        ${w.frases.map(f => `
          <button type="button" data-say="${escapeXml(f.en)}" onclick="speakEnglishText(this.dataset.say)" class="w-full text-left p-2 rounded-xl hover:bg-paper/80 flex items-start justify-between gap-2">
            <span class="min-w-0"><span class="block text-sm text-ink leading-relaxed">${escapeXml(f.en)}</span>${engUi.pt ? `<span class="block text-[11px] text-muted italic">${escapeXml(f.pt)}</span>` : ''}</span>
            <span class="text-olive shrink-0 pt-1">${getAudioIconSvg()}</span>
          </button>`).join('')}
      </div>`);
  }
  if (step.type === 'montar') return renderMontarHtml(w.montar[step.idx], n, t);
  if (step.type === 'transformar') {
    const it = w.transformar[step.idx];
    return renderTypedHtml(it, n, 'Transformar', 'text-ochre', `
      <p class="text-[11px] text-muted">${escapeXml(it.instr)}</p>
      <p class="text-sm text-ink">${escapeXml(it.base)}</p>`, 'transformar', t);
  }
  if (step.type === 'traduzir') {
    const it = w.traduzir[step.idx];
    return renderTypedHtml(it, n, 'Traduzir', 'text-plum', `<p class="text-sm text-ink">${escapeXml(it.pt)}</p>`, 'traduzir', t);
  }
  if (step.type === 'lembrar') return renderRecallHtml(w, n, w.frases);
  if (step.type === 'erros') return renderDueMistakesHtml(n);
  if (step.type === 'lab') {
    const k = `${week}-${step.idx}`;
    const val = t.labs[k] || '';
    const isLast = step.idx === w.lab.length - 1;
    return stepShell(n, 'Sua frase', 'text-plum', `
      <p class="text-xs text-ink">${escapeXml(w.lab[step.idx])}</p>
      <textarea id="engLab-${k}" rows="2" oninput="engLab('${k}', this.value)" placeholder="Escreva em inglês, do seu jeito..." style="field-sizing: content" class="w-full min-h-[3.5rem] px-3 py-2 rounded-xl bg-paper border border-sand text-sm text-ink resize-none focus:border-olive focus:outline-none">${escapeXml(val)}</textarea>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" onclick="speakEnglishText(document.getElementById('engLab-${k}').value)" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] inline-flex items-center gap-1">${getAudioIconSvg()}<span>Ouvir</span></button>
        <button type="button" onclick="engLabToArcabouco('${k}')" class="px-2.5 py-1 rounded-full bg-plum/15 text-plum editorial-mono text-[10px]">↗ Arcabouço</button>
        ${isLast ? `<button type="button" onclick="engCopyForClaude(${week})" class="px-2.5 py-1 rounded-full bg-ink text-cream editorial-mono text-[10px]">Copiar para o Claude corrigir</button>` : ''}
      </div>`);
  }
  return '';
}

function resultLine(ans, expected) {
  if (!ans) return '';
  if (ans.ok === true) return `<p class="editorial-mono text-[10.5px] text-olive font-semibold">✓ ${ans.self ? 'Você marcou como certa' : 'Certo'}: ${escapeXml(expected)}</p>`;
  if (ans.ok === false) return `<p class="editorial-mono text-[10.5px] text-terracotta">Forma natural: ${escapeXml(expected)} • foi para o Caderno de Erros</p>`;
  return '';
}

function renderMontarHtml(it, n, t) {
  const ans = t.answers[it.id];
  const all = OM.sentenceChips(it.en, it.id);
  const picked = engUi.chips[it.id] || [];
  const usedIdx = new Set(picked);
  const built = picked.map(i => all[i]).join(' ');
  const finished = ans && ans.ok !== null && ans.ok !== undefined;
  return stepShell(n, 'Montar a frase', 'text-terracotta', `
    <p class="text-xs text-muted italic">${escapeXml(it.pt)}</p>
    ${finished ? `
      <p class="text-sm text-ink font-medium">${escapeXml(it.en)}</p>
      ${resultLine(ans, it.en)}
      <div class="flex gap-1.5">
        <button type="button" data-say="${escapeXml(it.en)}" onclick="speakEnglishText(this.dataset.say)" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] inline-flex items-center gap-1">${getAudioIconSvg()}<span>Ouvir e repetir</span></button>
        <button type="button" onclick="engRedo('${it.id}')" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] text-muted">Refazer</button>
      </div>` : `
      <div class="min-h-[2.5rem] p-2 rounded-xl bg-paper border border-sand text-sm text-ink">${built ? escapeXml(built) : '<span class="text-muted text-xs">Toque nas palavras na ordem certa</span>'}</div>
      <div class="flex flex-wrap gap-1.5">
        ${all.map((w, i) => usedIdx.has(i) ? '' : `<button type="button" onclick="engChip('${it.id}', ${i})" class="tactile-btn px-2.5 py-1 rounded-lg bg-paper border border-sand text-sm text-ink hover:border-olive">${escapeXml(w)}</button>`).join('')}
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" onclick="engCheckMontar('${it.id}')" ${picked.length === all.length ? '' : 'disabled'} class="tactile-btn px-3 py-1 rounded-full bg-olive text-cream editorial-mono text-[10.5px] font-semibold disabled:opacity-40">Conferir</button>
        <button type="button" onclick="engChipUndo('${it.id}')" ${picked.length ? '' : 'disabled'} class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] text-muted disabled:opacity-40">Desfazer</button>
        <button type="button" onclick="engChipReset('${it.id}')" ${picked.length ? '' : 'disabled'} class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] text-muted disabled:opacity-40">Limpar</button>
      </div>`}`);
}

function renderTypedHtml(it, n, title, color, prompt, kind, t) {
  const ans = t.answers[it.id] || {};
  const pending = ans.typed && ans.ok == null;
  const inputId = 'engIn-' + it.id;
  return stepShell(n, title, color, `
    ${prompt}
    <div class="flex gap-1.5">
      <input type="text" id="${inputId}" value="${escapeXml(ans.typed || '')}" autocomplete="off" autocapitalize="sentences" spellcheck="false"
        onkeydown="if(event.key==='Enter') engCheckTyped('${it.id}', '${kind}')"
        placeholder="Em inglês..." class="min-w-0 flex-1 px-3 py-1.5 rounded-xl bg-paper border border-sand text-sm text-ink focus:border-olive focus:outline-none" />
      ${canListen() ? `<button type="button" onclick="engSpeakAnswer('${it.id}', '${kind}')" id="engMic-${it.id}" aria-label="Dizer a frase em voz alta" title="Dizer em voz alta" class="shrink-0 tactile-btn w-10 rounded-xl bg-paper border border-sand text-ink flex items-center justify-center">${MIC_SVG}</button>` : ''}
      <button type="button" onclick="engCheckTyped('${it.id}', '${kind}')" class="shrink-0 tactile-btn px-3 py-1.5 rounded-xl bg-olive text-cream editorial-mono text-[10.5px] font-semibold">Conferir</button>
    </div>
    ${pending ? `
      <div class="p-2.5 rounded-xl bg-paper border border-ochre/50 space-y-2">
        <p class="text-[11px] text-muted">Forma prevista: <strong class="text-ink">${escapeXml(it.answer)}</strong>${it.accept.length ? ` <span class="text-muted">(também vale: ${escapeXml(it.accept.join(' / '))})</span>` : ''}</p>
        <p class="text-[11px] text-muted">A sua está diferente. Diz a mesma coisa de forma natural?</p>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" onclick="engSelfGrade('${it.id}', '${kind}', true)" class="px-3 py-1 rounded-full bg-olive/15 text-olive editorial-mono text-[10.5px] font-semibold">Sim, está certa</button>
          <button type="button" onclick="engSelfGrade('${it.id}', '${kind}', false)" class="px-3 py-1 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[10.5px] font-semibold">Não, errei</button>
        </div>
      </div>` : resultLine(ans, it.answer)}
    ${ans.ok != null ? `<button type="button" data-say="${escapeXml(it.answer)}" onclick="speakEnglishText(this.dataset.say)" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] inline-flex items-center gap-1">${getAudioIconSvg()}<span>Ouvir e repetir</span></button>` : ''}`);
}

function renderRecallHtml(w, n, list) {
  return stepShell(n, 'Dizer de memória', 'text-slateBlue', `
    <p class="text-[11px] text-muted">Leia em português, diga a frase em inglês em voz alta e só depois revele.</p>
    <div class="space-y-1.5">
      ${list.map((f, i) => {
        const k = 'r-' + OM.hashString(f.en);
        const open = engUi.show[k];
        return `
          <div class="p-2.5 rounded-xl bg-paper border border-sand flex items-start justify-between gap-2">
            <div class="min-w-0 text-xs"><p class="text-ink">${escapeXml(f.pt)}</p>${open ? `<p class="text-olive font-medium mt-0.5">${escapeXml(f.en)}</p>` : ''}</div>
            <button type="button" data-say="${escapeXml(f.en)}" onclick="engReveal('${k}', this.dataset.say)" class="shrink-0 px-2.5 py-1 rounded-full ${open ? 'bg-cream border border-sand' : 'bg-slateBlue text-cream'} editorial-mono text-[10px]">${open ? 'Ouvir' : 'Revelar'}</button>
          </div>`;
      }).join('')}
    </div>`);
}

function renderDueMistakesHtml(n) {
  const allDue = (state.english.mistakes || []).filter(m => !m.mastered && OM.srIsDue(m));
  const due = allDue.slice(0, 3); // no máximo 3 por dia: o resto espera, sem acumular na tela
  return stepShell(n, 'Caderno de Erros: revisão de hoje', 'text-terracotta', due.length ? `
    <p class="text-[11px] text-muted">Leia a forma errada, diga a certa em voz alta e marque como foi.${allDue.length > 3 ? ' As outras aparecem nos próximos dias.' : ''}</p>
    ${due.map(m => `
      <div class="p-2.5 rounded-xl bg-paper border border-sand space-y-1.5 text-xs">
        <p class="line-through text-muted">${escapeXml(m.original)}</p>
        <details><summary class="cursor-pointer editorial-mono text-[10px] text-olive">ver a forma natural</summary><p class="font-medium text-ink mt-1">${escapeXml(m.natural)}</p>${m.context ? `<p class="text-[10.5px] text-muted">${escapeXml(m.context)}</p>` : ''}</details>
        <div class="flex gap-1">
          <button type="button" onclick="markMistakeReviewed('${m.id}', 'again')" class="px-2.5 py-1 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[10px] font-semibold">✗ Errei</button>
          <button type="button" onclick="markMistakeReviewed('${m.id}', 'good')" class="px-2.5 py-1 rounded-full bg-olive/15 text-olive editorial-mono text-[10px] font-semibold">✓ Lembrei</button>
          <button type="button" onclick="markMistakeReviewed('${m.id}', 'easy')" class="px-2.5 py-1 rounded-full bg-olive/15 text-olive editorial-mono text-[10px] font-semibold">★ Fácil</button>
        </div>
      </div>`).join('')}` : `<p class="text-xs text-muted">Nada para revisar hoje. Os erros que aparecerem nos exercícios entram aqui sozinhos.</p>`);
}

function renderMarcoHtml(w, week) {
  const t = getTrack();
  const done = t.marcos[week];
  return `
    <div class="p-4 rounded-2xl border-2 border-dashed border-ochre/60 bg-ochre/5 space-y-2">
      <span class="editorial-mono text-[10px] uppercase tracking-wider text-ochre font-semibold">Marco do ano</span>
      <p class="text-xs text-ink leading-relaxed">${escapeXml(w.marco)}</p>
      <p class="text-[10.5px] text-muted">Use o gravador do celular. Guarde as gravações na mesma pasta para comparar.</p>
      <label class="flex items-center gap-2 text-xs text-ink cursor-pointer">
        <input type="checkbox" ${done ? 'checked' : ''} onchange="engMarco(${week}, this.checked)" class="w-4 h-4 accent-olive" /> ${done ? 'Gravado em ' + escapeXml(done) : 'Gravei'}
      </label>
    </div>`;
}

function renderWeekendSessionHtml(w, week) {
  const t = getTrack();
  const prev = TRILHA_INGLES.slice(Math.max(0, week - 3), week + 1).flatMap(x => x.frases.slice(0, 2));
  return `
    <p class="text-[11px] text-muted leading-relaxed">Revisão leve, uns 15 minutos, quando der. Não atrasa nada se ficar para depois.</p>
    ${renderRecallHtml(w, 1, prev)}
    ${renderDueMistakesHtml(2)}
    ${stepShell(3, 'Consumo ativo', 'text-ochre', `
      <p class="text-xs text-ink">Do que você leu, ouviu ou assistiu em inglês esta semana, anote 2 frases que chamaram atenção e escreva 1 frase sua no mesmo molde.</p>
      <textarea rows="3" oninput="engWeekendNote(${week}, this.value)" placeholder="Frase que ouvi: ...&#10;Frase que ouvi: ...&#10;Minha frase: ..." style="field-sizing: content" class="w-full min-h-[5rem] px-3 py-2 rounded-xl bg-paper border border-sand text-sm text-ink resize-none focus:border-olive focus:outline-none">${escapeXml(t.weekend[week] || '')}</textarea>`)}
  `;
}

function renderMistakesCardHtml(mistakes, activeMistakes) {
  return `
    <details class="drawer-card p-4 sm:p-5" ${engUi.errosOpen ? 'open' : ''} ontoggle="engUi.errosOpen = this.open">
      <summary class="cursor-pointer flex flex-wrap items-center justify-between gap-2">
        <span class="editorial-mono text-[10.5px] uppercase tracking-wider text-terracotta font-semibold">${editableLabelHtml('ingles_errors_title', 'Caderno de Erros', 'span')} (${activeMistakes.length} ativos)</span>
        <span class="editorial-mono text-[10px] text-muted">revisão 1 → 3 → 7 → 14 → 30 → 60 dias</span>
      </summary>
      <div class="mt-3 space-y-2">
        ${pageSlice('erros', listPages['erros-dominados'] ? mistakes : activeMistakes, 10).map(m => `
          <div class="p-3 rounded-xl bg-paper border border-sand space-y-2 text-xs ${m.mastered ? 'opacity-60' : ''}">
            <div class="min-w-0">
              <p class="line-through text-muted">${escapeXml(m.original)}</p>
              <p class="font-medium text-ink">${escapeXml(m.natural)}</p>
              ${m.context ? `<p class="text-[10.5px] text-muted mt-0.5">${escapeXml(m.context)}</p>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-1 pt-2 border-t border-sand/60">
              <button type="button" data-say="${escapeXml(m.natural)}" onclick="speakEnglishText(this.dataset.say)" aria-label="Ouvir" class="px-2 py-1 rounded-full bg-cream border border-sand">${getAudioIconSvg()}</button>
              ${m.mastered ? `<button type="button" onclick="markMistakeReviewed('${m.id}')" class="px-2.5 py-1 rounded-full bg-olive text-cream editorial-mono text-[10px] font-semibold">↺ Reabrir</button>` : `<span class="editorial-mono text-[9.5px] text-muted order-last ml-auto">${OM.srIsDue(m) ? 'revisar hoje' : 'próx. ' + escapeXml(m.nextReview || '')}</span><button type="button" title="Errei: volta amanhã" onclick="markMistakeReviewed('${m.id}', 'again')" class="px-2 py-1 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[10px] font-semibold">✗</button><button type="button" title="Lembrei" onclick="markMistakeReviewed('${m.id}', 'good')" class="px-2 py-1 rounded-full bg-olive/15 text-olive editorial-mono text-[10px] font-semibold">✓</button><button type="button" title="Fácil: pula uma caixa" onclick="markMistakeReviewed('${m.id}', 'easy')" class="px-2 py-1 rounded-full bg-olive/15 text-olive editorial-mono text-[10px] font-semibold">★</button>`}
              <button type="button" onclick="promoteMistakeToArcabouco('${m.id}')" title="Enviar ao Arcabouço" class="px-2 py-1 rounded-full bg-plum/15 text-plum editorial-mono text-[10px]">↗</button>
              <button type="button" onclick="removeDailyMistakeEntry('${m.id}')" title="Apagar" class="px-2 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-muted">×</button>
            </div>
          </div>`).join('')}
        ${moreButtonHtml('erros', (listPages['erros-dominados'] ? mistakes : activeMistakes).length, Math.min((listPages['erros-dominados'] ? mistakes : activeMistakes).length, (listPages['erros'] || 1) * 10), 10)}
        ${mistakes.length > activeMistakes.length ? `<button type="button" onclick="listPages['erros-dominados'] = ${listPages['erros-dominados'] ? 0 : 1}; renderDrawerContent('ingles')" class="editorial-mono text-[10.5px] text-muted underline">${listPages['erros-dominados'] ? 'Esconder os dominados' : `Ver também os dominados (${mistakes.length - activeMistakes.length})`}</button>` : ''}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
          <input type="text" id="newMistakeOriginal" placeholder="Como você escreveu ou falou..." class="px-2.5 py-1.5 rounded-lg bg-paper border border-sand text-xs" />
          <div class="flex gap-1.5">
            <input type="text" id="newMistakeNatural" placeholder="Forma natural em inglês..." class="min-w-0 flex-1 px-2.5 py-1.5 rounded-lg bg-paper border border-sand text-xs" />
            <button type="button" onclick="addDailyMistakeEntry()" aria-label="Adicionar ao Caderno de Erros" class="shrink-0 px-3 py-1.5 rounded-lg bg-terracotta text-cream editorial-mono text-[10.5px] font-semibold">+</button>
          </div>
        </div>
      </div>
    </details>`;
}

function renderTrackSettingsHtml(t) {
  const p = t.prefs;
  return `
    <details class="drawer-card p-4 sm:p-5" ${engUi.ritmoOpen ? 'open' : ''} ontoggle="engUi.ritmoOpen = this.open">
      <summary class="cursor-pointer editorial-mono text-[10.5px] uppercase tracking-wider text-slateBlue font-semibold">Ritmo da trilha</summary>
      <div class="mt-3 space-y-3 text-xs">
        <p class="text-muted leading-relaxed">Sugestão: <strong class="text-ink">20 minutos, de segunda a sexta</strong>, e uma revisão leve no fim de semana se der vontade. Com 15 minutos você faz o essencial; com 25, revisa o Caderno de Erros todo dia.</p>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-muted mr-1">Tempo por sessão</span>
          ${[15, 20, 25].map(m => `<button type="button" onclick="engSetPref('minutes', ${m})" class="px-3 py-1 rounded-full border editorial-mono text-[10.5px] ${Number(p.minutes) === m ? 'bg-olive text-cream border-olive' : 'bg-paper border-sand'}">${m} min</button>`).join('')}
        </div>
        <label class="flex flex-wrap items-center gap-2"><span class="text-muted">Horário na agenda</span>
          <input type="time" value="${escapeXml(p.time)}" onchange="engSetPref('time', this.value)" class="px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[11px]" /></label>
        <label class="flex flex-wrap items-center gap-2"><span class="text-muted">Início da trilha (segunda-feira)</span>
          <input type="date" value="${escapeXml(brToIso(p.start))}" onchange="engSetStart(this.value)" class="px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[11px]" /></label>
        <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" ${p.weekend ? 'checked' : ''} onchange="engSetPref('weekend', this.checked)" class="w-4 h-4 accent-olive" /><span>Mostrar a revisão opcional de fim de semana</span></label>
        <p class="text-[10.5px] text-muted">As sessões e o tema de cada semana podem aparecer no Google Agenda: veja "Agenda no Google" no Estúdio.</p>
      </div>
    </details>`;
}

function brToIso(br) { const d = OM.parseBr(br); return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : ''; }

// ===================== FALAR A RESPOSTA =====================
// Reconhecimento de voz do próprio navegador (Chrome/Android e Safari/iPhone). Sem ele, o botão não aparece.
const MIC_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const canListen = () => typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
let engListening = null;
function engSpeakAnswer(id, kind) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const f = findTrackItem(id);
  if (!SR || !f) return;
  if (engListening) { try { engListening.stop(); } catch (e) {} engListening = null; return; }
  const rec = new SR();
  rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 4;
  const btn = document.getElementById('engMic-' + id);
  if (btn) { btn.classList.add('bg-olive', 'text-cream'); btn.classList.remove('bg-paper'); }
  const accepted = [f.it.answer, ...(f.it.accept || [])];
  rec.onresult = e => {
    const alts = [...e.results[0]].map(a => a.transcript.trim());
    const best = alts.find(a => OM.answerMatches(a, accepted)) || alts[0] || '';
    const inp = document.getElementById('engIn-' + id);
    if (inp) inp.value = best.charAt(0).toUpperCase() + best.slice(1);
    engCheckTyped(id, kind);
  };
  rec.onerror = e => {
    showToast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Permita o microfone para este site nas configurações do navegador.' : 'Não deu para ouvir. Tente de novo, perto do celular.');
  };
  rec.onend = () => { engListening = null; const b = document.getElementById('engMic-' + id); if (b) { b.classList.remove('bg-olive', 'text-cream'); b.classList.add('bg-paper'); } };
  engListening = rec;
  try { rec.start(); } catch (e) { engListening = null; }
}

// ===================== TESTE RÁPIDO: PULAR O QUE JÁ DOMINA =====================
// Você já tem vocabulário: se a estrutura da semana já sai sem esforço, não precisa passar 5 dias nela.
function renderQuickTestHtml(w, week) {
  const t = getTrack();
  const items = w.traduzir;
  const open = engUi.quick === week;
  const allOk = items.every(it => t.answers[it.id] && t.answers[it.id].ok === true);
  if (!open) return `
    <button type="button" onclick="engUi.quick = ${week}; rerenderEnglish()" class="w-full text-left p-3 rounded-2xl border border-dashed border-sand hover:border-ink/30">
      <span class="block text-[13px] font-medium text-ink">Já domina esta estrutura?</span>
      <span class="block text-[11.5px] text-muted">Faça o teste rápido: 3 frases. Acertando as três, você pula para a semana seguinte.</span>
    </button>`;
  return `
    <div class="p-3.5 rounded-2xl border border-ink/20 bg-paper space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[13px] font-medium text-ink">Teste rápido</span>
        <button type="button" onclick="engUi.quick = null; rerenderEnglish()" class="text-[11.5px] text-muted underline">fechar</button>
      </div>
      ${items.map((it, i) => renderTypedHtml(it, i + 1, 'Traduzir', 'text-plum', `<p class="text-sm text-ink">${escapeXml(it.pt)}</p>`, 'traduzir', t)).join('')}
      <button type="button" onclick="engSkipWeek(${week})" ${allOk ? '' : 'disabled'} class="tactile-btn w-full py-2.5 rounded-full bg-ink text-cream text-[12px] font-semibold disabled:opacity-35">${allOk ? 'Pular para a próxima semana' : 'Acerte as três para pular'}</button>
    </div>`;
}
function engSkipWeek(week) {
  const t = getTrack();
  const w = TRILHA_INGLES[week];
  if (!w || !w.traduzir.every(it => t.answers[it.id] && t.answers[it.id].ok === true)) return;
  const today = getTodaySlashDate();
  [0, 1, 2, 3, 4].forEach(s => { if (!t.done[`${week}-${s}`]) t.done[`${week}-${s}`] = { date: today, min: s === 0 ? 5 : 0, skip: true }; });
  setHabitDone('hab-ingles', today, true);
  recordAutoConsistencyMinutes(5, today);
  engUi.quick = null; engUi.week = null; engUi.session = null;
  saveState(false);
  rerenderEnglish();
  const b = document.getElementById('drawerBody'); if (b) b.scrollTop = 0;
  celebrate('Semana pulada.', 'Essa estrutura você já tem. Seguimos para a próxima.');
}

// ===================== AÇÕES =====================
function rerenderEnglish() {
  if (activeDrawerDomain === 'ingles') {
    const body = document.getElementById('drawerBody');
    const top = body ? body.scrollTop : 0;
    renderDrawerContent('ingles');
    if (body) body.scrollTop = top;
  }
  if (typeof renderTodayView === 'function') renderTodayView();
}
function engGoWeek(i) {
  if (i < 0 || i >= TRACK_WEEKS) return;
  engUi.week = i; engUi.session = 0; engUi.chips = {}; engUi.show = {};
  renderDrawerContent('ingles');
  const b = document.getElementById('drawerBody'); if (b) b.scrollTop = 0;
}
function engGoSession(s) { const v = currentEngView(); engUi.week = v.week; engUi.session = s; engUi.show = {}; rerenderEnglish(); }
function engTogglePt() { engUi.pt = !engUi.pt; rerenderEnglish(); }
function engReveal(k, text) { engUi.show[k] = true; speakEnglishText(text); rerenderEnglish(); }

function findTrackItem(id) {
  for (const w of TRILHA_INGLES) {
    for (const kind of ['montar', 'transformar', 'traduzir']) {
      const it = w[kind].find(x => x.id === id);
      if (it) return { w, it, kind };
    }
  }
  return null;
}

function engChip(id, i) { (engUi.chips[id] = engUi.chips[id] || []).push(i); rerenderEnglish(); }
function engChipUndo(id) { (engUi.chips[id] || []).pop(); rerenderEnglish(); }
function engChipReset(id) { engUi.chips[id] = []; rerenderEnglish(); }
function engRedo(id) { const t = getTrack(); delete t.answers[id]; engUi.chips[id] = []; saveState(false); rerenderEnglish(); }

function engCheckMontar(id) {
  const f = findTrackItem(id);
  if (!f) return;
  const chips = OM.sentenceChips(f.it.en, id);
  const typed = (engUi.chips[id] || []).map(i => chips[i]).join(' ');
  const ok = OM.answerMatches(typed, [f.it.en, ...f.it.accept]);
  const t = getTrack();
  const first = !t.answers[id];
  t.answers[id] = { typed, ok, first: first ? ok : (t.answers[id].first ?? ok), date: getTodaySlashDate() };
  if (!ok) addTrackMistake(typed, f.it.en, f.w);
  speakEnglishText(f.it.en);
  showToast(ok ? '✓ Isso! Ouça e repita em voz alta.' : 'Quase. Veja a ordem certa e repita em voz alta.');
  engUi.chips[id] = [];
  saveState(false);
  rerenderEnglish();
}

function engCheckTyped(id, kind) {
  const f = findTrackItem(id);
  const inp = document.getElementById('engIn-' + id);
  if (!f || !inp) return;
  const typed = inp.value.trim();
  if (!typed) { showToast('Escreva a frase antes de conferir'); inp.focus(); return; }
  const t = getTrack();
  const prev = t.answers[id];
  const ok = OM.answerMatches(typed, [f.it.answer, ...f.it.accept]);
  if (ok) {
    t.answers[id] = { typed, ok: true, first: prev && prev.first != null ? prev.first : true, date: getTodaySlashDate() };
    speakEnglishText(f.it.answer);
    showToast('✓ Certo! Ouça e repita em voz alta.');
  } else {
    // diferente do previsto: você compara e decide
    t.answers[id] = { typed, ok: null, first: prev ? prev.first : undefined, date: getTodaySlashDate() };
  }
  saveState(false);
  rerenderEnglish();
}

function engSelfGrade(id, kind, ok) {
  const f = findTrackItem(id);
  const t = getTrack();
  const a = t.answers[id];
  if (!f || !a) return;
  a.ok = ok; a.self = true;
  if (a.first == null) a.first = ok;
  if (!ok) addTrackMistake(a.typed, f.it.answer, f.w);
  speakEnglishText(f.it.answer);
  saveState(false);
  rerenderEnglish();
}

function addTrackMistake(original, natural, w) {
  state.english.mistakes = state.english.mistakes || [];
  if (state.english.mistakes.some(m => !m.mastered && OM.normalizeAnswer(m.natural) === OM.normalizeAnswer(natural))) return;
  state.english.mistakes.unshift({
    id: 'mst-' + Date.now(),
    dayOrigin: w.n || 0,
    original: original || '(em branco)',
    natural,
    context: w.kind === 'revisao' ? w.tema : `Semana ${w.n}: ${w.estrutura}. ${w.armadilha}`,
    reviewCount: 0, mastered: false, box: 0,
    date: getTodaySlashDate(), nextReview: OM.formatBr(OM.addDays(new Date(), 1))
  });
}

function engLab(k, val) { getTrack().labs[k] = val; saveState(false); }
function engWeekendNote(week, val) { getTrack().weekend[week] = val; saveState(false); }
function engMarco(week, on) {
  const t = getTrack();
  if (on) t.marcos[week] = getTodaySlashDate(); else delete t.marcos[week];
  saveState(false);
  rerenderEnglish();
}

function engLabToArcabouco(k) {
  const t = getTrack();
  const text = String(t.labs[k] || '').trim();
  if (!text) { showToast('Escreva a frase antes de salvar'); return; }
  const w = TRILHA_INGLES[Number(k.split('-')[0])];
  state.arcabouco.unshift({
    id: 'arc-' + Date.now(), source: `Inglês • ${weekLabel(w)}`, category: 'Conectivo',
    date: getTodaySlashDate(), title: text, body: `Frase minha praticando: ${w.estrutura}.`
  });
  saveState(false);
  showToast('Frase salva no Arcabouço!');
}

function engCopyForClaude(week) {
  const t = getTrack();
  const w = TRILHA_INGLES[week];
  const mine = w.lab.map((_, i) => String(t.labs[`${week}-${i}`] || '').trim()).filter(Boolean);
  const wrong = [...w.montar, ...w.transformar, ...w.traduzir]
    .filter(it => t.answers[it.id] && t.answers[it.id].ok === false)
    .map(it => t.answers[it.id].typed).filter(Boolean);
  if (!mine.length) { showToast('Escreva pelo menos uma frase antes'); return; }
  const text = [
    `Estou estudando inglês. Esta semana pratiquei: ${w.estrutura}.`,
    'Corrija as frases abaixo. Para cada uma: diga se está natural, mostre a versão que um nativo diria e explique em uma linha, em português. Depois me dê mais uma frase parecida para eu tentar.',
    '', ...mine.map((s, i) => `${i + 1}. ${s}`),
    ...(wrong.length ? ['', 'Frases em que errei nos exercícios (só para você saber onde tropecei):', ...wrong.map(s => `- ${s}`)] : [])
  ].join('\n');
  const done = () => showToast('Copiado. Cole numa conversa com o Claude.');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
  else fallbackCopy(text, done);
}
function fallbackCopy(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); cb(); } catch (e) { showToast('Não foi possível copiar'); }
  ta.remove();
}

function engCompleteSession() {
  const { week, session } = currentEngView();
  const t = getTrack();
  const key = session === 5 ? `${week}-fds` : `${week}-${session}`;
  if (t.done[key]) { showToast('Esta sessão já está concluída.'); return; }
  const today = getTodaySlashDate();
  const min = session === 5 ? 15 : Number(t.prefs.minutes) || 20;
  t.done[key] = { date: today, min };
  // sequência de dias: fins de semana não quebram
  const eng = state.english;
  if (eng.completedTodayDate !== today) {
    const last = OM.parseBr(eng.completedTodayDate);
    const gap = last ? Math.round((OM.parseBr(today) - last) / 86400000) : 99;
    eng.streakDays = gap <= 3 ? (eng.streakDays || 0) + 1 : 1;
    eng.completedTodayDate = today;
    setHabitDone('hab-ingles', today, true);
  }
  eng.todayMinutes = (eng.todayMinutes || 0) + min;
  state.dailyLog.completedMinutes = (state.dailyLog.completedMinutes || 0) + min;
  recordAutoConsistencyMinutes(min, today);
  engUi.week = null; engUi.session = null; engUi.chips = {}; engUi.show = {}; engUi.focus = false;
  saveState(false);
  renderRadialMap();
  rerenderEnglish();
  const b = document.getElementById('drawerBody'); if (b) b.scrollTop = 0;
  if (session === 5) showToast('Revisão do fim de semana feita!');
  else celebrate('Sessão feita.', 'Mais uma evidência de quem você está se tornando.');
}

// Modo foco: o painel em tela cheia só com a sessão de hoje
function engStartFocus() {
  engUi.week = null; engUi.session = null; engUi.focus = true;
  openDrawer('ingles', true);
  const b = document.getElementById('drawerBody'); if (b) b.scrollTop = 0;
}

function engMini() {
  const t = getTrack();
  const today = getTodaySlashDate();
  if (t.mini[today]) return;
  t.mini[today] = 5;
  setHabitDone('hab-ingles', today, true);
  state.dailyLog.completedMinutes = (state.dailyLog.completedMinutes || 0) + 5;
  recordAutoConsistencyMinutes(5, today);
  saveState(false);
  renderRadialMap();
  rerenderEnglish();
  showToast('5 minutos contados. Amanhã segue daqui.');
}

function engSetPref(k, v) {
  const t = getTrack();
  t.prefs[k] = v;
  if (k === 'minutes' && !timerRunning) timerSeconds = Number(v) * 60;
  saveState(false);
  rerenderEnglish();
}
function engSetStart(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return;
  let d = new Date(+m[1], +m[2] - 1, +m[3]);
  d = OM.addDays(d, -((d.getDay() + 6) % 7)); // sempre numa segunda-feira
  engSetPref('start', OM.formatBr(d));
}

// ===================== HOJE =====================
function renderTodayEnglishHtml(card, label) {
  const st = trackStatus();
  if (!st.next) return '';
  const w = TRILHA_INGLES[st.next.week];
  const name = OM.TRACK_SESSIONS[st.next.session];
  const dow = new Date().getDay();
  const weekend = dow === 0 || dow === 6;
  return `
    <div class="${card}">
      <div class="flex items-center justify-between gap-2">
        ${label('Inglês • ' + st.t.prefs.minutes + ' min', 'text-olive')}
        <span class="editorial-mono text-[10px] text-muted">${st.done}/${TRACK_WEEKS * 5}</span>
      </div>
      ${st.todayDone ? `<p class="text-xs text-olive font-semibold">✓ Sessão de hoje feita.</p>` : ''}
      <div class="min-w-0">
        <p class="editorial-serif text-lg font-semibold text-ink leading-snug">${escapeXml(weekLabel(w))}</p>
        <p class="editorial-mono text-[10.5px] text-muted">Próxima: ${escapeXml(name)}${weekend && !st.todayDone ? ' • fim de semana: só se quiser' : ''}</p>
      </div>
      ${st.todayDone ? '' : `<p class="text-[11px] text-muted">${st.todayMini ? escapeXml(st.text) : 'Sem energia? 5 minutos já contam.'}</p>`}
      <button type="button" onclick="${st.todayDone ? "openDrawer('ingles', false)" : 'engStartFocus()'}" class="tactile-btn w-full py-2 rounded-xl ${st.todayDone ? 'bg-cream border border-sand text-ink' : 'bg-olive text-cream'} editorial-mono text-[10.5px] font-semibold">${st.todayDone ? 'Abrir trilha' : 'Começar sessão'}</button>
    </div>`;
}

// ===================== EVOLUÇÃO =====================
function renderEnglishEvolutionHtml() {
  const st = trackStatus();
  const t = st.t;
  const mistakes = state.english.mistakes || [];
  const mastered = mistakes.filter(m => m.mastered).length;
  const answered = Object.values(t.answers).filter(a => a && a.first != null);
  const firstOk = answered.length ? Math.round(answered.filter(a => a.first).length / answered.length * 100) : null;
  const marcos = Object.keys(t.marcos).length;
  const cell = (w, i) => {
    const n = [0, 1, 2, 3, 4].filter(s => t.done[`${i}-${s}`]).length;
    const isNext = st.next && st.next.week === i;
    const bg = n === 5 ? 'background:#6B8258;color:#FAF7F0' : n > 0 ? `background:rgba(107,130,88,${0.15 + n * 0.12})` : 'background:var(--bg-cream)';
    return `<button type="button" onclick="engOpenWeek(${i})" title="${escapeXml(weekLabel(w))}: ${n}/5" class="h-7 rounded-md border ${w.kind === 'revisao' ? 'border-dashed border-ochre/70' : 'border-sand/70'} editorial-mono text-[9px] ${isNext ? 'ring-2 ring-ink/70' : ''}" style="${bg}">${w.kind === 'revisao' ? 'R' : w.n}</button>`;
  };
  const byPhase = TRILHA_FASES.map(f => ({ f, items: TRILHA_INGLES.map((w, i) => ({ w, i })).filter(x => x.w.fase === f.n) }));
  const stat = (lbl, val, color = 'text-ink') => `
    <div class="p-3 rounded-xl bg-cream/60 border border-sand min-w-0">
      <span class="editorial-mono text-[10px] uppercase text-muted">${lbl}</span>
      <div class="editorial-serif text-2xl font-bold ${color} mt-0.5 leading-tight">${val}</div>
    </div>`;
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          ${editableLabelHtml('evolucao_eng_eyebrow', 'Inglês • Trilha 2027', 'span', 'editorial-mono text-[10px] uppercase tracking-widest text-olive font-semibold block')}
          <h3 class="editorial-serif text-2xl font-semibold text-ink">${st.monthDays} dia(s) com inglês este mês</h3>
        </div>
        <button type="button" onclick="openDrawer('ingles', isDrawerFullscreen)" class="px-3 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-olive hover:border-olive">Praticar ↗</button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${stat('Sessões', `${st.done}<span class="text-sm font-normal text-muted"> / ${TRACK_WEEKS * 5}</span>`, 'text-olive')}
        ${stat('Tempo', fmtHours(st.minutes))}
        ${stat('Acerto de primeira', firstOk == null ? '—' : firstOk + '%', 'text-slateBlue')}
        ${stat('Erros dominados', `${mastered}<span class="text-sm font-normal text-muted"> / ${mistakes.length}</span>`, 'text-terracotta')}
      </div>
      <div class="space-y-2.5">
        ${byPhase.map(({ f, items }) => `
          <div class="space-y-1">
            <div class="flex items-baseline justify-between gap-2"><span class="editorial-mono text-[10px] uppercase text-olive font-semibold">Fase ${f.n}: ${escapeXml(f.nome)}</span><span class="text-[10px] text-muted truncate">${escapeXml(f.desc)}</span></div>
            <div class="grid grid-cols-6 sm:grid-cols-12 gap-1">${items.map(x => cell(x.w, x.i)).join('')}</div>
          </div>`).join('')}
      </div>
      <p class="editorial-mono text-[10px] text-muted">Cada quadrado é uma semana (R = revisão). Quanto mais escuro, mais sessões feitas. Marcos gravados: ${marcos}/5.</p>
    </div>`;
}
function engOpenWeek(i) { engUi.week = i; engUi.session = 0; openDrawer('ingles', isDrawerFullscreen); }
