/* Objeto Memória • Armazenamento
   IndexedDB (caderno e cópias diárias), carimbo de edições e cópias diárias. */

// =========================================================================
// ARMAZENAMENTO (IndexedDB)
// O caderno e as cópias diárias ficam no IndexedDB, que comporta centenas de MB.
// O localStorage (limite de ~5 MB) só guarda a configuração de sincronização.
// =========================================================================
const Store = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('IndexedDB indisponível')); return; }
    const req = indexedDB.open('objeto-memoria', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('snapshots')) db.createObjectStore('snapshots', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB bloqueado por outra aba'));
  }));
  const run = (storeName, mode, fn) => open().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const req = fn(tx.objectStore(storeName));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  }));
  return {
    get: key => run('kv', 'readonly', st => st.get(key)),
    set: (key, value) => run('kv', 'readwrite', st => st.put(value, key)),
    listSnapshots: () => run('snapshots', 'readonly', st => st.getAll()),
    putSnapshot: snap => run('snapshots', 'readwrite', st => st.put(snap)),
    deleteSnapshot: id => run('snapshots', 'readwrite', st => st.delete(id))
  };
})();

let storageMode = 'idb';      // 'idb' ou 'local' (reserva, se o IndexedDB falhar)
let storageReady = false;     // nada é gravado antes de o caderno ser lido (evita apagar dados com o estado padrão)
let snapshotsCache = [];
let lastPersisted = null;     // cópia do último estado gravado, para carimbar o que mudou

async function bootStorage() {
  let saved = null;
  try {
    saved = await Store.get('state');
    if (!saved) {
      // primeira abertura nesta versão: traz os dados do localStorage
      saved = loadStateFromLocalStorage();
      if (saved) await Store.set('state', saved);
      try {
        const oldSnaps = JSON.parse(localStorage.getItem(DAILY_SNAPSHOTS_KEY) || '[]');
        for (const snap of (Array.isArray(oldSnaps) ? oldSnaps : []).slice(-MAX_DAILY_SNAPSHOTS)) await Store.putSnapshot(snap);
        localStorage.removeItem(DAILY_SNAPSHOTS_KEY); // libera espaço; o estado antigo fica como cópia de segurança
      } catch (e) {}
    }
    snapshotsCache = await Store.listSnapshots();
  } catch (e) {
    console.warn('IndexedDB indisponível; usando o localStorage como reserva.', e);
    storageMode = 'local';
    saved = loadStateFromLocalStorage();
    snapshotsCache = loadDailySnapshotsFromLocalStorage();
  }
  snapshotsCache = (snapshotsCache || []).sort((a, b) => a.dateKey.localeCompare(b.dateKey) || a.id.localeCompare(b.id));
  state = saved ? mergeWithDefaults(saved) : getDefaultState();
  lastPersisted = typeof structuredClone === 'function' ? structuredClone(state) : JSON.parse(JSON.stringify(state));
  storageReady = true;
  // pede ao navegador para não apagar estes dados quando faltar espaço
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

let persistTimer = null;
// Espera a digitação parar antes de gravar (com anos de caderno, gravar a cada tecla pesaria no celular)
function persistSoon() { clearTimeout(persistTimer); persistTimer = setTimeout(persistNow, 700); }
function persistNow() {
  clearTimeout(persistTimer);
  persistTimer = null;
  if (!storageReady) return;
  stampItemChanges();
  if (storageMode === 'idb') {
    Store.set('state', state).catch(err => {
      console.error('Erro ao gravar no IndexedDB:', err);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { showToast('Não foi possível salvar. Exporte um backup no Estúdio.'); }
    });
  } else {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { showToast('Armazenamento cheio. Exporte um backup no Estúdio.'); }
  }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && persistTimer) persistNow(); });
window.addEventListener('pagehide', () => { if (persistTimer) persistNow(); });

// Carimba itens editados e registra lápides dos apagados (para a mescla entre aparelhos).
function stampItemChanges() {
  if (!lastPersisted) return;
  const now = Date.now();
  const tomb = OM.stampChanges(lastPersisted, state, now);
  state.tombstones = OM.pruneTombstones({ ...(state.tombstones || {}), ...tomb }, now);
  lastPersisted = typeof structuredClone === 'function' ? structuredClone(state) : JSON.parse(JSON.stringify(state));
}

// Completa um estado salvo (localStorage, backup, código de sincronização ou cópia diária)
// com os campos que faltarem, inclusive dentro dos objetos aninhados.
function mergeWithDefaults(parsed) {
  const def = getDefaultState();
  parsed = OM.migrate(parsed && typeof parsed === 'object' ? parsed : {});
  {
    return {
      ...def,
      ...parsed,
      identity: { ...def.identity, ...(parsed.identity || {}) },
      theme: { ...def.theme, ...(parsed.theme || {}) },
      mapLayout: { ...def.mapLayout, ...(parsed.mapLayout || {}) },
      textStyles: { ...def.textStyles, ...(parsed.textStyles || {}) },
      dailyLog: { ...def.dailyLog, ...(parsed.dailyLog || {}) },
      academicCalendar: { ...def.academicCalendar, ...(parsed.academicCalendar || {}) },
      english: {
        ...def.english,
        ...(parsed.english || {}),
        track: { ...def.english.track, ...((parsed.english && parsed.english.track) || {}) }
      },
      branches: Array.isArray(parsed.branches) && parsed.branches.length ? parsed.branches : def.branches,
      quadCourses: Array.isArray(parsed.quadCourses) ? parsed.quadCourses : def.quadCourses,
      trajectory: Array.isArray(parsed.trajectory) ? parsed.trajectory : def.trajectory,
      freeConsumption: Array.isArray(parsed.freeConsumption) ? parsed.freeConsumption : def.freeConsumption,
      arcabouco: Array.isArray(parsed.arcabouco) ? parsed.arcabouco : def.arcabouco,
      customBranchesData: parsed.customBranchesData || {},
      domainCustomBlocks: { ...def.domainCustomBlocks, ...(parsed.domainCustomBlocks || {}) },
      routedPostits: { ...def.routedPostits, ...(parsed.routedPostits || {}) },
      sectionLabels: { ...def.sectionLabels, ...(parsed.sectionLabels || {}) },
      inboxItems: Array.isArray(parsed.inboxItems) ? parsed.inboxItems : def.inboxItems,
      inboxLegendPresets: Array.isArray(parsed.inboxLegendPresets) && parsed.inboxLegendPresets.length
        ? parsed.inboxLegendPresets
        : def.inboxLegendPresets,
      plannerHistory: Array.isArray(parsed.plannerHistory) ? parsed.plannerHistory : def.plannerHistory,
      plannerGoals: Array.isArray(parsed.plannerGoals) ? parsed.plannerGoals : def.plannerGoals,
      weeklyPlan: {
        ...def.weeklyPlan,
        ...(parsed.weeklyPlan || {}),
        days: { ...def.weeklyPlan.days, ...((parsed.weeklyPlan && parsed.weeklyPlan.days) || {}) },
        weeklyReview: { ...def.weeklyPlan.weeklyReview, ...((parsed.weeklyPlan && parsed.weeklyPlan.weeklyReview) || {}) },
        monthlyReview: { ...def.weeklyPlan.monthlyReview, ...((parsed.weeklyPlan && parsed.weeklyPlan.monthlyReview) || {}) }
      },
      generalDeadlines: Array.isArray(parsed.generalDeadlines) ? parsed.generalDeadlines : def.generalDeadlines,
      dailyActivityLog: parsed.dailyActivityLog || {},
      habits: Array.isArray(parsed.habits) ? parsed.habits : def.habits,
      habitLog: parsed.habitLog && typeof parsed.habitLog === 'object' ? parsed.habitLog : {},
      reviewArchive: Array.isArray(parsed.reviewArchive) ? parsed.reviewArchive : [],
      tombstones: parsed.tombstones && typeof parsed.tombstones === 'object' ? parsed.tombstones : {},
      lastBackupDate: parsed.lastBackupDate || getTodaySlashDate()
    };
  }
}

// Substitui o estado inteiro (importação, sincronização, restauração) e atualiza a tela.
function replaceStateFrom(parsed) {
  state = mergeWithDefaults(parsed);
  rolloverDailyLogIfNeeded();
  applyThemeVariables();
  updateInboxBadge();
  renderRadialMap();
  saveState(false);
  if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
}

// Se o dia mudou, arquiva o dia anterior no Histórico e começa o novo do zero.
function rolloverDailyLogIfNeeded() {
  const r = OM.rollDay(state.dailyLog, getTodaySlashDate());
  if (!r) return false;
  state.plannerHistory = state.plannerHistory || [];
  if (r.entry && !state.plannerHistory.some(h => h.date === r.entry.date)) state.plannerHistory.unshift(r.entry);
  state.dailyLog = r.log;
  saveState(false);
  return true;
}

function recordAutoConsistencyMinutes(minutesDelta, dateOverride = '') {
  const targetDate = dateOverride || (state.dailyLog && state.dailyLog.date) || getTodaySlashDate();
  state.dailyActivityLog = state.dailyActivityLog || {};
  const current = Number(state.dailyActivityLog[targetDate] || 0);
  state.dailyActivityLog[targetDate] = Math.max(0, current + Number(minutesDelta || 0));
}

function getDaysSinceLastBackup() {
  // com a sincronização ligada, cada envio para a nuvem conta como backup
  if (syncCfg.gistId && syncCfg.lastSyncedAt) {
    return Math.max(0, Math.floor((Date.now() - syncCfg.lastSyncedAt) / 86400000));
  }
  const last = OM.parseBr(state.lastBackupDate);
  if (!last) return 0;
  const now = new Date();
  last.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((now - last) / 86400000));
}

function markBackupCompleted() {
  state.lastBackupDate = getTodaySlashDate();
  saveState(false);
  renderRadialMap();
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}

const DAILY_SNAPSHOTS_KEY = 'objeto_memoria_daily_snapshots_v1';
const MAX_DAILY_SNAPSHOTS = 30;

function getIsoDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadDailySnapshots() { return snapshotsCache; }
function loadDailySnapshotsFromLocalStorage() {
  try {
    const raw = localStorage.getItem(DAILY_SNAPSHOTS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

let snapshotTimer = null;
// Agrupa gravações seguidas (digitação) em um único snapshot, 5 s depois da última.
function scheduleDailySnapshot() {
  clearTimeout(snapshotTimer);
  snapshotTimer = setTimeout(() => saveDailySnapshot('auto'), 5000);
}
window.addEventListener('pagehide', () => { if (snapshotTimer) { clearTimeout(snapshotTimer); saveDailySnapshot('auto'); } });

function saveDailySnapshot(reason = 'auto') {
  try {
    if (typeof state === 'undefined' || !state || !storageReady) return;
    const todayKey = getIsoDateKey();
    const snapshots = loadDailySnapshots();
    const entry = {
      id: `snap-${todayKey}-${reason}`,
      dateKey: todayKey,
      savedAt: new Date().toLocaleString('pt-BR'),
      reason,
      payload: JSON.parse(JSON.stringify(state))
    };

    const filtered = snapshots.filter(s => s.dateKey !== todayKey || s.reason !== reason);
    const sameDayOther = filtered.filter(s => s.dateKey === todayKey);
    const otherDays = filtered.filter(s => s.dateKey !== todayKey);

    const merged = [...otherDays, ...sameDayOther, entry]
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey) || a.id.localeCompare(b.id))
      .slice(-MAX_DAILY_SNAPSHOTS);

    const removed = snapshotsCache.filter(x => !merged.some(m => m.id === x.id));
    snapshotsCache = merged;
    if (storageMode === 'idb') {
      Store.putSnapshot(entry).catch(err => console.error('Erro ao salvar cópia diária:', err));
      removed.forEach(x => Store.deleteSnapshot(x.id).catch(() => {}));
      return;
    }
    // reserva sem IndexedDB: se o localStorage encher, descarta as cópias mais antigas até caber
    let list = merged.slice(-7);
    for (;;) {
      try { localStorage.setItem(DAILY_SNAPSHOTS_KEY, JSON.stringify(list)); break; }
      catch (quotaErr) {
        if (list.length <= 1) { localStorage.removeItem(DAILY_SNAPSHOTS_KEY); throw quotaErr; }
        list = list.slice(Math.ceil(list.length / 2));
      }
    }
  } catch (e) {
    console.error('Erro ao salvar snapshot diário:', e);
  }
}

function restoreDailySnapshot(snapshotId) {
  const snapshots = loadDailySnapshots();
  const target = snapshots.find(s => s.id === snapshotId);
  if (!target || !target.payload) {
    showToast('Cópia diária não encontrada.');
    return;
  }

  saveDailySnapshot('pre-restore');

  replaceStateFrom(target.payload);
  showToast(`Restaurado para ${target.dateKey}! (Backup prévio salvo)`);
}
