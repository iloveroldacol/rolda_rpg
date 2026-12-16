/**
 * ROLDA RPG2D — Pantalla de Inicio Retro Pixel-Art + Múltiples Partidas Guardadas + Creador de Personaje
 * - Apertura cinematográfica con imagen pixel-art que se difumina abriendo suavemente
 * - Créditos oficiales: powered by I LOVE ROLDA FUND — www.iloverolda.org
 * - Flujo claro:
 *   1) Selección de idioma (8 idiomas) + Lista de Partidas Guardadas (con avatar, avance y estado) + Botón Nueva Partida
 *   2) Personalización de nuevo personaje: Niño o Niña, Nombre, Color de Piel, Cabello y Ropa con vista previa animada
 */

import { LANGUAGES, getLang, setLang, t } from '../engine/i18n.js';
import { drawLuciCharacter } from '../engine/characters.js';
import { EXTERIOR_WORLDS } from '../data/world.js';
import {
  DEFAULT_PLAYER_PROFILE,
  SKIN_PALETTE,
  HAIR_PALETTE,
  CLOTHES_PALETTE,
  normalizePlayerProfile,
  getSavedGameSummaries,
  deleteSavedGame,
  formatSavedTime
} from '../engine/saveSystem.js';

function escapeHtml(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function drawSavedAvatar(canvasEl, profile) {
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  const w = canvasEl.width;
  const h = canvasEl.height;
  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0ea5e9');
  bg.addColorStop(0.62, '#bae6fd');
  bg.addColorStop(0.62, '#52b788');
  bg.addColorStop(1, '#2d6a4f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  drawLuciCharacter(ctx, w / 2, h * 0.72, {
    walkPhase: 0,
    facing: 'down',
    moving: false,
    scale: 1.05,
    profile
  });
}

let activeIntroCleanup = null;

export function mountIntroScreen(
  overlayEl,
  { onLanguageSelected, onStartGame, onContinueGame, initialProfile = null, skipRevealDelay = false }
) {
  if (activeIntroCleanup) {
    activeIntroCleanup();
    activeIntroCleanup = null;
  }
  if (!overlayEl) {
    if (onStartGame) onStartGame({ ...DEFAULT_PLAYER_PROFILE });
    return;
  }

  let step = 'lang'; // 'lang' | 'customize'
  let revealed = Boolean(skipRevealDelay);
  let previewRaf = null;
  let closeTimer = null;
  let revealTimer = null;
  let userEditedName = false;

  const profile = normalizePlayerProfile(initialProfile || DEFAULT_PLAYER_PROFILE);

  const stopPreview = () => {
    if (previewRaf) {
      cancelAnimationFrame(previewRaf);
      previewRaf = null;
    }
  };

  activeIntroCleanup = () => {
    stopPreview();
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
  };

  const closeOverlay = () => {
    stopPreview();
    if (closeTimer) clearTimeout(closeTimer);
    overlayEl.classList.add('intro-closing');
    closeTimer = setTimeout(() => {
      closeTimer = null;
      overlayEl.classList.add('hidden');
    }, 520);
  };

  const startPreviewLoop = (canvasEl) => {
    stopPreview();
    if (!canvasEl) return;
    const pctx = canvasEl.getContext('2d');
    const facings = ['down', 'right', 'up', 'left'];
    const tick = (now) => {
      if (!document.body.contains(canvasEl)) {
        stopPreview();
        return;
      }
      const w = canvasEl.width;
      const h = canvasEl.height;
      pctx.clearRect(0, 0, w, h);

      // Fondo escénico mini-Rolda
      const sky = pctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0ea5e9');
      sky.addColorStop(0.58, '#bae6fd');
      sky.addColorStop(0.58, '#52b788');
      sky.addColorStop(1, '#2d6a4f');
      pctx.fillStyle = sky;
      pctx.fillRect(0, 0, w, h);

      // Montañas suaves del Valle
      pctx.fillStyle = '#40916c';
      pctx.beginPath();
      pctx.moveTo(0, h * 0.58);
      pctx.lineTo(w * 0.28, h * 0.36);
      pctx.lineTo(w * 0.62, h * 0.46);
      pctx.lineTo(w * 0.88, h * 0.32);
      pctx.lineTo(w, h * 0.58);
      pctx.closePath();
      pctx.fill();

      // Vereda de piedra
      pctx.fillStyle = '#d9ae94';
      pctx.fillRect(0, h * 0.72, w, h * 0.28);

      const phase = now * 0.008;
      const facing = facings[Math.floor(now / 1900) % facings.length];
      drawLuciCharacter(pctx, w / 2, h * 0.74, {
        walkPhase: phase,
        facing,
        moving: true,
        scale: 1.65,
        profile
      });

      previewRaf = requestAnimationFrame(tick);
    };
    previewRaf = requestAnimationFrame(tick);
  };

  const renderSwatches = (items, activeHex, groupName) =>
    items
      .map((item) => {
        const isSel = item.hex.toLowerCase() === (activeHex || '').toLowerCase();
        return `<button type="button" class="swatch-btn ${isSel ? 'selected' : ''}" data-group="${groupName}" data-hex="${item.hex}" title="${item.name}" style="background:${item.hex};"></button>`;
      })
      .join('');

  const renderPanel = () => {
    stopPreview();
    const panel = overlayEl.querySelector('#intro-panel');
    if (!panel) return;
    const curLang = getLang();
    const savedList = getSavedGameSummaries();

    if (step === 'lang') {
      const savesHtml =
        savedList.length > 0
          ? `
          <div class="saves-section">
            <div class="saves-header">
              <span>💾 Partidas Guardadas (${savedList.length})</span>
              <button type="button" id="intro-new-game-btn" class="saves-new-btn">✨ Nueva Partida</button>
            </div>
            <div class="saves-list">
              ${savedList
                .map((s) => {
                  const worldLabel = EXTERIOR_WORLDS[s.currentWorld]?.name || 'Casco Urbano de Rolda';
                  const shortWorld = worldLabel.replace('Mundo Exterior: ', '');
                  const statusBadge = s.quakeOccurred ? '🌋 Post-Sismo' : '☀️ Calma';
                  const bldgInfo =
                    s.totalKeyBuildings > 0 ? ` • 🏛️ ${s.restoredBuildings}/${s.totalKeyBuildings}` : '';
                  return `
                    <div class="save-slot-card" data-slot-id="${escapeHtml(s.slotId)}">
                      <canvas class="save-slot-avatar" width="54" height="60" data-avatar-slot="${escapeHtml(s.slotId)}"></canvas>
                      <div class="save-slot-info">
                        <div class="save-slot-title">
                          <strong>${escapeHtml(s.name)}</strong>
                          <span class="save-slot-pill">${s.gender === 'boy' ? '👦 Niño' : '👧 Niña'}</span>
                          <span class="save-slot-pill save-slot-status">${statusBadge}</span>
                        </div>
                        <div class="save-slot-meta">
                          📅 Día ${s.simDay} • ⭐ ${s.credibility}%${bldgInfo} • ${t('season_' + (s.season || 'calm'))}
                        </div>
                        <div class="save-slot-sub">
                          🌍 ${escapeHtml(shortWorld)} • 🕒 ${formatSavedTime(s.savedAt)}
                        </div>
                      </div>
                      <div class="save-slot-actions">
                        <button type="button" class="save-play-btn" data-load-slot="${escapeHtml(s.slotId)}">▶ Jugar</button>
                        <button type="button" class="save-del-btn" data-del-slot="${escapeHtml(s.slotId)}" title="Eliminar esta partida">🗑️</button>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>
          </div>`
          : '';

      panel.innerHTML = `
        <h1 class="intro-title">${t('appTitle')} <span class="intro-beta-pill">BETA</span></h1>
        <p class="intro-subtitle">${t('introSubtitle')}</p>
        <div class="intro-credits-bar">
          <span class="intro-powered">${t('introPowered')}</span>
        </div>
        ${savesHtml}
        <div class="intro-step-label">${savedList.length > 0 ? '🌐 Idioma / Crear nuevo personaje' : t('introChooseLang')}</div>
        <div class="intro-lang-grid">
          ${LANGUAGES.map(
            (l) => `
            <button class="intro-lang-btn ${l.code === curLang ? 'selected' : ''}" data-lang="${l.code}">
              <span class="intro-flag">${l.flag}</span>
              <span>${l.name}</span>
            </button>`
          ).join('')}
        </div>
      `;

      // Dibujar retratos pixel-art reales de cada personaje guardado
      panel.querySelectorAll('canvas[data-avatar-slot]').forEach((av) => {
        const match = savedList.find((s) => s.slotId === av.dataset.avatarSlot);
        if (match) drawSavedAvatar(av, match.profile);
      });

      const newBtn = panel.querySelector('#intro-new-game-btn');
      if (newBtn) {
        newBtn.onclick = () => {
          step = 'customize';
          renderPanel();
        };
      }

      panel.querySelectorAll('[data-load-slot]').forEach((btn) => {
        btn.onclick = () => {
          const slotId = btn.dataset.loadSlot;
          if (onContinueGame) onContinueGame(slotId);
          closeOverlay();
        };
      });

      panel.querySelectorAll('[data-del-slot]').forEach((btn) => {
        btn.onclick = () => {
          const slotId = btn.dataset.delSlot;
          const target = savedList.find((x) => x.slotId === slotId);
          const label = target ? `"${target.name}" (Día ${target.simDay})` : 'esta partida';
          if (confirm(`¿Eliminar la partida guardada de ${label}? Esta acción no se puede deshacer.`)) {
            deleteSavedGame(slotId);
            renderPanel();
          }
        };
      });

      panel.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.onclick = () => {
          setLang(btn.dataset.lang);
          if (onLanguageSelected) onLanguageSelected(btn.dataset.lang);
          step = 'customize';
          renderPanel();
        };
      });
    } else {
      const activeObj = LANGUAGES.find((l) => l.code === curLang) || LANGUAGES[0];
      panel.innerHTML = `
        <h1 class="intro-title intro-title-sm">${t('appTitle')} <span class="intro-beta-pill">BETA</span></h1>
        <div class="intro-step-label">2. Personaliza tu Nuevo Personaje</div>

        <div class="creator-grid">
          <div class="creator-preview-col">
            <canvas id="creator-preview-canvas" width="136" height="148" class="creator-preview-canvas"></canvas>
            <div class="creator-preview-name" id="creator-preview-name">${escapeHtml(profile.name)}</div>
            <div class="gender-toggle">
              <button type="button" class="gender-btn ${profile.gender === 'girl' ? 'active' : ''}" data-gender="girl">👧 Niña</button>
              <button type="button" class="gender-btn ${profile.gender === 'boy' ? 'active' : ''}" data-gender="boy">👦 Niño</button>
            </div>
          </div>

          <div class="creator-options-col">
            <label class="creator-field-label" for="creator-name-input">✏️ Nombre del jugador</label>
            <input
              id="creator-name-input"
              type="text"
              maxlength="16"
              class="creator-name-input"
              value="${escapeHtml(profile.name)}"
              placeholder="Escribe tu nombre..."
            />

            <div class="creator-field-label">🎨 Color de piel</div>
            <div class="swatch-row">${renderSwatches(SKIN_PALETTE, profile.skinColor, 'skin')}</div>

            <div class="creator-field-label">💇 Color de cabello</div>
            <div class="swatch-row">${renderSwatches(HAIR_PALETTE, profile.hairColor, 'hair')}</div>

            <div class="creator-field-label">👕 Color de ropa</div>
            <div class="swatch-row">${renderSwatches(CLOTHES_PALETTE, profile.clothesColor, 'clothes')}</div>
          </div>
        </div>

        <div class="intro-ready-actions">
          <button id="intro-start-btn" class="intro-start-btn">${t('introStartBtn')}</button>
          <div class="intro-secondary-row">
            <button id="intro-back-lang" class="intro-change-lang-btn">
              ${savedList.length > 0 ? `⬅ Partidas Guardadas (${savedList.length}) / Idioma` : `${t('introChangeLang')} (${activeObj.flag} ${activeObj.name})`}
            </button>
          </div>
        </div>
      `;

      const previewCanvas = panel.querySelector('#creator-preview-canvas');
      startPreviewLoop(previewCanvas);

      const nameInput = panel.querySelector('#creator-name-input');
      const previewNameEl = panel.querySelector('#creator-preview-name');
      if (nameInput) {
        nameInput.oninput = (e) => {
          userEditedName = true;
          const val = e.target.value.slice(0, 16);
          profile.name = val.trim() || (profile.gender === 'boy' ? 'Santi' : 'Luci');
          if (previewNameEl) previewNameEl.textContent = profile.name;
        };
      }

      panel.querySelectorAll('[data-gender]').forEach((btn) => {
        btn.onclick = () => {
          const nextGender = btn.dataset.gender === 'boy' ? 'boy' : 'girl';
          profile.gender = nextGender;
          if (!userEditedName || profile.name === 'Luci' || profile.name === 'Santi') {
            profile.name = nextGender === 'boy' ? 'Santi' : 'Luci';
            userEditedName = false;
          }
          renderPanel();
        };
      });

      panel.querySelectorAll('.swatch-btn').forEach((btn) => {
        btn.onclick = () => {
          const group = btn.dataset.group;
          const hex = btn.dataset.hex;
          if (group === 'skin') {
            profile.skinColor = hex;
          } else if (group === 'hair') {
            profile.hairColor = hex;
          } else if (group === 'clothes') {
            const preset = CLOTHES_PALETTE.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
            profile.clothesColor = hex;
            if (preset) {
              profile.accentColor = preset.accent;
              profile.pantsColor = preset.pants;
              profile.shoesColor = preset.shoes;
            }
          }
          panel.querySelectorAll(`.swatch-btn[data-group="${group}"]`).forEach((b) => {
            b.classList.toggle('selected', b === btn);
          });
        };
      });

      panel.querySelector('#intro-start-btn').onclick = () => {
        const finalProfile = normalizePlayerProfile(profile);
        if (onStartGame) onStartGame(finalProfile);
        closeOverlay();
      };

      panel.querySelector('#intro-back-lang').onclick = () => {
        step = 'lang';
        renderPanel();
      };
    }
  };

  overlayEl.classList.remove('hidden', 'intro-closing', 'intro-revealed');
  overlayEl.innerHTML = `
    <div class="intro-backdrop">
      <img src="./assets/intro_cover.jpg" alt="Rolda Retro Pixel Art" class="intro-cover-img" />
      <div class="intro-vignette"></div>
    </div>
    <div class="intro-content">
      <div id="intro-panel" class="intro-panel"></div>
    </div>
  `;

  renderPanel();

  if (skipRevealDelay) {
    overlayEl.classList.add('intro-revealed');
  } else {
    requestAnimationFrame(() => {
      revealTimer = setTimeout(() => {
        revealTimer = null;
        revealed = true;
        overlayEl.classList.add('intro-revealed');
      }, 120);
    });
  }

  overlayEl.onpointerdown = () => {
    if (!revealed) {
      revealed = true;
      overlayEl.classList.add('intro-revealed');
    }
  };
}
