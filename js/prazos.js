/* Objeto Memória • Prazos sem bloqueio, modo essencial e volta leve
   Ideia geral: o app mostra sempre UMA próxima ação pequena, nunca a pilha inteira.
   - Cada prazo pode ter um "próximo passo" (algo de 10 minutos) e um botão para começar só esses 10 minutos.
   - Prazo passado não fica vermelho gritando: pede uma decisão (fiz, remarcar, deixar de lado).
   - Depois de uns dias longe, o app te recebe sem cobrar o que ficou para trás. */

function getUiPrefs() {
  state.uiPrefs = { essential: true, autoCheckin: false, shutdown: false, ...(state.uiPrefs || {}) };
  return state.uiPrefs;
}
function setUiPref(k, v) {
  getUiPrefs()[k] = v;
  saveState(false);
  renderTodayView(true);
}

// ===================== PRAZOS =====================
function findDeadlineRef(ref) {
  if (!ref) return null;
  if (ref.kind === 'g') return (state.generalDeadlines || []).find(g => g.id === ref.id) || null;
  const c = (state.quadCourses || []).find(x => x.id === ref.courseId);
  return c ? (c.activities || []).find(a => a.id === ref.id) || null : null;
}
const refArgs = r => `'${r.kind}', '${r.id}', '${r.courseId || ''}'`;
const mkRef = (kind, id, courseId) => ({ kind, id, courseId });

function dlDone(kind, id, courseId) {
  const o = findDeadlineRef(mkRef(kind, id, courseId));
  if (!o) return;
  if (kind === 'g') o.done = true; else o.status = 'concluido';
  saveState(false);
  renderTodayView(true);
  renderRadialMap();
  showToast('Feito. Um a menos.');
}
function dlDrop(kind, id, courseId) {
  const o = findDeadlineRef(mkRef(kind, id, courseId));
  if (!o) return;
  if (kind === 'g') { o.done = true; o.dropped = true; } else o.status = 'concluido';
  saveState(false);
  renderTodayView(true);
  showToast('Deixado de lado. Decidir também é resolver.');
}
let dlEditing = null; // prazo com o campo de remarcar aberto
function dlAskMove(kind, id, courseId) { dlEditing = id; renderTodayView(true); }
function dlMove(kind, id, courseId, iso) {
  const o = findDeadlineRef(mkRef(kind, id, courseId));
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!o || !m) return;
  o.date = `${m[3]}/${m[2]}/${m[1]}`;
  o.moved = (o.moved || 0) + 1;
  dlEditing = null;
  saveState(false);
  renderTodayView(true);
  showToast(`Remarcado para ${o.date}.`);
}
function dlStep(kind, id, courseId, text) {
  const o = findDeadlineRef(mkRef(kind, id, courseId));
  if (!o) return;
  o.nextStep = text;
  saveState(false);
}

// Foco de 10 minutos num prazo: começar é a parte difícil, então o compromisso é só esse.
let dlFocus = null; // { id, title, endAt }
let dlFocusTimer = null;
function dlStartFocus(kind, id, courseId) {
  const o = findDeadlineRef(mkRef(kind, id, courseId));
  if (!o) return;
  dlFocus = { id, title: o.nextStep || o.title, endAt: Date.now() + 10 * 60000 };
  clearInterval(dlFocusTimer);
  dlFocusTimer = setInterval(dlFocusTick, 500);
  renderTodayView(true);
}
function dlFocusTick() {
  if (!dlFocus) return;
  const left = OM.remainingSeconds(dlFocus.endAt, Date.now());
  const el = document.getElementById('dlFocusClock');
  if (el) el.textContent = OM.fmtClock(left);
  if (left > 0) return;
  dlFinishFocus(10);
}
function dlFinishFocus(minutes) {
  clearInterval(dlFocusTimer); dlFocusTimer = null;
  if (!dlFocus) return;
  const mins = minutes != null ? minutes : Math.max(1, Math.round((10 * 60 - OM.remainingSeconds(dlFocus.endAt, Date.now())) / 60));
  dlFocus = null;
  state.dailyLog.completedMinutes = (state.dailyLog.completedMinutes || 0) + mins;
  recordAutoConsistencyMinutes(mins);
  saveState(false);
  renderTodayView(true);
  renderRadialMap();
  showToast(`${mins} minuto(s) no prazo. Pode parar aqui ou seguir: os dois contam.`);
}
document.addEventListener('visibilitychange', () => { if (dlFocus && !document.hidden) dlFocusTick(); });

function renderDeadlinesTodayHtml(card, label, limit) {
  const all = getUpcoming14DaysDeadlines();
  const late = all.filter(d => d.diff < 0 && d.ref);
  const soon = all.filter(d => d.diff >= 0);
  const shown = soon.slice(0, limit);
  const more = soon.length - shown.length;
  const tone = { perto: 'text-ochre font-semibold', tranquilo: 'text-muted', passou: 'text-plum' };
  const item = (d, isLate) => {
    const r = d.ref;
    const focusing = dlFocus && r && dlFocus.id === r.id;
    return `
      <div class="p-2.5 rounded-xl ${isLate ? 'bg-plum/5 border-plum/25' : 'bg-cream/50 border-sand'} border space-y-1.5">
        <div class="flex items-baseline justify-between gap-2 text-xs">
          <span class="text-ink min-w-0">${escapeXml(d.title)}</span>
          <span class="editorial-mono text-[10.5px] whitespace-nowrap ${tone[OM.dueTone(d.diff)]}" title="${escapeXml(d.date)}">${OM.dueLabel(d.diff)}</span>
        </div>
        ${r ? `
          ${focusing ? `
            <div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-olive/10 border border-olive/30">
              <span class="text-[11px] text-ink min-w-0">Só isso agora: <strong>${escapeXml(dlFocus.title)}</strong></span>
              <span id="dlFocusClock" class="editorial-mono text-sm font-semibold text-olive">${OM.fmtClock(OM.remainingSeconds(dlFocus.endAt, Date.now()))}</span>
            </div>
            <button type="button" onclick="dlFinishFocus()" class="editorial-mono text-[10.5px] text-olive underline">Parar e contar o que fiz</button>
          ` : `
            <input type="text" value="${escapeXml(d.nextStep || '')}" oninput="dlStep(${refArgs(r)}, this.value)"
              placeholder="Menor próximo passo (cabe em 10 min)..." class="w-full px-2.5 py-1.5 rounded-lg bg-paper border border-sand text-[11.5px] text-ink" />
            ${dlEditing === r.id ? `
              <div class="flex items-center gap-1.5">
                <input type="date" onchange="dlMove(${refArgs(r)}, this.value)" class="min-w-0 flex-1 px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[11px]" />
                <button type="button" onclick="dlEditing=null; renderTodayView(true)" class="shrink-0 px-2.5 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-muted">cancelar</button>
              </div>` : `
              <div class="flex flex-wrap gap-1">
                <button type="button" onclick="dlStartFocus(${refArgs(r)})" class="tactile-btn px-2.5 py-1 rounded-full bg-olive text-cream editorial-mono text-[10px] font-semibold">▶ 10 min</button>
                <button type="button" onclick="dlDone(${refArgs(r)})" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px]">✓ Fiz</button>
                <button type="button" onclick="dlAskMove(${refArgs(r)})" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px]">Remarcar</button>
                ${isLate && r.kind === 'g' ? `<button type="button" onclick="dlDrop(${refArgs(r)})" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] text-muted">Deixar de lado</button>` : ''}
              </div>`}
          `}` : ''}
      </div>`;
  };
  return `
    <div class="${card}">
      <div class="flex items-center justify-between gap-2">
        ${label('Prazos', 'text-ochre')}
        <span class="editorial-mono text-[10px] text-muted">próximos 14 dias</span>
      </div>
      ${late.length ? `
        <p class="text-[11px] text-muted">Estes passaram da data. Sem culpa: escolha o que fazer com cada um.</p>
        <div class="space-y-1.5">${late.map(d => item(d, true)).join('')}</div>` : ''}
      ${shown.length ? `<div class="space-y-1.5">${shown.map(d => item(d, false)).join('')}</div>`
        : late.length ? '' : `<p class="text-xs text-muted">Nenhum prazo nos próximos 14 dias.</p>`}
      ${more > 0 ? `<button type="button" onclick="openPlannerModal('semana')" class="editorial-mono text-[10.5px] text-slateBlue underline">+${more} na semana</button>` : ''}
    </div>`;
}

// ===================== VOLTA LEVE =====================
// Se você ficou 3 dias ou mais sem abrir, o app te recebe sem cobrar a pilha.
let welcomeBackDays = 0;
function checkReturnAfterGap() {
  const today = getTodaySlashDate();
  const prev = state.lastSeenDate;
  const gap = prev ? OM.daysBetween(prev, today) : 0;
  if (gap >= 3) welcomeBackDays = gap;
  if (prev !== today) { state.lastSeenDate = today; saveState(false); }
}
function dismissWelcomeBack() { welcomeBackDays = 0; renderTodayView(true); }

function renderWelcomeBackHtml(card, label) {
  if (!welcomeBackDays) return '';
  return `
    <div class="${card} border-olive/40">
      ${label('Que bom te ver', 'text-olive')}
      <p class="text-sm text-ink leading-relaxed">Faz ${welcomeBackDays} dias. Nada acumulou: a trilha continua de onde parou e as revisões voltam aos poucos. Escolha só uma coisa para hoje.</p>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" onclick="dismissWelcomeBack(); openDrawer('ingles', false)" class="tactile-btn px-3 py-1.5 rounded-full bg-olive text-cream editorial-mono text-[10.5px] font-semibold">5 min de inglês</button>
        <button type="button" onclick="dismissWelcomeBack(); document.getElementById('todayDeadlines')?.scrollIntoView({behavior:'smooth'})" class="px-3 py-1.5 rounded-full bg-paper border border-sand editorial-mono text-[10.5px]">Olhar os prazos</button>
        <button type="button" onclick="dismissWelcomeBack()" class="px-3 py-1.5 rounded-full bg-paper border border-sand editorial-mono text-[10.5px] text-muted">Só olhar</button>
      </div>
    </div>`;
}

// ===================== COMO O HOJE APARECE =====================
function renderTodayPrefsHtml(card, label) {
  const p = getUiPrefs();
  const row = (k, txt) => `<label class="flex items-center gap-2 text-xs text-ink cursor-pointer"><input type="checkbox" ${p[k] ? 'checked' : ''} onchange="setUiPref('${k}', this.checked)" class="w-4 h-4 accent-olive" />${txt}</label>`;
  return `
    <details class="${card}">
      <summary class="cursor-pointer">${label('Como o Hoje aparece', 'text-muted')}</summary>
      <div class="mt-2.5 space-y-2">
        ${row('essential', 'Modo essencial: só a prioridade, os prazos e o inglês')}
        ${row('shutdown', 'Mostrar o fechamento do dia')}
        ${row('autoCheckin', 'Abrir o check-in sozinho ao começar o dia')}
      </div>
    </details>`;
}
