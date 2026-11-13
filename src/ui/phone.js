import { LANGUAGES, getLang, setLang, t } from '../engine/i18n.js';
import { evaluateMilestones, computeCredibility, totalKpiPoints } from '../engine/kpis.js';
import { WORLD_WIDTH, WORLD_HEIGHT, EXTERIOR_WORLDS } from '../data/world.js';

export function renderPhoneModal(container, state, onLanguageChanged, onClose) {
  const activeTab = state.phoneTab || 'home';
  const credibility = computeCredibility(state.kpis);
  const totalPts = totalKpiPoints(state.kpis);
  const milestones = evaluateMilestones(state.buildings, state.kpis);
  const currentWorld = state.currentWorld || 'rolda_centro';
  const worldMeta = EXTERIOR_WORLDS[currentWorld] || EXTERIOR_WORLDS.rolda_centro;
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  container.innerHTML = `
    <div class="android-device">
      <!-- Botones físicos laterales simulados -->
      <div class="android-side-btn vol-up"></div>
      <div class="android-side-btn vol-down"></div>
      <div class="android-side-btn power-btn"></div>

      <!-- Barra de Estado Android (Status Bar + Cámara Punch-hole) -->
      <div class="android-status-bar">
        <div class="status-left">
          <span class="status-clock">${timeStr}</span>
          <span class="status-carrier">Rolda5G</span>
        </div>
        <div class="android-camera-hole" title="Cámara frontal"></div>
        <div class="status-right">
          <span>📶</span>
          <span>🛜</span>
          <span class="status-battery">96% 🔋</span>
        </div>
      </div>

      <!-- Cabecera de App o Widget Android -->
      <div class="android-app-bar">
        <div class="app-bar-info">
          <strong>${activeTab === 'home' ? '📱 LuciDroid OS 15' : t('phone_title')}</strong>
          <span class="phone-sub">🌍 ${worldMeta.name} • ${t('credibility')}: ${credibility}% (${totalPts}/700)</span>
        </div>
        <button id="close-phone-btn" class="android-close-pill" title="Guardar celular">✕</button>
      </div>

      <!-- Barra rápida de Apps Android -->
      <div class="phone-tabs">
        <button data-tab="home" class="${activeTab === 'home' ? 'active' : ''}">🏠 Inicio</button>
        <button data-tab="social" class="${activeTab === 'social' ? 'active' : ''}">💬 ${t('tab_social')}</button>
        <button data-tab="contacts" class="${activeTab === 'contacts' ? 'active' : ''}">👥 ${t('tab_contacts')}</button>
        <button data-tab="map" class="${activeTab === 'map' ? 'active' : ''}">🗺️ ${t('tab_map')}</button>
        <button data-tab="milestones" class="${activeTab === 'milestones' ? 'active' : ''}">🏆 ${t('tab_milestones')}</button>
        <button data-tab="updates" class="${activeTab === 'updates' ? 'active' : ''}">⬇️ ${t('tab_updates')}</button>
        <button data-tab="lang" class="${activeTab === 'lang' ? 'active' : ''}">🌐 ${t('tab_lang')}</button>
      </div>

      <!-- Pantalla principal de contenido -->
      <div class="phone-body" id="phone-body"></div>

      <!-- Barra de Navegación Inferior Android (Atrás, Home, Recientes/Salir) -->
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
    renderPhoneModal(container, state, onLanguageChanged, onClose);
  };
  container.querySelector('#android-btn-back').onclick = () => {
    if (activeTab !== 'home') {
      state.phoneTab = 'home';
      renderPhoneModal(container, state, onLanguageChanged, onClose);
    } else {
      onClose();
    }
  };

  container.querySelectorAll('.phone-tabs button').forEach((btn) => {
    btn.onclick = () => {
      state.phoneTab = btn.dataset.tab;
      renderPhoneModal(container, state, onLanguageChanged, onClose);
    };
  });

  const body = container.querySelector('#phone-body');

  if (activeTab === 'home') {
    const unlockedMs = milestones.filter((m) => m.unlocked).length;
    body.innerHTML = `
      <div class="android-weather-widget">
        <div>
          <div class="widget-temp">27°C ☀️ Roldanillo</div>
          <div class="widget-sub">Térmicas activas en Voladero Sirope • Credibilidad ${credibility}%</div>
        </div>
        <div class="widget-badge">Hitos ${unlockedMs}/5</div>
      </div>

      <div class="android-app-grid">
        <button class="android-app-icon" data-open="social">
          <span class="app-glyph" style="background:linear-gradient(135deg,#ff006e,#8338ec)">💬</span>
          <span class="app-label">RoldaNet</span>
        </button>
        <button class="android-app-icon" data-open="contacts">
          <span class="app-glyph" style="background:linear-gradient(135deg,#00b4d8,#0077b6)">👥</span>
          <span class="app-label">${t('tab_contacts')}</span>
        </button>
        <button class="android-app-icon" data-open="map">
          <span class="app-glyph" style="background:linear-gradient(135deg,#52b788,#2d6a4f)">🗺️</span>
          <span class="app-label">Rolda Maps</span>
        </button>
        <button class="android-app-icon" data-open="milestones">
          <span class="app-glyph" style="background:linear-gradient(135deg,#ffbe0b,#fb8500)">🏆</span>
          <span class="app-label">${t('tab_milestones')}</span>
        </button>
        <button class="android-app-icon" data-open="updates">
          <span class="app-glyph" style="background:linear-gradient(135deg,#3a86ff,#1d3557)">⬇️</span>
          <span class="app-label">DLC Hub</span>
        </button>
        <button class="android-app-icon" data-open="lang">
          <span class="app-glyph" style="background:linear-gradient(135deg,#e63946,#9e2a2b)">🌐</span>
          <span class="app-label">${t('tab_lang')}</span>
        </button>
      </div>

      <div class="feed-card" style="margin-top:10px">
        <div class="feed-author">🔔 Última notificación en RoldaNet <span class="badge">En vivo</span></div>
        <p class="muted">${state.socialFeed[state.socialFeed.length - 1]?.text || ''}</p>
      </div>
    `;
    body.querySelectorAll('[data-open]').forEach((btn) => {
      btn.onclick = () => {
        state.phoneTab = btn.dataset.open;
        renderPhoneModal(container, state, onLanguageChanged, onClose);
      };
    });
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
  } else if (activeTab === 'contacts') {
    const met = state.npcs.filter((n) => n.met);
    body.innerHTML = met.length
      ? met
          .map(
            (n) => `
          <div class="feed-card">
            <div class="feed-author">${n.name} <span class="badge">Influencia ${n.influence}%</span></div>
            <p class="muted">${n.role}</p>
          </div>`
          )
          .join('')
      : `<p class="muted">${t('no_contacts')}</p>`;
  } else if (activeTab === 'map') {
    body.innerHTML = `
      <canvas id="full-map-canvas" width="320" height="240" class="full-map"></canvas>
      <div class="map-legend">
        <span>🟩 Normal/Intacto</span>
        <span>🟧 Averiado</span>
        <span>🟥 Destruido</span>
        <span>🟨 Puerta/Mejorado</span>
      </div>
    `;
    const mc = body.querySelector('#full-map-canvas');
    const mctx = mc.getContext('2d');
    mctx.fillStyle = '#1b263b';
    mctx.fillRect(0, 0, mc.width, mc.height);
    const sx = mc.width / WORLD_WIDTH;
    const sy = mc.height / WORLD_HEIGHT;
    for (const b of state.buildings.filter((item) => (item.worldId || 'rolda_centro') === currentWorld)) {
      mctx.fillStyle = b.isHouseBlock
        ? '#6c757d'
        : b.status === 'destruido'
        ? '#e63946'
        : b.status === 'averiado'
        ? '#f4a261'
        : b.status === 'mejorado'
        ? '#ffd166'
        : '#52b788';
      mctx.fillRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
    }
    mctx.fillStyle = '#ff758f';
    mctx.fillRect(state.player.x * sx - 3, state.player.y * sy - 3, 6, 6);
  } else if (activeTab === 'milestones') {
    const buildingsHtml = state.buildings
      .filter((b) => !b.isHouseBlock)
      .map(
        (b) =>
          `<div class="mini-row"><span>${b.name}</span><span class="status-pill status-${b.status}">${t(
            'building_' + b.status
          )}</span></div>`
      )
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
    const cheatHtml = state.cheatUnlocked
      ? `<div class="feed-card ms-unlocked">
          <div class="feed-author">⏳ Truco: Cápsula del Tiempo (450 años)</div>
          <p class="muted">Hallada en el Obelisco intacto. Activa Turbo permanente en ambos modos.</p>
          <button id="toggle-cheat-btn" class="btn-small">${
            state.cheatActive ? '✅ Turbo Activo (Desactivar)' : 'Activar Turbo Permanente'
          }</button>
        </div>`
      : '';
    body.innerHTML = `${cheatHtml}${msHtml}<hr class="sep"/><h4>Edificios de Rolda</h4>${buildingsHtml}`;
    const cheatBtn = body.querySelector('#toggle-cheat-btn');
    if (cheatBtn) {
      cheatBtn.onclick = () => {
        state.cheatActive = !state.cheatActive;
        renderPhoneModal(container, state, onLanguageChanged, onClose);
      };
    }
  } else if (activeTab === 'updates') {
    body.innerHTML = `
      <div class="feed-card">
        <div class="feed-author">Repositorio GitHub + Registro Gratuito</div>
        <p>${t('dlc_info')}</p>
        <p class="muted">Estado local: Juego Base v0.2 (Offline Ready + 5 Mundos + Parapente)</p>
      </div>
    `;
  } else if (activeTab === 'lang') {
    const cur = getLang();
    body.innerHTML = `<div class="lang-grid">${LANGUAGES.map(
      (l) =>
        `<button class="lang-btn ${l.code === cur ? 'active' : ''}" data-lang="${l.code}">${
          l.name
        }</button>`
    ).join('')}</div>`;
    body.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.onclick = () => {
        setLang(btn.dataset.lang);
        onLanguageChanged();
        renderPhoneModal(container, state, onLanguageChanged, onClose);
      };
    });
  }
}
