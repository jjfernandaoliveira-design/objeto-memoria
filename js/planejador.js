/* Objeto Memória • Planejador
   Semana, Revisar, Histórico e Metas. */

// =========================================================================
// DEDICATED PLANNER MODAL (Hoje, Semana, Revisar, Histórico, Metas)
// =========================================================================
// Prazos dos próximos 14 dias. Entregas e prazos gerais atrasados continuam aparecendo (sem sumir depois de 3 dias),
// porque são os que precisam de uma decisão: fazer, remarcar ou deixar de lado.
// ref = onde o item mora, para as ações da tela Hoje (feito, remarcar, próximo passo).
function getUpcoming14DaysDeadlines() {
  const out = [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const pushItem = (title, br, tag, ref, extra = {}) => {
    const d = OM.parseBr(br);
    if (!d) return;
    const diff = Math.round((d - now) / 86400000);
    if (diff <= 14 && (diff >= -3 || ref)) out.push({ title, date: br, diff, tag, ref, ...extra });
  };
  (state.quadCourses || []).forEach(c => {
    pushItem(`${c.name} (Encerramento)`, c.deadline, c.term || 'Q1');
    (c.activities || []).filter(a => a.status !== 'concluido').forEach(a =>
      pushItem(`${shortCourseName(c)}: ${a.title}`, a.date, 'Entrega', { kind: 'act', id: a.id, courseId: c.id }, { nextStep: a.nextStep || '' }));
    (c.bibliography || []).filter(b => b.status !== 'concluido').forEach(b => pushItem(`Leitura: ${b.title}`, b.date, 'Leitura'));
  });
  (state.generalDeadlines || []).filter(g => !g.done).forEach(g =>
    pushItem(g.title, g.date, g.category || 'Geral', { kind: 'g', id: g.id }, { nextStep: g.nextStep || '' }));
  return out.sort((a, b) => a.diff - b.diff);
}

function openPlannerModal(tab = 'semana') {
  // o dia a dia mora na tela Hoje; quem pedia o Planejador em "hoje" vai para lá
  if (tab === 'hoje') { closeDrawer && activeDrawerDomain && closeDrawer(); setAppView('hoje'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  activePlannerTab = tab || activePlannerTab;
  renderPlannerModalContent();
  document.getElementById('dedicatedPlannerModal').classList.remove('hidden');
}

function closePlannerModal() {
  document.getElementById('dedicatedPlannerModal').classList.add('hidden');
}

function setPlannerTab(tab) {
  activePlannerTab = tab;
  renderPlannerModalContent();
}

function toggleMinimumDayMode(val) {
  state.dailyLog.minimumDayMode = Boolean(val);
  saveState(false);
  renderPlannerModalContent();
}

function updateTopPriorityText(idx, val) {
  state.dailyLog.topPriorities = state.dailyLog.topPriorities || [{ id: 'p1', text: '', done: false }, { id: 'p2', text: '', done: false }, { id: 'p3', text: '', done: false }];
  state.dailyLog.topPriorities[idx].text = val;
  saveState(false);
}

function toggleTopPriorityDone(idx) {
  state.dailyLog.topPriorities = state.dailyLog.topPriorities || [{ id: 'p1', text: '', done: false }, { id: 'p2', text: '', done: false }, { id: 'p3', text: '', done: false }];
  state.dailyLog.topPriorities[idx].done = !state.dailyLog.topPriorities[idx].done;
  saveState(false);
  renderPlannerModalContent();
}

function applyTomorrowPriorityToToday() {
  const txt = state.dailyLog.shutdown && state.dailyLog.shutdown.tomorrowPriority1;
  if (!txt) return;
  state.dailyLog.topPriorities[0].text = txt;
  state.dailyLog.shutdown.tomorrowPriority1 = '';
  saveState(true);
  if (!document.getElementById('dailyCheckinModal').classList.contains('hidden')) openDailyCheckinModal();
  if (!document.getElementById('dedicatedPlannerModal').classList.contains('hidden')) renderPlannerModalContent();
}

function addPlannerInboxItem() {
  const inp = document.getElementById('plannerQuickInboxInput');
  if (!inp || !inp.value.trim()) return;
  state.inboxItems.unshift({
    id: 'inb-' + Date.now(),
    text: inp.value.trim(),
    tag: 'Tarefa',
    color: '#D6E4CD',
    createdAt: getTodaySlashDate()
  });
  updateInboxBadge();
  saveState(false);
  renderPlannerModalContent();
}

function promoteInboxToPriority(itemId) {
  const item = (state.inboxItems || []).find(i => i.id === itemId);
  if (!item) return;
  const slot = (state.dailyLog.topPriorities || []).find(p => !p.text.trim());
  if (!slot) { showToast('As 3 prioridades do dia já estão preenchidas'); return; }
  slot.text = item.text;
  state.inboxItems = state.inboxItems.filter(i => i.id !== itemId);
  updateInboxBadge();
  saveState(true);
  renderPlannerModalContent();
}

function toggleDailyReminderEnabled(enabled) {
  state.dailyLog.dailyReminder = state.dailyLog.dailyReminder || { enabled: false, time: '20:00', lastTriggeredDate: '' };
  state.dailyLog.dailyReminder.enabled = Boolean(enabled);
  if (enabled && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  saveState(true);
}

function updateDailyReminderTime(val) {
  state.dailyLog.dailyReminder = state.dailyLog.dailyReminder || { enabled: false, time: '20:00', lastTriggeredDate: '' };
  state.dailyLog.dailyReminder.time = val;
  saveState(false);
}

function startDailyReminderWatcher() {
  setInterval(() => {
    const rem = state.dailyLog && state.dailyLog.dailyReminder;
    if (!rem || !rem.enabled || !rem.time) return;
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const today = getTodaySlashDate();
    if (hm >= rem.time && rem.lastTriggeredDate !== today) {
      rem.lastTriggeredDate = today;
      saveState(false);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Objeto Memória', { body: 'Hora de revisar suas 3 prioridades e fechar o dia.' });
      } else {
        showToast('Lembrete diário: hora de revisar suas prioridades!');
      }
    }
  }, 30000);
}

function archiveTodayToHistory() {
  const doneCount = (state.dailyLog.topPriorities || []).filter(p => p.text.trim() && p.done).length;
  const archDate = state.dailyLog.date || getTodaySlashDate();
  // arquivar de novo no mesmo dia atualiza o registro em vez de duplicar
  state.plannerHistory = (state.plannerHistory || []).filter(h => h.date !== archDate);
  state.plannerHistory.unshift({
    date: archDate,
    mood: state.dailyLog.mood || 'equilibrada',
    completedMinutes: state.dailyLog.completedMinutes || 0,
    prioritiesDone: doneCount,
    accomplished: (state.dailyLog.shutdown && state.dailyLog.shutdown.accomplishedToday) || 'Dia registrado no caderno vivo',
    ...(String(state.dailyLog.reflection || '').trim() ? { note: state.dailyLog.reflection.trim() } : {})
  });
  saveState(true);
  renderPlannerModalContent();
  showToast('Dia arquivado no Histórico!');
}

function addPlannerGoal() {
  const areaEl = document.getElementById('newGoalArea');
  const titleEl = document.getElementById('newGoalTitle');
  const plannedEl = document.getElementById('newGoalPlanned');
  const reviewedEl = document.getElementById('newGoalReviewed');
  if (!titleEl || !titleEl.value.trim()) return;
  const plannedVal = Math.max(0, Math.min(100, Number(plannedEl && plannedEl.value !== '' ? plannedEl.value : 50)));
  const reviewedVal = Math.max(0, Math.min(100, Number(reviewedEl && reviewedEl.value !== '' ? reviewedEl.value : 0)));
  state.plannerGoals = state.plannerGoals || [];
  state.plannerGoals.unshift({
    id: 'goal-' + Date.now(),
    area: (areaEl && areaEl.value) || 'Geral',
    title: titleEl.value.trim(),
    progress: reviewedVal,
    planned: plannedVal,
    reviewed: reviewedVal,
    reviewNote: ''
  });
  saveState(true);
  renderPlannerModalContent();
}

function updatePlannerGoalField(id, field, val) {
  const g = (state.plannerGoals || []).find(x => x.id === id);
  if (!g) return;
  if (field === 'planned' || field === 'reviewed' || field === 'progress') {
    const num = Math.max(0, Math.min(100, Number(val) || 0));
    g[field] = num;
    if (field === 'reviewed') g.progress = num;
  } else {
    g[field] = val;
  }
  saveState(false);
  renderPlannerModalContent();
}

function updatePlannerGoalProgress(id, val) {
  updatePlannerGoalField(id, 'reviewed', val);
}

function removePlannerGoal(id) {
  state.plannerGoals = (state.plannerGoals || []).filter(x => x.id !== id);
  saveState(false);
  renderPlannerModalContent();
}

function renderPlannerModalContent() {
  renderTodayView();
  const card = document.getElementById('dedicatedPlannerCard');
  if (!card) return;
  const reviewBadgeCount = (state.inboxItems || []).length + (state.english.mistakes || []).filter(m => OM.srIsDue(m)).length;
  const tabs = [
    { id: 'semana', label: 'Semana' },
    { id: 'revisar', label: `Revisar (${reviewBadgeCount})` },
    { id: 'historico', label: 'Histórico' },
    { id: 'metas', label: 'Metas' }
  ];

  let bodyHtml = '';
  if (activePlannerTab === 'semana') {
    const wp = state.weeklyPlan || getDefaultState().weeklyPlan;
    const dayOrder = [
      { key: 'seg', label: 'Segunda' },
      { key: 'ter', label: 'Terça' },
      { key: 'qua', label: 'Quarta' },
      { key: 'qui', label: 'Quinta' },
      { key: 'sex', label: 'Sexta' },
      { key: 'sab', label: 'Sábado' },
      { key: 'dom', label: 'Domingo' }
    ];
    const upcoming = getUpcoming14DaysDeadlines();
    const termSlots = getTermSlots();

    bodyHtml = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <input type="text" value="${escapeXml(wp.weekLabel || '')}" oninput="updateWeeklyPlanField('weekLabel', this.value)" class="flex-1 min-w-[12rem] editorial-serif text-xl font-semibold text-ink bg-transparent border-b border-sand focus:border-terracotta focus:outline-none" />
          ${termSlots.some(sl => sl.quinzenal) ? `
            <div class="flex items-center gap-1.5 bg-cream p-1 rounded-full border border-sand">
              <span class="editorial-mono text-[9.5px] uppercase text-muted pl-2">Semana:</span>
              <button type="button" onclick="setQuinzenalWeek('I')" class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] font-semibold ${getEffectiveQuinzenalWeek() === 'I' ? 'bg-slateBlue text-cream' : 'text-ink/75'}">Quinzenal I</button>
              <button type="button" onclick="setQuinzenalWeek('II')" class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] font-semibold ${getEffectiveQuinzenalWeek() === 'II' ? 'bg-slateBlue text-cream' : 'text-ink/75'}">Quinzenal II</button>
            </div>` : ''}
        </div>

        ${termSlots.some(sl => sl.quinzenal) ? `
          <div class="p-3 rounded-xl bg-slateBlue/10 border border-slateBlue/25 text-xs text-ink">
            <strong>Aulas quinzenais nesta semana (${getEffectiveQuinzenalWeek()}):</strong>
            ${termSlots.filter(sl => sl.quinzenal === getEffectiveQuinzenalWeek()).map(sl => `${WEEKDAY_NAMES[sl.day]} ${sl.start}–${sl.end} • ${escapeXml(shortCourseName(sl.course))}`).join(' | ') || 'nenhuma'}
          </div>` : ''}

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          ${dayOrder.map(d => {
            const info = (wp.days && wp.days[d.key]) || { focus: '', tasks: '' };
            return `
              <div class="p-3 rounded-2xl bg-cream/65 border border-sand space-y-1.5">
                <span class="editorial-mono text-[10px] uppercase tracking-wider text-terracotta font-semibold block">${d.label}</span>
                <textarea rows="1" placeholder="Foco do dia..." oninput="updateWeeklyDayField('${d.key}', 'focus', this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur();}" class="w-full text-xs font-semibold text-ink bg-paper px-2.5 py-1.5 rounded-lg border border-sand resize-none overflow-hidden leading-snug">${escapeXml(info.focus || '')}</textarea>
                <textarea rows="2" placeholder="Blocos e tarefas..." oninput="updateWeeklyDayField('${d.key}', 'tasks', this.value)" class="w-full text-[11px] text-muted bg-paper px-2.5 py-1.5 rounded-lg border border-sand">${escapeXml(info.tasks || '')}</textarea>
              </div>
            `;
          }).join('')}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="p-4 rounded-2xl bg-paper border border-sand space-y-2.5">
            <span class="editorial-mono text-[10px] uppercase tracking-wider text-olive font-semibold block">Checklist da Semana</span>
            <div class="space-y-1.5">
              ${(wp.generalChecks || []).map(chk => `
                <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-cream/60 border border-sand text-xs">
                  <button type="button" onclick="toggleWeeklyGeneralCheck('${chk.id}')" class="flex items-center gap-2 text-left flex-1">
                    <span class="w-4 h-4 rounded border flex items-center justify-center text-[10px] ${chk.done ? 'bg-olive border-olive text-cream' : 'bg-paper border-sand text-transparent'}">✓</span>
                    <span class="${chk.done ? 'line-through text-muted' : 'text-ink'}">${escapeXml(chk.text)}</span>
                  </button>
                  <button type="button" onclick="removeWeeklyGeneralCheck('${chk.id}')" class="text-muted text-xs px-1">✕</button>
                </div>
              `).join('')}
            </div>
            <div class="flex gap-1.5">
              <input type="text" id="newWeeklyCheckInput" placeholder="Novo compromisso semanal..." onkeydown="if(event.key==='Enter') addWeeklyGeneralCheck()" class="flex-1 px-2.5 py-1.5 rounded-xl bg-cream border border-sand text-xs" />
              <button type="button" onclick="addWeeklyGeneralCheck()" class="px-3 py-1.5 rounded-xl bg-olive text-cream editorial-mono text-[10px] font-semibold">+</button>
            </div>
          </div>

          <div class="p-4 rounded-2xl bg-paper border border-sand space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="editorial-mono text-[10px] uppercase tracking-wider text-slateBlue font-semibold">Radar de Prazos (Próximos 14 dias)</span>
              <button type="button" onclick="exportCalendarIcs()" title="Baixar aulas e prazos para o Google Agenda, Apple Calendário ou Outlook" class="shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-slateBlue">📅 .ics</button>
            </div>
            ${upcoming.length === 0 ? `<p class="text-xs text-muted">Nenhum prazo imediato nos próximos 14 dias.</p>` : `
              <div class="space-y-1.5 max-h-40 overflow-y-auto">
                ${upcoming.map(u => `
                  <div class="p-2 rounded-xl bg-cream/60 border border-sand flex items-center justify-between gap-2 text-xs">
                    <span class="truncate text-ink">${escapeXml(u.title)}</span>
                    <span class="editorial-mono text-[10px] text-slateBlue shrink-0">${escapeXml(u.date)}</span>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  } else if (activePlannerTab === 'revisar') {
    const inboxList = state.inboxItems || [];
    const activeMistakes = (state.english.mistakes || []).filter(m => OM.srIsDue(m));
    const wr = (state.weeklyPlan && state.weeklyPlan.weeklyReview) || { wins: '', adjustments: '' };

    bodyHtml = `
      <div class="space-y-4">
        <div class="p-4 rounded-2xl bg-cream/65 border border-sand space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="editorial-mono text-[10px] uppercase tracking-wider text-ochre font-semibold">Post-its Pendentes no Inbox (${inboxList.length})</span>
            <button type="button" onclick="closePlannerModal(); openInboxModal();" class="px-3 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] text-ink">Abrir Mural Inbox ↗</button>
          </div>
          ${inboxList.length === 0 ? `<p class="text-xs text-muted">Mural do Inbox limpo!</p>` : `
            <div class="space-y-2">
              ${inboxList.map(it => `
                <div class="p-3 rounded-xl border border-black/15 flex flex-wrap items-center justify-between gap-2 text-xs" style="background-color:${it.color || '#F6E7B4'}">
                  <div class="min-w-0 flex-1 text-[#231F1D]">
                    <span class="editorial-mono text-[10px] font-bold uppercase">[${escapeXml(it.tag)}]</span> ${escapeXml(it.text)}
                  </div>
                  <button type="button" onclick="promoteInboxToPriority('${it.id}')" class="px-2.5 py-1 rounded-full bg-[#231F1D] text-white editorial-mono text-[10px]">↑ Prioridade Hoje</button>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="p-4 rounded-2xl bg-paper border border-sand space-y-2">
          <span class="editorial-mono text-[10px] uppercase tracking-wider text-terracotta font-semibold block">Revisões de hoje em Inglês (${activeMistakes.length})</span>
          ${activeMistakes.length === 0 ? `<p class="text-xs text-muted">Nenhum erro pendente de revisão.</p>` : `
            <div class="space-y-1.5">
              ${activeMistakes.slice(0, 5).map(m => `
                <div class="p-2.5 rounded-xl bg-cream/60 border border-sand flex items-center justify-between gap-2 text-xs">
                  <span class="text-ink font-medium truncate">${escapeXml(m.natural)}</span>
                  <span class="flex gap-1 shrink-0"><button type="button" title="Errei: volta amanhã" onclick="markMistakeReviewed('${m.id}', 'again'); renderPlannerModalContent();" class="px-2 py-1 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[10px] font-semibold">✗</button><button type="button" title="Lembrei" onclick="markMistakeReviewed('${m.id}', 'good'); renderPlannerModalContent();" class="px-2.5 py-1 rounded-full bg-olive/15 text-olive editorial-mono text-[10px] font-semibold">✓ Lembrei</button></span>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="p-4 rounded-2xl bg-paper border border-sand space-y-2">
          <span class="editorial-mono text-[10px] uppercase tracking-wider text-plum font-semibold block">Revisão Semanal (15 min)</span>
          <textarea rows="2" placeholder="O que funcionou bem nesta semana?" oninput="updateWeeklyReviewField('wins', this.value)" class="w-full p-2.5 rounded-xl bg-cream/60 border border-sand text-xs">${escapeXml(wr.wins || '')}</textarea>
          <textarea rows="2" placeholder="O que calibrar para a próxima semana?" oninput="updateWeeklyReviewField('adjustments', this.value)" class="w-full p-2.5 rounded-xl bg-cream/60 border border-sand text-xs">${escapeXml(wr.adjustments || '')}</textarea>
          <div class="flex justify-end"><button type="button" onclick="archiveReview('semana')" class="tactile-btn px-3.5 py-1.5 rounded-full bg-plum text-cream editorial-mono text-[10.5px] font-semibold">Arquivar revisão da semana</button></div>
        </div>

        ${renderMonthlyReviewHtml()}
        ${renderReviewArchiveHtml()}
      </div>
    `;
  } else if (activePlannerTab === 'historico') {
    const hist = state.plannerHistory || [];
    bodyHtml = `
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="editorial-mono text-[10px] uppercase tracking-wider text-muted font-semibold">Registro de Dias & Ritmos</span>
          <span class="editorial-mono text-[10px] text-muted">${hist.length} registro(s)</span>
        </div>
        ${hist.length === 0 ? `<p class="text-xs text-muted">Nenhum dia arquivado ainda.</p>` : hist.map(h => {
          const mObj = MOOD_PRESETS[h.mood] || MOOD_PRESETS.equilibrada;
          return `
            <div class="p-3.5 rounded-2xl bg-cream/65 border border-sand flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="space-y-0.5">
                <div class="flex items-center gap-2">
                  <span class="editorial-mono font-semibold text-ink">${escapeXml(h.date)}</span>
                  <span class="px-2 py-0.5 rounded-full text-cream editorial-mono text-[10px]" style="background:${mObj.color}">${escapeXml(mObj.label)}</span>
                </div>
                <p class="text-ink/85">${escapeXml(h.accomplished || '')}</p>
              </div>
              <div class="editorial-mono text-[10.5px] text-muted text-right">
                <div>${h.completedMinutes || 0} min focados</div>
                <div>${h.prioritiesDone || 0} prioridades</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (activePlannerTab === 'metas') {
    const goals = state.plannerGoals || [];
    bodyHtml = `
      <div class="space-y-4">
        <div class="p-4 rounded-2xl bg-cream/70 border border-sand space-y-2.5">
          <span class="editorial-mono text-[10px] uppercase tracking-wider text-terracotta font-semibold block">+ Nova Meta (Planejado vs. Revisado)</span>
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <select id="newGoalArea" class="sm:col-span-3 px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs">
              <option value="Graduação">Graduação</option>
              <option value="Inglês">Inglês</option>
              <option value="Trajetória">Trajetória</option>
              <option value="Arcabouço">Arcabouço</option>
              <option value="Geral">Geral</option>
            </select>
            <input type="text" id="newGoalTitle" placeholder="Descrição da meta..." class="sm:col-span-5 px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs" />
            <input type="number" id="newGoalPlanned" min="0" max="100" value="50" title="Planejado (%)" placeholder="Plan. %" class="sm:col-span-2 px-2.5 py-1.5 rounded-xl bg-paper border border-sand editorial-mono text-xs" />
            <input type="number" id="newGoalReviewed" min="0" max="100" value="0" title="Revisado (%)" placeholder="Rev. %" class="sm:col-span-2 px-2.5 py-1.5 rounded-xl bg-paper border border-sand editorial-mono text-xs" />
          </div>
          <div class="flex justify-end">
            <button type="button" onclick="addPlannerGoal()" class="tactile-btn px-4 py-1.5 rounded-full bg-terracotta text-cream editorial-mono text-[11px] font-semibold">+ Adicionar Meta</button>
          </div>
        </div>

        <div class="space-y-2.5">
          ${goals.length === 0 ? `<p class="text-xs text-muted">Nenhuma meta cadastrada ainda.</p>` : goals.map(g => {
            const planned = Number(g.planned !== undefined ? g.planned : g.progress || 0);
            const reviewed = Number(g.reviewed !== undefined ? g.reviewed : g.progress || 0);
            const gap = reviewed - planned;
            const gapBadge = gap >= 0
              ? `<span class="px-2 py-0.5 rounded-full bg-olive/15 text-olive editorial-mono text-[10px] font-semibold">${gap === 0 ? 'No alvo' : `+${gap}% acima`}</span>`
              : `<span class="px-2 py-0.5 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[10px] font-semibold">${gap}% vs. planejado</span>`;

            return `
              <div class="p-3.5 rounded-2xl bg-paper border border-sand space-y-2.5">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
                    <span class="px-2.5 py-0.5 rounded-full bg-cream border border-sand editorial-mono text-[10px] font-semibold text-ink">${escapeXml(g.area)}</span>
                    ${g.statusTag ? `<span class="px-2 py-0.5 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-muted">${escapeXml(g.statusTag)}</span>` : ''}
                    <input
                      type="text"
                      value="${escapeXml(g.title)}"
                      oninput="updatePlannerGoalField('${g.id}', 'title', this.value)"
                      class="text-xs font-semibold text-ink bg-transparent flex-1 min-w-[160px] focus:outline-none"
                    />
                  </div>
                  <div class="flex items-center gap-2">
                    ${gapBadge}
                    <button type="button" onclick="removePlannerGoal('${g.id}')" class="text-muted hover:text-terracotta text-xs px-1">✕</button>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div class="p-2.5 rounded-xl bg-cream/60 border border-sand space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="editorial-mono text-[10px] uppercase text-slateBlue font-semibold">Planejado</span>
                      <span class="editorial-mono text-xs font-bold text-slateBlue">${planned}%</span>
                    </div>
                    <input type="range" min="0" max="100" value="${planned}" onchange="updatePlannerGoalField('${g.id}', 'planned', this.value)" />
                  </div>

                  <div class="p-2.5 rounded-xl bg-cream/60 border border-sand space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="editorial-mono text-[10px] uppercase text-terracotta font-semibold">Revisado (Real)</span>
                      <span class="editorial-mono text-xs font-bold text-terracotta">${reviewed}%</span>
                    </div>
                    <input type="range" min="0" max="100" value="${reviewed}" onchange="updatePlannerGoalField('${g.id}', 'reviewed', this.value)" />
                  </div>
                </div>

                <input
                  type="text"
                  value="${escapeXml(g.reviewNote || '')}"
                  placeholder="Nota de revisão (o que avançou ou ajustou nesta meta)..."
                  oninput="updatePlannerGoalField('${g.id}', 'reviewNote', this.value)"
                  class="w-full px-3 py-1.5 rounded-xl bg-cream/50 border border-sand text-[11px] text-ink/85 focus:bg-paper focus:outline-none"
                />
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  card.innerHTML = `
    <div class="flex items-start justify-between gap-3 border-b border-sand pb-3">
      <div>
        <h3 class="editorial-serif text-2xl sm:text-3xl font-semibold text-ink">Planejador</h3>
        <p class="text-xs text-muted mt-0.5">${escapeXml(getEditorialLongDate())}</p>
      </div>
      <button type="button" onclick="closePlannerModal()" class="w-9 h-9 rounded-full bg-cream border border-sand flex items-center justify-center text-ink text-xs">✕</button>
    </div>

    <div data-swipe-tabs role="tablist" class="flex flex-wrap items-center gap-1.5">
      ${tabs.map(t => `
        <button
          type="button" role="tab" aria-selected="${activePlannerTab === t.id}"
          onclick="setPlannerTab('${t.id}')"
          class="px-4 py-1.5 rounded-full editorial-mono text-xs font-medium transition-colors ${activePlannerTab === t.id ? 'bg-terracotta text-cream' : 'bg-cream border border-sand text-ink hover:border-terracotta/50'}"
        >${escapeXml(t.label)}</button>
      `).join('')}
    </div>

    <div>${bodyHtml}</div>
  `;
}
