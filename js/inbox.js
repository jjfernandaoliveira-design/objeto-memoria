/* Objeto Memória • Inbox
   Post-its de captura rápida e envio para os eixos. */

// =========================================================================
// INBOX UNIVERSAL POST-IT MODAL
// =========================================================================
function updateInboxBadge() {
  const badge = document.getElementById('inboxCountBadge');
  if (badge) badge.textContent = String((state.inboxItems || []).length);
}

function openInboxModal() {
  renderInboxModalContent();
  document.getElementById('inboxQuickModal').classList.remove('hidden');
}

function closeInboxModal() {
  document.getElementById('inboxQuickModal').classList.add('hidden');
}

function selectInboxTag(label, color, targetDomain = '') {
  selectedInboxTag = label;
  if (color) selectedInboxColor = color;
  if (targetDomain !== undefined) selectedInboxTarget = targetDomain;
  renderInboxModalContent();
}

function setSelectedInboxTarget(targetDomain) {
  selectedInboxTarget = targetDomain;
  saveState(false);
}

function toggleInboxLegendEditor() {
  showInboxLegendEditor = !showInboxLegendEditor;
  renderInboxModalContent();
}

function updateInboxLegendPreset(id, field, val) {
  const leg = (state.inboxLegendPresets || []).find(l => l.id === id);
  if (!leg) return;
  leg[field] = val;
  if (field === 'label') selectedInboxTag = val;
  if (field === 'color') selectedInboxColor = val;
  if (field === 'targetDomain') selectedInboxTarget = val;
  saveState(false);
  renderInboxModalContent();
}

function addInboxLegendPreset() {
  state.inboxLegendPresets = state.inboxLegendPresets || [];
  state.inboxLegendPresets.push({ id: 'leg-' + Date.now(), label: 'Nova Legenda', color: '#F6E7B4', targetDomain: 'jornada' });
  saveState(true);
  renderInboxModalContent();
}

function removeInboxLegendPreset(id) {
  if ((state.inboxLegendPresets || []).length <= 1) return;
  state.inboxLegendPresets = state.inboxLegendPresets.filter(l => l.id !== id);
  saveState(false);
  renderInboxModalContent();
}

function updateInboxItemField(id, field, val) {
  const it = (state.inboxItems || []).find(x => x.id === id);
  if (!it) return;
  it[field] = val;
  saveState(false);
  if (field === 'color') renderInboxModalContent();
}

function getDestinationLabel(targetDomain) {
  if (!targetDomain) return '';
  const map = {
    jornada: state.identity.centerLabel || 'Jornada',
    si: 'Pesquisa de si',
    sonhos: 'Quadro dos sonhos',
    graduacao: 'Graduação',
    ingles: 'Inglês',
    trajetoria: 'Trajetória',
    arcabouco: 'Arcabouço',
    evolucao: 'Evolução'
  };
  if (map[targetDomain]) return map[targetDomain];
  const b = state.branches.find(x => x.id === targetDomain);
  return b ? b.label : targetDomain;
}

function pushRoutedPostitToDomain(postitObj, targetDomain) {
  state.routedPostits = state.routedPostits || {};
  state.routedPostits[targetDomain] = state.routedPostits[targetDomain] || [];
  state.routedPostits[targetDomain].unshift({
    id: postitObj.id || ('rpost-' + Date.now()),
    text: postitObj.text,
    tag: postitObj.tag || 'Nota',
    color: postitObj.color || '#F6E7B4',
    createdAt: postitObj.createdAt || getTodaySlashDate(),
    done: false
  });
}

function addInboxItem() {
  const txtEl = document.getElementById('inboxQuickInput');
  const customTagEl = document.getElementById('inboxCustomTagInput');
  const targetEl = document.getElementById('inboxCreateTargetSelect');
  if (!txtEl || !txtEl.value.trim()) return;
  const finalTag = (customTagEl && customTagEl.value.trim()) || selectedInboxTag || 'Nota';
  const chosenTarget = (targetEl && targetEl.value) || selectedInboxTarget || '';
  const newPostit = {
    id: 'inb-' + Date.now(),
    text: txtEl.value.trim(),
    tag: finalTag,
    color: selectedInboxColor || '#F6E7B4',
    createdAt: getTodaySlashDate()
  };

  if (chosenTarget) {
    pushRoutedPostitToDomain(newPostit, chosenTarget);
    updateInboxBadge();
    saveState(true);
    renderInboxModalContent();
    if (activeDrawerDomain === chosenTarget) renderDrawerContent(chosenTarget);
    showToast(`Post-it criado e enviado para ${getDestinationLabel(chosenTarget)}!`);
    return;
  }

  state.inboxItems.unshift(newPostit);
  updateInboxBadge();
  saveState(true);
  renderInboxModalContent();
}

function removeInboxItem(id) {
  state.inboxItems = (state.inboxItems || []).filter(x => x.id !== id);
  updateInboxBadge();
  saveState(false);
  renderInboxModalContent();
}

function routeInboxItem(id, targetDomain) {
  const item = (state.inboxItems || []).find(x => x.id === id);
  if (!item || !targetDomain) return;
  pushRoutedPostitToDomain(item, targetDomain);
  state.inboxItems = state.inboxItems.filter(x => x.id !== id);
  updateInboxBadge();
  saveState(true);
  renderInboxModalContent();
  if (activeDrawerDomain === targetDomain) renderDrawerContent(targetDomain);
  showToast(`Post-it enviado para ${getDestinationLabel(targetDomain)}!`);
}

function toggleRoutedPostitDone(domainId, postitId) {
  const list = (state.routedPostits && state.routedPostits[domainId]) || [];
  const item = list.find(p => p.id === postitId);
  if (!item) return;
  item.done = !item.done;
  saveState(false);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function updateRoutedPostitField(domainId, postitId, field, val) {
  const list = (state.routedPostits && state.routedPostits[domainId]) || [];
  const item = list.find(p => p.id === postitId);
  if (!item) return;
  item[field] = val;
  saveState(false);
}

function removeRoutedPostit(domainId, postitId) {
  if (!state.routedPostits || !state.routedPostits[domainId]) return;
  state.routedPostits[domainId] = state.routedPostits[domainId].filter(p => p.id !== postitId);
  saveState(false);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
}

function returnRoutedPostitToInbox(domainId, postitId) {
  const list = (state.routedPostits && state.routedPostits[domainId]) || [];
  const item = list.find(p => p.id === postitId);
  if (!item) return;
  state.inboxItems.unshift({
    id: item.id,
    text: item.text,
    tag: item.tag,
    color: item.color,
    createdAt: item.createdAt || getTodaySlashDate()
  });
  state.routedPostits[domainId] = list.filter(p => p.id !== postitId);
  updateInboxBadge();
  saveState(true);
  if (activeDrawerDomain === domainId) renderDrawerContent(domainId);
  showToast('Post-it devolvido ao mural do Inbox');
}

function renderDomainRoutedPostitsSection(domainId) {
  const all = (state.routedPostits && state.routedPostits[domainId]) || [];
  if (!all.length) return '';
  // pendentes primeiro, poucos por vez; os concluídos ficam guardados atrás de um botão
  const pending = all.filter(p => !p.done);
  const doneCount = all.length - pending.length;
  const showDone = Boolean(listPages['postits-done-' + domainId]);
  const pool = showDone ? all : pending;
  const items = pageSlice('postits-' + domainId, pool, 6);
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-ochre font-semibold block">Inbox • Post-its Direcionados</span>
          <h3 class="editorial-serif text-xl sm:text-2xl font-semibold text-ink">Notas & Lembretes Colados Aqui</h3>
        </div>
        <span class="editorial-mono text-[10px] text-muted">${pending.length} aberto(s)</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${items.map(it => `
          <div class="p-3.5 rounded-2xl border border-black/15 shadow-2xs flex flex-col justify-between gap-2 ${it.done ? 'opacity-65' : ''}" style="background-color:${it.color || '#F6E7B4'}">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-1.5 min-w-0">
                  <button type="button" onclick="toggleRoutedPostitDone('${domainId}', '${it.id}')" title="Marcar como concluído" class="w-4 h-4 rounded border border-black/30 flex items-center justify-center text-[10px] shrink-0 ${it.done ? 'bg-[#231F1D] text-white' : 'bg-white/75 text-transparent'}">✓</button>
                  ${editHtml(it.tag, 'updateRoutedPostitField', [domainId, it.id, 'tag'], { ph: 'etiqueta', tag: 'span', cls: 'px-1.5 py-0.5 rounded bg-white/60 editorial-mono text-[10px] font-semibold text-[#231F1D] max-w-[8rem] truncate' })}
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <span class="editorial-mono text-[9.5px] text-[#231F1D]/70">${escapeXml(it.createdAt || '')}</span>
                  <button type="button" onclick="returnRoutedPostitToInbox('${domainId}', '${it.id}')" title="Devolver ao Inbox" class="text-[#231F1D]/70 hover:text-[#231F1D] editorial-mono text-[10px] px-1">↩</button>
                  <button type="button" onclick="removeRoutedPostit('${domainId}', '${it.id}')" title="Remover post-it" class="text-[#231F1D]/70 hover:text-[#231F1D] text-xs px-1">✕</button>
                </div>
              </div>
              ${editHtml(it.text, 'updateRoutedPostitField', [domainId, it.id, 'text'], { multi: true, ph: 'texto', cls: `text-xs text-[#231F1D] leading-snug ${it.done ? 'line-through' : ''}` })}
            </div>
          </div>
        `).join('')}
      </div>
      ${moreButtonHtml('postits-' + domainId, pool.length, items.length, 6)}
      ${doneCount ? `<button type="button" onclick="listPages['postits-done-${domainId}'] = ${showDone ? 0 : 1}; renderDrawerContent('${domainId}')" class="editorial-mono text-[10.5px] text-muted underline">${showDone ? 'Esconder concluídos' : `Ver concluídos (${doneCount})`}</button>` : ''}
    </div>
  `;
}

function renderInboxModalContent() {
  const card = document.getElementById('inboxModalCard');
  if (!card) return;
  const legends = state.inboxLegendPresets || [];
  const destinations = [
    { id: 'jornada', label: 'Jornada' },
    { id: 'si', label: 'Pesquisa de si' },
    { id: 'sonhos', label: 'Quadro dos sonhos' },
    { id: 'graduacao', label: 'Graduação' },
    { id: 'ingles', label: 'Inglês' },
    { id: 'trajetoria', label: 'Trajetória' },
    { id: 'arcabouco', label: 'Arcabouço' },
    { id: 'evolucao', label: 'Evolução' },
    ...state.branches.filter(b => b.custom).map(b => ({ id: b.id, label: b.label }))
  ];

  card.innerHTML = `
    <div class="flex items-start justify-between gap-3 border-b border-sand pb-3">
      <div class="min-w-0">
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-ochre font-semibold">Inbox • Mural de Post-its</span>
        <h3 class="editorial-serif text-2xl font-semibold text-ink">Captura Rápida & Direcionamento</h3>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="toggleInboxLegendEditor()" class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink">✎ Legendas</button>
        <button type="button" onclick="closeInboxModal()" aria-label="Fechar" class="shrink-0 w-9 h-9 rounded-full bg-cream border border-sand flex items-center justify-center text-ink text-xs">✕</button>
      </div>
    </div>

    ${showInboxLegendEditor ? `
      <div class="p-3.5 rounded-2xl bg-cream/80 border border-sand space-y-2">
        <div class="flex items-center justify-between">
          <span class="editorial-mono text-[10px] uppercase font-semibold text-ink">Editar Legendas, Cores & Destino Padrão</span>
          <button type="button" onclick="addInboxLegendPreset()" class="px-2.5 py-1 rounded-full bg-ink text-cream editorial-mono text-[10px]">+ Legenda</button>
        </div>
        ${legends.map(l => `
          <div class="flex flex-wrap items-center gap-2">
            <input type="color" value="${l.color}" onchange="updateInboxLegendPreset('${l.id}', 'color', this.value)" class="w-7 h-7 rounded border border-sand shrink-0" />
            <input type="text" value="${escapeXml(l.label)}" onchange="updateInboxLegendPreset('${l.id}', 'label', this.value)" class="flex-1 min-w-[110px] px-2.5 py-1 rounded-lg bg-paper border border-sand text-xs" />
            <select onchange="updateInboxLegendPreset('${l.id}', 'targetDomain', this.value)" class="px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[10px] text-ink">
              <option value="" ${!l.targetDomain ? 'selected' : ''}>Mural Inbox</option>
              ${destinations.map(d => `<option value="${d.id}" ${l.targetDomain === d.id ? 'selected' : ''}>${escapeXml(d.label)}</option>`).join('')}
            </select>
            <button type="button" onclick="removeInboxLegendPreset('${l.id}')" class="text-muted hover:text-terracotta text-xs px-1">✕</button>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="flex items-center gap-2 overflow-x-auto pb-1">
      ${legends.map(l => `
        <button
          type="button"
          data-label="${escapeXml(l.label)}" data-color="${escapeXml(l.color)}" data-target="${escapeXml(l.targetDomain || '')}" onclick="selectInboxTag(this.dataset.label, this.dataset.color, this.dataset.target)"
          style="background-color:${l.color}"
          class="shrink-0 px-3 py-1.5 rounded-full editorial-mono text-[11px] font-medium text-[#231F1D] border ${selectedInboxTag === l.label ? 'border-[#231F1D] ring-1 ring-[#231F1D]' : 'border-black/15'}"
        >${escapeXml(l.label)}</button>
      `).join('')}
    </div>

    <div class="p-4 rounded-2xl border border-black/15 shadow-xs space-y-2.5" style="background-color:${selectedInboxColor}">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <input type="text" id="inboxCustomTagInput" value="${escapeXml(selectedInboxTag)}" placeholder="Legenda editável..." class="px-2.5 py-1 rounded-lg bg-white/80 border border-black/10 editorial-mono text-[11px] font-semibold text-[#231F1D] w-36" />
          <input type="color" value="${selectedInboxColor}" oninput="selectedInboxColor = this.value; renderInboxModalContent();" title="Cor do post-it" class="w-7 h-7 rounded-lg border border-black/15 cursor-pointer bg-white/80" />
        </div>
        <span class="editorial-mono text-[10px] text-[#231F1D]/70">${getTodaySlashDate()}</span>
      </div>
      <textarea id="inboxQuickInput" rows="2" placeholder="Anote uma ideia, lembrete ou leitura..." class="w-full p-2.5 rounded-xl bg-white/80 border border-black/10 text-xs sm:text-sm text-[#231F1D] focus:outline-none"></textarea>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <select id="inboxCreateTargetSelect" onchange="setSelectedInboxTarget(this.value)" class="px-3 py-1.5 rounded-full bg-white/85 border border-black/15 editorial-mono text-[10.5px] font-medium text-[#231F1D]">
          <option value="" ${!selectedInboxTarget ? 'selected' : ''}>📌 Manter no Mural Inbox</option>
          ${destinations.map(d => `<option value="${d.id}" ${selectedInboxTarget === d.id ? 'selected' : ''}>↗ Direcionar para ${escapeXml(d.label)}</option>`).join('')}
        </select>
        <button type="button" onclick="addInboxItem()" class="tactile-btn px-4 py-1.5 rounded-full bg-[#231F1D] text-white editorial-mono text-[11px] font-semibold">+ Colar Post-it</button>
      </div>
    </div>

    <div class="max-h-64 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1">
      ${(state.inboxItems || []).map(it => `
        <div class="p-3.5 rounded-2xl border border-black/15 shadow-2xs flex flex-col justify-between gap-2.5" style="background-color:${it.color || '#F6E7B4'}">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-1">
              ${editHtml(it.tag, 'updateInboxItemField', [it.id, 'tag'], { ph: 'etiqueta', tag: 'span', cls: 'px-1.5 py-0.5 rounded bg-white/60 editorial-mono text-[10px] font-semibold text-[#231F1D] max-w-[8rem] truncate' })}
              <button type="button" onclick="removeInboxItem('${it.id}')" class="text-[#231F1D]/60 hover:text-[#231F1D] text-xs px-1">✕</button>
            </div>
            <p class="text-xs text-[#231F1D] leading-snug">${escapeXml(it.text)}</p>
          </div>
          <select onchange="if(this.value) routeInboxItem('${it.id}', this.value)" class="w-full px-2.5 py-1.5 rounded-xl bg-white/85 border border-black/15 editorial-mono text-[10px] text-[#231F1D]">
            <option value="">↗ Enviar para caixa...</option>
            ${destinations.map(d => `<option value="${d.id}">${escapeXml(d.label)}</option>`).join('')}
          </select>
        </div>
      `).join('')}
    </div>
  `;
}
