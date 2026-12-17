/* Objeto Memória • Painéis dos eixos
   Jornada, Graduação, Inglês, Trajetória, Arcabouço, Evolução e Estúdio. */

// =========================================================================
// DRAWER NAVIGATION & DOMAIN CONTENT RENDERERS
// =========================================================================
function openDrawer(domainId, fullscreen = false) {
  // o quadro dos sonhos é visual: no computador e no tablet abre em tela cheia
  if (domainId === 'sonhos' && window.innerWidth >= 768) fullscreen = true;
  activeDrawerDomain = domainId;
  isDrawerFullscreen = Boolean(fullscreen);
  const backdrop = document.getElementById('drawerBackdrop');
  if (backdrop) backdrop.classList.remove('hidden');
  const drawer = document.getElementById('sideDrawer');
  drawer.classList.remove('drawer-closed', 'drawer-half', 'drawer-full');
  drawer.classList.add(isDrawerFullscreen ? 'drawer-full' : 'drawer-half');
  updateDrawerHeaderMeta(domainId);
  document.getElementById('drawerExpandLabel').textContent = isDrawerFullscreen ? 'Meia Tela' : 'Tela Cheia';
  document.getElementById('drawerExpandIcon').textContent = isDrawerFullscreen ? '❐' : '⛶';
  renderDrawerContent(domainId);
}

function closeDrawer() {
  const backdrop = document.getElementById('drawerBackdrop');
  if (backdrop) backdrop.classList.add('hidden');
  const drawer = document.getElementById('sideDrawer');
  drawer.classList.remove('drawer-half', 'drawer-full');
  drawer.classList.add('drawer-closed');
  activeDrawerDomain = null;
  if (typeof engUi !== 'undefined') engUi.focus = false;
  isDrawerFullscreen = false;
}

function toggleDrawerFullscreen() {
  if (!activeDrawerDomain) return;
  isDrawerFullscreen = !isDrawerFullscreen;
  const drawer = document.getElementById('sideDrawer');
  drawer.classList.remove('drawer-half', 'drawer-full');
  drawer.classList.add(isDrawerFullscreen ? 'drawer-full' : 'drawer-half');
  document.getElementById('drawerExpandLabel').textContent = isDrawerFullscreen ? 'Meia Tela' : 'Tela Cheia';
  document.getElementById('drawerExpandIcon').textContent = isDrawerFullscreen ? '❐' : '⛶';
  renderDrawerContent(activeDrawerDomain);
}

function updateDrawerHeaderMeta(domainId) {
  const titleEl = document.getElementById('drawerTitle');
  const eyebrowEl = document.getElementById('drawerEyebrow');
  const dotEl = document.getElementById('drawerColorDot');
  if (domainId === 'jornada') {
    eyebrowEl.textContent = 'Memória, linha do tempo e diário';
    titleEl.textContent = state.identity.centerLabel || 'Jornada';
    dotEl.style.backgroundColor = state.theme.primary;
  } else if (domainId === 'estudio') {
    eyebrowEl.textContent = 'Ateliê: personalização e backup';
    titleEl.textContent = 'Estúdio do Objeto Memória';
    dotEl.style.backgroundColor = state.theme.primary;
  } else {
    const b = state.branches.find(x => x.id === domainId);
    if (b) { eyebrowEl.textContent = b.subtitle; titleEl.textContent = b.label; dotEl.style.backgroundColor = b.color; }
  }
}

function renderDrawerContent(domainId) {
  const body = document.getElementById('drawerBody');
  if (!body) return;
  // mesmo ramo: as seções abertas continuam abertas depois de redesenhar
  const keepOpen = body.dataset.domain === domainId ? rememberOpenDetails(body) : [];
  body.dataset.domain = domainId;
  renderDrawerBody(body, domainId);
  restoreOpenDetails(body, keepOpen);
}
function renderDrawerBody(body, domainId) {
  const wrap = isDrawerFullscreen ? 'max-w-4xl mx-auto space-y-5' : 'space-y-5';
  const editBar = isDirectEditMode && domainId !== 'estudio' ? renderAxisDirectEditToolbar(domainId) : '';
  const postitsHtml = domainId !== 'estudio' ? renderDomainRoutedPostitsSection(domainId) : '';
  if (domainId === 'jornada') body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderJornadaView()}${renderDomainCustomBlocksSection('jornada')}</div>`;
  else if (domainId === 'graduacao') body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderGraduacaoView()}${renderDomainCustomBlocksSection('graduacao')}</div>`;
  else if (domainId === 'ingles') body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderInglesView()}${renderDomainCustomBlocksSection('ingles')}</div>`;
  else if (domainId === 'trajetoria') body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderTrajetoriaView()}${renderDomainCustomBlocksSection('trajetoria')}</div>`;
  else if (domainId === 'arcabouco') body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderArcaboucoView()}${renderDomainCustomBlocksSection('arcabouco')}</div>`;
  else if (domainId === 'evolucao') {
    body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderEvolucaoView()}${renderDomainCustomBlocksSection('evolucao')}</div>`;
    // no ano atual, rola a grade até a semana de hoje
    const yg = body.querySelector('.year-grid-scroll');
    if (yg && yearViewYear === new Date().getFullYear() && !yearViewSelected) {
      const jan1 = new Date(yearViewYear, 0, 1);
      const week = Math.floor((Math.round((new Date() - jan1) / 86400000) + ((jan1.getDay() + 6) % 7)) / 7);
      yg.scrollLeft = Math.max(0, week * 15 - yg.clientWidth + 60);
    }
  }
  else if (domainId === 'sonhos') body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderDreamsView()}${renderDomainCustomBlocksSection('sonhos')}</div>`;
  else if (domainId === 'si') body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderSelfView()}${renderDomainCustomBlocksSection('si')}</div>`;
  else if (domainId === 'estudio') body.innerHTML = `<div class="${wrap}">${renderEstudioView()}</div>`;
  else body.innerHTML = `<div class="${wrap}">${editBar}${postitsHtml}${renderCustomBranchView(domainId)}${renderDomainCustomBlocksSection(domainId)}</div>`;
}

function renderAxisDirectEditToolbar(domainId) {
  const isCenter = domainId === 'jornada';
  const b = isCenter ? null : state.branches.find(x => x.id === domainId);
  const titleVal = isCenter ? state.identity.centerLabel : (b ? b.label : '');
  const subVal = isCenter ? state.identity.centerSub : (b ? b.subtitle : '');
  const colorVal = isCenter ? state.theme.primary : (b ? b.color : '#B85D43');

  return `
    <div class="p-4 rounded-2xl bg-terracotta/10 border-2 border-dashed border-terracotta/50 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold">✎ Edição Direta deste Eixo • Padrões Fixos Preservados</span>
        <div class="flex flex-wrap gap-1.5">
          ${['Nota Livre', 'Checklist Riscável', 'Leitura + Fichamento', 'Conceito'].map(bt => `
            <button type="button" onclick="addDomainCustomBlock('${domainId}', '${bt}')" class="px-2.5 py-1 rounded-full bg-paper border border-sand editorial-mono text-[10px] text-ink hover:border-terracotta">+ ${bt}</button>
          `).join('')}
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
        <div class="sm:col-span-5">
          <label class="block editorial-mono text-[9.5px] uppercase text-muted mb-0.5">Título do Eixo</label>
          <input
            type="text"
            value="${escapeXml(titleVal)}"
            oninput="${isCenter ? `updateIdentityField('centerLabel', this.value)` : `updateBranchField('${domainId}', 'label', this.value)`}; updateDrawerHeaderMeta('${domainId}');"
            class="w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs font-semibold text-ink"
          />
        </div>
        <div class="sm:col-span-5">
          <label class="block editorial-mono text-[9.5px] uppercase text-muted mb-0.5">Subtítulo do Eixo</label>
          <input
            type="text"
            value="${escapeXml(subVal)}"
            oninput="${isCenter ? `updateIdentityField('centerSub', this.value)` : `updateBranchField('${domainId}', 'subtitle', this.value)`}; updateDrawerHeaderMeta('${domainId}');"
            class="w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs text-ink"
          />
        </div>
        <div class="sm:col-span-2">
          <label class="block editorial-mono text-[9.5px] uppercase text-muted mb-0.5">Cor</label>
          <input
            type="color"
            value="${colorVal}"
            oninput="${isCenter ? `updateManualColor('primary', this.value)` : `updateBranchField('${domainId}', 'color', this.value)`}; updateDrawerHeaderMeta('${domainId}');"
            class="w-full h-8 rounded-xl border border-sand cursor-pointer"
          />
        </div>
      </div>
      <p class="text-[11px] text-muted">Você também pode clicar diretamente sobre qualquer título ou subtítulo abaixo para editá-lo na hora.</p>
    </div>
  `;
}

function renderJornadaView() {
  return `
    <div class="drawer-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
      <div class="min-w-0">
        ${editableLabelHtml('jornada_mem_eyebrow', 'Memória do Caderno', 'span', 'editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold block')}
        ${editableLabelHtml('jornada_mem_title', 'O que fica de cada fase', 'h3', 'editorial-serif text-2xl font-semibold text-ink')}
        <p class="text-xs text-muted mt-0.5">O dia a dia (prioridades, hábitos e a linha do dia) fica na tela Hoje. Aqui fica a linha do tempo.</p>
      </div>
      <button type="button" onclick="closeDrawer(); setAppView('hoje');" class="tactile-btn shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-terracotta text-cream editorial-mono text-[10.5px] font-semibold">Abrir Hoje →</button>
    </div>
    ${renderJornadaTimelineCardHtml()}
  `;
}

let journeyTimelineFilter = 'Todos';

function setJourneyTimelineFilter(axis) {
  journeyTimelineFilter = axis;
  if (activeDrawerDomain === 'jornada') renderDrawerContent('jornada');
}

function buildJourneyTimelineEvents() {
  const events = [];

  const parseBrDate = (str) => { const d = OM.parseBr(str); return d ? d.getTime() : 0; };

  (state.trajectory || []).forEach(tr => {
    events.push({
      id: 'tl-tr-' + tr.id,
      axis: tr.tag === 'Diário' ? 'Diário' : 'Trajetória',
      dateLabel: tr.period || 'Marco',
      sortKey: parseBrDate(tr.period) || 500000000000,
      title: tr.title,
      detail: tr.summary || ''
    });
  });

  (state.freeConsumption || []).forEach(fc => {
    events.push({
      id: 'tl-fc-' + fc.id,
      axis: 'Estante',
      dateLabel: fc.period || fc.sector || 'Repertório',
      sortKey: parseBrDate(fc.period) || 400000000000,
      title: `${fc.title}${fc.author ? ` — ${fc.author}` : ''}`,
      detail: fc.reflection || `${fc.sector} • ${fc.status}`
    });
  });

  (state.arcabouco || []).forEach(arc => {
    events.push({
      id: 'tl-arc-' + arc.id,
      axis: 'Arcabouço',
      dateLabel: arc.date || 'Acervo',
      sortKey: parseBrDate(arc.date) || 300000000000,
      title: arc.title,
      detail: arc.body || arc.source || ''
    });
  });

  (state.plannerHistory || []).forEach((h, idx) => {
    events.push({
      id: 'tl-hist-' + (h.date || idx) + '-' + idx,
      axis: 'Diário',
      dateLabel: h.date || 'Dia arquivado',
      sortKey: parseBrDate(h.date) || 200000000000,
      title: h.note || h.accomplished || 'Registro de dia no planejador',
      detail: `${h.note && h.accomplished && h.accomplished !== 'Dia registrado automaticamente' ? h.accomplished + ' • ' : ''}${h.completedMinutes || 0} min focados • ${h.prioritiesDone || 0} prioridade(s)`
    });
  });

  (state.reviewArchive || []).forEach(r => {
    events.push({
      id: 'tl-rev-' + r.id,
      axis: 'Revisões',
      dateLabel: r.period || 'Revisão',
      sortKey: Number(r.archivedAt) || 100000000000,
      title: r.wins || r.adjustments || `Revisão ${r.kind === 'mes' ? 'do mês' : 'da semana'}`,
      detail: [r.adjustments && r.wins ? 'Calibrar: ' + r.adjustments : '', `${r.activeDays || 0} dia(s) com presença • ${fmtHours(r.minutes || 0)}`].filter(Boolean).join(' • ')
    });
  });

  return events.sort((a, b) => b.sortKey - a.sortKey);
}

function renderJornadaTimelineCardHtml() {
  const allEvents = buildJourneyTimelineEvents();
  const filters = ['Todos', 'Diário', 'Revisões', 'Trajetória', 'Estante', 'Arcabouço'];
  const events = journeyTimelineFilter === 'Todos'
    ? allEvents
    : allEvents.filter(ev => ev.axis === journeyTimelineFilter);

  return `
    <details class="drawer-card p-4 sm:p-5 space-y-3" open>
      <summary class="cursor-pointer flex items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold block">Visão Cronológica & Memória</span>
          <span class="editorial-serif text-xl sm:text-2xl font-semibold text-ink">Linha do Tempo & Diário</span>
        </div>
        <span class="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-muted">${allEvents.length} registro(s)</span>
      </summary>

      <div class="pt-3 space-y-3 border-t border-sand/60">
        ${openForms['diario'] ? `<div class="p-3 rounded-xl bg-cream/65 border border-sand space-y-2" data-form="diario">
          <span class="editorial-mono text-[10px] uppercase text-ochre font-semibold block">Nota de diário ou mudança de fase</span>
          <input type="text" id="journeyDiaryTitleInput" placeholder="Ex: Ajuste de ritmo na semana ou descoberta do dia..." class="w-full px-3 py-1.5 rounded-lg bg-paper border border-sand text-xs" />
          <textarea id="journeyDiaryBodyInput" rows="2" placeholder="O que mudou, o que chamou atenção ou como você está fechando este momento?" class="w-full p-2 rounded-lg bg-paper border border-sand text-xs"></textarea>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="toggleForm('diario')" class="px-3.5 py-1.5 rounded-full bg-paper border border-sand editorial-mono text-[10.5px] text-muted">Cancelar</button>
            <button type="button" onclick="addJourneyDiaryNote()" class="tactile-btn px-3.5 py-1.5 rounded-full bg-terracotta text-cream editorial-mono text-[10.5px] font-semibold">Registrar</button>
          </div>
        </div>` : formToggleHtml('diario', 'Nota de diário ou mudança de fase')}

        <div class="flex flex-wrap gap-1.5">
          ${filters.map(f => `
            <button type="button" onclick="setJourneyTimelineFilter('${f}')" class="px-2.5 py-1 rounded-full editorial-mono text-[10px] border transition-colors ${journeyTimelineFilter === f ? 'bg-ink text-cream border-ink font-semibold' : 'bg-cream border-sand text-ink hover:border-terracotta/50'}">${f}</button>
          `).join('')}
        </div>

        <div class="space-y-2">
          ${events.length === 0 ? `<p class="text-xs text-muted">Nenhum evento cronológico neste filtro ainda.</p>` : pageSlice('timeline-' + journeyTimelineFilter, events, 20).map(ev => `
            <div class="p-3 rounded-xl bg-paper border border-sand space-y-1">
              <div class="flex items-center justify-between gap-2 editorial-mono text-[10px]">
                <span class="font-semibold text-terracotta">${escapeXml(ev.axis)}</span>
                <span class="text-muted">${escapeXml(ev.dateLabel)}</span>
              </div>
              <div class="text-xs font-semibold text-ink">${escapeXml(ev.title)}</div>
              ${ev.detail ? `<p class="text-[11px] text-muted leading-snug om-clamp">${escapeXml(ev.detail)}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ${moreButtonHtml('timeline-' + journeyTimelineFilter, events.length, Math.min(events.length, (listPages['timeline-' + journeyTimelineFilter] || 1) * 20), 20)}
      </div>
    </details>
  `;
}

function addJourneyDiaryNote() {
  const titleEl = document.getElementById('journeyDiaryTitleInput');
  const bodyEl = document.getElementById('journeyDiaryBodyInput');
  const title = titleEl && titleEl.value.trim();
  const body = bodyEl && bodyEl.value.trim();
  if (!title && !body) {
    showToast('Escreva uma nota antes de registrar.');
    return;
  }
  state.trajectory = state.trajectory || [];
  state.trajectory.unshift({
    id: 'tr-' + Date.now(),
    period: getTodaySlashDate(),
    title: title || 'Nota de diário',
    tag: 'Diário',
    summary: body || ''
  });
  openForms['diario'] = false;
  saveState(true);
  if (activeDrawerDomain === 'jornada') renderDrawerContent('jornada');
}

function renderGraduacaoView() {
  const terms = ['Q1', 'Q2', 'Q3'];
  const cal = getTermCalendar();
  const coursesInTerm = coursesOf(state.selectedTerm);
  const years = courseYearsList();
  const viewYear = gradViewYear || getTermYear();
  const activeCourse = coursesInTerm.find(c => c.id === state.activeCourseId) || coursesInTerm[0] || null;
  const termHasProgress = coursesInTerm.some(c =>
    (c.bibliography || []).some(b => b.status === 'concluido') ||
    (c.activities || []).some(a => a.status === 'concluido') ||
    (c.studyBlocks || []).some(s => s.status === 'concluido')
  );
  const pMins = String(Math.floor(gradPomodoroSeconds / 60)).padStart(2, '0');
  const pSecs = String(gradPomodoroSeconds % 60).padStart(2, '0');
  return `
    <!-- Calendário Acadêmico 2027 do Quadrimestre Selecionado -->
    <div class="drawer-card p-4 sm:p-5 space-y-3 bg-paper">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-slateBlue font-semibold block">Calendário Acadêmico ${getTermYear()}</span>
          <h3 class="editorial-serif text-xl sm:text-2xl font-semibold text-ink">${escapeXml(cal.label)}</h3>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 editorial-mono text-[10.5px]">
          <span class="px-2.5 py-1 rounded-full ${termHasProgress ? 'bg-olive/15 text-olive' : 'bg-cream border border-sand text-muted'} font-semibold">${termHasProgress ? 'Em andamento' : 'Não iniciado'}</span>
          <span class="px-2.5 py-1 rounded-full bg-cream border border-sand text-ink font-semibold">${cal.schoolDays} dias letivos</span>
          <span class="px-2.5 py-1 rounded-full bg-slateBlue/15 text-slateBlue font-semibold">Recesso: ${cal.recessStart}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div class="p-2.5 rounded-xl bg-cream/70 border border-sand">
          <span class="editorial-mono text-[9.5px] uppercase text-muted block">Início das Aulas</span>
          <strong class="editorial-mono text-xs text-ink">${cal.start}</strong>
        </div>
        <div class="p-2.5 rounded-xl bg-cream/70 border border-sand">
          <span class="editorial-mono text-[9.5px] uppercase text-muted block">Fim das 12 Semanas</span>
          <strong class="editorial-mono text-xs text-ink">${cal.end12Weeks}</strong>
        </div>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <details class="text-xs">
          <summary class="cursor-pointer editorial-mono text-[10px] uppercase text-muted">Editar datas do ${escapeXml(state.selectedTerm)}</summary>
          <div class="mt-2 grid grid-cols-2 gap-2">
            ${[['start', 'Início das aulas'], ['end12Weeks', 'Fim das 12 semanas'], ['effectiveEnd', 'Término efetivo'], ['recessStart', 'Início do recesso']].map(([f, label]) => `
              <label class="space-y-0.5"><span class="editorial-mono text-[9.5px] uppercase text-muted block">${label}</span>
                <input type="text" value="${escapeXml(cal[f] || '')}" placeholder="DD/MM/AAAA" onchange="updateTermCalendarField('${state.selectedTerm}', '${f}', this.value)" class="w-full px-2.5 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[11px]" />
              </label>`).join('')}
          </div>
        </details>
        <button type="button" onclick="exportCalendarIcs()" class="tactile-btn px-3 py-1.5 rounded-full bg-slateBlue text-cream editorial-mono text-[10.5px] font-semibold">📅 Aulas e prazos → agenda (.ics)</button>
      </div>
    </div>

    <div class="cq-2 gap-4">
      <div class="drawer-card p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
          ${years.length > 1 ? `<select onchange="setGradViewYear(this.value)" aria-label="Ano" class="px-2 py-1 rounded-full bg-cream border border-sand editorial-mono text-xs">${years.map(y => `<option value="${y}" ${y === viewYear ? 'selected' : ''}>${y}</option>`).join('')}</select>` : ''}
          <div data-swipe-tabs role="tablist" class="flex items-center gap-1 bg-cream p-1 rounded-full border border-sand">
            ${terms.map(t => `<button type="button" role="tab" aria-selected="${state.selectedTerm === t}" onclick="selectQuadTerm('${t}')" class="px-3 py-1 rounded-full editorial-mono text-xs font-semibold ${state.selectedTerm === t ? 'bg-slateBlue text-cream' : 'text-ink/75'}">${t}</button>`).join('')}
          </div>
          </div>
          <button type="button" onclick="toggleAddCourseForm()" class="px-3 py-1.5 rounded-full bg-slateBlue text-cream editorial-mono text-[11px] font-semibold">${showAddCourseForm ? '✕' : '+ Disciplina'}</button>
        </div>
        ${showAddCourseForm ? `<div class="p-3 rounded-xl bg-cream border border-sand space-y-2"><input type="text" id="newCourseName" placeholder="Nome da disciplina..." class="w-full px-3 py-1.5 rounded-lg bg-paper border border-sand text-xs" /><input type="text" id="newCourseSchedule" placeholder="Horário (ex.: Seg 19:00–21:00 (semanal) • Qua 21:00–23:00 (quinzenal I))" class="w-full px-3 py-1.5 rounded-lg bg-paper border border-sand text-xs" /><div class="grid grid-cols-2 gap-2"><input type="text" id="newCourseTpi" placeholder="TPI (ex.: 4 - 0 - 4)" class="w-full px-3 py-1.5 rounded-lg bg-paper border border-sand editorial-mono text-xs" /><input type="text" id="newCourseDeadline" placeholder="Prazo (DD/MM/AAAA)" value="${cal.effectiveEnd}" class="w-full px-3 py-1.5 rounded-lg bg-paper border border-sand editorial-mono text-xs" /></div><button type="button" onclick="createQuadCourse()" class="px-3.5 py-1.5 rounded-lg bg-slateBlue text-cream text-xs font-semibold">Salvar</button></div>` : ''}
        ${coursesInTerm.length === 0 ? `
          <p class="text-xs text-muted">Nenhuma disciplina cadastrada ainda para ${state.selectedTerm} ${viewYear}.</p>
        ` : `
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-cream/70 border border-sand">
              <div class="min-w-0 flex-1">
                <span class="editorial-mono text-[9.5px] uppercase text-slateBlue font-semibold block">Matéria selecionada (${coursesInTerm.length} no ${state.selectedTerm})</span>
                <span class="text-xs font-semibold text-ink truncate block">${escapeXml(activeCourse ? activeCourse.name : coursesInTerm[0].name)}</span>
              </div>
              <button type="button" onclick="toggleCoursesListExpanded()" class="tactile-btn shrink-0 px-3 py-1.5 rounded-full bg-paper border border-sand hover:border-slateBlue editorial-mono text-[10.5px] font-semibold text-slateBlue flex items-center gap-1">
                <span>${isCoursesListExpanded ? 'Recolher matérias' : `Ver matérias (${coursesInTerm.length})`}</span>
                <span>${isCoursesListExpanded ? '▴' : '▾'}</span>
              </button>
            </div>
            ${isCoursesListExpanded ? `
              <div class="flex flex-wrap gap-2 pt-1">
                ${coursesInTerm.map(c => `<button type="button" onclick="selectActiveCourse('${c.id}')" class="px-3 py-1.5 rounded-xl border text-xs font-medium text-left ${activeCourse && activeCourse.id === c.id ? 'bg-ink text-cream border-ink' : 'bg-cream text-ink border-sand hover:border-slateBlue/50'}">${escapeXml(c.name)}</button>`).join('')}
              </div>
            ` : ''}
          </div>
        `}
      </div>
      <div class="drawer-card p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div class="flex items-center justify-between">
          <div>${editableLabelHtml('graduacao_pomodoro_sub', 'Pomodoro Acadêmico', 'span', 'editorial-mono text-[10px] uppercase text-slateBlue font-semibold block')}<div id="gradPomodoroDisplay" class="editorial-serif text-3xl font-bold text-ink">${pMins}:${pSecs}</div></div>
          <span class="px-2.5 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10.5px]">Ciclos: ${state.pomodoroCycles || 0}</span>
        </div>
        ${getGradPomodoroLinkedSub() ? `<p class="text-[11px] text-muted truncate">▶ Foco em: ${escapeXml(getGradPomodoroLinkedSub().text)}</p>` : ''}
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-sand/60">
          <div class="flex gap-1.5">
            <button type="button" onclick="setGradPomodoroMode(25)" class="px-2.5 py-1 rounded-lg border editorial-mono text-xs ${gradPomodoroBaseMinutes === 25 ? 'bg-slateBlue text-cream border-slateBlue' : 'bg-cream border-sand'}">25m</button>
            <button type="button" onclick="setGradPomodoroMode(45)" class="px-2.5 py-1 rounded-lg border editorial-mono text-xs ${gradPomodoroBaseMinutes === 45 ? 'bg-slateBlue text-cream border-slateBlue' : 'bg-cream border-sand'}">45m</button>
          </div>
          <div class="flex gap-1.5">
            <button type="button" onclick="toggleGradPomodoro()" class="px-3.5 py-1 rounded-lg bg-terracotta text-cream text-xs font-semibold">${gradPomodoroRunning ? 'Pausar' : '▶ Iniciar'}</button>
            <button type="button" onclick="resetGradPomodoro()" class="px-2.5 py-1 rounded-lg bg-cream border border-sand text-xs">↺</button>
          </div>
        </div>
      </div>
    </div>

    ${renderWeeklyClassGridHtml()}

    ${activeCourse ? renderActiveCourseDetailsHtml(activeCourse) : ''}
  `;
}

function renderActiveCourseDetailsHtml(activeCourse) {
  const absCount = activeCourse.absences || 0;
  const maxAbs = activeCourse.maxAbsences || 9;
  const safeMargin = Math.max(0, maxAbs - absCount);
  const absLogs = activeCourse.absenceLogs || [];
  const assessments = activeCourse.assessments || [];
  const weightedPairs = assessments.filter(a => a.score !== '' && !isNaN(Number(a.score)) && Number(a.weight || 0) > 0);
  const totalWeight = weightedPairs.reduce((acc, a) => acc + Number(a.weight || 0), 0);
  const weightedAvg = totalWeight > 0
    ? (weightedPairs.reduce((acc, a) => acc + Number(a.score) * Number(a.weight), 0) / totalWeight).toFixed(2)
    : null;
  const concepts = ['', 'A', 'B', 'C', 'D', 'F', 'O'];

  return `
      <div class="drawer-card p-4 sm:p-5 space-y-3.5">
        <div class="space-y-2">
          ${editHtml(activeCourse.name, 'updateCourseMeta', [activeCourse.id, 'name'], { ph: 'nome da disciplina', cls: 'editorial-serif text-xl sm:text-2xl font-semibold text-ink leading-snug px-1' })}
          <div class="flex flex-wrap items-center gap-1.5 editorial-mono text-[10.5px] text-muted">
            <span class="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slateBlue/15 text-slateBlue font-semibold">TPI ${editHtml(activeCourse.tpi, 'updateCourseMeta', [activeCourse.id, 'tpi'], { ph: '4 - 0 - 4', tag: 'span', cls: 'px-1', after: 'afterGradEdit' })}</span>
            ${editHtml(activeCourse.schedule, 'updateCourseMeta', [activeCourse.id, 'schedule'], { ph: 'horário: Seg 19:00–21:00 (semanal) • Qua 21:00–23:00 (quinzenal I)', cls: 'w-full text-[10.5px] text-muted px-1', after: 'afterGradEdit' })}
          </div>
        </div>

        <!-- Controle Único de Frequência & Faltas -->
        <details class="p-3 rounded-xl bg-cream/65 border border-sand" ${absLogs.length > 0 ? 'open' : ''}>
          <summary class="cursor-pointer flex flex-wrap items-center justify-between gap-2 editorial-mono text-[10.5px] text-slateBlue font-semibold">
            <span>Faltas: ${absCount}/${maxAbs} (${safeMargin} livre${safeMargin === 1 ? '' : 's'})</span>
            <span class="text-muted text-[10px]">${absLogs.length > 0 ? `${absLogs.length} registro(s)` : '+ registrar falta'}</span>
          </summary>
          <div class="mt-2.5 space-y-2">
            ${absLogs.length > 0 ? `
              <div class="space-y-1">
                ${absLogs.map(lg => `
                  <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-paper border border-sand text-xs">
                    <div>
                      <span class="editorial-mono font-semibold text-terracotta">${escapeXml(lg.date)}</span>
                      <span class="text-ink/85 ml-1.5">${escapeXml(lg.note || 'Falta registrada')}</span>
                    </div>
                    <button type="button" onclick="removeCourseAbsenceLog('${activeCourse.id}', '${lg.id}')" class="text-muted hover:text-terracotta text-xs px-1">✕</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
            <div class="flex flex-wrap gap-1.5">
              <input type="text" id="newAbsenceDateInput" value="${getTodaySlashDate()}" placeholder="DD/MM/AAAA" class="w-24 px-2.5 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[11px]" />
              <input type="text" id="newAbsenceNoteInput" placeholder="Motivo ou observação..." class="flex-1 min-w-[140px] px-2.5 py-1 rounded-lg bg-paper border border-sand text-xs" />
              <button type="button" onclick="addCourseAbsenceLog('${activeCourse.id}')" class="px-3 py-1 rounded-lg bg-terracotta text-cream editorial-mono text-[10.5px] font-semibold">+ Falta</button>
            </div>
          </div>
        </details>

        <!-- Quadro de Avaliações & Conceito UFABC -->
        <details class="p-3 rounded-xl bg-cream/65 border border-sand" ${(weightedAvg !== null || activeCourse.conceptUFABC) ? 'open' : ''}>
          <summary class="cursor-pointer flex flex-wrap items-center justify-between gap-2 editorial-mono text-[10.5px] text-plum font-semibold">
            <span>Avaliações & Conceito UFABC ${activeCourse.conceptUFABC ? `• Conceito: ${escapeXml(activeCourse.conceptUFABC)}` : weightedAvg !== null ? `• Média parcial: ${weightedAvg}` : ''}</span>
            <span class="text-muted text-[10px]">${assessments.length} avaliação(ões)</span>
          </summary>
          <div class="mt-2.5 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-paper border border-sand text-xs">
              <span class="editorial-mono text-[10px] uppercase text-muted font-semibold">Conceito Parcial / Final UFABC:</span>
              <div class="flex items-center gap-1">
                ${concepts.map(c => `
                  <button
                    type="button"
                    onclick="updateCourseMeta('${activeCourse.id}', 'conceptUFABC', '${c}'); renderDrawerContent('graduacao');"
                    class="px-2 py-0.5 rounded editorial-mono text-[10.5px] font-semibold border ${(activeCourse.conceptUFABC || '') === c ? 'bg-plum text-cream border-plum' : 'bg-cream border-sand text-ink'}"
                  >${c || '—'}</button>
                `).join('')}
              </div>
            </div>

            <div class="space-y-1.5">
              ${assessments.map(av => `
                <div class="grid grid-cols-7 sm:grid-cols-12 gap-1.5 items-center p-2 rounded-lg bg-paper border border-sand text-xs">
                  ${editHtml(av.title, 'updateCourseAssessment', [activeCourse.id, av.id, 'title'], { ph: 'avaliação', cls: 'col-span-7 sm:col-span-5 font-medium text-ink px-1' })}
                  ${editHtml(av.date, 'updateCourseAssessment', [activeCourse.id, av.id, 'date'], { ph: 'data', tag: 'span', cls: 'col-span-2 editorial-mono text-[10px] text-center px-1', after: 'afterGradEdit' })}
                  <input type="number" step="0.5" min="0" value="${escapeXml(av.weight ?? 5)}" title="Peso" placeholder="Peso" oninput="updateCourseAssessment('${activeCourse.id}', '${av.id}', 'weight', this.value)" class="col-span-2 px-1.5 py-0.5 rounded bg-cream editorial-mono text-[10px] text-center" />
                  <input type="number" step="0.1" min="0" max="10" value="${escapeXml(av.score ?? '')}" title="Nota (0 a 10)" placeholder="Nota" oninput="updateCourseAssessment('${activeCourse.id}', '${av.id}', 'score', this.value)" class="col-span-2 px-1.5 py-0.5 rounded bg-cream editorial-mono text-[10.5px] font-semibold text-center text-plum" />
                  <button type="button" onclick="removeCourseAssessment('${activeCourse.id}', '${av.id}')" class="col-span-1 text-muted hover:text-terracotta text-xs text-center">✕</button>
                </div>
              `).join('')}
            </div>

            <div class="flex flex-wrap gap-1.5">
              <input type="text" id="newAssessmentTitleInput" placeholder="Nova avaliação (ex: Seminário, Lista 1)..." class="flex-1 min-w-[150px] px-2.5 py-1 rounded-lg bg-paper border border-sand text-xs" />
              <input type="text" id="newAssessmentDateInput" placeholder="DD/MM/AAAA" class="w-24 px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[10.5px]" />
              <button type="button" onclick="addCourseAssessment('${activeCourse.id}')" class="px-3 py-1 rounded-lg bg-plum text-cream editorial-mono text-[10.5px] font-semibold">+ Avaliação</button>
            </div>
          </div>
        </details>
        <div class="space-y-2">
          ${editableLabelHtml('graduacao_bib_sub', 'Bibliografia & Fichamentos', 'span', 'editorial-mono text-[10px] uppercase text-slateBlue font-semibold inline-block')}
          ${pageSlice('bib-' + activeCourse.id, activeCourse.bibliography || [], 8).map(bib => `
            <div class="p-3 rounded-xl bg-cream/60 border border-sand space-y-2">
              <div class="flex items-center gap-2">
                <button type="button" onclick="cycleBibStatus('${activeCourse.id}', '${bib.id}')" aria-label="${bib.status === 'concluido' ? 'Lida' : 'Marcar como lida'}" class="w-5 h-5 rounded border flex items-center justify-center text-xs shrink-0 ${bib.status === 'concluido' ? 'bg-olive border-olive text-cream' : 'bg-paper border-sand'}">${bib.status === 'concluido' ? '✓' : ''}</button>
                ${editHtml(bib.title, 'updateBibField', [activeCourse.id, bib.id, 'title'], { ph: 'título', cls: 'text-xs font-semibold flex-1 min-w-0 leading-snug px-1' })}
                ${bib.notes ? `<button type="button" onclick="sendBibToArcabouco('${activeCourse.id}', '${bib.id}')" title="Enviar ao Arcabouço" class="shrink-0 px-2 py-0.5 rounded bg-plum/15 text-plum editorial-mono text-[10px] whitespace-nowrap">↗ Arcabouço</button>` : ''}
              </div>
              ${editHtml(bib.notes, 'updateBibField', [activeCourse.id, bib.id, 'notes'], { multi: true, ph: 'fichamento', cls: 'text-xs text-ink/85 leading-relaxed px-1 om-clamp' })}
            </div>
          `).join('')}
          ${moreButtonHtml('bib-' + activeCourse.id, (activeCourse.bibliography || []).length, Math.min((activeCourse.bibliography || []).length, (listPages['bib-' + activeCourse.id] || 1) * 8), 8)}
          ${openForms['bib'] ? `<div class="flex gap-2" data-form="bib">
            <input type="text" id="newBibTitleInput" placeholder="Nova leitura..." class="flex-1 px-3 py-1.5 rounded-xl bg-cream border border-sand text-xs" onkeydown="if(event.key==='Enter') addBibItem('${activeCourse.id}')" />
            <button type="button" onclick="addBibItem('${activeCourse.id}')" class="px-3 py-1.5 rounded-xl bg-slateBlue text-cream text-xs">Guardar</button>
          </div>` : formToggleHtml('bib', 'Nova leitura')}
        </div>
        <div class="space-y-2 pt-2 border-t border-sand/60">
          ${editableLabelHtml('graduacao_act_sub', 'Entregas & Micropassos', 'span', 'editorial-mono text-[10px] uppercase text-ochre font-semibold inline-block')}
          ${(activeCourse.activities || []).map(act => `
            <div class="p-3 rounded-xl bg-cream/60 border border-sand space-y-2">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <button type="button" onclick="cycleActivityStatus('${activeCourse.id}', '${act.id}')" aria-label="Mudar situação da entrega" class="w-5 h-5 rounded border flex items-center justify-center text-xs shrink-0 ${act.status === 'concluido' ? 'bg-olive border-olive text-cream' : 'bg-paper border-sand'}">${act.status === 'concluido' ? '✓' : ''}</button>
                ${editHtml(act.title, 'updateActivityField', [activeCourse.id, act.id, 'title'], { ph: 'entrega', cls: 'text-xs font-medium flex-1 min-w-[10rem] leading-snug px-1' })}
                ${editHtml(act.date, 'updateActivityField', [activeCourse.id, act.id, 'date'], { ph: 'data', tag: 'span', cls: 'ml-auto editorial-mono text-[10px] text-muted px-1' })}
              </div>
              <div class="pl-3 sm:pl-6 space-y-1">
                ${(act.subtasks || []).map(sub => `
                  <div class="flex items-center justify-between text-xs bg-paper px-2.5 py-1 rounded-lg border border-sand/70">
                    <button type="button" onclick="toggleActivitySubtask('${activeCourse.id}', '${act.id}', '${sub.id}')" class="text-left flex-1 flex items-start gap-2 ${sub.done ? 'line-through text-muted' : ''}"><span aria-hidden="true" class="mt-0.5 shrink-0 w-3.5 h-3.5 rounded border flex items-center justify-center text-[9px] ${sub.done ? 'bg-olive border-olive text-cream' : 'bg-paper border-sand text-transparent'}">✓</span><span>${escapeXml(sub.text)} <span class="text-muted"> (${sub.duration}${sub.spentMinutes ? ' · ' + sub.spentMinutes + ' min' : ''})</span></span></button>
                    ${sub.done ? '' : `<button type="button" onclick="focusSubtask('${activeCourse.id}', '${act.id}', '${sub.id}')" title="Focar neste micropasso com Pomodoro" class="text-terracotta text-[11px] px-1.5">▶</button>`}
                    <button type="button" onclick="removeActivitySubtask('${activeCourse.id}', '${act.id}', '${sub.id}')" class="text-muted text-[10px]">✕</button>
                  </div>
                `).join('')}
                ${openForms['sub-' + act.id] ? `<div class="flex gap-1.5 pt-1" data-form="sub-${act.id}">
                  <input type="text" id="sub-input-${act.id}" placeholder="Micropasso..." onkeydown="if(event.key==='Enter') addActivitySubtask('${activeCourse.id}', '${act.id}')" class="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-paper border border-sand text-xs" />
                  <select id="sub-dur-${act.id}" aria-label="Duração" class="shrink-0 px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[10px]"><option value="25m">25m</option><option value="45m">45m</option></select>
                  <button type="button" onclick="addActivitySubtask('${activeCourse.id}', '${act.id}')" aria-label="Adicionar micropasso" class="shrink-0 px-2.5 py-1 rounded-lg bg-ochre text-cream text-xs">+</button>
                </div>` : `<button type="button" onclick="toggleForm('sub-${act.id}')" class="editorial-mono text-[10.5px] text-muted hover:text-ink">+ micropasso</button>`}
              </div>
            </div>
          `).join('')}
          ${openForms['atividade'] ? `<div class="flex gap-2" data-form="atividade">
            <input type="text" id="newActTitleInput" placeholder="Nova atividade ou entrega..." onkeydown="if(event.key==='Enter') addActivityItem('${activeCourse.id}')" class="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-cream border border-sand text-xs" />
            <button type="button" onclick="addActivityItem('${activeCourse.id}')" class="px-3 py-1.5 rounded-xl bg-ochre text-cream text-xs">Guardar</button>
          </div>` : formToggleHtml('atividade', 'Nova atividade ou entrega')}
        </div>
      </div>
  `;
}

function renderTrajetoriaView() {
  const items = state.freeConsumption || [];
  const statusLabels = {
    em_curso: { label: 'Em curso', cls: 'bg-ochre/20 text-ink border-ochre/40' },
    concluido: { label: 'Concluído', cls: 'bg-olive/15 text-olive border-olive/30' },
    na_fila: { label: 'Na fila', cls: 'bg-cream text-muted border-sand' }
  };

  const filteredConsumption = items.filter(it => {
    const matchSector = freeConsumptionSectorFilter === 'Todos' || it.sector === freeConsumptionSectorFilter;
    const matchStatus = freeConsumptionStatusFilter === 'Todos' || it.status === freeConsumptionStatusFilter;
    return matchSector && matchStatus;
  });

  return `
    <div class="drawer-card p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          ${editableLabelHtml('trajetoria_shelf_eyebrow', 'Repertório Cultural & Consumo Livre', 'span', 'editorial-mono text-[10px] uppercase tracking-widest text-ochre font-semibold block')}
          ${editableLabelHtml('trajetoria_shelf_title', 'Minha Estante', 'h3', 'editorial-serif text-2xl font-semibold text-ink')}
          ${editableLabelHtml('trajetoria_shelf_sub', 'Leituras livres, cinema, ensaios e podcasts sem peso de prazo acadêmico.', 'p', 'text-xs text-muted mt-0.5')}
        </div>
        <span class="px-3 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink">
          ${items.filter(i => i.status === 'concluido').length} concluídos • ${items.filter(i => i.status === 'em_curso').length} em curso
        </span>
      </div>

      <div class="p-3 rounded-2xl bg-cream/65 border border-sand space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="editorial-mono text-[9.5px] uppercase tracking-wider text-muted font-semibold">Setores do Acervo</span>
          <button type="button" onclick="setFreeConsumptionFilter('sector', 'Todos')" class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] border transition-colors ${freeConsumptionSectorFilter === 'Todos' ? 'bg-ink text-cream border-ink font-semibold' : 'bg-paper text-ink border-sand'}">Todos (${items.length})</button>
        </div>

        <div class="cq-4 gap-1.5">
          ${CONSUMPTION_SECTORS.map(sec => {
            const count = items.filter(i => i.sector === sec.id).length;
            const active = freeConsumptionSectorFilter === sec.id;
            return `
              <button
                type="button"
                onclick="setFreeConsumptionFilter('sector', '${escapeXml(sec.id)}')"
                class="tactile-btn p-2 rounded-xl border text-left transition-all flex items-center justify-between gap-1.5 ${active ? 'bg-paper border-ochre ring-1 ring-ochre/40 font-semibold' : 'bg-paper/75 border-sand hover:border-ink/40'}"
              >
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="w-2 h-2 rounded-full shrink-0" style="background:${sec.color}"></span>
                  <span class="editorial-mono text-[10px] truncate text-ink/85">${escapeXml(sec.id)}</span>
                </div>
                <span class="px-1.5 py-0.5 rounded-md editorial-mono text-[9.5px] shrink-0 ${active ? 'bg-ochre text-cream' : 'bg-cream text-muted'}">${count}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="pt-2 border-t border-sand/70 flex flex-wrap items-center justify-between gap-2">
          <span class="editorial-mono text-[9.5px] uppercase tracking-wider text-muted font-semibold">Situação</span>
          <div class="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-paper border border-sand">
            ${[
              { id: 'Todos', label: 'Todos' },
              { id: 'em_curso', label: 'Em curso' },
              { id: 'concluido', label: 'Concluídos' },
              { id: 'na_fila', label: 'Na fila' }
            ].map(st => `
              <button
                type="button"
                onclick="setFreeConsumptionFilter('status', '${st.id}')"
                class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] transition-colors ${freeConsumptionStatusFilter === st.id ? 'bg-slateBlue text-cream font-semibold' : 'text-muted hover:text-ink'}"
              >${st.label}</button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="space-y-2.5">
        ${filteredConsumption.length === 0 ? `<p class="text-xs text-muted py-2">Nenhum item neste filtro ainda.</p>` : pageSlice('repertorio', filteredConsumption, 10).map(item => {
          const st = statusLabels[item.status] || statusLabels.na_fila;
          const secObj = CONSUMPTION_SECTORS.find(s => s.id === item.sector) || CONSUMPTION_SECTORS[0];
          return `
            <div class="p-3.5 rounded-2xl bg-cream/60 border border-sand space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] font-semibold text-cream" style="background:${secObj.color}">${escapeXml(item.sector)}</span>
                  <button type="button" onclick="cycleFreeConsumptionStatus('${item.id}')" class="px-2.5 py-0.5 rounded-full border editorial-mono text-[10px] ${st.cls}">${st.label} ↻</button>
                  ${item.period ? `<span class="editorial-mono text-[10px] text-muted">• ${escapeXml(item.period)}</span>` : ''}
                </div>
                <div class="flex items-center gap-1.5">
                  <button type="button" onclick="promoteFreeConsumptionToArcabouco('${item.id}')" title="Decantar ideia no Arcabouço" class="px-2.5 py-0.5 rounded-full bg-plum/15 text-plum editorial-mono text-[10px] font-semibold">↗ Arcabouço</button>
                  <button type="button" onclick="removeFreeConsumptionItem('${item.id}')" class="text-muted hover:text-terracotta text-xs px-1">✕</button>
                </div>
              </div>
              <div>
                ${editHtml(item.title, 'updateFreeConsumptionField', [item.id, 'title'], { ph: 'título', cls: 'editorial-serif text-xl font-semibold text-ink leading-snug px-1' })}
                ${editHtml(item.author, 'updateFreeConsumptionField', [item.id, 'author'], { ph: 'autor ou fonte', cls: 'editorial-mono text-[10.5px] text-muted px-1' })}
              </div>
              ${editHtml(item.reflection, 'updateFreeConsumptionField', [item.id, 'reflection'], { multi: true, ph: 'impressão, citação ou por que conversou com você', cls: 'text-xs text-ink/90 leading-relaxed px-1 om-clamp' })}
            </div>
          `;
        }).join('')}
      </div>

      ${moreButtonHtml('repertorio', filteredConsumption.length, Math.min(filteredConsumption.length, (listPages['repertorio'] || 1) * 10), 10)}
      ${openForms['repertorio'] ? `<div class="p-3.5 rounded-2xl bg-cream border border-sand space-y-2" data-form="repertorio">
        <span class="editorial-mono text-[10px] uppercase font-semibold text-ochre">Registrar leitura ou obra</span>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select id="newFreeSector" class="px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs">
            ${CONSUMPTION_SECTORS.map(s => `<option value="${escapeXml(s.id)}">${escapeXml(s.label)}</option>`).join('')}
          </select>
          <select id="newFreeStatus" class="px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs">
            <option value="em_curso">Em curso</option>
            <option value="concluido">Concluído</option>
            <option value="na_fila">Na fila</option>
          </select>
          <input type="text" id="newFreeAuthor" placeholder="Autor / Diretor / Fonte..." class="px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs" />
        </div>
        <input type="text" id="newFreeTitle" placeholder="Título do livro, filme, artigo ou podcast..." class="w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs" />
        <textarea id="newFreeReflection" rows="2" placeholder="Impressão inicial ou nota livre (opcional)..." class="w-full p-2 rounded-xl bg-paper border border-sand text-xs"></textarea>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="toggleForm('repertorio')" class="px-4 py-1.5 rounded-full bg-paper border border-sand editorial-mono text-[11px] text-muted">Cancelar</button>
          <button type="button" onclick="addFreeConsumptionItem()" class="tactile-btn px-4 py-1.5 rounded-full bg-ochre text-cream editorial-mono text-[11px] font-semibold">Guardar na Estante</button>
        </div>
      </div>` : formToggleHtml('repertorio', 'Registrar leitura ou obra')}
    </div>

    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div>
        ${editableLabelHtml('trajetoria_bio_eyebrow', 'Linha Biográfica', 'span', 'editorial-mono text-[10px] uppercase tracking-widest text-muted font-semibold block')}
        ${editableLabelHtml('trajetoria_bio_title', 'Marcos, Projetos & Formação', 'h3', 'editorial-serif text-2xl font-semibold text-ink')}
      </div>
      ${pageSlice('trajetoria', state.trajectory || [], 10).map(item => `
        <div class="p-3.5 rounded-2xl bg-cream/60 border border-sand space-y-1.5">
          <div class="flex justify-between gap-2 text-xs">
            <div class="flex flex-wrap items-center gap-x-1.5 flex-1 min-w-0">
              ${editHtml(item.period, 'updateTrajectoryField', [item.id, 'period'], { ph: 'período', tag: 'span', cls: 'editorial-mono text-ochre font-semibold px-1' })}
              <span class="text-ochre">•</span>
              ${editHtml(item.tag, 'updateTrajectoryField', [item.id, 'tag'], { ph: 'tag', tag: 'span', cls: 'editorial-mono text-ochre font-semibold px-1' })}
            </div>
            <button type="button" onclick="removeTrajectoryItem('${item.id}')" class="text-muted">✕</button>
          </div>
          ${editHtml(item.title, 'updateTrajectoryField', [item.id, 'title'], { ph: 'título', cls: 'editorial-serif text-xl font-semibold text-ink leading-snug px-1' })}
          ${editHtml(item.summary, 'updateTrajectoryField', [item.id, 'summary'], { multi: true, ph: 'síntese', cls: 'text-xs text-muted leading-relaxed px-1' })}
        </div>
      `).join('')}
      ${moreButtonHtml('trajetoria', (state.trajectory || []).length, Math.min((state.trajectory || []).length, (listPages['trajetoria'] || 1) * 10), 10)}
      ${openForms['trajetoria'] ? `<div class="p-3.5 rounded-2xl bg-cream border border-sand space-y-2" data-form="trajetoria">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input type="text" id="newTrajPeriod" placeholder="Período (ex: 2027 • Q1)" class="w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs" />
          <input type="text" id="newTrajTag" placeholder="Tag (ex: Graduação, Projeto, Marco)" class="w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs" />
        </div>
        <input type="text" id="newTrajTitle" placeholder="Título do marco..." class="w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs" />
        <textarea id="newTrajSummary" rows="2" placeholder="Síntese..." class="w-full p-2 rounded-xl bg-paper border border-sand text-xs"></textarea>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="toggleForm('trajetoria')" class="px-4 py-1.5 rounded-xl bg-paper border border-sand text-xs text-muted">Cancelar</button>
          <button type="button" onclick="addTrajectoryItem()" class="px-4 py-1.5 rounded-xl bg-ochre text-cream text-xs font-semibold">Registrar marco</button>
        </div>
      </div>` : formToggleHtml('trajetoria', 'Registrar marco')}
    </div>
  `;
}

function renderArcaboucoView() {
  const q = arcaboucoSearch.trim().toLowerCase();
  const filtered = (state.arcabouco || []).filter(item => !q || (item.title || '').toLowerCase().includes(q) || (item.body || '').toLowerCase().includes(q) || (item.source || '').toLowerCase().includes(q));
  const shown = pageSlice('arcabouco', filtered, 15);
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          ${editableLabelHtml('arcabouco_eyebrow', 'Acervo Consolidado', 'span', 'editorial-mono text-[10px] uppercase tracking-widest text-plum font-semibold block')}
          ${editableLabelHtml('arcabouco_title', 'Arcabouço de Pesquisa', 'h3', 'editorial-serif text-2xl font-semibold text-ink')}
        </div>
        <span class="editorial-mono text-[10px] text-muted">${q ? `${filtered.length} de ${(state.arcabouco || []).length}` : `${filtered.length} guardado(s)`}</span>
      </div>
      <input type="search" id="arcSearch" value="${escapeXml(arcaboucoSearch)}" oninput="setArcaboucoSearch(this.value)" placeholder="Buscar conceito, fichamento ou fonte..." class="w-full px-3 py-2 rounded-xl bg-cream border border-sand text-xs" />
      ${openForms['arcabouco'] ? `
      <div class="p-3.5 rounded-2xl bg-cream border border-sand space-y-2" data-form="arcabouco">
        <input type="text" id="newArcTitle" placeholder="Título do conceito ou fichamento..." class="w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-xs" />
        <textarea id="newArcBody" rows="3" placeholder="Síntese..." class="w-full p-2 rounded-xl bg-paper border border-sand text-xs"></textarea>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="toggleForm('arcabouco')" class="px-4 py-1.5 rounded-xl bg-paper border border-sand text-xs text-muted">Cancelar</button>
          <button type="button" onclick="addArcaboucoItem()" class="px-4 py-1.5 rounded-xl bg-plum text-cream text-xs font-semibold">Guardar</button>
        </div>
      </div>` : formToggleHtml('arcabouco', 'Novo conceito ou fichamento', 'text-plum')}
      ${shown.map(item => `
        <div class="p-3.5 rounded-2xl bg-cream/60 border border-sand space-y-1">
          <div class="flex justify-between gap-2 editorial-mono text-[10px] text-plum">
            <div class="flex flex-wrap items-center gap-x-1 flex-1 min-w-0">
              ${editHtml(item.category, 'updateArcaboucoField', [item.id, 'category'], { ph: 'categoria', tag: 'span', cls: 'text-plum font-semibold px-1' })}
              <span>•</span>
              ${editHtml(item.source, 'updateArcaboucoField', [item.id, 'source'], { ph: 'fonte', tag: 'span', cls: 'text-plum px-1' })}
              ${item.date ? `<span class="text-muted">• ${escapeXml(item.date)}</span>` : ''}
            </div>
            <button type="button" onclick="removeArcaboucoItem('${item.id}')" aria-label="Apagar" class="text-muted px-1">✕</button>
          </div>
          ${editHtml(item.title, 'updateArcaboucoField', [item.id, 'title'], { ph: 'título', cls: 'editorial-serif text-xl font-semibold text-ink leading-snug px-1' })}
          ${editHtml(item.body, 'updateArcaboucoField', [item.id, 'body'], { multi: true, ph: 'síntese', cls: 'text-xs text-ink/85 leading-relaxed px-1 om-clamp' })}
        </div>
      `).join('')}
      ${moreButtonHtml('arcabouco', filtered.length, shown.length, 15)}
    </div>
  `;
}

let evoTab = 'ano';
function setEvoTab(tab) { evoTab = tab; renderDrawerContent('evolucao'); const b = document.getElementById('drawerBody'); if (b) b.scrollTop = 0; }

function renderEvolucaoView() {
  const courses = state.quadCourses || [];
  const totalBibs = courses.reduce((acc, c) => acc + (c.bibliography || []).length, 0);
  const doneBibs = courses.reduce((acc, c) => acc + (c.bibliography || []).filter(b => b.status === 'concluido').length, 0);
  const totalGradDoneItems = courses.reduce((acc, c) =>
    acc +
    (c.bibliography || []).filter(b => b.status === 'concluido').length +
    (c.activities || []).filter(a => a.status === 'concluido').length +
    (c.studyBlocks || []).filter(s => s.status === 'concluido').length
  , 0);
  const gradNotStarted = totalGradDoneItems === 0;

  const eng = state.english || {};
  const engSt = trackStatus();
  const freeItems = state.freeConsumption || [];
  const freeDoneCount = freeItems.filter(i => i.status === 'concluido').length;
  const freeInProgressCount = freeItems.filter(i => i.status === 'em_curso').length;

  return `
    <div data-swipe-tabs role="tablist" class="flex flex-wrap gap-1 p-1 rounded-2xl bg-cream border border-sand w-fit max-w-full">
      ${[['ano', 'Ano'], ['graduacao', 'Graduação'], ['ingles', 'Inglês'], ['repertorio', 'Repertório']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${evoTab === k}" onclick="setEvoTab('${k}')" class="px-3.5 py-1.5 rounded-full editorial-mono text-[11px] ${evoTab === k ? 'bg-ink text-cream font-semibold' : 'text-muted hover:text-ink'}">${l}</button>`).join('')}
    </div>
    ${evoTab === 'ano' ? `
    <!-- Visão do Ano Inteiro: a síntese macro abre o painel -->
    ${renderYearOverviewCard()}
    <div class="cq-4 gap-3">
      <div class="drawer-card p-4">
        <span class="editorial-mono text-[10px] uppercase text-muted">Inglês no mês</span>
        <div class="editorial-serif text-3xl font-bold text-olive mt-1">${engSt.monthDays}d</div>
        <span class="editorial-mono text-[10px] text-muted">este mês • ${engSt.done} sessões</span>
      </div>
      <div class="drawer-card p-4">
        <div class="flex items-center justify-between gap-1">
          <span class="editorial-mono text-[10px] uppercase text-muted">Graduação ${escapeXml(state.selectedTerm)}</span>
          ${gradNotStarted ? `<span class="px-1.5 py-0.5 rounded-full bg-cream border border-sand editorial-mono text-[9px] text-muted font-semibold">Não iniciado</span>` : ''}
        </div>
        <div class="editorial-serif text-3xl font-bold text-slateBlue mt-1">${gradNotStarted ? '0%' : `${doneBibs}/${totalBibs}`}</div>
        <span class="editorial-mono text-[10px] text-muted">${gradNotStarted ? `Início em ${escapeXml(getTermCalendar().start)}` : `${courses.length} disciplinas`}</span>
      </div>
      <div class="drawer-card p-4">
        <span class="editorial-mono text-[10px] uppercase text-muted">Repertório Livre</span>
        <div class="editorial-serif text-3xl font-bold text-ochre mt-1">${freeDoneCount}</div>
        <span class="editorial-mono text-[10px] text-muted">+${freeInProgressCount} em curso</span>
      </div>
      <div class="drawer-card p-4">
        <span class="editorial-mono text-[10px] uppercase text-muted">Arcabouço</span>
        <div class="editorial-serif text-3xl font-bold text-plum mt-1">${(state.arcabouco || []).length}</div>
        <span class="editorial-mono text-[10px] text-muted">sínteses vivas</span>
      </div>
    </div>

    <!-- Mapa Visual de Constância (Últimos 28 Dias) -->
    ${renderConsistency28DaysCard()}
    ` : ''}
    ${evoTab === 'graduacao' ? `
    <div class="drawer-card p-4 sm:p-5 space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          ${editableLabelHtml('evolucao_grad_eyebrow', 'Graduação • Progresso por Disciplina', 'span', 'editorial-mono text-[10px] uppercase tracking-widest text-slateBlue font-semibold block')}
          ${editableLabelHtml('evolucao_grad_title', 'Andamento das Matérias & Frequência', 'h3', 'editorial-serif text-2xl font-semibold text-ink')}
        </div>
        <button type="button" onclick="openDrawer('graduacao', isDrawerFullscreen)" class="px-3 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-slateBlue hover:border-slateBlue">Abrir Graduação ↗</button>
      </div>

      ${courses.length === 0 ? `<p class="text-xs text-muted">Nenhuma disciplina cadastrada ainda.</p>` : `
        <div class="space-y-3">
          ${courses.map(c => {
            const bibs = c.bibliography || [];
            const acts = c.activities || [];
            const blks = c.studyBlocks || [];
            const bibsDone = bibs.filter(b => b.status === 'concluido').length;
            const actsDone = acts.filter(a => a.status === 'concluido').length;
            const blksDone = blks.filter(s => s.status === 'concluido').length;

            const subTasksAll = acts.reduce((acc, a) => acc.concat(a.subtasks || []), []);
            const subTasksDone = subTasksAll.filter(s => s.done).length;

            const totalUnits = bibs.length + acts.length + blks.length + subTasksAll.length;
            const doneUnits = bibsDone + actsDone + blksDone + subTasksDone;
            const pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

            const absences = c.absences || 0;
            const maxAbsences = c.maxAbsences || 9;
            const totalClassesEstimated = maxAbsences * 4;
            const attendedClasses = Math.max(0, totalClassesEstimated - absences);
            const freqPct = totalClassesEstimated > 0
              ? Math.max(0, Math.min(100, Math.round((attendedClasses / totalClassesEstimated) * 100)))
              : 100;
            const remainingMargin = Math.max(0, maxAbsences - absences);

            const freqBadgeClass = freqPct < 75
              ? 'bg-terracotta/15 text-terracotta border-terracotta/30'
              : freqPct < 85
                ? 'bg-ochre/20 text-ink border-ochre/40'
                : 'bg-olive/15 text-olive border-olive/30';

            return `
              <div class="p-3.5 rounded-2xl bg-cream/60 border border-sand space-y-3">
                <div class="space-y-1.5">
                  <p class="text-sm font-semibold text-ink leading-snug">${escapeXml(c.name)}</p>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-full bg-slateBlue/15 text-slateBlue editorial-mono text-[10px] font-semibold whitespace-nowrap">${escapeXml(c.term || 'Q1')}</span>
                    ${c.tpi ? `<span class="px-2 py-0.5 rounded-full bg-paper border border-sand text-muted editorial-mono text-[10px] whitespace-nowrap">TPI ${escapeXml(c.tpi)}</span>` : ''}
                    ${doneUnits === 0 ? `<span class="px-2 py-0.5 rounded-full bg-paper border border-sand text-muted editorial-mono text-[10px] font-semibold whitespace-nowrap">Não iniciado</span>` : ''}
                    <span class="px-2 py-0.5 rounded-full border editorial-mono text-[10px] font-semibold whitespace-nowrap ${freqBadgeClass}">Frequência ${freqPct}% (${attendedClasses}/${totalClassesEstimated})</span>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <!-- Barra 1: Andamento Geral da Disciplina -->
                  <div class="p-2.5 rounded-xl bg-paper border border-sand space-y-1.5">
                    <div class="flex items-center justify-between">
                      <span class="editorial-mono text-[10px] uppercase text-slateBlue font-semibold">Andamento Geral</span>
                      <span class="editorial-mono text-xs font-bold text-slateBlue">${pct}%</span>
                    </div>
                    <div class="w-full h-2 rounded-full bg-cream border border-sand/70 overflow-hidden">
                      <div class="h-full rounded-full bg-slateBlue transition-all" style="width:${pct}%"></div>
                    </div>
                    <p class="editorial-mono text-[10px] text-muted">
                      ${doneUnits}/${totalUnits} etapas concluídas
                    </p>
                  </div>

                  <!-- Barra 2: Frequência Real & Margem UFABC -->
                  <div class="p-2.5 rounded-xl bg-paper border border-sand space-y-1.5">
                    <div class="flex items-center justify-between">
                      <span class="editorial-mono text-[10px] uppercase text-olive font-semibold">Frequência & Presença</span>
                      <span class="editorial-mono text-xs font-bold ${freqPct < 75 ? 'text-terracotta' : 'text-olive'}">${freqPct}%</span>
                    </div>
                    <div class="w-full h-2 rounded-full bg-cream border border-sand/70 overflow-hidden">
                      <div class="h-full rounded-full ${freqPct < 75 ? 'bg-terracotta' : 'bg-olive'} transition-all" style="width:${freqPct}%"></div>
                    </div>
                    <p class="editorial-mono text-[10px] text-muted">
                      ${absences} falta(s) • margem de ${remainingMargin} falta(s) (mín. 75%)
                    </p>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-1.5 editorial-mono text-[10px]">
                  <span class="px-2.5 py-1 rounded-lg bg-paper border border-sand text-ink">
                    Leituras: <strong>${bibsDone}/${bibs.length}</strong>
                  </span>
                  <span class="px-2.5 py-1 rounded-lg bg-paper border border-sand text-ink">
                    Projetos & Entregas: <strong>${actsDone}/${acts.length}</strong>
                  </span>
                  ${subTasksAll.length > 0 ? `
                    <span class="px-2.5 py-1 rounded-lg bg-paper border border-sand text-ink">
                      Micropassos: <strong>${subTasksDone}/${subTasksAll.length}</strong>
                    </span>
                  ` : ''}
                  <span class="px-2.5 py-1 rounded-lg bg-paper border border-sand text-ink">
                    Blocos & Horários: <strong>${blksDone}/${blks.length}</strong>
                  </span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
    ` : ''}
    ${evoTab === 'ingles' ? renderEnglishEvolutionHtml() : ''}
    ${evoTab === 'repertorio' ? `

    <div class="drawer-card p-4 sm:p-5 space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          ${editableLabelHtml('evolucao_free_eyebrow', 'Trajetória • Consumo Livre Setorizado', 'span', 'editorial-mono text-[10px] uppercase tracking-widest text-ochre font-semibold block')}
          ${editableLabelHtml('evolucao_free_title', 'Leituras & Repertório Cultural', 'h3', 'editorial-serif text-2xl font-semibold text-ink')}
        </div>
        <button type="button" onclick="openDrawer('trajetoria', isDrawerFullscreen)" class="px-3 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-ochre hover:border-ochre">Abrir Estante ↗</button>
      </div>
      <div class="cq-4 gap-2.5">
        ${CONSUMPTION_SECTORS.map(sec => {
          const secItems = freeItems.filter(i => i.sector === sec.id);
          const done = secItems.filter(i => i.status === 'concluido').length;
          const active = secItems.filter(i => i.status === 'em_curso').length;
          return `
            <div class="p-3 rounded-xl bg-cream/60 border border-sand space-y-1">
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full" style="background:${sec.color}"></span>
                <span class="editorial-mono text-[10px] font-semibold text-ink truncate">${escapeXml(sec.id)}</span>
              </div>
              <div class="editorial-serif text-2xl font-bold text-ink">${done} <span class="text-xs font-normal text-muted">concl.</span></div>
              <p class="editorial-mono text-[10px] text-muted">${active} em curso • ${secItems.length} total</p>
            </div>
          `;
        }).join('')}
      </div>
    </div>
    ` : ''}
  `;
}

function renderCustomBranchView(branchId) {
  const branch = state.branches.find(b => b.id === branchId);
  if (!branch) return '<p class="text-xs text-muted">Ramo não encontrado.</p>';
  const data = state.customBranchesData[branchId] || { notes: '' };
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div>
        <input type="text" value="${escapeXml(branch.subtitle)}" oninput="updateBranchField('${branchId}', 'subtitle', this.value); updateDrawerHeaderMeta('${branchId}');" class="w-full editorial-mono text-[10px] uppercase tracking-widest text-muted bg-transparent focus:outline-none" />
        <input type="text" value="${escapeXml(branch.label)}" oninput="updateBranchField('${branchId}', 'label', this.value); updateDrawerHeaderMeta('${branchId}');" class="w-full editorial-serif text-2xl font-semibold text-ink bg-transparent focus:outline-none" />
      </div>
      <textarea rows="8" placeholder="Escreva suas notas livres neste ramo..." oninput="updateCustomBranchNotes('${branchId}', this.value)" class="w-full p-3 rounded-xl bg-cream/60 border border-sand text-xs leading-relaxed text-ink focus:outline-none">${escapeXml(data.notes || '')}</textarea>
    </div>
  `;
}

function applyEditorialPalette(paletteKey) {
  const pal = EDITORIAL_PALETTES[paletteKey];
  if (!pal) return;
  state.theme = {
    paletteKey,
    cream: pal.cream,
    paper: pal.paper,
    sand: pal.sand,
    ink: pal.ink,
    muted: pal.muted,
    primary: pal.primary
  };
  applyThemeVariables();
  renderRadialMap();
  saveState(false);
}

function applyStudioStyleCombo(pk, fp, hw, it) {
  applyEditorialPalette(pk);
  state.textStyles = { ...state.textStyles, fontPreset: fp, headingWeight: hw, italicSubtitle: it };
  applyTextStyles();
  saveState(true);
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}
function updateManualColor(k, v) { state.theme.paletteKey = 'custom'; state.theme[k] = v; applyThemeVariables(); renderRadialMap(); saveState(false); }
function updateTextStyleField(f, v) {
  state.textStyles[f] = v;
  applyTextStyles();
  renderRadialMap();
  saveState(false);
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}
function updateIdentityField(f, v) { state.identity[f] = v; applyThemeVariables(); renderRadialMap(); saveState(false); }
function updateBranchField(id, f, v) { const b = state.branches.find(x => x.id === id); if (b) { b[f] = v; renderRadialMap(); saveState(false); } }
function moveBranchOrder(i, d) { const t = i + d; if (t < 0 || t >= state.branches.length) return; [state.branches[i], state.branches[t]] = [state.branches[t], state.branches[i]]; autoAlignNodes(false); renderRadialMap(); saveState(true); }
function toggleBranchVisibility(id) { const b = state.branches.find(x => x.id === id); if (b) { b.visible = b.visible === false; autoAlignNodes(false); renderRadialMap(); saveState(true); } }
function addCustomBranch() {
  const usedIcons = new Set(state.branches.map(b => b.icon));
  const unusedIcons = ICON_CATALOG.filter(ic => !usedIcons.has(ic.id));
  const pool = unusedIcons.length > 0 ? unusedIcons : ICON_CATALOG;
  const chosenIcon = pool[Math.floor(Math.random() * pool.length)].id;
  const branchColors = ['#6B8258', '#56748E', '#C59348', '#8A5A7A', '#B85D43'];
  const chosenColor = branchColors[state.branches.length % branchColors.length];
  state.branches.push({
    id: 'ramo-' + Date.now(),
    label: 'Novo Ramo',
    subtitle: 'notas & ideias',
    color: chosenColor,
    icon: chosenIcon,
    visible: true,
    custom: true,
    x: 510,
    y: 310
  });
  autoAlignNodes(false);
  renderRadialMap();
  saveState(true);
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}
function removeCustomBranch(id) { state.branches = state.branches.filter(b => b.id !== id); autoAlignNodes(false); renderRadialMap(); saveState(true); }
function updateCustomBranchNotes(id, v) { state.customBranchesData[id] = { notes: v }; saveState(false); }
function updateMapLayoutSlider(k, v) { state.mapLayout[k] = v; renderRadialMap(); saveState(false); }
function updateMapLayoutSpread(v) { state.mapLayout.spreadHeight = v; autoAlignNodes(false); }
function toggleShowCapsules() { state.mapLayout.showCapsules = !state.mapLayout.showCapsules; renderRadialMap(); saveState(true); }
function setNodeCircleStyle(f) { state.mapLayout.filledNodeCircles = Boolean(f); renderRadialMap(); saveState(true); }
function autoAlignNodes(notify = true) {
  const vis = state.branches.filter(b => b.visible !== false);
  const cy = state.mapLayout.centerY || 310, spread = state.mapLayout.spreadHeight || 460;
  vis.forEach((b, i) => {
    b.y = vis.length === 1 ? cy : Math.round(cy - spread / 2 + i * (spread / (vis.length - 1)));
    const norm = vis.length > 1 ? (i / (vis.length - 1)) * 2 - 1 : 0;
    b.x = Math.round(535 - Math.abs(norm) * 45);
  });
  renderRadialMap(); saveState(notify);
}
function exportBackupJson() {
  markBackupCompleted();
  saveDailySnapshot('export');
  const fileName = `objeto-memoria-${getIsoDateKey()}.json`;
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Arquivo ${fileName} exportado!`);
}

