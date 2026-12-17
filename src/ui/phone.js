import { LANGUAGES, getLang, setLang, t } from '../engine/i18n.js';
import { evaluateMilestones, computeCredibility, totalKpiPoints, generateManagementReport } from '../engine/kpis.js';
import { WORLD_WIDTH, WORLD_HEIGHT, EXTERIOR_WORLDS } from '../data/world.js';
import { WORLD_SECTORS } from '../data/sectors.js';
import { musicEngine } from '../engine/music.js';
import { gamepadManager, GAMEPAD_ACTION_LABELS, GAMEPAD_PROFILES } from '../engine/gamepad.js';
import { isPositionBlocked, findSafeNearbyPosition } from '../modes/explorer.js';
import { getBetaDemoStatus } from '../engine/betaExpiry.js';
import {
  personalizeText,
  isAutosaveEnabled,
  setAutosaveEnabled,
  saveGameState,
  deleteSavedGame,
  formatSavedTime
} from '../engine/saveSystem.js';

export function renderPhoneModal(container, state, onLanguageChanged, onClose, onAction) {
  const activeTab = state.phoneTab || 'home';
  const credibility = computeCredibility(state.kpis);
  const totalPts = totalKpiPoints(state.kpis);
  const milestones = evaluateMilestones(state.buildings, state.kpis);
  const currentWorld = state.currentWorld || 'rolda_centro';
  const worldMeta = EXTERIOR_WORLDS[currentWorld] || EXTERIOR_WORLDS.rolda_centro;
  const playerProfile = state.playerProfile || { name: 'Luci', gender: 'girl' };
  const playerName = playerProfile.name || 'Luci';
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  container.innerHTML = `
    <div class="android-device">
      <!-- Botones físicos laterales simulados -->
      <div class="android-side-btn vol-up"></div>
      <div class="android-side-btn vol-down"></div>
      <div class="android-side-btn power-btn"></div>

      <!-- Barra de Estado Android -->
      <div class="android-status-bar">
        <div class="status-left">
          <span class="status-clock">${timeStr}</span>
          <span class="status-carrier">Rolda5G</span>
        </div>
        <div class="android-camera-hole" title="Cámara frontal"></div>
        <div class="status-right">
          <span>📶</span>
          <span>🛜</span>
          <span class="status-battery">98% 🔋</span>
        </div>
      </div>

      <!-- Cabecera de App Android -->
      <div class="android-app-bar">
        <div class="app-bar-info">
          <strong>${activeTab === 'home' ? `📱 ${playerName}Droid OS 15` : personalizeText(t('phone_title'), playerProfile)}</strong>
          <span class="phone-sub">🌍 ${worldMeta.name} • ${t('credibility')}: ${credibility}% (${totalPts}/800)</span>
        </div>
        <button id="close-phone-btn" class="android-close-pill" title="Guardar celular">✕</button>
      </div>

      <!-- Barra rápida de Apps Android con scroll táctil -->
      <div class="phone-tabs">
        <button data-tab="home" class="${activeTab === 'home' ? 'active' : ''}">🏠 Inicio</button>
        <button data-tab="report" class="${activeTab === 'report' ? 'active' : ''}">📊 ${t('tab_report')}</button>
        <button data-tab="map" class="${activeTab === 'map' ? 'active' : ''}">🗺️ ${t('tab_map')}</button>
        <button data-tab="social" class="${activeTab === 'social' ? 'active' : ''}">💬 ${t('tab_social')}</button>
        <button data-tab="contacts" class="${activeTab === 'contacts' ? 'active' : ''}">👥 ${t('tab_contacts')}</button>
        <button data-tab="milestones" class="${activeTab === 'milestones' ? 'active' : ''}">🏆 ${t('tab_milestones')}</button>
        <button data-tab="settings" class="${activeTab === 'settings' ? 'active' : ''}">⚙️ ${t('tab_settings')}</button>
        <button data-tab="credits" class="${activeTab === 'credits' ? 'active' : ''}">ℹ️ Acerca de…</button>
        <button data-tab="lang" class="${activeTab === 'lang' ? 'active' : ''}">🌐 ${t('tab_lang')}</button>
        <button data-tab="exit" class="${activeTab === 'exit' ? 'active' : ''}" style="${activeTab === 'exit' ? '' : 'background:#451a1a;color:#fecaca;'}">🚪 Salir</button>
      </div>

      <!-- Pantalla principal de contenido -->
      <div class="phone-body" id="phone-body"></div>

      <!-- Barra de Navegación Inferior Android -->
      <div class="android-nav-bar">
        <button id="android-btn-back" class="nav-btn" title="Atrás">◁</button>
        <button id="android-btn-home" class="nav-btn" title="Inicio Android">○</button>
        <button id="android-btn-recents" class="nav-btn" title="Cerrar celular">▢</button>
      </div>
    </div>
  `;

  container.querySelector('#close-phone-btn').onclick = onClose;
  container.querySelector('#android-btn-recents').onclick = onClose;
  container.querySelector('#android-btn-home').onclick = () => {
    state.phoneTab = 'home';
    renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
  };
  container.querySelector('#android-btn-back').onclick = () => {
    if (activeTab !== 'home') {
      state.phoneTab = 'home';
      renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
    } else {
      onClose();
    }
  };

  container.querySelectorAll('.phone-tabs button').forEach((btn) => {
    btn.onclick = () => {
      state.phoneTab = btn.dataset.tab;
      renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
    };
  });

  const body = container.querySelector('#phone-body');

  // ==========================================
  // TAB: INICIO (HOME)
  // ==========================================
  if (activeTab === 'home') {
    const unlockedMs = milestones.filter((m) => m.unlocked).length;
    body.innerHTML = `
      <div class="android-weather-widget">
        <div>
          <div class="widget-temp">27°C ☀️ Roldanillo</div>
          <div class="widget-sub">Vientos térmicos favorables • Credibilidad ${credibility}%</div>
        </div>
        <div class="widget-badge">Hitos ${unlockedMs}/5</div>
      </div>

      <div class="android-app-grid">
        <button class="android-app-icon" data-open="report">
          <span class="app-glyph" style="background:linear-gradient(135deg,#2a9d8f,#264653)">📊</span>
          <span class="app-label">Informe Gestión</span>
        </button>
        <button class="android-app-icon" data-open="map">
          <span class="app-glyph" style="background:linear-gradient(135deg,#52b788,#2d6a4f)">🗺️</span>
          <span class="app-label">GPS Rolda</span>
        </button>
        <button class="android-app-icon" data-open="social">
          <span class="app-glyph" style="background:linear-gradient(135deg,#ff006e,#8338ec)">💬</span>
          <span class="app-label">RoldaNet</span>
        </button>
        <button class="android-app-icon" data-open="contacts">
          <span class="app-glyph" style="background:linear-gradient(135deg,#00b4d8,#0077b6)">👥</span>
          <span class="app-label">${t('tab_contacts')}</span>
        </button>
        <button class="android-app-icon" data-open="milestones">
          <span class="app-glyph" style="background:linear-gradient(135deg,#ffbe0b,#fb8500)">🏆</span>
          <span class="app-label">${t('tab_milestones')}</span>
        </button>
        <button class="android-app-icon" data-open="settings">
          <span class="app-glyph" style="background:linear-gradient(135deg,#6c757d,#343a40)">⚙️</span>
          <span class="app-label">Ajustes</span>
        </button>
        <button class="android-app-icon" data-open="credits">
          <span class="app-glyph" style="background:linear-gradient(135deg,#f59e0b,#d97706)">ℹ️</span>
          <span class="app-label">Acerca de…</span>
        </button>
        <button class="android-app-icon" data-open="lang">
          <span class="app-glyph" style="background:linear-gradient(135deg,#0284c7,#1d4ed8)">🌐</span>
          <span class="app-label">${t('tab_lang')}</span>
        </button>
        <button class="android-app-icon" data-open="exit">
          <span class="app-glyph" style="background:linear-gradient(135deg,#dc2626,#7f1d1d)">🚪</span>
          <span class="app-label">Salir del Juego</span>
        </button>
      </div>

      <div class="feed-card" style="margin-top:10px">
        <div class="feed-author">🔔 Última notificación de emergencia <span class="badge">En vivo</span></div>
        <p class="muted">${state.socialFeed[state.socialFeed.length - 1]?.text || 'La ciudad avanza en su proceso de reactivación integral.'}</p>
      </div>
    `;
    body.querySelectorAll('[data-open]').forEach((btn) => {
      btn.onclick = () => {
        state.phoneTab = btn.dataset.open;
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    });

  // ==========================================
  // TAB: INFORME DE GESTIÓN (REPORT)
  // ==========================================
  } else if (activeTab === 'report') {
    const report = generateManagementReport(state.kpis, state.buildings, milestones, state.debrisList, state.simulatedSeconds || 0);

    body.innerHTML = `
      <div class="feed-card" style="border-left:4px solid ${report.gradeColor}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <h3 style="margin:0;font-size:16px;">📊 Balance de Gestión Municipal</h3>
            <span class="muted">${report.timeFormatted} • ${t('season_' + (state.season || 'calm'))}</span>
          </div>
          <div style="font-size:28px;font-weight:bold;color:${report.gradeColor};background:rgba(0,0,0,0.25);padding:4px 14px;border-radius:8px;">
            ${report.grade}
          </div>
        </div>
      </div>

      <div class="feed-card">
        <div class="feed-author">📈 Indicadores Globales de Recuperación</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
          <div class="mini-stat"><strong>${report.avgKpi}%</strong><br/><span class="muted">Promedio 8 KPIs</span></div>
          <div class="mini-stat"><strong>${report.restorationPct}%</strong><br/><span class="muted">Reconstrucción</span></div>
          <div class="mini-stat"><strong>${report.activeMilestones}/${report.totalMilestones}</strong><br/><span class="muted">Hitos (${report.milestonesPct}%)</span></div>
          <div class="mini-stat"><strong>${report.activeDebris}</strong><br/><span class="muted">Escombros activos</span></div>
        </div>
      </div>

      <div class="feed-card">
        <div class="feed-author">🏛️ Diagnóstico de Edificaciones</div>
        <div style="margin-top:6px;font-size:12px;">
          <div>✅ <strong>Normalizados/Intactos:</strong> ${report.buildingCounts.normalizados}</div>
          <div>⚠️ <strong>Averiados (Requieren minijuego):</strong> ${report.buildingCounts.averiados}</div>
          <div>🚨 <strong>Destruidos (Críticos):</strong> ${report.buildingCounts.destruidos}</div>
        </div>
      </div>

      <div class="feed-card">
        <div class="feed-author">⚖️ Puntos Fuertes y Retos</div>
        <div style="margin-top:6px;font-size:12px;">
          <div style="color:#52b788;margin-bottom:4px;"><strong>Pros:</strong></div>
          ${report.pros.map((p) => `<div>• ${p}</div>`).join('')}
          <div style="color:#e63946;margin-top:8px;margin-bottom:4px;"><strong>Contras / Urgencias:</strong></div>
          ${report.cons.map((c) => `<div>• ${c}</div>`).join('')}
        </div>
      </div>
    `;

  // ==========================================
  // TAB: MAPA GPS CON TELETRANSPORTE SEGURO (SIN COLISIONES EN EDIFICIOS)
  // ==========================================
  } else if (activeTab === 'map') {
    body.innerHTML = `
      <div style="font-size:11px;color:#a8dadc;margin-bottom:4px;">
        👆 <strong>Toca una calle o parque libre para teletransportarte</strong> (los edificios con colisión están bloqueados):
      </div>
      <canvas id="full-map-canvas" width="320" height="240" class="full-map" style="cursor:crosshair;"></canvas>
      <div class="map-legend">
        <span>⬜ Calles</span>
        <span>🟩 Parque / Intacto</span>
        <span>🟧 Averiado</span>
        <span>🟥 Destruido</span>
        <span>⭐ ${playerName}</span>
      </div>
      <div id="teleport-toast" style="font-size:11px;color:#ffd166;text-align:center;min-height:18px;margin-top:4px;font-weight:600;"></div>
    `;

    const mc = body.querySelector('#full-map-canvas');
    const mctx = mc.getContext('2d');
    const toast = body.querySelector('#teleport-toast');
    const worldBuildings = state.buildings.filter((item) => (item.worldId || 'rolda_centro') === currentWorld);
    const sx = mc.width / WORLD_WIDTH;
    const sy = mc.height / WORLD_HEIGHT;

    const drawGpsMap = (blockedMarker = null) => {
      mctx.fillStyle = '#1b263b';
      mctx.fillRect(0, 0, mc.width, mc.height);

      // Dibujar calles transitables para distinguir claramente zonas libres de edificios
      if (currentWorld === 'rolda_centro') {
        mctx.fillStyle = '#334155';
        const hRoads = [
          [840, 92], [1260, 92], [1680, 92],
          [2120, 78], [2560, 78], [2980, 78]
        ];
        const vRoads = [
          [740, 78], [1220, 92], [1820, 92], [2320, 78]
        ];
        for (const [ry, rh] of hRoads) {
          mctx.fillRect(0, ry * sy, mc.width, Math.max(4, rh * sy));
        }
        for (const [rx, rw] of vRoads) {
          mctx.fillRect(rx * sx, 0, Math.max(4, rw * sx), mc.height);
        }

        // Cuadrícula sectorial A1..D4
        mctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        mctx.lineWidth = 1;
        for (let c = 1; c < 4; c++) {
          mctx.beginPath();
          mctx.moveTo(c * 800 * sx, 0);
          mctx.lineTo(c * 800 * sx, mc.height);
          mctx.stroke();
        }
        for (let r = 1; r < 4; r++) {
          mctx.beginPath();
          mctx.moveTo(0, r * 900 * sy);
          mctx.lineTo(mc.width, r * 900 * sy);
          mctx.stroke();
        }
      }

      // Edificios y parques
      for (const b of worldBuildings) {
        mctx.fillStyle =
          b.kind === 'park'
            ? '#2d6a4f'
            : b.isHouseBlock
            ? '#6c757d'
            : b.damageStatus === 'destruido' || b.status === 'destruido'
            ? '#e63946'
            : b.damageStatus === 'averiado' || b.status === 'averiado'
            ? '#f4a261'
            : '#52b788';
        mctx.fillRect(b.x * sx, b.y * sy, Math.max(3, b.w * sx), Math.max(3, b.h * sy));
        if (b.kind !== 'park') {
          mctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
          mctx.lineWidth = 0.7;
          mctx.strokeRect(b.x * sx, b.y * sy, Math.max(3, b.w * sx), Math.max(3, b.h * sy));
        }
      }

      // Posición actual del jugador
      mctx.fillStyle = '#ff758f';
      mctx.beginPath();
      mctx.arc(state.player.x * sx, state.player.y * sy, 4.5, 0, Math.PI * 2);
      mctx.fill();
      mctx.strokeStyle = '#ffffff';
      mctx.lineWidth = 1.5;
      mctx.stroke();

      // Marca roja si intentó tocar sobre un edificio sólido
      if (blockedMarker) {
        const bx = blockedMarker.x * sx;
        const by = blockedMarker.y * sy;
        mctx.strokeStyle = '#ff4d6d';
        mctx.lineWidth = 2.5;
        mctx.beginPath();
        mctx.moveTo(bx - 6, by - 6);
        mctx.lineTo(bx + 6, by + 6);
        mctx.moveTo(bx + 6, by - 6);
        mctx.lineTo(bx - 6, by + 6);
        mctx.stroke();
      }
    };

    drawGpsMap();

    // Evento de Teletransporte seguro al hacer clic
    mc.onclick = (e) => {
      const rect = mc.getBoundingClientRect();
      const clickX = (e.clientX - rect.left) * (mc.width / rect.width);
      const clickY = (e.clientY - rect.top) * (mc.height / rect.height);
      const targetWorldX = Math.max(40, Math.min(WORLD_WIDTH - 40, clickX / sx));
      const targetWorldY = Math.max(40, Math.min(WORLD_HEIGHT - 40, clickY / sy));

      // 1. Verificar si tocó directamente dentro de un edificio con colisión
      const hitBuilding = worldBuildings.find(
        (b) =>
          b.kind !== 'park' &&
          targetWorldX >= b.x &&
          targetWorldX <= b.x + b.w &&
          targetWorldY >= b.y + 10 &&
          targetWorldY <= b.y + b.h
      );

      if (hitBuilding) {
        drawGpsMap({ x: targetWorldX, y: targetWorldY });
        toast.style.color = '#ff6b6b';
        toast.textContent = `🚫 No puedes ubicarte dentro de "${hitBuilding.name}". Toca una calle o parque libre.`;
        return;
      }

      // 2. Verificar radio de colisión (16px) para evitar quedar encajado en bordes o escombros
      const activeDebris = currentWorld === 'rolda_centro' ? state.debrisList : [];
      let finalX = targetWorldX;
      let finalY = targetWorldY;
      if (isPositionBlocked(finalX, finalY, 16, worldBuildings, activeDebris)) {
        // Si tocó una acera muy pegada a una pared, ajustar suavemente <=22px a la calle libre contigua
        const safe = findSafeNearbyPosition(finalX, finalY, 16, worldBuildings, activeDebris, 22);
        if (isPositionBlocked(safe.x, safe.y, 16, worldBuildings, activeDebris) || Math.hypot(safe.x - finalX, safe.y - finalY) > 24) {
          drawGpsMap({ x: targetWorldX, y: targetWorldY });
          toast.style.color = '#ff6b6b';
          toast.textContent = '🚫 Punto bloqueado por colisión o escombros. Elige una vía abierta.';
          return;
        }
        finalX = safe.x;
        finalY = safe.y;
      }

      state.player.x = finalX;
      state.player.y = finalY;
      if (onAction) onAction('save');

      drawGpsMap();
      toast.style.color = '#4ade80';
      toast.textContent = personalizeText(
        `⚡ Teletransportada con éxito a (${Math.round(state.player.x)}, ${Math.round(state.player.y)})`,
        playerProfile
      );
      setTimeout(() => {
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      }, 450);
    };

  // ==========================================
  // TAB: AJUSTES Y CONFIGURACIÓN DE CONTROLES (MANDO USB/BT + TÁCTIL GAMER)
  // ==========================================
  } else if (activeTab === 'settings') {
    const pads = gamepadManager.getConnectedGamepads();
    const activePad = pads[0] || null;
    const prefs = gamepadManager.prefs;
    const gpRows = Object.entries(GAMEPAD_ACTION_LABELS)
      .map(
        ([actKey, label]) => `
        <div class="mini-row" style="align-items:center;padding:4px 0;gap:6px;">
          <span style="font-size:11px;flex:1;">${label}</span>
          <button class="btn-small gp-remap-btn" data-act="${actKey}" style="background:#1e3a5f;color:#ffd166;min-width:96px;font-size:11px;">
            ${gamepadManager.listeningAction === actKey ? '⏳ Pulsa botón...' : gamepadManager.formatButtonLabel(gamepadManager.map[actKey])}
          </button>
        </div>`
      )
      .join('');

    const profileOpts = Object.entries(GAMEPAD_PROFILES)
      .map(([id, prof]) => `<option value="${id}" ${prefs.profile === id ? 'selected' : ''}>${prof.name}</option>`)
      .join('');

    const padsHtml = pads.length
      ? pads
          .map(
            (p, idx) =>
              `<div style="font-size:11px;color:#86efac;padding:3px 6px;background:rgba(21,128,61,0.22);border:1px solid #22c55e;border-radius:6px;margin-bottom:4px;">🟢 Mando #${idx + 1}: <strong>${String(p.id).slice(0, 44)}</strong> (${p.buttons?.length || 0} botones)</div>`
          )
          .join('')
      : `<div style="font-size:11px;color:#cbd5e1;padding:6px 8px;background:rgba(15,23,42,0.7);border:1px dashed #475569;border-radius:7px;">⚪ Ningún mando detectado aún.<br/>Conecta tu control por <strong>cable USB / OTG</strong> o vincúlalo por <strong>Bluetooth (BT)</strong> (Xbox, PlayStation, Switch, iPega, Gamesir, 8BitDo) y pulsa cualquier botón para activarlo.</div>`;

    body.innerHTML = `
      <div class="feed-card" style="border-left:4px solid #38bdf8;">
        <div class="feed-author">🎮 Mandos Externos (Cable USB / Bluetooth BT) <span class="badge">${activePad ? 'Conectado' : 'Esperando'}</span></div>
        <div id="gp-pads-list" style="margin:6px 0;">${padsHtml}</div>
        <div id="gp-live-tester" style="font-family:monospace;font-size:10.5px;color:#fde047;background:#0f172a;padding:5px 8px;border-radius:6px;margin-bottom:8px;">
          ${activePad ? '🕹️ Prueba en vivo: mueve el stick o pulsa un botón del mando...' : '💡 Pulsa "Detectar Mando" tras conectar por cable USB o Bluetooth.'}
        </div>

        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <button id="btn-gp-scan" class="btn-small" style="flex:1;background:#0284c7;color:#fff;font-weight:700;">🔍 Detectar Mando USB/BT</button>
          <button id="btn-gp-rumble" class="btn-small" style="background:#7c3aed;color:#fff;font-weight:700;" ${activePad ? '' : 'disabled'}>📳 Probar Vibración</button>
        </div>

        <div class="mini-row" style="align-items:center;padding:4px 0;gap:6px;">
          <span style="font-size:11.5px;">Perfil de mando:</span>
          <select id="gp-profile-select" style="background:#0f172a;color:#ffd166;border:1px solid #475569;padding:4px 6px;font-size:11px;max-width:190px;">
            ${profileOpts}
          </select>
        </div>

        <div class="mini-row" style="align-items:center;padding:4px 0;gap:8px;">
          <span style="font-size:11px;">Zona muerta stick (<strong id="gp-dz-val">${Math.round(prefs.deadzone * 100)}%</strong>):</span>
          <input id="gp-dz-slider" type="range" min="8" max="42" value="${Math.round(prefs.deadzone * 100)}" style="width:120px;" />
        </div>

        <div style="display:flex;flex-direction:column;gap:5px;margin:6px 0 8px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;cursor:pointer;">
            <input type="checkbox" id="gp-autohide-chk" ${prefs.autoHideTouch ? 'checked' : ''} />
            Ocultar controles táctiles al conectar mando USB/BT
          </label>
          <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;cursor:pointer;">
            <input type="checkbox" id="gp-vibe-chk" ${prefs.vibration ? 'checked' : ''} />
            Activar vibración háptica del mando
          </label>
        </div>

        <div style="font-size:11px;margin:6px 0 4px;color:#93c5fd;font-weight:700;">Asignación de botones (toca para remapear):</div>
        <div style="font-size:10.5px;margin-bottom:5px;" class="muted">Stick Izquierdo o Cruceta (D-Pad): Mover personaje</div>
        ${gpRows}
        <button id="btn-gp-reset" class="btn-small" style="margin-top:8px;width:100%;background:#334155;">↺ Restaurar configuración predeterminada</button>
      </div>

      <div class="feed-card" style="border-left:4px solid #a855f7;">
        <div class="feed-author">🕹️ Controles Táctiles Gamer (A-B-X-Y)</div>
        <div class="mini-row" style="align-items:center;padding:5px 0;gap:8px;">
          <span style="font-size:11.5px;">Translucidez (<strong id="touch-op-val">${Math.round(prefs.touchOpacity * 100)}%</strong>):</span>
          <input id="touch-op-slider" type="range" min="25" max="90" value="${Math.round(prefs.touchOpacity * 100)}" style="width:130px;" />
        </div>
        <div class="mini-row" style="align-items:center;padding:5px 0;gap:6px;">
          <span style="font-size:11.5px;">Tamaño ergonómico:</span>
          <div style="display:flex;gap:4px;">
            <button class="btn-small touch-size-btn" data-size="sm" style="background:${prefs.touchSize === 'sm' ? '#7b2cbf' : '#1e293b'};">Compacto</button>
            <button class="btn-small touch-size-btn" data-size="md" style="background:${prefs.touchSize === 'md' ? '#7b2cbf' : '#1e293b'};">Medio</button>
            <button class="btn-small touch-size-btn" data-size="lg" style="background:${prefs.touchSize === 'lg' ? '#7b2cbf' : '#1e293b'};">Grande</button>
          </div>
        </div>
        <div class="mini-row" style="align-items:center;padding:5px 0;gap:6px;">
          <span style="font-size:11.5px;">Visibilidad táctil:</span>
          <select id="touch-mode-select" style="background:#0f172a;color:#f8fafc;border:1px solid #475569;padding:4px 6px;font-size:11px;">
            <option value="auto" ${prefs.touchMode === 'auto' ? 'selected' : ''}>Automático (oculta con mando)</option>
            <option value="always" ${prefs.touchMode === 'always' ? 'selected' : ''}>Siempre visibles</option>
            <option value="hidden" ${prefs.touchMode === 'hidden' ? 'selected' : ''}>Ocultos (solo teclado/mando)</option>
          </select>
        </div>
      </div>

      <div class="feed-card">
        <div class="feed-author">⌨️ Atajos de Teclado</div>
        <div style="font-size:12px;margin-top:6px;line-height:1.6;">
          <div>• <strong>Moverse:</strong> Flechas de dirección o <strong>W, A, S, D</strong></div>
          <div>• <strong>Saltar / Trepar:</strong> Barra <strong>Espacio</strong></div>
          <div>• <strong>Agacharse:</strong> Tecla <strong>C</strong> • <strong>Turbo:</strong> <strong>Shift</strong></div>
          <div>• <strong>Interactuar / Agarrar:</strong> <strong>E</strong> / <strong>Ctrl</strong> • <strong>Acción:</strong> <strong>F</strong></div>
          <div>• <strong>Celular Android:</strong> Tecla <strong>M</strong> o <strong>P</strong></div>
        </div>
      </div>

      <div class="feed-card">
        <div class="feed-author">🎶 Música Típica Colombiana por Temporada</div>
        <div style="font-size:12px;margin-top:6px;line-height:1.5;">
          <div>Ritmo actual: <strong style="color:#ffd166;">${musicEngine.getCurrentGenreLabel()}</strong></div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:8px;">
            <label for="music-vol-slider">Volumen:</label>
            <input id="music-vol-slider" type="range" min="0" max="100" value="${Math.round(musicEngine.volume * 100)}" style="flex:1;" />
            <button id="music-mute-toggle" class="btn-small">${musicEngine.muted ? '🔇 Silencio' : '🔊 Activa'}</button>
          </div>
          <p class="muted" style="font-size:10.5px;margin-top:6px;">
            Baja: Bambuco y Pasillo • Escolar: Vallenato • Diciembre: Cumbia Navideña y Caucana • Turismo: Cumbia Clásica, Tropical y Salsa.
          </p>
        </div>
      </div>

      <div class="feed-card" style="border-left:4px solid #38bdf8;">
        <div class="feed-author">👤 Jugador Actual <span class="badge">${playerProfile.gender === 'boy' ? '👦 Niño' : '👧 Niña'}</span></div>
        <div style="font-size:12px;margin-top:4px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span><strong>${playerName}</strong></span>
          <span style="display:inline-flex;gap:4px;align-items:center;">
            <span title="Piel" style="width:14px;height:14px;border-radius:50%;background:${playerProfile.skinColor || '#d4955a'};border:1px solid #fff;display:inline-block;"></span>
            <span title="Cabello" style="width:14px;height:14px;border-radius:50%;background:${playerProfile.hairColor || '#141414'};border:1px solid #fff;display:inline-block;"></span>
            <span title="Ropa" style="width:14px;height:14px;border-radius:50%;background:${playerProfile.clothesColor || '#0d2b45'};border:1px solid #fff;display:inline-block;"></span>
          </span>
        </div>
      </div>

      <div class="feed-card" style="border-left:4px solid #22c55e;">
        <div class="feed-author">💾 Autoguardado y Continuidad <span class="badge">${isAutosaveEnabled() ? 'Activo' : 'Manual'}</span></div>
        <p class="muted" style="font-size:11.5px;margin:4px 0 8px;">
          Último guardado: <strong id="last-save-lbl">${formatSavedTime(state.lastSavedAt)}</strong>
        </p>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <button id="btn-toggle-autosave" class="btn-small" style="background:${isAutosaveEnabled() ? '#15803d' : '#475569'};color:#fff;font-weight:700;padding:7px 10px;">
            ${isAutosaveEnabled() ? '✅ Autoguardado: ACTIVADO (cada 25s y eventos)' : '⏸️ Autoguardado: DESACTIVADO (toca para activar)'}
          </button>
          <button id="btn-save-now" class="btn-small" style="background:#0284c7;color:#fff;font-weight:700;padding:7px 10px;">
            💾 Guardar Partida Ahora
          </button>
        </div>
      </div>

      <div class="feed-card">
        <div class="feed-author">⚙️ Gestión de Partida</div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
          <button id="btn-switch-menu" class="btn" style="background:#0284c7;color:#fff;padding:8px;font-weight:700;">
            👥 Cambiar de Partida / Menú Principal
          </button>
          <button id="btn-exit-game" class="btn" style="background:#dc2626;color:#fff;padding:8px;font-weight:700;">
            🚪 Guardar y Salir del Juego
          </button>
          <button id="btn-delete-slot" class="btn" style="background:#7f1d1d;color:#fecaca;padding:7px;font-weight:700;font-size:12px;">
            🗑️ Eliminar Esta Partida Guardada
          </button>
        </div>
      </div>
    `;

    // Monitor en vivo de botones y ejes del mando mientras Ajustes está abierto
    if (container._gpLiveTimer) {
      clearInterval(container._gpLiveTimer);
      container._gpLiveTimer = null;
    }
    const liveEl = body.querySelector('#gp-live-tester');
    if (liveEl) {
      container._gpLiveTimer = setInterval(() => {
        if (container.classList.contains('hidden') || !body.contains(liveEl)) {
          clearInterval(container._gpLiveTimer);
          container._gpLiveTimer = null;
          return;
        }
        const snap = gamepadManager.getLiveSnapshot();
        if (snap.connected) {
          const btnTxt = snap.pressed.length ? snap.pressed.map((i) => gamepadManager.formatButtonLabel(i)).join(', ') : 'ninguno';
          liveEl.textContent = `🟢 Stick (${snap.axes[0].toFixed(2)}, ${snap.axes[1].toFixed(2)}) • Botones: ${btnTxt}`;
        }
      }, 140);
    }

    const btnScan = body.querySelector('#btn-gp-scan');
    if (btnScan) {
      btnScan.onclick = () => {
        gamepadManager.applyTouchStyles();
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    }
    const btnRumble = body.querySelector('#btn-gp-rumble');
    if (btnRumble) {
      btnRumble.onclick = () => {
        const ok = gamepadManager.rumble(180, 0.45, 0.7);
        btnRumble.textContent = ok ? '📳 ¡Vibrando!' : '⚠️ No soportado';
        setTimeout(() => {
          if (btnRumble) btnRumble.textContent = '📳 Probar Vibración';
        }, 1100);
      };
    }
    const profSel = body.querySelector('#gp-profile-select');
    if (profSel) {
      profSel.onchange = () => {
        gamepadManager.setProfile(profSel.value);
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    }
    const dzSlider = body.querySelector('#gp-dz-slider');
    const dzVal = body.querySelector('#gp-dz-val');
    if (dzSlider) {
      dzSlider.oninput = () => {
        const v = Number(dzSlider.value) / 100;
        if (dzVal) dzVal.textContent = `${dzSlider.value}%`;
        gamepadManager.setPref('deadzone', v);
      };
    }
    const ahChk = body.querySelector('#gp-autohide-chk');
    if (ahChk) {
      ahChk.onchange = () => gamepadManager.setPref('autoHideTouch', ahChk.checked);
    }
    const vibeChk = body.querySelector('#gp-vibe-chk');
    if (vibeChk) {
      vibeChk.onchange = () => gamepadManager.setPref('vibration', vibeChk.checked);
    }

    const opSlider = body.querySelector('#touch-op-slider');
    const opVal = body.querySelector('#touch-op-val');
    if (opSlider) {
      opSlider.oninput = () => {
        if (opVal) opVal.textContent = `${opSlider.value}%`;
        gamepadManager.setPref('touchOpacity', Number(opSlider.value) / 100);
      };
    }
    body.querySelectorAll('.touch-size-btn').forEach((btn) => {
      btn.onclick = () => {
        gamepadManager.setPref('touchSize', btn.dataset.size);
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    });
    const tmSel = body.querySelector('#touch-mode-select');
    if (tmSel) {
      tmSel.onchange = () => gamepadManager.setPref('touchMode', tmSel.value);
    }

    body.querySelectorAll('.gp-remap-btn').forEach((btn) => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        btn.textContent = '⏳ Pulsa botón...';
        gamepadManager.startRemap(act, () => {
          renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
        });
      };
    });
    const gpResetBtn = body.querySelector('#btn-gp-reset');
    if (gpResetBtn) {
      gpResetBtn.onclick = () => {
        gamepadManager.cancelRemap();
        gamepadManager.resetDefaults();
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    }

    const volSlider = body.querySelector('#music-vol-slider');
    const muteBtn = body.querySelector('#music-mute-toggle');
    if (volSlider) {
      volSlider.oninput = (e) => {
        musicEngine.unlock();
        musicEngine.setVolume(Number(e.target.value) / 100);
      };
    }
    if (muteBtn) {
      muteBtn.onclick = () => {
        musicEngine.unlock();
        const muted = musicEngine.toggleMute();
        muteBtn.textContent = muted ? '🔇 Silencio' : '🔊 Activa';
        const hudBtn = document.getElementById('btn-music');
        if (hudBtn) hudBtn.textContent = muted ? '🔇 Silencio' : '🔊 Música';
      };
    }

    const btnToggleAutosave = body.querySelector('#btn-toggle-autosave');
    if (btnToggleAutosave) {
      btnToggleAutosave.onclick = () => {
        const next = !isAutosaveEnabled();
        setAutosaveEnabled(next);
        if (next) saveGameState(state, { force: true });
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    }

    const btnSaveNow = body.querySelector('#btn-save-now');
    if (btnSaveNow) {
      btnSaveNow.onclick = () => {
        const ok = saveGameState(state, { force: true });
        const lbl = body.querySelector('#last-save-lbl');
        if (ok && lbl) lbl.textContent = formatSavedTime(state.lastSavedAt);
        btnSaveNow.textContent = ok ? '✅ ¡Partida Guardada!' : '⚠️ No se pudo guardar';
        if (onAction) onAction('saved_manual');
        setTimeout(() => {
          if (btnSaveNow) btnSaveNow.textContent = '💾 Guardar Partida Ahora';
        }, 1600);
      };
    }

    const btnSwitchMenu = body.querySelector('#btn-switch-menu');
    if (btnSwitchMenu) {
      btnSwitchMenu.onclick = () => {
        saveGameState(state, { force: true });
        onClose();
        if (onAction) onAction('return_to_menu');
      };
    }
    const btnExit = body.querySelector('#btn-exit-game');
    if (btnExit) {
      btnExit.onclick = () => {
        state.phoneTab = 'exit';
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    }
    const btnDeleteSlot = body.querySelector('#btn-delete-slot');
    if (btnDeleteSlot) {
      btnDeleteSlot.onclick = () => {
        if (confirm(`¿Deseas eliminar la partida guardada de "${playerName}"? Las demás partidas guardadas se mantendrán intactas.`)) {
          if (state.saveSlotId) deleteSavedGame(state.saveSlotId);
          onClose();
          if (onAction) onAction('return_to_menu_no_save');
        }
      };
    }

  // ==========================================
  // TAB: SOCIAL (ROLDANET)
  // ==========================================
  } else if (activeTab === 'social') {
    const posts = [...state.socialFeed].reverse();
    body.innerHTML = posts.length
      ? posts
          .map(
            (p) => `
          <div class="feed-card">
            <div class="feed-author">${p.author} <span class="badge">${p.tag}</span></div>
            <p>${p.text}</p>
          </div>`
          )
          .join('')
      : `<p class="muted">${t('no_contacts')}</p>`;

  // ==========================================
  // TAB: CONTACTOS
  // ==========================================
  } else if (activeTab === 'contacts') {
    const met = state.npcs.filter((n) => n.met);
    body.innerHTML = met.length
      ? met
          .map(
            (n) => `
          <div class="feed-card">
            <div class="feed-author">${n.flag ? n.flag + ' ' : ''}${n.name} <span class="badge">Influencia ${n.influence || 50}%</span></div>
            <p class="muted"><strong>${n.role}</strong>${n.nationality ? ` • ${n.nationality}` : ''}${n.flightStyle ? ` • Estilo: ${n.flightStyle}` : ''}</p>
          </div>`
          )
          .join('')
      : `<p class="muted">${t('no_contacts')}</p>`;

  // ==========================================
  // TAB: HITOS (MILESTONES)
  // ==========================================
  } else if (activeTab === 'milestones') {
    const buildingsHtml = state.buildings
      .filter((b) => !b.isHouseBlock)
      .map((b) => {
        const hits = b.repairHits ?? (b.status === 'normalizado' || b.status === 'intacto' ? 3 : b.status === 'averiado' ? 1 : 0);
        return `<div class="mini-row"><span>${b.name} (${hits}/3)</span><span class="status-pill status-${b.status}">${t('building_' + b.status)}</span></div>`;
      })
      .join('');

    const msHtml = milestones
      .map(
        (m) => `
        <div class="feed-card ${m.unlocked ? 'ms-unlocked' : ''}">
          <div class="feed-author">${m.name} <span class="badge">${
          m.unlocked ? t('milestone_unlocked') : t('milestone_locked')
        }</span></div>
          <p class="muted">${m.desc}</p>
        </div>`
      )
      .join('');

    body.innerHTML = `${msHtml}<hr class="sep"/><h4>Edificios y Estructuras (${state.buildings.length})</h4>${buildingsHtml}`;

  // ==========================================
  // TAB: INFORMACIÓN, AUTORÍA, LICENCIA Y DONAR
  // ==========================================
  } else if (activeTab === 'credits') {
    const c = state.credits || {};
    const sponsor = c.sponsor || {};
    const donate = c.donate || {};
    const lic = c.license || {};
    const demoStatus = getBetaDemoStatus();
    body.innerHTML = `
      <div class="feed-card" style="border-left:4px solid #ffd166;">
        <div class="feed-author">ℹ️ Acerca de — ${c.title || 'Rolda — Crónicas de Resiliencia (DEMO BETA)'} <span class="badge" style="background:#f59e0b;color:#111;">v${c.version || demoStatus.version}</span></div>
        <p class="muted" style="margin-top:4px;">${c.subtitle || 'Aventura comunitaria y resiliencia en Roldanillo'}</p>
        <div style="font-size:12px;margin-top:8px;line-height:1.68;">
          <div><strong>✍️ Autoría del Desarrollo:</strong> ${c.intellectualAuthor || 'Fabián Andreison España Vélez'}</div>
          <div><strong>🏷️ Versión Actual:</strong> v${c.version || demoStatus.version} (Edición Demo Beta)</div>
          <div><strong>📅 Fecha de Edición:</strong> ${c.releaseDate || demoStatus.releaseDateLabel}</div>
          <div><strong>⏳ Vigencia Demo Beta (${demoStatus.trialDays} días):</strong> Quedan <strong>${demoStatus.daysRemaining} día(s)</strong> (hasta el ${demoStatus.expiresLabel})</div>
          <div><strong>🤝 Patrocinador Oficial:</strong> ${sponsor.name || 'Fundación "I LOVE ROLDA" (www.iloverolda.org)'}</div>
          <div><strong>📍 Inspiración Cultural:</strong> ${c.location || 'Roldanillo, Valle del Cauca, Colombia'} (${c.year || '2026'})</div>
        </div>
      </div>

      <div class="feed-card" style="border-left:4px solid #f59e0b;background:rgba(245,158,11,0.12);">
        <div class="feed-author">💛 ${donate.title || 'Donar y Apoyar el Desarrollo'}</div>
        <p style="font-size:12px;line-height:1.5;margin-top:6px;">
          ${donate.summary || 'Este proyecto es gratuito y patrocinado por la Fundación "I LOVE ROLDA".'}
        </p>
        <p class="muted" style="font-size:11px;margin-top:4px;">
          ${donate.note || 'Los aportes fortalecen proyectos educativos y culturales en Roldanillo.'}
        </p>
        <button id="btn-donate-info" class="btn" style="width:100%;margin-top:8px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#111;font-weight:800;">
          ${donate.ctaLabel || '💛 Donar a través de Fundación "I LOVE ROLDA"'}
        </button>
        <div id="donate-details" class="hidden" style="margin-top:8px;padding:8px;border-radius:6px;background:rgba(15,23,42,0.75);font-size:11.5px;line-height:1.5;border:1px solid #f59e0b;">
          <strong>Beneficiario:</strong> ${donate.beneficiary || 'Fundación "I LOVE ROLDA"'}<br/>
          ${donate.contactHint || 'Comunícate con la Fundación "I LOVE ROLDA" en Roldanillo para donaciones directas o alianzas educativas.'}
        </div>
      </div>

      <div class="feed-card" style="border-left:4px solid #52b788;">
        <div class="feed-author">📜 ${lic.name || 'Licencia Abierta No Comercial (CC BY-NC-SA 4.0)'}</div>
        <p style="font-size:12px;line-height:1.5;margin-top:6px;">
          ${lic.summary || 'Licencia abierta: cualquiera puede compartir este juego libremente reconociendo la autoría intelectual, pero está prohibido lucrarse de él.'}
        </p>
        ${
          Array.isArray(lic.permissions)
            ? `<div style="font-size:11.5px;margin-top:6px;color:#94d2bd;">${lic.permissions.map((p) => `<div>✅ ${p}</div>`).join('')}</div>`
            : ''
        }
        ${
          Array.isArray(lic.restrictions)
            ? `<div style="font-size:11.5px;margin-top:4px;color:#ffb4a2;">${lic.restrictions.map((r) => `<div>⛔ ${r}</div>`).join('')}</div>`
            : ''
        }
      </div>

      <div class="feed-card">
        <div class="feed-author">🏛️ Patrocinio — ${sponsor.name || 'Fundación "I LOVE ROLDA"'}</div>
        <p class="muted" style="font-size:11.5px;line-height:1.5;margin-top:4px;">
          ${sponsor.description || 'Iniciativa ciudadana y cultural comprometida con el patrimonio y desarrollo de Roldanillo.'}
        </p>
      </div>

      <div class="feed-card">
        <div class="feed-author">🔒 Privacidad, Aviso Cultural y Tecnología</div>
        <p class="muted" style="font-size:11.5px;line-height:1.5;margin-top:4px;">${c.culturalNotice || ''}</p>
        <p class="muted" style="font-size:11.5px;line-height:1.5;margin-top:6px;">${c.privacy || ''}</p>
        <p class="muted" style="font-size:11px;margin-top:6px;">⚙️ ${c.tech || 'HTML5 Canvas • ES Modules • Web / Android / iOS'}</p>
      </div>
    `;

    const btnDonate = body.querySelector('#btn-donate-info');
    const donateDetails = body.querySelector('#donate-details');
    if (btnDonate && donateDetails) {
      btnDonate.onclick = () => {
        donateDetails.classList.toggle('hidden');
      };
    }

  // ==========================================
  // TAB: IDIOMA (LANGUAGE)
  // ==========================================
  } else if (activeTab === 'lang') {
    const cur = getLang();
    body.innerHTML = `<div class="lang-grid">${LANGUAGES.map(
      (l) =>
        `<button class="lang-btn ${l.code === cur ? 'active' : ''}" data-lang="${l.code}">${l.flag || ''} ${
          l.name
        }</button>`
    ).join('')}</div>`;
    body.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.onclick = () => {
        setLang(btn.dataset.lang);
        onLanguageChanged();
        renderPhoneModal(container, state, onLanguageChanged, onClose, onAction);
      };
    });

  // ==========================================
  // TAB: SALIR DEL JUEGO
  // ==========================================
  } else if (activeTab === 'exit') {
    body.innerHTML = `
      <div class="feed-card" style="border-left:4px solid #ef4444;text-align:center;padding:14px 12px;">
        <div style="font-size:34px;margin-bottom:6px;">🚪</div>
        <h3 style="margin:0 0 6px;font-size:16px;color:#ffd166;">¿Salir de Rolda?</h3>
        <p class="muted" style="font-size:12px;line-height:1.5;margin:0 0 10px;">
          Tu progreso con <strong>${playerName}</strong> (Día ${state.simDay || 1} • Credibilidad ${credibility}%) se guardará automáticamente antes de salir.
        </p>
        <div style="font-size:11px;color:#86efac;margin-bottom:12px;">
          💾 Último guardado: <strong>${formatSavedTime(state.lastSavedAt)}</strong>
        </div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <button id="btn-confirm-exit-game" class="btn" style="background:linear-gradient(135deg,#dc2626,#991b1b);color:#fff;padding:11px;font-weight:800;font-size:13.5px;border:1px solid #fca5a5;">
            🚪 Guardar y Salir del Juego
          </button>
          <button id="btn-confirm-menu" class="btn" style="background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;padding:10px;font-weight:700;font-size:13px;border:1px solid #7dd3fc;">
            🏠 Guardar e Ir al Menú de Partidas
          </button>
          <button id="btn-cancel-exit" class="btn" style="background:#334155;color:#e2e8f0;padding:9px;font-weight:700;font-size:12.5px;">
            ↩️ Cancelar y Seguir Jugando
          </button>
        </div>
      </div>
    `;

    body.querySelector('#btn-confirm-exit-game').onclick = () => {
      saveGameState(state, { force: true });
      onClose();
      if (onAction) onAction('exit_game');
    };
    body.querySelector('#btn-confirm-menu').onclick = () => {
      saveGameState(state, { force: true });
      onClose();
      if (onAction) onAction('return_to_menu');
    };
    body.querySelector('#btn-cancel-exit').onclick = () => {
      onClose();
    };
  }
}
