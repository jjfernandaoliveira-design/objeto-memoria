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
  startStepFocus(id, o.nextStep || o.title, 'Prazo • 10 minutos');
}
// Usado pelos prazos e pelos sonhos: 10 minutos em um passo só.
function startStepFocus(id, title, label) {
  dlFocus = { id, title, endAt: Date.now() + 10 * 60000 };
  clearInterval(dlFocusTimer);
  dlFocusTimer = setInterval(dlFocusTick, 500);
  renderTodayView(true);
  openFocus(focusShellHtml(`
    <div class="flex-1 flex flex-col items-center justify-center text-center gap-6 py-10">
      <p class="text-sm text-muted">Só isto, por 10 minutos:</p>
      <p class="editorial-serif text-3xl sm:text-4xl leading-snug text-ink max-w-xl">${escapeXml(dlFocus.title)}</p>
      <p id="dlFocusClock" class="keep-mono tabular-nums editorial-mono text-5xl font-semibold text-olive">10:00</p>
      <p class="text-xs text-muted max-w-sm">Quando acabar, você pode parar ou seguir. Os dois contam.</p>
      <button type="button" onclick="dlFinishFocus()" class="px-5 py-2.5 rounded-full bg-ink text-cream editorial-mono text-xs font-semibold">Parar e contar o que fiz</button>
    </div>`, { label: label || '10 minutos', closeLabel: 'Parar' }), () => { if (dlFocus) dlFinishFocus(); });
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
  closeFocus();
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
          <span class="editorial-mono text-[10.5px] whitespace-nowrap ${tone[OM.dueTone(d.diff)]}" title="${escapeXml(d.date)}">${OM.dueLabel(d.diff)}${d.time ? ` às ${escapeXml(d.time)}` : ''}</span>
        </div>
        ${r ? `
          ${focusing ? `
            <div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-olive/10 border border-olive/30">
              <span class="text-[11px] text-ink min-w-0">Só isso agora: <strong>${escapeXml(dlFocus.title)}</strong></span>
              <span id="dlFocusClock" class="keep-mono tabular-nums editorial-mono text-sm font-semibold text-olive">${OM.fmtClock(OM.remainingSeconds(dlFocus.endAt, Date.now()))}</span>
            </div>
            <button type="button" onclick="dlFinishFocus()" class="editorial-mono text-[10.5px] text-olive underline">Parar e contar o que fiz</button>
          ` : `
            ${editHtml(d.nextStep, 'dlStep', [r.kind, r.id, r.courseId || ''], { ph: 'próximo passo (cabe em 10 min)', cls: 'text-[11.5px] text-ink px-1' })}
            ${dlEditing === r.id ? `
              <div class="flex items-center gap-1.5">
                <input type="date" onchange="dlMove(${refArgs(r)}, this.value)" class="min-w-0 flex-1 px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[11px]" />
                <button type="button" onclick="dlEditing=null; renderTodayView(true)" class="shrink-0 px-2.5 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-muted">cancelar</button>
              </div>` : `
              <div class="flex flex-wrap gap-1">
                <button type="button" onclick="dlStartFocus(${refArgs(r)})" class="tactile-btn px-2.5 py-1 rounded-full bg-olive text-cream editorial-mono text-[10px] font-semibold">▶ 10 min</button>
                <button type="button" onclick="dlDone(${refArgs(r)})" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px]">✓ Fiz</button>
                <button type="button" onclick="dlAskMove(${refArgs(r)})" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px]">Remarcar</button>
                ${r.kind === 'g' ? editHtml(d.time, 'dlSetTime', [r.kind, r.id, ''], { ph: 'horário', tag: 'span', empty: '+ horário', cls: 'inline-flex items-center px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px]', after: 'renderTodayView' }) : ''}
                ${isLate && r.kind === 'g' ? `<button type="button" onclick="dlDrop(${refArgs(r)})" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] text-muted">Deixar de lado</button>` : ''}
              </div>`}
          `}` : ''}
      </div>`;
  };
  return `
    <div class="${card}">
      <div class="flex items-center justify-between gap-2">
        ${label('Prazos e compromissos', 'text-ochre')}
        <span class="editorial-mono text-[10px] text-muted">próximos 14 dias</span>
      </div>
      ${late.length ? `
        <p class="text-[11px] text-muted">Estes passaram da data. Sem culpa: escolha o que fazer com cada um.</p>
        <div class="space-y-1.5">${late.map(d => item(d, true)).join('')}</div>` : ''}
      ${shown.length ? `<div class="space-y-1.5">${shown.map(d => item(d, false)).join('')}</div>`
        : late.length ? '' : `<p class="text-xs text-muted">Nada marcado nos próximos 14 dias.</p>`}
      ${more > 0 ? `<button type="button" onclick="openPlannerModal('semana')" class="editorial-mono text-[10.5px] text-slateBlue underline">+${more} na semana</button>` : ''}
      ${openForms['prazo'] ? `
        <div class="p-3 rounded-xl bg-cream/60 border border-sand space-y-2" data-form="prazo">
          <input type="text" id="dlNewTitle" placeholder="Prazo ou compromisso" onkeydown="if(event.key==='Enter') addDeadlineFromToday()" class="w-full px-3 py-2 rounded-lg bg-paper border border-sand text-[13px]" />
          <div class="flex flex-wrap items-center gap-2">
            <input type="date" id="dlNewDate" aria-label="Data" value="${isoToday()}" class="px-2.5 py-1.5 rounded-lg bg-paper border border-sand text-[13px]" />
            <input type="time" id="dlNewTime" aria-label="Horário (opcional)" class="px-2.5 py-1.5 rounded-lg bg-paper border border-sand text-[13px]" />
            <select id="dlNewDur" aria-label="Duração" class="px-2 py-1.5 rounded-lg bg-paper border border-sand text-[13px]">
              <option value="30">30 min</option><option value="60" selected>1 h</option><option value="90">1h30</option><option value="120">2 h</option><option value="180">3 h</option>
            </select>
          </div>
          <p class="text-[11px] text-muted">Sem horário, vira um prazo do dia inteiro. Com horário, vira compromisso na agenda, com aviso 30 minutos antes.</p>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="toggleForm('prazo')" class="px-3.5 py-1.5 rounded-full bg-paper border border-sand text-[12px] text-muted">Cancelar</button>
            <button type="button" onclick="addDeadlineFromToday()" class="px-3.5 py-1.5 rounded-full bg-ink text-cream text-[12px] font-semibold">Guardar</button>
          </div>
        </div>` : formToggleHtml('prazo', 'Prazo ou compromisso')}
    </div>`;
}

function isoToday() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
// Prazo ou compromisso novo, com horário opcional
function addDeadlineFromToday() {
  const t = document.getElementById('dlNewTitle');
  const dt = document.getElementById('dlNewDate');
  const tm = document.getElementById('dlNewTime');
  const du = document.getElementById('dlNewDur');
  const title = t && t.value.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((dt && dt.value) || '');
  if (!title) { if (t) t.focus(); return; }
  if (!m) { showToast('Escolha a data.'); if (dt) dt.focus(); return; }
  const time = tm && /^\d{2}:\d{2}$/.test(tm.value) ? tm.value : '';
  state.generalDeadlines = state.generalDeadlines || [];
  state.generalDeadlines.push({ id: 'gdl-' + Date.now(), title, date: `${m[3]}/${m[2]}/${m[1]}`, category: time ? 'Compromisso' : 'Geral',
    time, duration: time ? Number(du && du.value) || 60 : undefined, nextStep: '', done: false });
  openForms['prazo'] = false;
  saveState(false);
  renderTodayView(true);
  showToast(time ? `Compromisso em ${m[3]}/${m[2]} às ${time}.` : `Prazo em ${m[3]}/${m[2]}.`);
}
// horário de um prazo que já existe (vazio = dia inteiro)
function dlSetTime(kind, id, courseId, val) {
  const o = findDeadlineRef(mkRef(kind, id, courseId));
  if (!o || kind !== 'g') return;
  const v = String(val || '').trim();
  if (v && !/^\d{1,2}:\d{2}$/.test(v)) { showToast('Use o formato 15:30.'); return; }
  o.time = v ? v.padStart(5, '0') : '';
  if (o.time && !o.duration) o.duration = 60;
  saveState(false);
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
        <button type="button" onclick="dismissWelcomeBack(); engStartFocus()" class="tactile-btn px-3 py-1.5 rounded-full bg-olive text-cream editorial-mono text-[10.5px] font-semibold">5 min de inglês</button>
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

// ===================== RECOMEÇAR O CADERNO =====================
// Para depois do período de teste (ou de qualquer fase): zera o histórico e o progresso e mantém a estrutura.
const restartOpts = { modelo: true, conhecimento: false, sonhos: false, frases: false };
let restartArmed = false;
function renderRestartCardHtml() {
  const row = (k, title, desc) => `
    <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-cream/50 border border-sand cursor-pointer">
      <input type="checkbox" ${restartOpts[k] ? 'checked' : ''} onchange="restartOpts['${k}'] = this.checked; restartArmed = false" class="mt-0.5 w-4 h-4 accent-olive shrink-0" />
      <span class="min-w-0"><span class="block text-xs font-semibold text-ink">${title}</span>${desc ? `<span class="block text-[11px] text-muted leading-snug">${desc}</span>` : ''}</span>
    </label>`;
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div>
        <h3 class="editorial-serif text-2xl font-semibold text-ink">Recomeçar o caderno</h3>
        <p class="text-xs text-muted mt-1 leading-relaxed">Para começar de verdade depois de um período de teste.
          <strong class="text-ink">Zera</strong> os dias registrados, minutos, hábitos marcados, escritas do dia, o progresso e os erros do inglês, a Inbox e os post-its, os prazos já feitos e o andamento das disciplinas.
          <strong class="text-ink">Mantém</strong> a formação EAD (último acesso e unidades), disciplinas, calendário, prazos que ainda vão chegar, hábitos, ramos, aparência e configurações.</p>
      </div>
      <div class="space-y-1.5">
        ${row('modelo', 'Acrescentar o modelo inicial', 'Frases de quem estou me tornando, sonhos, metas, hábitos e checklist da semana de partida (sem duplicar o que já existe).')}
        ${row('conhecimento', 'Apagar também o Arcabouço, a Estante e a Trajetória', '')}
        ${row('sonhos', 'Apagar também os sonhos e as imagens do quadro', 'Se não marcar, os sonhos ficam e voltam para "sonhando".')}
        ${row('frases', 'Apagar também as minhas frases', '')}
      </div>
      <p class="text-[11px] text-muted">Vale para todos os aparelhos com a sincronização ligada. Antes de recomeçar, uma cópia do caderno de agora fica no Histórico Local, logo abaixo.</p>
      <button type="button" id="restartBtn" onclick="restartNotebook()" class="tactile-btn px-4 py-2 rounded-full ${restartArmed ? 'bg-terracotta text-cream' : 'bg-ink text-cream'} text-[12px] font-semibold">${restartArmed ? 'Tocar de novo para recomeçar' : 'Recomeçar o caderno'}</button>
    </div>`;
}
async function restartNotebook() {
  if (!restartArmed) {
    restartArmed = true;
    renderDrawerContent('estudio');
    setTimeout(() => { if (restartArmed) { restartArmed = false; if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio'); } }, 6000);
    return;
  }
  restartArmed = false;
  try { saveDailySnapshot('antes-do-recomeco'); } catch (e) {}
  state = OM.resetNotebook(state, { ...restartOpts, modelo: restartOpts.modelo ? MODELO_INICIAL : null }, getTodaySlashDate());
  const today = getTodaySlashDate();
  (state.self.affirmations || []).forEach(a => { if (!a.created) a.created = today; });
  (state.dreams || []).forEach(d => { if (!d.created) d.created = today; });
  if (typeof engUi !== 'undefined') { engUi.week = null; engUi.session = null; engUi.chips = {}; engUi.show = {}; }
  welcomeBackDays = 0;
  saveState(false);
  if (typeof persistNow === 'function') await persistNow();
  if (typeof isSyncOn === 'function' && isSyncOn()) { try { await writeRemoteState(state, true); } catch (e) {} }
  closeDrawer();
  setAppView('hoje');
  renderRadialMap();
  renderTodayView(true);
  updateInboxBadge();
  celebrate('Página nova.', 'O caderno recomeça hoje.');
}
