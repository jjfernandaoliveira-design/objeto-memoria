/* Objeto Memória • Sincronização
   Backup automático e sincronização entre aparelhos via gist privado no GitHub, com criptografia opcional. */

// =========================================================================
// SINCRONIZAÇÃO AUTOMÁTICA (gist privado no GitHub)
// O token fica só neste aparelho, fora do estado: não vai para backups nem códigos de sincronização.
// =========================================================================
const SYNC_KEY = 'objeto_memoria_sync_v1';
const SYNC_FILE = 'objeto-memoria.json';
let syncCfg = (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } })();
let syncTimer = null;
let syncBusy = false;
let syncPending = false;
let syncStatus = '';
let localRevision = 0;

function saveSyncCfg() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(syncCfg)); } catch (e) {} }
function isSyncOn() { return Boolean(syncCfg.token && syncCfg.gistId); }

function setSyncStatus(msg) {
  syncStatus = msg;
  const el = document.getElementById('syncStatusText');
  if (el) el.textContent = msg || syncSummaryText();
  if (!/^Sincronizando/.test(msg || '')) renderRadialMap(); // atualiza o aviso na barra de status
}

function syncSummaryText() {
  if (!isSyncOn()) return 'Desligada';
  if (!syncCfg.lastSyncedAt) return 'Conectada';
  const when = new Date(syncCfg.lastSyncedAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return `Sincronizado em ${when}`;
}

async function githubApi(path, opts = {}) {
  const res = await fetch('https://api.github.com' + path, {
    ...opts,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + syncCfg.token,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(opts.body ? { 'Content-Type': 'application/json' } : {})
    }
  });
  if (!res.ok) { const err = new Error('GitHub ' + res.status); err.status = res.status; throw err; }
  return res.status === 204 ? null : res.json();
}

// Impressões digitais do que está na nuvem agora, por arquivo: só arquivos que mudaram são reenviados.
let remoteHashes = {};
const cloudHash = data => OM.hashString(OM.stableStringify(data));

// Lê todos os arquivos do caderno na nuvem (o principal e um por ano) e junta.
// Arquivos criptografados são abertos com a senha guardada neste aparelho.
async function readRemoteState() {
  const g = await githubApi('/gists/' + syncCfg.gistId);
  const names = Object.keys(g.files || {}).filter(OM.isCloudFile);
  if (!names.includes(OM.CLOUD_CORE)) { remoteHashes = {}; return { data: null, encrypted: false }; }
  const files = {};
  const hashes = {};
  let encrypted = false;
  for (const name of names) {
    const f = g.files[name];
    let content = f.content;
    if (f.truncated || content == null) content = await (await fetch(f.raw_url, { cache: 'no-store' })).text();
    let data = content ? JSON.parse(content) : null;
    if (OM.isEncrypted(data)) {
      encrypted = true;
      if (!syncCfg.passphrase) { const e = new Error('needpass'); e.code = 'needpass'; throw e; }
      const env = data;
      try { data = await OM.decryptJson(env, syncCfg.passphrase); }
      catch (err) { const e = new Error('badpass'); e.code = 'badpass'; throw e; }
      if (syncCfg.encSalt !== env.salt) { syncCfg.encSalt = env.salt; saveSyncCfg(); }
    }
    files[name] = data;
    hashes[name] = cloudHash(data);
  }
  remoteHashes = hashes;
  return { data: OM.joinFromCloud(files), encrypted };
}

// Texto de um arquivo para o gist: criptografado se houver senha neste aparelho.
async function serializeForCloud(obj) {
  if (!syncCfg.passphrase) return JSON.stringify(obj);
  const env = await OM.encryptJson(obj, syncCfg.passphrase, syncCfg.encSalt);
  if (syncCfg.encSalt !== env.salt) { syncCfg.encSalt = env.salt; saveSyncCfg(); }
  return JSON.stringify(env);
}

// Envia só os arquivos que mudaram (force: todos, por exemplo ao ligar a criptografia).
async function writeRemoteState(obj, force = false) {
  const files = OM.splitForCloud(obj);
  const payload = {};
  for (const [name, data] of Object.entries(files)) {
    if (force || remoteHashes[name] !== cloudHash(data)) payload[name] = { content: await serializeForCloud(data) };
  }
  // arquivos que não existem mais (por exemplo, os antigos por ano, depois de redistribuídos por mês) saem do gist
  Object.keys(remoteHashes).forEach(name => { if (OM.isCloudFile(name) && !(name in files)) payload[name] = null; });
  if (!Object.keys(payload).length) return;
  await githubApi('/gists/' + syncCfg.gistId, { method: 'PATCH', body: JSON.stringify({ files: payload }) });
  Object.keys(payload).forEach(name => { if (payload[name] === null) delete remoteHashes[name]; else remoteHashes[name] = cloudHash(files[name]); });
}

async function findSyncGist() {
  for (let page = 1; page <= 10; page++) {
    const list = await githubApi(`/gists?per_page=100&page=${page}`);
    const found = list.find(g => g.files && g.files[SYNC_FILE]);
    if (found) return found;
    if (list.length < 100) break;
  }
  return null;
}

async function createSyncGist(obj) {
  const files = OM.splitForCloud(obj);
  const payload = {};
  for (const [name, data] of Object.entries(files)) payload[name] = { content: await serializeForCloud(data) };
  const g = await githubApi('/gists', {
    method: 'POST',
    body: JSON.stringify({ description: 'Objeto Memória: backup automático (não apague)', public: false, files: payload })
  });
  remoteHashes = {};
  Object.entries(files).forEach(([name, data]) => { remoteHashes[name] = cloudHash(data); });
  return g.id;
}

async function runSync(opts = {}) {
  if (!isSyncOn() || !storageReady) return;
  if (persistTimer) persistNow(); // carimba e grava edições pendentes antes de comparar com a nuvem
  if (!navigator.onLine) { setSyncStatus('Sem internet: sincroniza quando a conexão voltar'); return; }
  if (syncBusy) { syncPending = true; return; }
  syncBusy = true;
  setSyncStatus('Sincronizando...');
  const revAtStart = localRevision;
  try {
    let remoteRes;
    try { remoteRes = await readRemoteState(); }
    catch (e) {
      // o gist foi trocado (por exemplo, ao ligar a criptografia em outro aparelho): procura o novo
      if (e.status !== 404) throw e;
      const found = await findSyncGist();
      if (!found || found.id === syncCfg.gistId) throw e;
      syncCfg.gistId = found.id; syncCfg.encSalt = null; saveSyncCfg();
      remoteHashes = {};
      remoteRes = await readRemoteState();
    }
    const remote = remoteRes.data;
    if (localRevision !== revAtStart) { syncPending = true; return; } // você editou no meio: recomeça
    const merged = remote
      ? OM.mergeStates(state, remote, getTodaySlashDate(), Boolean(opts.firstLink))
      : JSON.parse(JSON.stringify(state));
    const strip = x => { const c = { ...x }; delete c.meta; return OM.stableStringify(c); };
    if (strip(merged) !== strip(state)) {
      if (opts.firstLink) saveDailySnapshot('pre-sync');
      applySyncedState(merged);
    }
    const formatChanged = remoteRes.encrypted !== Boolean(syncCfg.passphrase);
    if (!remote || formatChanged || strip(merged) !== strip(remote)) await writeRemoteState(merged, formatChanged || !remote);
    syncCfg.lastSyncedAt = Date.now();
    saveSyncCfg();
    setSyncStatus('');
    publishAgenda().catch(() => {}); // a agenda é secundária: uma falha aqui não atrapalha o backup
  } catch (e) {
    if (e.code === 'needpass') setSyncStatus('A nuvem está criptografada: digite a senha no Estúdio');
    else if (e.code === 'badpass') setSyncStatus('Senha de criptografia incorreta: confira no Estúdio');
    else if (e.status === 401) setSyncStatus('Token expirado ou revogado: reconecte no Estúdio');
    else if (e.status === 404) setSyncStatus('Backup na nuvem não encontrado: reconecte no Estúdio');
    else { setSyncStatus('Falha ao sincronizar: nova tentativa em 1 minuto'); scheduleSync(60000); }
  } finally {
    syncBusy = false;
    if (syncPending) { syncPending = false; scheduleSync(500); }
    if (activeDrawerDomain === 'estudio' && !(document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) renderDrawerContent('estudio');
  }
}

async function connectSync() {
  const inp = document.getElementById('syncTokenInput');
  const passInp = document.getElementById('syncPassInput');
  const token = inp && inp.value.trim();
  const pass = passInp && passInp.value;
  if (!token) { showToast('Cole o token do GitHub primeiro'); return; }
  if (pass && pass.length < 8) { showToast('Use uma senha com pelo menos 8 caracteres.'); return; }
  if (pass && !(window.crypto && crypto.subtle)) { showToast('Criptografia indisponível: abra o app pelo endereço https.'); return; }
  syncCfg = { token, ...(pass ? { passphrase: pass } : {}) };
  setSyncStatus('Conectando...');
  try {
    const user = await githubApi('/user');
    const found = await findSyncGist();
    syncCfg.login = user.login;
    if (found) {
      // outro aparelho já criou o backup: a versão da nuvem vale, e os dias deste aparelho são somados
      syncCfg.gistId = found.id;
      saveSyncCfg();
      await runSync({ firstLink: true });
      showToast(syncStatus ? syncStatus : 'Conectado! Dados da nuvem combinados com este aparelho.');
    } else {
      syncCfg.gistId = await createSyncGist(state);
      syncCfg.lastSyncedAt = Date.now();
      saveSyncCfg();
      setSyncStatus('');
      showToast('Backup na nuvem criado! Conecte os outros aparelhos com o mesmo token' + (pass ? ' e a mesma senha.' : '.'));
    }
  } catch (e) {
    console.error('Erro ao conectar a sincronização:', e);
    syncCfg = {};
    saveSyncCfg();
    setSyncStatus('');
    showToast(e.status === 401 ? 'Token inválido. Confira se marcou a permissão "gist".' : 'Não foi possível conectar ao GitHub.');
  }
  renderRadialMap();
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}

// Aparelho conectado a uma nuvem já criptografada: guarda a senha e tenta abrir.
async function unlockSync() {
  const inp = document.getElementById('syncUnlockInput');
  if (!inp || !inp.value) return;
  syncCfg.passphrase = inp.value;
  saveSyncCfg();
  await runSync();
  if (syncStatus && /senha|criptografada/i.test(syncStatus)) { delete syncCfg.passphrase; saveSyncCfg(); }
  else showToast('Nuvem desbloqueada neste aparelho.');
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}

// Liga a criptografia: cria um gist novo já criptografado e apaga o antigo,
// porque o histórico de versões do antigo ainda guardaria os dados legíveis.
let encryptArmed = false;
async function enableEncryption() {
  const inp = document.getElementById('syncNewPassInput');
  const pass = inp && inp.value;
  if (!pass || pass.length < 8) { showToast('Use uma senha com pelo menos 8 caracteres.'); return; }
  if (!(window.crypto && crypto.subtle)) { showToast('Criptografia indisponível: abra o app pelo endereço https.'); return; }
  if (!encryptArmed) {
    encryptArmed = true;
    const b = document.getElementById('enableEncryptBtn');
    if (b) b.textContent = 'Confirmar: anotei a senha';
    setTimeout(() => { encryptArmed = false; }, 8000);
    return;
  }
  encryptArmed = false;
  setSyncStatus('Criptografando...');
  try {
    await runSync(); // garante que nada da nuvem fique para trás
    const oldId = syncCfg.gistId;
    syncCfg.passphrase = pass;
    syncCfg.encSalt = null;
    syncCfg.gistId = await createSyncGist(state);
    syncCfg.lastSyncedAt = Date.now();
    saveSyncCfg();
    try { await githubApi('/gists/' + oldId, { method: 'DELETE' }); } catch (e) {}
    setSyncStatus('');
    showToast('Criptografia ligada. Nos outros aparelhos, digite a mesma senha no Estúdio.');
  } catch (e) {
    setSyncStatus('Não foi possível ligar a criptografia agora');
  }
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}

// Aplica o estado combinado sem chamar saveState (evita disparar outra sincronização).
function applySyncedState(merged) {
  state = mergeWithDefaults(merged);
  lastPersisted = JSON.parse(JSON.stringify(state)); // já vem carimbado da mescla
  persistNow();
  applyThemeVariables();
  updateInboxBadge();
  renderRadialMap();
  // não redesenha painéis enquanto você digita neles
  const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (typing) return;
  if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
  const planner = document.getElementById('dedicatedPlannerModal');
  if (planner && !planner.classList.contains('hidden')) renderPlannerModalContent();
}

// ===================== AGENDA ASSINADA (Google Agenda) =====================
// Um segundo gist, sem criptografia (a agenda precisa conseguir ler), só com o arquivo .ics.
// O Google Agenda assina o endereço e busca as novidades sozinho, algumas vezes por dia.
// A escolha fica em state.agendaFeed, então qualquer aparelho com a sincronização ligada mantém a agenda em dia.
const AGENDA_FILE = 'objeto-memoria-agenda.ics';
let agendaLastHash = '';
function agendaFeedUrl() {
  const f = state.agendaFeed || {};
  return f.gistId && f.login ? `https://gist.githubusercontent.com/${f.login}/${f.gistId}/raw/${AGENDA_FILE}` : '';
}
function buildAgendaIcs(now = new Date()) {
  return OM.buildIcs(collectCalendarEvents(), now, { feed: true, name: 'Objeto Memória' });
}
async function publishAgenda(force = false) {
  const f = state.agendaFeed;
  if (!f || !f.on || !syncCfg.token) return;
  const h = OM.hashString(buildAgendaIcs(new Date(0))); // sem a hora de geração: só muda quando a agenda muda
  if (!force && h === agendaLastHash) return;
  const ics = buildAgendaIcs();
  const hadId = f.gistId;
  if (!f.gistId) {
    for (let page = 1; page <= 10 && !f.gistId; page++) {
      const list = await githubApi(`/gists?per_page=100&page=${page}`);
      const found = list.find(g => g.files && g.files[AGENDA_FILE]);
      if (found) { f.gistId = found.id; f.login = found.owner && found.owner.login; }
      if (list.length < 100) break;
    }
  }
  if (f.gistId) {
    try { await githubApi('/gists/' + f.gistId, { method: 'PATCH', body: JSON.stringify({ files: { [AGENDA_FILE]: { content: ics } } }) }); }
    catch (e) { if (e.status !== 404) throw e; f.gistId = ''; }
  }
  if (!f.gistId) {
    const g = await githubApi('/gists', { method: 'POST', body: JSON.stringify({
      description: 'Objeto Memória: agenda para o Google Agenda (pode apagar se desligar)', public: false,
      files: { [AGENDA_FILE]: { content: ics } } }) });
    f.gistId = g.id; f.login = g.owner && g.owner.login;
  }
  agendaLastHash = h;
  if (f.gistId !== hadId) saveState(false);
}
async function enableAgendaFeed() {
  if (!isSyncOn()) { showToast('Ligue a sincronização primeiro: a agenda usa o mesmo token.'); return; }
  state.agendaFeed = { ...(state.agendaFeed || {}), on: true };
  try {
    await publishAgenda(true);
    showToast('Agenda publicada. Agora é só assinar no Google Agenda.');
  } catch (e) {
    state.agendaFeed.on = false;
    showToast('Não foi possível publicar a agenda agora. Tente de novo.');
  }
  saveState(false);
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
}
function disableAgendaFeed() {
  state.agendaFeed = { ...(state.agendaFeed || {}), on: false };
  saveState(false);
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
  showToast('A agenda parou de ser atualizada. Para remover do Google Agenda, cancele a assinatura lá.');
}
function copyAgendaUrl() {
  const url = agendaFeedUrl();
  if (!url) return;
  const ok = () => showToast('Endereço copiado.');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, () => fallbackCopy(url, ok));
  else fallbackCopy(url, ok);
}

function scheduleSync(delayMs = 4000) {
  if (!isSyncOn()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { syncTimer = null; runSync(); }, delayMs);
}

function disconnectSync() {
  syncCfg = {};
  saveSyncCfg();
  setSyncStatus('');
  renderRadialMap();
  if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio');
  showToast('Sincronização desligada neste aparelho. O backup na nuvem continua guardado.');
}

function syncNow() {
  if (!isSyncOn()) return;
  clearTimeout(syncTimer);
  runSync().then(() => { if (activeDrawerDomain === 'estudio') renderDrawerContent('estudio'); });
}

// Busca novidades ao abrir, ao voltar para a aba e a cada 5 minutos; envia pendências ao sair.
document.addEventListener('visibilitychange', () => {
  if (!isSyncOn()) return;
  if (document.hidden) { if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; runSync(); } }
  else runSync();
});
window.addEventListener('online', () => { if (isSyncOn()) runSync(); });
setInterval(() => { if (isSyncOn() && !document.hidden) runSync(); }, 5 * 60000);

function saveState(notify = false) {
  if (!storageReady) return;
  try {
    state.meta = { ...(state.meta || {}), updatedAt: Date.now() };
    localRevision++;
    persistSoon();
    scheduleDailySnapshot();
    scheduleSync();
    // no visual calmo, salvar é silencioso: tudo é salvo sozinho, sempre
    if (notify && !(state.uiPrefs && state.uiPrefs.calm !== false)) showToast('Alterações salvas localmente');
  } catch (e) {
    console.error('Erro ao salvar estado:', e);
  }
}
