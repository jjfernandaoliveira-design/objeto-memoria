/* Objeto Memória • Calma
   1) Texto é texto até você tocar: campos aparecem como frases e só viram caixa de edição ao toque.
      Ao sair (tocar fora, Enter numa linha só, Esc), voltam a ser frase. Nada fica aberto à toa.
   2) Listas longas mostram só o começo, com "Mostrar mais".
   3) Visual calmo: menos cor nas etiquetas, sem avisos de rotina. */

// ===================== TEXTO QUE VIRA CAMPO AO TOCAR =====================
// fn: nome da função global que salva (recebe ...args, valor). opts.multi: várias linhas.
function editHtml(value, fn, args, opts = {}) {
  const { multi = false, ph = 'Escrever', cls = '', tag = 'div', empty = '', after = '' } = opts;
  const v = String(value == null ? '' : value);
  return `<${tag} class="om-edit ${cls} ${v ? '' : 'om-edit-empty'}" role="button" tabindex="0"
    data-fn="${fn}" data-args="${escapeXml(JSON.stringify(args))}" ${multi ? 'data-multi="1"' : ''} data-ph="${escapeXml(ph)}"
    ${after ? `data-after="${escapeXml(after)}"` : ''}>${v ? escapeXml(v) : escapeXml(empty || '+ ' + ph)}</${tag}>`;
}

function activateEdit(el) {
  if (!el || el.dataset.editing) return;
  const fn = window[el.dataset.fn];
  if (typeof fn !== 'function') return;
  const args = JSON.parse(el.dataset.args || '[]');
  const multi = Boolean(el.dataset.multi);
  const isEmpty = el.classList.contains('om-edit-empty');
  const field = document.createElement(multi ? 'textarea' : 'input');
  field.className = el.className.replace(/\bom-edit-empty\b/, '').replace(/\bom-edit\b/, 'om-edit-field');
  field.value = isEmpty ? '' : el.textContent;
  field.placeholder = el.dataset.ph || '';
  if (multi) { field.rows = 2; field.style.fieldSizing = 'content'; }
  else field.type = 'text';
  field.setAttribute('enterkeyhint', multi ? 'enter' : 'done');
  let lastSaved = field.value;
  const save = () => { if (field.value !== lastSaved) { lastSaved = field.value; fn(...args, field.value); } };
  field.addEventListener('input', save);
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    save();
    const after = el.dataset.after;
    const span = document.createElement(el.tagName);
    [...el.attributes].forEach(a => span.setAttribute(a.name, a.value));
    const v = field.value.trim() ? field.value : '';
    span.classList.toggle('om-edit-empty', !v);
    span.textContent = v || ('+ ' + (el.dataset.ph || 'Escrever'));
    if (field.isConnected) field.replaceWith(span);
    if (after && typeof window[after] === 'function') window[after]();
  };
  field.addEventListener('blur', finish);
  field.addEventListener('keydown', e => {
    if (e.key === 'Escape' || (e.key === 'Enter' && !multi)) { e.preventDefault(); field.blur(); }
  });
  el.replaceWith(field);
  field.focus();
  try { const n = field.value.length; field.setSelectionRange(n, n); } catch (e) {}
}
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('.om-edit');
  if (el && !e.target.closest('a, button:not(.om-edit)')) activateEdit(el);
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('om-edit')) { e.preventDefault(); activateEdit(e.target); }
});

// ===================== LISTAS LONGAS =====================
const listPages = {};
function pageSlice(key, list, size) {
  const n = (listPages[key] || 1) * size;
  return list.slice(0, n);
}
function moreButtonHtml(key, total, shown, size) {
  if (shown >= total) return '';
  const next = Math.min(size, total - shown);
  return `<button type="button" onclick="showMoreList('${key}')" class="w-full py-2 rounded-xl bg-paper border border-sand editorial-mono text-[10.5px] text-muted hover:text-ink">Mostrar mais ${next} <span class="opacity-70">(de ${total - shown})</span></button>`;
}
function showMoreList(key) {
  listPages[key] = (listPages[key] || 1) + 1;
  const body = document.getElementById('drawerBody');
  const top = body ? body.scrollTop : 0;
  if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
  else if (typeof renderTodayView === 'function') renderTodayView(true);
  if (body) body.scrollTop = top;
}
// formulário "novo item" aparece só quando pedido
const openForms = {};
function toggleForm(key) {
  openForms[key] = !openForms[key];
  const planner = document.getElementById('dedicatedPlannerModal');
  if (planner && !planner.classList.contains('hidden')) renderPlannerModalContent();
  else if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
  else if (typeof renderTodayView === 'function') renderTodayView(true);
  if (openForms[key]) setTimeout(() => { const f = document.querySelector(`[data-form="${key}"] input, [data-form="${key}"] textarea`); if (f) f.focus(); }, 30);
}
function formToggleHtml(key, label, color = 'text-ink') {
  return openForms[key] ? '' : `<button type="button" onclick="toggleForm('${key}')" class="w-full text-left px-3.5 py-2.5 rounded-xl border border-dashed border-sand editorial-mono text-[11px] ${color} hover:border-ink/30">+ ${label}</button>`;
}

// ===================== VISUAL CALMO =====================
function applyCalmPrefs() {
  const p = getUiPrefs();
  if (p.calm === undefined) p.calm = true;
  document.body.classList.toggle('calm', Boolean(p.calm));
}

// ===================== MODO FOCO =====================
// Uma camada em tela cheia, sem o resto do app. O voltar do celular e o Esc fecham.
let focusOnClose = null;
function openFocus(html, onClose) {
  const el = document.getElementById('focusLayer');
  if (!el) return;
  focusOnClose = onClose || null;
  el.innerHTML = html;
  el.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function updateFocus(html) { const el = document.getElementById('focusLayer'); if (el && !el.classList.contains('hidden')) el.innerHTML = html; }
function closeFocus() {
  const el = document.getElementById('focusLayer');
  if (!el || el.classList.contains('hidden')) return;
  el.classList.add('hidden');
  el.innerHTML = '';
  document.body.style.overflow = '';
  const cb = focusOnClose; focusOnClose = null;
  if (cb) cb();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('focusLayer') && !document.getElementById('focusLayer').classList.contains('hidden')) { e.stopPropagation(); closeFocus(); } }, true);
function focusShellHtml(inner, opts = {}) {
  return `
    <div class="min-h-full flex flex-col max-w-2xl mx-auto px-5 sm:px-8 py-5 sm:py-10">
      <div class="flex items-center justify-between gap-3 mb-6">
        <span class="editorial-mono text-[10.5px] uppercase tracking-widest text-muted">${escapeXml(opts.label || 'Foco')}</span>
        <button type="button" onclick="closeFocus()" class="px-3.5 py-1.5 rounded-full bg-cream border border-sand editorial-mono text-[11px] text-ink">${escapeXml(opts.closeLabel || 'Fechar')}</button>
      </div>
      <div class="flex-1 flex flex-col">${inner}</div>
    </div>`;
}

// ===================== SEÇÕES ABERTAS CONTINUAM ABERTAS =====================
// Quando uma tela é redesenhada (depois de um clique), as seções <details> que você abriu continuam abertas.
const detailsKey = d => { const s = d.querySelector('summary'); return s ? s.textContent.replace(/\(\d+\)|\d+/g, '').replace(/\s+/g, ' ').trim() : ''; };
function rememberOpenDetails(root) { return root ? [...root.querySelectorAll('details[open]')].map(detailsKey) : []; }
function restoreOpenDetails(root, keys) {
  if (!root || !keys || !keys.length) return;
  root.querySelectorAll('details').forEach(d => { if (keys.includes(detailsKey(d))) d.open = true; });
}

// ===================== UM MOMENTO =====================
// A única animação que aparece sozinha: quando algo importante acontece (sessão feita, sonho vivido,
// primeira escrita do dia). Some em 2,6 s e não bloqueia nada.
let momentTimer = null;
function celebrate(title, sub) {
  let el = document.getElementById('omMoment');
  if (!el) {
    el = document.createElement('div');
    el.id = 'omMoment';
    el.className = 'om-moment';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.innerHTML = `<div class="om-moment-card"><p class="editorial-serif om-moment-title">${escapeXml(title)}</p>${sub ? `<p class="om-moment-sub">${escapeXml(sub)}</p>` : ''}</div>`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(momentTimer);
  momentTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
