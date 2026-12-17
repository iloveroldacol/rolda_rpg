/**
 * ROLDA RPG2D — Control de Vigencia de Prueba Demo Beta (30 días)
 *
 * REGLA PERMANENTE HASTA VERSIÓN FINAL:
 * Aunque el juego se actualice automáticamente en Android, iOS, PC o Web,
 * esta caducidad fija de 30 días (16 de diciembre de 2026 -> 15 de enero de 2027)
 * se mantiene activa en TODAS las plataformas hasta liberar la versión final
 * (momento en el cual se cambiará IS_BETA_DEMO = false).
 */

export const IS_BETA_DEMO = true;
export const BETA_VERSION = '1.1.1-BETA';
export const BETA_RELEASE_DATE_LABEL = '16 de diciembre de 2026';
export const BETA_BUILD_ISO = '2026-12-16T00:00:00-05:00';
export const DEMO_TRIAL_DAYS = 30;
export const DEMO_EXPIRES_AT_MS = new Date(BETA_BUILD_ISO).getTime() + DEMO_TRIAL_DAYS * 24 * 60 * 60 * 1000;
export const BETA_EXPIRES_LABEL = '15 de enero de 2027';
export const UPDATE_URL = 'https://github.com/iloveroldacol/rolda_rpg/releases';
export const SPONSOR_URL = 'https://www.iloverolda.org';

// Mantener fija esta clave entre actualizaciones Beta para que nunca se reinicie la protección anti-reloj
const CLOCK_WATERMARK_KEY = 'rolda_demo_watermark_v110';

export function getBetaDemoStatus(nowMs = Date.now()) {
  if (!IS_BETA_DEMO) {
    return {
      isBeta: false,
      version: BETA_VERSION,
      releaseDateLabel: BETA_RELEASE_DATE_LABEL,
      expiresLabel: '',
      trialDays: DEMO_TRIAL_DAYS,
      daysRemaining: Infinity,
      expired: false,
      updateUrl: UPDATE_URL,
      sponsorUrl: SPONSOR_URL
    };
  }

  let effectiveNow = nowMs;
  try {
    const prev = Number(localStorage.getItem(CLOCK_WATERMARK_KEY) || '0');
    if (Number.isFinite(prev) && prev > effectiveNow) {
      // Protege contra retroceso del reloj del dispositivo para extender la demo
      effectiveNow = prev;
    } else {
      localStorage.setItem(CLOCK_WATERMARK_KEY, String(effectiveNow));
    }
  } catch {
    // ignore storage errors
  }

  const remainingMs = DEMO_EXPIRES_AT_MS - effectiveNow;
  const expired = remainingMs <= 0;
  const daysRemaining = expired ? 0 : Math.min(DEMO_TRIAL_DAYS, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));

  return {
    isBeta: true,
    version: BETA_VERSION,
    releaseDateLabel: BETA_RELEASE_DATE_LABEL,
    expiresLabel: BETA_EXPIRES_LABEL,
    trialDays: DEMO_TRIAL_DAYS,
    daysRemaining,
    expired,
    updateUrl: UPDATE_URL,
    sponsorUrl: SPONSOR_URL
  };
}

export function renderBetaExpiredLockScreen(overlayEl, status = getBetaDemoStatus()) {
  if (!overlayEl) return;
  overlayEl.classList.remove('hidden', 'intro-closing');
  overlayEl.classList.add('intro-revealed');
  overlayEl.innerHTML = `
    <div class="intro-backdrop">
      <img src="./assets/intro_cover.jpg" alt="Rolda Demo Beta" class="intro-cover-img" style="opacity:0.35;transform:none;" />
      <div class="intro-vignette"></div>
    </div>
    <div class="intro-content" style="opacity:1;transform:none;">
      <div class="intro-panel" style="max-width:520px;margin:0 auto;border-color:#ef4444;">
        <div style="font-size:44px;margin-bottom:6px;">⏳🔒</div>
        <h1 class="intro-title intro-title-sm" style="color:#f87171;">Demo Beta Expirada (v${status.version})</h1>
        <p class="intro-subtitle" style="margin:10px 0;line-height:1.6;color:#f8fafc;">
          El período de prueba de <strong>${status.trialDays} días</strong> de esta versión Demo Beta
          (edición <strong>${status.releaseDateLabel}</strong>, vigente hasta el <strong>${status.expiresLabel}</strong>) ha finalizado.
        </p>
        <p style="font-size:13px;line-height:1.55;color:#fde68a;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.4);border-radius:10px;padding:10px 12px;margin:10px 0 14px;">
          🔄 Este ejecutable ha sido desactivado automáticamente.<br/>
          Por favor descarga la nueva actualización oficial de <strong>Rolda — Crónicas de Resiliencia</strong>.
        </p>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:14px;line-height:1.5;">
          <div>✍️ <strong>Autor del Desarrollo:</strong> Fabián Andreison España Vélez</div>
          <div>🤝 <strong>Patrocinador Oficial:</strong> Fundación "I LOVE ROLDA" (www.iloverolda.org)</div>
        </div>
        <div class="intro-ready-actions" style="display:flex;flex-direction:column;gap:8px;">
          <a href="${status.updateUrl}" target="_blank" rel="noopener noreferrer" class="intro-start-btn" style="text-decoration:none;display:inline-block;">
            ⬇️ Descargar Nueva Actualización
          </a>
          <button id="btn-expired-close" type="button" class="intro-change-lang-btn" style="border-color:#ef4444;color:#fecaca;">
            🚪 Cerrar Aplicación
          </button>
        </div>
      </div>
    </div>
  `;

  const closeBtn = overlayEl.querySelector('#btn-expired-close');
  if (closeBtn) {
    closeBtn.onclick = () => {
      try {
        if (window.roldaDesktop?.quit) {
          window.roldaDesktop.quit();
          return;
        }
        if (window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.App?.exitApp) {
          window.Capacitor.Plugins.App.exitApp();
          return;
        }
        window.close();
      } catch {}
    };
  }
}
