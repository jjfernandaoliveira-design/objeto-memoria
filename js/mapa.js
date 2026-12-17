/* Objeto Memória • Mapa e utilidades de tela
   Avisos, ícones, tema, mapa radial e lista do celular. */

function showToast(msg) {
  const el = document.getElementById('toastBanner');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('opacity-0');
  el.classList.add('opacity-100');
  clearTimeout(el._hideTimeout);
  el._hideTimeout = setTimeout(() => {
    el.classList.remove('opacity-100');
    el.classList.add('opacity-0');
  }, 2200);
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBranchIconSvg(iconId, strokeColor) {
  const s = strokeColor || '#231F1D';
  switch (iconId) {
    case 'compass':
      return `<circle cx="0" cy="0" r="10.5" fill="none" stroke="${s}" stroke-width="1.5"/><polygon points="0,-6 3.6,0 0,6 -3.6,0" fill="none" stroke="${s}" stroke-width="1.45" stroke-linejoin="round"/><circle cx="0" cy="0" r="1.2" fill="${s}"/>`;
    case 'book':
      return `<path d="M-8.5,-6.2 L-1.2,-6.2 C0.8,-6.2 1.8,-5.2 1.8,-3.2 L1.8,7 C1.8,5.2 0.8,4.2 -1.2,4.2 L-8.5,4.2 Z" fill="none" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.5,-6.2 L1.2,-6.2 C-0.8,-6.2 -1.8,-5.2 -1.8,-3.2 L-1.8,7 C-1.8,5.2 -0.8,4.2 1.2,4.2 L8.5,4.2 Z" fill="none" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case 'globe':
      return `<circle cx="0" cy="0" r="10" fill="none" stroke="${s}" stroke-width="1.5"/><ellipse cx="0" cy="0" rx="4.4" ry="10" fill="none" stroke="${s}" stroke-width="1.35"/><line x1="-10" y1="0" x2="10" y2="0" stroke="${s}" stroke-width="1.35"/>`;
    case 'archive':
      return `<rect x="-9.5" y="-7.5" width="19" height="4.5" rx="1.4" fill="none" stroke="${s}" stroke-width="1.5"/><path d="M-7.8,-3 L-7.8,7.8 L7.8,7.8 L7.8,-3" fill="none" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><line x1="-3.2" y1="2.2" x2="3.2" y2="2.2" stroke="${s}" stroke-width="1.5" stroke-linecap="round"/>`;
    case 'spark':
      return `<path d="M0,-10.5 L2.4,-2.4 L10.5,0 L2.4,2.4 L0,10.5 L-2.4,2.4 L-10.5,0 L-2.4,-2.4 Z" fill="none" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case 'moon':
      return `<path d="M4.5,-9.5 A10,10 0 1,0 9.5,4.5 A7.5,7.5 0 0,1 4.5,-9.5 Z" fill="none" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-1.5,-3.2 L-0.6,-1 L1.6,-0.1 L-0.6,0.8 L-1.5,3 L-2.4,0.8 L-4.6,-0.1 L-2.4,-1 Z" fill="${s}"/>`;
    case 'feather':
      return `<path d="M7.5,-8.5 C2,-9.5 -5,-4.5 -8.5,6.5 L-3,6.5 C2,4.5 7.5,-1 7.5,-8.5 Z" fill="none" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><line x1="-9.5" y1="9.5" x2="2" y2="-2" stroke="${s}" stroke-width="1.45" stroke-linecap="round"/>`;
    default:
      return `<polygon points="0,-9.5 9.5,-3 0,3.5 -9.5,-3" fill="none" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/><polyline points="-9.5,2.5 0,8.5 9.5,2.5" fill="none" stroke="${s}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
}

function getAudioIconSvg() {
  return `<svg class="w-3.5 h-3.5 inline-block align-middle shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9.5h3l4-3.3v11.6L8 14.5H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z"/><path d="M15.2 9.2a4 4 0 0 1 0 5.6"/><path d="M17.8 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>`;
}

function applyThemeVariables() {
  const t = state.theme;
  const root = document.documentElement;
  const toRgb = (hex, fallback) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
  };
  [
    ['--bg-cream', t.cream, '250 247 240'],
    ['--bg-paper', t.paper, '255 255 255'],
    ['--border-sand', t.sand, '230 222 200'],
    ['--text-ink', t.ink, '35 31 29'],
    ['--text-muted', t.muted, '110 101 95'],
    ['--accent-primary', t.primary, '184 93 67']
  ].forEach(([name, hex, fb]) => {
    root.style.setProperty(name, hex);
    root.style.setProperty(name + '-rgb', toRgb(hex, fb));
  });
  document.getElementById('headerEyebrow').textContent = state.identity.eyebrow;
  document.getElementById('headerMainTitle').textContent = state.identity.title;
  document.getElementById('headerSubtitle').textContent = state.identity.subtitle;
  const dateBadge = document.getElementById('headerDateBadge');
  if (dateBadge) dateBadge.textContent = getEditorialShortDate();
  document.title = `${state.identity.title} — ${state.identity.subtitle}`;
  applyTextStyles();
}

function applyTextStyles() {
  const ts = { fontPreset: 'editorial_serif_sans', headingWeight: '600', bodySizePx: 14, letterSpacing: 'normal', italicSubtitle: true, ...(state.textStyles || {}) };
  state.textStyles = ts;
  let bodyFont = "'Plus Jakarta Sans', system-ui, sans-serif";
  let headingFont = "'Cormorant Garamond', Georgia, serif";
  if (ts.fontPreset === 'mono_editorial') { bodyFont = "'IBM Plex Mono', monospace"; headingFont = "'IBM Plex Mono', monospace"; }
  else if (ts.fontPreset === 'clean_sans') { bodyFont = "'Plus Jakarta Sans', system-ui, sans-serif"; headingFont = "'Plus Jakarta Sans', system-ui, sans-serif"; }
  else if (ts.fontPreset === 'literary_serif') { bodyFont = "'Cormorant Garamond', Georgia, serif"; headingFont = "'Cormorant Garamond', Georgia, serif"; }
  document.body.style.fontFamily = bodyFont;
  document.body.style.fontSize = `${ts.bodySizePx || 14}px`;
  document.body.style.letterSpacing = ts.letterSpacing === 'wide' ? '0.025em' : ts.letterSpacing === 'tight' ? '-0.015em' : '0em';
  document.querySelectorAll('.editorial-serif').forEach(el => { el.style.fontFamily = headingFont; el.style.fontWeight = ts.headingWeight || '600'; });
  const titleEl = document.getElementById('headerMainTitle');
  const subEl = document.getElementById('headerSubtitle');
  if (titleEl) { titleEl.style.fontFamily = headingFont; titleEl.style.fontWeight = ts.headingWeight || '600'; }
  if (subEl) { subEl.style.fontFamily = headingFont; subEl.style.fontStyle = ts.italicSubtitle !== false ? 'italic' : 'normal'; }
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function getCalibratedCapsuleMetrics(branch, layout) {
  const scale = layout.fontScale || 1.0;
  const titleSize = Math.round(20 * scale);
  const subSize = Math.round(10 * scale);
  const contentNeededW = Math.max((branch.label || '').length * titleSize * 0.56, (branch.subtitle || '').length * subSize * 0.64) + 46;
  const baseW = branch.customWidth || layout.capsuleWidth || 360;
  const scaledBaseW = Math.round(baseW * Math.max(1, 0.88 + (scale - 1) * 0.95));
  const capW = branch.customWidth
    ? Math.max(200, Math.min(620, Math.round(branch.customWidth)))
    : Math.max(240, Math.min(540, Math.max(scaledBaseW, Math.round(contentNeededW))));
  const defaultCapH = Math.max(54, Math.round(22 + titleSize * 1.15 + subSize * 1.35));
  const capH = branch.customHeight
    ? Math.max(46, Math.min(200, Math.round(branch.customHeight)))
    : defaultCapH;
  return {
    capW,
    capH,
    titleSize,
    subSize,
    titleOffsetY: Math.round(capH * 0.44),
    subOffsetY: Math.round(capH * 0.77)
  };
}

function getMapTypographyConfig() {
  const ts = state.textStyles || {};
  let titleFont = "'Cormorant Garamond', Georgia, serif";
  let subFont = "'IBM Plex Mono', monospace";
  if (ts.fontPreset === 'mono_editorial') {
    titleFont = "'IBM Plex Mono', monospace";
    subFont = "'IBM Plex Mono', monospace";
  } else if (ts.fontPreset === 'clean_sans') {
    titleFont = "'Plus Jakarta Sans', system-ui, sans-serif";
    subFont = "'Plus Jakarta Sans', system-ui, sans-serif";
  } else if (ts.fontPreset === 'literary_serif') {
    titleFont = "'Cormorant Garamond', Georgia, serif";
    subFont = "'Cormorant Garamond', Georgia, serif";
  }
  return {
    titleFont,
    subFont,
    titleWeight: ts.headingWeight || '600',
    subStyle: ts.italicSubtitle !== false ? 'italic' : 'normal'
  };
}

/* ===== MAPA RESPONSIVO ===== */
const MAP_DEFAULT_VIEWBOX = '0 0 1120 620';
const compactMapMQ = window.matchMedia('(max-width: 1023px)');

function applyResponsiveMap(svg, visibleBranches, moodObj, pct) {
  const list = document.getElementById('mobileMapList');
  if (compactMapMQ.matches) {
    if (list) renderMobileMapList(list, visibleBranches, moodObj, pct);
    return;
  }
  // Tablet / notebook pequeno: enquadra o viewBox no conteúdo real para ampliar textos
  try {
    if (window.innerWidth < 1280 && !isDirectEditMode) {
      const bb = svg.getBBox();
      if (bb && bb.width > 50 && bb.height > 50) {
        const pad = 16;
        svg.setAttribute('viewBox', `${Math.floor(bb.x - pad)} ${Math.floor(bb.y - pad)} ${Math.ceil(bb.width + pad * 2)} ${Math.ceil(bb.height + pad * 2)}`);
        return;
      }
    }
  } catch (e) { /* getBBox indisponível: mantém padrão */ }
  svg.setAttribute('viewBox', MAP_DEFAULT_VIEWBOX);
}

function renderMobileMapList(list, visibleBranches, moodObj, pct) {
  const t = state.theme;
  const typo = getMapTypographyConfig();
  const filled = Boolean(state.mapLayout.filledNodeCircles);
  const sorted = visibleBranches.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x));
  const arc = Math.min(359.5, Math.max(8, (pct / 100) * 360));
  const centerSvg = `
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="48" r="44" fill="none" stroke="${t.sand}" stroke-width="3" />
      <path d="${describeArc(48, 48, 44, 0, arc)}" fill="none" stroke="${moodObj.color}" stroke-width="3" stroke-linecap="round" />
      <circle cx="48" cy="48" r="38" fill="${t.paper}" stroke="${t.primary}" stroke-width="1.8" />
      <text x="48" y="45" text-anchor="middle" fill="${t.ink}" font-family="${typo.titleFont}" font-size="12" font-weight="${typo.titleWeight}" letter-spacing="0.3">${escapeXml(state.identity.centerLabel || 'JORNADA')}</text>
      <text x="48" y="57" text-anchor="middle" fill="${t.muted}" font-family="${typo.subFont}" font-style="${typo.subStyle}" font-size="6.5" letter-spacing="0.8">${escapeXml((state.identity.centerSub || 'núcleo vivo').toUpperCase())}</text>
      <text x="48" y="68" text-anchor="middle" fill="${moodObj.color}" font-family="${typo.subFont}" font-size="6.5" font-weight="600">${state.dailyLog.completedMinutes || 0}/${state.dailyLog.targetMinutes || 30}m</text>
    </svg>`;
  const rows = sorted.map(b => `
    <button type="button" class="mt-row" onclick="openDrawer('${b.id}', false)">
      <span class="mt-circle" style="color:${b.color}">
        <span style="background:${filled ? b.color : t.paper}">
          <svg viewBox="-12 -12 24 24">${getBranchIconSvg(b.icon, filled ? t.paper : b.color)}</svg>
        </span>
      </span>
      <span class="mt-cap">
        <span style="min-width:0">
          <div class="mt-title" style="font-family:${typo.titleFont};font-weight:${typo.titleWeight}">${escapeXml(b.label)}</div>
          <div class="mt-sub" style="font-family:${typo.subFont};font-style:${typo.subStyle}">${escapeXml(b.subtitle || '')}</div>
        </span>
      </span>
    </button>`).join('');
  list.innerHTML = `<div class="mt-wrap"><span class="mt-spine"></span><button type="button" class="mt-center" onclick="openDrawer('jornada', false)" aria-label="Jornada">${centerSvg}</button>${rows}</div>`;
}

// Re-renderiza ao girar o aparelho / redimensionar a janela
(function () {
  let lastCompact = compactMapMQ.matches, lastBand = window.innerWidth < 1280, timer = null;
  function onChange() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const c = compactMapMQ.matches, band = window.innerWidth < 1280;
      if (c !== lastCompact || band !== lastBand) {
        lastCompact = c; lastBand = band;
        if (typeof renderRadialMap === 'function') renderRadialMap();
      }
    }, 120);
  }
  window.addEventListener('resize', onChange);
  window.addEventListener('orientationchange', onChange);
})();

function renderRadialMap() {
  renderTodayView();
  const svg = document.getElementById('radialMapSvg');
  if (!svg) return;
  const layout = state.mapLayout;
  const typo = getMapTypographyConfig();
  const { centerX: cx, centerY: cy, centerRadius: cr, nodeRadius: defaultNr } = layout;
  const filledCircles = Boolean(layout.filledNodeCircles);
  const visibleBranches = state.branches.filter(b => b.visible !== false);
  const parts = [];

  parts.push(`<circle cx="${cx}" cy="${cy}" r="${cr + 34}" fill="none" stroke="${state.theme.sand}" stroke-width="1" stroke-dasharray="4 6" opacity="0.8"/><circle cx="${cx}" cy="${cy}" r="${cr + 14}" fill="none" stroke="${state.theme.sand}" stroke-width="1" opacity="0.55"/>`);

  visibleBranches.forEach((b) => {
    const nr = b.customRadius || defaultNr;
    const dx = b.x - cx, dy = b.y - cy, dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    const startX = cx + ux * (cr + 8), startY = cy + uy * (cr + 8);
    const endX = b.x - ux * (nr + 6), endY = b.y - uy * (nr + 6);
    const pinTipX = b.x - ux * (nr + 15), pinTipY = b.y - uy * (nr + 15);
    parts.push(`
      <line x1="${startX}" y1="${startY}" x2="${endX}" y2="${endY}" stroke="${b.color}" stroke-width="1.6" stroke-opacity="0.72" />
      <circle cx="${pinTipX}" cy="${pinTipY}" r="3.2" fill="${b.color}" />
    `);
  });

  const moodObj = MOOD_PRESETS[state.dailyLog.mood] || MOOD_PRESETS.equilibrada;
  const pct = Math.min(100, Math.round(((state.dailyLog.completedMinutes || 0) / Math.max(1, state.dailyLog.targetMinutes || 30)) * 100));
  const arcAngle = Math.min(359.5, Math.max(8, (pct / 100) * 360));
  const centerScale = cr / 84;

  parts.push(`
    <g class="map-node-group" onclick="handleNodeClick('jornada')">
      <circle cx="${cx}" cy="${cy}" r="${cr + 7}" fill="none" stroke="${state.theme.sand}" stroke-width="3.5" />
      <path d="${describeArc(cx, cy, cr + 7, 0, arcAngle)}" fill="none" stroke="${moodObj.color}" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="${cx}" cy="${cy}" r="${cr}" fill="${state.theme.paper}" stroke="${state.theme.primary}" stroke-width="2.2" class="node-circle" />
      <text x="${cx}" y="${cy - Math.round(8 * centerScale)}" text-anchor="middle" fill="${state.theme.ink}" font-family="${typo.titleFont}" font-size="${Math.round(22 * centerScale)}" font-weight="${typo.titleWeight}" letter-spacing="0.06em">${escapeXml(state.identity.centerLabel || 'JORNADA')}</text>
      <text x="${cx}" y="${cy + Math.round(12 * centerScale)}" text-anchor="middle" fill="${state.theme.muted}" font-family="${typo.subFont}" font-style="${typo.subStyle}" font-size="${Math.max(8, Math.round(9.5 * centerScale))}" letter-spacing="0.12em">${escapeXml((state.identity.centerSub || 'núcleo vivo').toUpperCase())}</text>
      <text x="${cx}" y="${cy + Math.round(28 * centerScale)}" text-anchor="middle" fill="${moodObj.color}" font-family="${typo.subFont}" font-size="${Math.max(8, Math.round(9.5 * centerScale))}" font-weight="600">${state.dailyLog.completedMinutes || 0}/${state.dailyLog.targetMinutes || 30}m</text>
      ${isDirectEditMode ? `
        <circle cx="${cx}" cy="${cy}" r="${cr + 12}" fill="none" stroke="${state.theme.primary}" stroke-width="1" stroke-dasharray="3 3" opacity="0.55" pointer-events="none" />
        <g class="node-radius-handle" onmousedown="startNodeRadiusResize(event, 'jornada', ${cr})" onclick="event.stopPropagation()">
          <circle cx="${cx + Math.round(cr * 0.72)}" cy="${cy + Math.round(cr * 0.72)}" r="7.5" fill="${state.theme.primary}" stroke="${state.theme.paper}" stroke-width="1.8" />
          <path d="M ${cx + Math.round(cr * 0.72) - 2.5} ${cy + Math.round(cr * 0.72) - 2.5} L ${cx + Math.round(cr * 0.72) + 2.5} ${cy + Math.round(cr * 0.72) + 2.5}" stroke="${state.theme.paper}" stroke-width="1.4" stroke-linecap="round" />
        </g>
      ` : ''}
    </g>
  `);

  visibleBranches.forEach((b) => {
    const nr = b.customRadius || defaultNr;
    const iconScale = nr / 34;
    const { capW, capH, titleSize, subSize, titleOffsetY, subOffsetY } = getCalibratedCapsuleMetrics(b, layout);
    const capX = b.x + nr + 14;
    const capY = b.y - capH / 2;
    const circleFill = filledCircles ? b.color : state.theme.paper;
    const iconStroke = filledCircles ? state.theme.paper : b.color;

    parts.push(`
      <g class="map-node-group"
         onmousedown="startBranchDrag(event, '${b.id}')"
         ontouchstart="startBranchDrag(event, '${b.id}')"
         onclick="handleNodeClick('${b.id}')">
        <circle cx="${b.x}" cy="${b.y}" r="${nr}" fill="${circleFill}" stroke="${b.color}" stroke-width="2" class="node-circle" />
        <g transform="translate(${b.x}, ${b.y}) scale(${iconScale.toFixed(2)})">
          ${getBranchIconSvg(b.icon, iconStroke)}
        </g>
        ${isDirectEditMode ? `
          <circle cx="${b.x}" cy="${b.y}" r="${nr + 5}" fill="none" stroke="${b.color}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6" pointer-events="none" />
          <g class="node-radius-handle" onmousedown="startNodeRadiusResize(event, '${b.id}', ${nr})" ontouchstart="startNodeRadiusResize(event, '${b.id}', ${nr})" onclick="event.stopPropagation()">
            <circle cx="${b.x - Math.round(nr * 0.72)}" cy="${b.y + Math.round(nr * 0.72)}" r="7.5" fill="${b.color}" stroke="${state.theme.paper}" stroke-width="1.6" />
          </g>
        ` : ''}
        ${layout.showCapsules !== false ? `
          <rect x="${capX}" y="${capY}" width="${capW}" height="${capH}" rx="16" fill="${state.theme.paper}" stroke="${isDirectEditMode ? b.color : state.theme.sand}" stroke-width="${isDirectEditMode ? '1.6' : '1.2'}" stroke-dasharray="${isDirectEditMode ? '4 2' : 'none'}" class="capsule-rect" />
          <circle cx="${capX + 14}" cy="${capY + capH / 2}" r="3.5" fill="${b.color}" />
          <text x="${capX + 26}" y="${capY + titleOffsetY}" fill="${state.theme.ink}" font-family="${typo.titleFont}" font-size="${titleSize}" font-weight="${typo.titleWeight}">${escapeXml(b.label)}</text>
          <text x="${capX + 26}" y="${capY + subOffsetY}" fill="${state.theme.muted}" font-family="${typo.subFont}" font-style="${typo.subStyle}" font-size="${subSize}">${escapeXml(b.subtitle)}</text>
          ${isDirectEditMode ? `
            <rect x="${capX + capW - 10}" y="${capY + 8}" width="8" height="${Math.max(18, capH - 16)}" rx="4" fill="${b.color}" opacity="0.75" class="capsule-resize-handle" onmousedown="startCapsuleResize(event, '${b.id}', ${capW})" ontouchstart="startCapsuleResize(event, '${b.id}', ${capW})" onclick="event.stopPropagation()" />
            <rect x="${capX + Math.round(capW / 2) - 20}" y="${capY + capH - 7}" width="40" height="6" rx="3" fill="${b.color}" opacity="0.75" class="capsule-resize-height-handle" onmousedown="startCapsuleHeightResize(event, '${b.id}', ${capH})" ontouchstart="startCapsuleHeightResize(event, '${b.id}', ${capH})" onclick="event.stopPropagation()" />
          ` : ''}
        ` : `
          <text x="${b.x + nr + 14}" y="${b.y + 5}" fill="${state.theme.ink}" font-family="${typo.titleFont}" font-size="${titleSize}" font-weight="${typo.titleWeight}">${escapeXml(b.label)}</text>
        `}
      </g>
    `);
  });

  svg.innerHTML = parts.join('');
  applyResponsiveMap(svg, visibleBranches, moodObj, pct);

  const statusEl = document.getElementById('bottomStatusSummary');
  if (statusEl) {
    const qWeek = getEffectiveQuinzenalWeek();
    const backupDays = getDaysSinceLastBackup();
    const backupAlert = backupDays >= 7
      ? ` • <button type="button" onclick="openDrawer('estudio', false)" class="underline text-terracotta font-semibold">Backup há ${backupDays}d</button>`
      : '';
    const syncProblem = isSyncOn() && syncStatus && !/^Sincronizando/.test(syncStatus)
      ? ` • <button type="button" onclick="openDrawer('estudio', false)" class="underline text-terracotta font-semibold">☁ ${escapeXml(syncStatus)}</button>`
      : isSyncOn() ? ' • ☁' : '';
    statusEl.innerHTML = `${escapeXml(state.dailyLog.date || getTodaySlashDate())} • ${escapeXml(moodObj.label)} (${state.dailyLog.completedMinutes || 0}/${state.dailyLog.targetMinutes || 30}m) • ${escapeXml(state.selectedTerm)} ${getTermYear()}${getTermSlots().some(sl => sl.quinzenal) ? ` (Quinzenal ${qWeek})` : ''}${backupAlert}${syncProblem}`;
  }
}

function getTermCalendar(term = state.selectedTerm) {
  return (state.academicCalendar && state.academicCalendar[term]) || ACADEMIC_CALENDAR_DEFAULT[term] || ACADEMIC_CALENDAR_DEFAULT.Q1;
}
function getTermYear(term = state.selectedTerm) {
  const d = OM.parseBr(getTermCalendar(term).start);
  return d ? d.getFullYear() : ACADEMIC_YEAR;
}
// Cada disciplina pertence a um ano letivo. Assim, quando o calendário passar para o ano seguinte,
// as disciplinas antigas não voltam a gerar aulas na agenda nem aparecem na lista do quadrimestre.
function courseYear(c) {
  if (c && c.year) return Number(c.year);
  const d = OM.parseBr(c && c.deadline);
  if (!d) return ACADEMIC_YEAR;
  return d.getMonth() <= 1 ? d.getFullYear() - 1 : d.getFullYear(); // prazo em jan/fev: termo do ano anterior
}
let gradViewYear = null; // null = ano do calendário atual
function coursesOf(term = state.selectedTerm, year) {
  const y = year || gradViewYear || getTermYear(term);
  return (state.quadCourses || []).filter(c => (c.term || 'Q1') === term && courseYear(c) === y);
}
function courseYearsList() {
  const ys = new Set((state.quadCourses || []).map(courseYear));
  ys.add(getTermYear());
  return [...ys].sort((a, b) => b - a);
}
function setGradViewYear(y) {
  gradViewYear = Number(y) === getTermYear() ? null : Number(y);
  const first = coursesOf(state.selectedTerm)[0];
  state.activeCourseId = first ? first.id : null;
  renderDrawerContent('graduacao');
}
// Todas as aulas do quadrimestre selecionado, lidas do campo "horário" de cada disciplina.
function getTermSlots(term = state.selectedTerm) {
  const out = [];
  coursesOf(term, getTermYear(term))
    .forEach(c => OM.parseSchedule(c.schedule).forEach(sl => out.push({ ...sl, course: c })));
  return out.sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
}
const shortCourseName = c => String((c.name || '').split('•').pop() || c.name || '').trim();
const WEEKDAY_NAMES = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

function updateTermCalendarField(term, field, value) {
  const v = cleanDateField(value, true);
  if (v === null) { renderDrawerContent('graduacao'); return; }
  state.academicCalendar = state.academicCalendar || {};
  state.academicCalendar[term] = { ...getTermCalendar(term), [field]: v };
  saveState(true);
  renderRadialMap();
  renderDrawerContent('graduacao');
}

function renderWeeklyClassGridHtml() {
  const slots = getTermSlots();
  const courses = coursesOf(state.selectedTerm, getTermYear());
  if (!slots.length) {
    return courses.length ? `<div class="drawer-card p-4 text-xs text-muted">Preencha o horário das disciplinas (ex.: <code>Seg 19:00–21:00 (semanal) • Qua 21:00–23:00 (quinzenal I)</code>) para montar a grade semanal e exportar as aulas para a agenda.</div>` : '';
  }
  const days = [...new Set(slots.map(sl => sl.day))].sort((a, b) => a - b);
  const times = [...new Set(slots.map(sl => sl.start + '–' + sl.end))].sort();
  const qWeek = getEffectiveQuinzenalWeek();
  const hasQ = slots.some(sl => sl.quinzenal);
  const credits = courses.reduce((a, c) => a + OM.tpiCredits(c.tpi), 0);
  const campus = (courses.find(c => c.campus) || {}).campus || '';
  const cell = (day, time) => slots.filter(sl => sl.day === day && sl.start + '–' + sl.end === time).map(sl => {
    const active = !sl.quinzenal || sl.quinzenal === qWeek;
    return `<div class="${active ? '' : 'opacity-40'}"><span class="font-semibold ${sl.quinzenal ? 'text-slateBlue' : 'text-ink'}">${escapeXml(shortCourseName(sl.course))}${sl.quinzenal && active ? ' ★' : ''}</span><br><span class="editorial-mono text-[10px] text-muted">${escapeXml(sl.course.code || '')}${sl.course.code ? ' • ' : ''}${sl.quinzenal ? 'Quinz. ' + sl.quinzenal : 'Semanal'}</span></div>`;
  }).join('');
  return `
    <details class="drawer-card p-4 sm:p-5">
      <summary class="cursor-pointer flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold block">Grade Semanal${credits ? ` • ${credits} Créditos` : ''}</span>
          <span class="editorial-serif text-xl font-semibold text-ink">${escapeXml(campus || 'Aulas da semana')} (${days.map(d => WEEKDAY_NAMES[d].slice(0, 3)).join(', ')})</span>
        </div>
        ${hasQ ? `
          <div class="flex items-center gap-1.5 bg-cream p-1 rounded-full border border-sand" onclick="event.preventDefault(); event.stopPropagation();">
            <span class="editorial-mono text-[9.5px] uppercase text-muted pl-2">Semana:</span>
            <button type="button" onclick="setQuinzenalWeek('I')" class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] font-semibold ${qWeek === 'I' ? 'bg-slateBlue text-cream' : 'text-ink/75'}">Quinz. I</button>
            <button type="button" onclick="setQuinzenalWeek('II')" class="px-2.5 py-0.5 rounded-full editorial-mono text-[10px] font-semibold ${qWeek === 'II' ? 'bg-slateBlue text-cream' : 'text-ink/75'}">Quinz. II</button>
          </div>` : ''}
      </summary>
      <!-- painel estreito: lista por dia -->
      <div class="cq-narrow-only mt-3 space-y-2.5">
        ${days.map(d => `
          <div>
            <span class="editorial-mono text-[10px] uppercase tracking-wider text-muted font-semibold">${WEEKDAY_NAMES[d]}</span>
            <div class="mt-1 space-y-1">
              ${slots.filter(sl => sl.day === d).map(sl => {
                const active = !sl.quinzenal || sl.quinzenal === qWeek;
                return `<div class="flex items-baseline gap-2.5 p-2 rounded-lg bg-cream/60 border border-sand text-xs ${active ? '' : 'opacity-45'}">
                  <span class="editorial-mono text-[10.5px] font-semibold text-ink whitespace-nowrap">${sl.start}–${sl.end}</span>
                  <span class="min-w-0"><span class="font-semibold ${sl.quinzenal ? 'text-slateBlue' : 'text-ink'}">${escapeXml(shortCourseName(sl.course))}${sl.quinzenal && active ? ' ★' : ''}</span>
                  <span class="block editorial-mono text-[10px] text-muted">${sl.quinzenal ? 'Quinzenal ' + sl.quinzenal + (active ? ' • nesta semana' : ' • semana que vem') : 'Semanal'}</span></span>
                </div>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      <!-- painel largo: tabela -->
      <div class="cq-wide-only mt-3">
        <table class="w-full table-fixed text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-sand editorial-mono text-[10px] uppercase text-muted">
              <th class="py-2 pr-2 w-[5.5rem]">Horário</th>
              ${days.map(d => `<th class="py-2 px-2">${WEEKDAY_NAMES[d]}</th>`).join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-sand/60">
            ${times.map(t => `
              <tr>
                <td class="py-2 pr-2 editorial-mono font-semibold text-ink whitespace-nowrap">${t}</td>
                ${days.map(d => `<td class="py-2 px-2 align-top">${cell(d, t)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </details>
  `;
}

function getEffectiveQuinzenalWeek() {
  if (state.quinzenalWeek === 'I' || state.quinzenalWeek === 'II') {
    return state.quinzenalWeek;
  }
  const start = OM.parseBr(getTermCalendar().start) || new Date(2027, 1, 1);
  const now = new Date();
  if (now < start) return 'I';
  const diffWeeks = Math.floor((now - start) / (7 * 86400000));
  return diffWeeks % 2 === 0 ? 'I' : 'II';
}

function setQuinzenalWeek(val) {
  state.quinzenalWeek = val === 'II' ? 'II' : 'I';
  saveState(false);
  renderRadialMap();
  if (activeDrawerDomain === 'graduacao') renderDrawerContent('graduacao');
  if (!document.getElementById('dedicatedPlannerModal').classList.contains('hidden')) renderPlannerModalContent();
}

function handleNodeClick(domainId) {
  if (isDirectEditMode) {
    if (clickTimer) {
      clearTimeout(clickTimer);
      clickTimer = null;
      openQuickNodeEditor(domainId);
      return;
    }
    clickTimer = setTimeout(() => {
      clickTimer = null;
      openDrawer(domainId, false);
    }, DOUBLE_CLICK_DELAY);
    return;
  }
  if (clickTimer) {
    clearTimeout(clickTimer);
    clickTimer = null;
    openDrawer(domainId, true);
  } else {
    clickTimer = setTimeout(() => {
      clickTimer = null;
      openDrawer(domainId, false);
    }, DOUBLE_CLICK_DELAY);
  }
}

function renderDomainCustomBlocksSection(domainId) {
  const blocks = (state.domainCustomBlocks && state.domainCustomBlocks[domainId]) || [];
  const isExpanded = Boolean(expandedCustomBlocksDomains[domainId]);
  const blockTypes = ['Nota Livre', 'Checklist Riscável', 'Leitura + Fichamento', 'Conceito'];

  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-muted font-semibold block">Espaço Extensível do Eixo</span>
          <h3 class="editorial-serif text-xl sm:text-2xl font-semibold text-ink">Blocos Livres & Anotações</h3>
        </div>
        <button
          type="button"
          onclick="toggleCustomBlocksMenu('${domainId}')"
          class="tactile-btn px-3.5 py-1.5 rounded-full bg-cream border border-sand hover:border-terracotta editorial-mono text-[11px] font-semibold text-ink"
        >${isExpanded ? '✕ Fechar opções' : '+ Novo Bloco'}</button>
      </div>

      ${isExpanded ? `
        <div class="flex flex-wrap gap-1.5 p-3 rounded-xl bg-cream/70 border border-sand">
          ${blockTypes.map(bt => `
            <button
              type="button"
              onclick="addDomainCustomBlock('${domainId}', '${bt}')"
              class="tactile-btn px-3 py-1.5 rounded-full bg-paper border border-sand hover:border-terracotta editorial-mono text-[10.5px] font-medium text-ink"
            >+ ${bt}</button>
          `).join('')}
        </div>
      ` : ''}

      ${blocks.length === 0 ? `
        <p class="text-xs text-muted">Nenhum bloco livre adicionado neste eixo ainda. Clique em <strong>+ Novo Bloco</strong> para criar notas ou checklists.</p>
      ` : `
        <div class="space-y-2.5">
          ${blocks.map(blk => `
            <div class="p-3.5 rounded-2xl bg-cream/60 border border-sand space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-1 min-w-0">
                  <span class="px-2 py-0.5 rounded-full bg-paper border border-sand editorial-mono text-[9.5px] font-semibold text-terracotta shrink-0">${escapeXml(blk.type)}</span>
                  <input
                    type="text"
                    value="${escapeXml(blk.title)}"
                    oninput="updateDomainCustomBlockField('${domainId}', '${blk.id}', 'title', this.value)"
                    class="text-xs font-semibold text-ink bg-transparent flex-1 min-w-0 focus:outline-none"
                  />
                </div>
                <button type="button" onclick="removeDomainCustomBlock('${domainId}', '${blk.id}')" class="text-muted hover:text-terracotta text-xs px-1">✕</button>
              </div>

              ${blk.type === 'Checklist Riscável' ? `
                <div class="space-y-1.5">
                  ${(blk.items || []).map(it => `
                    <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-paper border border-sand text-xs">
                      <button type="button" onclick="toggleDomainBlockCheckItem('${domainId}', '${blk.id}', '${it.id}')" class="flex items-center gap-2 text-left flex-1">
                        <span class="w-4 h-4 rounded border flex items-center justify-center text-[10px] ${it.done ? 'bg-olive border-olive text-cream' : 'bg-cream border-sand text-transparent'}">✓</span>
                        <span class="${it.done ? 'line-through text-muted' : 'text-ink'}">${escapeXml(it.text)}</span>
                      </button>
                      <button type="button" onclick="removeDomainBlockCheckItem('${domainId}', '${blk.id}', '${it.id}')" class="text-muted text-[10px] px-1">✕</button>
                    </div>
                  `).join('')}
                  <div class="flex gap-1.5 pt-1">
                    <input type="text" id="blk-chk-input-${blk.id}" placeholder="Novo item..." onkeydown="if(event.key==='Enter') addDomainBlockCheckItem('${domainId}', '${blk.id}')" class="flex-1 px-2.5 py-1 rounded-lg bg-paper border border-sand text-xs" />
                    <button type="button" onclick="addDomainBlockCheckItem('${domainId}', '${blk.id}')" class="px-2.5 py-1 rounded-lg bg-olive text-cream editorial-mono text-[10px] font-semibold">+</button>
                  </div>
                </div>
              ` : `
                <textarea
                  rows="3"
                  placeholder="Escreva aqui..."
                  oninput="updateDomainCustomBlockField('${domainId}', '${blk.id}', 'content', this.value)"
                  class="w-full p-2.5 rounded-xl bg-paper border border-sand text-xs text-ink/90 focus:outline-none"
                >${escapeXml(blk.content || '')}</textarea>
              `}
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderEstudioView() {
  const t = state.theme;
  const layout = state.mapLayout;
  const ts = state.textStyles || {};
  const styleKits = [
    { label: 'Caderno Artesanal', pk: 'terracotta_oliva', fp: 'editorial_serif_sans', hw: '600', it: true, desc: 'Papel quente, terracota e serifa clássica' },
    { label: 'Botânico Calmo', pk: 'linho_salvia', fp: 'literary_serif', hw: '500', it: true, desc: 'Linho suave, sálvia e leitura literária' },
    { label: 'Atelier Ocre', pk: 'argila_ocre', fp: 'clean_sans', hw: '600', it: false, desc: 'Argila dourada com tipografia limpa' },
    { label: 'Estúdio Noturno', pk: 'noite_areia', fp: 'mono_editorial', hw: '500', it: false, desc: 'Baixo brilho e precisão monoespaçada' }
  ];

  return `
    <!-- 1. Kits de Estilo & Paletas -->
    <div class="drawer-card p-4 sm:p-5 space-y-4">
      <div>
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold block">Atmosfera Visual & Tipografia</span>
        <h3 class="editorial-serif text-2xl font-semibold text-ink">Kits de Estilo & Paleta</h3>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${styleKits.map(k => `
          <button
            type="button"
            onclick="applyStudioStyleCombo('${k.pk}', '${k.fp}', '${k.hw}', ${k.it})"
            class="tactile-btn text-left p-3.5 rounded-2xl border transition-all ${t.paletteKey === k.pk ? 'bg-cream border-terracotta ring-1 ring-terracotta/40' : 'bg-paper border-sand hover:border-ink/40'}"
          >
            <div class="font-semibold text-xs text-ink">${escapeXml(k.label)}</div>
            <p class="text-[11px] text-muted mt-0.5">${escapeXml(k.desc)}</p>
          </button>
        `).join('')}
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-sand/60">
        ${Object.entries(EDITORIAL_PALETTES).map(([key, pal]) => `
          <button
            type="button"
            onclick="applyEditorialPalette('${key}'); renderDrawerContent('estudio');"
            class="p-2.5 rounded-xl border text-left text-xs flex items-center gap-2 ${t.paletteKey === key ? 'bg-cream border-ink font-semibold' : 'bg-paper border-sand'}"
          >
            <span class="w-4 h-4 rounded-full border border-black/15 shrink-0" style="background:${pal.primary}"></span>
            <span class="truncate">${escapeXml(pal.name.split('&')[0].trim())}</span>
          </button>
        `).join('')}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-sand/60 text-xs">
        <div class="space-y-1">
          <label class="editorial-mono text-[10px] uppercase text-muted block">Família Tipográfica</label>
          <select onchange="updateTextStyleField('fontPreset', this.value)" class="w-full px-3 py-2 rounded-xl bg-cream border border-sand text-xs text-ink">
            <option value="editorial_serif_sans" ${ts.fontPreset === 'editorial_serif_sans' ? 'selected' : ''}>Serifa Editorial + Sans</option>
            <option value="literary_serif" ${ts.fontPreset === 'literary_serif' ? 'selected' : ''}>Serifa Literária Completa</option>
            <option value="clean_sans" ${ts.fontPreset === 'clean_sans' ? 'selected' : ''}>Sans Contemporânea Limpa</option>
            <option value="mono_editorial" ${ts.fontPreset === 'mono_editorial' ? 'selected' : ''}>Monoespaçada de Caderno</option>
          </select>
        </div>
        <div class="space-y-1">
          <div class="flex justify-between">
            <label class="editorial-mono text-[10px] uppercase text-muted">Escala das Letras no Mapa</label>
            <span class="editorial-mono text-[10px] font-semibold text-ink">${Math.round((layout.fontScale || 1) * 100)}%</span>
          </div>
          <input type="range" min="0.85" max="1.25" step="0.05" value="${layout.fontScale || 1}" oninput="updateMapLayoutSlider('fontScale', Number(this.value))" />
        </div>
      </div>
    </div>

    <!-- 2. Geometria & Estilo dos Eixos -->
    <div class="drawer-card p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-slateBlue font-semibold block">Geometria do Mapa Radial</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">Eixos, Cápsulas & Alinhamento</h3>
        </div>
        <div class="flex gap-1.5">
          <button type="button" onclick="autoAlignNodes(true)" class="px-3 py-1.5 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink">Realinhar</button>
          <button type="button" onclick="toggleShowCapsules(); renderDrawerContent('estudio');" class="px-3 py-1.5 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink">${layout.showCapsules !== false ? 'Ocultar Caixas' : 'Mostrar Caixas'}</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-cream/65 border border-sand space-y-1">
          <div class="flex justify-between"><span class="text-muted">Abertura Vertical</span><span class="editorial-mono font-semibold">${layout.spreadHeight || 460}px</span></div>
          <input type="range" min="320" max="520" value="${layout.spreadHeight || 460}" oninput="updateMapLayoutSpread(Number(this.value))" />
        </div>
        <div class="p-3 rounded-xl bg-cream/65 border border-sand space-y-1">
          <div class="flex justify-between"><span class="text-muted">Largura Padrão das Caixas</span><span class="editorial-mono font-semibold">${layout.capsuleWidth || 360}px</span></div>
          <input type="range" min="240" max="480" value="${layout.capsuleWidth || 360}" oninput="updateMapLayoutSlider('capsuleWidth', Number(this.value))" />
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <span class="editorial-mono text-[10px] uppercase text-muted">Estilo dos Círculos dos Eixos:</span>
        <div class="flex gap-1.5">
          <button type="button" onclick="setNodeCircleStyle(false); renderDrawerContent('estudio');" class="px-3 py-1 rounded-full editorial-mono text-[10.5px] border ${!layout.filledNodeCircles ? 'bg-ink text-cream border-ink' : 'bg-cream border-sand text-ink'}">Contorno Papel</button>
          <button type="button" onclick="setNodeCircleStyle(true); renderDrawerContent('estudio');" class="px-3 py-1 rounded-full editorial-mono text-[10.5px] border ${layout.filledNodeCircles ? 'bg-ink text-cream border-ink' : 'bg-cream border-sand text-ink'}">Preenchido</button>
        </div>
      </div>
    </div>

    <!-- 3. Gerenciar Ramos do Mapa -->
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-ochre font-semibold block">Estrutura do Caderno</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">Ramos & Eixos Ativos</h3>
        </div>
        <button type="button" onclick="addCustomBranch()" class="tactile-btn shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-terracotta text-cream editorial-mono text-[11px] font-semibold">+ Novo Ramo</button>
      </div>
      <div class="space-y-2">
        ${(state.branches || []).map((b, idx) => `
          <div class="p-3 rounded-xl bg-cream/65 border border-sand flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-1 min-w-[160px]">
              <input type="color" value="${b.color}" oninput="updateBranchField('${b.id}', 'color', this.value)" class="w-7 h-7 rounded-lg border border-sand cursor-pointer shrink-0" />
              <input type="text" value="${escapeXml(b.label)}" oninput="updateBranchField('${b.id}', 'label', this.value)" class="text-xs font-semibold text-ink bg-transparent flex-1 min-w-0 focus:outline-none" />
            </div>
            <div class="flex items-center gap-1">
              <button type="button" onclick="moveBranchOrder(${idx}, -1); renderDrawerContent('estudio');" class="px-2 py-1 rounded bg-paper border border-sand text-xs">↑</button>
              <button type="button" onclick="moveBranchOrder(${idx}, 1); renderDrawerContent('estudio');" class="px-2 py-1 rounded bg-paper border border-sand text-xs">↓</button>
              <button type="button" onclick="toggleBranchVisibility('${b.id}'); renderDrawerContent('estudio');" class="px-2.5 py-1 rounded bg-paper border border-sand editorial-mono text-[10px]">${b.visible !== false ? 'Visível' : 'Oculto'}</button>
              ${b.custom ? `<button type="button" onclick="removeCustomBranch('${b.id}'); renderDrawerContent('estudio');" class="px-2 py-1 rounded bg-terracotta/15 text-terracotta text-xs">✕</button>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 4a. Sincronização automática entre aparelhos -->
    ${renderSyncCardHtml()}
    ${renderAgendaCardHtml()}
    ${renderTouchPrefsHtml()}

    <!-- 4. Cópias e exportação: raramente necessárias com a sincronização ligada -->
    <details class="drawer-card p-4 sm:p-5">
      <summary class="cursor-pointer flex flex-wrap items-center justify-between gap-2">
        <span class="editorial-mono text-[10.5px] uppercase tracking-wider text-olive font-semibold">Mais opções: backup em arquivo e exportação</span>
        <span class="editorial-mono text-[10px] text-muted">${getDaysSinceLastBackup() === 0 ? 'backup em dia' : `último backup há ${getDaysSinceLastBackup()}d`}</span>
      </summary>
      <div class="mt-3 space-y-3">
        <p class="text-xs text-muted">Com a sincronização ligada, nada aqui é necessário no dia a dia. Um arquivo JSON por mês serve como cópia extra, fora do GitHub.</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="exportBackupJson()" class="tactile-btn px-4 py-2 rounded-full bg-ink text-cream editorial-mono text-[11px] font-semibold">Exportar JSON</button>
          <button type="button" onclick="triggerJsonImport()" class="tactile-btn px-4 py-2 rounded-full bg-cream border border-sand editorial-mono text-[11px]">Importar JSON</button>
          <button type="button" onclick="exportMarkdownSummary()" class="tactile-btn px-4 py-2 rounded-full bg-cream border border-sand editorial-mono text-[11px]">Caderno para ler (.md)</button>
        </div>
        <details class="pt-3 border-t border-sand/70">
          <summary class="cursor-pointer editorial-mono text-[10px] uppercase tracking-wider text-terracotta">Zona de cuidado</summary>
          <div class="mt-2 space-y-2">
            <p class="text-[11px] text-muted">Restaurar o padrão apaga o caderno inteiro e volta ao modelo inicial. Com a sincronização ligada, os outros aparelhos recebem a mudança. Antes, exporte um JSON. Clique duas vezes para confirmar.</p>
            <button type="button" id="resetConfirmBtn" onclick="handleResetDefaultsClick()" class="tactile-btn px-4 py-2 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[11px]">Restaurar padrão</button>
          </div>
        </details>
      </div>
    </details>

    ${renderRestartCardHtml()}

    <!-- 5. Histórico Local Automático (Até 60 Dias) -->
    ${renderDailyHistoryCardHtml()}
  `;
}

function renderAgendaCardHtml() {
  const f = state.agendaFeed || {};
  const url = f.on ? agendaFeedUrl() : '';
  const sync = isSyncOn();
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="min-w-0">
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-ochre font-semibold block">Google Agenda</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">Agenda no Google</h3>
          <p class="text-xs text-muted mt-0.5">Aulas, prazos, entregas, avaliações e as sessões de inglês aparecem no seu Google Agenda e se atualizam sozinhos quando você muda algo aqui.</p>
        </div>
        <span class="shrink-0 px-2.5 py-1 rounded-full border editorial-mono text-[10px] ${f.on ? 'bg-olive/15 text-olive border-olive/30 font-semibold' : 'bg-cream border-sand text-muted'}">${f.on ? 'Ligada' : 'Desligada'}</span>
      </div>
      ${f.on && url ? `
        <div class="flex gap-1.5">
          <input type="text" readonly value="${escapeXml(url)}" onclick="this.select()" class="min-w-0 flex-1 px-3 py-2 rounded-xl bg-cream border border-sand editorial-mono text-[10.5px] text-ink" />
          <button type="button" onclick="copyAgendaUrl()" class="shrink-0 tactile-btn px-3 py-2 rounded-xl bg-ink text-cream editorial-mono text-[10.5px] font-semibold">Copiar</button>
        </div>
        <ol class="text-xs text-ink/85 space-y-1 list-decimal pl-4">
          <li>No computador, abra <a href="https://calendar.google.com/calendar/r/settings/addbyurl" target="_blank" rel="noopener" class="underline text-slateBlue">Google Agenda → Adicionar agenda → Do URL</a>.</li>
          <li>Cole o endereço acima e clique em <strong>Adicionar agenda</strong>. Ela aparece como "Objeto Memória" e também no celular.</li>
          <li>O Google busca as novidades sozinho, algumas vezes por dia (pode levar até um dia para uma mudança aparecer).</li>
        </ol>
        <p class="text-[10.5px] text-muted">O endereço é secreto, mas quem tiver o link vê os títulos e datas. Anotações e o resto do caderno não vão para a agenda.</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="publishAgenda(true).then(() => showToast('Agenda atualizada.')).catch(() => showToast('Falha ao atualizar a agenda.'))" class="tactile-btn px-4 py-2 rounded-full bg-cream border border-sand editorial-mono text-[11px]">↻ Atualizar agora</button>
          <button type="button" onclick="disableAgendaFeed()" class="tactile-btn px-4 py-2 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[11px]">Desligar</button>
        </div>
      ` : `
        <p class="text-xs text-ink/85">${sync ? 'Usa o mesmo token da sincronização e cria um gist separado, sem criptografia, só com a agenda.' : 'Ligue primeiro a sincronização acima: a agenda usa o mesmo token.'}</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="enableAgendaFeed()" ${sync ? '' : 'disabled'} class="tactile-btn px-4 py-2 rounded-full bg-ochre text-cream editorial-mono text-[11px] font-semibold disabled:opacity-40">Ligar agenda no Google</button>
          <button type="button" onclick="exportCalendarIcs()" class="tactile-btn px-4 py-2 rounded-full bg-cream border border-sand editorial-mono text-[11px]">Baixar .ics (sem atualizar)</button>
        </div>
      `}
    </div>
  `;
}

function renderSyncCardHtml() {
  const on = isSyncOn();
  const needsPass = /criptografada|Senha de criptografia/.test(syncStatus);
  const versionsUrl = on ? `https://gist.github.com/${encodeURIComponent(syncCfg.login || '')}/${encodeURIComponent(syncCfg.gistId)}/revisions` : '';
  const inputCls = 'flex-1 px-3 py-2 rounded-xl bg-cream border border-sand editorial-mono text-[11px] text-ink';
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-slateBlue font-semibold block">Backup Automático & Multi-Aparelho</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">Sincronização na Nuvem</h3>
          <p class="text-xs text-muted mt-0.5">Cada alteração vai sozinha para um gist privado na sua conta do GitHub, e os outros aparelhos recebem ao abrir o app. O gist guarda todas as versões anteriores.</p>
        </div>
        <div class="flex flex-col items-end gap-1">
          <span class="px-2.5 py-1 rounded-full border editorial-mono text-[10px] ${on ? 'bg-olive/15 text-olive border-olive/30 font-semibold' : 'bg-cream border-sand text-muted'}">${on ? '☁ Ligada' : 'Desligada'}</span>
          ${on ? `<span class="px-2.5 py-1 rounded-full border editorial-mono text-[10px] ${syncCfg.passphrase ? 'bg-plum/15 text-plum border-plum/30 font-semibold' : 'bg-cream border-sand text-muted'}">${syncCfg.passphrase ? '🔒 Criptografada' : 'Sem criptografia'}</span>` : ''}
        </div>
      </div>
      ${on ? `
        <div class="p-3 rounded-xl bg-cream/65 border border-sand text-xs space-y-1">
          <div><span class="text-muted">Conta:</span> <strong class="text-ink">@${escapeXml(syncCfg.login || '')}</strong></div>
          <div><span class="text-muted">Situação:</span> <span id="syncStatusText" class="text-ink">${escapeXml(syncStatus || syncSummaryText())}</span></div>
        </div>
        ${needsPass ? `
          <div class="p-3 rounded-xl bg-plum/10 border border-plum/30 space-y-2">
            <p class="text-xs text-ink">Os dados na nuvem estão criptografados. Digite a senha usada nos outros aparelhos.</p>
            <div class="flex flex-col sm:flex-row gap-2">
              <input type="password" id="syncUnlockInput" autocomplete="off" placeholder="Senha de criptografia" class="${inputCls}" />
              <button type="button" onclick="unlockSync()" class="tactile-btn px-4 py-2 rounded-xl bg-plum text-cream editorial-mono text-[11px] font-semibold shrink-0">Desbloquear</button>
            </div>
          </div>
        ` : ''}
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="syncNow()" class="tactile-btn px-4 py-2 rounded-full bg-slateBlue text-cream editorial-mono text-[11px] font-semibold">↻ Sincronizar agora</button>
          <a href="${versionsUrl}" target="_blank" rel="noopener" class="tactile-btn px-4 py-2 rounded-full bg-cream border border-sand editorial-mono text-[11px] text-ink">Ver versões salvas ↗</a>
          <button type="button" onclick="disconnectSync()" class="tactile-btn px-4 py-2 rounded-full bg-terracotta/15 text-terracotta editorial-mono text-[11px]">Desligar neste aparelho</button>
        </div>
        ${!syncCfg.passphrase && !needsPass ? `
          <details class="pt-2 border-t border-sand/70">
            <summary class="cursor-pointer editorial-mono text-[10px] uppercase tracking-wider text-plum font-semibold">🔒 Ligar criptografia</summary>
            <div class="mt-2 space-y-2">
              <p class="text-[11px] text-muted">Os dados saem deste aparelho já criptografados, e o GitHub só guarda texto ilegível. O backup antigo, que tem as versões sem criptografia, é apagado e substituído. <strong class="text-ink">Anote a senha:</strong> sem ela, a cópia na nuvem não pode ser aberta. Os dados neste aparelho continuam salvos.</p>
              <div class="flex flex-col sm:flex-row gap-2">
                <input type="password" id="syncNewPassInput" autocomplete="new-password" placeholder="Senha (mínimo 8 caracteres)" class="${inputCls}" />
                <button type="button" id="enableEncryptBtn" onclick="enableEncryption()" class="tactile-btn px-4 py-2 rounded-xl bg-plum text-cream editorial-mono text-[11px] font-semibold shrink-0">Ligar criptografia</button>
              </div>
            </div>
          </details>
        ` : ''}
      ` : `
        <ol class="text-xs text-ink/85 space-y-1 list-decimal pl-4">
          <li>Abra <a href="https://github.com/settings/tokens/new?scopes=gist&description=Objeto%20Mem%C3%B3ria" target="_blank" rel="noopener" class="underline text-slateBlue">github.com/settings/tokens/new</a>. A permissão <strong>gist</strong> já vem marcada.</li>
          <li>Em <em>Expiration</em>, escolha <strong>No expiration</strong> e clique em <strong>Generate token</strong>.</li>
          <li>Copie o código (começa com <code>ghp_</code>) e cole abaixo. Crie também uma senha de criptografia e anote: sem ela, a cópia na nuvem não pode ser aberta.</li>
          <li>Nos outros aparelhos, use o mesmo token e a mesma senha.</li>
        </ol>
        <div class="space-y-2">
          <input type="password" id="syncTokenInput" autocomplete="off" placeholder="Token: ghp_..." class="w-full ${inputCls}" />
          <div class="flex flex-col sm:flex-row gap-2">
            <input type="password" id="syncPassInput" autocomplete="new-password" placeholder="Senha de criptografia (recomendado)" class="${inputCls}" />
            <button type="button" onclick="connectSync()" class="tactile-btn px-4 py-2 rounded-xl bg-slateBlue text-cream editorial-mono text-[11px] font-semibold shrink-0">Conectar</button>
          </div>
        </div>
        <p id="syncStatusText" class="text-[11px] text-muted">${escapeXml(syncStatus)}</p>
      `}
    </div>
  `;
}

function renderDailyHistoryCardHtml() {
  const snaps = loadDailySnapshots().slice().reverse();
  return `
    <div class="drawer-card p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="editorial-mono text-[10px] uppercase tracking-widest text-slateBlue font-semibold block">Histórico local automático</span>
          <h3 class="editorial-serif text-2xl font-semibold text-ink">Cópias diárias (até 60 dias)</h3>
          <p class="text-xs text-muted mt-0.5">Snapshots automáticos salvos neste navegador para restaurar datas anteriores com segurança.</p>
        </div>
        <button type="button" onclick="saveDailySnapshot('manual'); renderDrawerContent('estudio'); showToast('Snapshot de hoje salvo!');" class="tactile-btn px-3 py-1.5 rounded-full bg-cream border border-sand editorial-mono text-[10.5px] text-ink">+ Salvar Hoje</button>
      </div>
      ${snaps.length === 0 ? `
        <p class="text-xs text-muted">Nenhuma cópia diária registrada ainda. Ela será criada automaticamente ao salvar alterações.</p>
      ` : `
        <div class="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          ${snaps.map(s => `
            <div class="p-2.5 rounded-xl bg-cream/65 border border-sand flex items-center justify-between gap-2 text-xs">
              <div>
                <span class="editorial-mono font-semibold text-ink">${escapeXml(s.dateKey)}</span>
                <span class="editorial-mono text-[10px] text-muted ml-2">${escapeXml(s.savedAt || '')}</span>
              </div>
              <button type="button" onclick="restoreDailySnapshot('${escapeXml(s.id)}')" class="px-3 py-1 rounded-full bg-terracotta text-cream editorial-mono text-[10px] font-semibold">Restaurar</button>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function getSectionLabel(key, fallback) {
  return (state.sectionLabels && state.sectionLabels[key] !== undefined && state.sectionLabels[key] !== '')
    ? state.sectionLabels[key]
    : fallback;
}

function updateSectionLabel(key, val) {
  state.sectionLabels = state.sectionLabels || {};
  const clean = String(val || '').trim();
  if (clean) {
    state.sectionLabels[key] = clean;
    saveState(false);
  }
}

function editableLabelHtml(key, fallback, tag = 'span', extraClasses = '') {
  const text = escapeXml(getSectionLabel(key, fallback));
  const editHint = isDirectEditMode ? 'ring-1 ring-dashed ring-terracotta/50 bg-cream/60 px-1.5 rounded' : '';
  return `<${tag} contenteditable="true" spellcheck="false" onblur="updateSectionLabel('${key}', this.innerText)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur();}" title="Clique para editar" class="outline-none focus:bg-paper focus:ring-1 focus:ring-terracotta focus:px-1.5 focus:rounded cursor-text ${editHint} ${extraClasses}">${text}</${tag}>`;
}

function handleDrawerHeaderEdit(kind, val) {
  if (!val || !activeDrawerDomain) return;
  if (activeDrawerDomain === 'jornada') {
    if (kind === 'title') updateIdentityField('centerLabel', val);
    if (kind === 'eyebrow') updateIdentityField('centerSub', val);
  } else if (activeDrawerDomain !== 'estudio') {
    const b = state.branches.find(x => x.id === activeDrawerDomain);
    if (b) {
      if (kind === 'title') updateBranchField(b.id, 'label', val);
      if (kind === 'eyebrow') updateBranchField(b.id, 'subtitle', val);
    }
  }
}

function toggleDirectEditMode() {
  isDirectEditMode = !isDirectEditMode;
  const btn = document.getElementById('editModeToggleBtn');
  const drawerBtn = document.getElementById('drawerEditModeBtn');
  const banner = document.getElementById('editModeBanner');
  const mapContainer = document.getElementById('mapContainer');
  btn.classList.toggle('bg-terracotta', isDirectEditMode);
  btn.classList.toggle('text-cream', isDirectEditMode);
  btn.classList.toggle('border-terracotta', isDirectEditMode);
  btn.classList.toggle('bg-paper', !isDirectEditMode);
  btn.classList.toggle('text-ink', !isDirectEditMode);
  if (drawerBtn) {
    drawerBtn.classList.toggle('bg-terracotta', isDirectEditMode);
    drawerBtn.classList.toggle('text-cream', isDirectEditMode);
    drawerBtn.classList.toggle('border-terracotta', isDirectEditMode);
  }
  banner.classList.toggle('hidden', !isDirectEditMode);
  mapContainer.classList.toggle('edit-mode-active', isDirectEditMode);
  renderRadialMap();
  if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
  if (!isDirectEditMode) saveState(true);
}

function getSvgCoords(evt) {
  const svg = document.getElementById('radialMapSvg');
  const rect = svg.getBoundingClientRect();
  const touch = (evt.touches && evt.touches[0]) || (evt.changedTouches && evt.changedTouches[0]);
  const clientX = touch ? touch.clientX : evt.clientX;
  const clientY = touch ? touch.clientY : evt.clientY;
  return { x: (clientX - rect.left) * (1120 / rect.width), y: (clientY - rect.top) * (620 / rect.height) };
}

function startCapsuleResize(evt, branchId, currentCapW) {
  if (!isDirectEditMode) return;
  if (evt.cancelable) evt.preventDefault();
  evt.stopPropagation();
  const branch = state.branches.find(b => b.id === branchId);
  if (!branch) return;
  const pt = getSvgCoords(evt);
  resizingCapsuleBranchId = branchId;
  resizeStart = { x: pt.x, width: currentCapW || branch.customWidth || state.mapLayout.capsuleWidth || 360 };
}

function startCapsuleHeightResize(evt, branchId, currentCapH) {
  if (!isDirectEditMode) return;
  if (evt.cancelable) evt.preventDefault();
  evt.stopPropagation();
  const branch = state.branches.find(b => b.id === branchId);
  if (!branch) return;
  const pt = getSvgCoords(evt);
  resizingCapsuleHeightBranchId = branchId;
  resizeHeightStart = { y: pt.y, height: currentCapH || branch.customHeight || 59 };
}

function startNodeRadiusResize(evt, targetId, currentRadius) {
  if (!isDirectEditMode) return;
  if (evt.cancelable) evt.preventDefault();
  evt.stopPropagation();
  const pt = getSvgCoords(evt);
  resizingNodeRadiusTarget = targetId;
  resizeRadiusStart = { x: pt.x, y: pt.y, radius: currentRadius };
}

function resetDirectEditDimensions() {
  state.mapLayout.centerRadius = 84;
  state.mapLayout.nodeRadius = 34;
  state.mapLayout.capsuleWidth = 360;
  (state.branches || []).forEach(b => {
    delete b.customRadius;
    delete b.customWidth;
    delete b.customHeight;
  });
  renderRadialMap();
  saveState(true);
  showToast('Dimensões dos eixos e caixas restauradas!');
}

function startBranchDrag(evt, branchId) {
  if (!isDirectEditMode || resizingCapsuleBranchId || resizingCapsuleHeightBranchId || resizingNodeRadiusTarget) return;
  if (evt.cancelable) evt.preventDefault();
  const branch = state.branches.find(b => b.id === branchId);
  if (!branch) return;
  const pt = getSvgCoords(evt);
  draggingBranchId = branchId;
  dragOffset = { x: pt.x - branch.x, y: pt.y - branch.y };
}

function handlePointerMove(evt) {
  const isInteracting = Boolean(resizingNodeRadiusTarget || resizingCapsuleBranchId || resizingCapsuleHeightBranchId || draggingBranchId);
  if (!isInteracting || !isDirectEditMode) return;
  if (evt.cancelable) evt.preventDefault();

  if (resizingNodeRadiusTarget) {
    const pt = getSvgCoords(evt);
    if (resizingNodeRadiusTarget === 'jornada') {
      const dist = Math.hypot(pt.x - state.mapLayout.centerX, pt.y - state.mapLayout.centerY);
      state.mapLayout.centerRadius = Math.max(58, Math.min(130, Math.round(dist)));
    } else {
      const branch = state.branches.find(b => b.id === resizingNodeRadiusTarget);
      if (branch) {
        const dist = Math.hypot(pt.x - branch.x, pt.y - branch.y);
        branch.customRadius = Math.max(22, Math.min(62, Math.round(dist)));
      }
    }
    renderRadialMap();
    return;
  }
  if (resizingCapsuleBranchId) {
    const branch = state.branches.find(b => b.id === resizingCapsuleBranchId);
    if (!branch) return;
    branch.customWidth = Math.max(200, Math.min(620, Math.round(resizeStart.width + (getSvgCoords(evt).x - resizeStart.x))));
    renderRadialMap();
    return;
  }
  if (resizingCapsuleHeightBranchId) {
    const branch = state.branches.find(b => b.id === resizingCapsuleHeightBranchId);
    if (!branch) return;
    const deltaY = getSvgCoords(evt).y - resizeHeightStart.y;
    branch.customHeight = Math.max(46, Math.min(200, Math.round(resizeHeightStart.height + deltaY * 2)));
    renderRadialMap();
    return;
  }
  if (draggingBranchId) {
    const branch = state.branches.find(b => b.id === draggingBranchId);
    if (!branch) return;
    const pt = getSvgCoords(evt);
    branch.x = Math.max(330, Math.min(720, Math.round(pt.x - dragOffset.x)));
    branch.y = Math.max(55, Math.min(565, Math.round(pt.y - dragOffset.y)));
    renderRadialMap();
  }
}

function handlePointerEnd() {
  if (resizingCapsuleBranchId || resizingCapsuleHeightBranchId || resizingNodeRadiusTarget || draggingBranchId) {
    resizingCapsuleBranchId = null;
    resizingCapsuleHeightBranchId = null;
    resizingNodeRadiusTarget = null;
    draggingBranchId = null;
    saveState(false);
  }
}

window.addEventListener('mousemove', handlePointerMove);
window.addEventListener('touchmove', handlePointerMove, { passive: false });
window.addEventListener('mouseup', handlePointerEnd);
window.addEventListener('touchend', handlePointerEnd);

window.addEventListener('keydown', (evt) => {
  if ((evt.ctrlKey || evt.metaKey) && evt.key.toLowerCase() === 'k') {
    evt.preventDefault();
    openGlobalSearchModal();
    return;
  }
  if (evt.key === 'Escape') {
    const searchMod = document.getElementById('globalSearchModal');
    const quickEd = document.getElementById('quickNodeEditorModal');
    const checkinMod = document.getElementById('dailyCheckinModal');
    const inboxMod = document.getElementById('inboxQuickModal');
    const plannerMod = document.getElementById('dedicatedPlannerModal');
    if (searchMod && !searchMod.classList.contains('hidden')) { closeGlobalSearchModal(); return; }
    if (quickEd && !quickEd.classList.contains('hidden')) { closeQuickNodeEditor(); return; }
    if (checkinMod && !checkinMod.classList.contains('hidden')) { closeDailyCheckinModal(false); return; }
    if (inboxMod && !inboxMod.classList.contains('hidden')) { closeInboxModal(); return; }
    if (plannerMod && !plannerMod.classList.contains('hidden')) { closePlannerModal(); return; }
    if (activeDrawerDomain) { closeDrawer(); }
  }
});

function openQuickNodeEditor(domainId) {
  const modal = document.getElementById('quickNodeEditorModal');
  const titleEl = document.getElementById('quickEditorTitle');
  const bodyEl = document.getElementById('quickEditorBody');
  if (domainId === 'jornada') {
    const cr = state.mapLayout.centerRadius || 84;
    titleEl.textContent = 'Editar Núcleo Central';
    bodyEl.innerHTML = `
      <div class="space-y-3">
        <input type="text" value="${escapeXml(state.identity.centerLabel)}" oninput="updateIdentityField('centerLabel', this.value)" class="w-full px-3 py-2 rounded-xl bg-cream border border-sand text-sm" />
        <input type="text" value="${escapeXml(state.identity.centerSub)}" oninput="updateIdentityField('centerSub', this.value)" class="w-full px-3 py-2 rounded-xl bg-cream border border-sand text-sm" />
        <div class="p-3 rounded-xl bg-cream/70 border border-sand space-y-1">
          <div class="flex justify-between text-[11px]"><span class="text-muted">Raio do Núcleo Central</span><span id="quickCenterRadiusVal" class="editorial-mono font-semibold text-ink">${cr}px</span></div>
          <input type="range" min="58" max="130" value="${cr}" oninput="updateMapLayoutSlider('centerRadius', Number(this.value)); document.getElementById('quickCenterRadiusVal').textContent = this.value + 'px';" />
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="closeQuickNodeEditor(); openDrawer('jornada', false);" class="px-3.5 py-2 rounded-xl bg-cream border border-sand text-xs">Abrir Painel</button>
          <button type="button" onclick="closeQuickNodeEditor()" class="px-4 py-2 rounded-xl bg-terracotta text-cream text-xs font-semibold">Concluir</button>
        </div>
      </div>
    `;
  } else {
    const b = state.branches.find(x => x.id === domainId);
    if (!b) return;
    const nr = b.customRadius || state.mapLayout.nodeRadius || 34;
    const cw = b.customWidth || state.mapLayout.capsuleWidth || 360;
    const ch = b.customHeight || 59;
    titleEl.textContent = `Editar Ramo: ${b.label}`;
    bodyEl.innerHTML = `
      <div class="space-y-3">
        <input type="text" value="${escapeXml(b.label)}" oninput="updateBranchField('${b.id}', 'label', this.value)" class="w-full px-3 py-2 rounded-xl bg-cream border border-sand text-sm" />
        <input type="text" value="${escapeXml(b.subtitle)}" oninput="updateBranchField('${b.id}', 'subtitle', this.value)" class="w-full px-3 py-2 rounded-xl bg-cream border border-sand text-sm" />
        <div class="p-3 rounded-xl bg-cream/70 border border-sand space-y-2.5">
          <span class="editorial-mono text-[10px] uppercase text-terracotta font-semibold block">Dimensões do Eixo & Caixa de Texto</span>
          <div class="space-y-1">
            <div class="flex justify-between text-[11px]"><span class="text-muted">Tamanho do Eixo (círculo)</span><span id="qNodeR_${b.id}" class="editorial-mono font-semibold">${nr}px</span></div>
            <input type="range" min="22" max="62" value="${nr}" oninput="updateBranchField('${b.id}', 'customRadius', Number(this.value)); document.getElementById('qNodeR_${b.id}').textContent = this.value + 'px';" />
          </div>
          <div class="space-y-1">
            <div class="flex justify-between text-[11px]"><span class="text-muted">Largura da Caixa de Texto</span><span id="qCapW_${b.id}" class="editorial-mono font-semibold">${cw}px</span></div>
            <input type="range" min="200" max="620" value="${cw}" oninput="updateBranchField('${b.id}', 'customWidth', Number(this.value)); document.getElementById('qCapW_${b.id}').textContent = this.value + 'px';" />
          </div>
          <div class="space-y-1">
            <div class="flex justify-between text-[11px]"><span class="text-muted">Altura da Caixa de Texto</span><span id="qCapH_${b.id}" class="editorial-mono font-semibold">${ch}px</span></div>
            <input type="range" min="46" max="200" value="${ch}" oninput="updateBranchField('${b.id}', 'customHeight', Number(this.value)); document.getElementById('qCapH_${b.id}').textContent = this.value + 'px';" />
          </div>
        </div>
        <div class="space-y-1">
          <span class="editorial-mono text-[10px] uppercase text-muted block">Ícone do Ramo</span>
          <div class="flex flex-wrap gap-1.5">
            ${ICON_CATALOG.map(ic => `
              <button type="button" onclick="updateBranchField('${b.id}', 'icon', '${ic.id}'); openQuickNodeEditor('${b.id}');" class="px-2.5 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 ${b.icon === ic.id ? 'bg-ink text-cream border-ink' : 'bg-cream text-ink border-sand'}">
                <svg class="w-3.5 h-3.5" viewBox="-12 -12 24 24">${getBranchIconSvg(ic.id, b.icon === ic.id ? '#FAF7F0' : b.color)}</svg>
                <span>${escapeXml(ic.label.split(' ')[0])}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="flex items-center gap-2 pt-1">
          <input type="color" value="${b.color}" oninput="updateBranchField('${b.id}', 'color', this.value)" class="w-12 h-10 rounded-xl border border-sand cursor-pointer" />
          <button type="button" onclick="closeQuickNodeEditor(); openDrawer('${b.id}', false);" class="px-3.5 py-2 rounded-xl bg-cream border border-sand text-xs">Abrir Conteúdo</button>
          <button type="button" onclick="closeQuickNodeEditor()" class="px-4 py-2 rounded-xl bg-terracotta text-cream text-xs font-semibold ml-auto">Aplicar</button>
        </div>
      </div>
    `;
  }
  modal.classList.remove('hidden');
}

function closeQuickNodeEditor() { document.getElementById('quickNodeEditorModal').classList.add('hidden'); saveState(true); }
function updateBranchCapsuleWidth(id, w) { const b = state.branches.find(x => x.id === id); if (b) { b.customWidth = w; renderRadialMap(); saveState(false); } }

// Daily Check-in Modal
function openDailyCheckinModal() {
  const modal = document.getElementById('dailyCheckinModal');
  const card = document.getElementById('dailyCheckinModalCard');
  if (!modal || !card) return;
  const daily = state.dailyLog;
  const currentMood = MOOD_PRESETS[daily.mood] || MOOD_PRESETS.equilibrada;
  const tomorrowPrio = (daily.shutdown && daily.shutdown.tomorrowPriority1) || '';
  card.innerHTML = `
    <div class="flex items-start justify-between gap-3 border-b border-sand pb-3">
      <div>
        <span class="editorial-mono text-[10px] uppercase tracking-widest text-terracotta font-semibold">Check-in Diário • ${escapeXml(getEditorialLongDate())}</span>
        <h3 class="editorial-serif text-2xl sm:text-3xl font-semibold text-ink mt-0.5">Como você começa hoje?</h3>
      </div>
      <button type="button" onclick="closeDailyCheckinModal(false)" class="w-9 h-9 rounded-full bg-cream border border-sand flex items-center justify-center text-ink text-xs">✕</button>
    </div>
    ${tomorrowPrio ? `<div class="p-3 rounded-xl bg-terracotta/10 border border-terracotta/30 flex items-center justify-between gap-2 text-xs"><span><strong>Prioridade definida ontem:</strong> ${escapeXml(tomorrowPrio)}</span><button type="button" onclick="applyTomorrowPriorityToToday()" class="px-3 py-1 rounded-full bg-terracotta text-cream editorial-mono text-[10px]">Aplicar Hoje</button></div>` : ''}
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      ${Object.entries(MOOD_PRESETS).map(([key, item]) => `
        <button type="button" onclick="setModalCheckinMood('${key}')" class="text-left p-3.5 rounded-2xl border ${daily.mood === key ? 'bg-cream border-ink shadow-xs' : 'bg-paper border-sand'}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <div class="flex items-center gap-2"><span class="w-6 h-6 rounded-full flex items-center justify-center text-cream text-xs" style="background:${item.color}">${item.icon}</span><span class="font-semibold text-xs text-ink">${item.label}</span></div>
            <span class="px-2 py-0.5 rounded-full bg-cream border border-sand editorial-mono text-[10px]">${item.minutes}m</span>
          </div>
          <p class="text-[11px] text-muted">${item.desc}</p>
        </button>
      `).join('')}
    </div>
    <div class="flex items-center justify-between gap-3 pt-2 border-t border-sand">
      <span class="editorial-mono text-[11px] text-muted">Meta calibrada: <strong class="text-ink">${currentMood.minutes}m</strong></span>
      <div class="flex gap-2">
        <button type="button" onclick="closeDailyCheckinModal(false)" class="px-3.5 py-2 rounded-xl bg-cream border border-sand text-xs">Depois</button>
        <button type="button" onclick="closeDailyCheckinModal(true)" class="tactile-btn px-4 py-2 rounded-xl bg-terracotta text-cream text-xs font-semibold whitespace-nowrap">✓ Confirmar</button>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeDailyCheckinModal(markDoneToday = false) {
  if (markDoneToday) { state.dailyLog.lastAutoCheckinDate = getTodaySlashDate(); saveState(true); renderRadialMap(); }
  document.getElementById('dailyCheckinModal').classList.add('hidden');
}

function setModalCheckinMood(moodKey) {
  const preset = MOOD_PRESETS[moodKey] || MOOD_PRESETS.equilibrada;
  state.dailyLog.mood = moodKey;
  state.dailyLog.targetMinutes = preset.minutes;
  saveState(false);
  openDailyCheckinModal();
}

function toggleModalCheckinClass(courseId) { toggleCheckinClass(courseId); openDailyCheckinModal(); }

function checkAutoDailyCheckinOnStart() {
  const todayStr = getTodaySlashDate();
  rolloverDailyLogIfNeeded();
  // o check-in só abre sozinho se você pedir (Hoje → Como o Hoje aparece)
  if (state.uiPrefs && state.uiPrefs.autoCheckin && state.dailyLog.lastAutoCheckinDate !== todayStr) setTimeout(openDailyCheckinModal, 250);
}

// App aberto de um dia para o outro (comum no celular): vira o dia ao voltar para a aba.
function handleDayChangeWhileOpen() {
  if (!rolloverDailyLogIfNeeded()) return;
  renderRadialMap();
  if (activeDrawerDomain) renderDrawerContent(activeDrawerDomain);
  if (!document.getElementById('dedicatedPlannerModal').classList.contains('hidden')) renderPlannerModalContent();
  checkAutoDailyCheckinOnStart();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) handleDayChangeWhileOpen(); });
setInterval(handleDayChangeWhileOpen, 60000);
