/**
 * ROLDA RPG2D — Suite 100% Gráfica e Inmersiva de Minijuegos Personalizados
 * (CERO minijuegos de texto de opción múltiple)
 *
 * Incluye:
 *  - Museo Rayo (10 obras figurativas: Intaglio geométrico, Puntillismo paisaje/animal,
 *    Maderismo retratos con vetas de madera, Impresionismo paisaje/animal/persona)
 *  - Universidad (Mesa Sísmica gráfica interactiva con refuerzos diagonales)
 *  - Jardín Infantil (Armado gráfico interactivo de Mochila Segura)
 *  - Ancianato Hogar San José (Atención gráfica en sala de cuidado)
 *  - Mercado / Galería (Banda gráfica clasificadora de frutas frescas del Valle)
 *  - Alcaldía COE (Mapa táctico animado de despacho de emergencias)
 *  - Comercio Tech / Bancos (Red Solar giratoria)
 *  - Hostel Home / Restaurantes (Barra gráfica de atención bilingüe a pilotos)
 *  - Estadio Municipal (Penales Solidarios en Canvas)
 *  - Industria / Combustibles (Manómetro de Válvulas en Canvas)
 *  - Cementerio (Memoria Luminosa de Faroles)
 *  - Río Rolda / Reserva Natural (Limpieza gráfica en corriente de agua)
 */

import { t } from '../engine/i18n.js';
import { translateMinigameIntro } from '../engine/translator.js';
import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';
import { musicEngine } from '../engine/music.js';

function promoteModalToFullscreen(modalEl) {
  if (!modalEl) return;
  modalEl.classList.add('mg-fullscreen-modal');
  document.body.classList.add('in-modal-minigame');
  const box = modalEl.querySelector('.dlg-box');
  if (box) {
    box.classList.add('mg-fullscreen-box');
    box.style.maxWidth = '100vw';
    box.style.width = '100vw';
  }
  const head = modalEl.querySelector('.dlg-head');
  if (head) head.classList.add('mg-fs-head');

  const canvases = modalEl.querySelectorAll('canvas');
  canvases.forEach((cv) => {
    if (cv.dataset.fsWrapped) return;
    cv.dataset.fsWrapped = '1';
    cv.classList.add('mg-fs-canvas');
    cv.style.maxWidth = '100%';
    cv.style.maxHeight = '100%';
    cv.style.margin = '0';
    const wrap = document.createElement('div');
    wrap.className = 'mg-fs-stage';
    cv.parentNode.insertBefore(wrap, cv);
    wrap.appendChild(cv);
  });
}

function cleanupFullscreenModal(modalEl) {
  if (modalEl) {
    modalEl.classList.remove('mg-fullscreen-modal');
    modalEl.classList.add('hidden');
  }
  document.body.classList.remove('in-modal-minigame');
}

export function showMinigameInstructions(modalEl, rawCfg, onStart, onCancel) {
  const { title, icon = '🎮', goal, controls, tip } = translateMinigameIntro(rawCfg);
  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="max-width:480px;">
      <div class="dlg-head">
        <strong>${icon} ${title}</strong>
        <span class="badge">${t('instructions_badge')}</span>
      </div>
      <div style="font-size:13px;line-height:1.55;margin:10px 0;">
        <p style="margin:0 0 8px;"><strong>🎯 ${t('lbl_goal')}:</strong> ${goal}</p>
        <p style="margin:0 0 8px;"><strong>🕹️ ${t('lbl_controls')}:</strong> ${controls}</p>
        ${tip ? `<p class="muted" style="margin:0;">💡 ${tip}</p>` : ''}
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;">
        <button id="mg-start-btn" class="btn" style="flex:1;background:#10b981;color:#fff;font-weight:800;padding:10px;">${t('btn_play_now')}</button>
        <button id="mg-cancel-btn" class="btn-small" style="background:#475569;color:#fff;padding:10px 14px;">${t('btn_exit_arcade')}</button>
      </div>
    </div>
  `;
  modalEl.querySelector('#mg-start-btn').onclick = () => {
    modalEl.classList.add('hidden');
    onStart();
  };
  modalEl.querySelector('#mg-cancel-btn').onclick = () => {
    modalEl.classList.add('hidden');
    if (onCancel) onCancel();
  };
}

// ============================================================================
// 1. MUSEO RAYO — 10 Obras (Todas figurativas EXCEPTO Intaglio)
// ============================================================================
const MUSEUM_ARTWORKS = [
  { title: 'Pliegue Óptico en Carmesí', style: 'intaglio', variant: 'ribbon', seed: 1 },
  { title: 'Valle del Samán y Sol', style: 'puntillismo', variant: 'landscape', seed: 2 },
  { title: 'Retrato de Mujer en Cedro', style: 'maderismo', variant: 'portrait_woman', seed: 3 },
  { title: 'Atardecer sobre la Cordillera', style: 'impresionismo', variant: 'sunset', seed: 4 },
  { title: 'Cinta Geométrica Infinita', style: 'intaglio', variant: 'diamond', seed: 5 },
  { title: 'Guacamaya del Valle', style: 'puntillismo', variant: 'macaw', seed: 6 },
  { title: 'Retrato del Poeta en Nogal', style: 'maderismo', variant: 'portrait_elder', seed: 7 },
  { title: 'Caballo Blanco en la Pradera', style: 'impresionismo', variant: 'horse', seed: 8 },
  { title: 'Origami en Relieve Blanco', style: 'intaglio', variant: 'fold', seed: 9 },
  { title: 'Dama con Sombrilla en el Parque', style: 'impresionismo', variant: 'lady', seed: 10 }
];

function drawDotCluster(ctx, cx, cy, rx, ry, colors, count, r = 2.6, seed = 1) {
  for (let i = 0; i < count; i++) {
    const a = ((i * 137.5 + seed * 29) * Math.PI) / 180;
    const rad = Math.sqrt((i + 0.5) / count);
    const px = cx + Math.cos(a) * rx * rad;
    const py = cy + Math.sin(a) * ry * rad;
    ctx.fillStyle = colors[(i + seed) % colors.length];
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawArtworkCanvas(canvas, art) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (art.style === 'intaglio') {
    // ÚNICO estilo abstracto/geométrico: Intaglio estilo Omar Rayo (papel gofrado blanco + pliegue negro/rojo)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(22, 16, w - 44, h - 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(26, 20, w - 52, h - 40);

    if (art.variant === 'ribbon') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(46, h - 26); ctx.lineTo(w / 2, 26); ctx.lineTo(w - 46, h - 26);
      ctx.lineTo(w - 84, h - 26); ctx.lineTo(w / 2, 68); ctx.lineTo(84, h - 26);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(w / 2 - 44, h / 2 + 16); ctx.lineTo(w / 2, h / 2 - 20);
      ctx.lineTo(w / 2 + 44, h / 2 + 16); ctx.lineTo(w / 2, h / 2 + 50);
      ctx.closePath(); ctx.fill();
    } else if (art.variant === 'diamond') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 14;
      ctx.strokeRect(w / 2 - 64, 34, 128, 122);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(w / 2, 32); ctx.lineTo(w / 2 + 64, h / 2);
      ctx.lineTo(w / 2, h - 32); ctx.lineTo(w / 2 - 64, h / 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(w / 2, 58); ctx.lineTo(w / 2 + 36, h / 2);
      ctx.lineTo(w / 2, h - 58); ctx.lineTo(w / 2 - 36, h / 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.fillRect(w / 2 - 14, h / 2 - 14, 28, 28);
    } else {
      // Origami plegado en alto relieve
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(56, 40); ctx.lineTo(w - 56, 40); ctx.lineTo(w / 2, h - 32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(64, 46); ctx.lineTo(w / 2, 92); ctx.lineTo(w / 2, h - 36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(w - 64, 46); ctx.lineTo(w / 2, 92); ctx.lineTo(w / 2, h - 36); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w / 2, 42); ctx.lineTo(w / 2, h - 32); ctx.stroke();
    }
    return;
  }

  if (art.style === 'puntillismo') {
    // Obra FIGURATIVA hecha 100% con puntos de color puro
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, w, h);

    if (art.variant === 'landscape') {
      // Paisaje: cielo azul punteado, sol dorado, montañas verdes, río azul y gran Samán
      for (let y = 8; y < 95; y += 7) {
        for (let x = 8; x < w - 8; x += 7) {
          ctx.fillStyle = (x + y) % 14 === 0 ? '#7dd3fc' : '#38bdf8';
          ctx.beginPath(); ctx.arc(x + (y % 3), y, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Sol punteado arriba a la derecha
      drawDotCluster(ctx, w - 64, 42, 24, 24, ['#facc15', '#fde047', '#f59e0b'], 95, 2.6, 2);
      // Montañas verdes en puntos
      for (let x = 6; x < w - 6; x += 6) {
        const peak = 92 - Math.sin((x / w) * Math.PI * 2.2) * 26 - Math.cos((x / w) * Math.PI) * 10;
        for (let y = peak; y < 126; y += 6) {
          ctx.fillStyle = (x + y) % 12 === 0 ? '#15803d' : '#22c55e';
          ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Pradera y río azul ondulante en puntos
      for (let y = 126; y < h - 6; y += 6) {
        const riverCenter = w * 0.55 + Math.sin(y * 0.08) * 34;
        for (let x = 6; x < w - 6; x += 6) {
          const isRiver = Math.abs(x - riverCenter) < 22;
          ctx.fillStyle = isRiver
            ? (x % 12 === 0 ? '#0284c7' : '#38bdf8')
            : (x + y) % 12 === 0 ? '#84cc16' : '#4ade80';
          ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Árbol Samán a la izquierda hecho de puntos marrones y verdes
      drawDotCluster(ctx, 84, 134, 8, 28, ['#78350f', '#92400e'], 45, 2.6, 3);
      drawDotCluster(ctx, 84, 96, 44, 26, ['#166534', '#22c55e', '#facc15'], 165, 2.7, 5);
    } else {
      // Animal figurativo en puntillismo: Guacamaya roja/amarilla/azul sobre rama
      for (let y = 8; y < h - 8; y += 8) {
        for (let x = 8; x < w - 8; x += 8) {
          ctx.fillStyle = (x + y) % 16 === 0 ? '#bbf7d0' : '#dcfce7';
          ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Rama marrón en puntos
      for (let x = 35; x < w - 35; x += 6) {
        drawDotCluster(ctx, x, 142 + Math.sin(x * 0.02) * 5, 5, 5, ['#78350f', '#92400e'], 4, 2.6, x);
      }
      // Cola larga azul y roja
      drawDotCluster(ctx, 118, 146, 14, 34, ['#2563eb', '#0284c7', '#ef4444'], 95, 2.6, 7);
      // Cuerpo y pecho rojo escarlata
      drawDotCluster(ctx, 152, 108, 30, 42, ['#dc2626', '#ef4444', '#f97316'], 170, 2.7, 4);
      // Ala dorada y azul
      drawDotCluster(ctx, 136, 112, 22, 28, ['#facc15', '#eab308', '#2563eb'], 110, 2.7, 9);
      // Cabeza roja + mejilla blanca + pico curvo + ojo
      drawDotCluster(ctx, 174, 62, 22, 20, ['#dc2626', '#ef4444'], 90, 2.6, 6);
      drawDotCluster(ctx, 182, 62, 10, 8, ['#ffffff', '#fef9c3'], 28, 2.4, 2);
      drawDotCluster(ctx, 198, 66, 12, 8, ['#1e293b', '#475569'], 30, 2.5, 3);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(182, 60, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }

  if (art.style === 'maderismo') {
    // MADERISMO: Retrato humano tallado con textura y vetas orgánicas de madera
    // Fondo de tablones con vetas
    const plankCols = ['#5c2e0e', '#6f3812', '#7c4016', '#5a2b0c', '#6b3610'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = plankCols[i % plankCols.length];
      ctx.fillRect(i * (w / 6), 0, w / 6 + 1, h);
      ctx.strokeStyle = 'rgba(28, 12, 2, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(i * (w / 6), 0); ctx.lineTo(i * (w / 6), h); ctx.stroke();
      for (let v = 0; v < 4; v++) {
        ctx.strokeStyle = 'rgba(30, 14, 4, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const vx = i * (w / 6) + 8 + v * 12;
        ctx.moveTo(vx, 0);
        ctx.bezierCurveTo(vx + 5, h * 0.33, vx - 5, h * 0.66, vx + 2, h);
        ctx.stroke();
      }
    }

    const cx = w / 2;
    const isWoman = art.variant === 'portrait_woman';

    // Hombros y cuello tallados en madera media
    ctx.fillStyle = '#9a5822';
    ctx.beginPath();
    ctx.ellipse(cx, h + 6, 78, 46, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#b87333';
    ctx.fillRect(cx - 16, 126, 32, 30);

    // Cabello tallado en madera oscura con vetas curvas
    ctx.fillStyle = '#3b1d0a';
    if (isWoman) {
      ctx.beginPath();
      ctx.ellipse(cx, 84, 54, 62, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sombrero/cabello del poeta
      ctx.beginPath();
      ctx.ellipse(cx, 54, 48, 28, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(cx - 56, 48, 112, 8);
    }

    // Rostro esculpido en cedro claro con anillos de veta de madera
    ctx.fillStyle = '#d99b52';
    ctx.beginPath();
    ctx.ellipse(cx, 88, 38, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    // Plano sombreado lateral tallado a gubia
    ctx.fillStyle = 'rgba(120, 53, 15, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 14, 90, 24, 44, 0, -Math.PI / 2, Math.PI / 2);
    ctx.fill();

    // Vetas concéntricas y líneas de madera recorriendo el rostro (firma del Maderismo)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, 88, 38, 48, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(92, 43, 10, 0.45)';
    ctx.lineWidth = 1.4;
    for (let g = -36; g <= 36; g += 7) {
      ctx.beginPath();
      ctx.moveTo(cx + g, 36);
      ctx.bezierCurveTo(cx + g + 8, 72, cx + g - 6, 108, cx + g + 3, 142);
      ctx.stroke();
    }
    // Nudo natural de madera en la mejilla
    ctx.beginPath();
    ctx.ellipse(cx - 18, 98, 6, 10, 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Rasgos faciales tallados claramente identificables (cejas, ojos, nariz, labios y barba si es poeta)
    ctx.strokeStyle = '#3b1d0a';
    ctx.lineWidth = 2.4;
    // Cejas
    ctx.beginPath();
    ctx.moveTo(cx - 24, 72); ctx.quadraticCurveTo(cx - 14, 67, cx - 5, 72);
    ctx.moveTo(cx + 5, 72); ctx.quadraticCurveTo(cx + 14, 67, cx + 24, 72);
    ctx.stroke();
    // Ojos expresivos
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(cx - 14, 80, 7, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 14, 80, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#291204';
    ctx.beginPath();
    ctx.arc(cx - 14, 80, 3, 0, Math.PI * 2);
    ctx.arc(cx + 14, 80, 3, 0, Math.PI * 2);
    ctx.fill();
    // Nariz tallada
    ctx.beginPath();
    ctx.moveTo(cx, 78); ctx.lineTo(cx - 4, 98); ctx.lineTo(cx + 5, 98);
    ctx.stroke();
    // Labios
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.ellipse(cx, 112, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!isWoman) {
      // Barba tallada en madera oscura con vetas
      ctx.fillStyle = '#4a240c';
      ctx.beginPath();
      ctx.arc(cx, 114, 28, 0.15, Math.PI - 0.15);
      ctx.fill();
      ctx.strokeStyle = '#d99b52';
      ctx.lineWidth = 1.2;
      for (let bx = cx - 18; bx <= cx + 18; bx += 6) {
        ctx.beginPath(); ctx.moveTo(bx, 118); ctx.lineTo(bx, 138); ctx.stroke();
      }
    }
    return;
  }

  // IMPRESIONISMO: Escenas figurativas claramente reconocibles con pinceladas suaves y luminosas
  const dab = (x, y, rx, ry, ang, col) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (art.variant === 'sunset') {
    // Paisaje: Atardecer sobre montañas y lago reflejado
    const sky = ctx.createLinearGradient(0, 0, 0, 115);
    sky.addColorStop(0, '#c084fc');
    sky.addColorStop(0.55, '#fb923c');
    sky.addColorStop(1, '#fef08a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 115);
    for (let i = 0; i < 45; i++) {
      dab((i * 39) % w, (i * 23) % 95, 22, 6, (i % 3 - 1) * 0.12, i % 2 === 0 ? 'rgba(254,240,138,0.45)' : 'rgba(244,114,182,0.35)');
    }
    // Sol luminoso
    dab(w * 0.52, 82, 24, 24, 0, '#fef08a');
    dab(w * 0.52, 82, 16, 16, 0, '#ffffff');
    // Cordillera violeta/verde
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.moveTo(0, 116); ctx.lineTo(65, 64); ctx.lineTo(135, 98); ctx.lineTo(225, 58); ctx.lineTo(w, 102); ctx.lineTo(w, 116);
    ctx.closePath(); ctx.fill();
    // Lago reflejando pinceladas de luz cálida
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 116, w, h - 116);
    for (let y = 122; y < h - 6; y += 8) {
      for (let x = 14; x < w - 14; x += 26) {
        const nearSun = Math.abs(x - w * 0.52) < 48;
        dab(x, y, 16, 3.5, 0, nearSun ? 'rgba(253,224,71,0.75)' : 'rgba(147,197,253,0.45)');
      }
    }
  } else if (art.variant === 'horse') {
    // Animal figurativo: Caballo blanco en pradera soleada con pinceladas impresionistas
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 0, w, 92);
    for (let i = 0; i < 28; i++) dab((i * 47) % w, (i * 19) % 85, 24, 7, 0.08, 'rgba(255,255,255,0.48)');
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, 92, w, h - 92);
    for (let i = 0; i < 65; i++) {
      dab((i * 31) % w, 96 + (i * 17) % 88, 18, 5, -0.1, i % 3 === 0 ? 'rgba(250,204,21,0.45)' : 'rgba(21,128,61,0.42)');
    }
    // Silueta clara de caballo blanco en el centro
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(162, 152, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
    // Patas
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(126, 118, 8, 34); ctx.fillRect(140, 120, 8, 32);
    ctx.fillRect(178, 118, 8, 34); ctx.fillRect(190, 120, 8, 32);
    // Cuerpo y cola
    dab(160, 108, 42, 20, -0.05, '#ffffff');
    dab(115, 114, 10, 22, 0.3, '#e2e8f0');
    // Cuello y cabeza del caballo
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(186, 104); ctx.lineTo(206, 62); ctx.lineTo(220, 68); ctx.lineTo(202, 112); ctx.closePath(); ctx.fill();
    dab(222, 68, 16, 9, 0.25, '#ffffff');
    dab(202, 80, 6, 16, -0.3, '#cbd5e1'); // crin
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(220, 64, 2.2, 0, Math.PI * 2); ctx.fill();
  } else {
    // Persona figurativa: Dama con sombrilla en parque florido (estilo Monet)
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(0, 0, w, 102);
    for (let i = 0; i < 32; i++) dab((i * 41) % w, (i * 23) % 92, 26, 8, 0.1, 'rgba(255,255,255,0.55)');
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, 102, w, h - 102);
    for (let i = 0; i < 55; i++) {
      dab((i * 29) % w, 108 + (i * 19) % 76, 12, 5, 0.1, i % 4 === 0 ? '#f472b6' : i % 4 === 1 ? '#fde047' : '#15803d');
    }
    // Sombrilla abierta pastel
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath(); ctx.arc(166, 64, 42, Math.PI, 0); ctx.closePath(); ctx.fill();
    dab(156, 52, 20, 8, -0.2, 'rgba(255,255,255,0.5)');
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(166, 64); ctx.lineTo(166, 108); ctx.stroke();
    // Vestido vaporoso blanco/celeste y figura femenina
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(156, 96); ctx.lineTo(174, 96); ctx.lineTo(194, 166); ctx.lineTo(132, 166); ctx.closePath(); ctx.fill();
    dab(164, 138, 22, 10, 0.15, 'rgba(186,230,253,0.65)');
    // Cabeza con sombrero
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(164, 82, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.ellipse(164, 75, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const MUSEUM_STYLE_OPTIONS = [
  { key: 'intaglio', label: '◼️ Intaglio' },
  { key: 'puntillismo', label: '🔵 Puntillismo' },
  { key: 'maderismo', label: '🪵 Maderismo' },
  { key: 'impresionismo', label: '🌅 Impresionismo' }
];

function runMuseumGame(modalEl, building, onComplete) {
  let idx = 0;
  let correct = 0;
  let deck = shuffleArray(MUSEUM_ARTWORKS);

  const render = (feedback = '') => {
    if (idx >= deck.length) {
      const won = correct >= 7;
      modalEl.innerHTML = `
        <div class="dlg-box" style="max-width:460px;text-align:center;">
          <h3>🎨 Curaduría Museo Rayo Completada</h3>
          <p style="font-size:15px;">Aciertos: <strong>${correct} / 10</strong></p>
          <p class="muted">${won ? '¡Excelente ojo artístico! Has restaurado ⅓ de la galería del Museo Rayo.' : 'Necesitas al menos 7/10 aciertos para completar la curaduría.'}</p>
          <button id="mg-done" class="btn" style="background:${won ? '#10b981' : '#f59e0b'};color:#111;font-weight:800;width:100%;margin-top:10px;">
            ${won ? '🏆 Reclamar Reparación (+⅓)' : '🔄 Reintentar'}
          </button>
        </div>
      `;
      modalEl.querySelector('#mg-done').onclick = () => {
        if (won) { modalEl.classList.add('hidden'); onComplete({ won: true, score: correct }); }
        else { idx = 0; correct = 0; deck = shuffleArray(MUSEUM_ARTWORKS); render(); }
      };
      return;
    }

    const art = deck[idx];
    const shuffledBtns = shuffleArray(MUSEUM_STYLE_OPTIONS);
    modalEl.classList.remove('hidden');
    modalEl.innerHTML = `
      <div class="dlg-box" style="max-width:520px;">
        <div class="dlg-head">
          <strong>🎨 Museo Rayo — Obra ${idx + 1} / 10</strong>
          <span class="badge">Aciertos: ${correct}</span>
        </div>
        <p class="muted" style="margin:4px 0 8px;">Obra en exhibición: <strong>"${art.title}"</strong></p>
        <div style="display:flex;justify-content:center;background:#1e293b;padding:10px;border-radius:8px;border:4px solid #78350f;">
          <canvas id="art-canvas" width="320" height="186" style="border-radius:4px;"></canvas>
        </div>
        ${feedback ? `<p style="text-align:center;font-weight:700;margin:8px 0 4px;color:#ffd166;">${feedback}</p>` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
          ${shuffledBtns.map((opt) => `<button class="opt-btn" data-style="${opt.key}">${opt.label}</button>`).join('')}
        </div>
        <button id="mg-exit" class="btn-small" style="margin-top:10px;">Salir del Museo</button>
      </div>
    `;
    drawArtworkCanvas(modalEl.querySelector('#art-canvas'), art);
    modalEl.querySelector('#mg-exit').onclick = () => { modalEl.classList.add('hidden'); onComplete({ won: false, exited: true }); };
    modalEl.querySelectorAll('[data-style]').forEach((btn) => {
      btn.onclick = () => {
        const ok = btn.dataset.style === art.style;
        if (ok) correct++;
        idx++;
        render(ok ? '✅ ¡Correcto!' : `❌ Era ${art.style.toUpperCase()}`);
      };
    });
  };
  render();
}

// ============================================================================
// 2. INGENIERÍA SISMORRESISTENTE (Canvas Gráfico con Mesa Sísmica)
// ============================================================================
function runEngineeringGame(modalEl, building, onComplete) {
  const braced = [false, false, false];
  let testing = false;
  let testTimer = 0;
  let rafId = null;
  const sparks = [];
  let engMood = 'work';

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="text-align:center;">
      <div class="dlg-head"><strong>🏗️ ${building.name} — Laboratorio de Mesa Sísmica</strong><span class="badge" id="eng-st">0/3 Pisos</span></div>
      <canvas id="eng-canvas" width="640" height="380" style="background:#0f172a;cursor:pointer;"></canvas>
      <div class="mg-fs-footer">
        <p id="eng-fb" class="mg-fs-fb">🔧 Toca los 3 pisos de la maqueta para soldar diagonales antisísmicas y luego activa la Mesa Sísmica.</p>
        <button id="eng-test" class="btn" style="background:#0284c7;color:#fff;font-weight:800;padding:8px 14px;">⚡ Activar Mesa Sísmica</button>
        <button id="mg-exit" class="btn-small">✕ Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#eng-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#eng-st');
  const fbEl = modalEl.querySelector('#eng-fb');
  const floorRects = [
    { idx: 0, x: 210, y: 238, w: 220, h: 66 },
    { idx: 1, x: 210, y: 172, w: 220, h: 66 },
    { idx: 2, x: 210, y: 106, w: 220, h: 66 }
  ];

  let last = performance.now();
  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let sway = 0;
    if (testing) {
      testTimer += dt;
      sway = Math.sin(testTimer * 36) * (braced.every(Boolean) ? 5 : 22);
      if (testTimer > 1.7) {
        cancelAnimationFrame(rafId);
        onComplete({ won: true });
        return;
      }
    }

    // Fondo detallado de Laboratorio Universitario de Ingeniería Civil
    const bg = cx.createLinearGradient(0, 0, 0, 380);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.7, '#1e293b');
    bg.addColorStop(1, '#334155');
    cx.fillStyle = bg;
    cx.fillRect(0, 0, 640, 380);

    // Ventana al campus y planos azules colgados
    cx.fillStyle = '#1d4ed8';
    cx.fillRect(28, 36, 134, 86);
    cx.strokeStyle = 'rgba(255,255,255,0.45)';
    cx.lineWidth = 1;
    for (let g = 46; g < 118; g += 14) { cx.beginPath(); cx.moveTo(32, g); cx.lineTo(158, g); cx.stroke(); }
    cx.fillStyle = '#e0f2fe'; cx.font = 'bold 9px monospace'; cx.textAlign = 'center';
    cx.fillText('PLANO SISMORRESISTENTE', 95, 52);

    // Sismógrafo vivo en tiempo real (arriba derecha)
    cx.fillStyle = '#020617';
    cx.fillRect(472, 36, 140, 86);
    cx.strokeStyle = testing ? '#ef4444' : '#38bdf8';
    cx.lineWidth = 2;
    cx.strokeRect(472, 36, 140, 86);
    cx.strokeStyle = testing ? '#facc15' : '#22c55e';
    cx.beginPath();
    for (let x = 0; x < 132; x += 4) {
      const amp = testing ? 24 : 3;
      const py = 80 + Math.sin(now * 0.02 + x * 0.35) * amp;
      if (x === 0) cx.moveTo(476 + x, py);
      else cx.lineTo(476 + x, py);
    }
    cx.stroke();
    cx.fillStyle = '#94a3b8'; cx.font = 'bold 9px monospace';
    cx.fillText(testing ? '⚡ SISMO ACTIVO' : 'SISMÓGRAFO LISTO', 542, 50);

    // Piso y mesa sísmica con pistones hidráulicos
    cx.fillStyle = '#475569';
    cx.fillRect(0, 326, 640, 54);
    cx.fillStyle = '#64748b';
    cx.fillRect(140 + sway, 304, 360, 24);
    cx.fillStyle = '#f59e0b';
    cx.fillRect(156 + sway, 324, 328, 7);

    // Maqueta estructural de 3 pisos + techo
    for (const fl of floorRects) {
      const off = sway * (1 + fl.idx * 0.45);
      cx.fillStyle = braced[fl.idx] ? 'rgba(16,185,129,0.24)' : 'rgba(245,158,11,0.18)';
      cx.fillRect(fl.x + off, fl.y, fl.w, fl.h);
      cx.strokeStyle = braced[fl.idx] ? '#34d399' : '#f59e0b';
      cx.lineWidth = 3.5;
      cx.strokeRect(fl.x + off, fl.y, fl.w, fl.h);
      if (braced[fl.idx]) {
        cx.strokeStyle = '#10b981';
        cx.lineWidth = 5;
        cx.beginPath();
        cx.moveTo(fl.x + off + 6, fl.y + 6); cx.lineTo(fl.x + off + fl.w - 6, fl.y + fl.h - 6);
        cx.moveTo(fl.x + off + fl.w - 6, fl.y + 6); cx.lineTo(fl.x + off + 6, fl.y + fl.h - 6);
        cx.stroke();
        cx.fillStyle = '#86efac'; cx.font = 'bold 11px monospace'; cx.textAlign = 'center';
        cx.fillText(`✅ Piso ${fl.idx + 1} Reforzado`, fl.x + off + fl.w / 2, fl.y + 38);
      } else {
        cx.fillStyle = '#ffd166';
        cx.font = 'bold 12px monospace';
        cx.textAlign = 'center';
        cx.fillText(`🔧 Piso ${fl.idx + 1}: Toca para soldar X`, fl.x + off + fl.w / 2, fl.y + 38);
      }
    }

    // Luci y el Profesor de Ingeniería observando y reaccionando a cada lado
    drawLuciCharacter(cx, 88, 320, { facing: 'right', walkPhase: now * 0.008, moving: testing, scale: 1.25 });
    drawNpcCharacter(cx, { id: 'prof_ing', shirt: '#0284c7', hair: '#475569', roaming: false }, 548, 320, now * 0.006);
    cx.font = '18px sans-serif'; cx.textAlign = 'center';
    cx.fillText(testing ? '🤩🏆' : engMood === 'weld' ? '⚡👷' : '📐', 548, 276);
    cx.fillStyle = '#ffd166'; cx.font = 'bold 10px monospace';
    cx.fillText('Ing. Civil', 548, 348);

    // Chispas de soldadura
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 260 * dt; sp.life -= dt;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      cx.fillStyle = sp.col;
      cx.fillRect(sp.x, sp.y, 4, 4);
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  c.onclick = (e) => {
    if (testing) return;
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 640;
    const my = ((e.clientY - rect.top) / rect.height) * 380;
    for (const fl of floorRects) {
      if (mx >= fl.x && mx <= fl.x + fl.w && my >= fl.y && my <= fl.y + fl.h) {
        braced[fl.idx] = true;
        engMood = 'weld';
        for (let k = 0; k < 20; k++) {
          sparks.push({ x: fl.x + fl.w / 2, y: fl.y + fl.h / 2, vx: (Math.random() - 0.5) * 180, vy: -40 - Math.random() * 120, life: 0.55, col: k % 2 ? '#fde047' : '#38bdf8' });
        }
        stEl.textContent = `${braced.filter(Boolean).length}/3 Pisos`;
        fbEl.textContent = `✅ Refuerzo diagonal soldado en Piso ${fl.idx + 1}. ¡Chispas y estructura firme!`;
      }
    }
  };
  modalEl.querySelector('#eng-test').onclick = () => {
    if (!braced.every(Boolean)) {
      fbEl.textContent = '⚠️ Refuerza los 3 pisos antes de activar el sismo.';
      return;
    }
    testing = true;
    fbEl.textContent = '🌋 ¡Estructura sismorresistente superando la prueba con éxito!';
  };
  modalEl.querySelector('#mg-exit').onclick = () => { cancelAnimationFrame(rafId); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// 3. JARDÍN INFANTIL — Aula Viva + Armado de Mochila Segura (640x380 animado)
// ============================================================================
function runKindergartenPackGame(modalEl, building, onComplete) {
  const items = [
    { id: 'water', emoji: '💧', label: 'Agua', safe: true, x: 112, y: 120, packed: false },
    { id: 'torch', emoji: '🔦', label: 'Linterna', safe: true, x: 112, y: 245, packed: false },
    { id: 'whistle', emoji: '📣', label: 'Silbato', safe: true, x: 528, y: 120, packed: false },
    { id: 'teddy', emoji: '🧸', label: 'Peluche', safe: true, x: 528, y: 245, packed: false },
    { id: 'fire', emoji: '🔥', label: 'Fósforos', safe: false, x: 244, y: 84, packed: false },
    { id: 'glass', emoji: '🧪', label: 'Vidrio', safe: false, x: 396, y: 84, packed: false }
  ];
  let packedCount = 0;
  let mood = 'happy';
  let moodTimer = 0;
  let rafId = null;

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="text-align:center;">
      <div class="dlg-head"><strong>🎒 ${building.name} — Mochila Segura Infantil</strong><span class="badge" id="kg-st">0/4 Listos</span></div>
      <canvas id="kg-canvas" width="640" height="380" style="background:#fef3c7;cursor:pointer;"></canvas>
      <div class="mg-fs-footer">
        <p id="kg-fb" class="mg-fs-fb">🎒 Toca los 4 objetos SEGUROS para empacarlos en la mochila de emergencia junto a los niños.</p>
        <button id="mg-exit" class="btn-small">✕ Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#kg-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#kg-st');
  const fbEl = modalEl.querySelector('#kg-fb');

  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    if (moodTimer > 0) moodTimer -= 0.016; else mood = 'happy';

    // Aula colorida del Jardín Infantil con ventanal y nubes
    cx.fillStyle = '#fef3c7'; cx.fillRect(0, 0, 640, 290);
    cx.fillStyle = '#fde68a'; cx.fillRect(0, 290, 640, 90);
    // Ventanal con cielo y nubes en movimiento
    cx.fillStyle = '#7dd3fc'; cx.fillRect(195, 16, 250, 52);
    cx.fillStyle = '#ffffff';
    const clX = 205 + ((now * 0.02) % 210);
    cx.beginPath(); cx.ellipse(clX, 38, 22, 8, 0, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = '#d97706'; cx.lineWidth = 3; cx.strokeRect(195, 16, 250, 52);

    // Banderines de colores arriba
    const flags = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'];
    for (let i = 0; i < 16; i++) {
      cx.fillStyle = flags[i % flags.length];
      cx.beginPath(); cx.moveTo(i * 40, 0); cx.lineTo(i * 40 + 20, 18); cx.lineTo(i * 40 + 40, 0); cx.closePath(); cx.fill();
    }

    // Mochila animada en el centro
    const bounce = Math.sin(now * 0.006) * 4;
    cx.fillStyle = '#e63946';
    cx.beginPath(); cx.roundRect(252, 140 + bounce, 136, 146, 22); cx.fill();
    cx.fillStyle = '#b91c1c';
    cx.beginPath(); cx.roundRect(272, 204 + bounce, 96, 62, 12); cx.fill();
    cx.strokeStyle = '#7f1d1d'; cx.lineWidth = 6;
    cx.beginPath(); cx.arc(320, 140 + bounce, 26, Math.PI, 0); cx.stroke();
    cx.fillStyle = '#ffffff'; cx.font = 'bold 14px monospace'; cx.textAlign = 'center';
    cx.fillText(`MOCHILA ${packedCount}/4`, 320, 182 + bounce);

    // Niños y maestra reaccionando abajo
    drawNpcCharacter(cx, { id: 'profe_kg', shirt: '#ec4899', hair: '#3b2416', roaming: false }, 186, 338, now * 0.007);
    drawNpcCharacter(cx, { id: 'kid_1', shirt: '#38bdf8', hair: '#1c1917', roaming: false }, 445, 342, now * 0.009);
    drawNpcCharacter(cx, { id: 'kid_2', shirt: '#22c55e', hair: '#451a03', roaming: false }, 495, 342, now * 0.009 + 1);
    cx.font = '18px sans-serif'; cx.textAlign = 'center';
    cx.fillText(mood === 'warn' ? '🙅‍♀️⚠️' : mood === 'cheer' ? '🎉😄' : '😊', 186, 294);
    cx.fillText(mood === 'warn' ? '😮' : '👏', 470, 298);

    // Objetos flotando suavemente
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.packed) continue;
      const fy = it.y + Math.sin(now * 0.004 + i) * 5;
      cx.fillStyle = '#ffffff';
      cx.beginPath(); cx.arc(it.x, fy, 40, 0, Math.PI * 2); cx.fill();
      cx.strokeStyle = '#d97706'; cx.lineWidth = 3; cx.stroke();
      cx.font = '32px sans-serif'; cx.textAlign = 'center';
      cx.fillText(it.emoji, it.x, fy + 8);
      cx.fillStyle = '#0f172a'; cx.font = 'bold 11px monospace';
      cx.fillText(it.label, it.x, fy + 30);
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  c.onclick = (e) => {
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 640;
    const my = ((e.clientY - rect.top) / rect.height) * 380;
    for (const it of items) {
      if (!it.packed && Math.hypot(mx - it.x, my - it.y) < 44) {
        if (it.safe) {
          it.packed = true;
          packedCount++;
          mood = 'cheer'; moodTimer = 1.1;
          stEl.textContent = `${packedCount}/4 Listos`;
          fbEl.textContent = `✅ ¡${it.label} guardado en la mochila! Los niños aplauden.`;
          if (packedCount >= 4) {
            setTimeout(() => { cancelAnimationFrame(rafId); onComplete({ won: true }); }, 500);
          }
        } else {
          mood = 'warn'; moodTimer = 1.2;
          fbEl.textContent = `⚠️ ¡Cuidado! ${it.label} es peligroso para la mochila infantil.`;
        }
        break;
      }
    }
  };
  modalEl.querySelector('#mg-exit').onclick = () => { cancelAnimationFrame(rafId); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// 4. ANCIANATO — Sala Viva de Cuidado con Jardín y Abuelos Reaccionando (640x380)
// ============================================================================
function runNursingHomeGame(modalEl, building, onComplete) {
  const residents = [
    { name: 'Don Arturo', x: 145, y: 175, need: 'meds', icon: '💊', shirt: '#1d4ed8', done: false },
    { name: 'Doña Carmen', x: 320, y: 175, need: 'water', icon: '🥛', shirt: '#db2777', done: false },
    { name: 'Don Luis', x: 495, y: 175, need: 'blanket', icon: '🧣', shirt: '#047857', done: false }
  ];
  const tray = [
    { id: 'meds', icon: '💊', label: 'Medicina', x: 165, y: 318 },
    { id: 'water', icon: '🥛', label: 'Agua Fresca', x: 320, y: 318 },
    { id: 'blanket', icon: '🧣', label: 'Abrigo', x: 475, y: 318 }
  ];
  let selectedTool = null;
  let rafId = null;

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="text-align:center;">
      <div class="dlg-head"><strong>❤️ ${building.name} — Ronda de Cuidado</strong><span class="badge" id="nh-st">0/3 Atendidos</span></div>
      <canvas id="nh-canvas" width="640" height="380" style="background:#fefce8;cursor:pointer;"></canvas>
      <div class="mg-fs-footer">
        <p id="nh-fb" class="mg-fs-fb">❤️ 1) Toca un elemento en la bandeja inferior • 2) Entrégalo al residente que lo necesita.</p>
        <button id="mg-exit" class="btn-small">✕ Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#nh-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#nh-st');
  const fbEl = modalEl.querySelector('#nh-fb');

  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    // Salón soleado con ventanal al jardín verde de Roldanillo
    cx.fillStyle = '#fefce8'; cx.fillRect(0, 0, 640, 254);
    cx.fillStyle = '#bae6fd'; cx.fillRect(36, 16, 568, 66);
    cx.fillStyle = '#4ade80'; cx.fillRect(36, 62, 568, 20);
    // Nubes y pájaros pasando por la ventana
    cx.fillStyle = '#ffffff';
    cx.beginPath(); cx.ellipse(80 + ((now * 0.018) % 500), 38, 28, 9, 0, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = '#92400e'; cx.lineWidth = 3; cx.strokeRect(36, 16, 568, 66);

    // Mesa de enfermería inferior
    cx.fillStyle = '#cbd5e1'; cx.fillRect(0, 254, 640, 126);
    cx.fillStyle = '#94a3b8'; cx.fillRect(0, 254, 640, 6);

    for (let i = 0; i < residents.length; i++) {
      const r = residents[i];
      const rock = Math.sin(now * 0.003 + i) * 3;
      // Sillón acogedor
      cx.fillStyle = '#8d5b4c';
      cx.beginPath(); cx.roundRect(r.x - 42, r.y + 8, 84, 42, 10); cx.fill();
      drawNpcCharacter(cx, { id: `res_${i}`, shirt: r.done ? '#10b981' : r.shirt, hair: '#e5e7eb', roaming: false }, r.x + rock, r.y + 20, r.done ? now * 0.01 : 0);

      // Globo de necesidad animado
      const gy = r.y - 54 + Math.sin(now * 0.005 + i) * 3;
      cx.fillStyle = r.done ? '#dcfce7' : '#ffffff';
      cx.beginPath(); cx.arc(r.x + 32, gy, 24, 0, Math.PI * 2); cx.fill();
      cx.strokeStyle = r.done ? '#10b981' : '#f59e0b'; cx.lineWidth = 2.6; cx.stroke();
      cx.font = '24px sans-serif'; cx.textAlign = 'center';
      cx.fillText(r.done ? '💚' : r.icon, r.x + 32, gy + 8);

      cx.fillStyle = '#1e293b'; cx.font = 'bold 12px monospace';
      cx.fillText(r.name, r.x, r.y + 66);
    }

    // Enfermera Luci acompañando
    drawLuciCharacter(cx, 54, 232, { facing: 'right', walkPhase: now * 0.006, moving: Boolean(selectedTool), carrying: Boolean(selectedTool), scale: 1.15 });

    for (const t of tray) {
      const sel = selectedTool === t.id;
      cx.fillStyle = sel ? '#fef08a' : '#ffffff';
      cx.beginPath(); cx.roundRect(t.x - 62, t.y - 36, 124, 72, 12); cx.fill();
      cx.strokeStyle = sel ? '#10b981' : '#475569'; cx.lineWidth = sel ? 4 : 2; cx.stroke();
      cx.font = '28px sans-serif'; cx.textAlign = 'center';
      cx.fillText(t.icon, t.x, t.y - 2);
      cx.fillStyle = '#0f172a'; cx.font = 'bold 11.5px monospace';
      cx.fillText(t.label, t.x, t.y + 22);
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  c.onclick = (e) => {
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 640;
    const my = ((e.clientY - rect.top) / rect.height) * 380;

    for (const t of tray) {
      if (Math.abs(mx - t.x) < 64 && Math.abs(my - t.y) < 38) {
        selectedTool = t.id;
        fbEl.textContent = `📋 Seleccionado: ${t.icon} ${t.label} — ahora toca al residente indicado.`;
        return;
      }
    }
    if (!selectedTool) return;
    for (const r of residents) {
      if (!r.done && Math.hypot(mx - r.x, my - r.y) < 64) {
        if (r.need === selectedTool) {
          r.done = true;
          selectedTool = null;
          const cnt = residents.filter((x) => x.done).length;
          stEl.textContent = `${cnt}/3 Atendidos`;
          fbEl.textContent = `✅ ¡${r.name} sonríe agradecido por tu cuidado!`;
          if (cnt >= 3) setTimeout(() => { cancelAnimationFrame(rafId); onComplete({ won: true }); }, 550);
        } else {
          fbEl.textContent = `⚠️ ${r.name} necesita ${r.icon}, elige el ítem correcto en la bandeja.`;
        }
        return;
      }
    }
  };
  modalEl.querySelector('#mg-exit').onclick = () => { cancelAnimationFrame(rafId); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// 5. MERCADO / GALERÍA — Galería Campesina Animada (640x380 con vendedores)
// ============================================================================
function runMarketSorterGame(modalEl, building, onComplete) {
  let collected = 0;
  let rafId = null;
  let vendorMood = 'idle';
  let moodTimer = 0;
  const freshIcons = ['🍌', '🍊', '🍉', '🥑', '🍍', '🥭'];
  const badIcons = ['🧱', '🪲', '🗑️'];
  const items = [];
  for (let i = 0; i < 14; i++) {
    const isFresh = i % 3 !== 1;
    items.push({
      x: -i * 92,
      y: 158 + (i % 3) * 64,
      isFresh,
      icon: isFresh ? freshIcons[i % freshIcons.length] : badIcons[i % badIcons.length],
      speed: 96 + (i % 3) * 18,
      taken: false
    });
  }

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="text-align:center;">
      <div class="dlg-head"><strong>🧺 ${building.name} — Abasto Campesino</strong><span class="badge" id="mk-st">0/6 Frutas</span></div>
      <canvas id="mk-canvas" width="640" height="380" style="background:#78350f;cursor:pointer;"></canvas>
      <div class="mg-fs-footer">
        <p id="mk-fb" class="mg-fs-fb">🍌 Toca las frutas frescas del Valle (🍌🍊🍉🥑🍍🥭) en las bandas transportadoras. ¡Evita cascajo y plagas!</p>
        <button id="mg-exit" class="btn-small">✕ Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#mk-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#mk-st');
  const fbEl = modalEl.querySelector('#mk-fb');
  let lastT = performance.now();

  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (moodTimer > 0) moodTimer -= dt; else vendorMood = 'idle';

    // Techo de galería campesina + toldo rayado + comerciantes reaccionando
    cx.fillStyle = '#fef3c7'; cx.fillRect(0, 0, 640, 118);
    for (let i = 0; i < 16; i++) {
      cx.fillStyle = i % 2 === 0 ? '#dc2626' : '#ffffff';
      cx.fillRect(i * 40, 0, 40, 26);
    }
    drawNpcCharacter(cx, { id: 'vend_1', shirt: '#16a34a', hair: '#292524', roaming: false }, 150, 96, now * 0.007);
    drawNpcCharacter(cx, { id: 'vend_2', shirt: '#ea580c', hair: '#451a03', roaming: false }, 490, 96, now * 0.007 + 2);
    drawLuciCharacter(cx, 320, 96, { facing: 'down', walkPhase: now * 0.006, carrying: collected > 0, scale: 1.15 });
    cx.font = '18px sans-serif'; cx.textAlign = 'center';
    cx.fillText(vendorMood === 'good' ? '🤩👏' : vendorMood === 'bad' ? '😖' : '🧺', 150, 52);
    cx.fillText(vendorMood === 'good' ? '✨' : '🍎', 490, 52);

    // 3 bandas transportadoras de madera y rodillos animados
    cx.fillStyle = '#78350f'; cx.fillRect(0, 118, 640, 262);
    const beltOff = (now * 0.08) % 32;
    for (let row = 0; row < 3; row++) {
      const by = 132 + row * 64;
      cx.fillStyle = '#92400e'; cx.fillRect(0, by, 640, 48);
      cx.fillStyle = 'rgba(254, 240, 138, 0.16)';
      for (let rx = -32 + beltOff; rx < 640; rx += 32) cx.fillRect(rx, by, 6, 48);
    }

    cx.font = '34px sans-serif'; cx.textAlign = 'center';
    for (const it of items) {
      if (it.taken) continue;
      it.x += it.speed * dt;
      if (it.x > 675) it.x = -45;
      cx.fillText(it.icon, it.x, it.y + 10);
    }
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
  const stop = () => { if (rafId) cancelAnimationFrame(rafId); };

  c.onclick = (e) => {
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 640;
    const my = ((e.clientY - rect.top) / rect.height) * 380;
    for (const it of items) {
      if (!it.taken && Math.hypot(mx - it.x, my - it.y) < 34) {
        if (it.isFresh) {
          it.taken = true;
          collected++;
          vendorMood = 'good'; moodTimer = 0.9;
          stEl.textContent = `${collected}/6 Frutas`;
          fbEl.textContent = `✅ ¡${it.icon} seleccionada para la canasta solidaria de Roldanillo!`;
          if (collected >= 6) { stop(); onComplete({ won: true }); }
        } else {
          vendorMood = 'bad'; moodTimer = 1.0;
          fbEl.textContent = '⚠️ ¡Eso no es alimento fresco! Déjalo pasar.';
        }
        break;
      }
    }
  };
  modalEl.querySelector('#mg-exit').onclick = () => { stop(); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// 6. ALCALDÍA — Entrega de Mercados y Ayuda Humanitaria (Detallado + Protestas)
// ============================================================================
function drawDetailedAidPerson(ctx, x, y, opts = {}) {
  const {
    shirt = '#38bdf8',
    pants = '#1e293b',
    hair = '#2b1b17',
    skin = '#d4955a',
    walk = 0,
    isOfficial = false,
    isSuspicious = false,
    carryingBox = false,
    protesting = false
  } = opts;

  ctx.save();
  const jumpY = protesting ? -Math.abs(Math.sin(walk * 2.2)) * 7 : 0;
  ctx.translate(Math.round(x), Math.round(y + jumpY));

  // Sombra en el piso
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 17 - jumpY, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(walk) * 3;
  // Piernas y zapatos
  ctx.fillStyle = pants;
  ctx.fillRect(-5, 6, 4, 9 + stride * 0.4);
  ctx.fillRect(1, 6, 4, 9 - stride * 0.4);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-6, 14, 5, 3);
  ctx.fillRect(1, 14, 5, 3);

  if (isSuspicious) {
    // Funcionario NO autorizado: gabardina larga oscura, cuello subido, sombrero bajo, gafas oscuras y postura sigilosa
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-10, -8, 20, 18); // gabardina larga sospechosa
    ctx.fillStyle = '#111827';
    ctx.fillRect(-10, -10, 5, 6); // cuello levantado
    ctx.fillRect(5, -10, 5, 6);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-2, -6, 4, 10); // corbata roja
    // Saco vacío sospechoso en mano izquierda para robar ayudas
    ctx.fillStyle = '#a16207';
    ctx.beginPath(); ctx.ellipse(-14, 3, 6, 8, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText('$', -14, 5);
  } else {
    // Torso / Chaleco oficial o camisa casual
    ctx.fillStyle = shirt;
    ctx.fillRect(-8, -7, 16, 14);
    if (isOfficial) {
      // Chaleco institucional azul con franja reflectiva amarilla "ALCALDÍA"
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-8, 1, 16, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -6, 8, 5);
    }
  }

  // Brazos (alzados protestando, sosteniendo caja de mercado o caminando)
  ctx.fillStyle = isSuspicious ? '#1f2937' : shirt;
  if (protesting) {
    ctx.fillRect(-12, -16, 4, 11);
    ctx.fillRect(8, -16, 4, 11);
    ctx.fillStyle = skin;
    ctx.fillRect(-12, -19, 4, 4);
    ctx.fillRect(8, -19, 4, 4);
  } else {
    ctx.fillRect(-11, -6, 3.5, 10);
    ctx.fillRect(7.5, -6, 3.5, 10);
    ctx.fillStyle = skin;
    ctx.fillRect(-11, 3, 3.5, 3);
    ctx.fillRect(7.5, 3, 3.5, 3);
  }

  // Cabeza y rostro detallado
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
  ctx.fill();

  if (isSuspicious) {
    // Sombrero fedora oscuro calado + gafas negras + mirada de reojo
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-11, -20, 22, 3);
    ctx.fillRect(-7, -26, 14, 6);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-7, -21, 14, 1.5);
    // Gafas oscuras sospechosas
    ctx.fillStyle = '#000000';
    ctx.fillRect(-6, -16, 5.2, 3.5);
    ctx.fillRect(0.8, -16, 5.2, 3.5);
    ctx.fillRect(-1, -15, 2, 1.2);
  } else {
    // Cabello natural + ojos + expresión (enojada si protesta, normal si espera)
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -16.5, 7.5, Math.PI, 0);
    ctx.fill();
    if (isOfficial) {
      // Gorra institucional azul
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-8, -22, 16, 4);
      ctx.fillRect(-10, -19, 12, 2);
    }
    ctx.fillStyle = '#111827';
    ctx.fillRect(-3.5, -15, 2, 2);
    ctx.fillRect(1.8, -15, 2, 2);
    if (protesting) {
      // Boca abierta gritando protesta
      ctx.fillStyle = '#991b1b';
      ctx.beginPath(); ctx.arc(0, -10.5, 2.2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(-2, -10.5, 4, 1.2);
    }
  }

  // Caja de mercado humanitario (con verduras/arroz asomándose) si lleva entrega
  if (carryingBox) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-10, -4, 20, 12);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-10, -4, 20, 12);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(-7, -7, 6, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(1, -7, 6, 4);
  }

  ctx.restore();
}

function runCivicCoeMapGame(modalEl, building, onComplete) {
  let delivered = 0;
  const goal = 10;
  let stolen = 0;
  const maxStolen = 3;
  let blockedCount = 0;
  let rafId = null;
  let flashRed = 0;
  let protestTimer = 0;
  let lost = false;

  const officials = [
    { id: 0, name: 'Ana', baseX: 76, baseY: 156, x: 76, y: 156, state: 'idle', carry: false, shirt: '#0284c7', hair: '#3b2416' },
    { id: 1, name: 'Carlos', baseX: 164, baseY: 156, x: 164, y: 156, state: 'idle', carry: false, shirt: '#0d9488', hair: '#1e293b' },
    { id: 2, name: 'Sofía', baseX: 252, baseY: 156, x: 252, y: 156, state: 'idle', carry: false, shirt: '#2563eb', hair: '#78350f' }
  ];

  const citizenPalette = [
    { shirt: '#f4a261', hair: '#2b1b17' },
    { shirt: '#e76f51', hair: '#4a2800' },
    { shirt: '#2a9d8f', hair: '#111827' },
    { shirt: '#8338ec', hair: '#6c3c18' },
    { shirt: '#ec4899', hair: '#2b1b17' },
    { shirt: '#457b9d', hair: '#334155' }
  ];
  let queueCount = 10;

  const corruptGroups = [];
  let corruptSpawnTimer = 2.6;

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="max-width:540px;text-align:center;">
      <div class="dlg-head">
        <strong>🏛️ ${building.name} — Entrega de Ayudas</strong>
        <span class="badge" id="aid-st">📦 0/${goal} | 🚨 Robos: 0/${maxStolen}</span>
      </div>
      <canvas id="aid-canvas" width="480" height="295" style="background:#cbd5e1;border-radius:8px;border:2px solid #38bdf8;margin:8px 0;cursor:pointer;max-width:100%;"></canvas>
      <p id="aid-fb" style="color:#ffd166;font-weight:700;min-height:20px;margin:4px 0 8px;font-size:12px;">
        Toca a tus 3 funcionarios (chaleco azul) para entregar mercados • ¡Toca al funcionario sospechoso (🕵️ gabardina y sombrero) para bloquearlo!
      </p>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button id="aid-retry" class="btn hidden" style="background:#f59e0b;color:#111;font-weight:800;">🔄 Reintentar</button>
        <button id="mg-exit" class="btn-small">Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#aid-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#aid-st');
  const fbEl = modalEl.querySelector('#aid-fb');
  const retryBtn = modalEl.querySelector('#aid-retry');

  const updateBadge = () => {
    stEl.textContent = `📦 ${delivered}/${goal} | 🛡️ Bloq: ${blockedCount} | 🚨 Robos: ${stolen}/${maxStolen}`;
  };

  const spawnCorruptGroup = () => {
    const friendsCount = 2 + (Math.random() < 0.5 ? 1 : 0);
    const friendColors = ['#60a5fa', '#fb923c', '#34d399', '#c084fc'];
    const friends = Array.from({ length: friendsCount }, (_, i) => ({
      shirt: friendColors[(i + Math.floor(Math.random() * 4)) % friendColors.length],
      hair: i % 2 === 0 ? '#2b1b17' : '#78350f'
    }));
    corruptGroups.push({
      x: 454,
      y: 252,
      targetX: 365 + (Math.random() - 0.5) * 65,
      targetY: 82,
      speed: 44 + delivered * 2.4,
      friends,
      state: 'sneaking',
      retreatTimer: 0
    });
  };

  const resetGame = () => {
    delivered = 0; stolen = 0; blockedCount = 0; queueCount = goal; lost = false; flashRed = 0; protestTimer = 0;
    corruptGroups.length = 0;
    corruptSpawnTimer = 2.4;
    officials.forEach((o) => { o.x = o.baseX; o.y = o.baseY; o.state = 'idle'; o.carry = false; });
    retryBtn.classList.add('hidden');
    fbEl.textContent = '¡Coordina a tus 3 funcionarios y bloquea a los sospechosos antes de llegar a la estantería!';
    updateBadge();
  };

  let lastT = performance.now();
  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (flashRed > 0) flashRed = Math.max(0, flashRed - dt);
    if (protestTimer > 0) protestTimer = Math.max(0, protestTimer - dt);

    if (!lost) {
      for (const off of officials) {
        if (off.state === 'to_shelf') {
          off.y -= 122 * dt;
          if (off.y <= 88) { off.y = 88; off.carry = true; off.state = 'to_citizen'; }
        } else if (off.state === 'to_citizen') {
          off.y += 126 * dt;
          if (off.y >= 216) {
            off.y = 216; off.carry = false; off.state = 'returning';
            delivered++;
            queueCount = Math.max(0, queueCount - 1);
            updateBadge();
            fbEl.textContent = `✅ ${off.name} entregó un mercado humanitario a la fila ciudadana (${delivered}/${goal})`;
            if (delivered >= goal) {
              cancelAnimationFrame(rafId);
              modalEl.classList.add('hidden');
              onComplete({ won: true, score: delivered });
              return;
            }
          }
        } else if (off.state === 'returning') {
          off.y -= 130 * dt;
          if (off.y <= off.baseY) { off.y = off.baseY; off.state = 'idle'; }
        }
      }

      corruptSpawnTimer -= dt;
      if (corruptSpawnTimer <= 0 && corruptGroups.filter((g) => g.state === 'sneaking').length < 2) {
        spawnCorruptGroup();
        corruptSpawnTimer = Math.max(2.7, 4.4 - delivered * 0.14);
      }

      for (let i = corruptGroups.length - 1; i >= 0; i--) {
        const g = corruptGroups[i];
        if (g.state === 'sneaking') {
          const dx = g.targetX - g.x;
          const dy = g.targetY - g.y;
          const d = Math.hypot(dx, dy);
          if (d < 10) {
            g.state = 'stole';
            g.retreatTimer = 1.2;
            stolen++;
            flashRed = 0.45;
            protestTimer = 2.8; // ¡LA FILA CIUDADANA PROTESTA INMEDIATAMENTE!
            updateBadge();
            fbEl.textContent = `📢 ¡LA FILA PROTESTA! Un funcionario sospechoso desvió ayudas para sus amigos (${stolen}/${maxStolen})`;
            if (stolen >= maxStolen) {
              lost = true;
              fbEl.textContent = '❌ Se desviaron demasiadas donaciones. Pulsa Reintentar para proteger la estantería.';
              retryBtn.classList.remove('hidden');
            }
          } else {
            g.x += (dx / d) * g.speed * dt;
            g.y += (dy / d) * g.speed * dt;
          }
        } else {
          g.x += 175 * dt;
          g.retreatTimer -= dt;
          if (g.retreatTimer <= 0 || g.x > 540) corruptGroups.splice(i, 1);
        }
      }
    }

    // --- PISO DE BALDOSA DE LA ALCALDÍA ---
    cx.fillStyle = '#e2e8f0';
    cx.fillRect(0, 0, 480, 295);
    cx.strokeStyle = '#cbd5e1'; cx.lineWidth = 1;
    for (let gx = 0; gx < 480; gx += 32) { cx.beginPath(); cx.moveTo(gx, 68); cx.lineTo(gx, 295); cx.stroke(); }
    for (let gy = 68; gy < 295; gy += 32) { cx.beginPath(); cx.moveTo(0, gy); cx.lineTo(480, gy); cx.stroke(); }

    // 1. ESTANTERÍA DE MADERA CON CAJAS DE MERCADOS DETALLADAS
    cx.fillStyle = '#5c3317';
    cx.fillRect(12, 8, 456, 62);
    cx.fillStyle = '#7c4722';
    cx.fillRect(18, 14, 444, 24);
    cx.fillRect(18, 42, 444, 22);
    // Cajas de mercados con frutas/arroz asomándose
    for (let bx = 26; bx < 438; bx += 42) {
      cx.fillStyle = '#d97706';
      cx.fillRect(bx, 18, 32, 18);
      cx.strokeStyle = '#451a03'; cx.lineWidth = 1.2; cx.strokeRect(bx, 18, 32, 18);
      cx.fillStyle = '#22c55e'; cx.fillRect(bx + 4, 15, 9, 4);
      cx.fillStyle = '#ef4444'; cx.fillRect(bx + 17, 15, 9, 4);
      cx.fillStyle = '#fef3c7'; cx.font = 'bold 6.5px monospace'; cx.textAlign = 'center';
      cx.fillText('MERCADO', bx + 16, 30);

      cx.fillStyle = '#f59e0b';
      cx.fillRect(bx + 2, 45, 28, 16);
      cx.strokeRect(bx + 2, 45, 28, 16);
      cx.fillStyle = '#451a03'; cx.fillText('ARROZ', bx + 16, 56);
    }
    cx.fillStyle = 'rgba(15,23,42,0.88)';
    cx.fillRect(126, 1, 228, 15);
    cx.fillStyle = '#ffd166'; cx.font = 'bold 9.5px monospace'; cx.textAlign = 'center';
    cx.fillText('📦 ESTANTERÍA DE AYUDAS HUMANITARIAS', 240, 11.5);

    // Mostrador de atención y cordón de la fila ciudadana
    cx.fillStyle = '#94a3b8';
    cx.fillRect(14, 200, 286, 8);
    cx.strokeStyle = '#dc2626'; cx.setLineDash([6, 4]); cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(312, 74); cx.lineTo(312, 286); cx.stroke();
    cx.setLineDash([]);
    cx.fillStyle = '#991b1b'; cx.font = 'bold 8.5px monospace'; cx.textAlign = 'center';
    cx.fillText('⚠️ PASILLO RESTRINGIDO', 395, 286);

    // 2. FILA CIUDADANA (con protesta animada y pancartas si hubo robo!)
    const isProtesting = protestTimer > 0;
    const visQ = Math.min(7, queueCount);
    for (let q = 0; q < visQ; q++) {
      const qx = 40 + q * 39;
      const qy = 248;
      const cp = citizenPalette[q % citizenPalette.length];
      drawDetailedAidPerson(ctx_alias(cx), qx, qy, {
        shirt: cp.shirt,
        hair: cp.hair,
        walk: now * 0.012 + q,
        protesting: isProtesting
      });
    }
    if (isProtesting) {
      // Pancartas y globos de protesta sobre la fila ciudadana
      const slogans = ['📢 ¡JUSTICIA!', '✊ ¡NO AL ROBO!', '😠 ¡DEVUELVAN!'];
      for (let s = 0; s < 3; s++) {
        const sx = 64 + s * 92;
        const sy = 204 + Math.sin(now * 0.02 + s) * 3;
        cx.fillStyle = '#fef08a';
        cx.fillRect(sx - 38, sy - 14, 76, 16);
        cx.strokeStyle = '#dc2626'; cx.lineWidth = 1.5; cx.strokeRect(sx - 38, sy - 14, 76, 16);
        cx.fillStyle = '#991b1b'; cx.font = 'bold 8.5px monospace'; cx.textAlign = 'center';
        cx.fillText(slogans[s], sx, sy - 3);
      }
    }
    cx.fillStyle = '#1e293b'; cx.font = 'bold 9.5px monospace'; cx.textAlign = 'left';
    cx.fillText(isProtesting ? '📢 ¡LA COMUNIDAD PROTESTA POR EL DESVÍO!' : `👥 FILA CIUDADANA (${queueCount} familias esperando)`, 18, 286);

    // 3. LOS 3 FUNCIONARIOS HONESTOS (chaleco institucional azul)
    for (const off of officials) {
      if (off.state === 'idle' && !lost) {
        cx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        cx.beginPath(); cx.arc(off.x, off.y, 26, 0, Math.PI * 2); cx.fill();
        cx.strokeStyle = '#10b981'; cx.lineWidth = 2; cx.stroke();
      }
      drawDetailedAidPerson(cx, off.x, off.y, {
        shirt: off.shirt,
        hair: off.hair,
        walk: off.state === 'idle' ? 0 : now * 0.015,
        isOfficial: true,
        carryingBox: off.carry
      });
      cx.fillStyle = '#0f172a'; cx.font = 'bold 8.5px monospace'; cx.textAlign = 'center';
      cx.fillText(off.state === 'idle' ? `${off.name} [ENTREGAR]` : off.name, off.x, off.y + 27);
    }

    // 4. FUNCIONARIOS SOSPECHOSOS + SU FILA CORTA DE AMIGOS NORMALES DETRÁS
    for (const g of corruptGroups) {
      // Amigos detrás del funcionario corrupto: gente común con ropa cotidiana normal (NO sospechosos)
      for (let f = g.friends.length; f >= 1; f--) {
        const fr = g.friends[f - 1];
        const fx = g.x + f * 20;
        const fy = g.y + f * 15;
        drawDetailedAidPerson(cx, fx, fy, {
          shirt: fr.shirt,
          hair: fr.hair,
          walk: now * 0.012 + f,
          carryingBox: g.state === 'stole'
        });
      }
      // Funcionario NO autorizado: muy sospechoso (gabardina, sombrero fedora, gafas negras, saco)
      drawDetailedAidPerson(cx, g.x, g.y, {
        walk: now * 0.014,
        isSuspicious: true,
        carryingBox: g.state === 'stole'
      });

      if (g.state === 'sneaking') {
        const pulse = Math.floor(now / 170) % 2 === 0;
        cx.fillStyle = pulse ? '#dc2626' : '#7f1d1d';
        cx.fillRect(g.x - 44, g.y - 44, 88, 16);
        cx.fillStyle = '#ffffff'; cx.font = 'bold 8.5px monospace'; cx.textAlign = 'center';
        cx.fillText('🕵️ ¡BLOQUEAR!', g.x, g.y - 33);
      } else if (g.state === 'blocked') {
        cx.fillStyle = '#15803d';
        cx.fillRect(g.x - 42, g.y - 42, 84, 15);
        cx.fillStyle = '#ffffff'; cx.font = 'bold 9px monospace'; cx.textAlign = 'center';
        cx.fillText('🛡️ BLOQUEADO', g.x, g.y - 31);
      }
    }

    if (flashRed > 0) {
      cx.fillStyle = `rgba(220, 38, 38, ${flashRed * 0.6})`;
      cx.fillRect(0, 0, 480, 295);
    }

    rafId = requestAnimationFrame(tick);
  };
  const ctx_alias = (x) => x;
  rafId = requestAnimationFrame(tick);
  const stop = () => { if (rafId) cancelAnimationFrame(rafId); };

  c.onclick = (e) => {
    if (lost) return;
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 480;
    const my = ((e.clientY - rect.top) / rect.height) * 295;

    for (const g of corruptGroups) {
      if (g.state === 'sneaking' && Math.hypot(mx - g.x, my - g.y) < 44) {
        g.state = 'blocked';
        g.retreatTimer = 0.9;
        blockedCount++;
        updateBadge();
        fbEl.textContent = '🛡️ ¡Funcionario sospechoso bloqueado! Donaciones protegidas para la comunidad.';
        return;
      }
    }
    for (const off of officials) {
      if (off.state === 'idle' && Math.hypot(mx - off.x, my - off.y) < 38) {
        off.state = 'to_shelf';
        fbEl.textContent = `📦 ${off.name} recoge un mercado de la estantería para la fila...`;
        return;
      }
    }
  };

  retryBtn.onclick = resetGame;
  modalEl.querySelector('#mg-exit').onclick = () => { stop(); modalEl.classList.add('hidden'); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// 7. RESTAURANTES — Menús y Guías Turísticas según la Nacionalidad del Piloto
// ============================================================================
const RESTAURANT_PILOT_CATALOG = [
  { flag: '🇦🇪', country: 'Emiratos Árabes', name: 'Tariq', shirt: '#0f766e', hair: '#0f172a', want: 'halal', ask: 'Menú Halal AR' },
  { flag: '🇨🇦', country: 'Canadá', name: 'Liam', shirt: '#dc2626', hair: '#5c3a21', want: 'en_menu', ask: 'Menu EN & Map' },
  { flag: '🇺🇸', country: 'EEUU', name: 'Sarah', shirt: '#2563eb', hair: '#92400e', want: 'en_menu', ask: 'Menu EN & Map' },
  { flag: '🇬🇧', country: 'Inglaterra', name: 'Emma', shirt: '#6366f1', hair: '#78350f', want: 'en_menu', ask: 'Menu EN & Tea' },
  { flag: '🇮🇹', country: 'Italia', name: 'Marco', shirt: '#15803d', hair: '#111827', want: 'med_menu', ask: 'Menú Med. IT' },
  { flag: '🇬🇷', country: 'Grecia', name: 'Nikos', shirt: '#0284c7', hair: '#1e293b', want: 'med_menu', ask: 'Menú Med. GR' },
  { flag: '🇵🇱', country: 'Polonia', name: 'Zofia', shirt: '#ec4899', hair: '#d4a373', want: 'nordic_guide', ask: 'Guía Vuelo PL' },
  { flag: '🇫🇮', country: 'Finlandia', name: 'Mikko', shirt: '#0ea5e9', hair: '#eab308', want: 'nordic_guide', ask: 'Guía Valle FI' },
  { flag: '🇸🇪', country: 'Suecia', name: 'Astrid', shirt: '#eab308', hair: '#fde047', want: 'nordic_guide', ask: 'Guía Valle SV' },
  { flag: '🇧🇷', country: 'Brasil', name: 'Lucas', shirt: '#16a34a', hair: '#1e293b', want: 'latam_tour', ask: 'Tour & Sancocho' },
  { flag: '🇪🇸', country: 'España', name: 'Mateo', shirt: '#f97316', hair: '#3b2416', want: 'latam_tour', ask: 'Ruta Café ES' }
];

const RESTAURANT_COUNTER_ITEMS = [
  { id: 'halal', icon: '🥙', label: 'Menú Halal', sub: '🇦🇪 Sin cerdo / AR', color: '#0f766e' },
  { id: 'en_menu', icon: '🥗', label: 'Menú Inglés', sub: '🇨🇦🇺🇸🇬🇧 EN/ES', color: '#2563eb' },
  { id: 'med_menu', icon: '🫒', label: 'Menú Medit.', sub: '🇮🇹🇬🇷 Pasta/Ens.', color: '#15803d' },
  { id: 'nordic_guide', icon: '🗺️', label: 'Guía Nórd/PL', sub: '🇵🇱🇫🇮🇸🇪 Turismo', color: '#7c3aed' },
  { id: 'latam_tour', icon: '☕', label: 'Menú & Ruta', sub: '🇧🇷🇪🇸 Café/Valle', color: '#c2410c' }
];

function runHospitalityGame(modalEl, building, onComplete) {
  // Selecciona 4 pilotos de categorías distintas para garantizar variedad de nacionalidades y menús
  const byWant = {};
  for (const p of shuffleArray(RESTAURANT_PILOT_CATALOG)) {
    if (!byWant[p.want]) byWant[p.want] = p;
  }
  const chosenPilots = shuffleArray(Object.values(byWant)).slice(0, 4).map((p, i) => ({
    ...p,
    x: 68 + i * 114,
    y: 112,
    done: false
  }));

  const tray = RESTAURANT_COUNTER_ITEMS.map((item, i) => ({
    ...item,
    x: 54 + i * 93,
    y: 234
  }));

  let sel = null;

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="max-width:540px;text-align:center;">
      <div class="dlg-head">
        <strong>🍽️ ${building.name} — Menús y Turismo por Nacionalidad</strong>
        <span class="badge" id="ho-st">0/4 Pilotos</span>
      </div>
      <canvas id="ho-canvas" width="480" height="278" style="background:#fefce8;border-radius:8px;border:2px solid #d97706;margin:8px 0;cursor:pointer;max-width:100%;"></canvas>
      <p id="ho-fb" style="color:#ffd166;font-weight:700;min-height:20px;margin:4px 0 8px;font-size:12px;">
        1) Elige el menú o guía turística acorde a la nacionalidad en la barra inferior • 2) Entrégalo a la mesa del piloto
      </p>
      <button id="mg-exit" class="btn-small">Salir</button>
    </div>`;

  const c = modalEl.querySelector('#ho-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#ho-st');
  const fbEl = modalEl.querySelector('#ho-fb');

  const draw = () => {
    // Salón cálido de restaurante típico en Roldanillo
    cx.fillStyle = '#fef3c7'; cx.fillRect(0, 0, 480, 178);
    // Ventanal con vista al pueblo
    cx.fillStyle = '#bae6fd'; cx.fillRect(16, 10, 448, 36);
    cx.fillStyle = '#22c55e'; cx.fillRect(16, 36, 448, 10);
    // Barra inferior de menús y folletos turísticos
    cx.fillStyle = '#451a03'; cx.fillRect(0, 178, 480, 100);
    cx.fillStyle = '#78350f'; cx.fillRect(0, 178, 480, 8);

    // 4 mesas con pilotos internacionales
    for (const g of chosenPilots) {
      // Silla y piloto sentado
      cx.fillStyle = g.done ? '#10b981' : g.shirt;
      cx.beginPath(); cx.roundRect(g.x - 16, g.y - 4, 32, 26, 6); cx.fill();
      cx.fillStyle = '#f1c27d'; cx.beginPath(); cx.arc(g.x, g.y - 14, 11, 0, Math.PI * 2); cx.fill();
      cx.fillStyle = g.hair; cx.beginPath(); cx.arc(g.x, g.y - 18, 10, Math.PI, 0); cx.fill();
      cx.fillStyle = '#111'; cx.fillRect(g.x - 4, g.y - 15, 2, 2); cx.fillRect(g.x + 2, g.y - 15, 2, 2);

      // Mesa con mantel blanco y plato
      cx.fillStyle = '#92400e'; cx.fillRect(g.x - 36, g.y + 18, 72, 24);
      cx.fillStyle = '#ffffff'; cx.fillRect(g.x - 32, g.y + 18, 64, 16);
      cx.strokeStyle = '#d97706'; cx.lineWidth = 1.5; cx.strokeRect(g.x - 32, g.y + 18, 64, 16);

      // Globo de pedido con bandera y nacionalidad
      cx.fillStyle = g.done ? '#dcfce7' : '#ffffff';
      cx.beginPath(); cx.roundRect(g.x - 46, g.y - 70, 92, 40, 8); cx.fill();
      cx.strokeStyle = g.done ? '#16a34a' : '#d97706'; cx.lineWidth = 2; cx.stroke();
      cx.font = '15px sans-serif'; cx.textAlign = 'center';
      cx.fillText(g.done ? '✅ ⭐' : `${g.flag} ${g.name}`, g.x, g.y - 52);
      cx.fillStyle = '#0f172a'; cx.font = 'bold 8px monospace';
      cx.fillText(g.done ? '¡Encantado!' : g.ask, g.x, g.y - 36);

      cx.fillStyle = '#451a03'; cx.font = 'bold 8px monospace';
      cx.fillText(g.country.slice(0, 14), g.x, g.y + 54);
    }

    // 5 tarjetas de Menús y Guías en la barra inferior
    for (const it of tray) {
      const active = sel === it.id;
      cx.fillStyle = active ? '#fef08a' : '#fffbeb';
      cx.beginPath(); cx.roundRect(it.x - 42, it.y - 32, 84, 62, 8); cx.fill();
      cx.strokeStyle = active ? '#22c55e' : it.color; cx.lineWidth = active ? 3.5 : 2; cx.stroke();
      cx.font = '20px sans-serif'; cx.textAlign = 'center';
      cx.fillText(it.icon, it.x, it.y - 8);
      cx.fillStyle = '#0f172a'; cx.font = 'bold 8.5px monospace';
      cx.fillText(it.label, it.x, it.y + 8);
      cx.fillStyle = '#475569'; cx.font = 'bold 7.2px monospace';
      cx.fillText(it.sub, it.x, it.y + 22);
    }
  };
  draw();

  c.onclick = (e) => {
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 480;
    const my = ((e.clientY - rect.top) / rect.height) * 278;

    for (const it of tray) {
      if (Math.abs(mx - it.x) < 44 && Math.abs(my - it.y) < 34) {
        sel = it.id;
        fbEl.textContent = `📋 Seleccionado: ${it.icon} ${it.label} (${it.sub}) — ahora toca la mesa del piloto correcto.`;
        draw();
        return;
      }
    }
    if (!sel) return;
    for (const g of chosenPilots) {
      if (!g.done && Math.hypot(mx - g.x, my - g.y) < 52) {
        if (g.want === sel) {
          g.done = true; sel = null;
          const cnt = chosenPilots.filter((x) => x.done).length;
          stEl.textContent = `${cnt}/4 Pilotos`;
          fbEl.textContent = `✅ ¡${g.name} (${g.flag} ${g.country}) recibió el menú/guía ideal para su nacionalidad!`;
          draw();
          if (cnt >= chosenPilots.length) {
            setTimeout(() => { modalEl.classList.add('hidden'); onComplete({ won: true, score: cnt }); }, 450);
          }
        } else {
          fbEl.textContent = `⚠️ ${g.name} viene de ${g.flag} ${g.country} y solicitó: ${g.ask}.`;
        }
        return;
      }
    }
  };
  modalEl.querySelector('#mg-exit').onclick = () => { modalEl.classList.add('hidden'); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// ============================================================================
// 8A. MOSTRADOR DE AGROINSUMOS (COMERCIOS VARIOS) — PECUARIO & AGRÍCOLA
// ============================================================================
function runAgroCounterGame(modalEl, building, onComplete) {
  const CATALOG = [
    // Categoría Pecuario
    { id: 'heno', cat: 'pecuario', icon: '🌾', name: 'Heno', price: 18000, maxStock: 3, stock: 3 },
    { id: 'concentrado', cat: 'pecuario', icon: '🥣', name: 'Concentrado', price: 32000, maxStock: 3, stock: 3 },
    { id: 'med_vet', cat: 'pecuario', icon: '💉', name: 'Medicina Veterinaria', price: 45000, maxStock: 2, stock: 2 },
    // Categoría Agrícola
    { id: 'abono_15', cat: 'agricola', icon: '🧪', name: 'Abono Químico 15-15-15', price: 42000, maxStock: 3, stock: 3 },
    { id: 'abono_org_sol', cat: 'agricola', icon: '🪴', name: 'Abono Orgánico Sólido', price: 26000, maxStock: 3, stock: 3 },
    { id: 'fert_org_liq', cat: 'agricola', icon: '🧴', name: 'Fertilizante Orgánico Líquido', price: 34000, maxStock: 2, stock: 2 },
    { id: 'manguera', cat: 'agricola', icon: '➰', name: 'Manguera de Riego', price: 28000, maxStock: 3, stock: 3 }
  ];

  const CUSTOMERS_POOL = [
    {
      name: 'Don Hernán',
      avatar: '🤠',
      origin: 'Vereda La Tulia (Ganadería)',
      story: 'El verano secó los potreros en La Tulia y una novilla amaneció decaída con fiebre.',
      items: ['heno', 'concentrado', 'med_vet']
    },
    {
      name: 'Doña Lucía',
      avatar: '👩‍🌾',
      origin: 'Vereda La Montañuela (Huerta Orgánica)',
      story: 'Mi tomate en La Montañuela es 100% ecológico (cero químicos) y se reventó una línea de goteo.',
      items: ['abono_org_sol', 'fert_org_liq', 'manguera']
    },
    {
      name: 'Jairo',
      avatar: '🧑‍🌾',
      origin: 'Vereda El Hobo (Maíz)',
      story: 'En El Hobo necesito arranque rápido mineral para el maíz y llevar agua al lote alto.',
      items: ['abono_15', 'manguera']
    },
    {
      name: 'Doña Marleny',
      avatar: '👩',
      origin: 'Vereda La Tulia (Lechería)',
      story: 'Busco reforzar la producción diaria de leche en La Tulia y asegurar fibra seca en el establo.',
      items: ['concentrado', 'heno']
    },
    {
      name: 'Carlos',
      avatar: '👨',
      origin: 'Vereda La Montañuela (Finca Sostenible)',
      story: 'Quiero recuperar la microbiota del suelo en La Montañuela y aplicar refuerzo foliar natural.',
      items: ['abono_org_sol', 'fert_org_liq']
    },
    {
      name: 'Sofía',
      avatar: '👧',
      origin: 'Vereda El Hobo (Granja Mixta)',
      story: 'Traigo encargo completo de El Hobo: vacuna para terneros, abono orgánico y riego nuevo.',
      items: ['med_vet', 'abono_org_sol', 'manguera']
    },
    {
      name: 'Don Guillermo',
      avatar: '👴',
      origin: 'Vereda La Tulia (Hacienda Ganadera)',
      story: 'Voy a fertilizar el pasto en La Tulia con triple 15 y suplementar el hato.',
      items: ['abono_15', 'heno', 'concentrado']
    },
    {
      name: 'Elena',
      avatar: '👩‍🦰',
      origin: 'Vereda El Hobo (Vivero Frutal)',
      story: 'Mis plántulas orgánicas en El Hobo necesitan nutrición líquida y manguera para aspersión.',
      items: ['fert_org_liq', 'manguera']
    }
  ];

  const shuffleArr = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const formatCOP = (n) => `$${Number(n).toLocaleString('es-CO')}`;

  const TARGET_SALES = 5;
  const MAX_LOST = 2;
  let queue = shuffleArr(CUSTOMERS_POOL).slice(0, TARGET_SALES + MAX_LOST);
  let served = 0;
  let lost = 0;
  let combo = 0;
  let totalRevenue = 0;
  let current = null;
  let phase = 'pick'; // 'pick' | 'checkout' | 'ended'
  let won = false;
  let pickedIds = [];
  let patience = 38;
  let maxPatience = 38;
  let cashTendered = 0;
  let changeOptions = [];
  let feedback = '📦 Selecciona los artículos del pedido en las estanterías Pecuario y Agrícola.';
  let feedbackColor = '#fef08a';
  let timerId = null;

  const stopTimer = () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const loadNextCustomer = () => {
    if (served >= TARGET_SALES) {
      phase = 'ended';
      won = true;
      stopTimer();
      render();
      return;
    }
    if (lost >= MAX_LOST || queue.length === 0) {
      phase = 'ended';
      won = served >= TARGET_SALES;
      stopTimer();
      render();
      return;
    }
    current = queue.shift();
    pickedIds = [];
    phase = 'pick';
    maxPatience = Math.max(28, 40 - served * 2);
    patience = maxPatience;
    feedback = `👋 Llegó ${current.name} (${current.origin}). Revisa su necesidad y despacha ${current.items.length} artículos.`;
    feedbackColor = '#fef08a';
    render();
  };

  const prepareCheckout = () => {
    const total = current.items.reduce((acc, id) => {
      const it = CATALOG.find((c) => c.id === id);
      return acc + (it ? it.price : 0);
    }, 0);
    // Elegir un pago realista en billetes colombianos superior al total
    const step = total > 85000 ? 20000 : 10000;
    const baseBill = Math.ceil((total + 4000) / step) * step;
    cashTendered = Math.max(baseBill, total + 4000);
    const exactChange = cashTendered - total;

    const distractors = new Set([exactChange]);
    const offsets = [-10000, -4000, -2000, 2000, 4000, 6000, 10000];
    for (const off of shuffleArr(offsets)) {
      if (distractors.size >= 3) break;
      const cand = exactChange + off;
      if (cand >= 0 && cand !== exactChange) distractors.add(cand);
    }
    changeOptions = shuffleArr([...distractors]);
    phase = 'checkout';
    feedback = `💵 Pedido listo en mostrador. Total ${formatCOP(total)} • Paga con ${formatCOP(cashTendered)}. ¡Entrega la devuelta exacta!`;
    feedbackColor = '#38bdf8';
    render();
  };

  const handlePickItem = (itemId) => {
    if (phase !== 'pick' || !current) return;
    const item = CATALOG.find((c) => c.id === itemId);
    if (!item) return;

    if (item.stock <= 0) {
      item.stock = item.maxStock;
      patience = Math.max(1, patience - 1.2);
      feedback = `📦 ¡Estante reabastecido! Ahora tienes ${item.stock} de ${item.name}. Tócalo de nuevo para despachar.`;
      feedbackColor = '#60a5fa';
      render();
      return;
    }

    if (pickedIds.includes(itemId)) {
      feedback = `ℹ️ Ya pusiste ${item.name} en el mostrador.`;
      feedbackColor = '#cbd5e1';
      render();
      return;
    }

    if (current.items.includes(itemId)) {
      item.stock = Math.max(0, item.stock - 1);
      pickedIds.push(itemId);
      feedback = `✅ Despachado: ${item.icon} ${item.name} (${pickedIds.length}/${current.items.length}).`;
      feedbackColor = '#4ade80';
      if (pickedIds.length >= current.items.length) {
        prepareCheckout();
        return;
      }
      render();
    } else {
      patience = Math.max(1, patience - 4);
      combo = 0;
      const organicHint =
        itemId === 'abono_15' && current.items.some((id) => id === 'abono_org_sol' || id === 'fert_org_liq')
          ? ' ¡Ojo! Este cultivo es ORGÁNICO, no pidió abono químico 15-15-15.'
          : '';
      feedback = `❌ ${current.name} no solicitó ${item.name}.${organicHint} (-4s paciencia)`;
      feedbackColor = '#f87171';
      render();
    }
  };

  const handleCheckoutChoice = (chosenChange) => {
    if (phase !== 'checkout' || !current) return;
    const total = current.items.reduce((acc, id) => acc + (CATALOG.find((c) => c.id === id)?.price || 0), 0);
    const exactChange = cashTendered - total;

    if (chosenChange === exactChange) {
      served += 1;
      combo += 1;
      totalRevenue += total;
      feedback = `🧾 ¡Venta cerrada con ${current.name}! +${formatCOP(total)} (Racha x${combo})`;
      feedbackColor = '#4ade80';
      loadNextCustomer();
    } else {
      patience = Math.max(1, patience - 3.5);
      combo = 0;
      feedback = `⚠️ Devuelta incorrecta (${formatCOP(chosenChange)}). Calcula: ${formatCOP(cashTendered)} − ${formatCOP(total)}.`;
      feedbackColor = '#f87171';
      render();
    }
  };

  const renderShelfGroup = (catKey, title, accent) => {
    const items = CATALOG.filter((c) => c.cat === catKey);
    return `
      <div style="background:rgba(15,23,42,0.75);border:1.5px solid ${accent};border-radius:10px;padding:7px;">
        <div style="font-size:11px;font-weight:800;color:${accent};margin-bottom:6px;text-align:left;">${title}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:5px;">
          ${items
            .map((it) => {
              const alreadyPicked = pickedIds.includes(it.id);
              const outOfStock = it.stock <= 0;
              return `
                <button
                  class="agro-item-btn"
                  data-item="${it.id}"
                  ${phase !== 'pick' ? 'disabled' : ''}
                  style="
                    text-align:left;padding:6px;border-radius:8px;
                    background:${alreadyPicked ? '#14532d' : outOfStock ? '#3f1d2b' : '#1e293b'};
                    border:1.5px solid ${alreadyPicked ? '#4ade80' : outOfStock ? '#f59e0b' : '#475569'};
                    color:#f8fafc;opacity:${phase !== 'pick' ? '0.55' : '1'};
                  "
                >
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;">
                    <span>${it.icon}</span>
                    <span style="font-size:10px;color:${outOfStock ? '#fbbf24' : '#94a3b8'};font-weight:700;">
                      ${outOfStock ? '📦 Reponer' : `Stock: ${it.stock}`}
                    </span>
                  </div>
                  <div style="font-size:11px;font-weight:800;margin-top:2px;line-height:1.15;">${it.name}</div>
                  <div style="font-size:10px;color:#ffd166;margin-top:2px;">${formatCOP(it.price)}</div>
                </button>`;
            })
            .join('')}
        </div>
      </div>`;
  };

  const render = () => {
    modalEl.classList.remove('hidden');

    if (phase === 'ended') {
      modalEl.innerHTML = `
        <div class="dlg-box" style="max-width:500px;width:96vw;text-align:center;">
          <div class="dlg-head">
            <strong>🌾 ${building.name} — Agroinsumos Rolda</strong>
            <span class="badge">${won ? '🏆 Jornada Exitosa' : '❌ Turno Incompleto'}</span>
          </div>
          <p style="font-size:15px;font-weight:800;color:${won ? '#4ade80' : '#f87171'};margin:10px 0 6px;">
            ${won ? '¡Excelente atención en el mostrador agropecuario!' : 'Se marcharon demasiados clientes sin atender.'}
          </p>
          <p class="muted" style="font-size:13px;">
            Clientes atendidos: <strong>${served}/${TARGET_SALES}</strong> • Ventas totales: <strong style="color:#ffd166;">${formatCOP(totalRevenue)}</strong>
          </p>
          <div style="display:flex;gap:8px;margin-top:14px;">
            ${
              won
                ? `<button id="agro-finish" class="btn" style="flex:1;background:#10b981;color:#0f172a;font-weight:900;padding:10px;">🏆 Reclamar Avance (+⅓)</button>`
                : `<button id="agro-retry" class="btn" style="flex:1;background:#f59e0b;color:#0f172a;font-weight:900;padding:10px;">🔄 Reintentar Jornada</button>`
            }
            <button id="mg-exit" class="btn-small">Salir</button>
          </div>
        </div>`;

      const finBtn = modalEl.querySelector('#agro-finish');
      if (finBtn) {
        finBtn.onclick = () => {
          stopTimer();
          modalEl.classList.add('hidden');
          onComplete({ won: true, score: totalRevenue });
        };
      }
      const retryBtn = modalEl.querySelector('#agro-retry');
      if (retryBtn) {
        retryBtn.onclick = () => {
          stopTimer();
          runAgroCounterGame(modalEl, building, onComplete);
        };
      }
      modalEl.querySelector('#mg-exit').onclick = () => {
        stopTimer();
        modalEl.classList.add('hidden');
        onComplete({ won: false, exited: true });
      };
      return;
    }

    const total = current.items.reduce((acc, id) => acc + (CATALOG.find((c) => c.id === id)?.price || 0), 0);
    const pct = Math.max(0, Math.min(100, Math.round((patience / maxPatience) * 100)));
    const hearts = '❤️'.repeat(Math.max(0, MAX_LOST - lost)) + '🖤'.repeat(lost);

    const orderChips = current.items
      .map((id) => {
        const it = CATALOG.find((c) => c.id === id);
        const ok = pickedIds.includes(id);
        return `<span style="
          display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:999px;font-size:11px;font-weight:700;
          background:${ok ? '#15803d' : '#1e293b'};border:1px solid ${ok ? '#86efac' : '#64748b'};color:#fff;
        ">${ok ? '✅' : it.icon} ${it.name}</span>`;
      })
      .join('');

    const checkoutBox =
      phase === 'checkout'
        ? `
        <div style="background:rgba(2,132,199,0.2);border:2px solid #38bdf8;border-radius:10px;padding:9px;margin:8px 0;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;margin-bottom:6px;">
            <span>🧾 Total Factura: <strong style="color:#ffd166;">${formatCOP(total)}</strong></span>
            <span>💵 Paga con: <strong style="color:#4ade80;">${formatCOP(cashTendered)}</strong></span>
          </div>
          <div style="font-size:11px;color:#e2e8f0;margin-bottom:6px;">Selecciona la devuelta exacta para cerrar la venta:</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            ${changeOptions
              .map(
                (chg) =>
                  `<button class="agro-chg-btn" data-chg="${chg}" style="padding:8px 4px;background:#0284c7;color:#fff;font-weight:900;font-size:12.5px;border-radius:8px;border:1.5px solid #bae6fd;">${formatCOP(chg)}</button>`
              )
              .join('')}
          </div>
        </div>`
        : '';

    modalEl.innerHTML = `
      <div class="dlg-box" style="max-width:580px;width:96vw;text-align:left;padding:12px;">
        <div class="dlg-head" style="margin-bottom:6px;">
          <strong>🌾 Agroinsumos Rolda — Mostrador</strong>
          <span class="badge">Clientes: ${served}/${TARGET_SALES} • ${hearts} • ${formatCOP(totalRevenue)}</span>
        </div>

        <!-- Cliente en Mostrador -->
        <div style="background:#0f172a;border:1.5px solid #475569;border-radius:10px;padding:8px 10px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="font-size:13px;font-weight:800;color:#ffd166;">${current.avatar} ${current.name} <span style="font-size:10.5px;color:#94a3b8;font-weight:600;">• ${current.origin}</span></div>
            <span style="font-size:11px;font-weight:800;color:${pct > 40 ? '#4ade80' : '#f87171'};">⏱️ ${Math.ceil(patience)}s</span>
          </div>
          <p style="margin:4px 0 6px;font-size:12px;color:#e2e8f0;font-style:italic;">"${current.story}"</p>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;">${orderChips}</div>
          <div style="width:100%;height:6px;background:#1e293b;border-radius:4px;overflow:hidden;">
            <div id="agro-pat-fill" style="width:${pct}%;height:100%;background:${pct > 45 ? '#22c55e' : pct > 22 ? '#f59e0b' : '#ef4444'};transition:width 0.2s;"></div>
          </div>
        </div>

        ${checkoutBox}

        <!-- Estanterías Pecuario y Agrícola -->
        <div style="display:flex;flex-direction:column;gap:7px;">
          ${renderShelfGroup('pecuario', '🐄 SECCIÓN PECUARIO (Heno, Concentrado, Medicina Veterinaria)', '#f59e0b')}
          ${renderShelfGroup('agricola', '🌱 SECCIÓN AGRÍCOLA (15-15-15, Orgánicos Sólido/Líquido, Manguera)', '#22c55e')}
        </div>

        <p style="margin:8px 0 6px;font-size:11.5px;font-weight:700;color:${feedbackColor};min-height:16px;">${feedback}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="muted" style="font-size:10.5px;">Racha: x${combo} • Toca un estante en 0 para reabastecer</span>
          <button id="mg-exit" class="btn-small">Salir</button>
        </div>
      </div>`;

    modalEl.querySelectorAll('.agro-item-btn').forEach((btn) => {
      btn.onclick = () => handlePickItem(btn.dataset.item);
    });
    modalEl.querySelectorAll('.agro-chg-btn').forEach((btn) => {
      btn.onclick = () => handleCheckoutChoice(Number(btn.dataset.chg));
    });
    modalEl.querySelector('#mg-exit').onclick = () => {
      stopTimer();
      modalEl.classList.add('hidden');
      onComplete({ won: false, exited: true });
    };
  };

  // Reloj suave de paciencia del cliente en turno
  timerId = setInterval(() => {
    if (modalEl.classList.contains('hidden') || !modalEl.querySelector('#agro-pat-fill')) {
      stopTimer();
      return;
    }
    if (phase === 'ended' || !current) return;
    patience = Math.max(0, patience - 0.25);
    const fill = modalEl.querySelector('#agro-pat-fill');
    if (fill) {
      const pct = Math.max(0, Math.min(100, Math.round((patience / maxPatience) * 100)));
      fill.style.width = `${pct}%`;
      fill.style.background = pct > 45 ? '#22c55e' : pct > 22 ? '#f59e0b' : '#ef4444';
    }
    if (patience <= 0) {
      lost += 1;
      combo = 0;
      feedback = `😞 ${current.name} esperó demasiado y se fue a otro almacén.`;
      feedbackColor = '#f87171';
      loadNextCustomer();
    }
  }, 250);

  loadNextCustomer();
}

// ============================================================================
// 8. RED SOLAR, ESTADIO PENALES, VÁLVULAS, CEMENTERIO Y RÍO (Gráficos)
// ============================================================================
function runSolarGridGame(modalEl, building, onComplete) {
  const angles = [90, 180, 270];
  let round = 1;
  const render = () => {
    const solved = angles.every((a) => a % 180 === 0);
    modalEl.classList.remove('hidden');
    modalEl.innerHTML = `
      <div class="dlg-box" style="max-width:480px;text-align:center;">
        <div class="dlg-head"><strong>☀️ ${building.name} — Red Solar</strong><span class="badge">Circuito ${round}/3</span></div>
        <p class="muted">Toca cada nodo para girarlo hasta alinear la línea de energía desde el Panel Solar hasta la Antena.</p>
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:18px 0;">
          <span style="font-size:26px;">☀️</span>
          ${angles.map((a, i) => `
            <button data-i="${i}" style="width:68px;height:68px;background:#1e293b;border:2px solid ${a % 180 === 0 ? '#10b981' : '#f59e0b'};border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
              <div style="width:46px;height:8px;background:${a % 180 === 0 ? '#34d399' : '#ffd166'};transform:rotate(${a}deg);transition:transform 0.15s;"></div>
            </button>
          `).join('')}
          <span style="font-size:26px;">📡</span>
        </div>
        ${solved ? `<button id="sol-next" class="btn" style="background:#10b981;color:#111;font-weight:800;width:100%;">⚡ ¡Energía Conectada! ${round < 3 ? 'Siguiente Circuito' : 'Finalizar (+⅓)'}</button>` : ''}
        <button id="mg-exit" class="btn-small" style="margin-top:8px;">Salir</button>
      </div>`;
    modalEl.querySelectorAll('[data-i]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.i);
        angles[i] = (angles[i] + 90) % 360;
        render();
      };
    });
    const nextBtn = modalEl.querySelector('#sol-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (round >= 3) { modalEl.classList.add('hidden'); onComplete({ won: true }); }
        else { round++; angles[0] = 90; angles[1] = 270; angles[2] = 90; render(); }
      };
    }
    modalEl.querySelector('#mg-exit').onclick = () => { modalEl.classList.add('hidden'); onComplete({ won: false, exited: true }); };
  };
  render();
}

function playPenaltySfx(type) {
  if (musicEngine && musicEngine.muted) return;
  try {
    const ac = musicEngine.getContext();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (ac.state !== 'running') return;
    const now = ac.currentTime;
    const wire = (osc, gain) => {
      osc.connect(gain).connect(ac.destination);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch {}
      };
    };

    if (type === 'kick') {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      wire(osc, gain);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === 'goal') {
      // Pitazo + celebración brillante
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.09, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
        wire(osc, gain);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.24);
      });
    } else if (type === 'save' || type === 'miss') {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(type === 'save' ? 220 : 180, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.24);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      wire(osc, gain);
      osc.start(now);
      osc.stop(now + 0.27);
    } else if (type === 'whistle') {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400, now);
      osc.frequency.setValueAtTime(2750, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      wire(osc, gain);
      osc.start(now);
      osc.stop(now + 0.19);
    }
  } catch {
    // ignore audio errors
  }
}

function runStadiumPenalties(modalEl, building, onComplete) {
  const GOAL_TARGET = 3;
  const MAX_KICKS = 5;

  let goals = 0;
  let kicksTaken = 0;
  let rafId = null;
  let phase = 'aim'; // 'aim' | 'power' | 'flight' | 'result' | 'over'
  let aimX = 210;
  let lockedAimX = 210;
  let powerVal = 0.5; // 0..1 (zona verde ideal: 0.42..0.82, >0.88 se va por encima)
  let lockedPower = 0.65;

  let keeperX = 210;
  let keeperDir = 1;
  let keeperState = 'idle'; // 'idle' | 'dive_left' | 'dive_right' | 'save' | 'beaten'
  let keeperTargetX = 210;
  let kickerRun = 0; // 0..1 animación carrera del cobrador

  let flightT = 0;
  let shotOutcome = ''; // 'goal' | 'save' | 'over'
  let netRipple = 0;
  let crowdCheerTimer = 0;
  let resultTimer = 0;
  let particles = [];

  // Público pixel-art estático/animado en las graderías de Roldanillo
  const crowd = [];
  const crowdColors = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f97316', '#a855f7', '#ffffff'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 24; col++) {
      crowd.push({
        x: 24 + col * 16.5 + (row % 2) * 6,
        y: 38 + row * 12,
        shirt: crowdColors[(col * 3 + row * 5) % crowdColors.length],
        phase: (col * 0.7 + row * 1.3)
      });
    }
  }

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="max-width:520px;width:96vw;text-align:center;">
      <div class="dlg-head">
        <strong>⚽ ${building.name} — Penales Solidarios</strong>
        <span class="badge" id="pen-score">Goles: 0/${GOAL_TARGET} • Tiros: 0/${MAX_KICKS}</span>
      </div>
      <canvas id="pen-canvas" width="420" height="252" style="width:100%;max-width:460px;height:auto;border-radius:10px;border:2px solid #ffd166;margin:8px auto;display:block;"></canvas>
      <p id="pen-fb" class="muted" style="margin:4px 0 10px;min-height:18px;font-weight:600;color:#fef08a;">1️⃣ Toca FIJAR PUNTERÍA cuando la mira esquive al arquero</p>
      <div style="display:flex;gap:8px;">
        <button id="pen-shoot" class="btn" style="flex:1;background:#10b981;color:#0f172a;font-weight:900;padding:10px;font-size:14px;">🎯 FIJAR PUNTERÍA</button>
        <button id="mg-exit" class="btn-small">Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#pen-canvas');
  const cx = c.getContext('2d');
  const scoreEl = modalEl.querySelector('#pen-score');
  const fbEl = modalEl.querySelector('#pen-fb');
  const shootBtn = modalEl.querySelector('#pen-shoot');

  const GOAL_L = 82;
  const GOAL_R = 338;
  const GOAL_T = 74;
  const GOAL_B = 152;
  const BALL_START_X = 210;
  const BALL_START_Y = 222;

  function spawnParticles(x, y, count, palette, speed = 75) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 20 + Math.random() * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        color: palette[i % palette.length],
        size: 2.5 + Math.random() * 2.5,
        life: 0.45 + Math.random() * 0.45
      });
    }
  }

  function resetKick() {
    phase = 'aim';
    keeperState = 'idle';
    kickerRun = 0;
    flightT = 0;
    shootBtn.textContent = '🎯 FIJAR PUNTERÍA';
    shootBtn.style.background = '#10b981';
    fbEl.textContent = '1️⃣ Toca FIJAR PUNTERÍA cuando la mira esquive al arquero';
    playPenaltySfx('whistle');
  }

  function resetMatch() {
    goals = 0;
    kicksTaken = 0;
    keeperX = 210;
    particles = [];
    scoreEl.textContent = `Goles: 0/${GOAL_TARGET} • Tiros: 0/${MAX_KICKS}`;
    resetKick();
  }

  let lastTs = performance.now();
  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    // 1. Lógica por fase
    if (phase === 'aim') {
      const aimSpeed = 0.0038 + goals * 0.00055;
      aimX = 210 + Math.sin(now * aimSpeed) * 116;
      const kSpd = 95 + goals * 24;
      keeperX += keeperDir * kSpd * dt;
      if (keeperX < GOAL_L + 36) { keeperX = GOAL_L + 36; keeperDir = 1; }
      if (keeperX > GOAL_R - 36) { keeperX = GOAL_R - 36; keeperDir = -1; }
    } else if (phase === 'power') {
      powerVal = 0.5 + 0.5 * Math.sin(now * 0.0075);
      const kSpd = 105 + goals * 24;
      keeperX += keeperDir * kSpd * dt;
      if (keeperX < GOAL_L + 36) { keeperX = GOAL_L + 36; keeperDir = 1; }
      if (keeperX > GOAL_R - 36) { keeperX = GOAL_R - 36; keeperDir = -1; }
    } else if (phase === 'flight') {
      kickerRun = Math.min(1, kickerRun + dt * 5);
      flightT = Math.min(1, flightT + dt * 1.9);
      // El arquero se lanza hacia su objetivo
      keeperX += (keeperTargetX - keeperX) * Math.min(1, dt * 7.5);
      if (flightT >= 1) {
        phase = 'result';
        resultTimer = 1.35;
        kicksTaken++;
        if (shotOutcome === 'goal') {
          goals++;
          netRipple = 1;
          crowdCheerTimer = 1.4;
          keeperState = 'beaten';
          playPenaltySfx('goal');
          spawnParticles(lockedAimX, GOAL_T + 38, 22, ['#ffd166', '#22c55e', '#38bdf8', '#f43f5e', '#ffffff'], 110);
          fbEl.textContent = `🥅 ¡GOLAZO EN ROLDANILLO! (${goals}/${GOAL_TARGET})`;
        } else if (shotOutcome === 'over') {
          playPenaltySfx('miss');
          fbEl.textContent = '😬 ¡Demasiada potencia! Se fue por encima del travesaño.';
        } else {
          keeperState = 'save';
          playPenaltySfx('save');
          spawnParticles(keeperX, GOAL_T + 44, 12, ['#ffffff', '#ffd166', '#94a3b8'], 70);
          fbEl.textContent = '🧤 ¡Atajadón del arquero! Busca el espacio libre.';
        }
        scoreEl.textContent = `Goles: ${goals}/${GOAL_TARGET} • Tiros: ${kicksTaken}/${MAX_KICKS}`;
      }
    } else if (phase === 'result') {
      netRipple = Math.max(0, netRipple - dt * 1.4);
      crowdCheerTimer = Math.max(0, crowdCheerTimer - dt);
      resultTimer -= dt;
      if (resultTimer <= 0) {
        if (goals >= GOAL_TARGET) {
          stop();
          modalEl.classList.add('hidden');
          onComplete({ won: true, score: goals });
          return;
        }
        if (kicksTaken >= MAX_KICKS) {
          phase = 'over';
          fbEl.textContent = `⏱️ Serie terminada (${goals}/${GOAL_TARGET} goles). ¡Inténtalo de nuevo!`;
          shootBtn.textContent = '🔄 REINTENTAR TANDA';
          shootBtn.style.background = '#f59e0b';
        } else {
          resetKick();
        }
      }
    }

    // Partículas (césped, polvo, confeti)
    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
    }
    particles = particles.filter((p) => p.life > 0);

    // 2. Renderizar Estadio Municipal de Roldanillo
    // Cielo del Valle y montañas al fondo
    const sky = cx.createLinearGradient(0, 0, 0, 74);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(1, '#7dd3fc');
    cx.fillStyle = sky;
    cx.fillRect(0, 0, 420, 76);

    cx.fillStyle = '#15803d';
    cx.beginPath();
    cx.moveTo(0, 52); cx.lineTo(75, 22); cx.lineTo(160, 40); cx.lineTo(255, 18); cx.lineTo(345, 36); cx.lineTo(420, 24); cx.lineTo(420, 76); cx.lineTo(0, 76);
    cx.closePath();
    cx.fill();

    // Torres de iluminación del estadio
    for (const lx of [28, 392]) {
      cx.fillStyle = '#475569';
      cx.fillRect(lx - 2, 10, 4, 48);
      cx.fillStyle = '#fef08a';
      cx.fillRect(lx - 10, 8, 20, 8);
    }

    // Graderías con público pixel-art animado
    cx.fillStyle = '#334155';
    cx.fillRect(10, 32, 400, 46);
    cx.fillStyle = '#475569';
    cx.fillRect(10, 44, 400, 3);
    cx.fillRect(10, 57, 400, 3);
    for (const sp of crowd) {
      const jump = crowdCheerTimer > 0
        ? Math.abs(Math.sin(now * 0.02 + sp.phase)) * 6
        : Math.sin(now * 0.004 + sp.phase) > 0.7 ? 1.5 : 0;
      cx.fillStyle = sp.shirt;
      cx.fillRect(sp.x - 3, sp.y - jump, 6, 6);
      cx.fillStyle = '#e6b48a';
      cx.fillRect(sp.x - 2, sp.y - 4 - jump, 4, 4);
    }
    // Valla publicitaria "ROLDANILLO — PUEBLO MÁGICO"
    cx.fillStyle = '#0f172a';
    cx.fillRect(10, 72, 400, 14);
    cx.fillStyle = '#ffd166';
    cx.font = 'bold 8px monospace';
    cx.textAlign = 'center';
    cx.fillText('★ ESTADIO MUNICIPAL DE ROLDANILLO • I LOVE ROLDA ★', 210, 82);

    // Césped con franjas de corte profesional
    for (let i = 0; i < 6; i++) {
      cx.fillStyle = i % 2 === 0 ? '#16a34a' : '#15803d';
      cx.fillRect(0, 86 + i * 28, 420, 28);
    }
    // Líneas del área penal y punto penal
    cx.strokeStyle = 'rgba(255,255,255,0.85)';
    cx.lineWidth = 2;
    cx.strokeRect(42, 148, 336, 94);
    cx.beginPath();
    cx.arc(210, 222, 4, 0, Math.PI * 2);
    cx.fillStyle = '#ffffff';
    cx.fill();

    // Arco con malla (y efecto onda si hay gol)
    const rip = netRipple > 0 ? Math.sin(now * 0.05) * 5 * netRipple : 0;
    cx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    cx.fillRect(GOAL_L + 4, GOAL_T + 4, GOAL_R - GOAL_L - 8, GOAL_B - GOAL_T - 4);
    cx.strokeStyle = 'rgba(255,255,255,0.45)';
    cx.lineWidth = 1;
    for (let nx = GOAL_L + 12; nx < GOAL_R; nx += 14) {
      cx.beginPath();
      cx.moveTo(nx, GOAL_T);
      cx.quadraticCurveTo(nx + rip, (GOAL_T + GOAL_B) / 2, nx, GOAL_B);
      cx.stroke();
    }
    for (let ny = GOAL_T + 12; ny < GOAL_B; ny += 12) {
      cx.beginPath();
      cx.moveTo(GOAL_L, ny);
      cx.quadraticCurveTo(210, ny + rip, GOAL_R, ny);
      cx.stroke();
    }
    // Postes y travesaño blancos
    cx.strokeStyle = '#ffffff';
    cx.lineWidth = 5;
    cx.beginPath();
    cx.moveTo(GOAL_L, GOAL_B);
    cx.lineTo(GOAL_L, GOAL_T);
    cx.lineTo(GOAL_R, GOAL_T);
    cx.lineTo(GOAL_R, GOAL_B);
    cx.stroke();

    // Arquero animado (salto/atajada/derrota)
    cx.save();
    const kBounce = keeperState === 'idle' ? Math.abs(Math.sin(now * 0.01)) * 3 : 0;
    cx.translate(keeperX, GOAL_B - 20 - kBounce);
    if (keeperState === 'dive_left') cx.rotate(-0.65);
    else if (keeperState === 'dive_right') cx.rotate(0.65);
    else if (keeperState === 'beaten') cx.translate(0, 8);
    // Sombra
    cx.fillStyle = 'rgba(0,0,0,0.3)';
    cx.beginPath(); cx.ellipse(0, 22, 16, 4, 0, 0, Math.PI * 2); cx.fill();
    // Piernas y shorts
    cx.fillStyle = '#0f172a';
    cx.fillRect(-9, 6, 7, 14);
    cx.fillRect(2, 6, 7, 14);
    // Camiseta naranja/dorada del arquero
    cx.fillStyle = '#f59e0b';
    cx.fillRect(-13, -14, 26, 22);
    // Brazos extendidos con guantes verdes
    cx.fillStyle = '#f59e0b';
    cx.fillRect(-23, -12, 10, 7);
    cx.fillRect(13, -12, 10, 7);
    cx.fillStyle = '#4ade80';
    cx.fillRect(-27, -13, 6, 9);
    cx.fillRect(21, -13, 6, 9);
    // Cabeza
    cx.fillStyle = '#d4955a';
    cx.beginPath(); cx.arc(0, -21, 8, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#1e293b';
    cx.fillRect(-7, -29, 14, 5);
    cx.restore();

    // Mira de puntería (visible en fases aim y power)
    if (phase === 'aim' || phase === 'power') {
      const drawAimX = phase === 'aim' ? aimX : lockedAimX;
      const drawAimY = phase === 'power' ? GOAL_B - 12 - powerVal * 78 : GOAL_T + 38;
      cx.strokeStyle = phase === 'aim' ? '#fef08a' : '#4ade80';
      cx.lineWidth = 2.5;
      cx.beginPath(); cx.arc(drawAimX, drawAimY, 12, 0, Math.PI * 2); cx.stroke();
      cx.beginPath();
      cx.moveTo(drawAimX - 16, drawAimY); cx.lineTo(drawAimX + 16, drawAimY);
      cx.moveTo(drawAimX, drawAimY - 16); cx.lineTo(drawAimX, drawAimY + 16);
      cx.stroke();
    }

    // Cobrador personalizado (jugador) detrás del balón
    drawLuciCharacter(cx, 178 + kickerRun * 20, 232 - kickerRun * 6, {
      walkPhase: kickerRun * 8,
      facing: 'up',
      moving: kickerRun > 0 && kickerRun < 1,
      scale: 0.92
    });

    // Balón con curva parabólica, giro y sombra
    let bx = BALL_START_X;
    let by = BALL_START_Y;
    let bScale = 1;
    let bShadowY = BALL_START_Y + 8;
    if (phase === 'flight' || phase === 'result') {
      const t = flightT;
      const endX = lockedAimX;
      const endY = shotOutcome === 'over' ? GOAL_T - 26 : GOAL_B - 14 - lockedPower * 62;
      bx = BALL_START_X + (endX - BALL_START_X) * t;
      const arc = Math.sin(t * Math.PI) * (24 + lockedPower * 32);
      by = BALL_START_Y + (endY - BALL_START_Y) * t - arc;
      bShadowY = BALL_START_Y + (Math.min(GOAL_B, endY + 12) - BALL_START_Y) * t + 6;
      bScale = 1 - t * 0.42;
    }
    cx.fillStyle = 'rgba(0,0,0,0.32)';
    cx.beginPath(); cx.ellipse(bx, bShadowY, 10 * bScale, 3.5 * bScale, 0, 0, Math.PI * 2); cx.fill();
    cx.save();
    cx.translate(bx, by);
    cx.rotate(flightT * 9);
    cx.fillStyle = '#ffffff';
    cx.beginPath(); cx.arc(0, 0, 10 * bScale, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = '#0f172a';
    cx.lineWidth = 1.4;
    cx.stroke();
    cx.fillStyle = '#0f172a';
    cx.beginPath(); cx.arc(0, 0, 3.5 * bScale, 0, Math.PI * 2); cx.fill();
    cx.restore();

    // Barra de potencia (en fase 'power')
    if (phase === 'power') {
      const barX = 368;
      const barY = 96;
      const barH = 128;
      cx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      cx.beginPath(); cx.roundRect(barX - 4, barY - 18, 36, barH + 26, 6); cx.fill();
      cx.fillStyle = '#ffffff';
      cx.font = 'bold 8px monospace';
      cx.textAlign = 'center';
      cx.fillText('POT', barX + 14, barY - 6);

      // Zonas: Rojo arriba (muy alto), Verde ideal en medio, Amarillo abajo (suave)
      cx.fillStyle = '#ef4444'; cx.fillRect(barX + 4, barY, 20, barH * 0.14);
      cx.fillStyle = '#22c55e'; cx.fillRect(barX + 4, barY + barH * 0.14, 20, barH * 0.56);
      cx.fillStyle = '#facc15'; cx.fillRect(barX + 4, barY + barH * 0.70, 20, barH * 0.30);

      // Indicador móvil
      const markerY = barY + barH * (1 - powerVal);
      cx.fillStyle = '#ffffff';
      cx.fillRect(barX, markerY - 2.5, 28, 5);
    }

    // Partículas
    for (const p of particles) {
      cx.fillStyle = p.color;
      cx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
  playPenaltySfx('whistle');

  const stop = () => { if (rafId) cancelAnimationFrame(rafId); };

  shootBtn.onclick = () => {
    if (phase === 'aim') {
      lockedAimX = aimX;
      phase = 'power';
      shootBtn.textContent = '⚽ ¡PATEAR AHORA!';
      shootBtn.style.background = '#facc15';
      fbEl.textContent = '2️⃣ ¡Detén la barra de potencia en la zona VERDE para disparar!';
    } else if (phase === 'power') {
      lockedPower = powerVal;
      phase = 'flight';
      flightT = 0;
      kickerRun = 0.25;
      playPenaltySfx('kick');
      spawnParticles(BALL_START_X, BALL_START_Y + 4, 10, ['#22c55e', '#86efac', '#d4a373'], 65);

      // Decidir salto del arquero y resultado justo según puntería y potencia
      const reactionError = (Math.random() - 0.5) * 48;
      keeperTargetX = Math.max(GOAL_L + 30, Math.min(GOAL_R - 30, keeperX + (lockedAimX - keeperX) * 0.45 + reactionError));
      keeperState = keeperTargetX < keeperX - 10 ? 'dive_left' : keeperTargetX > keeperX + 10 ? 'dive_right' : 'idle';

      if (lockedPower > 0.87) {
        shotOutcome = 'over';
      } else {
        const reach = lockedPower < 0.32 ? 40 : 28;
        shotOutcome = Math.abs(lockedAimX - keeperTargetX) > reach ? 'goal' : 'save';
      }
      shootBtn.textContent = '⚽ ¡En vuelo...!';
    } else if (phase === 'over') {
      resetMatch();
    }
  };

  modalEl.querySelector('#mg-exit').onclick = () => {
    stop();
    modalEl.classList.add('hidden');
    onComplete({ won: false, exited: true });
  };
}

// ============================================================================
// 9. CELLTECH — Taller de Reparación de Celulares (Orientación Visual Clara 0°/180°)
// ============================================================================
function drawCellTechPartGraphic(ctx, partId, cx, cy, scale = 1, inverted = false) {
  ctx.save();
  ctx.translate(cx, cy);
  if (inverted) ctx.rotate(Math.PI);
  ctx.scale(scale, scale);

  if (partId === 'battery') {
    // Cuerpo de batería Li-Ion con etiqueta clara, polos rojo (+) / azul (-) arriba y cable FLEX dorado
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(-26, -34, 52, 68, 5); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();
    // Cable FLEX dorado saliendo por arriba
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-10, -44, 20, 11);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-7, -43, 4, 8);
    ctx.fillRect(3, -43, 4, 8);
    // Polo + (rojo izquierda) y Polo - (azul derecha)
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(-14, -20, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    ctx.fillText('+', -14, -16);
    ctx.fillStyle = '#2563eb';
    ctx.beginPath(); ctx.arc(14, -20, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('-', 14, -16);
    // Etiqueta central Li-Ion y flecha ARRIBA
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 7.5px monospace';
    ctx.fillText('Li-Ion', 0, 2);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 9px monospace';
    ctx.fillText('▲ FLEX', 0, 18);
  } else if (partId === 'screen') {
    // Pantalla OLED con NOTCH de cámara frontal arriba y conector ribbon dorado abajo
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.roundRect(-26, -42, 52, 84, 7); ctx.fill();
    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2; ctx.stroke();
    // Vidrio azul brillante
    const gr = ctx.createLinearGradient(-22, -38, 22, 38);
    gr.addColorStop(0, '#0ea5e9'); gr.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = gr;
    ctx.fillRect(-22, -37, 44, 72);
    // NOTCH con cámara selfie arriba (orientación inconfundible!)
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.roundRect(-12, -38, 24, 9, 4); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(-5, -33.5, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 7.5px monospace'; ctx.textAlign = 'center';
    ctx.fillText('▲ CÁMARA', 0, -18);
    // Conector ribbon naranja abajo
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-10, 34, 20, 11);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-6, 37, 12, 5);
  } else if (partId === 'port') {
    // Módulo PCB Puerto USB-C: pines dorados ARRIBA y boca metálica USB-C saliendo ABAJO
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-26, -18, 52, 24);
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.5; ctx.strokeRect(-26, -18, 52, 24);
    // 6 pines dorados mirando ARRIBA hacia la placa madre
    ctx.fillStyle = '#facc15';
    for (let px = -19; px <= 19; px += 7) ctx.fillRect(px - 2, -25, 4, 8);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
    ctx.fillText('▲ PINES', 0, -5);
    // Conector metálico USB-C mirando ABAJO (hacia el borde inferior del teléfono)
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.roundRect(-14, 4, 28, 17, 4); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(-9, 10, 18, 7, 3); ctx.fill();
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 7px monospace';
    ctx.fillText('USB-C ▼', 0, 29);
  }

  ctx.restore();
}

function runCellTechRepairGame(modalEl, building, onComplete) {
  const tasks = [
    {
      id: 'battery',
      label: '1. Cambiar Batería Hinchada',
      icon: '🔋',
      cue: 'Alinea el cable FLEX dorado arriba (+ rojo izq. / - azul der.)',
      slot: { x: 84, y: 112, w: 68, h: 96 }
    },
    {
      id: 'screen',
      label: '2. Cambiar Pantalla Rota',
      icon: '📱',
      cue: 'Alinea la CÁMARA selfie (NOTCH) ARRIBA y el cable naranja abajo',
      slot: { x: 64, y: 42, w: 108, h: 196 }
    },
    {
      id: 'port',
      label: '3. Cambiar Puerto USB-C',
      icon: '🔌',
      cue: 'Alinea los PINES dorados ARRIBA y la entrada USB-C mirando ABAJO',
      slot: { x: 88, y: 214, w: 60, h: 36 }
    }
  ];
  const partsTray = [
    { id: 'battery', icon: '🔋', label: 'Batería Li-Ion', x: 432, y: 76 },
    { id: 'screen', icon: '📱', label: 'Pantalla OLED', x: 432, y: 158 },
    { id: 'port', icon: '🔌', label: 'Puerto USB-C', x: 432, y: 240 }
  ];

  let step = 0;
  let oldRemoved = false;
  let selectedPart = null;
  let partInverted = true; // Siempre empieza boca abajo (180°) para que el jugador inspeccione y gire!
  let damaged = false;
  let sparkTimer = 0;
  let rafId = null;

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="max-width:570px;text-align:center;">
      <div class="dlg-head">
        <strong>📱 CellTech — Taller de Celulares</strong>
        <span class="badge" id="ct-st">Reparación 1/3</span>
      </div>
      <canvas id="ct-canvas" width="520" height="304" style="background:#0f172a;border-radius:8px;border:2px solid #38bdf8;margin:8px 0;cursor:pointer;max-width:100%;"></canvas>
      <p id="ct-fb" style="color:#ffd166;font-weight:700;min-height:22px;margin:4px 0 8px;font-size:12px;">
        1) Toca la pieza dañada en el celular • 2) Selecciona el repuesto a la derecha • 3) Mira la orientación en la Mesa de Inspección y gira (🔄 180°) • 4) Toca el celular para instalar.
      </p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
        <button id="ct-rotate" class="btn" style="background:#0284c7;color:#fff;font-weight:800;">🔄 Girar Repuesto 180°</button>
        <button id="ct-retry" class="btn hidden" style="background:#f59e0b;color:#111;font-weight:800;">🔄 Nuevo Celular</button>
        <button id="mg-exit" class="btn-small">Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#ct-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#ct-st');
  const fbEl = modalEl.querySelector('#ct-fb');
  const rotBtn = modalEl.querySelector('#ct-rotate');
  const retryBtn = modalEl.querySelector('#ct-retry');

  const startStep = () => {
    oldRemoved = false;
    selectedPart = null;
    partInverted = true;
    damaged = false;
    retryBtn.classList.add('hidden');
    const cur = tasks[step];
    stEl.textContent = `${cur.label} (${step + 1}/3)`;
    fbEl.textContent = `🔧 ${cur.label}: Toca primero la pieza dañada en el celular para retirarla.`;
  };
  startStep();

  const tick = () => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    if (sparkTimer > 0) sparkTimer = Math.max(0, sparkTimer - 0.016);
    const cur = tasks[step] || tasks[0];

    // Fondo tapete antiestático ESD azul
    cx.fillStyle = '#0f172a'; cx.fillRect(0, 0, 520, 304);
    cx.fillStyle = '#172554'; cx.fillRect(12, 12, 212, 280);
    cx.strokeStyle = '#38bdf8'; cx.lineWidth = 1.5; cx.strokeRect(12, 12, 212, 280);
    cx.fillStyle = '#93c5fd'; cx.font = 'bold 9px monospace'; cx.textAlign = 'center';
    cx.fillText('TAPETE ESD — CELULAR ABIERTO', 118, 25);

    // Chasis metálico detallado del celular abierto (izquierda)
    cx.fillStyle = damaged ? '#450a0a' : '#1e293b';
    cx.beginPath(); cx.roundRect(54, 34, 128, 240, 16); cx.fill();
    cx.strokeStyle = damaged ? '#ef4444' : '#94a3b8'; cx.lineWidth = 3; cx.stroke();
    // Botones laterales del celular
    cx.fillStyle = '#64748b';
    cx.fillRect(182, 76, 4, 24);
    cx.fillRect(182, 110, 4, 16);

    // Placa madre verde con microchips y módulo de cámara trasera
    cx.fillStyle = '#14532d';
    cx.fillRect(62, 44, 112, 218);
    // Chips IC y bobinas
    cx.fillStyle = '#0f172a'; cx.fillRect(70, 52, 26, 26); // cámara
    cx.fillStyle = '#38bdf8'; cx.beginPath(); cx.arc(83, 65, 7, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#1e293b'; cx.fillRect(106, 54, 32, 22); // CPU
    cx.fillStyle = '#facc15'; cx.fillRect(146, 54, 18, 22); // conector dorado
    // Guías serigrafiadas de polaridad/orientación en la placa según el paso actual
    const sl = cur.slot;
    if (!oldRemoved) {
      // Pieza dañada con grietas/hinchazón/quemadura
      cx.fillStyle = cur.id === 'battery' ? '#991b1b' : cur.id === 'screen' ? '#334155' : '#7c2d12';
      cx.fillRect(sl.x, sl.y, sl.w, sl.h);
      cx.strokeStyle = '#facc15'; cx.lineWidth = 2.2; cx.strokeRect(sl.x, sl.y, sl.w, sl.h);
      cx.strokeStyle = '#fecaca'; cx.lineWidth = 2;
      cx.beginPath();
      cx.moveTo(sl.x + 6, sl.y + 6); cx.lineTo(sl.x + sl.w - 6, sl.y + sl.h - 6);
      cx.moveTo(sl.x + sl.w - 6, sl.y + 6); cx.lineTo(sl.x + 6, sl.y + sl.h - 6);
      cx.stroke();
      cx.fillStyle = '#fef08a'; cx.font = 'bold 9.5px monospace'; cx.textAlign = 'center';
      cx.fillText('DAÑADA', sl.x + sl.w / 2, sl.y + sl.h / 2 - 4);
      cx.fillText('TOCAR: RETIRAR', sl.x + sl.w / 2, sl.y + sl.h / 2 + 10);
    } else if (!damaged) {
      // Ranura abierta CON MARCAS CLARAS DE ORIENTACIÓN EN LA PLACA
      cx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      cx.fillRect(sl.x, sl.y, sl.w, sl.h);
      cx.strokeStyle = '#38bdf8'; cx.setLineDash([4, 4]); cx.lineWidth = 2;
      cx.strokeRect(sl.x, sl.y, sl.w, sl.h);
      cx.setLineDash([]);

      cx.textAlign = 'center';
      if (cur.id === 'battery') {
        cx.fillStyle = '#f59e0b'; cx.fillRect(sl.x + sl.w / 2 - 12, sl.y - 6, 24, 8);
        cx.fillStyle = '#ef4444'; cx.font = 'bold 12px monospace'; cx.fillText('+', sl.x + 16, sl.y + 20);
        cx.fillStyle = '#60a5fa'; cx.fillText('-', sl.x + sl.w - 16, sl.y + 20);
        cx.fillStyle = '#fde047'; cx.font = 'bold 8.5px monospace'; cx.fillText('▲ FLEX ARRIBA', sl.x + sl.w / 2, sl.y + 48);
      } else if (cur.id === 'screen') {
        cx.fillStyle = '#020617'; cx.fillRect(sl.x + sl.w / 2 - 16, sl.y + 2, 32, 10);
        cx.fillStyle = '#fde047'; cx.font = 'bold 8.5px monospace'; cx.fillText('▲ CÁMARA ARRIBA', sl.x + sl.w / 2, sl.y + 26);
        cx.fillStyle = '#f97316'; cx.fillRect(sl.x + sl.w / 2 - 12, sl.y + sl.h - 10, 24, 8);
        cx.fillStyle = '#fdba74'; cx.fillText('RIBBON ABAJO ▼', sl.x + sl.w / 2, sl.y + sl.h - 16);
      } else if (cur.id === 'port') {
        cx.fillStyle = '#facc15'; cx.font = 'bold 8px monospace'; cx.fillText('▲ PINES ARRIBA', sl.x + sl.w / 2, sl.y + 11);
        cx.fillStyle = '#38bdf8'; cx.fillText('USB-C ABAJO ▼', sl.x + sl.w / 2, sl.y + 30);
      }
      cx.fillStyle = '#ffffff'; cx.font = 'bold 8.5px monospace';
      cx.fillText('TOCAR: INSTALAR', sl.x + sl.w / 2, sl.y + sl.h / 2 + 12);
    }

    if (damaged) {
      cx.fillStyle = 'rgba(220, 38, 38, 0.42)';
      cx.fillRect(58, 38, 120, 232);
      cx.fillStyle = '#facc15'; cx.font = 'bold 13px monospace'; cx.textAlign = 'center';
      cx.fillText('💥 ¡CORTOCIRCUITO!', 118, 146);
      cx.fillStyle = '#fecaca'; cx.font = 'bold 10px monospace';
      cx.fillText('Mala orientación', 118, 166);
    }

    // === PANEL CENTRAL: MESA DE INSPECCIÓN VISUAL (MUESTRA EL REPUESTO GIRANDO 0° / 180°!) ===
    cx.fillStyle = '#1e293b'; cx.fillRect(234, 12, 124, 280);
    cx.strokeStyle = selectedPart ? (partInverted ? '#f59e0b' : '#22c55e') : '#475569';
    cx.lineWidth = 2; cx.strokeRect(234, 12, 124, 280);
    cx.fillStyle = '#e2e8f0'; cx.font = 'bold 9px monospace'; cx.textAlign = 'center';
    cx.fillText('🔍 INSPECCIÓN', 296, 28);
    cx.fillStyle = '#94a3b8'; cx.font = 'bold 8px monospace';
    cx.fillText('ORIENTACIÓN REAL', 296, 40);

    if (selectedPart) {
      // Dibuja el repuesto grande rotando físicamente 180° al pulsar Girar!
      drawCellTechPartGraphic(cx, selectedPart, 296, 146, 1.38, partInverted);
      cx.fillStyle = partInverted ? '#f59e0b' : '#22c55e';
      cx.fillRect(244, 232, 104, 24);
      cx.fillStyle = '#0f172a'; cx.font = 'bold 9.5px monospace';
      cx.fillText(partInverted ? '🔄 180° AL REVÉS' : '✅ 0° ALINEADO', 296, 247);
      cx.fillStyle = '#cbd5e1'; cx.font = 'bold 8px monospace';
      cx.fillText(partInverted ? 'Pulsa Girar 180°' : '¡Listo p/ instalar!', 296, 274);
    } else {
      cx.fillStyle = '#64748b'; cx.font = 'bold 9.5px monospace';
      cx.fillText('Selecciona un', 296, 138);
      cx.fillText('repuesto a la', 296, 154);
      cx.fillText('derecha →', 296, 170);
    }

    // === BANDEJA DERECHA DE REPUESTOS CON MINIATURAS REALES ===
    cx.fillStyle = '#1e293b'; cx.fillRect(368, 12, 140, 280);
    cx.strokeStyle = '#475569'; cx.lineWidth = 1.5; cx.strokeRect(368, 12, 140, 280);
    cx.fillStyle = '#cbd5e1'; cx.font = 'bold 9px monospace'; cx.textAlign = 'center';
    cx.fillText('REPUESTOS NUEVOS', 438, 28);

    for (const pt of partsTray) {
      const sel = selectedPart === pt.id;
      cx.fillStyle = sel ? '#0c4a6e' : '#334155';
      cx.beginPath(); cx.roundRect(pt.x - 58, pt.y - 30, 128, 66, 8); cx.fill();
      cx.strokeStyle = sel ? '#38bdf8' : '#64748b';
      cx.lineWidth = sel ? 2.5 : 1.5; cx.stroke();
      drawCellTechPartGraphic(cx, pt.id, pt.x - 32, pt.y + 2, 0.56, false);
      cx.fillStyle = '#ffffff'; cx.font = 'bold 9.5px monospace'; cx.textAlign = 'left';
      cx.fillText(pt.label, pt.x - 6, pt.y - 2);
      cx.fillStyle = sel ? '#fde047' : '#94a3b8'; cx.font = 'bold 8px monospace';
      cx.fillText(sel ? 'SELECCIONADO' : 'Tocar repuesto', pt.x - 6, pt.y + 15);
    }

    if (sparkTimer > 0) {
      for (let i = 0; i < 10; i++) {
        cx.fillStyle = i % 2 === 0 ? '#facc15' : '#38bdf8';
        cx.fillRect(118 + (Math.random() - 0.5) * 90, 150 + (Math.random() - 0.5) * 90, 5, 5);
      }
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
  const stop = () => { if (rafId) cancelAnimationFrame(rafId); };

  rotBtn.onclick = () => {
    if (damaged || !selectedPart) {
      fbEl.textContent = '⚠️ Primero selecciona un repuesto en la bandeja derecha.';
      return;
    }
    partInverted = !partInverted;
    const cur = tasks[step];
    fbEl.textContent = !partInverted
      ? `✅ Repuesto girado a 0° (${cur.cue}). ¡Ahora toca el celular para instalarlo!`
      : '🔄 Repuesto girado a 180° (boca abajo) — pulsa 🔄 otra vez para alinearlo.';
  };

  c.onclick = (e) => {
    if (damaged) return;
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 520;
    const my = ((e.clientY - rect.top) / rect.height) * 304;
    const cur = tasks[step];

    // 1. Clic en la bandeja derecha para seleccionar repuesto
    for (const pt of partsTray) {
      if (mx >= pt.x - 60 && mx <= pt.x + 70 && Math.abs(my - pt.y) < 34) {
        selectedPart = pt.id;
        partInverted = true; // Viene boca abajo para obligar a comprobar la orientación visual
        fbEl.textContent = `🔍 ${pt.label} en la Mesa de Inspección (está al revés 180°). Pulsa "🔄 Girar Repuesto 180°" para alinearlo.`;
        return;
      }
    }

    // 1b. Clic sobre la Mesa de Inspección también gira el repuesto
    if (selectedPart && mx >= 234 && mx <= 358 && my >= 12 && my <= 292) {
      partInverted = !partInverted;
      fbEl.textContent = !partInverted
        ? '✅ Repuesto alineado a 0°. ¡Toca la ranura del celular a la izquierda para instalar!'
        : '🔄 Repuesto girado al revés (180°). Vuelve a girarlo antes de instalar.';
      return;
    }

    // 2. Clic sobre el celular abierto (izquierda)
    if (mx >= 48 && mx <= 188 && my >= 30 && my <= 278) {
      if (!oldRemoved) {
        oldRemoved = true;
        fbEl.textContent = `✅ Pieza dañada retirada. ${cur.cue}. Elige el repuesto a la derecha y gíralo (🔄).`;
        return;
      }
      if (!selectedPart) {
        fbEl.textContent = '⚠️ Selecciona primero el repuesto correcto en la bandeja derecha.';
        return;
      }
      if (selectedPart !== cur.id || partInverted) {
        damaged = true;
        sparkTimer = 0.8;
        retryBtn.classList.remove('hidden');
        fbEl.textContent =
          selectedPart !== cur.id
            ? '💥 ¡ERROR! Instalaste el repuesto equivocado y el celular se dañó. Pulsa Nuevo Celular.'
            : '💥 ¡CORTOCIRCUITO! Instalaste la pieza al revés (180°) y el celular se quemó. Pulsa Nuevo Celular.';
        return;
      }

      step++;
      if (step >= tasks.length) {
        stop();
        modalEl.classList.add('hidden');
        onComplete({ won: true, score: 3 });
      } else {
        startStep();
      }
    }
  };

  retryBtn.onclick = () => {
    step = 0;
    startStep();
  };
  modalEl.querySelector('#mg-exit').onclick = () => { stop(); modalEl.classList.add('hidden'); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// 10. COMBUSTIBLES — Organizar Barriles de Petróleo antes de que Suba el Precio
// ============================================================================
function runFuelBarrelsGame(modalEl, building, onComplete) {
  const bays = [
    { id: 'diesel', label: '🟡 DIÉSEL', color: '#eab308', x: 80, y: 58, count: 0 },
    { id: 'gasolina', label: '🔴 GASOLINA', color: '#ef4444', x: 230, y: 58, count: 0 },
    { id: 'crudo', label: '⚫ CRUDO', color: '#334155', x: 380, y: 58, count: 0 }
  ];

  const makeBarrels = () => {
    const types = shuffleArray(['diesel', 'diesel', 'gasolina', 'gasolina', 'crudo', 'crudo']);
    return types.map((t, i) => ({
      id: i,
      type: t,
      x: 68 + (i % 3) * 155 + (i >= 3 ? 28 : -10),
      y: i < 3 ? 156 : 218,
      placed: false
    }));
  };

  let barrels = makeBarrels();
  let selectedId = null;
  let price = 9500;
  const maxPrice = 21000;
  let lost = false;
  let rafId = null;

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="max-width:520px;text-align:center;">
      <div class="dlg-head">
        <strong>🛢️ ${building.name} — Barriles de Petróleo</strong>
        <span class="badge" id="oil-st">$9.500 / $21.000</span>
      </div>
      <canvas id="oil-canvas" width="460" height="260" style="background:#1e293b;border-radius:8px;border:2px solid #f59e0b;margin:8px 0;cursor:pointer;max-width:100%;"></canvas>
      <p id="oil-fb" style="color:#ffd166;font-weight:700;min-height:20px;margin:4px 0 8px;font-size:12px;">
        ¡Organiza los 6 barriles en su bahía (🟡 Diésel, 🔴 Gasolina, ⚫ Crudo) antes de que el precio llegue a $21.000!
      </p>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button id="oil-retry" class="btn hidden" style="background:#f59e0b;color:#111;font-weight:800;">🔄 Reintentar</button>
        <button id="mg-exit" class="btn-small">Salir</button>
      </div>
    </div>`;

  const c = modalEl.querySelector('#oil-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#oil-st');
  const fbEl = modalEl.querySelector('#oil-fb');
  const retryBtn = modalEl.querySelector('#oil-retry');

  const colorFor = (t) => (t === 'diesel' ? '#eab308' : t === 'gasolina' ? '#ef4444' : '#475569');
  const labelFor = (t) => (t === 'diesel' ? 'DIÉSEL' : t === 'gasolina' ? 'GASOL.' : 'CRUDO');

  let lastT = performance.now();
  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (!lost) {
      price += 460 * dt; // Sube el precio constantemente hacia el tope de $21.000
      stEl.textContent = `📈 $${Math.round(price).toLocaleString('es-CO')} / $21.000`;
      if (price >= maxPrice) {
        price = maxPrice;
        lost = true;
        retryBtn.classList.remove('hidden');
        fbEl.textContent = '📈 ¡El combustible se disparó a $21.000! Pulsa Reintentar para organizar los barriles más rápido.';
      }
    }

    // Patio de almacenamiento de combustibles
    cx.fillStyle = '#334155'; cx.fillRect(0, 0, 460, 260);
    // Barra superior de precio al alza
    const pct = Math.min(1, (price - 9500) / (maxPrice - 9500));
    cx.fillStyle = '#0f172a'; cx.fillRect(14, 8, 432, 18);
    cx.fillStyle = pct > 0.72 ? '#ef4444' : pct > 0.4 ? '#f59e0b' : '#22c55e';
    cx.fillRect(16, 10, 428 * pct, 14);
    cx.fillStyle = '#ffffff'; cx.font = 'bold 9.5px monospace'; cx.textAlign = 'center';
    cx.fillText(`PRECIO COMBUSTIBLE SUBIENDO: $${Math.round(price).toLocaleString('es-CO')} (Tope $21.000)`, 230, 20.5);

    // 3 Bahías de almacenamiento arriba
    for (const bay of bays) {
      cx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      cx.fillRect(bay.x - 62, bay.y - 22, 124, 62);
      cx.strokeStyle = bay.color; cx.lineWidth = 2.5;
      cx.strokeRect(bay.x - 62, bay.y - 22, 124, 62);
      cx.fillStyle = '#ffffff'; cx.font = 'bold 10px monospace'; cx.textAlign = 'center';
      cx.fillText(bay.label, bay.x, bay.y - 6);
      cx.fillStyle = '#94a3b8'; cx.font = 'bold 9px monospace';
      cx.fillText(`${bay.count}/2 barriles`, bay.x, bay.y + 32);
      // Mini barriles ya apilados
      for (let k = 0; k < bay.count; k++) {
        cx.fillStyle = bay.color;
        cx.fillRect(bay.x - 26 + k * 28, bay.y + 2, 22, 20);
        cx.strokeStyle = '#0f172a'; cx.lineWidth = 1.5; cx.strokeRect(bay.x - 26 + k * 28, bay.y + 2, 22, 20);
      }
    }

    // 6 Barriles de petróleo desordenados en el patio
    for (const br of barrels) {
      if (br.placed) continue;
      const sel = selectedId === br.id;
      const col = colorFor(br.type);
      cx.fillStyle = 'rgba(0,0,0,0.28)';
      cx.beginPath(); cx.ellipse(br.x, br.y + 22, 22, 6, 0, 0, Math.PI * 2); cx.fill();
      // Cuerpo cilíndrico del barril con aros metálicos
      cx.fillStyle = col;
      cx.beginPath(); cx.roundRect(br.x - 19, br.y - 22, 38, 42, 6); cx.fill();
      cx.strokeStyle = sel ? '#fef08a' : '#0f172a';
      cx.lineWidth = sel ? 3.5 : 2; cx.stroke();
      cx.fillStyle = 'rgba(255,255,255,0.28)';
      cx.fillRect(br.x - 18, br.y - 10, 36, 3);
      cx.fillRect(br.x - 18, br.y + 6, 36, 3);
      cx.fillStyle = '#ffffff'; cx.font = 'bold 8px monospace'; cx.textAlign = 'center';
      cx.fillText(labelFor(br.type), br.x, br.y + 2);
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
  const stop = () => { if (rafId) cancelAnimationFrame(rafId); };

  c.onclick = (e) => {
    if (lost) return;
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 460;
    const my = ((e.clientY - rect.top) / rect.height) * 260;

    // 1. Seleccionar un barril del patio
    for (const br of barrels) {
      if (!br.placed && Math.hypot(mx - br.x, my - br.y) < 28) {
        selectedId = br.id;
        fbEl.textContent = `🛢️ Barril de ${labelFor(br.type)} seleccionado — ahora toca su bahía arriba.`;
        return;
      }
    }

    // 2. Depositar barril en su bahía correspondiente
    if (selectedId !== null) {
      const br = barrels.find((b) => b.id === selectedId);
      for (const bay of bays) {
        if (Math.abs(mx - bay.x) < 64 && Math.abs(my - bay.y) < 36) {
          if (br && br.type === bay.id) {
            br.placed = true;
            bay.count++;
            selectedId = null;
            const totalPlaced = barrels.filter((x) => x.placed).length;
            fbEl.textContent = `✅ ¡Barril organizado en ${bay.label}! (${totalPlaced}/6)`;
            if (totalPlaced >= 6) {
              stop();
              modalEl.classList.add('hidden');
              onComplete({ won: true, score: 6 });
            }
          } else {
            price = Math.min(maxPrice - 100, price + 350);
            fbEl.textContent = `⚠️ Bahía equivocada — ese barril es ${labelFor(br.type)} (el precio subió un poco).`;
          }
          return;
        }
      }
    }
  };

  retryBtn.onclick = () => {
    barrels = makeBarrels();
    bays.forEach((b) => (b.count = 0));
    selectedId = null;
    price = 9500;
    lost = false;
    retryBtn.classList.add('hidden');
    fbEl.textContent = '¡Organiza los 6 barriles rápido antes de que llegue a $21.000!';
  };
  modalEl.querySelector('#mg-exit').onclick = () => { stop(); modalEl.classList.add('hidden'); onComplete({ won: false, exited: true }); };
}

// ============================================================================
// 11. CEMENTERIO — Cambiar Flores Marchitas + Bonus Pared Caída y Caja Misteriosa
// ============================================================================
function runCemeteryFlowersGame(modalEl, building, onComplete) {
  const RECORD_LIMIT = 10.0; // Tiempo récord para derribar la pared y revelar la Caja Misteriosa
  const graves = [
    { x: 78, y: 126, fresh: false, color: '#f43f5e' },
    { x: 230, y: 126, fresh: false, color: '#eab308' },
    { x: 382, y: 126, fresh: false, color: '#a855f7' },
    { x: 78, y: 212, fresh: false, color: '#38bdf8' },
    { x: 230, y: 212, fresh: false, color: '#fb923c' },
    { x: 382, y: 212, fresh: false, color: '#ec4899' }
  ];

  let elapsed = 0;
  let allDone = false;
  let wallCollapsed = false;
  let collapseAnim = 0;
  let rafId = null;
  let lastT = performance.now();

  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="max-width:520px;text-align:center;">
      <div class="dlg-head">
        <strong>🌺 ${building.name} — Flores del Cementerio</strong>
        <span class="badge" id="cem-st">⏱️ 0.0s | 0/6 Tumbas</span>
      </div>
      <canvas id="cem-canvas" width="460" height="265" style="background:#14532d;border-radius:8px;border:2px solid #94a3b8;margin:8px 0;cursor:pointer;max-width:100%;"></canvas>
      <p id="cem-fb" style="color:#ffd166;font-weight:700;min-height:20px;margin:4px 0 8px;font-size:12px;">
        Toca cada tumba con flores marchitas (🥀) para poner flores frescas (🌺). ¡Hazlo en menos de 10s para un BONUS misterioso!
      </p>
      <button id="mg-exit" class="btn-small">Salir</button>
    </div>`;

  const c = modalEl.querySelector('#cem-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#cem-st');
  const fbEl = modalEl.querySelector('#cem-fb');

  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if (!allDone) {
      elapsed += dt;
      const doneCnt = graves.filter((g) => g.fresh).length;
      stEl.textContent = `⏱️ ${elapsed.toFixed(1)}s (Récord < ${RECORD_LIMIT}s) | ${doneCnt}/6`;
    } else if (wallCollapsed && collapseAnim < 1) {
      collapseAnim = Math.min(1, collapseAnim + dt * 1.4);
    }

    const shake = wallCollapsed && collapseAnim < 0.7 ? (Math.random() - 0.5) * 8 : 0;
    cx.save();
    cx.translate(shake, 0);

    // Césped tranquilo del cementerio
    cx.fillStyle = '#166534'; cx.fillRect(0, 0, 460, 265);
    cx.fillStyle = '#15803d';
    for (let gx = 0; gx < 460; gx += 46) cx.fillRect(gx, 66, 22, 199);

    // Muro trasero de piedra del cementerio (se derrumba en el centro si logras tiempo récord!)
    cx.fillStyle = '#64748b';
    if (!wallCollapsed) {
      cx.fillRect(0, 0, 460, 58);
      cx.strokeStyle = '#334155'; cx.lineWidth = 1.5;
      for (let bx = 0; bx < 460; bx += 38) {
        cx.strokeRect(bx, 4, 38, 24);
        cx.strokeRect(bx - 16, 28, 38, 26);
      }
    } else {
      // Muro izquierdo y derecho intactos, centro derrumbado develando hueco oscuro con la CAJA MISTERIOSA
      cx.fillRect(0, 0, 155, 58);
      cx.fillRect(305, 0, 155, 58);
      cx.fillStyle = '#0f172a';
      cx.fillRect(155, 0, 150, 62);
      // Ladrillos caídos del muro
      cx.fillStyle = '#94a3b8';
      for (let r = 0; r < 7; r++) {
        cx.fillRect(158 + r * 20, 46 + (r % 2) * 8 * collapseAnim, 14, 9);
      }
      // Resplandor misterioso + CAJA MISTERIOSA (???)
      const glow = 0.5 + 0.5 * Math.sin(now * 0.008);
      cx.fillStyle = `rgba(250, 204, 21, ${0.28 + glow * 0.35})`;
      cx.beginPath(); cx.arc(230, 32, 34, 0, Math.PI * 2); cx.fill();
      cx.fillStyle = '#78350f';
      cx.fillRect(204, 14, 52, 34);
      cx.strokeStyle = '#ffd166'; cx.lineWidth = 2.5; cx.strokeRect(204, 14, 52, 34);
      cx.fillStyle = '#fef08a'; cx.font = 'bold 12px monospace'; cx.textAlign = 'center';
      cx.fillText('📦 ???', 230, 35);
      cx.fillStyle = '#ffffff'; cx.font = 'bold 8.5px monospace';
      cx.fillText('¡TOCAR CAJA!', 230, 58);
    }

    // 6 Lápidas / Tumbas con floreros
    for (const g of graves) {
      // Lápida de piedra con arco superior
      cx.fillStyle = '#cbd5e1';
      cx.beginPath(); cx.roundRect(g.x - 28, g.y - 42, 56, 48, [22, 22, 2, 2]); cx.fill();
      cx.strokeStyle = '#475569'; cx.lineWidth = 2; cx.stroke();
      cx.fillStyle = '#64748b';
      cx.fillRect(g.x - 3, g.y - 32, 6, 18);
      cx.fillRect(g.x - 9, g.y - 27, 18, 5);
      // Base y florero
      cx.fillStyle = '#94a3b8'; cx.fillRect(g.x - 34, g.y + 4, 68, 10);
      cx.fillStyle = '#7c2d12'; cx.fillRect(g.x - 9, g.y + 8, 18, 14);

      if (!g.fresh) {
        // Flores marchitas caídas cafés
        cx.font = '20px sans-serif'; cx.textAlign = 'center';
        cx.fillText('🥀', g.x, g.y + 12);
        cx.fillStyle = '#fef08a'; cx.font = 'bold 8.5px monospace';
        cx.fillText('CAMBIAR', g.x, g.y + 32);
      } else {
        // Ramo fresco colorido y brillante
        cx.fillStyle = '#22c55e';
        cx.fillRect(g.x - 6, g.y - 2, 12, 12);
        cx.fillStyle = g.color;
        ctxCircle(cx, g.x - 7, g.y - 4, 6);
        ctxCircle(cx, g.x + 7, g.y - 4, 6);
        ctxCircle(cx, g.x, g.y - 10, 7);
        cx.fillStyle = '#fef08a';
        ctxCircle(cx, g.x, g.y - 10, 2.5);
      }
    }

    cx.restore();
    rafId = requestAnimationFrame(tick);
  };
  const ctxCircle = (context, x, y, r) => {
    context.beginPath(); context.arc(x, y, r, 0, Math.PI * 2); context.fill();
  };
  rafId = requestAnimationFrame(tick);
  const stop = () => { if (rafId) cancelAnimationFrame(rafId); };

  c.onclick = (e) => {
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 460;
    const my = ((e.clientY - rect.top) / rect.height) * 265;

    // Si cayó la pared en tiempo récord, tocar la Caja Misteriosa la recoge para llevarla a la Policía!
    if (wallCollapsed && mx >= 170 && mx <= 290 && my <= 68) {
      stop();
      modalEl.classList.add('hidden');
      onComplete({ won: true, bonusMysteryBox: true, recordTime: elapsed });
      return;
    }

    if (allDone) return;
    for (const g of graves) {
      if (!g.fresh && Math.hypot(mx - g.x, my - g.y) < 42) {
        g.fresh = true;
        const doneCnt = graves.filter((x) => x.fresh).length;
        if (doneCnt >= graves.length) {
          allDone = true;
          if (elapsed <= RECORD_LIMIT) {
            wallCollapsed = true;
            fbEl.textContent = `⚡ ¡TIEMPO RÉCORD (${elapsed.toFixed(1)}s)! ¡Una pared del cementerio cayó revelando una CAJA MISTERIOSA! Tócala para llevarla a la Policía.`;
          } else {
            fbEl.textContent = `🌺 ¡Flores cambiadas en ${elapsed.toFixed(1)}s! (Hazlo en menos de ${RECORD_LIMIT}s para descubrir el secreto del muro)`;
            setTimeout(() => { stop(); modalEl.classList.add('hidden'); onComplete({ won: true, bonusMysteryBox: false }); }, 1200);
          }
        } else {
          fbEl.textContent = `🌺 Flores frescas colocadas (${doneCnt}/6) — ¡rápido para el tiempo récord!`;
        }
        break;
      }
    }
  };

  modalEl.querySelector('#mg-exit').onclick = () => { stop(); modalEl.classList.add('hidden'); onComplete({ won: false, exited: true }); };
}

function runRiverEcoGame(modalEl, building, onComplete) {
  let cleaned = 0;
  let rafId = null;
  let ecoMood = 'idle';
  let moodTimer = 0;
  const trashIcons = ['🧴', '🛍️', '🥤', '🛢️'];
  const items = [];
  for (let i = 0; i < 12; i++) {
    items.push({
      x: -i * 86,
      y: 146 + ((i * 53) % 168),
      isTrash: i % 3 !== 2,
      icon: i % 3 !== 2 ? trashIcons[i % trashIcons.length] : '🐟',
      speed: 75 + (i % 3) * 20,
      removed: false
    });
  }
  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="dlg-box" style="text-align:center;">
      <div class="dlg-head"><strong>🌊 ${building.name} — Guardiana del Río Rolda</strong><span class="badge" id="riv-st">0/6 Residuos</span></div>
      <canvas id="riv-canvas" width="640" height="380" style="background:#0284c7;cursor:pointer;"></canvas>
      <div class="mg-fs-footer">
        <p id="riv-fb" class="mg-fs-fb">🌊 Toca los residuos plásticos (🧴🛍️🥤) en la corriente del río para limpiar el agua. ¡Protege a los peces (🐟)!</p>
        <button id="mg-exit" class="btn-small">✕ Salir</button>
      </div>
    </div>`;
  const c = modalEl.querySelector('#riv-canvas');
  const cx = c.getContext('2d');
  const stEl = modalEl.querySelector('#riv-st');
  const fbEl = modalEl.querySelector('#riv-fb');
  let lastT = performance.now();

  const tick = (now) => {
    if (!document.body.contains(c) || modalEl.classList.contains('hidden')) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (moodTimer > 0) moodTimer -= dt; else ecoMood = 'idle';

    // Orilla norte verde con bosque y guardabosques + Luci reaccionando
    cx.fillStyle = '#15803d'; cx.fillRect(0, 0, 640, 118);
    cx.fillStyle = '#22c55e'; cx.fillRect(0, 88, 640, 30);
    // Árboles meciendo sus copas
    for (let tx = 40; tx < 620; tx += 95) {
      const sw = Math.sin(now * 0.002 + tx) * 4;
      cx.fillStyle = '#78350f'; cx.fillRect(tx - 5, 48, 10, 46);
      cx.fillStyle = '#166534'; cx.beginPath(); cx.arc(tx + sw, 40, 26, 0, Math.PI * 2); cx.fill();
    }
    drawLuciCharacter(cx, 250, 96, { facing: 'down', walkPhase: now * 0.007, scale: 1.15 });
    drawNpcCharacter(cx, { id: 'ranger_rio', shirt: '#047857', hair: '#292524', roaming: false }, 380, 96, now * 0.006);
    cx.font = '18px sans-serif'; cx.textAlign = 'center';
    cx.fillText(ecoMood === 'good' ? '🌿👏' : ecoMood === 'fish' ? '🐟⚠️' : '💧', 380, 52);

    // Corriente viva del Río Rolda con ondas brillantes
    const waterGrad = cx.createLinearGradient(0, 118, 0, 336);
    waterGrad.addColorStop(0, '#0369a1');
    waterGrad.addColorStop(0.5, '#0284c7');
    waterGrad.addColorStop(1, '#0ea5e9');
    cx.fillStyle = waterGrad; cx.fillRect(0, 118, 640, 218);
    cx.fillStyle = 'rgba(255,255,255,0.2)';
    for (let y = 136; y < 326; y += 38) {
      cx.fillRect(((now * 0.09 + y * 5) % 700) - 60, y, 74, 5);
    }
    // Orilla sur con piedras y vegetación
    cx.fillStyle = '#166534'; cx.fillRect(0, 336, 640, 44);
    cx.fillStyle = '#64748b';
    for (let rx = 24; rx < 620; rx += 54) {
      cx.beginPath(); cx.ellipse(rx, 342, 18, 8, 0, 0, Math.PI * 2); cx.fill();
    }

    cx.font = '32px sans-serif';
    cx.textAlign = 'center';
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.removed) continue;
      it.x += it.speed * dt;
      if (it.x > 670) it.x = -40;
      const bob = Math.sin(now * 0.006 + i) * 5;
      cx.fillText(it.icon, it.x, it.y + bob + 10);
    }
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
  const stop = () => { if (rafId) cancelAnimationFrame(rafId); };

  c.onclick = (e) => {
    const rect = c.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 640;
    const my = ((e.clientY - rect.top) / rect.height) * 380;
    for (const it of items) {
      if (!it.removed && Math.hypot(mx - it.x, my - it.y) < 34) {
        if (it.isTrash) {
          it.removed = true;
          cleaned++;
          ecoMood = 'good'; moodTimer = 0.9;
          stEl.textContent = `${cleaned}/6 Residuos`;
          fbEl.textContent = `✅ ¡Residuo retirado! El Río Rolda vuelve a brillar (${cleaned}/6).`;
          if (cleaned >= 6) { stop(); onComplete({ won: true }); }
        } else {
          ecoMood = 'fish'; moodTimer = 1.0;
          fbEl.textContent = '🐟 ¡Cuidado! Deja nadar libremente a los peces nativos.';
        }
        break;
      }
    }
  };
  modalEl.querySelector('#mg-exit').onclick = () => { stop(); onComplete({ won: false, exited: true }); };
}

/**
 * Lanzador central de minijuegos personalizados gráficos en PANTALLA COMPLETA.
 */
export function launchCustomMinigame(type, modalEl, building, onComplete) {
  let fsObserver = null;
  const finishWrapped = (res) => {
    if (fsObserver) {
      fsObserver.disconnect();
      fsObserver = null;
    }
    cleanupFullscreenModal(modalEl);
    onComplete(res);
  };

  const runInFullscreen = (fn) => {
    fn();
    promoteModalToFullscreen(modalEl);
    if (fsObserver) fsObserver.disconnect();
    fsObserver = new MutationObserver(() => {
      if (!modalEl.classList.contains('hidden')) {
        promoteModalToFullscreen(modalEl);
      }
    });
    fsObserver.observe(modalEl, { childList: true, subtree: false });
  };

  const configs = {
    museum: {
      title: 'Museo Rayo — Curaduría de 10 Obras',
      icon: '🎨',
      goal: 'Observa las 10 obras figurativas y geométricas e identifica su estilo artístico: Intaglio, Puntillismo, Maderismo o Impresionismo (mínimo 7/10 aciertos).',
      controls: 'Haz clic o toca el estilo correcto para cada obra en exhibición.',
      tip: 'Intaglio = pliegues geométricos (Omar Rayo); Puntillismo = paisajes/animales en puntos; Maderismo = retratos con vetas de madera; Impresionismo = escenas con pinceladas de luz.',
      run: () => runInFullscreen(() => runMuseumGame(modalEl, building, finishWrapped))
    },
    engineering: {
      title: `${building.name} — Mesa Sísmica`,
      icon: '🏗️',
      goal: 'Suelda los refuerzos diagonales en X sobre los 3 pisos de la maqueta y supera la vibración sísmica.',
      controls: 'Toca directamente cada piso en el plano y luego presiona Activar Mesa Sísmica.',
      run: () => runInFullscreen(() => runEngineeringGame(modalEl, building, finishWrapped))
    },
    kindergarten: {
      title: 'Jardín Infantil — Mochila Segura',
      icon: '🎒',
      goal: 'Empaca los 4 elementos seguros dentro de la mochila infantil evitando objetos peligrosos.',
      controls: 'Haz clic o toca los objetos seguros alrededor de la mochila.',
      run: () => runInFullscreen(() => runKindergartenPackGame(modalEl, building, finishWrapped))
    },
    nursing_home: {
      title: 'Ancianato Hogar San José — Ronda de Cuidado',
      icon: '❤️',
      goal: 'Entrega a cada residente el cuidado que pide en su burbuja visual.',
      controls: 'Toca el elemento en la bandeja inferior y luego toca al adulto mayor indicado.',
      run: () => runInFullscreen(() => runNursingHomeGame(modalEl, building, finishWrapped))
    },
    market: {
      title: 'Supermercados y Galería — Abasto Campesino',
      icon: '🧺',
      goal: 'Recoge 6 frutas frescas del Valle en la banda transportadora evitando cascajo y plagas.',
      controls: 'Toca directamente las frutas frescas mientras avanzan por la mesa.',
      run: () => runInFullscreen(() => runMarketSorterGame(modalEl, building, finishWrapped))
    },
    civic_coe: {
      title: 'Alcaldía — Entrega de Mercados y Ayuda Humanitaria',
      icon: '🏛️',
      goal: 'Coordina a tus 3 funcionarios para entregar 10 mercados a la fila ciudadana, mientras bloqueas a los funcionarios poco escrupulosos que entran con sus amigos intentando llevarse donaciones de la estantería.',
      controls: 'Haz clic o toca a los 3 funcionarios azules para enviarlos por mercados, y toca a los funcionarios corruptos (🕶️) para bloquearlos antes de que lleguen a la estantería.',
      run: () => runInFullscreen(() => runCivicCoeMapGame(modalEl, building, finishWrapped))
    },
    celltech: {
      title: 'CellTech — Taller de Reparación de Celulares',
      icon: '📱',
      goal: 'Repara 3 fallas (cambiar batería, cambiar pantalla y cambiar puerto de carga). Retira la pieza dañada, selecciona el repuesto correcto y ALINEA el conector (🔄) antes de instalarlo — ¡si lo instalas mal el celular se daña!',
      controls: 'Toca la pieza dañada para retirarla • Selecciona repuesto a la derecha • Pulsa 🔄 Alinear • Toca el celular para instalar.',
      run: () => runInFullscreen(() => runCellTechRepairGame(modalEl, building, finishWrapped))
    },
    agro_counter: {
      title: `${building.name} — Mostrador de Insumos Agrícolas y Pecuarios`,
      icon: '🌾',
      goal: 'Atiende uno por uno a 5 productores de las veredas La Tulia, La Montañuela y El Hobo despachando sus insumos Pecuarios y Agrícolas y entregando la devuelta exacta en caja.',
      controls: 'Toca los insumos en cada estantería para ponerlos en el mostrador, toca un estante vacío para reponer stock y elige la devuelta correcta para cerrar cada compra.',
      run: () => runInFullscreen(() => runAgroCounterGame(modalEl, building, finishWrapped))
    },
    solar_grid: {
      title: `${building.name} — Red Solar RoldaNet`,
      icon: '☀️',
      goal: 'Alinea 3 circuitos de energía solar para restaurar conectividad limpia.',
      controls: 'Haz clic o toca cada nodo para rotarlo hasta formar una línea continua.',
      run: () => runInFullscreen(() => runSolarGridGame(modalEl, building, finishWrapped))
    },
    hospitality: {
      title: `${building.name} — Menús y Turismo por Nacionalidad`,
      icon: '🍽️',
      goal: 'Entrega a cada piloto internacional el menú o información turística acorde a su nacionalidad.',
      controls: 'Toca el menú o guía turística en la barra inferior y luego toca la mesa del piloto correspondiente.',
      run: () => runInFullscreen(() => runHospitalityGame(modalEl, building, finishWrapped))
    },
    stadium: {
      title: 'Estadio Municipal — Penales Solidarios',
      icon: '⚽',
      goal: 'Anota 3 goles de penal en 5 cobros ante el público de Roldanillo: fija la puntería esquivando al arquero y controla la barra de potencia en la zona verde.',
      controls: '1° toque: Fijar puntería • 2° toque: Disparar con la potencia adecuada (¡cuidado de no volarla!).',
      run: () => runInFullscreen(() => runStadiumPenalties(modalEl, building, finishWrapped))
    },
    fuel_barrels: {
      title: `${building.name} — Barriles de Petróleo`,
      icon: '🛢️',
      goal: 'Organiza los 6 barriles de combustible en sus bahías (Diésel, Gasolina y Crudo) antes de que el precio llegue al tope de $21.000.',
      controls: 'Toca un barril en el patio y luego toca la bahía correspondiente arriba.',
      run: () => runInFullscreen(() => runFuelBarrelsGame(modalEl, building, finishWrapped))
    },
    cemetery: {
      title: 'Cementerio Municipal — Flores y Misterio del Muro',
      icon: '🌺',
      goal: 'Cambia las flores marchitas (🥀) de las 6 tumbas por flores frescas. BONUS: Si lo logras en tiempo récord (< 10s), una pared caerá revelando una Caja Misteriosa para llevar a la Policía.',
      controls: 'Toca rápidamente cada tumba marchita y luego recoge la Caja Misteriosa si cae el muro.',
      run: () => runInFullscreen(() => runCemeteryFlowersGame(modalEl, building, finishWrapped))
    },
    river_eco: {
      title: `${building.name} — Guardiana del Agua`,
      icon: '🌊',
      goal: 'Retira 6 residuos flotantes del Río Rolda sin lastimar los peces.',
      controls: 'Toca directamente sobre las botellas/residuos (🧴) en el agua.',
      run: () => runInFullscreen(() => runRiverEcoGame(modalEl, building, finishWrapped))
    }
  };

  const cfg = configs[type];
  if (!cfg) {
    onComplete({ won: false, exited: true });
    return;
  }

  showMinigameInstructions(
    modalEl,
    { title: cfg.title, icon: cfg.icon, goal: cfg.goal, controls: cfg.controls, tip: cfg.tip },
    () => cfg.run(),
    () => finishWrapped({ won: false, exited: true })
  );
}
