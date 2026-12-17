/* Objeto Memória • Pesquisa de si (camada de identidade)
   Resultado é o que se vê de fora; processo são as ações; identidade é o núcleo: crenças e autoimagem.
   Aqui ficam:
   - Quem estou me tornando: afirmações em primeira pessoa, revisáveis. Cada uma pode se ligar a hábitos
     (e à escrita do dia); o que você faz vira evidência, sem contagem de sequência.
   - Escrita do dia: uma pergunta por dia, escrita em tela cheia.
   - Releitura do mês: reler o que escreveu e anotar padrões (pesquisa de si).
   - Boa ancestral: uma carta por ano.
   As afirmações e perguntas são suas: o app só ajuda a observar. */

function getSelf() {
  state.self = state.self || {};
  const s = state.self;
  if (!Array.isArray(s.affirmations)) s.affirmations = [];
  if (!Array.isArray(s.questions) || !s.questions.length) s.questions = SELF_QUESTIONS_DEFAULT.slice();
  ['monthly', 'letters'].forEach(k => { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
  state.selfWritings = state.selfWritings || {};
  return s;
}
const activeAffirmations = () => getSelf().affirmations.filter(a => !a.archived && String(a.text || '').trim());
const selfUi = { offset: 0, openMonth: null };

function selfRerender() {
  if (activeDrawerDomain === 'si') {
    const body = document.getElementById('drawerBody');
    const top = body ? body.scrollTop : 0;
    renderDrawerContent('si');
    if (body) body.scrollTop = top;
  }
  if (typeof renderTodayView === 'function') renderTodayView();
}

// ===================== AFIRMAÇÕES =====================
function selfAddAffirmation() {
  const el = document.getElementById('newAffirmation');
  const text = el && el.value.trim();
  if (!text) { if (el) el.focus(); return; }
  getSelf().affirmations.push({ id: 'aff-' + Date.now(), text, habits: [], created: getTodaySlashDate() });
  openForms['afirmacao'] = false;
  saveState(false);
  selfRerender();
}
function selfUpdateAffirmation(id, val) {
  const a = getSelf().affirmations.find(x => x.id === id);
  if (a) { a.text = val; saveState(false); }
}
function selfToggleHabit(id, habitId) {
  const a = getSelf().affirmations.find(x => x.id === id);
  if (!a) return;
  a.habits = a.habits || [];
  a.habits = a.habits.includes(habitId) ? a.habits.filter(h => h !== habitId) : [...a.habits, habitId];
  saveState(false);
  selfRerender();
}
// Rever não é falhar: a afirmação vai para "o que já mudou", com a data e uma nota opcional
function selfArchiveAffirmation(id) {
  const a = getSelf().affirmations.find(x => x.id === id);
  if (!a) return;
  a.archived = getTodaySlashDate();
  saveState(false);
  selfRerender();
  showToast('Guardada em "o que já mudou". Rever também é pesquisa.');
}
function selfRestoreAffirmation(id) {
  const a = getSelf().affirmations.find(x => x.id === id);
  if (!a) return;
  delete a.archived;
  saveState(false);
  selfRerender();
}
function selfUpdateArchivedNote(id, val) {
  const a = getSelf().affirmations.find(x => x.id === id);
  if (a) { a.note = val; saveState(false); }
}
function selfNextAffirmation() { selfUi.offset++; renderTodayView(true); }

function habitLabel(id) {
  if (id === 'escrita') return 'Escrita do dia';
  const h = (state.habits || []).find(x => x.id === id);
  return h ? h.label : id;
}

// ===================== ESCRITA DO DIA =====================
function todayQuestion() {
  const today = getTodaySlashDate();
  const w = state.selfWritings && state.selfWritings[today];
  if (w && w.q) return w.q;
  return OM.pickForDay(getSelf().questions, today) || SELF_QUESTIONS_DEFAULT[0];
}
function selfWrite(date, val) {
  const self = getSelf();
  const w = state.selfWritings[date] || { q: date === getTodaySlashDate() ? todayQuestion() : '' };
  w.text = val;
  w.at = Date.now();
  state.selfWritings[date] = w;
  saveState(false);
  const wc = document.getElementById('selfWordCount');
  if (wc) wc.textContent = OM.wordCount(val) + ' palavra(s)';
}
function selfChangeQuestion() {
  const today = getTodaySlashDate();
  const qs = getSelf().questions;
  const cur = todayQuestion();
  const next = qs[(qs.indexOf(cur) + 1) % qs.length] || qs[0];
  const w = state.selfWritings[today] || { text: '' };
  w.q = next; w.at = Date.now();
  state.selfWritings[today] = w;
  saveState(false);
  openWritingFocus();
}
function openWritingFocus(date) {
  const today = getTodaySlashDate();
  const d = date || today;
  const w = (state.selfWritings && state.selfWritings[d]) || {};
  const q = d === today ? todayQuestion() : (w.q || '');
  const html = focusShellHtml(`
    <p class="editorial-mono text-[11px] text-muted mb-2">${escapeXml(d)}</p>
    <h2 class="editorial-serif text-2xl sm:text-3xl font-semibold text-ink leading-snug mb-5">${escapeXml(q)}</h2>
    <textarea id="selfWritingArea" oninput="selfWrite('${d}', this.value)" placeholder="Escreva sem corrigir. Ninguém mais lê isto."
      class="flex-1 min-h-[50vh] w-full bg-transparent editorial-serif text-[19px] leading-relaxed text-ink resize-none focus:outline-none">${escapeXml(w.text || '')}</textarea>
    <div class="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-sand/70 mt-4">
      <span id="selfWordCount" class="editorial-mono text-[10.5px] text-muted">${OM.wordCount(w.text)} palavra(s)</span>
      ${d === today ? `<button type="button" onclick="selfChangeQuestion()" class="editorial-mono text-[10.5px] text-muted underline">Outra pergunta</button>` : ''}
    </div>`, { label: 'Escrita do dia', closeLabel: 'Pronto' });
  const hadText = Boolean(String(w.text || '').trim());
  openFocus(html, () => {
    const now = (state.selfWritings || {})[d];
    if (!hadText && d === today && now && String(now.text || '').trim()) celebrate('Escrito.', 'O dia de hoje ficou guardado.');
    selfRerender();
  });
  setTimeout(() => { const t = document.getElementById('selfWritingArea'); if (t) { t.focus(); const n = t.value.length; try { t.setSelectionRange(n, n); } catch (e) {} } }, 40);
}

// ===================== RELEITURA DO MÊS =====================
const monthKeyOf = br => { const d = OM.parseBr(br); return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : ''; };
const monthName = key => { const [y, m] = key.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
function writingsOfMonth(key) {
  return Object.entries(state.selfWritings || {})
    .filter(([d, w]) => monthKeyOf(d) === key && String(w && w.text || '').trim())
    .sort((a, b) => OM.parseBr(a[0]) - OM.parseBr(b[0]));
}
function selfMonthlyField(key, field, val) {
  const m = getSelf().monthly;
  m[key] = m[key] || {};
  m[key][field] = val;
  saveState(false);
}
function openMonthReading(key) {
  const list = writingsOfMonth(key);
  const html = focusShellHtml(`
    <h2 class="editorial-serif text-3xl font-semibold text-ink capitalize mb-1">${escapeXml(monthName(key))}</h2>
    <p class="text-xs text-muted mb-6">${list.length} escrita(s). Leia como quem pesquisa: o que se repete? Que crença aparece por trás?</p>
    <div class="space-y-8">
      ${list.map(([d, w]) => `
        <article class="space-y-1.5">
          <p class="editorial-mono text-[10.5px] text-muted">${escapeXml(d)}${w.q ? ' • ' + escapeXml(w.q) : ''}</p>
          <p class="editorial-serif text-[18px] leading-relaxed text-ink whitespace-pre-wrap">${escapeXml(w.text)}</p>
        </article>`).join('') || '<p class="text-sm text-muted">Nada escrito neste mês.</p>'}
    </div>`, { label: 'Releitura', closeLabel: 'Fechar' });
  openFocus(html);
}

// ===================== BOA ANCESTRAL =====================
function selfLetter(year, val) { getSelf().letters[year] = val; saveState(false); }

// ===================== PERGUNTAS =====================
function selfUpdateQuestion(i, val) { const q = getSelf().questions; if (i < q.length) { q[i] = val; saveState(false); } }
function selfAddQuestion() { getSelf().questions.push('Nova pergunta'); saveState(false); selfRerender(); }
function selfRemoveQuestion(i) { const q = getSelf().questions; if (q.length > 1) { q.splice(i, 1); saveState(false); selfRerender(); } }

// ===================== HOJE =====================
function renderTodaySelfHtml(card, label) {
  const today = getTodaySlashDate();
  const affs = activeAffirmations();
  const aff = OM.pickForDay(affs, today, selfUi.offset);
  const ev = aff ? OM.selfEvidence(aff, state.habitLog, state.selfWritings, today) : null;
  const w = (state.selfWritings || {})[today];
  const written = w && String(w.text || '').trim();
  return `
    <div class="${card}">
      ${label('Quem estou me tornando', 'text-muted')}
      ${aff ? `
        <p class="editorial-serif text-xl sm:text-2xl leading-snug text-ink">${escapeXml(aff.text)}</p>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-[11.5px] text-muted">${ev.total
            ? `Esta semana: ${Object.entries(ev.by).map(([h, n]) => `${escapeXml(habitLabel(h))} ${n}×`).join(', ')}`
            : (aff.habits || []).length ? 'Ainda sem evidências esta semana. Uma já basta.' : 'Ligue hábitos a esta frase em Pesquisa de si.'}</p>
          ${affs.length > 1 ? `<button type="button" onclick="selfNextAffirmation()" class="editorial-mono text-[10.5px] text-muted underline">outra</button>` : ''}
        </div>` : `
        <p class="text-sm text-muted">Escreva, em primeira pessoa, quem você está se tornando.</p>
        <button type="button" onclick="openForms['afirmacao'] = true; openDrawer('si', false)" class="self-start px-3.5 py-1.5 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink">Escrever a primeira</button>`}
      <div class="pt-3 mt-1 border-t border-sand/70 space-y-1.5">
        <span class="editorial-mono text-[10px] uppercase tracking-wider text-muted">Escrita do dia</span>
        <p class="editorial-serif text-[17px] leading-snug text-ink">${escapeXml(todayQuestion())}</p>
        ${written ? `<p class="text-xs text-muted om-clamp" style="-webkit-line-clamp:2">${escapeXml(w.text)}</p>` : ''}
        <button type="button" onclick="openWritingFocus()" class="tactile-btn px-3.5 py-1.5 rounded-full ${written ? 'bg-cream border border-sand text-ink' : 'bg-ink text-cream'} editorial-mono text-[10.5px] font-semibold">${written ? 'Continuar' : 'Escrever'}</button>
      </div>
    </div>`;
}

// ===================== PAINEL "PESQUISA DE SI" =====================
function renderSelfView() {
  const self = getSelf();
  const today = getTodaySlashDate();
  const affs = self.affirmations.filter(a => !a.archived);
  const archived = self.affirmations.filter(a => a.archived);
  const habitOptions = [...(state.habits || []).map(h => ({ id: h.id, label: h.label })), { id: 'escrita', label: 'Escrita do dia' }];
  const writings = Object.entries(state.selfWritings || {}).filter(([, w]) => String(w && w.text || '').trim())
    .sort((a, b) => OM.parseBr(b[0]) - OM.parseBr(a[0]));
  const shownW = pageSlice('escritas', writings, 8);
  const curMonth = monthKeyOf(today);
  const months = [...new Set([curMonth, ...writings.map(([d]) => monthKeyOf(d))])].sort().reverse();
  const mKey = selfUi.openMonth || curMonth;
  const mData = self.monthly[mKey] || {};
  const mList = writingsOfMonth(mKey);
  const year = String(new Date().getFullYear());
  const pastLetters = Object.entries(self.letters).filter(([y, t]) => y !== year && String(t || '').trim()).sort().reverse();

  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div>
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-muted block">Identidade</span>
        <h3 class="editorial-serif text-2xl font-semibold text-ink">Quem estou me tornando</h3>
        <p class="text-xs text-muted mt-0.5">Frases em primeira pessoa, suas e revisáveis. Ligue cada uma ao que você faz: as ações viram evidência.</p>
      </div>
      ${affs.map(a => `
        <div class="p-3.5 rounded-2xl bg-cream/55 border border-sand space-y-2">
          ${editHtml(a.text, 'selfUpdateAffirmation', [a.id], { ph: 'Sou alguém que...', cls: 'editorial-serif text-lg leading-snug text-ink px-1' })}
          <div class="flex flex-wrap items-center gap-1">
            <span class="text-[10.5px] text-muted mr-1">Evidências:</span>
            ${habitOptions.map(h => {
              const on = (a.habits || []).includes(h.id);
              return `<button type="button" onclick="selfToggleHabit('${a.id}', '${h.id}')" aria-pressed="${on}" class="px-2.5 py-0.5 rounded-full border text-[10.5px] ${on ? 'bg-ink text-cream border-ink' : 'bg-paper border-sand text-muted'}">${escapeXml(h.label)}</button>`;
            }).join('')}
          </div>
          <div class="flex justify-end"><button type="button" onclick="selfArchiveAffirmation('${a.id}')" class="editorial-mono text-[10px] text-muted underline">Rever esta frase</button></div>
        </div>`).join('')}
      ${openForms['afirmacao'] ? `
        <div class="p-3.5 rounded-2xl bg-cream border border-sand space-y-2" data-form="afirmacao">
          <input type="text" id="newAffirmation" placeholder="Sou alguém que..." onkeydown="if(event.key==='Enter') selfAddAffirmation()" class="w-full px-3 py-2 rounded-xl bg-paper border border-sand editorial-serif text-lg" />
          <p class="text-[10.5px] text-muted">Exemplos: "Sou alguém que estuda um pouco todo dia." "Sou alguém que cuida do próprio tempo." "Sou uma boa ancestral."</p>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="toggleForm('afirmacao')" class="px-3.5 py-1.5 rounded-full bg-paper border border-sand editorial-mono text-[10.5px] text-muted">Cancelar</button>
            <button type="button" onclick="selfAddAffirmation()" class="px-3.5 py-1.5 rounded-full bg-ink text-cream editorial-mono text-[10.5px] font-semibold">Guardar</button>
          </div>
        </div>` : formToggleHtml('afirmacao', 'Nova frase')}
      ${archived.length ? `
        <details class="pt-1">
          <summary class="cursor-pointer editorial-mono text-[10.5px] text-muted">O que já mudou (${archived.length})</summary>
          <div class="mt-2 space-y-2">
            ${archived.map(a => `
              <div class="p-3 rounded-xl bg-paper border border-sand space-y-1">
                <p class="editorial-serif text-base text-ink/80">${escapeXml(a.text)}</p>
                <p class="editorial-mono text-[10px] text-muted">de ${escapeXml(a.created || '?')} a ${escapeXml(a.archived)}</p>
                ${editHtml(a.note, 'selfUpdateArchivedNote', [a.id], { multi: true, ph: 'o que mudou na crença', cls: 'text-xs text-muted px-1' })}
                <button type="button" onclick="selfRestoreAffirmation('${a.id}')" class="editorial-mono text-[10px] text-muted underline">trazer de volta</button>
              </div>`).join('')}
          </div>
        </details>` : ''}
    </div>

    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-muted block">Escrita do dia</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">${escapeXml(todayQuestion())}</h3>
        </div>
        <button type="button" onclick="openWritingFocus()" class="tactile-btn px-4 py-2 rounded-full bg-ink text-cream editorial-mono text-[10.5px] font-semibold">${(state.selfWritings[today] || {}).text ? 'Continuar' : 'Escrever'}</button>
      </div>
      ${shownW.length ? `<div class="space-y-2">${shownW.map(([d, w]) => `
        <button type="button" onclick="openWritingFocus('${d}')" class="w-full text-left p-3 rounded-xl bg-cream/50 border border-sand hover:border-ink/25 space-y-1">
          <span class="block editorial-mono text-[10px] text-muted">${escapeXml(d)}${w.q ? ' • ' + escapeXml(w.q) : ''}</span>
          <span class="block text-xs text-ink/85 leading-relaxed om-clamp" style="-webkit-line-clamp:3">${escapeXml(w.text)}</span>
        </button>`).join('')}</div>` : `<p class="text-xs text-muted">O que você escrever aparece aqui, do mais recente para o mais antigo.</p>`}
      ${moreButtonHtml('escritas', writings.length, shownW.length, 8)}
    </div>

    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-muted block">Pesquisa de si</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink capitalize">${escapeXml(monthName(mKey))}</h3>
        </div>
        ${months.length > 1 ? `<select onchange="selfUi.openMonth = this.value; renderDrawerContent('si')" aria-label="Mês" class="px-2 py-1 rounded-full bg-cream border border-sand editorial-mono text-xs">${months.map(k => `<option value="${k}" ${k === mKey ? 'selected' : ''}>${escapeXml(monthName(k))}</option>`).join('')}</select>` : ''}
      </div>
      <p class="text-xs text-muted">Uma vez por mês, releia o que escreveu como material de pesquisa. Anote o que se repete e o que você revê nas suas frases.</p>
      <button type="button" onclick="openMonthReading('${mKey}')" ${mList.length ? '' : 'disabled'} class="tactile-btn px-4 py-2 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink disabled:opacity-40">Reler o mês (${mList.length} escrita${mList.length === 1 ? '' : 's'})</button>
      <div class="space-y-2">
        <div><span class="text-[11px] text-muted">Padrões que notei</span>${editHtml(mData.patterns, 'selfMonthlyField', [mKey, 'patterns'], { multi: true, ph: 'o que se repete, que crença aparece por trás', cls: 'text-sm text-ink leading-relaxed px-1' })}</div>
        <div><span class="text-[11px] text-muted">O que revejo nas minhas frases</span>${editHtml(mData.revisions, 'selfMonthlyField', [mKey, 'revisions'], { multi: true, ph: 'o que mudo, mantenho ou deixo ir', cls: 'text-sm text-ink leading-relaxed px-1' })}</div>
      </div>
    </div>

    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div>
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-muted block">Boa ancestral</span>
        <h3 class="editorial-serif text-2xl font-semibold text-ink">Carta de ${year}</h3>
        <p class="text-xs text-muted mt-0.5">Para você no futuro ou para quem vem depois: o que deste ano você quer que fique?</p>
      </div>
      ${editHtml(self.letters[year], 'selfLetter', [year], { multi: true, ph: 'escrever a carta', cls: 'editorial-serif text-[17px] leading-relaxed text-ink px-1' })}
      ${pastLetters.length ? `<details><summary class="cursor-pointer editorial-mono text-[10.5px] text-muted">Cartas anteriores (${pastLetters.length})</summary>
        <div class="mt-2 space-y-3">${pastLetters.map(([y, t]) => `<div><p class="editorial-mono text-[10px] text-muted">${escapeXml(y)}</p><p class="editorial-serif text-base text-ink whitespace-pre-wrap">${escapeXml(t)}</p></div>`).join('')}</div></details>` : ''}
    </div>

    <details class="drawer-card p-4 sm:p-5">
      <summary class="cursor-pointer editorial-mono text-[10.5px] uppercase tracking-wider text-muted">Perguntas da escrita (${self.questions.length})</summary>
      <div class="mt-3 space-y-1.5">
        <p class="text-[11px] text-muted">Uma por dia, em rodízio. Mude à vontade: as perguntas são suas.</p>
        ${self.questions.map((q, i) => `
          <div class="flex items-start gap-2">
            ${editHtml(q, 'selfUpdateQuestion', [i], { ph: 'pergunta', cls: 'flex-1 min-w-0 text-xs text-ink px-1 py-0.5' })}
            <button type="button" onclick="selfRemoveQuestion(${i})" aria-label="Apagar pergunta" class="text-muted text-xs px-1">✕</button>
          </div>`).join('')}
        <button type="button" onclick="selfAddQuestion()" class="editorial-mono text-[10.5px] text-muted underline">+ pergunta</button>
      </div>
    </details>
  `;
}
