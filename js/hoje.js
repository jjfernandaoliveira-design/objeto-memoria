/* Objeto Memória • Hoje e visão do ano
   A tela de entrada (Hoje), hábitos, diário de uma linha, revisões e a grade do ano. */

// =========================================================================
// VISÃO DO ANO (EVOLUÇÃO)
// =========================================================================
let yearViewYear = new Date().getFullYear();
let yearViewMode = 'minutos'; // 'minutos' | 'humor'
let yearViewSelected = '';

// Junta tudo o que se sabe de cada dia: minutos, humor e o que avançou.
function getDayRecords() {
  const rec = {};
  const get = br => (rec[br] = rec[br] || { mins: 0, mood: '', accomplished: '' });
  Object.entries(state.dailyActivityLog || {}).forEach(([br, m]) => { get(br).mins = Math.max(get(br).mins, Number(m) || 0); });
  (state.plannerHistory || []).forEach(h => {
    if (!h || !h.date) return;
    const r = get(h.date);
    r.mins = Math.max(r.mins, Number(h.completedMinutes) || 0);
    if (h.mood) r.mood = h.mood;
    if (h.accomplished && h.accomplished !== 'Dia registrado automaticamente') r.accomplished = h.accomplished;
  });
  const today = get(state.dailyLog.date || getTodaySlashDate());
  today.mins = Math.max(today.mins, Number(state.dailyLog.completedMinutes) || 0);
  today.mood = state.dailyLog.mood || today.mood;
  if (state.dailyLog.shutdown && state.dailyLog.shutdown.accomplishedToday) today.accomplished = state.dailyLog.shutdown.accomplishedToday;
  if (String(state.dailyLog.reflection || '').trim()) today.note = state.dailyLog.reflection.trim();
  (state.plannerHistory || []).forEach(h => { if (h && h.date && h.note && rec[h.date] && !rec[h.date].note) rec[h.date].note = h.note; });
  Object.entries(state.habitLog || {}).forEach(([br, ids]) => { if (Array.isArray(ids) && ids.length) get(br).habits = ids; });
  return rec;
}

function fmtHours(m) { m = Math.round(m || 0); return m < 60 ? `${m}min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`; }

function setYearView(field, val) {
  if (field === 'year') yearViewYear = val;
  if (field === 'mode') yearViewMode = val;
  if (field === 'day') yearViewSelected = yearViewSelected === val ? '' : val;
  if (activeDrawerDomain === 'evolucao') renderDrawerContent('evolucao');
}

// =========================================================================
// TELA HOJE: a entrada do app
// =========================================================================
let appView = (() => { try { return localStorage.getItem('om_view') || 'hoje'; } catch (e) { return 'hoje'; } })();
let todayDirty = false;

function setAppView(view) {
  appView = view === 'mapa' ? 'mapa' : 'hoje';
  try { localStorage.setItem('om_view', appView); } catch (e) {}
  applyAppView();
}
function applyAppView() {
  const map = document.getElementById('mapContainer');
  const today = document.getElementById('todayView');
  const main = document.getElementById('appMain');
  if (!map || !today) return;
  map.classList.toggle('hidden', appView !== 'mapa');
  today.classList.toggle('hidden', appView !== 'hoje');
  if (main) { main.classList.toggle('justify-center', appView === 'mapa'); main.classList.toggle('justify-start', appView === 'hoje'); }
  document.querySelectorAll('[data-view-btn]').forEach(btn => {
    const on = btn.dataset.viewBtn === appView;
    btn.classList.toggle('bg-ink', on); btn.classList.toggle('text-cream', on); btn.classList.toggle('text-muted', !on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  if (appView === 'hoje') renderTodayView(true);
}

// Não redesenha enquanto você digita num campo da tela; redesenha quando o campo perde o foco.
function greetingFor(d) {
  const h = d.getHours();
  return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

function renderTodayView(force = false) {
  const el = document.getElementById('todayView');
  if (!el || appView !== 'hoje' || !storageReady) return;
  const ae = document.activeElement;
  if (!force && ae && el.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { todayDirty = true; return; }
  todayDirty = false;
  const open = rememberOpenDetails(el);
  el.innerHTML = buildTodayHtml();
  restoreOpenDetails(el, open);
}
document.addEventListener('focusout', e => {
  const el = document.getElementById('todayView');
  if (!todayDirty || !el || !el.contains(e.target)) return;
  setTimeout(() => { if (!el.contains(document.activeElement) || !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) renderTodayView(); }, 0);
});

// Próxima aula do quadrimestre selecionado, respeitando as semanas quinzenais.
function getNextClass() {
  const cal = getTermCalendar();
  const start = OM.parseBr(cal.start), end = OM.parseBr(cal.effectiveEnd || cal.end12Weeks);
  const slots = getTermSlots();
  if (!start || !slots.length) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMonday = OM.addDays(start, -((start.getDay() + 6) % 7));
  const from = today < start ? start : today;
  for (let i = 0; i < 21; i++) {
    const d = OM.addDays(from, i);
    if (end && d > end) return null;
    const wd = (d.getDay() + 6) % 7;
    const week = Math.floor(Math.round((d - startMonday) / 86400000) / 7);
    const q = week % 2 === 0 ? 'I' : 'II';
    const found = slots.filter(sl => sl.day === wd && (!sl.quinzenal || sl.quinzenal === q))
      .filter(sl => d > today || sl.end > `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`)
      .sort((a, b) => a.start.localeCompare(b.start))[0];
    if (found) return { date: d, slot: found, beforeStart: today < start };
  }
  return null;
}

function buildTodayHtml() {
  const daily = state.dailyLog;
  const mood = MOOD_PRESETS[daily.mood] || MOOD_PRESETS.equilibrada;
  const target = daily.targetMinutes || mood.minutes;
  const done = daily.completedMinutes || 0;
  const pct = Math.min(100, Math.round((done / Math.max(1, target)) * 100));
  const now = new Date();
  const dateLabel = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const minMode = Boolean(daily.minimumDayMode);
  const prios = daily.topPriorities || [];
  const visiblePrios = minMode ? prios.slice(0, 1) : prios;
  const shutdown = daily.shutdown || { accomplishedToday: '', tomorrowPriority1: '' };
  const rem = daily.dailyReminder || { enabled: false, time: '20:00' };
  const next = getNextClass();
  const rec = getDayRecords();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const monthName = now.toLocaleDateString('pt-BR', { month: 'long' });
  const todayBr = getTodaySlashDate();
  let monthActive = 0, monthMinutes = 0;
  const cell = day => {
    const br = OM.formatBr(new Date(now.getFullYear(), now.getMonth(), day));
    const m = (rec[br] && rec[br].mins) || 0;
    if (m > 0) { monthActive++; monthMinutes += m; }
    const bg = m >= 40 ? 'background:#6B8258;color:#FAF7F0' : m >= 15 ? 'background:rgba(107,130,88,.45)' : m > 0 ? 'background:rgba(197,147,72,.35)' : 'background:var(--bg-cream)';
    return `<div title="${br}${m ? ': ' + fmtHours(m) : ''}" class="h-7 rounded-md border border-sand/70 flex items-center justify-center editorial-mono text-[9.5px] ${br === todayBr ? 'ring-2 ring-ink/70' : ''}" style="${bg}">${day}</div>`;
  };
  const monthCells = Array.from({ length: daysInMonth }, (_, i) => cell(i + 1)).join('');
  const card = 'p-4 sm:p-5 rounded-2xl bg-paper border border-sand space-y-3';
  const label = (txt, color) => `<span class="editorial-mono text-[10px] uppercase tracking-wider ${color} font-semibold">${txt}</span>`;
  // aula e prazos: no celular aparecem logo depois das prioridades; no computador, na coluna da direita
  const classHtml = `
        <div class="${card}">
          ${label(next && next.beforeStart ? 'Primeira aula' : 'Próxima aula', 'text-slateBlue')}
          ${next ? `
            <p class="editorial-serif text-xl font-semibold text-ink leading-snug">${escapeXml(shortCourseName(next.slot.course))}</p>
            <p class="editorial-mono text-[11px] text-muted">${escapeXml(next.date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }))} • ${next.slot.start}–${next.slot.end}${next.slot.quinzenal ? ' • quinzenal ' + next.slot.quinzenal : ''}</p>
          ` : `<p class="text-xs text-muted">Sem aulas nas próximas três semanas. Os horários vêm das disciplinas da Graduação.</p>`}
          <button type="button" onclick="openDrawer('graduacao', false)" class="editorial-mono text-[10.5px] text-slateBlue underline">Abrir Graduação</button>
        </div>`;
  const agendaHtml = classHtml;
  const ui = getUiPrefs();
  const deadlinesHtml = `<div id="todayDeadlines">${renderDeadlinesTodayHtml(card, label, ui.essential ? 3 : 5)}</div>`;
  const englishHtml = renderTodayEnglishHtml(card, label);
  const formacaoHtml = renderTodayFormacaoHtml(card, label, ui.essential);
  const welcomeHtml = renderWelcomeBackHtml(card, label);
  const selfHtml = renderTodaySelfHtml(card, label);
  const dreamHtml = renderTodayDreamHtml(card, label);
  const memoriesHtml = renderTodayMemoriesHtml(card, label);
  const prio1 = prios[0] || { text: '', done: false };

  return `
    <div class="flex flex-wrap items-end justify-between gap-3 mb-4 px-1">
      <div class="min-w-0">
        <p class="text-[13px] text-muted first-letter:uppercase">${escapeXml(dateLabel)}</p>
        <h2 class="editorial-serif text-[2.1rem] sm:text-5xl font-semibold text-ink leading-[1.05] tracking-[-0.01em]">${greetingFor(now)}${state.identity.ownerName ? ', ' : ''}${editHtml(state.identity.ownerName, 'updateIdentityField', ['ownerName'], { tag: 'span', ph: 'seu nome', empty: ' ', cls: 'om-name' })}.</h2>
      </div>
      <div class="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Como você está hoje">
        ${Object.entries(MOOD_PRESETS).map(([key, m]) => `
          <button type="button" onclick="setCheckinMood('${key}')" title="${escapeXml(m.desc)}" aria-checked="${daily.mood === key}" role="radio"
            class="tactile-btn whitespace-nowrap px-3 py-1.5 rounded-full border editorial-mono text-[10.5px] flex items-center gap-1.5 ${daily.mood === key ? 'text-cream font-semibold' : 'bg-paper border-sand text-ink/80'}"
            style="${daily.mood === key ? `background:${m.color};border-color:${m.color}` : ''}">
            <span class="w-2 h-2 rounded-full" style="background:${daily.mood === key ? '#FAF7F0' : m.color}"></span>${escapeXml(m.label.split(' / ')[0])}
          </button>`).join('')}
      </div>
    </div>

    ${ui.essential ? `
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-4 items-start">
      <div class="flex flex-col gap-4 min-w-0">
        ${welcomeHtml}
        ${selfHtml}
        <div class="${card}">
          ${label('A prioridade de hoje', 'text-terracotta')}
          <div class="flex items-center gap-2.5 p-2.5 rounded-xl bg-cream/50 border border-sand">
            <button type="button" onclick="toggleTopPriorityDone(0)" aria-label="Concluir prioridade" class="w-5 h-5 rounded-md border flex items-center justify-center text-xs shrink-0 ${prio1.done ? 'bg-olive border-olive text-cream' : 'bg-paper border-sand text-transparent'}">✓</button>
            ${editHtml(prio1.text, 'updateTopPriorityText', [0], { ph: 'Uma coisa só. O que faria o dia valer?', empty: 'Toque para escrever a prioridade de hoje', cls: `flex-1 min-w-0 text-sm text-ink leading-snug px-1 ${prio1.done ? 'line-through text-muted' : ''}` })}
          </div>
          ${shutdown.tomorrowPriority1 && !prio1.text ? `<p class="text-[11px] text-muted">Ontem você deixou: <strong class="text-ink">${escapeXml(shutdown.tomorrowPriority1)}</strong></p>` : ''}
        </div>
        ${deadlinesHtml}
        ${formacaoHtml}
        ${englishHtml}
      </div>
      <div class="flex flex-col gap-4 min-w-0">
        ${dreamHtml}
        ${classHtml}
        <div class="${card}">${renderHabitsTodayHtml()}</div>
        ${memoriesHtml}
        <button type="button" onclick="setUiPref('essential', false)" class="tactile-btn w-full py-2.5 rounded-xl bg-paper border border-sand editorial-mono text-[10.5px] text-ink">Ver o dia completo</button>
        ${renderTodayPrefsHtml(card, label)}
      </div>
    </div>
    ` : `
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-4 items-start">
      <div class="flex flex-col gap-4 min-w-0">
        ${welcomeHtml}
        ${selfHtml}
        <div class="${card}">
          <div class="flex items-center justify-between gap-2">
            ${label('Ritmo de hoje', 'text-slateBlue')}
            <span class="editorial-mono text-xs font-semibold text-terracotta">${done} / ${target} min</span>
          </div>
          <div class="w-full h-2 rounded-full bg-cream overflow-hidden border border-sand/60"><div class="h-full rounded-full" style="width:${pct}%;background:${mood.color}"></div></div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] text-muted">${escapeXml(mood.desc)}</span>
            <div class="flex gap-1.5 ml-auto">
              <button type="button" onclick="addDailyMinutes(-5)" class="tactile-btn px-3 py-1.5 rounded-xl bg-cream border border-sand text-xs">−5m</button>
              <button type="button" onclick="addDailyMinutes(5)" class="tactile-btn px-3 py-1.5 rounded-xl bg-cream border border-sand text-xs">+5m</button>
              <button type="button" onclick="addDailyMinutes(15)" class="tactile-btn px-3.5 py-1.5 rounded-xl bg-terracotta text-cream text-xs font-semibold">+15m</button>
            </div>
          </div>
        </div>

        <div class="${card}">
          <div class="flex flex-wrap items-center justify-between gap-2">
            ${label(minMode ? 'A prioridade de hoje' : 'As 3 prioridades de hoje', 'text-terracotta')}
            <label class="flex items-center gap-1.5 text-[11px] text-muted cursor-pointer" title="Para dias de pouca energia: só a primeira prioridade">
              <input type="checkbox" ${minMode ? 'checked' : ''} onchange="toggleMinimumDayMode(this.checked)" class="w-3.5 h-3.5 accent-terracotta" /> Dia mínimo
            </label>
          </div>
          <div class="space-y-2">
            ${visiblePrios.map((p, idx) => `
              <div class="flex items-center gap-2.5 p-2.5 rounded-xl bg-cream/50 border border-sand">
                <button type="button" onclick="toggleTopPriorityDone(${idx})" aria-label="Concluir prioridade ${idx + 1}" class="w-5 h-5 rounded-md border flex items-center justify-center text-xs shrink-0 ${p.done ? 'bg-olive border-olive text-cream' : 'bg-paper border-sand text-transparent'}">✓</button>
                <span class="editorial-mono text-[10.5px] font-semibold text-muted">#${idx + 1}</span>
                ${editHtml(p.text, 'updateTopPriorityText', [idx], { ph: `Prioridade ${idx + 1}`, cls: `flex-1 min-w-0 text-xs text-ink leading-snug px-1 ${p.done ? 'line-through text-muted' : ''}` })}
              </div>`).join('')}
          </div>
          ${shutdown.tomorrowPriority1 && !prios.some(p => p.text && p.text.trim() === shutdown.tomorrowPriority1.trim()) ? `
            <p class="text-[11px] text-muted">Ontem você deixou como prioridade: <strong class="text-ink">${escapeXml(shutdown.tomorrowPriority1)}</strong></p>` : ''}
        </div>

        ${deadlinesHtml}
        ${formacaoHtml}
        ${englishHtml}

        <div class="lg:hidden space-y-4">${agendaHtml}</div>

        <div class="${card}">
          ${renderHabitsTodayHtml()}
          ${renderDailyNoteFieldHtml()}
          ${renderHabitEditorHtml()}
        </div>

        ${ui.shutdown ? `
        <div class="${card}">
          <div class="flex flex-wrap items-center justify-between gap-2">
            ${label('Fechamento do dia', 'text-plum')}
            <button type="button" onclick="archiveTodayToHistory()" class="tactile-btn whitespace-nowrap px-3 py-1 rounded-full bg-plum text-cream editorial-mono text-[10px] font-semibold">Arquivar dia</button>
          </div>
          ${editHtml(shutdown.accomplishedToday, 'updateShutdownField', ['accomplishedToday'], { ph: 'O que avançou hoje (mesmo que 5 minutos)', cls: 'text-xs text-ink px-1 py-0.5' })}
          ${editHtml(shutdown.tomorrowPriority1, 'updateShutdownField', ['tomorrowPriority1'], { ph: 'Prioridade nº 1 para amanhã', cls: 'text-xs text-ink px-1 py-0.5' })}
          <p class="text-[10.5px] text-muted">O dia é arquivado sozinho na virada; o botão serve para fechar antes.</p>
        </div>
        ` : ''}
      </div>

      <div class="flex flex-col gap-4 min-w-0">
        ${dreamHtml}
        <div class="hidden lg:block space-y-4">${agendaHtml}</div>
        ${memoriesHtml}

        <button type="button" onclick="openDrawer('evolucao', false)" class="${card} w-full text-left block hover:border-ink/30 transition-colors">
          <div class="flex items-center justify-between gap-2">
            ${label('Mês de ' + escapeXml(monthName), 'text-olive')}
            <span class="editorial-mono text-[10.5px] text-muted">ver o ano →</span>
          </div>
          <div class="grid grid-cols-7 gap-1">
            ${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(d => `<span class="editorial-mono text-[9px] text-muted text-center">${d}</span>`).join('')}
            ${'<div></div>'.repeat(lead)}${monthCells}
          </div>
          <p class="editorial-mono text-[10.5px] text-muted">${monthActive} dia(s) com presença • ${fmtHours(monthMinutes)}</p>
        </button>

        <div class="${card}">
          ${label('Captura rápida → Inbox', 'text-ochre')}
          <div class="flex gap-1.5">
            <input type="text" id="plannerQuickInboxInput" placeholder="Despejar tarefa ou lembrete..." onkeydown="if(event.key==='Enter') addPlannerInboxItem()" class="flex-1 px-3 py-1.5 rounded-xl bg-cream/60 border border-sand text-xs" />
            <button type="button" onclick="addPlannerInboxItem()" aria-label="Enviar para o Inbox" class="shrink-0 px-3 py-1.5 rounded-xl bg-ink text-cream editorial-mono text-[10.5px] font-semibold">+</button>
          </div>
          <label class="flex items-center justify-between gap-2 text-[11px] text-muted pt-1 border-t border-sand/60">
            <span class="flex items-center gap-1.5"><input type="checkbox" ${rem.enabled ? 'checked' : ''} onchange="toggleDailyReminderEnabled(this.checked)" class="w-3.5 h-3.5 accent-terracotta" /> Lembrete diário às</span>
            <input type="time" value="${escapeXml(rem.time || '20:00')}" onchange="updateDailyReminderTime(this.value)" class="px-2 py-0.5 rounded-lg bg-cream border border-sand editorial-mono text-[11px]" />
          </label>
        </div>
        <button type="button" onclick="setUiPref('essential', true)" class="tactile-btn w-full py-2.5 rounded-xl bg-paper border border-sand editorial-mono text-[10.5px] text-ink">Voltar ao essencial</button>
        ${renderTodayPrefsHtml(card, label)}
      </div>
    </div>
    `}
  `;
}

function renderYearOverviewCard() {
  const rec = getDayRecords();
  const year = yearViewYear;
  const habitMode = yearViewMode.startsWith('hab:') ? (state.habits || []).find(h => 'hab:' + h.id === yearViewMode) : null;
  if (yearViewMode.startsWith('hab:') && !habitMode) yearViewMode = 'minutos';
  const valueMap = {};
  Object.entries(rec).forEach(([br, r]) => {
    valueMap[br] = habitMode ? ((r.habits || []).includes(habitMode.id) ? 1 : 0) : r.mins;
  });
  const stats = OM.yearStats(year, valueMap);
  const todayBr = getTodaySlashDate();
  const monthNames = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  // grade: colunas = semanas (segunda a domingo), começando na semana de 1º de janeiro
  const first = new Date(year, 0, 1);
  const start = OM.addDays(first, -((first.getDay() + 6) % 7));
  const last = new Date(year, 11, 31);
  const cells = [];
  const monthCols = [];
  for (let d = start; d <= last || cells.length % 7 !== 0; d = OM.addDays(d, 1)) {
    const inYear = d.getFullYear() === year;
    const br = OM.formatBr(d);
    if (inYear && d.getDate() === 1) monthCols.push({ col: Math.floor(cells.length / 7), label: monthNames[d.getMonth()] });
    cells.push({ br, inYear, r: rec[br] });
  }
  const col = Math.ceil(cells.length / 7);
  const empty = 'background:var(--bg-cream);border-color:var(--border-sand)';

  const cellStyle = c => {
    if (!c.inYear) return 'background:transparent;border-color:transparent';
    if (habitMode) return valueMap[c.br] ? `background:${habitMode.color};border-color:${habitMode.color}` : empty;
    if (yearViewMode === 'humor') {
      const mood = c.r && c.r.mood && MOOD_PRESETS[c.r.mood];
      return mood ? `background:${mood.color};border-color:${mood.color}` : empty;
    }
    const m = c.r ? c.r.mins : 0;
    if (m >= 40) return 'background:#6B8258;border-color:#6B8258';
    if (m >= 15) return 'background:rgba(107,130,88,.45);border-color:rgba(107,130,88,.5)';
    if (m > 0) return 'background:rgba(197,147,72,.35);border-color:rgba(197,147,72,.45)';
    return empty;
  };

  const sel = yearViewSelected && rec[yearViewSelected];
  const selMood = sel && sel.mood && MOOD_PRESETS[sel.mood];
  const selHabits = sel && (sel.habits || []).map(id => (state.habits || []).find(h => h.id === id)).filter(Boolean);
  const monthVal = m => habitMode ? m.activeDays : m.minutes;
  const maxMonth = Math.max(1, ...stats.months.map(monthVal));
  const now = new Date();
  const daysSoFar = year < now.getFullYear() ? 365 : year > now.getFullYear() ? 0
    : Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(year, 0, 1)) / 86400000) + 1;
  const modeBtn = (val, label, color) => `<button type="button" onclick="setYearView('mode', '${val}')" class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] ${yearViewMode === val ? 'bg-ink text-cream font-semibold' : 'text-muted'}">${color ? `<span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${color}"></span>` : ''}${escapeXml(label)}</button>`;
  const stat = (label, value, cls = 'text-ink') => `<div class="p-2.5 rounded-xl bg-cream/60 border border-sand"><span class="editorial-mono text-[9.5px] uppercase text-muted block">${label}</span><strong class="editorial-serif text-2xl ${cls}">${value}</strong></div>`;

  // sem contagem de sequência (que zera e pesa): só o que aconteceu no mês e o mês mais presente
  const nowRef = new Date();
  const monthIdx = year === nowRef.getFullYear() ? nowRef.getMonth() : 11;
  const monthLabel = year === nowRef.getFullYear() ? 'Neste mês' : 'Em dezembro';
  const monthDays = stats.months[monthIdx].activeDays;
  const bm = stats.months.reduce((best, m, i) => m.activeDays > best.d ? { d: m.activeDays, i } : best, { d: 0, i: -1 });
  const bestMonth = bm.i < 0 ? '·' : `${new Date(year, bm.i, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')} (${bm.d}d)`;
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold block">Visão Macro • Todos os Aparelhos</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">O Ano em Dias</h3>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="setYearView('year', ${year - 1})" aria-label="Ano anterior" class="w-8 h-8 rounded-full bg-cream border border-sand text-xs">‹</button>
          <span class="editorial-mono text-sm font-semibold text-ink px-1">${year}</span>
          <button type="button" onclick="setYearView('year', ${year + 1})" aria-label="Próximo ano" class="w-8 h-8 rounded-full bg-cream border border-sand text-xs">›</button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-cream border border-sand w-fit max-w-full">
        ${modeBtn('minutos', 'Minutos')}
        ${modeBtn('humor', 'Humor')}
        ${(state.habits || []).map(h => modeBtn('hab:' + h.id, h.label, h.color)).join('')}
      </div>

      <div class="cq-4 gap-2">
        ${habitMode ? `
          ${stat('Dias feitos', stats.activeDays)}
          ${stat('Do ano até hoje', daysSoFar ? Math.round((stats.activeDays / daysSoFar) * 100) + '%' : '·')}
          ${stat(monthLabel, monthDays + 'd', 'text-olive')}
          ${stat('Mês mais presente', bestMonth)}
        ` : `
          ${stat('Dias com presença', stats.activeDays)}
          ${stat('Tempo no ano', fmtHours(stats.totalMinutes))}
          ${stat(monthLabel, monthDays + 'd', 'text-olive')}
          ${stat('Mês mais presente', bestMonth)}
        `}
      </div>

      <div class="year-grid-scroll overflow-x-auto pb-1">
        <div style="display:grid;grid-template-columns:repeat(${col}, 12px);gap:3px;width:max-content">
          ${monthCols.map(m => `<span class="editorial-mono text-[9px] text-muted" style="grid-row:1;grid-column:${m.col + 1} / span 3">${m.label}</span>`).join('')}
          ${cells.map((c, i) => `<button type="button" class="no-grow" ${c.inYear ? `onclick="setYearView('day', '${c.br}')" title="${c.br}${c.r && c.r.mins ? ': ' + fmtHours(c.r.mins) : ''}"` : 'disabled aria-hidden="true" tabindex="-1"'} style="grid-column:${Math.floor(i / 7) + 1};grid-row:${(i % 7) + 2};width:12px;height:12px;border-radius:3px;border:1px solid;${cellStyle(c)}${c.br === todayBr ? ';outline:1.5px solid var(--text-ink);outline-offset:1px' : ''}${c.br === yearViewSelected ? ';outline:2px solid var(--accent-primary);outline-offset:1px' : ''}"></button>`).join('')}
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3 editorial-mono text-[10px] text-muted">
        ${habitMode ? `
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-cream border border-sand inline-block"></span> Não feito</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded inline-block" style="background:${habitMode.color}"></span> ${escapeXml(habitMode.label)}</span>
        ` : yearViewMode === 'humor' ? Object.values(MOOD_PRESETS).map(mp => `<span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded inline-block" style="background:${mp.color}"></span>${escapeXml(mp.label.split(' / ')[0])}</span>`).join('') : `
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-cream border border-sand inline-block"></span> Pausa</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded inline-block" style="background:rgba(197,147,72,.35)"></span> Leve</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded inline-block" style="background:rgba(107,130,88,.45)"></span> 15m+</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded inline-block" style="background:#6B8258"></span> 40m+</span>
        `}
        <span class="ml-auto">toque num dia para ver</span>
      </div>

      ${yearViewSelected ? `
        <div class="p-3 rounded-xl bg-paper border border-sand text-xs space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <strong class="editorial-mono text-ink">${escapeXml(yearViewSelected)}</strong>
            ${selMood ? `<span class="px-2 py-0.5 rounded-full text-cream editorial-mono text-[10px]" style="background:${selMood.color}">${escapeXml(selMood.label)}</span>` : ''}
          </div>
          ${sel && sel.note ? `<p class="editorial-serif text-base italic text-ink">“${escapeXml(sel.note)}”</p>` : ''}
          <p class="text-ink/85">${sel && sel.mins ? `${fmtHours(sel.mins)} de foco` : 'Sem minutos registrados.'}${sel && sel.accomplished ? ` • ${escapeXml(sel.accomplished)}` : ''}</p>
          ${selHabits && selHabits.length ? `<div class="flex flex-wrap gap-1">${selHabits.map(h => `<span class="px-2 py-0.5 rounded-full editorial-mono text-[10px] text-cream" style="background:${h.color}">${escapeXml(h.label)}</span>`).join('')}</div>` : ''}
        </div>
      ` : ''}

      <div class="cq-months gap-1.5 pt-1 border-t border-sand/60">
        ${stats.months.map((m, i) => `
          <div class="p-1.5 rounded-lg bg-cream/60 border border-sand text-center">
            <div class="editorial-mono text-[9.5px] uppercase text-muted">${monthNames[i]}</div>
            <div class="h-8 flex items-end justify-center"><div class="w-3 rounded-t" style="height:${Math.round((monthVal(m) / maxMonth) * 100)}%;background:${habitMode ? habitMode.color : 'rgba(107,130,88,.7)'}"></div></div>
            <div class="editorial-mono text-[9.5px] text-ink font-semibold">${m.activeDays}d</div>
            ${habitMode ? '' : `<div class="editorial-mono text-[9px] text-muted">${m.minutes ? fmtHours(m.minutes) : '·'}</div>`}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ---------- Hábitos ----------
function getHabitsDone(br = getTodaySlashDate()) {
  const list = state.habitLog && state.habitLog[br];
  return Array.isArray(list) ? list : [];
}
function setHabitDone(habitId, br, done) {
  state.habitLog = state.habitLog || {};
  const cur = new Set(getHabitsDone(br));
  if (done) cur.add(habitId); else cur.delete(habitId);
  if (cur.size) state.habitLog[br] = [...cur]; else delete state.habitLog[br];
}
function toggleHabitToday(habitId) {
  const br = getTodaySlashDate();
  setHabitDone(habitId, br, !getHabitsDone(br).includes(habitId));
  saveState(false);
  refreshHabitViews();
}
function refreshHabitViews() {
  renderTodayView();
  if (activeDrawerDomain === 'jornada' || activeDrawerDomain === 'evolucao') renderDrawerContent(activeDrawerDomain);
  const planner = document.getElementById('dedicatedPlannerModal');
  if (planner && !planner.classList.contains('hidden')) renderPlannerModalContent();
}
function addHabit() {
  const inp = document.getElementById('newHabitInput');
  if (!inp || !inp.value.trim()) return;
  const colors = ['#6B8258', '#C59348', '#B85D43', '#56748E', '#8A5A7A'];
  state.habits = state.habits || [];
  state.habits.push({ id: 'hab-' + Date.now(), label: inp.value.trim(), color: colors[state.habits.length % colors.length] });
  saveState(true);
  refreshHabitViews();
}
function updateHabitField(habitId, field, value) {
  const h = (state.habits || []).find(x => x.id === habitId);
  if (!h) return;
  h[field] = value;
  saveState(false);
  if (field === 'color') refreshHabitViews();
}
function removeHabit(habitId) {
  // o histórico do hábito fica guardado; ele só sai da lista
  state.habits = (state.habits || []).filter(h => h.id !== habitId);
  saveState(true);
  refreshHabitViews();
}
function renderHabitsTodayHtml() {
  const done = getHabitsDone();
  const habits = state.habits || [];
  return `
    <div class="space-y-2">
      <div class="flex items-center justify-between">
        <span class="editorial-mono text-[10px] uppercase tracking-wider text-olive font-semibold">Hábitos de Hoje</span>
        <span class="editorial-mono text-[10px] text-muted">${done.filter(id => habits.some(h => h.id === id)).length}/${habits.length}</span>
      </div>
      ${habits.length === 0 ? `<p class="text-xs text-muted">Nenhum hábito cadastrado. Crie os seus na Jornada.</p>` : `
        <div class="flex flex-wrap gap-1.5">
          ${habits.map(h => {
            const on = done.includes(h.id);
            return `<button type="button" onclick="toggleHabitToday('${h.id}')" class="tactile-btn px-3 py-1.5 rounded-full border editorial-mono text-[11px] font-medium flex items-center gap-1.5" style="${on ? `background:${h.color};border-color:${h.color};color:#FAF7F0` : `border-color:${h.color}80`}"><span>${on ? '✓' : '○'}</span>${escapeXml(h.label)}</button>`;
          }).join('')}
        </div>
      `}
    </div>
  `;
}
function renderHabitEditorHtml() {
  return `
    <details class="pt-2 border-t border-sand/60">
      <summary class="cursor-pointer editorial-mono text-[10px] uppercase text-muted">Editar hábitos</summary>
      <div class="mt-2 space-y-1.5">
        ${(state.habits || []).map(h => `
          <div class="flex items-center gap-2">
            <input type="color" value="${escapeXml(h.color)}" onchange="updateHabitField('${h.id}', 'color', this.value)" class="w-7 h-7 rounded border border-sand shrink-0" />
            <input type="text" value="${escapeXml(h.label)}" onchange="updateHabitField('${h.id}', 'label', this.value); refreshHabitViews();" class="flex-1 px-2.5 py-1 rounded-lg bg-paper border border-sand text-xs" />
            <button type="button" onclick="removeHabit('${h.id}')" title="Tirar da lista (o histórico fica guardado)" class="text-muted hover:text-terracotta text-xs px-1">✕</button>
          </div>
        `).join('')}
        <div class="flex gap-1.5 pt-1">
          <input type="text" id="newHabitInput" placeholder="Novo hábito (ex.: Meditar, Escrever)..." onkeydown="if(event.key==='Enter') addHabit()" class="flex-1 px-2.5 py-1 rounded-lg bg-paper border border-sand text-xs" />
          <button type="button" onclick="addHabit()" class="px-3 py-1 rounded-lg bg-olive text-cream editorial-mono text-[10px] font-semibold">+</button>
        </div>
      </div>
    </details>
  `;
}

// ---------- Diário: uma linha por dia ----------
function updateDailyReflection(val) {
  state.dailyLog.reflection = val;
  saveState(false);
}
function renderDailyNoteFieldHtml() {
  return `
    <div class="space-y-1">
      <span class="editorial-mono text-[10px] uppercase tracking-wider text-terracotta font-semibold block">Hoje em uma linha</span>
      ${editHtml(state.dailyLog.reflection, 'updateDailyReflection', [], { multi: true, ph: 'O que fica deste dia', empty: 'O que fica deste dia? Toque para escrever.', cls: 'editorial-serif italic text-[15px] leading-snug text-ink px-1 py-0.5' })}
    </div>
  `;
}

// ---------- Revisões arquivadas ----------
function updateMonthlyReviewField(field, val) {
  state.weeklyPlan.monthlyReview = state.weeklyPlan.monthlyReview || { wins: '', adjustments: '' };
  state.weeklyPlan.monthlyReview[field] = val;
  saveState(false);
}
function summarizePeriod(startDate, endDate) {
  const rec = getDayRecords();
  let activeDays = 0, minutes = 0;
  const habitCounts = {};
  for (let d = startDate; d <= endDate; d = OM.addDays(d, 1)) {
    const r = rec[OM.formatBr(d)];
    if (!r) continue;
    if (r.mins > 0) { activeDays++; minutes += r.mins; }
    (r.habits || []).forEach(id => { habitCounts[id] = (habitCounts[id] || 0) + 1; });
  }
  return { activeDays, minutes, habitCounts };
}
function archiveReview(kind) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const src = kind === 'mes' ? state.weeklyPlan.monthlyReview : state.weeklyPlan.weeklyReview;
  if (!src || (!String(src.wins || '').trim() && !String(src.adjustments || '').trim())) {
    showToast('Escreva a revisão antes de arquivar.');
    return;
  }
  let startDate, period;
  if (kind === 'mes') {
    startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const m = today.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    period = 'Mês de ' + m;
  } else {
    startDate = OM.addDays(today, -((today.getDay() + 6) % 7));
    period = 'Semana de ' + OM.formatBr(startDate);
  }
  const sum = summarizePeriod(startDate, today);
  state.reviewArchive = state.reviewArchive || [];
  state.reviewArchive.unshift({
    id: 'rev-' + Date.now(), archivedAt: Date.now(), kind, period,
    wins: String(src.wins || '').trim(), adjustments: String(src.adjustments || '').trim(),
    activeDays: sum.activeDays, minutes: sum.minutes, habitCounts: sum.habitCounts
  });
  src.wins = ''; src.adjustments = '';
  saveState(true);
  renderPlannerModalContent();
  showToast(kind === 'mes' ? 'Revisão do mês arquivada!' : 'Revisão da semana arquivada!');
}
function renderMonthlyReviewHtml() {
  const mr = (state.weeklyPlan && state.weeklyPlan.monthlyReview) || { wins: '', adjustments: '' };
  const now = new Date();
  const sum = summarizePeriod(new Date(now.getFullYear(), now.getMonth(), 1), new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  return `
    <div class="p-4 rounded-2xl bg-paper border border-sand space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="editorial-mono text-[10px] uppercase tracking-wider text-ochre font-semibold">Revisão do Mês (${escapeXml(now.toLocaleDateString('pt-BR', { month: 'long' }))})</span>
        <span class="editorial-mono text-[10px] text-muted">até agora: ${sum.activeDays} dia(s) • ${fmtHours(sum.minutes)}</span>
      </div>
      ${editHtml(mr.wins, 'updateMonthlyReviewField', ['wins'], { multi: true, ph: 'O que este mês trouxe de importante', cls: 'text-xs text-ink px-1 py-0.5' })}
      ${editHtml(mr.adjustments, 'updateMonthlyReviewField', ['adjustments'], { multi: true, ph: 'O que muda no próximo mês', cls: 'text-xs text-ink px-1 py-0.5' })}
      <div class="flex justify-end"><button type="button" onclick="archiveReview('mes')" class="tactile-btn px-3.5 py-1.5 rounded-full bg-ochre text-cream editorial-mono text-[10.5px] font-semibold">Arquivar revisão do mês</button></div>
    </div>
  `;
}
function renderReviewArchiveHtml() {
  const list = state.reviewArchive || [];
  if (!list.length) return '';
  const habitName = id => ((state.habits || []).find(h => h.id === id) || {}).label;
  return `
    <details class="p-4 rounded-2xl bg-cream/65 border border-sand">
      <summary class="cursor-pointer editorial-mono text-[10px] uppercase tracking-wider text-plum font-semibold">Revisões arquivadas (${list.length})</summary>
      <div class="mt-3 space-y-2 max-h-80 overflow-y-auto">
        ${list.map(r => `
          <div class="p-3 rounded-xl bg-paper border border-sand text-xs space-y-1">
            <div class="flex items-center justify-between gap-2">
              <strong class="text-ink">${escapeXml(r.period)}</strong>
              <span class="editorial-mono text-[10px] text-muted">${r.activeDays || 0}d • ${fmtHours(r.minutes || 0)}</span>
            </div>
            ${r.wins ? `<p><span class="text-olive font-semibold">Funcionou:</span> ${escapeXml(r.wins)}</p>` : ''}
            ${r.adjustments ? `<p><span class="text-terracotta font-semibold">Calibrar:</span> ${escapeXml(r.adjustments)}</p>` : ''}
            ${r.habitCounts && Object.keys(r.habitCounts).length ? `<p class="editorial-mono text-[10px] text-muted">${Object.entries(r.habitCounts).map(([id, n]) => habitName(id) ? `${escapeXml(habitName(id))}: ${n}` : '').filter(Boolean).join(' • ')}</p>` : ''}
          </div>
        `).join('')}
      </div>
    </details>
  `;
}
