/**
 * ROLDA RPG2D — Pantalla de Inicio Retro Pixel-Art
 * - Apertura cinematográfica con imagen pixel-art que se difumina abriendo suavemente
 * - Créditos oficiales: powered by I LOVE ROLDA FUND — www.iloverolda.org
 * - Menú sencillo en 2 pasos: 1) Selección de idioma (8 idiomas) -> 2) Iniciar Juego
 */

import { LANGUAGES, getLang, setLang, t } from '../engine/i18n.js';

export function mountIntroScreen(overlayEl, { onLanguageSelected, onStartGame }) {
  if (!overlayEl) {
    if (onStartGame) onStartGame();
    return;
  }

  let step = 'lang'; // 'lang' | 'ready'
  let revealed = false;

  const renderPanel = () => {
    const panel = overlayEl.querySelector('#intro-panel');
    if (!panel) return;
    const curLang = getLang();

    if (step === 'lang') {
      panel.innerHTML = `
        <h1 class="intro-title">${t('appTitle')} <span class="intro-beta-pill">BETA</span></h1>
        <p class="intro-subtitle">${t('introSubtitle')}</p>
        <div class="intro-credits-bar">
          <span class="intro-powered">${t('introPowered')}</span>
        </div>
        <div class="intro-step-label">${t('introChooseLang')}</div>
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

      panel.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.onclick = () => {
          setLang(btn.dataset.lang);
          if (onLanguageSelected) onLanguageSelected(btn.dataset.lang);
          step = 'ready';
          renderPanel();
        };
      });
    } else {
      const activeObj = LANGUAGES.find((l) => l.code === curLang) || LANGUAGES[0];
      panel.innerHTML = `
        <h1 class="intro-title">${t('appTitle')} <span class="intro-beta-pill">BETA</span></h1>
        <p class="intro-subtitle">${t('introSubtitle')}</p>
        <div class="intro-credits-bar">
          <span class="intro-powered">${t('introPowered')}</span>
        </div>
        <div class="intro-ready-actions">
          <button id="intro-start-btn" class="intro-start-btn">${t('introStartBtn')}</button>
          <button id="intro-back-lang" class="intro-change-lang-btn">${t('introChangeLang')} (${activeObj.flag} ${activeObj.name})</button>
        </div>
      `;

      panel.querySelector('#intro-start-btn').onclick = () => {
        if (onStartGame) onStartGame();
        overlayEl.classList.add('intro-closing');
        setTimeout(() => {
          overlayEl.classList.add('hidden');
        }, 1100);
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

  // Difuminado cinematográfico que se abre revelando la ilustración pixel-art retro
  requestAnimationFrame(() => {
    setTimeout(() => {
      revealed = true;
      overlayEl.classList.add('intro-revealed');
    }, 120);
  });

  // Permitir revelar instantáneamente si el jugador toca durante el fade inicial
  overlayEl.addEventListener('pointerdown', () => {
    if (!revealed) {
      revealed = true;
      overlayEl.classList.add('intro-revealed');
    }
  });
}
