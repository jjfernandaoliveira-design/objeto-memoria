/* Objeto Memória • Busca global
   Ctrl+K: procura em todo o caderno. */

// =========================================================================
// GLOBAL SEARCH MODAL (Ctrl+K)
// =========================================================================
let globalSearchQuery = '';

function openGlobalSearchModal() {
  renderGlobalSearchModal();
  document.getElementById('globalSearchModal').classList.remove('hidden');
  setTimeout(() => {
    const inp = document.getElementById('globalSearchInput');
    if (inp) inp.focus();
  }, 40);
}

function closeGlobalSearchModal() {
  document.getElementById('globalSearchModal').classList.add('hidden');
}

function setGlobalSearchQuery(val) {
  globalSearchQuery = val;
  renderGlobalSearchModal();
}

function navigateFromGlobalSearch(kind, domainId, extraId = '') {
  closeGlobalSearchModal();
  if (kind === 'planner') {
    openPlannerModal(domainId || 'metas');
    return;
  }
  if (kind === 'inbox') {
    openInboxModal();
    return;
  }
  if (kind === 'course' && extraId) {
    const c = (state.quadCourses || []).find(x => x.id === extraId);
    if (c) {
      state.selectedTerm = c.term || 'Q1';
      state.activeCourseId = c.id;
    }
  }
  openDrawer(domainId, false);
}

function collectGlobalSearchResults(query) {
  const q = String(query || '').trim().toLowerCase();
  const results = [];
  if (!q) return results;

  (state.quadCourses || []).forEach(c => {
    if ((c.name || '').toLowerCase().includes(q) || (c.schedule || '').toLowerCase().includes(q)) {
      results.push({ type: 'Disciplina Q1', title: c.name, snippet: c.schedule || c.term, kind: 'course', domainId: 'graduacao', extraId: c.id });
    }
    (c.bibliography || []).forEach(b => {
      if ((b.title || '').toLowerCase().includes(q) || (b.notes || '').toLowerCase().includes(q)) {
        results.push({ type: 'Fichamento', title: b.title, snippet: `${c.code || c.name} • ${b.notes || ''}`, kind: 'course', domainId: 'graduacao', extraId: c.id });
      }
    });
  });

  (state.arcabouco || []).forEach(a => {
    if ((a.title || '').toLowerCase().includes(q) || (a.body || '').toLowerCase().includes(q) || (a.source || '').toLowerCase().includes(q)) {
      results.push({ type: 'Arcabouço', title: a.title, snippet: a.body || a.source, kind: 'drawer', domainId: 'arcabouco' });
    }
  });

  (state.freeConsumption || []).forEach(f => {
    if ((f.title || '').toLowerCase().includes(q) || (f.author || '').toLowerCase().includes(q) || (f.reflection || '').toLowerCase().includes(q)) {
      results.push({ type: `Estante (${f.sector})`, title: f.title, snippet: f.reflection || f.author || '', kind: 'drawer', domainId: 'trajetoria' });
    }
  });

  (state.inboxItems || []).forEach(it => {
    if ((it.text || '').toLowerCase().includes(q) || (it.tag || '').toLowerCase().includes(q)) {
      results.push({ type: `Post-it Inbox (${it.tag})`, title: it.text, snippet: 'No mural do Inbox', kind: 'inbox', domainId: 'inbox' });
    }
  });

  Object.entries(state.routedPostits || {}).forEach(([dom, list]) => {
    (list || []).forEach(it => {
      if ((it.text || '').toLowerCase().includes(q) || (it.tag || '').toLowerCase().includes(q)) {
        results.push({ type: `Post-it em ${getDestinationLabel(dom)}`, title: it.text, snippet: it.tag, kind: 'drawer', domainId: dom });
      }
    });
  });

  (state.plannerHistory || []).forEach(h => {
    if ((h.note || '').toLowerCase().includes(q) || (h.accomplished || '').toLowerCase().includes(q)) {
      results.push({ type: `Diário (${h.date})`, title: h.note || h.accomplished, snippet: h.note ? h.accomplished : '', kind: 'drawer', domainId: 'jornada' });
    }
  });
  (state.reviewArchive || []).forEach(r => {
    if ((r.wins || '').toLowerCase().includes(q) || (r.adjustments || '').toLowerCase().includes(q)) {
      results.push({ type: `Revisão (${r.period})`, title: r.wins || r.adjustments, snippet: r.adjustments || '', kind: 'planner', domainId: 'revisar' });
    }
  });

  (state.plannerGoals || []).forEach(g => {
    if ((g.title || '').toLowerCase().includes(q) || (g.reviewNote || '').toLowerCase().includes(q)) {
      results.push({ type: `Meta (${g.area})`, title: g.title, snippet: g.reviewNote || '', kind: 'planner', domainId: 'metas' });
    }
  });

  return results.slice(0, 18);
}

function renderGlobalSearchModal() {
  const card = document.getElementById('globalSearchCard');
  if (!card) return;
  const results = collectGlobalSearchResults(globalSearchQuery);
  const resultsHtml = !globalSearchQuery.trim()
    ? '<p class="text-xs text-muted py-3 text-center">Pesquise simultaneamente em Disciplinas Q1, Fichamentos, Arcabouço, Minha Estante, Post-its e Metas.</p>'
    : results.length === 0
      ? `<p class="text-xs text-muted py-3 text-center">Nenhum registro encontrado para "${escapeXml(globalSearchQuery)}".</p>`
      : results.map(r => `
          <button type="button" onclick="navigateFromGlobalSearch('${escapeXml(r.kind)}', '${escapeXml(r.domainId)}', '${escapeXml(r.extraId || '')}')" class="w-full text-left p-3 rounded-xl bg-cream/65 border border-sand hover:border-terracotta transition-colors space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <span class="editorial-mono text-[10px] uppercase font-semibold text-terracotta">${escapeXml(r.type)}</span>
              <span class="editorial-mono text-[10px] text-muted">Abrir ↗</span>
            </div>
            <p class="text-xs font-semibold text-ink truncate">${escapeXml(r.title)}</p>
            ${r.snippet ? `<p class="text-[11px] text-muted truncate">${escapeXml(r.snippet)}</p>` : ''}
          </button>
        `).join('');

  card.innerHTML = `
    <div class="flex items-center justify-between gap-2 border-b border-sand pb-3">
      <div>
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold">Busca Global • Caderno Vivo</span>
        <h3 class="editorial-serif text-2xl font-semibold text-ink">Encontrar em Todo o Objeto Memória</h3>
      </div>
      <button type="button" onclick="closeGlobalSearchModal()" class="w-9 h-9 rounded-full bg-cream border border-sand flex items-center justify-center text-ink text-xs">✕</button>
    </div>
    <input
      type="text"
      id="globalSearchInput"
      value="${escapeXml(globalSearchQuery)}"
      oninput="setGlobalSearchQuery(this.value)"
      placeholder="Digite disciplina, autor, conceito, post-it ou meta..."
      class="w-full px-4 py-2.5 rounded-2xl bg-cream border border-sand text-sm text-ink focus:border-terracotta focus:outline-none"
    />
    <div class="space-y-2 max-h-80 overflow-y-auto">${resultsHtml}</div>
  `;
}
