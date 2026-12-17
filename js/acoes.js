/* Objeto Memória • Ações
   Constância de 28 dias e as ações de cada eixo (adicionar, editar, remover). */

// =========================================================================
// CONSISTENCY 28 DAYS HEATMAP (EVOLUÇÃO)
// =========================================================================
function renderConsistency28DaysCard() {
  const historyMap = { ...(state.dailyActivityLog || {}) };
  (state.plannerHistory || []).forEach(h => {
    if (h.date) historyMap[h.date] = Math.max(historyMap[h.date] || 0, Number(h.completedMinutes || 0));
  });
  const todayBr = getTodaySlashDate();
  historyMap[todayBr] = Math.max(historyMap[todayBr] || 0, Number(state.dailyLog.completedMinutes || 0));

  const days = [];
  const now = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const br = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    const mins = historyMap[br] || 0;
    days.push({ br, dayNum: d.getDate(), mins });
  }
  const activeDaysCount = days.filter(d => d.mins > 0).length;

  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold block">Presença & Ritmo Gentil</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">Mapa Visual de Constância (Últimos 28 Dias)</h3>
        </div>
        <span class="px-3 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink">${activeDaysCount} dia(s) com presença</span>
      </div>
      <div class="cq-days gap-1.5">
        ${days.map(d => {
          let bg = 'bg-cream/60 border-sand text-muted';
          if (d.mins >= 40) bg = 'bg-olive text-cream border-olive font-semibold';
          else if (d.mins >= 15) bg = 'bg-olive/45 text-ink border-olive/50 font-semibold';
          else if (d.mins > 0) bg = 'bg-ochre/30 text-ink border-ochre/40';
          return `
            <div title="${d.br}: ${d.mins} min" class="p-1.5 rounded-lg border text-center editorial-mono text-[10px] ${bg}">
              <div>${String(d.dayNum).padStart(2, '0')}</div>
              <div class="text-[8.5px] opacity-80">${d.mins > 0 ? `${d.mins}m` : '·'}</div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="flex flex-wrap items-center gap-3 editorial-mono text-[10px] text-muted pt-1">
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-cream border border-sand inline-block"></span> Pausa</span>
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-ochre/30 border border-ochre/40 inline-block"></span> Leve (5m+)</span>
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-olive/45 border border-olive/50 inline-block"></span> Constante (15m+)</span>
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded bg-olive inline-block"></span> Fluindo (40m+)</span>
      </div>
    </div>
  `;
}

// Compromisso com horário: termina depois da duração (sem passar da meia-noite)
function addMinutesToTime(hhmm, mins) {
  const [h, m] = String(hhmm).split(':').map(Number);
  const t = Math.min(23 * 60 + 59, h * 60 + m + mins);
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}
// Prazos avisam 3 dias antes e na véspera, às 9h (dá tempo de começar sem correria).
const PRAZO_ALARMS = ['-P2DT15H', '-PT15H'];
// Tudo o que vai para a agenda: prazos, aulas, entregas, avaliações e a trilha de inglês.
function collectCalendarEvents() {
  const events = [];
  (state.generalDeadlines || []).filter(g => !g.done).forEach(g =>
    events.push({ uid: g.id, title: g.title, date: g.date, category: g.category || 'Prazo',
      ...(g.time ? { startTime: g.time, endTime: addMinutesToTime(g.time, Number(g.duration) || 60), alarm: ['-P1D', '-PT30M'] } : { alarm: PRAZO_ALARMS }),
      description: g.nextStep ? 'Próximo passo: ' + g.nextStep : '' }));
  (state.quadCourses || []).forEach(c => {
    const name = shortCourseName(c);
    if (c.deadline) events.push({ uid: c.id + '-fim', title: `Encerramento: ${name}`, date: c.deadline, category: 'Graduação' });
    (c.activities || []).filter(a => a.status !== 'concluido').forEach(a =>
      events.push({ uid: a.id, title: `${a.title} (${name})`, date: a.date, category: 'Entrega', alarm: PRAZO_ALARMS,
        description: a.nextStep ? 'Próximo passo: ' + a.nextStep : '' }));
    (c.assessments || []).filter(av => av.date).forEach(av =>
      events.push({ uid: av.id, title: `${av.title} (${name})`, date: av.date, category: 'Avaliação', alarm: PRAZO_ALARMS }));
    if (courseYear(c) === getTermYear(c.term || 'Q1')) OM.classEvents(c, getTermCalendar(c.term || 'Q1')).forEach(ev => events.push(ev));
  });
  OM.trackEvents(TRILHA_INGLES, getTrack().prefs).forEach(ev => events.push(ev));
  formacaoCalendarEvents().forEach(ev => events.push(ev));
  return events.filter(e => OM.parseBr(e.date));
}

function exportCalendarIcs() {
  const valid = collectCalendarEvents();
  if (!valid.length) { showToast('Nenhuma aula ou prazo com data para exportar.'); return; }
  const blob = new Blob([OM.buildIcs(valid)], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'objeto-memoria-agenda.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast(`${valid.length} evento(s) exportado(s). Abra o arquivo para importar na sua agenda.`);
}

function registerOfflineServiceWorker() {
  // Pede ao navegador para não apagar os dados do caderno por falta de espaço
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  if (!('serviceWorker' in navigator)) return;
  if (!/^https:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
function triggerJsonImport() { document.getElementById('jsonImportInput').click(); }
function handleJsonImportFile(e) {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = function (ev) {
    try {
      const parsed = JSON.parse(ev.target.result);
      if (!parsed || typeof parsed !== 'object' || (!parsed.branches && !parsed.dailyLog && !parsed.quadCourses)) {
        showToast('Arquivo JSON não parece ser do Objeto Memória.');
        return;
      }
      saveDailySnapshot('pre-import');
      replaceStateFrom(parsed);
      showToast('Dados do arquivo .json importados com sucesso!');
    } catch (err) {
      showToast('Erro ao ler o arquivo .json.');
    } finally {
      e.target.value = '';
    }
  };
  r.readAsText(f);
}

function exportMarkdownSummary() {
  const lines = [];
  lines.push(`# ${state.identity.title || 'Objeto Memória'} — ${state.identity.subtitle || 'trajetória de vida'}`);
  lines.push(`*Exportado em ${getEditorialLongDate()}*`);
  lines.push('');

  lines.push('## 1. Trajetória Biográfica');
  (state.trajectory || []).forEach(t => {
    lines.push(`- **${t.period}** — **${t.title}** *(${t.tag})*: ${t.summary}`);
  });
  lines.push('');

  lines.push('## 2. Minha Estante (Repertório Cultural & Leituras Livres)');
  (state.freeConsumption || []).forEach(f => {
    lines.push(`- **[${f.sector}] ${f.title}**${f.author ? ` (${f.author})` : ''} — *${f.status}*: ${f.reflection || ''}`);
  });
  lines.push('');

  lines.push('## 3. Arcabouço de Pesquisa & Fichamentos');
  (state.arcabouco || []).forEach(a => {
    lines.push(`### ${a.title}`);
    lines.push(`*${a.category} • ${a.source} • ${a.date}*`);
    lines.push('');
    lines.push(a.body || '');
    lines.push('');
  });

  lines.push('## 4. Graduação — Disciplinas & Conceitos');
  (state.quadCourses || []).forEach(c => {
    lines.push(`- **${c.name}** (${c.term || 'Q1'} • TPI ${c.tpi || '—'} • Faltas: ${c.absences || 0}/${c.maxAbsences || 9}${c.conceptUFABC ? ` • Conceito: ${c.conceptUFABC}` : ''})`);
  });
  lines.push('');

  lines.push('## 5. Diário (uma linha por dia)');
  (state.plannerHistory || []).filter(h => h.note || (h.accomplished && h.accomplished !== 'Dia registrado automaticamente')).forEach(h => {
    const habs = (state.habitLog && state.habitLog[h.date]) || [];
    const habNames = habs.map(id => (state.habits.find(x => x.id === id) || {}).label).filter(Boolean);
    lines.push(`- **${h.date}** — ${h.note || h.accomplished}${h.note && h.accomplished ? ` *(${h.accomplished})*` : ''}${habNames.length ? ` · hábitos: ${habNames.join(', ')}` : ''}`);
  });
  lines.push('');

  lines.push('## 6. Revisões');
  (state.reviewArchive || []).forEach(r => {
    lines.push(`### ${r.period}`);
    if (r.wins) lines.push(`- Funcionou: ${r.wins}`);
    if (r.adjustments) lines.push(`- Calibrar: ${r.adjustments}`);
    lines.push(`- ${r.activeDays || 0} dia(s) com presença • ${fmtHours(r.minutes || 0)}`);
    lines.push('');
  });

  lines.push('## 7. Inglês — Caderno de Estruturas Naturais');
  ((state.english && state.english.mistakes) || []).forEach(m => {
    lines.push(`- ~~${m.original}~~ → **${m.natural}** ${m.context ? `*(${m.context})*` : ''}`);
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `objeto-memoria-caderno-${getTodaySlashDate().replace(/\//g, '-')}.md`;
  a.click();
  showToast('Caderno editorial (.md) exportado!');
}

function handleResetDefaultsClick() {
  if (!resetArmed) {
    resetArmed = true;
    const b = document.getElementById('resetConfirmBtn');
    if (b) b.textContent = 'Confirmar restauração';
    setTimeout(() => { resetArmed = false; }, 3000);
    return;
  }
  resetArmed = false;
  state = getDefaultState();
  applyThemeVariables();
  updateInboxBadge();
  renderRadialMap();
  saveState(true);
  if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
  showToast('Configurações e caderno restaurados ao padrão!');
}

// Domain handlers
function toggleCustomBlocksMenu(domainId) {
  expandedCustomBlocksDomains[domainId] = !expandedCustomBlocksDomains[domainId];
  renderDrawerContent(domainId);
}

function updateWeeklyPlanField(field, val) {
  state.weeklyPlan = state.weeklyPlan || getDefaultState().weeklyPlan;
  state.weeklyPlan[field] = val;
  saveState(false);
}

function updateWeeklyDayField(dayKey, field, val) {
  state.weeklyPlan = state.weeklyPlan || getDefaultState().weeklyPlan;
  state.weeklyPlan.days[dayKey] = state.weeklyPlan.days[dayKey] || { focus: '', tasks: '' };
  state.weeklyPlan.days[dayKey][field] = val;
  saveState(false);
}

function toggleWeeklyGeneralCheck(id) {
  const list = (state.weeklyPlan && state.weeklyPlan.generalChecks) || [];
  const item = list.find(i => i.id === id);
  if (item) item.done = !item.done;
  saveState(false);
  renderPlannerModalContent();
}

function addWeeklyGeneralCheck() {
  const inp = document.getElementById('newWeeklyCheckInput');
  if (!inp || !inp.value.trim()) return;
  state.weeklyPlan = state.weeklyPlan || getDefaultState().weeklyPlan;
  state.weeklyPlan.generalChecks = state.weeklyPlan.generalChecks || [];
  state.weeklyPlan.generalChecks.push({
    id: 'wchk-' + Date.now(),
    text: inp.value.trim(),
    done: false
  });
  saveState(false);
  renderPlannerModalContent();
}

function removeWeeklyGeneralCheck(id) {
  if (!state.weeklyPlan) return;
  state.weeklyPlan.generalChecks = (state.weeklyPlan.generalChecks || []).filter(i => i.id !== id);
  saveState(false);
  renderPlannerModalContent();
}

function updateWeeklyReviewField(field, val) {
  state.weeklyPlan = state.weeklyPlan || getDefaultState().weeklyPlan;
  state.weeklyPlan.weeklyReview = state.weeklyPlan.weeklyReview || { wins: '', adjustments: '' };
  state.weeklyPlan.weeklyReview[field] = val;
  saveState(false);
}

function updateShutdownField(field, val) {
  state.dailyLog.shutdown = state.dailyLog.shutdown || { accomplishedToday: '', tomorrowPriority1: '' };
  state.dailyLog.shutdown[field] = val;
  saveState(false);
}

function addGeneralDeadline() {
  const titleEl = document.getElementById('newGeneralDeadlineTitle');
  const catEl = document.getElementById('newGeneralDeadlineCat');
  const dateEl = document.getElementById('newGeneralDeadlineDate');
  if (!titleEl || !titleEl.value.trim() || !dateEl || !dateEl.value.trim()) {
    showToast('Informe título e data (DD/MM/AAAA)');
    return;
  }
  const gdate = cleanDateField(dateEl.value, true);
  if (gdate === null) return;
  state.generalDeadlines = state.generalDeadlines || [];
  state.generalDeadlines.push({
    id: 'gdl-' + Date.now(),
    title: titleEl.value.trim(),
    category: (catEl && catEl.value.trim()) || 'Geral',
    date: gdate,
    done: false
  });
  saveState(true);
  renderDrawerContent('graduacao');
}

function addActivitySubtask(courseId, actId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const a = c && (c.activities || []).find(x => x.id === actId);
  const inp = document.getElementById(`sub-input-${actId}`);
  const dur = document.getElementById(`sub-dur-${actId}`);
  if (!a || !inp || !inp.value.trim()) return;
  a.subtasks = a.subtasks || [];
  a.subtasks.push({
    id: 'sub-' + Date.now(),
    text: inp.value.trim(),
    duration: (dur && dur.value) || '25m',
    done: false
  });
  saveState(false);
  renderDrawerContent('graduacao');
}

function toggleActivitySubtask(courseId, actId, subId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const a = c && (c.activities || []).find(x => x.id === actId);
  const sub = a && (a.subtasks || []).find(s => s.id === subId);
  if (!sub) return;
  sub.done = !sub.done;
  saveState(false);
  renderDrawerContent('graduacao');
}

function removeActivitySubtask(courseId, actId, subId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const a = c && (c.activities || []).find(x => x.id === actId);
  if (!a) return;
  a.subtasks = (a.subtasks || []).filter(s => s.id !== subId);
  saveState(false);
  renderDrawerContent('graduacao');
}

function setCheckinMood(moodKey) {
  const preset = MOOD_PRESETS[moodKey] || MOOD_PRESETS.equilibrada;
  state.dailyLog.mood = moodKey;
  state.dailyLog.targetMinutes = preset.minutes;
  saveState(true);
  renderRadialMap();
  renderDrawerContent('jornada');
}

function updateDailyDate(val) {
  const v = cleanDateField(val, true);
  if (v === null) { if (activeDrawerDomain === 'jornada') renderDrawerContent('jornada'); return; }
  state.dailyLog.date = v;
  saveState(false);
  renderRadialMap();
}

function addDailyMinutes(delta) {
  state.dailyLog.completedMinutes = Math.max(0, (state.dailyLog.completedMinutes || 0) + delta);
  recordAutoConsistencyMinutes(delta);
  saveState(false);
  renderRadialMap();
  renderDrawerContent('jornada');
}

function toggleCheckinClass(courseId) {
  const list = Array.isArray(state.dailyLog.classesToday) ? [...state.dailyLog.classesToday] : [];
  const idx = list.indexOf(courseId);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(courseId);
  state.dailyLog.classesToday = list;
  saveState(false);
  renderDrawerContent('jornada');
}

function toggleDailyChecklistItem(id) {
  const item = (state.dailyLog.checklist || []).find(i => i.id === id);
  if (item) item.done = !item.done;
  saveState(false);
  renderDrawerContent('jornada');
}

function addDailyChecklistItem() {
  const input = document.getElementById('newDailyCheckInput');
  if (!input || !input.value.trim()) return;
  state.dailyLog.checklist = state.dailyLog.checklist || [];
  state.dailyLog.checklist.push({
    id: 'chk-' + Date.now(),
    text: input.value.trim(),
    done: false
  });
  saveState(false);
  renderDrawerContent('jornada');
}

function removeDailyChecklistItem(id) {
  state.dailyLog.checklist = (state.dailyLog.checklist || []).filter(i => i.id !== id);
  saveState(false);
  renderDrawerContent('jornada');
}

function updateDailyChecklistText(id, val) {
  const item = (state.dailyLog.checklist || []).find(i => i.id === id);
  if (item) {
    item.text = val;
    saveState(false);
  }
}

function updateArcaboucoField(id, field, val) {
  const item = (state.arcabouco || []).find(a => a.id === id);
  if (item) {
    item[field] = val;
    saveState(false);
  }
}

function selectQuadTerm(term) {
  state.selectedTerm = term;
  const firstInTerm = coursesOf(term)[0];
  state.activeCourseId = firstInTerm ? firstInTerm.id : null;
  saveState(false);
  renderRadialMap();
  renderDrawerContent('graduacao');
}

// depois de editar horário, TPI ou datas, a disciplina e o mapa se redesenham
function afterGradEdit() { renderDrawerContent('graduacao'); renderRadialMap(); }

function toggleAddCourseForm() {
  showAddCourseForm = !showAddCourseForm;
  renderDrawerContent('graduacao');
}

function toggleCoursesListExpanded() {
  isCoursesListExpanded = !isCoursesListExpanded;
  renderDrawerContent('graduacao');
}

function createQuadCourse() {
  const nameEl = document.getElementById('newCourseName');
  const deadEl = document.getElementById('newCourseDeadline');
  if (!nameEl || !nameEl.value.trim()) return;
  const deadline = cleanDateField(deadEl && deadEl.value);
  if (deadline === null) return;

  const schedEl = document.getElementById('newCourseSchedule');
  const tpiEl = document.getElementById('newCourseTpi');
  const newCourse = {
    id: 'course-' + Date.now(),
    term: state.selectedTerm,
    year: gradViewYear || getTermYear(),
    name: nameEl.value.trim(),
    schedule: (schedEl && schedEl.value.trim()) || '',
    tpi: (tpiEl && tpiEl.value.trim()) || '',
    assessments: [],
    absenceLogs: [],
    deadline,
    absences: 0,
    maxAbsences: 9,
    bibliography: [],
    activities: [],
    studyBlocks: []
  };
  state.quadCourses.push(newCourse);
  state.activeCourseId = newCourse.id;
  showAddCourseForm = false;
  saveState(true);
  renderDrawerContent('graduacao');
}

function selectActiveCourse(courseId) {
  state.activeCourseId = courseId;
  saveState(false);
  renderDrawerContent('graduacao');
}

function deleteQuadCourse(courseId) {
  state.quadCourses = state.quadCourses.filter(c => c.id !== courseId);
  const next = coursesOf(state.selectedTerm)[0];
  state.activeCourseId = next ? next.id : null;
  saveState(true);
  renderDrawerContent('graduacao');
}

function updateCourseMeta(courseId, field, value) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c[field] = value;
  saveState(false);
}

function adjustCourseAbsences(courseId, delta) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c.absences = Math.max(0, (c.absences || 0) + delta);
  if (delta > 0) {
    c.absenceLogs = c.absenceLogs || [];
    c.absenceLogs.unshift({
      id: 'abs-' + Date.now(),
      date: getTodaySlashDate(),
      note: 'Falta registrada'
    });
  }
  saveState(false);
  renderDrawerContent('graduacao');
}

function addCourseAbsenceLog(courseId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  const dateEl = document.getElementById('newAbsenceDateInput');
  const noteEl = document.getElementById('newAbsenceNoteInput');
  const absDate = cleanDateField(dateEl && dateEl.value);
  if (absDate === null) return;
  c.absenceLogs = c.absenceLogs || [];
  c.absenceLogs.unshift({
    id: 'abs-' + Date.now(),
    date: absDate || getTodaySlashDate(),
    note: (noteEl && noteEl.value.trim()) || 'Falta registrada'
  });
  c.absences = (c.absences || 0) + 1;
  saveState(true);
  renderDrawerContent('graduacao');
}

function removeCourseAbsenceLog(courseId, logId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c.absenceLogs = (c.absenceLogs || []).filter(l => l.id !== logId);
  c.absences = Math.max(0, (c.absences || 0) - 1);
  saveState(false);
  renderDrawerContent('graduacao');
}

function addCourseAssessment(courseId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  const titleEl = document.getElementById('newAssessmentTitleInput');
  const dateEl = document.getElementById('newAssessmentDateInput');
  if (!titleEl || !titleEl.value.trim()) {
    showToast('Informe o nome da avaliação');
    return;
  }
  const avDate = cleanDateField(dateEl && dateEl.value);
  if (avDate === null) return;
  c.assessments = c.assessments || [];
  c.assessments.push({
    id: 'av-' + Date.now(),
    title: titleEl.value.trim(),
    weight: 5,
    score: '',
    date: avDate
  });
  saveState(true);
  renderDrawerContent('graduacao');
}

function updateCourseAssessment(courseId, assessmentId, field, value) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const av = c && (c.assessments || []).find(x => x.id === assessmentId);
  if (!av) return;
  if (field === 'date') {
    const v = cleanDateField(value);
    if (v === null) { renderDrawerContent('graduacao'); return; } // volta ao valor anterior
    value = v;
  }
  av[field] = value;
  saveState(false);
  if (field === 'score' || field === 'weight' || field === 'date') renderDrawerContent('graduacao');
}

function removeCourseAssessment(courseId, assessmentId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c.assessments = (c.assessments || []).filter(x => x.id !== assessmentId);
  saveState(false);
  renderDrawerContent('graduacao');
}

function addBibItem(courseId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const input = document.getElementById('newBibTitleInput');
  if (!c || !input || !input.value.trim()) return;
  c.bibliography = c.bibliography || [];
  c.bibliography.push({
    id: 'bib-' + Date.now(),
    title: input.value.trim(),
    status: 'pendente',
    date: getTodaySlashDate(),
    notes: ''
  });
  saveState(false);
  renderDrawerContent('graduacao');
}

function cycleBibStatus(courseId, bibId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const b = c && (c.bibliography || []).find(x => x.id === bibId);
  if (!b) return;
  b.status = b.status === 'concluido' ? 'pendente' : 'concluido';
  saveState(false);
  renderDrawerContent('graduacao');
}

function updateBibField(courseId, bibId, field, value) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const b = c && (c.bibliography || []).find(x => x.id === bibId);
  if (!b) return;
  b[field] = value;
  saveState(false);
  if (field === 'status') renderDrawerContent('graduacao');
}

function removeBibItem(courseId, bibId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c.bibliography = (c.bibliography || []).filter(x => x.id !== bibId);
  saveState(false);
  renderDrawerContent('graduacao');
}

function sendBibToArcabouco(courseId, bibId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const b = c && (c.bibliography || []).find(x => x.id === bibId);
  if (!c || !b || !b.notes.trim()) return;
  state.arcabouco.unshift({
    id: 'arc-' + Date.now(),
    source: c.name,
    category: 'Fichamento',
    date: b.date || getTodaySlashDate(),
    title: b.title,
    body: b.notes.trim()
  });
  saveState(true);
  showToast('Fichamento enviado ao Arcabouço!');
}

function addActivityItem(courseId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const input = document.getElementById('newActTitleInput');
  if (!c || !input || !input.value.trim()) return;
  c.activities = c.activities || [];
  c.activities.push({
    id: 'act-' + Date.now(),
    title: input.value.trim(),
    status: 'pendente',
    date: getTodaySlashDate(),
    subtasks: []
  });
  saveState(false);
  renderDrawerContent('graduacao');
}

function cycleActivityStatus(courseId, actId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const a = c && (c.activities || []).find(x => x.id === actId);
  if (!a) return;
  a.status = a.status === 'concluido' ? 'pendente' : 'concluido';
  saveState(false);
  renderDrawerContent('graduacao');
}

function updateActivityField(courseId, actId, field, value) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const a = c && (c.activities || []).find(x => x.id === actId);
  if (!a) return;
  if (field === 'date') {
    const v = cleanDateField(value, true);
    if (v === null) { renderDrawerContent('graduacao'); return; }
    value = v;
  }
  a[field] = value;
  saveState(false);
  if (field === 'status' || field === 'date') renderDrawerContent('graduacao');
}

function removeActivityItem(courseId, actId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c.activities = (c.activities || []).filter(x => x.id !== actId);
  saveState(false);
  renderDrawerContent('graduacao');
}

function addStudyBlock(courseId, type) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c.studyBlocks = c.studyBlocks || [];
  c.studyBlocks.push({
    id: 'blk-' + Date.now(),
    type,
    title: `${type} — Síntese`,
    content: '',
    status: 'em_andamento',
    date: getTodaySlashDate()
  });
  saveState(false);
  renderDrawerContent('graduacao');
}

function toggleStudyBlockDone(courseId, blkId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const blk = c && (c.studyBlocks || []).find(x => x.id === blkId);
  if (!blk) return;
  blk.status = blk.status === 'concluido' ? 'em_andamento' : 'concluido';
  saveState(false);
  renderDrawerContent('graduacao');
}

function updateStudyBlockField(courseId, blkId, field, value) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const blk = c && (c.studyBlocks || []).find(x => x.id === blkId);
  if (!blk) return;
  blk[field] = value;
  saveState(false);
}

function removeStudyBlock(courseId, blkId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  if (!c) return;
  c.studyBlocks = (c.studyBlocks || []).filter(x => x.id !== blkId);
  saveState(false);
  renderDrawerContent('graduacao');
}

let gradPomodoroEndAt = 0;
let gradPomodoroLink = null; // micropasso em foco: { courseId, actId, subId }

function gradPomodoroRender() { if (activeDrawerDomain === 'graduacao') renderDrawerContent('graduacao'); }
function getGradPomodoroLinkedSub() {
  if (!gradPomodoroLink) return null;
  const c = state.quadCourses.find(x => x.id === gradPomodoroLink.courseId);
  const a = c && (c.activities || []).find(x => x.id === gradPomodoroLink.actId);
  return a && (a.subtasks || []).find(s => s.id === gradPomodoroLink.subId) || null;
}
function stopGradPomodoroTimer() {
  clearInterval(gradPomodoroInterval);
  gradPomodoroInterval = null;
  gradPomodoroRunning = false;
}
function startGradPomodoroTimer() {
  stopGradPomodoroTimer();
  gradPomodoroRunning = true;
  gradPomodoroEndAt = Date.now() + gradPomodoroSeconds * 1000;
  gradPomodoroInterval = setInterval(gradPomodoroTick, 500);
}
function setGradPomodoroMode(minutes) {
  stopGradPomodoroTimer();
  gradPomodoroLink = null;
  gradPomodoroBaseMinutes = OM.parseDurationMin(minutes, 25);
  gradPomodoroPhase = 'focus';
  gradPomodoroSeconds = gradPomodoroBaseMinutes * 60;
  gradPomodoroRender();
}
function resetGradPomodoro() {
  stopGradPomodoroTimer();
  gradPomodoroPhase = 'focus';
  gradPomodoroSeconds = gradPomodoroBaseMinutes * 60;
  gradPomodoroRender();
}
function toggleGradPomodoro() {
  if (gradPomodoroRunning) {
    gradPomodoroSeconds = OM.remainingSeconds(gradPomodoroEndAt, Date.now());
    stopGradPomodoroTimer();
  } else {
    startGradPomodoroTimer();
  }
  gradPomodoroRender();
}
// Calcula o tempo restante pelo relógio (não por contagem de ticks): não atrasa com a aba em segundo plano.
function gradPomodoroTick() {
  gradPomodoroSeconds = OM.remainingSeconds(gradPomodoroEndAt, Date.now());
  if (gradPomodoroSeconds > 0) {
    const disp = document.getElementById('gradPomodoroDisplay');
    if (disp) disp.textContent = OM.fmtClock(gradPomodoroSeconds);
    return;
  }
  stopGradPomodoroTimer();
  const next = OM.pomodoroNext(gradPomodoroPhase, gradPomodoroBaseMinutes, state.pomodoroCycles || 0);
  if (gradPomodoroPhase === 'focus') {
    const base = gradPomodoroBaseMinutes;
    state.pomodoroCycles = next.focusDone;
    state.dailyLog.completedMinutes = (state.dailyLog.completedMinutes || 0) + base;
    recordAutoConsistencyMinutes(base);
    const sub = getGradPomodoroLinkedSub();
    if (sub) { sub.spentMinutes = (sub.spentMinutes || 0) + base; sub.pomodoros = (sub.pomodoros || 0) + 1; }
    gradPomodoroPhase = 'break';
    gradPomodoroSeconds = next.minutes * 60;
    saveState(false);
    renderRadialMap();
    showToast(`Bloco de ${base}m concluído${sub ? ` em “${sub.text}” (${sub.spentMinutes} min no total)` : ''}. Pausa ${next.long ? 'longa ' : ''}de ${next.minutes}m.`);
    startGradPomodoroTimer();
  } else {
    gradPomodoroPhase = 'focus';
    gradPomodoroSeconds = gradPomodoroBaseMinutes * 60;
    showToast('Pausa concluída! Pronto para o próximo bloco.');
  }
  gradPomodoroRender();
}
document.addEventListener('visibilitychange', () => { if (gradPomodoroRunning && !document.hidden) gradPomodoroTick(); });

// Micropasso -> Pomodoro: usa a duração do micropasso, inicia o foco e credita o tempo ao concluir o bloco.
function focusSubtask(courseId, actId, subId) {
  const c = state.quadCourses.find(x => x.id === courseId);
  const a = c && (c.activities || []).find(x => x.id === actId);
  const sub = a && (a.subtasks || []).find(s => s.id === subId);
  if (!sub) return;
  if (gradPomodoroRunning) { showToast('Pause o Pomodoro atual antes de trocar de micropasso.'); return; }
  gradPomodoroLink = { courseId, actId, subId };
  gradPomodoroBaseMinutes = OM.parseDurationMin(sub.duration, 25);
  gradPomodoroPhase = 'focus';
  gradPomodoroSeconds = gradPomodoroBaseMinutes * 60;
  startGradPomodoroTimer();
  showToast(`Foco: ${sub.text} (${gradPomodoroBaseMinutes}m)`);
  gradPomodoroRender();
}

function addDomainCustomBlock(domainId, type) {
  state.domainCustomBlocks = state.domainCustomBlocks || {};
  state.domainCustomBlocks[domainId] = state.domainCustomBlocks[domainId] || [];
  const newBlock = {
    id: 'dcblk-' + Date.now(),
    type,
    title: `${type}`,
    status: 'pendente',
    date: getTodaySlashDate(),
    content: '',
    items: type === 'Checklist Riscável' ? [] : undefined
  };
  state.domainCustomBlocks[domainId].push(newBlock);
  saveState(true);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function removeDomainCustomBlock(domainId, blockId) {
  if (!state.domainCustomBlocks || !state.domainCustomBlocks[domainId]) return;
  state.domainCustomBlocks[domainId] = state.domainCustomBlocks[domainId].filter(b => b.id !== blockId);
  saveState(true);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function updateDomainCustomBlockField(domainId, blockId, field, value) {
  const list = (state.domainCustomBlocks && state.domainCustomBlocks[domainId]) || [];
  const blk = list.find(b => b.id === blockId);
  if (!blk) return;
  blk[field] = value;
  saveState(false);
  if (field === 'status' && activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function toggleDomainCustomBlockDone(domainId, blockId) {
  const list = (state.domainCustomBlocks && state.domainCustomBlocks[domainId]) || [];
  const blk = list.find(b => b.id === blockId);
  if (!blk) return;
  blk.status = blk.status === 'concluido' ? 'pendente' : 'concluido';
  saveState(false);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function addDomainBlockCheckItem(domainId, blockId) {
  const input = document.getElementById(`blk-chk-input-${blockId}`);
  if (!input || !input.value.trim()) return;
  const list = (state.domainCustomBlocks && state.domainCustomBlocks[domainId]) || [];
  const blk = list.find(b => b.id === blockId);
  if (!blk) return;
  blk.items = blk.items || [];
  blk.items.push({ id: 'it-' + Date.now(), text: input.value.trim(), done: false });
  saveState(false);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function toggleDomainBlockCheckItem(domainId, blockId, itemId) {
  const list = (state.domainCustomBlocks && state.domainCustomBlocks[domainId]) || [];
  const blk = list.find(b => b.id === blockId);
  const it = blk && (blk.items || []).find(x => x.id === itemId);
  if (!it) return;
  it.done = !it.done;
  saveState(false);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function removeDomainBlockCheckItem(domainId, blockId, itemId) {
  const list = (state.domainCustomBlocks && state.domainCustomBlocks[domainId]) || [];
  const blk = list.find(b => b.id === blockId);
  if (!blk) return;
  blk.items = (blk.items || []).filter(x => x.id !== itemId);
  saveState(false);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

let cachedBestFemaleVoice = null;
// A voz escolhida e a velocidade valem só para este aparelho (cada aparelho tem vozes diferentes).
const VOICE_PREF_KEY = 'om_voz_ingles';
const RATE_PREF_KEY = 'om_voz_velocidade';
const VOICE_RATES = [{ v: 0.82, label: 'Devagar' }, { v: 0.92, label: 'Natural' }, { v: 1, label: 'Normal' }];

function getVoicePrefs() {
  try {
    return { name: localStorage.getItem(VOICE_PREF_KEY) || '', rate: Number(localStorage.getItem(RATE_PREF_KEY)) || 0.92 };
  } catch (e) { return { name: '', rate: 0.92 }; }
}
function listFemaleEnglishVoices() {
  if (!('speechSynthesis' in window)) return [];
  return (window.speechSynthesis.getVoices() || [])
    .map(v => ({ v, s: OM.scoreFemaleVoice(v) }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map(x => x.v);
}
function pickNaturalFemaleEnglishVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const pref = getVoicePrefs().name;
  const chosen = pref && voices.find(v => v.name === pref);
  cachedBestFemaleVoice = chosen || listFemaleEnglishVoices()[0] || voices.find(v => /^en/i.test(v.lang)) || null;
  return cachedBestFemaleVoice;
}
function shortVoiceName(v) {
  if (!v) return 'padrão do aparelho';
  return v.name.replace(/^Microsoft\s+/, '').replace(/^Google\s+/, 'Google ')
    .replace(/\s+Online\s+\(Natural\)/i, ' (natural)').replace(/\s+-\s+English.*$/i, '');
}

// Fala frase por frase: soa mais natural e evita o corte de textos longos no Chrome.
function speakEnglishText(text) {
  if (!('speechSynthesis' in window)) {
    showToast('Síntese de voz não suportada neste navegador');
    return;
  }
  const cleanText = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleanText) return;

  const runSpeak = () => {
    window.speechSynthesis.cancel();
    const voice = cachedBestFemaleVoice || pickNaturalFemaleEnglishVoice();
    const { rate } = getVoicePrefs();
    const parts = cleanText.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [cleanText];
    parts.map(p => p.trim()).filter(Boolean).forEach(part => {
      const utter = new SpeechSynthesisUtterance(part);
      utter.lang = (voice && voice.lang) || 'en-US';
      if (voice) utter.voice = voice;
      utter.rate = rate;
      utter.pitch = 1;   // tom natural da própria voz
      utter.volume = 1;
      window.speechSynthesis.speak(utter);
    });
  };

  const available = window.speechSynthesis.getVoices();
  if (!available || available.length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = null;
      pickNaturalFemaleEnglishVoice();
      runSpeak();
    };
  } else {
    runSpeak();
  }
}

function setEnglishVoice(name) {
  try { if (name) localStorage.setItem(VOICE_PREF_KEY, name); else localStorage.removeItem(VOICE_PREF_KEY); } catch (e) {}
  pickNaturalFemaleEnglishVoice();
  testEnglishVoice();
  if (activeDrawerDomain === 'ingles') renderDrawerContent('ingles');
}
function setEnglishVoiceRate(rate) {
  try { localStorage.setItem(RATE_PREF_KEY, String(rate)); } catch (e) {}
  testEnglishVoice();
  if (activeDrawerDomain === 'ingles') renderDrawerContent('ingles');
}
function testEnglishVoice() {
  speakEnglishText('Hi! I\'m trying to practice a little every day, and it\'s starting to feel natural.');
}

function renderEnglishVoiceBarHtml() {
  if (!('speechSynthesis' in window)) {
    return `<p class="text-[11px] text-muted">Este navegador não tem leitura em voz alta.</p>`;
  }
  const voices = listFemaleEnglishVoices();
  const current = cachedBestFemaleVoice || pickNaturalFemaleEnglishVoice();
  const prefs = getVoicePrefs();
  const rateLabel = (VOICE_RATES.find(r => r.v === prefs.rate) || VOICE_RATES[1]).label;
  const isGood = current && OM.scoreFemaleVoice(current) >= 60;
  return `
    <details class="rounded-xl bg-cream/60 border border-sand px-3 py-2 text-xs">
      <summary class="cursor-pointer flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span class="editorial-mono text-[10px] uppercase tracking-wider text-olive font-semibold">Voz</span>
        <span class="text-ink">${escapeXml(shortVoiceName(current))}</span>
        <span class="editorial-mono text-[10px] text-muted">• ${rateLabel}</span>
      </summary>
      <div class="mt-2.5 space-y-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <select onchange="setEnglishVoice(this.value)" class="flex-1 min-w-[12rem] px-2.5 py-1.5 rounded-lg bg-paper border border-sand text-xs">
            <option value="" ${prefs.name ? '' : 'selected'}>Automática (a mais natural deste aparelho)</option>
            ${voices.map(v => `<option value="${escapeXml(v.name)}" ${prefs.name === v.name ? 'selected' : ''}>${escapeXml(shortVoiceName(v))} • ${escapeXml(v.lang)}</option>`).join('')}
          </select>
          <button type="button" onclick="testEnglishVoice()" class="tactile-btn shrink-0 px-3 py-1.5 rounded-full bg-olive text-cream editorial-mono text-[10.5px] inline-flex items-center gap-1">${getAudioIconSvg()}<span>Testar</span></button>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="editorial-mono text-[10px] uppercase text-muted mr-1">Velocidade</span>
          ${VOICE_RATES.map(r => `<button type="button" onclick="setEnglishVoiceRate(${r.v})" class="px-2.5 py-1 rounded-full editorial-mono text-[10.5px] border ${prefs.rate === r.v ? 'bg-ink text-cream border-ink' : 'bg-paper border-sand text-ink/80'}">${r.label}</button>`).join('')}
        </div>
        ${isGood ? '' : `
          <p class="text-[11px] text-muted leading-snug">Para uma voz feminina mais natural: no <strong>iPhone/iPad</strong>, vá em Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Inglês e baixe <strong>Ava (Premium)</strong> ou <strong>Zoe (Premium)</strong>. No <strong>computador</strong>, o Edge já traz as vozes "Natural" (Ava, Jenny, Emma). No <strong>Android</strong>, instale as vozes do "Google Speech Services" em inglês.</p>`}
      </div>
    </details>
  `;
}

function markMistakeReviewed(mistakeId, grade = 'good') {
  const m = (state.english.mistakes || []).find(x => x.id === mistakeId);
  if (!m) return;
  if (m.mastered) { // reabrir um item arquivado
    Object.assign(m, { mastered: false, box: 0, reviewCount: 0, lastReview: '', nextReview: getTodaySlashDate() });
    showToast('Estrutura reaberta para revisão.');
  } else {
    const r = OM.srSchedule(m, grade);
    Object.assign(m, r, { reviewCount: grade === 'again' ? 0 : (m.reviewCount || 0) + 1 });
    showToast(r.mastered ? '✓ Estrutura dominada e arquivada!'
      : grade === 'again' ? 'Sem problema: volta amanhã.'
      : `✓ Próxima revisão em ${r.interval} dia${r.interval > 1 ? 's' : ''} (${r.nextReview}).`);
  }
  saveState(false);
  renderDrawerContent('ingles');
}

function promoteMistakeToArcabouco(mistakeId) {
  const m = (state.english.mistakes || []).find(x => x.id === mistakeId);
  if (!m) return;
  state.arcabouco.unshift({
    id: 'arc-' + Date.now(),
    source: `Inglês • Caderno de Erros${m.dayOrigin ? ` (semana ${m.dayOrigin})` : ''}`,
    category: 'Conectivo',
    date: getTodaySlashDate(),
    title: m.natural,
    body: `Ajuste natural: "${m.natural}" (em vez de "${m.original}"). ${m.context ? `Nota: ${m.context}` : ''}`
  });
  saveState(true);
  showToast('Aprendizado promovido ao Arcabouço!');
}

function addDailyMistakeEntry(dayOrigin = 0) {
  const origEl = document.getElementById('newMistakeOriginal');
  const natEl = document.getElementById('newMistakeNatural');
  if (!natEl || !natEl.value.trim()) return;
  state.english.mistakes = state.english.mistakes || [];
  const naturalText = natEl.value.trim();
  state.english.mistakes.unshift({
    id: 'mst-' + Date.now(),
    dayOrigin,
    original: (origEl && origEl.value.trim()) || 'Expressão anotada',
    natural: naturalText,
    context: 'Anotado por você',
    reviewCount: 0,
    mastered: false,
    date: getTodaySlashDate()
  });
  speakEnglishText(naturalText);
  saveState(true);
  renderDrawerContent('ingles');
}

function removeDailyMistakeEntry(id) {
  state.english.mistakes = (state.english.mistakes || []).filter(m => m.id !== id);
  saveState(false);
  renderDrawerContent('ingles');
}

function trackMinutes() { return Number(state.english && state.english.track && state.english.track.prefs && state.english.track.prefs.minutes) || 20; }
// Timer do Inglês: calcula pelo relógio, como o Pomodoro, para não atrasar em segundo plano.
let timerEndAt = 0;
function studyTimerTick() {
  timerSeconds = OM.remainingSeconds(timerEndAt, Date.now());
  const disp = document.getElementById('timerDisplay');
  if (timerSeconds > 0) {
    if (disp) disp.textContent = OM.fmtClock(timerSeconds);
    return;
  }
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;
  timerSeconds = trackMinutes() * 60; // pronto para o próximo ciclo
  showToast('Ciclo de foco concluído!');
  if (activeDrawerDomain === 'ingles') renderDrawerContent('ingles');
}
function toggleStudyTimer() {
  if (timerRunning) {
    timerSeconds = OM.remainingSeconds(timerEndAt, Date.now());
    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;
  } else {
    if (timerSeconds <= 0) timerSeconds = trackMinutes() * 60;
    timerEndAt = Date.now() + timerSeconds * 1000;
    timerRunning = true;
    timerInterval = setInterval(studyTimerTick, 500);
  }
  if (activeDrawerDomain === 'ingles') renderDrawerContent('ingles');
}
document.addEventListener('visibilitychange', () => { if (timerRunning && !document.hidden) studyTimerTick(); });

function setFreeConsumptionFilter(kind, value) {
  if (kind === 'sector') freeConsumptionSectorFilter = value;
  if (kind === 'status') freeConsumptionStatusFilter = value;
  renderDrawerContent('trajetoria');
}

function addFreeConsumptionItem() {
  const secEl = document.getElementById('newFreeSector');
  const stEl = document.getElementById('newFreeStatus');
  const authEl = document.getElementById('newFreeAuthor');
  const titleEl = document.getElementById('newFreeTitle');
  const refEl = document.getElementById('newFreeReflection');
  if (!titleEl || !titleEl.value.trim()) {
    showToast('Informe o título da obra ou leitura');
    return;
  }
  state.freeConsumption = state.freeConsumption || [];
  state.freeConsumption.unshift({
    id: 'fc-' + Date.now(),
    sector: (secEl && secEl.value) || 'Livros',
    title: titleEl.value.trim(),
    author: (authEl && authEl.value.trim()) || '',
    status: (stEl && stEl.value) || 'em_curso',
    period: getTodaySlashDate(),
    reflection: (refEl && refEl.value.trim()) || ''
  });
  openForms['repertorio'] = false;
  saveState(true);
  renderDrawerContent('trajetoria');
}

function cycleFreeConsumptionStatus(id) {
  const item = (state.freeConsumption || []).find(i => i.id === id);
  if (!item) return;
  const order = ['na_fila', 'em_curso', 'concluido'];
  const next = order[(order.indexOf(item.status) + 1) % order.length];
  item.status = next;
  saveState(false);
  renderDrawerContent('trajetoria');
}

function updateFreeConsumptionField(id, field, val) {
  const item = (state.freeConsumption || []).find(i => i.id === id);
  if (!item) return;
  item[field] = val;
  saveState(false);
}

function removeFreeConsumptionItem(id) {
  state.freeConsumption = (state.freeConsumption || []).filter(i => i.id !== id);
  saveState(false);
  renderDrawerContent('trajetoria');
}

function promoteFreeConsumptionToArcabouco(id) {
  const item = (state.freeConsumption || []).find(i => i.id === id);
  if (!item) return;
  state.arcabouco.unshift({
    id: 'arc-' + Date.now(),
    source: `Repertório Livre • ${item.sector}${item.author ? ` (${item.author})` : ''}`,
    category: 'Referência',
    date: getTodaySlashDate(),
    title: item.title,
    body: (item.reflection && item.reflection.trim()) || `Obra registrada na estante livre (${item.sector}).`
  });
  saveState(true);
  showToast('Síntese enviada ao Arcabouço!');
}

function addTrajectoryItem() {
  const p = document.getElementById('newTrajPeriod');
  const tag = document.getElementById('newTrajTag');
  const title = document.getElementById('newTrajTitle');
  const sum = document.getElementById('newTrajSummary');
  if (!title || !title.value.trim()) return;

  state.trajectory.unshift({
    id: 'tr-' + Date.now(),
    period: (p && p.value.trim()) || '2027 • Q1',
    tag: (tag && tag.value.trim()) || 'Marco',
    title: title.value.trim(),
    summary: (sum && sum.value.trim()) || ''
  });
  openForms['trajetoria'] = false;
  saveState(true);
  renderDrawerContent('trajetoria');
}

function updateTrajectoryField(id, field, val) {
  const item = (state.trajectory || []).find(t => t.id === id);
  if (item) item[field] = val;
  saveState(false);
}

function removeTrajectoryItem(id) {
  state.trajectory = (state.trajectory || []).filter(t => t.id !== id);
  saveState(false);
  renderDrawerContent('trajetoria');
}

function setArcaboucoSearch(val) {
  arcaboucoSearch = val;
  listPages['arcabouco'] = 1;
  renderDrawerContent('arcabouco');
  const el = document.getElementById('arcSearch');
  if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) {} }
}

function setArcaboucoFilter(cat) {
  arcaboucoFilter = cat;
  renderDrawerContent('arcabouco');
}

function addArcaboucoItem() {
  const title = document.getElementById('newArcTitle');
  const cat = document.getElementById('newArcCategory');
  const source = document.getElementById('newArcSource');
  const body = document.getElementById('newArcBody');
  if (!title || !title.value.trim()) return;

  state.arcabouco.unshift({
    id: 'arc-' + Date.now(),
    title: title.value.trim(),
    category: (cat && cat.value) || 'Fichamento',
    source: (source && source.value.trim()) || 'Estudo Geral',
    date: getTodaySlashDate(),
    body: (body && body.value.trim()) || ''
  });
  openForms['arcabouco'] = false;
  saveState(true);
  renderDrawerContent('arcabouco');
}

function removeArcaboucoItem(id) {
  state.arcabouco = (state.arcabouco || []).filter(a => a.id !== id);
  saveState(false);
  renderDrawerContent('arcabouco');
}
