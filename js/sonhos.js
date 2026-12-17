/* Objeto Memória • Quadro dos sonhos
   Um álbum de recortes: cada sonho é um recorte com foto (ou só a cor dele), o porquê e o próximo passo.
   Intenção: o sonho se liga a quem você está se tornando (Pesquisa de si) e pode virar um passo de 10 minutos
   ou um prazo na agenda. Prazer: o quadro para contemplar em tela cheia, o sonho do dia no Hoje
   e as lembranças de um mês, seis meses e um ano atrás. */

const DREAM_HORIZONS = [['ano', 'Este ano'], ['anos', 'Nos próximos anos'], ['um-dia', 'Um dia']];
const DREAM_STATUS = [['sonhando', 'Sonhando'], ['caminho', 'A caminho'], ['realizado', 'Vivido']];
const DREAM_AREAS = ['Viagem', 'Estudo', 'Trabalho', 'Casa', 'Corpo', 'Afeto', 'Criação', 'Comunidade', 'Dinheiro'];
const DREAM_COLORS = ['#7C78A6', '#A35D6A', '#C59348', '#6B8258', '#56748E', '#B85D43', '#8A5A7A', '#5E8C84'];
const dreamUi = { filter: 'todos', confirmDelete: null, contemplate: [], ci: 0 };

function getDreams() {
  if (!Array.isArray(state.dreams)) state.dreams = [];
  if (!Array.isArray(state.boardImages)) state.boardImages = [];
  if (!state.dreamImages || typeof state.dreamImages !== 'object' || Array.isArray(state.dreamImages)) state.dreamImages = {};
  return state.dreams;
}
const findDream = id => getDreams().find(d => d.id === id);
const dreamImg = d => (d && d.imageId && state.dreamImages[d.imageId]) || '';
const horizonLabel = h => (DREAM_HORIZONS.find(x => x[0] === h) || DREAM_HORIZONS[2])[1];

function dreamsRerender() {
  if (activeDrawerDomain === 'sonhos') {
    const body = document.getElementById('drawerBody');
    const top = body ? body.scrollTop : 0;
    renderDrawerContent('sonhos');
    if (body) body.scrollTop = top;
  }
  if (typeof renderTodayView === 'function') renderTodayView();
}

// ===================== CRIAR E EDITAR =====================
function addDream() {
  const el = document.getElementById('newDreamTitle');
  const title = el && el.value.trim();
  if (!title) { if (el) el.focus(); return; }
  const list = getDreams();
  const d = { id: 'dream-' + Date.now(), title, why: '', area: '', horizon: 'anos', status: 'sonhando', step: '',
    color: DREAM_COLORS[list.length % DREAM_COLORS.length], created: getTodaySlashDate(), at: Date.now() };
  list.unshift(d);
  openForms['sonho'] = false;
  saveState(false);
  dreamsRerender();
  openDream(d.id);
}
function updateDreamField(id, field, val) {
  const d = findDream(id);
  if (!d) return;
  d[field] = val;
  saveState(false);
}
function setDreamField(id, field, val) {
  const d = findDream(id);
  if (!d) return;
  d[field] = d[field] === val && field === 'area' ? '' : val;
  if (field === 'status') {
    if (val === 'realizado' && !d.realizedAt) { d.realizedAt = getTodaySlashDate(); celebrate('Vivido.', 'Este sonho agora é memória.'); }
    if (val !== 'realizado') delete d.realizedAt;
  }
  saveState(false);
  dreamsRerender();
  refreshDreamFocus(id);
}
function askDeleteDream(id) {
  if (dreamUi.confirmDelete !== id) { dreamUi.confirmDelete = id; refreshDreamFocus(id); return; }
  const d = findDream(id);
  if (d && d.imageId) delete state.dreamImages[d.imageId];
  state.dreams = getDreams().filter(x => x.id !== id);
  dreamUi.confirmDelete = null;
  saveState(false);
  closeFocus();
  dreamsRerender();
}

// Foto: reduzida no próprio aparelho (lado maior de 1100 px, JPEG) para caber bem no backup e na nuvem.
function pickDreamImage(id) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => { const f = input.files && input.files[0]; if (f) loadDreamImage(id, f); };
  input.click();
}
function compressImage(file, done) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 1100, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      done(c.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => showToast('Não foi possível abrir esta imagem.');
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
function loadDreamImage(id, file) {
  compressImage(file, data => {
      const d = findDream(id);
      if (!d) return;
      getDreams();
      if (d.imageId) delete state.dreamImages[d.imageId];
      d.imageId = 'img-' + Date.now();
      state.dreamImages[d.imageId] = data;
      saveState(false);
      dreamsRerender();
      refreshDreamFocus(id);
  });
}

// ===================== IMAGENS SOLTAS (inspiração) =====================
// Nem toda imagem precisa ser um sonho com passo: algumas só lembram o clima da vida que você quer.
const findBoardImage = id => getDreams() && state.boardImages.find(x => x.id === id);
function pickBoardImages() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.multiple = true;
  input.onchange = () => {
    const files = [...(input.files || [])].slice(0, 12);
    let left = files.length;
    files.forEach((f, i) => compressImage(f, data => {
      getDreams();
      const imageId = 'img-' + Date.now() + '-' + i;
      state.dreamImages[imageId] = data;
      state.boardImages.unshift({ id: 'bimg-' + Date.now() + '-' + i, imageId, caption: '', created: getTodaySlashDate(), at: Date.now() + i });
      if (--left === 0) { saveState(false); dreamsRerender(); showToast(files.length > 1 ? `${files.length} imagens no quadro.` : 'Imagem no quadro.'); }
    }));
  };
  input.click();
}
function updateBoardImageCaption(id, val) {
  const b = findBoardImage(id);
  if (b) { b.caption = val; saveState(false); }
}
function askDeleteBoardImage(id) {
  if (dreamUi.confirmDelete !== id) { dreamUi.confirmDelete = id; refreshBoardImageFocus(id); return; }
  const b = findBoardImage(id);
  if (b && b.imageId) delete state.dreamImages[b.imageId];
  state.boardImages = state.boardImages.filter(x => x.id !== id);
  dreamUi.confirmDelete = null;
  saveState(false);
  closeFocus();
  dreamsRerender();
}
// a imagem vira um sonho de verdade (com porquê e próximo passo), levando a foto junto
function boardImageToDream(id) {
  const b = findBoardImage(id);
  if (!b) return;
  const d = { id: 'dream-' + Date.now(), title: String(b.caption || '').trim() || 'Um sonho', why: '', area: '', horizon: 'anos', status: 'sonhando',
    step: '', color: DREAM_COLORS[getDreams().length % DREAM_COLORS.length], created: getTodaySlashDate(), at: Date.now(), imageId: b.imageId };
  state.dreams.unshift(d);
  state.boardImages = state.boardImages.filter(x => x.id !== id);
  saveState(false);
  dreamsRerender();
  openDream(d.id);
}
function openBoardImage(id) {
  const b = findBoardImage(id);
  if (!b) return;
  dreamUi.confirmDelete = null;
  openFocus(boardImageFocusHtml(b), () => dreamsRerender());
}
function refreshBoardImageFocus(id) {
  const layer = document.getElementById('focusLayer');
  const b = findBoardImage(id);
  if (!b || !layer || layer.classList.contains('hidden')) return;
  updateFocus(boardImageFocusHtml(b));
}
function boardImageFocusHtml(b) {
  const img = state.dreamImages[b.imageId] || '';
  return focusShellHtml(`
    <div class="space-y-6 pb-10">
      ${img ? `<img src="${img}" alt="" class="w-full max-h-[62vh] object-contain rounded-md" />` : ''}
      ${editHtml(b.caption, 'updateBoardImageCaption', [b.id], { multi: true, ph: 'uma legenda, se quiser', cls: 'editorial-serif italic text-2xl text-ink/85 leading-snug px-1' })}
      <div class="pt-4 border-t border-sand/70 flex flex-wrap items-center justify-between gap-2">
        <button type="button" onclick="boardImageToDream('${b.id}')" class="tactile-btn px-4 py-2 rounded-full border border-ink text-ink text-[12px] font-semibold">Transformar em sonho</button>
        <button type="button" onclick="askDeleteBoardImage('${b.id}')" class="text-[12px] ${dreamUi.confirmDelete === b.id ? 'text-terracotta font-semibold' : 'text-muted'} underline">${dreamUi.confirmDelete === b.id ? 'Tocar de novo para tirar do quadro' : 'Tirar do quadro'}</button>
      </div>
    </div>`, { label: 'Imagem do quadro', closeLabel: 'Fechar' });
}
function boardImageCardHtml(b) {
  const img = state.dreamImages[b.imageId];
  if (!img) return '';
  const tapes = ['#C9B79C', '#B8C4B0', '#C7B3C4', '#B9C6D2'];
  const tape = tapes[Math.abs(Math.round(OM.seededTilt(b.id) * 10)) % tapes.length];
  return `
    <button type="button" onclick="openBoardImage('${b.id}')" class="dream-clip is-loose" style="--tilt:${OM.seededTilt(b.id)}deg; --tape:${tape}" aria-label="Abrir imagem${b.caption ? ': ' + escapeXml(b.caption) : ''}">
      <span class="dream-tape" aria-hidden="true"></span>
      <img src="${img}" alt="" loading="lazy" class="dream-photo" />
      ${b.caption ? `<span class="dream-caption"><span class="dream-why">${escapeXml(b.caption)}</span></span>` : ''}
    </button>`;
}
function removeDreamImage(id) {
  const d = findDream(id);
  if (!d || !d.imageId) return;
  delete state.dreamImages[d.imageId];
  delete d.imageId;
  saveState(false);
  dreamsRerender();
  refreshDreamFocus(id);
}

// Próximo passo: 10 minutos agora, ou um prazo na agenda
function dreamStepFocus(id) {
  const d = findDream(id);
  if (!d || !String(d.step || '').trim()) return;
  if (d.status === 'sonhando') { d.status = 'caminho'; saveState(false); }
  closeFocus();
  startStepFocus(id, d.step, 'Sonho • 10 minutos');
}
function dreamStepToDeadline(id, iso) {
  const d = findDream(id);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!d || !m) return;
  state.generalDeadlines = state.generalDeadlines || [];
  state.generalDeadlines.push({ id: 'gdl-' + Date.now(), title: String(d.step || '').trim() || d.title, date: `${m[3]}/${m[2]}/${m[1]}`,
    category: 'Sonho', nextStep: '', done: false, dreamId: d.id });
  if (d.status === 'sonhando') d.status = 'caminho';
  saveState(false);
  dreamsRerender();
  refreshDreamFocus(id);
  showToast(`Virou prazo para ${m[3]}/${m[2]}. Aparece no Hoje e na agenda.`);
}
function linkDreamSelf(id, affId) {
  const d = findDream(id);
  if (!d) return;
  d.affId = affId || '';
  saveState(false);
  refreshDreamFocus(id);
}

// ===================== RECORTE (cartão do quadro) =====================
function dreamCardHtml(d, opts = {}) {
  const img = dreamImg(d);
  const tilt = OM.seededTilt(d.id);
  const lived = d.status === 'realizado';
  return `
    <button type="button" onclick="openDream('${d.id}')" class="dream-clip ${lived ? 'is-lived' : ''}" style="--tilt:${tilt}deg; --tape:${d.color || '#7C78A6'}" aria-label="Abrir sonho: ${escapeXml(d.title)}">
      <span class="dream-tape" aria-hidden="true"></span>
      ${img ? `<img src="${img}" alt="" loading="lazy" class="dream-photo" />`
        : `<span class="dream-swatch" style="background:${d.color || '#7C78A6'}"><span class="editorial-serif">${escapeXml(d.title)}</span></span>`}
      <span class="dream-caption">
        ${img ? `<span class="editorial-serif dream-title">${escapeXml(d.title)}</span>` : ''}
        ${d.why && !opts.compact ? `<span class="dream-why">${escapeXml(d.why)}</span>` : ''}
        <span class="dream-meta">${lived ? `vivido em ${escapeXml(d.realizedAt || '')}` : escapeXml(horizonLabel(d.horizon))}${d.status === 'caminho' ? ' • a caminho' : ''}</span>
      </span>
    </button>`;
}

// ===================== QUADRO =====================
function renderDreamsView() {
  const all = getDreams();
  const counts = { todos: all.length, sonhando: 0, caminho: 0, realizado: 0 };
  all.forEach(d => { counts[d.status || 'sonhando'] = (counts[d.status || 'sonhando'] || 0) + 1; });
  const imgs = state.boardImages || [];
  counts.imagens = imgs.length;
  counts.todos = all.length + imgs.length;
  const when = x => Number(x.at) || (OM.parseBr(x.created) ? OM.parseBr(x.created).getTime() : 0);
  const list = dreamUi.filter === 'todos'
    ? [...all.map(d => ({ kind: 'dream', x: d })), ...imgs.map(b => ({ kind: 'img', x: b }))].sort((a, b) => when(b.x) - when(a.x))
    : dreamUi.filter === 'imagens' ? imgs.map(b => ({ kind: 'img', x: b }))
    : all.filter(d => (d.status || 'sonhando') === dreamUi.filter).map(d => ({ kind: 'dream', x: d }));
  const total = all.length + imgs.length;
  const chip = (k, l) => `<button type="button" role="tab" aria-selected="${dreamUi.filter === k}" onclick="dreamUi.filter='${k}'; renderDrawerContent('sonhos')" class="px-3 py-1 rounded-full text-[12px] ${dreamUi.filter === k ? 'bg-ink text-cream' : 'text-muted hover:text-ink'}">${l}${counts[k] ? ` <span class="opacity-60">${counts[k]}</span>` : ''}</button>`;
  return `
    <div class="drawer-card p-5 sm:p-6 space-y-4 dream-board-intro">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="min-w-0">
          <p class="editorial-serif italic text-xl sm:text-2xl text-ink/85 leading-snug max-w-[46ch]">A vida que você quer viver, um recorte por sonho.</p>
          <p class="text-sm text-muted mt-1 max-w-[52ch]">Cada um pode ter um porquê, um próximo passo e quem você precisa ser para chegar lá.</p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <button type="button" onclick="pickBoardImages()" class="tactile-btn px-4 py-2 rounded-full bg-paper border border-sand text-ink text-[12px] font-semibold">+ Imagens</button>
          ${total ? `<button type="button" onclick="openContemplate()" class="tactile-btn px-4 py-2 rounded-full bg-ink text-cream text-[12px] font-semibold">Contemplar</button>` : ''}
        </div>
      </div>
      ${openForms['sonho'] ? `
        <div class="flex gap-2" data-form="sonho">
          <input type="text" id="newDreamTitle" placeholder="Um sonho, em poucas palavras" onkeydown="if(event.key==='Enter') addDream()" class="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl bg-paper border border-sand editorial-serif text-lg" />
          <button type="button" onclick="addDream()" class="shrink-0 px-4 py-2 rounded-xl bg-ink text-cream text-[12px] font-semibold">Guardar</button>
        </div>` : formToggleHtml('sonho', 'Novo sonho')}
      ${total ? `<div class="flex flex-wrap gap-1" role="tablist" data-swipe-tabs>${chip('todos', 'Tudo')}${chip('sonhando', 'Sonhando')}${chip('caminho', 'A caminho')}${chip('realizado', 'Vividos')}${imgs.length ? chip('imagens', 'Imagens') : ''}</div>` : ''}
    </div>
    ${list.length ? `<div class="dream-board">${list.map(it => it.kind === 'img' ? boardImageCardHtml(it.x) : dreamCardHtml(it.x)).join('')}</div>` : total
      ? `<p class="text-sm text-muted px-2">Nada aqui ainda.</p>`
      : `<div class="drawer-card p-6 text-center space-y-2">
          <p class="editorial-serif text-2xl text-ink">Comece por um.</p>
          <p class="text-sm text-muted max-w-[44ch] mx-auto">Um lugar para conhecer, algo para aprender, um jeito de viver. Ou só imagens que têm o clima da vida que você quer: use "+ Imagens".</p>
        </div>`}
  `;
}

// ===================== UM SONHO EM TELA CHEIA =====================
function openDream(id) {
  const d = findDream(id);
  if (!d) return;
  dreamUi.confirmDelete = null;
  openFocus(dreamFocusHtml(d), () => dreamsRerender());
}
function refreshDreamFocus(id) {
  const layer = document.getElementById('focusLayer');
  const d = findDream(id);
  if (!d || !layer || layer.classList.contains('hidden') || layer.dataset.dream !== id) return;
  const top = layer.scrollTop;
  updateFocus(dreamFocusHtml(d));
  layer.scrollTop = top;
}
function dreamFocusHtml(d) {
  const img = dreamImg(d);
  const affs = (typeof activeAffirmations === 'function') ? activeAffirmations() : [];
  const aff = affs.find(a => a.id === d.affId);
  const lived = d.status === 'realizado';
  const sectionLabel = t => `<p class="text-[12px] font-medium text-muted mb-1">${t}</p>`;
  const chipRow = (field, opts) => `<div class="flex flex-wrap gap-1.5">${opts.map(([k, l]) => `
    <button type="button" onclick="setDreamField('${d.id}', '${field}', '${k}')" aria-pressed="${d[field] === k}"
      class="px-3 py-1 rounded-full border text-[12px] ${d[field] === k ? 'bg-ink text-cream border-ink' : 'bg-paper border-sand text-ink/80'}">${escapeXml(l)}</button>`).join('')}</div>`;
  setTimeout(() => { const l = document.getElementById('focusLayer'); if (l) l.dataset.dream = d.id; }, 0);
  return focusShellHtml(`
    <div class="space-y-7 pb-10">
      <figure class="dream-hero" style="--tape:${d.color || '#7C78A6'}">
        ${img ? `<img src="${img}" alt="" class="w-full max-h-[52vh] object-cover rounded-md" />`
          : `<button type="button" onclick="pickDreamImage('${d.id}')" class="dream-hero-empty" style="background:${d.color || '#7C78A6'}"><span>Escolher uma foto</span></button>`}
        ${img ? `<figcaption class="flex gap-3 justify-end mt-2 text-[12px] text-muted">
          <button type="button" onclick="pickDreamImage('${d.id}')" class="underline">Trocar foto</button>
          <button type="button" onclick="removeDreamImage('${d.id}')" class="underline">Tirar foto</button></figcaption>` : ''}
      </figure>

      <div class="space-y-2">
        ${editHtml(d.title, 'updateDreamField', [d.id, 'title'], { ph: 'o sonho', cls: 'editorial-serif text-4xl sm:text-5xl font-semibold text-ink leading-tight px-1' })}
        ${editHtml(d.why, 'updateDreamField', [d.id, 'why'], { multi: true, ph: 'por que isso importa para você', cls: 'editorial-serif italic text-xl text-ink/80 leading-relaxed px-1' })}
      </div>

      ${lived ? `
        <div class="p-4 rounded-2xl bg-cream border border-sand space-y-1.5">
          <p class="editorial-serif text-2xl text-ink">Vivido em ${escapeXml(d.realizedAt || '')}.</p>
          ${editHtml(d.realizedNote, 'updateDreamField', [d.id, 'realizedNote'], { multi: true, ph: 'como foi', cls: 'text-[15px] text-ink leading-relaxed px-1' })}
        </div>` : `
        <div class="p-4 rounded-2xl bg-cream/70 border border-sand space-y-2.5">
          ${sectionLabel('Próximo passo')}
          ${editHtml(d.step, 'updateDreamField', [d.id, 'step'], { ph: 'o menor passo possível (cabe em 10 minutos)', cls: 'text-[15px] text-ink px-1', after: 'dreamStepSaved' })}
          ${String(d.step || '').trim() ? `<div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="dreamStepFocus('${d.id}')" class="tactile-btn px-3.5 py-1.5 rounded-full bg-ink text-cream text-[12px] font-semibold">▶ 10 minutos agora</button>
            <label class="flex items-center gap-1.5 text-[12px] text-muted">ou virar prazo em
              <input type="date" onchange="dreamStepToDeadline('${d.id}', this.value)" class="px-2 py-1 rounded-lg bg-paper border border-sand text-[12px] text-ink" /></label>
          </div>` : ''}
        </div>`}

      <div>
        ${sectionLabel('Quem eu preciso ser para viver isso')}
        ${aff ? `<p class="editorial-serif text-xl text-ink leading-snug">${escapeXml(aff.text)}</p>` : ''}
        ${affs.length ? `<select onchange="linkDreamSelf('${d.id}', this.value)" aria-label="Ligar a uma frase de quem estou me tornando" class="mt-1.5 max-w-full px-3 py-1.5 rounded-xl bg-paper border border-sand text-[13px]">
            <option value="">${aff ? 'Trocar a frase…' : 'Ligar a uma frase…'}</option>
            ${affs.map(a => `<option value="${a.id}" ${a.id === d.affId ? 'selected' : ''}>${escapeXml(a.text)}</option>`).join('')}
          </select>` : `<button type="button" onclick="closeFocus(); openForms['afirmacao'] = true; openDrawer('si', false)" class="text-[13px] text-ink underline">Escrever quem você está se tornando</button>`}
      </div>

      <div class="space-y-3">
        <div>${sectionLabel('Quando')}${chipRow('horizon', DREAM_HORIZONS)}</div>
        <div>${sectionLabel('Onde está')}${chipRow('status', DREAM_STATUS)}</div>
        <div>${sectionLabel('Parte da vida')}${chipRow('area', DREAM_AREAS.map(a => [a, a]))}</div>
        <div>${sectionLabel('Cor do recorte')}
          <div class="flex flex-wrap gap-2">${DREAM_COLORS.map(c => `<button type="button" onclick="setDreamField('${d.id}', 'color', '${c}')" aria-label="Cor ${c}" aria-pressed="${d.color === c}" class="w-7 h-7 rounded-full border-2 ${d.color === c ? 'border-ink' : 'border-transparent'}" style="background:${c}"></button>`).join('')}</div>
        </div>
      </div>

      <div class="pt-4 border-t border-sand/70 flex flex-wrap items-center justify-between gap-2">
        ${!lived ? `<button type="button" onclick="setDreamField('${d.id}', 'status', 'realizado')" class="tactile-btn px-4 py-2 rounded-full border border-ink text-ink text-[12px] font-semibold">Vivi este sonho</button>` : '<span></span>'}
        <button type="button" onclick="askDeleteDream('${d.id}')" class="text-[12px] ${dreamUi.confirmDelete === d.id ? 'text-terracotta font-semibold' : 'text-muted'} underline">${dreamUi.confirmDelete === d.id ? 'Tocar de novo para apagar' : 'Apagar sonho'}</button>
      </div>
    </div>`, { label: 'Sonho', closeLabel: 'Fechar' });
}
function dreamStepSaved() {
  const layer = document.getElementById('focusLayer');
  if (layer && layer.dataset.dream) refreshDreamFocus(layer.dataset.dream);
}

// ===================== CONTEMPLAR =====================
// Um sonho por vez, em tela cheia: para os minutos soltos (fila, ônibus, antes de dormir).
function openContemplate(startId) {
  const all = getDreams();
  const imgs = (state.boardImages || []).filter(b => state.dreamImages[b.imageId]);
  const order = [...all.filter(d => d.status !== 'realizado'), ...imgs, ...all.filter(d => d.status === 'realizado')];
  if (!order.length) return;
  dreamUi.contemplate = order.map(d => d.id);
  dreamUi.ci = Math.max(0, startId ? dreamUi.contemplate.indexOf(startId) : 0);
  openFocus(contemplateHtml(), () => {});
  bindContemplateSwipe();
}
function contemplateGo(dir) {
  const n = dreamUi.contemplate.length;
  if (!n) return;
  dreamUi.ci = (dreamUi.ci + dir + n) % n;
  updateFocus(contemplateHtml());
  const fig = document.querySelector('#focusLayer .contemplate-figure');
  if (fig) { fig.classList.remove('slide-from-right', 'slide-from-left'); void fig.offsetWidth; fig.classList.add(dir > 0 ? 'slide-from-right' : 'slide-from-left'); }
}
function contemplateHtml() {
  const cid = dreamUi.contemplate[dreamUi.ci];
  const loose = findBoardImage(cid);
  const d = loose ? { id: loose.id, title: loose.caption || '', why: '', imageId: loose.imageId, loose: true } : findDream(cid);
  if (!d) return '';
  const img = dreamImg(d);
  const n = dreamUi.contemplate.length;
  return focusShellHtml(`
    <div class="flex-1 flex flex-col items-center justify-center gap-6 text-center contemplate-figure">
      ${img ? `<img src="${img}" alt="" class="max-h-[58vh] max-w-full object-contain rounded-md shadow-lg" />`
        : `<div class="w-full max-w-md aspect-[4/3] rounded-md" style="background:${d.color || '#7C78A6'}"></div>`}
      <div class="space-y-2 max-w-xl">
        ${d.title ? `<p class="editorial-serif ${d.loose ? 'italic text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'} text-ink leading-tight">${escapeXml(d.title)}</p>` : ''}
        ${d.why ? `<p class="editorial-serif italic text-lg text-ink/75 leading-relaxed">${escapeXml(d.why)}</p>` : ''}
        ${d.status === 'realizado' ? `<p class="text-[12px] text-muted">vivido em ${escapeXml(d.realizedAt || '')}</p>` : d.step ? `<p class="text-[13px] text-muted">Próximo passo: ${escapeXml(d.step)}</p>` : ''}
      </div>
    </div>
    ${n > 1 ? `<div class="flex items-center justify-center gap-4 pt-6">
      <button type="button" onclick="contemplateGo(-1)" aria-label="Sonho anterior" class="w-11 h-11 rounded-full bg-cream border border-sand text-lg">‹</button>
      <span class="text-[12px] text-muted tabular-nums">${dreamUi.ci + 1} de ${n}</span>
      <button type="button" onclick="contemplateGo(1)" aria-label="Próximo sonho" class="w-11 h-11 rounded-full bg-cream border border-sand text-lg">›</button>
    </div>` : ''}`, { label: 'Contemplar', closeLabel: 'Fechar' });
}
function bindContemplateSwipe() {
  const layer = document.getElementById('focusLayer');
  if (!layer || layer.dataset.swipeBound) return;
  layer.dataset.swipeBound = '1';
  let s = null;
  layer.addEventListener('touchstart', e => { if (dreamUi.contemplate.length && e.touches.length === 1) s = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  layer.addEventListener('touchend', e => {
    if (!s || !layer.querySelector('.contemplate-figure')) { s = null; return; }
    const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y; s = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) contemplateGo(dx < 0 ? 1 : -1);
  }, { passive: true });
}
document.addEventListener('keydown', e => {
  const layer = document.getElementById('focusLayer');
  if (!layer || layer.classList.contains('hidden') || !layer.querySelector('.contemplate-figure')) return;
  if (e.key === 'ArrowRight') contemplateGo(1);
  if (e.key === 'ArrowLeft') contemplateGo(-1);
});

// ===================== HOJE =====================
function renderTodayDreamHtml(card, label) {
  const d = OM.dreamForDay(getDreams(), getTodaySlashDate());
  if (!d) return '';
  const img = dreamImg(d);
  return `
    <div class="${card} today-dream">
      <div class="flex items-center justify-between gap-2">
        ${label('Um sonho', 'text-muted')}
        <button type="button" onclick="openContemplate('${d.id}')" class="text-[12px] text-muted underline">contemplar</button>
      </div>
      <button type="button" onclick="openDream('${d.id}')" class="w-full flex items-center gap-3.5 text-left">
        <span class="today-dream-thumb" style="--tape:${d.color || '#7C78A6'}; background:${img ? 'transparent' : (d.color || '#7C78A6')}">${img ? `<img src="${img}" alt="" />` : ''}</span>
        <span class="min-w-0">
          <span class="block editorial-serif text-xl leading-snug text-ink">${escapeXml(d.title)}</span>
          ${d.step ? `<span class="block text-[12.5px] text-muted mt-0.5">Próximo passo: ${escapeXml(d.step)}</span>` : `<span class="block text-[12.5px] text-muted mt-0.5">Qual seria o menor passo?</span>`}
        </span>
      </button>
      ${d.step ? `<button type="button" onclick="dreamStepFocus('${d.id}')" class="tactile-btn self-start px-3.5 py-1.5 rounded-full bg-cream border border-sand text-[12px] text-ink">▶ 10 minutos</button>` : ''}
    </div>`;
}

// Lembranças: o que você viveu ou escreveu há um mês, seis meses e um ano
function renderTodayMemoriesHtml(card, label) {
  const mem = OM.memoriesFor(getTodaySlashDate(), { writings: state.selfWritings || {}, history: state.plannerHistory || [], arcabouco: state.arcabouco || [], dreams: getDreams() });
  if (!mem.length) return '';
  const kinds = { escrita: 'você escreveu', linha: 'o dia em uma linha', sonho: 'você viveu um sonho', arcabouco: 'você guardou' };
  return `
    <div class="${card}">
      ${label('Lembranças', 'text-muted')}
      <div class="space-y-3">
        ${mem.slice(0, 3).map(m => `
          <div>
            <p class="text-[12px] text-muted">${escapeXml(m.when)}, ${escapeXml(kinds[m.kind] || '')}</p>
            <p class="editorial-serif text-[17px] leading-snug text-ink om-clamp" style="-webkit-line-clamp:3">${escapeXml(m.text)}</p>
          </div>`).join('')}
      </div>
    </div>`;
}
