/* Objeto Memória • Toque e navegação
   - Voltar do celular (e do navegador) fecha o que estiver aberto por cima, de cima para baixo:
     busca → editores e janelas → painel do ramo → Mapa (volta para o Hoje).
   - Deslizar para os lados: troca Hoje/Mapa, troca de ramo dentro do painel e troca as abas internas
     (quando o dedo começa em cima de uma barra de abas).
   - No computador: setas ← → trocam de ramo com o painel aberto; o botão voltar do mouse fecha camadas.
   Tudo pode ser desligado em Estúdio → Toque e navegação. */

const TOUCH_DEFAULTS = { swipe: true, back: true, bigTouch: true, haptics: true };
function getTouchPrefs() {
  state.uiPrefs = state.uiPrefs || {};
  state.uiPrefs.touch = { ...TOUCH_DEFAULTS, ...(state.uiPrefs.touch || {}) };
  return state.uiPrefs.touch;
}
function setTouchPref(k, v) {
  getTouchPrefs()[k] = v;
  saveState(false);
  applyTouchPrefs();
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}
function applyTouchPrefs() {
  const p = getTouchPrefs();
  document.body.classList.toggle('big-touch', Boolean(p.bigTouch));
  syncHistoryLayers();
}
function haptic() {
  if (getTouchPrefs().haptics && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
}

// ===================== CAMADAS E O BOTÃO VOLTAR =====================
const MODAL_LAYERS = [
  ['dedicatedPlannerModal', () => closePlannerModal()],
  ['inboxQuickModal', () => closeInboxModal()],
  ['dailyCheckinModal', () => closeDailyCheckinModal(false)],
  ['quickNodeEditorModal', () => closeQuickNodeEditor()],
  ['globalSearchModal', () => closeGlobalSearchModal()],
  ['focusLayer', () => closeFocus()]
];
const isShown = id => { const el = document.getElementById(id); return Boolean(el && !el.classList.contains('hidden')); };

// Camadas abertas, da de baixo para a de cima
function openLayers() {
  const out = [];
  if (appView === 'mapa') out.push({ name: 'mapa', close: () => setAppView('hoje') });
  if (activeDrawerDomain) out.push({ name: 'drawer', close: () => closeDrawer() });
  MODAL_LAYERS.forEach(([id, close]) => { if (isShown(id)) out.push({ name: id, close }); });
  return out;
}

let historyDepth = 0;     // quantas entradas nossas estão no histórico
let ignorePops = 0;       // voltas que nós mesmos pedimos (não fecham nada)
function syncHistoryLayers() {
  const want = getTouchPrefs().back ? openLayers().length : 0;
  while (historyDepth < want) { history.pushState({ om: historyDepth + 1 }, ''); historyDepth++; }
  if (historyDepth > want) {
    const n = historyDepth - want;
    historyDepth = want;
    ignorePops++;
    history.go(-n);
  }
}
window.addEventListener('popstate', () => {
  if (ignorePops > 0) { ignorePops--; return; }
  if (historyDepth === 0) return;
  historyDepth--;
  const layers = openLayers();
  const top = layers[layers.length - 1];
  if (top) top.close();
});

function watchLayers() {
  const obs = new MutationObserver(() => { syncHistoryLayers(); maybeShowSwipeHint(); });
  ['sideDrawer', 'todayView', ...MODAL_LAYERS.map(m => m[0])].forEach(id => {
    const el = document.getElementById(id);
    if (el) obs.observe(el, { attributes: true, attributeFilter: ['class'] });
  });
  history.replaceState({ om: 0 }, '');
  syncHistoryLayers();
}

// ===================== DESLIZAR =====================
function drawerCycle() {
  return (state.branches || []).filter(b => b.visible !== false).map(b => b.id);
}
function goSiblingDrawer(dir) {
  const ids = drawerCycle();
  const i = ids.indexOf(activeDrawerDomain);
  if (i < 0 || !ids.length) return false;
  const next = ids[(i + dir + ids.length) % ids.length];
  openDrawer(next, isDrawerFullscreen);
  const body = document.getElementById('drawerBody');
  if (body) { body.scrollTop = 0; slideIn(body, dir); }
  haptic();
  return true;
}
// Abas internas: um contêiner [data-swipe-tabs] com botões [role="tab"] e aria-selected
function goSiblingTab(bar, dir) {
  const tabs = [...bar.querySelectorAll('[role="tab"]')].filter(t => !t.disabled && t.offsetParent !== null);
  const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const next = tabs[i + dir];
  if (i < 0 || !next) return false;
  next.click();
  haptic();
  return true;
}
function slideIn(el, dir) {
  el.classList.remove('slide-from-right', 'slide-from-left');
  void el.offsetWidth;
  el.classList.add(dir > 0 ? 'slide-from-right' : 'slide-from-left');
}

const SWIPE_MIN = 70;          // distância mínima na horizontal
const EDGE = 22;               // bordas da tela ficam para os gestos do sistema
let swipe = null;
function canStartSwipe(target, x) {
  if (!getTouchPrefs().swipe) return false;
  if (x < EDGE || x > window.innerWidth - EDGE) return false;
  if (target.closest('input, textarea, select, [contenteditable="true"], .no-swipe, #radialMapSvg')) return false;
  if (window.getSelection && String(window.getSelection())) return false;
  // dentro de algo que rola na horizontal (tabelas, faixas de dias), o deslize é dele
  for (let el = target; el && el !== document.body; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 4) {
      const ox = getComputedStyle(el).overflowX;
      if (ox === 'auto' || ox === 'scroll') return false;
    }
  }
  return true;
}
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 1) { swipe = null; return; }
  const t = e.touches[0];
  // decide o contexto já no começo do gesto (a tela pode ser redesenhada no meio)
  swipe = canStartSwipe(e.target, t.clientX) ? { x: t.clientX, y: t.clientY, t: Date.now(),
    inDrawer: Boolean(e.target.closest('#sideDrawer')), bar: e.target.closest('[data-swipe-tabs]') } : null;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!swipe) return;
  const s = swipe; swipe = null;
  const t = e.changedTouches[0];
  const dx = t.clientX - s.x, dy = t.clientY - s.y;
  if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.8 || Date.now() - s.t > 800) return;
  handleSwipe(dx < 0 ? 1 : -1, s);   // dedo para a esquerda = próximo
}, { passive: true });
document.addEventListener('touchcancel', () => { swipe = null; }, { passive: true });

function handleSwipe(dir, s) {
  // 1) janelas por cima (busca, inbox...): o deslize não faz nada, para não trocar a tela de trás
  const top = openLayers().slice(-1)[0];
  if (top && top.name === 'dedicatedPlannerModal') {
    const bar = document.querySelector('#dedicatedPlannerModal [data-swipe-tabs]');
    if (bar) goSiblingTab(bar, dir);
    return;
  }
  if (top && top.name !== 'drawer' && top.name !== 'mapa') return;
  // 2) painel aberto: na barra de abas troca a aba; no resto, troca de ramo
  if (activeDrawerDomain) {
    if (!s.inDrawer) return;
    if (s.bar && s.bar.isConnected && goSiblingTab(s.bar, dir)) return;
    if (activeDrawerDomain === 'estudio') return;
    goSiblingDrawer(dir);
    return;
  }
  // 3) tela principal: Hoje ⇄ Mapa
  if (dir > 0 && appView === 'hoje') { setAppView('mapa'); haptic(); slideIn(document.getElementById('mapContainer'), 1); }
  else if (dir < 0 && appView === 'mapa') { setAppView('hoje'); haptic(); slideIn(document.getElementById('todayView'), -1); }
}

function maybeShowSwipeHint() {
  if (!activeDrawerDomain || !getTouchPrefs().swipe || !window.matchMedia('(pointer: coarse)').matches) return;
  try {
    if (localStorage.getItem('om_swipe_hint')) return;
    localStorage.setItem('om_swipe_hint', '1');
  } catch (e) { return; }
  showToast('Deslize para os lados para trocar de ramo. O voltar do celular fecha o painel.');
}

// No computador: setas trocam de ramo com o painel aberto (fora de campos de texto)
window.addEventListener('keydown', e => {
  if (!activeDrawerDomain || activeDrawerDomain === 'estudio' || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (openLayers().slice(-1)[0].name !== 'drawer') return;
  e.preventDefault();
  goSiblingDrawer(e.key === 'ArrowRight' ? 1 : -1);
});

// ===================== ESTÚDIO =====================
function renderTouchPrefsHtml() {
  const p = getTouchPrefs();
  const row = (k, title, desc) => `
    <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-cream/50 border border-sand cursor-pointer">
      <input type="checkbox" ${p[k] ? 'checked' : ''} onchange="setTouchPref('${k}', this.checked)" class="mt-0.5 w-4 h-4 accent-olive shrink-0" />
      <span class="min-w-0"><span class="block text-xs font-semibold text-ink">${title}</span><span class="block text-[11px] text-muted leading-snug">${desc}</span></span>
    </label>`;
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div>
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-slateBlue font-semibold block">Celular e computador</span>
        <h3 class="editorial-serif text-2xl font-semibold text-ink">Toque e navegação</h3>
      </div>
      <div class="space-y-1.5">
        ${row('swipe', 'Deslizar para trocar', 'Para os lados: Hoje ⇄ Mapa, um ramo para o outro e as abas (começando o gesto em cima delas).')}
        ${row('back', 'Voltar fecha o que está aberto', 'O botão ou gesto de voltar do celular (e o voltar do navegador) fecha a janela ou o painel em vez de sair do app.')}
        ${row('bigTouch', 'Botões maiores no toque', 'Área de toque maior nos botões pequenos, só em tela de toque.')}
        ${row('haptics', 'Vibração leve', 'Um toque curto ao trocar de tela pelo gesto (Android).')}
        <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-cream/50 border border-sand cursor-pointer">
          <input type="checkbox" ${getUiPrefs().calm !== false ? 'checked' : ''} onchange="setUiPref('calm', this.checked); applyCalmPrefs(); renderDrawerContent('estudio')" class="mt-0.5 w-4 h-4 accent-olive shrink-0" />
          <span class="min-w-0"><span class="block text-xs font-semibold text-ink">Visual calmo</span><span class="block text-[11px] text-muted leading-snug">Etiquetas em tom neutro, textos longos recolhidos e sem avisos de "salvo".</span></span>
        </label>
      </div>
      <p class="text-[10.5px] text-muted">No computador, com um painel aberto, as setas ← → trocam de ramo e Esc fecha.</p>
    </div>`;
}
