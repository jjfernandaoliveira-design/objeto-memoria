/* Objeto Memória • Formação EAD
   A plataforma exige um acesso a cada 15 dias para não perder a matrícula.
   O cartão do Hoje mostra quantos dias faltam, registra o acesso num toque e acompanha as unidades. */

function getFormacoes() {
  if (!Array.isArray(state.formacoes)) state.formacoes = [];
  return state.formacoes;
}
function findFormacao(id) { return getFormacoes().find(f => f.id === id); }

function fmSave(f) {
  f._u = Date.now();
  saveState(false);
  if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
  renderTodayView(true);
}

function fmRegisterAccess(id, br) {
  const f = findFormacao(id);
  if (!f || !OM.parseBr(br)) return;
  f.accessLog = Array.isArray(f.accessLog) ? f.accessLog : [];
  if (!f.accessLog.includes(br)) f.accessLog.push(br);
  f.accessLog.sort((a, b) => OM.parseBr(a) - OM.parseBr(b));
  f.accessLog = f.accessLog.slice(-60);
  // vale o acesso mais recente
  f.lastAccess = f.accessLog[f.accessLog.length - 1];
  openForms['fm-outro-' + id] = false;
  fmSave(f);
}
function fmAccessToday(id) {
  fmRegisterAccess(id, getTodaySlashDate());
  const st = OM.accessStatus(findFormacao(id), getTodaySlashDate());
  showToast(`Acesso registrado. O próximo vale até ${st.due}.`);
}
function fmAccessOn(id, iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return;
  const br = `${m[3]}/${m[2]}/${m[1]}`;
  if (OM.daysBetween(getTodaySlashDate(), br) > 0) { showToast('Essa data ainda não chegou.'); return; }
  fmRegisterAccess(id, br);
}
function fmUndoAccess(id) {
  const f = findFormacao(id);
  if (!f || !f.lastAccess) return;
  f.accessLog = (f.accessLog || []).filter(d => d !== f.lastAccess);
  f.lastAccess = f.accessLog[f.accessLog.length - 1] || '';
  fmSave(f);
}
function fmToggleUnit(id, uid) {
  const f = findFormacao(id);
  const u = f && (f.units || []).find(x => x.id === uid);
  if (!u) return;
  u.done = !u.done;
  u.doneAt = u.done ? getTodaySlashDate() : '';
  u._u = Date.now();
  fmSave(f);
  const h = OM.courseHours(f);
  if (u.done && h.unitsDone === h.units) celebrate('Formação concluída.', `${h.total} horas de educação popular.`);
}
function fmSetField(id, field, value) {
  const f = findFormacao(id);
  if (!f || !['title', 'url'].includes(field)) return;
  let v = String(value || '').trim();
  if (field === 'url' && v && !/^https?:\/\//i.test(v)) v = 'https://' + v;
  f[field] = v;
  fmSave(f);
}
function fmSetUnitTitle(id, uid, value) {
  const f = findFormacao(id);
  const u = f && (f.units || []).find(x => x.id === uid);
  if (!u) return;
  u.title = String(value || '').trim() || u.title;
  u._u = Date.now();
  fmSave(f);
}

// ===================== ANOTAÇÕES =====================
// Cada anotação tem data e, se quiser, a unidade a que se refere. Escreve-se num campo que só abre quando você pede.
function fmAddNote(id) {
  const f = findFormacao(id);
  const ta = document.getElementById('fmNoteText-' + id);
  const sel = document.getElementById('fmNoteUnit-' + id);
  if (!f || !ta) return;
  const text = ta.value.trim();
  if (!text) { showToast('Escreva a anotação antes de guardar.'); ta.focus(); return; }
  f.notes = Array.isArray(f.notes) ? f.notes : [];
  f.notes.unshift({ id: 'fmn-' + Date.now().toString(36), date: getTodaySlashDate(), unit: sel ? sel.value : '', text, _u: Date.now() });
  openForms['fm-nota-' + id] = false;
  fmSave(f);
  showToast('Anotação guardada.');
}
function fmEditNote(id, nid, value) {
  const f = findFormacao(id);
  const n = f && (f.notes || []).find(x => x.id === nid);
  if (!n) return;
  const v = String(value || '').trim();
  if (!v) return;
  n.text = v; n._u = Date.now();
  fmSave(f);
}
let fmNoteArmed = null;
function fmDeleteNote(id, nid) {
  const f = findFormacao(id);
  if (!f) return;
  if (fmNoteArmed !== nid) { fmNoteArmed = nid; renderTodayView(true); setTimeout(() => { if (fmNoteArmed === nid) { fmNoteArmed = null; renderTodayView(true); } }, 4000); return; }
  fmNoteArmed = null;
  f.notes = (f.notes || []).filter(x => x.id !== nid);
  state.tombstones = { ...(state.tombstones || {}), [nid]: Date.now() };
  fmSave(f);
}
function renderFormacaoNotesHtml(f) {
  const notes = Array.isArray(f.notes) ? f.notes : [];
  const key = 'fm-nota-' + f.id;
  const pageKey = 'fm-notas-' + f.id;
  const shown = pageSlice(pageKey, notes, 3);
  const unitName = uid => { const u = (f.units || []).find(x => x.id === uid); return u ? u.title : ''; };
  return `
    <div class="pt-2 space-y-1.5">
      <span class="text-[11px] text-muted">Anotações${notes.length ? ` (${notes.length})` : ''}</span>
      ${openForms[key] ? `
        <div data-form="${key}" class="p-2.5 rounded-xl bg-paper border border-ink/20 space-y-2">
          <textarea id="fmNoteText-${f.id}" rows="4" placeholder="Uma ideia, um conceito, uma tarefa da unidade, um texto para ler..." class="w-full px-2.5 py-2 rounded-lg bg-cream/40 border border-sand text-[13px] text-ink leading-relaxed focus:border-plum focus:outline-none resize-y"></textarea>
          <div class="flex flex-wrap items-center gap-1.5">
            <select id="fmNoteUnit-${f.id}" aria-label="Unidade" class="min-w-0 flex-1 px-2 py-1.5 rounded-lg bg-paper border border-sand text-[12px] text-ink">
              <option value="">Geral</option>
              ${(f.units || []).map(u => `<option value="${u.id}">${escapeXml(u.title)}</option>`).join('')}
            </select>
            <button type="button" onclick="toggleForm('${key}')" class="shrink-0 px-3 py-1.5 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-muted">cancelar</button>
            <button type="button" onclick="fmAddNote('${f.id}')" class="shrink-0 tactile-btn px-3.5 py-1.5 rounded-full bg-plum text-cream editorial-mono text-[10.5px] font-semibold">Guardar</button>
          </div>
        </div>` : formToggleHtml(key, 'Anotação', 'text-plum')}
      ${shown.map(n => `
        <div class="p-2.5 rounded-xl bg-cream/50 border border-sand space-y-1">
          <div class="flex items-baseline justify-between gap-2">
            <span class="editorial-mono text-[10px] text-muted">${escapeXml(n.date.slice(0, 5))}${n.unit && unitName(n.unit) ? ' • ' + escapeXml(unitName(n.unit)) : ''}</span>
            <button type="button" onclick="fmDeleteNote('${f.id}', '${n.id}')" class="editorial-mono text-[10px] ${fmNoteArmed === n.id ? 'text-terracotta font-semibold' : 'text-muted'} underline">${fmNoteArmed === n.id ? 'tocar de novo para apagar' : 'apagar'}</button>
          </div>
          ${editHtml(n.text, 'fmEditNote', [f.id, n.id], { multi: true, ph: 'anotação', cls: 'text-[13px] text-ink leading-relaxed whitespace-pre-line px-1' })}
        </div>`).join('')}
      ${moreButtonHtml(pageKey, notes.length, shown.length, 3)}
    </div>`;
}

// Itens para a agenda do Google: o último dia do acesso, com aviso 3 dias e 1 dia antes.
function formacaoCalendarEvents() {
  const today = getTodaySlashDate();
  return getFormacoes().map(f => {
    const st = OM.accessStatus(f, today);
    if (st.unknown) return null;
    return { uid: f.id + '-acesso', title: `Acessar a plataforma: ${f.title}`, date: st.due, category: 'Formação',
      alarm: ['-P3DT15H', '-P1DT15H', '-PT15H'], description: `A plataforma pede um acesso a cada ${st.every} dias. Último acesso: ${f.lastAccess}.` };
  }).filter(Boolean);
}

// No modo essencial, o cartão só aparece quando o prazo se aproxima (ou falta registrar o primeiro acesso).
function formacaoNeedsAttention(f) {
  const st = OM.accessStatus(f, getTodaySlashDate());
  return st.unknown || st.accessedToday || st.left <= 5;
}

function renderTodayFormacaoHtml(card, label, essential) {
  return getFormacoes().filter(f => !essential || formacaoNeedsAttention(f)).map(f => {
    const today = getTodaySlashDate();
    const st = OM.accessStatus(f, today);
    const h = OM.courseHours(f);
    const pct = h.total ? Math.round(h.done / h.total * 100) : 0;
    const toneCls = { tranquilo: 'text-olive', perto: 'text-ochre', urgente: 'text-terracotta', passou: 'text-plum' }[st.tone] || 'text-ink';
    const dueText = st.unknown ? 'Registre o último acesso para o app contar os 15 dias.'
      : st.accessedToday ? `Acesso de hoje registrado. O próximo vale até ${st.due.slice(0, 5)}.`
      : st.left > 1 ? `Faltam ${st.left} dias para o próximo acesso (até ${st.due.slice(0, 5)}).`
      : st.left === 1 ? `Acesse até amanhã (${st.due.slice(0, 5)}).`
      : st.left === 0 ? 'Hoje é o último dia para acessar.'
      : `O prazo passou em ${st.due.slice(0, 5)}. Entre assim que puder e confira se o acesso continua ativo.`;
    const formKey = 'fm-outro-' + f.id;
    const btn = 'tactile-btn px-3.5 py-2 rounded-full editorial-mono text-[10.5px] font-semibold';
    return `
    <div class="${card}">
      <div class="flex items-center justify-between gap-2">
        ${label('Formação EAD', 'text-plum')}
        <span class="editorial-mono text-[10px] text-muted">${h.done}h de ${h.total}h</span>
      </div>
      ${editHtml(f.title, 'fmSetField', [f.id, 'title'], { ph: 'nome da formação', cls: 'editorial-serif text-lg font-semibold text-ink leading-snug' })}
      <p class="text-[13px] ${st.unknown ? 'text-ink' : toneCls} ${st.tone === 'urgente' || st.tone === 'passou' ? 'font-semibold' : ''}">${escapeXml(dueText)}</p>
      <div class="flex flex-wrap items-center gap-1.5">
        ${st.accessedToday ? `<button type="button" onclick="fmUndoAccess('${f.id}')" class="${btn} bg-cream border border-sand text-muted">Desfazer</button>`
          : `<button type="button" onclick="fmAccessToday('${f.id}')" class="${btn} bg-plum text-cream">Entrei hoje</button>`}
        ${f.url ? `<a href="${escapeXml(f.url)}" target="_blank" rel="noopener" class="${btn} bg-paper border border-sand text-ink">Abrir a plataforma</a>` : ''}
        ${openForms[formKey] ? '' : `<button type="button" onclick="toggleForm('${formKey}')" class="editorial-mono text-[10.5px] text-muted underline px-1">foi em outro dia</button>`}
      </div>
      ${openForms[formKey] ? `
        <div data-form="${formKey}" class="flex items-center gap-1.5">
          <span class="text-[11.5px] text-muted shrink-0">Último acesso em</span>
          <input type="date" max="${isoToday()}" onchange="fmAccessOn('${f.id}', this.value)" class="min-w-0 flex-1 px-2 py-1 rounded-lg bg-paper border border-sand editorial-mono text-[11px]" />
          <button type="button" onclick="toggleForm('${formKey}')" class="shrink-0 px-2.5 py-1 rounded-full bg-cream border border-sand editorial-mono text-[10px] text-muted">cancelar</button>
        </div>` : ''}
      <details class="group" data-key="fm-units-${f.id}">
        <summary class="list-none cursor-pointer select-none space-y-1.5">
          <div class="h-1.5 rounded-full bg-sand/60 overflow-hidden"><div class="h-full bg-plum/70 rounded-full" style="width:${pct}%"></div></div>
          <span class="flex items-center justify-between text-[11.5px] text-muted">
            <span>${h.unitsDone} de ${h.units} unidades • ${f.modules || 5} módulos</span>
            <span class="editorial-mono text-[10px] underline group-open:hidden">unidades e anotações</span>
            <span class="editorial-mono text-[10px] underline hidden group-open:inline">fechar</span>
          </span>
        </summary>
        <div class="mt-2 space-y-1.5">
          ${(f.units || []).map(u => `
            <div class="flex items-center gap-2.5 p-2 rounded-xl bg-cream/50 border border-sand">
              <button type="button" onclick="fmToggleUnit('${f.id}', '${u.id}')" aria-label="Concluir ${escapeXml(u.title)}" class="w-5 h-5 rounded-md border flex items-center justify-center text-xs shrink-0 ${u.done ? 'bg-plum border-plum text-cream' : 'bg-paper border-sand text-transparent'}">✓</button>
              ${editHtml(u.title, 'fmSetUnitTitle', [f.id, u.id], { ph: 'nome da unidade', cls: `flex-1 min-w-0 text-[13px] px-1 ${u.done ? 'text-muted line-through' : 'text-ink'}` })}
              ${(f.notes || []).some(n => n.unit === u.id) ? `<span class="editorial-mono text-[10px] text-plum shrink-0" title="anotações desta unidade">${(f.notes || []).filter(n => n.unit === u.id).length} nota(s)</span>` : ''}
              <span class="editorial-mono text-[10px] text-muted shrink-0">${u.hours}h</span>
            </div>`).join('')}
          <div class="pt-1">
            <span class="text-[11px] text-muted">Endereço da plataforma:</span>
            ${editHtml(f.url, 'fmSetField', [f.id, 'url'], { ph: 'colar o link da plataforma', cls: 'text-[12px] text-ink break-all px-1' })}
          </div>
          ${renderFormacaoNotesHtml(f)}
        </div>
      </details>
    </div>`;
  }).join('');
}
