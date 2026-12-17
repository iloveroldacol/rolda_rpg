import { WORLD_WIDTH, WORLD_HEIGHT, EXTERIOR_WORLDS } from '../data/world.js';
import { getSectorAt } from '../data/sectors.js';
import { createUrbanDecorations } from '../data/urban.js';
import { drawVehiclePixel } from '../engine/traffic.js';
import {
  drawLuciCharacter,
  drawNpcCharacter,
  drawDogPixel,
  drawCatPixel,
  drawHorsePixel,
  drawCowPixel,
  drawBirdPixel
} from '../engine/characters.js';

const HONORIFIC_PREFIXES = new Set(['don', 'doña', 'dona', 'sr.', 'sra.', 'dr.', 'dra.', 'profe', 'prof.', 'padre', 'tío', 'tía', 'tio', 'tia']);

export function formatPersonDisplayName(rawName) {
  if (!rawName) return '';
  const clean = String(rawName).replace(/\s*\([^)]*\)\s*/g, ' ').trim().replace(/\s+/g, ' ');
  const parts = clean.split(' ');
  if (parts.length <= 2) return clean;
  if (HONORIFIC_PREFIXES.has(parts[0].toLowerCase())) {
    return `${parts[0]} ${parts[1]}`;
  }
  return `${parts[0]} ${parts[1]}`;
}

const luciSheet = new Image();
let luciSheetReady = false;
luciSheet.onload = () => {
  luciSheetReady = true;
};
luciSheet.src = './assets/sprites/luci_sheet.png';

function drawLuciCrouchPose(ctx, sx, sy, facing) {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  if (facing === 'left') ctx.scale(-1, 1);

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(-16, 15, 34, 8);

  // Piernas dobladas en cuclillas + tenis púrpura
  ctx.fillStyle = '#2b4c7e'; // Shorts
  ctx.fillRect(-10, 4, 18, 8);
  ctx.fillStyle = '#c68642'; // Rodillas adelante
  ctx.fillRect(4, 5, 8, 8);
  ctx.fillStyle = '#6a1b9a'; // Tenis púrpura
  ctx.fillRect(-8, 12, 12, 6);
  ctx.fillRect(6, 12, 11, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-8, 16, 12, 2);
  ctx.fillRect(6, 16, 11, 2);

  // Morral escolar inclinado atrás
  ctx.fillStyle = '#5a189a';
  ctx.fillRect(-18, -14, 11, 18);
  ctx.fillStyle = '#9d4edd';
  ctx.fillRect(-17, -11, 8, 9);

  // Torso agachado hacia adelante (chaqueta azul turquí + camiseta rosa/blanco)
  ctx.fillStyle = '#0d2b45';
  ctx.fillRect(-9, -11, 18, 16);
  ctx.fillStyle = '#ff758f';
  ctx.fillRect(2, -9, 7, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(4, -7, 4, 8);

  // Brazo apoyado abajo
  ctx.fillStyle = '#0d2b45';
  ctx.fillRect(2, -3, 7, 10);
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(4, 6, 5, 5);

  // Cabeza bajada (tamaño normal, sin aplastar)
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-4, -27, 17, 17);
  ctx.fillStyle = '#141414'; // Cabello negro + cola alta cayendo atrás
  ctx.fillRect(-6, -30, 20, 7);
  ctx.fillRect(-14, -27, 9, 14);
  ctx.fillStyle = '#9d4edd'; // Moña púrpura
  ctx.fillRect(-8, -28, 4, 5);
  // Ojo y sonrisa
  ctx.fillStyle = '#111';
  ctx.fillRect(8, -21, 3, 4);
  ctx.fillStyle = '#fff';
  ctx.fillRect(8, -21, 1, 1);
  ctx.fillStyle = '#a44a3f';
  ctx.fillRect(7, -14, 4, 2);

  ctx.restore();
}

export function drawLuciSprite(
  ctx,
  sx,
  sy,
  walkPhase,
  facing = 'down',
  moving = false,
  crouching = false,
  carrying = false
) {
  if (crouching) {
    drawLuciCrouchPose(ctx, sx, sy, facing);
    return;
  }

  if (!luciSheetReady) {
    drawLuciPixel(ctx, sx, sy, walkPhase, facing === 'left' ? -1 : 1, crouching);
    return;
  }

  const cellW = 64;
  const cellH = 80;
  const rowMap = { down: 0, up: 1, right: 2, left: 2 };
  const row = rowMap[facing] ?? 0;

  let col = 0;
  if (moving) {
    const seq = [0, 1, 2, 1];
    col = seq[Math.floor(walkPhase * 1.4) % seq.length];
  }

  const drawW = 52;
  const drawH = 65;

  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(-15, 16, 30, 8);

  if (facing === 'left') {
    ctx.scale(-1, 1);
  }

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    luciSheet,
    col * cellW,
    row * cellH,
    cellW,
    cellH,
    -drawW / 2,
    -drawH + 20,
    drawW,
    drawH
  );

  ctx.restore();
}

/**
 * Comprueba si una posición (tx, ty) con radio dado colisiona con límites del mundo,
 * edificios sólidos (excluyendo parques transitables) o escombros activos.
 * Devuelve el primer edificio sólido impactado o { blocked: true, reason } / null si está libre.
 */
export function findBlockingStructure(tx, ty, radius, buildings = [], debrisList = []) {
  if (tx < radius + 10 || tx > WORLD_WIDTH - radius - 10 || ty < radius + 10 || ty > WORLD_HEIGHT - radius - 10) {
    return { kind: 'boundary', name: 'Límite del mapa' };
  }
  for (const b of buildings) {
    if (!b || b.kind === 'park') continue;
    if (tx + radius > b.x && tx - radius < b.x + b.w && ty + radius > b.y + 10 && ty - radius < b.y + b.h) {
      return b;
    }
  }
  if (debrisList && debrisList.length > 0) {
    for (const d of debrisList) {
      if (!d.cleared && tx + radius > d.x && tx - radius < d.x + d.w && ty + radius > d.y && ty - radius < d.y + d.h) {
        return { kind: 'debris', name: d.label || 'Escombros en vía' };
      }
    }
  }
  return null;
}

export function isPositionBlocked(tx, ty, radius, buildings = [], debrisList = []) {
  return findBlockingStructure(tx, ty, radius, buildings, debrisList) !== null;
}

/**
 * Busca la posición libre más cercana en espiral (útil al cargar partida o ajustar bordes de acera).
 */
export function findSafeNearbyPosition(tx, ty, radius, buildings = [], debrisList = [], maxRadius = 220) {
  const clampedX = Math.max(radius + 14, Math.min(WORLD_WIDTH - radius - 14, tx));
  const clampedY = Math.max(radius + 14, Math.min(WORLD_HEIGHT - radius - 14, ty));
  if (!isPositionBlocked(clampedX, clampedY, radius, buildings, debrisList)) {
    return { x: clampedX, y: clampedY, adjusted: false };
  }
  for (let dist = 10; dist <= maxRadius; dist += 10) {
    for (let step = 0; step < 16; step++) {
      const ang = (step / 16) * Math.PI * 2;
      const candX = Math.max(radius + 14, Math.min(WORLD_WIDTH - radius - 14, clampedX + Math.cos(ang) * dist));
      const candY = Math.max(radius + 14, Math.min(WORLD_HEIGHT - radius - 14, clampedY + Math.sin(ang) * dist));
      if (!isPositionBlocked(candX, candY, radius, buildings, debrisList)) {
        return { x: candX, y: candY, adjusted: true };
      }
    }
  }
  return { x: 1465, y: 1625, adjusted: true };
}

/**
 * Detecta el destino/plataforma de ejecución:
 * - Meta tag `<meta name="rolda-target" content="android|ios|pc">` inyectado por cada instalador
 * - Capacitor nativo (`android` / `ios`)
 * - Detección automática por pantalla / táctil en navegador web
 */
export function detectDeviceTarget() {
  if (typeof document !== 'undefined') {
    const meta = document.querySelector('meta[name="rolda-target"]');
    const forced = (meta?.getAttribute('content') || '').trim().toLowerCase();
    if (forced === 'android' || forced === 'ios' || forced === 'pc') {
      return forced;
    }
  }
  try {
    const capPlat = window.Capacitor?.getPlatform?.();
    if (capPlat === 'android' || capPlat === 'ios') return capPlat;
  } catch {}
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android';
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      return 'ios';
    }
  }
  return 'pc';
}

/**
 * Calcula métricas de cámara responsivas por plataforma (Android / iOS / Tablet / PC)
 * preservando siempre la proporción 1:1 sin deformación en vertical ni horizontal:
 * - Móviles (Android / iOS): mayor zoom (vista más cercana, sprites y textos más grandes y legibles).
 * - PC: área visual amplia idéntica a la versión de escritorio.
 */
export function computeExplorerViewport(canvas) {
  const dpr = canvas._effectiveDpr || Math.min(window.devicePixelRatio || 1, 2);
  const cssW = Math.max(320, canvas.width / dpr);
  const cssH = Math.max(240, canvas.height / dpr);
  const minDim = Math.min(cssW, cssH);
  const maxDim = Math.max(cssW, cssH);
  const isPortrait = cssH > cssW;
  const target = detectDeviceTarget();
  const isMobileTarget = target === 'android' || target === 'ios';
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  let platform = 'pc';
  let worldZoom = 0.92;

  if (minDim <= 560 || (isMobileTarget && minDim <= 640)) {
    // Celular (Android / iOS / navegador móvil): vista más cercana con mayor zoom para mejor lectura y control
    platform = 'phone';
    worldZoom = isPortrait ? (cssW < 370 ? 1.42 : 1.54) : 1.48;
  } else if ((minDim <= 880 && maxDim <= 1280) && (isMobileTarget || isCoarsePointer)) {
    // Tablet (iPad / Tablet Android): balance cercano intermedio
    platform = 'tablet';
    worldZoom = isPortrait ? 1.18 : 1.12;
  } else if (minDim <= 880 && maxDim <= 1220 && target !== 'pc') {
    platform = 'tablet';
    worldZoom = isPortrait ? 1.12 : 1.06;
  } else {
    // PC / Escritorio: exactamente la misma área visual amplia de escritorio
    platform = 'pc';
    if (cssW >= 1800) worldZoom = 0.82;
    else if (cssW >= 1400) worldZoom = 0.88;
    else worldZoom = 0.94;
  }

  const viewWorldW = Math.min(WORLD_WIDTH, cssW / worldZoom);
  const viewWorldH = Math.min(WORLD_HEIGHT, cssH / worldZoom);

  return {
    dpr,
    cssW,
    cssH,
    isPortrait,
    target,
    platform,
    worldZoom,
    viewWorldW,
    viewWorldH
  };
}

export function resolveBuildingCollision(nx, ny, radius, buildings, curX, curY, vehicles = [], npcs = [], debrisList = []) {
  let x = nx;
  let y = ny;

  // Comprueba solo colisión contra estructuras estáticas (edificios, escombros, límites)
  const collidesWithSolid = (tx, ty) => isPositionBlocked(tx, ty, radius, buildings, debrisList);

  // Resolución por componentes (deslizamiento en paredes de edificios)
  if (collidesWithSolid(x, curY)) x = curX;
  if (collidesWithSolid(x, y)) y = curY;

  // Interacción elástica con Vehículos (deslizamiento tangente anti-encierro)
  for (const v of vehicles) {
    const hw = v.w / 2 + radius;
    const hh = v.h / 2 + radius;
    const dx = x - v.x;
    const dy = y - v.y;

    if (Math.abs(dx) < hw && Math.abs(dy) < hh) {
      const overlapX = hw - Math.abs(dx);
      const overlapY = hh - Math.abs(dy);

      // Deslizar por el eje de menor penetración
      if (overlapX < overlapY) {
        const signX = dx >= 0 ? 1 : -1;
        const testX = v.x + signX * hw;
        if (!collidesWithSolid(testX, y)) {
          x = testX;
        } else {
          // Si hay una pared detrás, deslizar verticalmente (tangente libre)
          const signY = dy >= 0 ? 1 : -1;
          const testY = y + signY * 6;
          if (!collidesWithSolid(x, testY)) y = testY;
        }
      } else {
        const signY = dy >= 0 ? 1 : -1;
        const testY = v.y + signY * hh;
        if (!collidesWithSolid(x, testY)) {
          y = testY;
        } else {
          // Si hay una pared detrás, deslizar horizontalmente (tangente libre)
          const signX = dx >= 0 ? 1 : -1;
          const testX = x + signX * 6;
          if (!collidesWithSolid(testX, y)) x = testX;
        }
      }
    }
  }

  // Interacción suave con NPCs
  for (const n of npcs) {
    const dist = Math.hypot(x - n.x, y - n.y);
    const minDist = radius + 14;
    if (dist < minDist && dist > 0.1) {
      const push = minDist - dist;
      const testX = x + ((x - n.x) / dist) * push;
      const testY = y + ((y - n.y) / dist) * push;
      if (!collidesWithSolid(testX, y)) x = testX;
      if (!collidesWithSolid(x, testY)) y = testY;
    }
  }

  return {
    x: Math.max(24, Math.min(WORLD_WIDTH - 24, x)),
    y: Math.max(24, Math.min(WORLD_HEIGHT - 24, y))
  };
}

export function drawLuciPixel(ctx, sx, sy, walkPhase, dirX, crouching = false) {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  if (dirX < 0) ctx.scale(-1, 1);

  const scale = 1.65;
  ctx.scale(scale, crouching ? scale * 0.72 : scale);

  const bob = crouching ? 2 : Math.sin(walkPhase) * 1.6;
  const legSwing = crouching ? 0 : Math.sin(walkPhase) * 2.8;

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(-10, 14, 20, 6);

  // Morral escolar detallado (atrás)
  ctx.fillStyle = '#4a148c';
  ctx.fillRect(-12, -7 + bob, 7, 14);
  ctx.fillStyle = '#9d4edd';
  ctx.fillRect(-11, -5 + bob, 5, 6);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-9, -1 + bob, 2, 2); // Hebilla

  // Piernas
  ctx.fillStyle = '#c68642';
  ctx.fillRect(-5, 6 + legSwing * 0.4, 4, 8);
  ctx.fillRect(1, 6 - legSwing * 0.4, 4, 8);

  // Pantalones cortos
  ctx.fillStyle = '#2b4c7e';
  ctx.fillRect(-6, 3 + bob, 12, 5);
  ctx.fillStyle = '#1d3557';
  ctx.fillRect(-1, 4 + bob, 2, 4);

  // Tenis púrpura tipo Converse con suela y puntera blanca
  ctx.fillStyle = '#6a1b9a';
  ctx.fillRect(-6, 12 + legSwing * 0.5, 6, 4);
  ctx.fillRect(1, 12 - legSwing * 0.5, 6, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-6, 15 + legSwing * 0.5, 6, 1.5);
  ctx.fillRect(1, 15 - legSwing * 0.5, 6, 1.5);
  ctx.fillRect(-1, 13 + legSwing * 0.5, 2, 2);
  ctx.fillRect(5, 13 - legSwing * 0.5, 2, 2);

  // Camiseta rosa con franja blanca
  ctx.fillStyle = '#ff758f';
  ctx.fillRect(-6, -8 + bob, 12, 11);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2, -7 + bob, 5, 8);

  // Chaqueta azul turquí con solapa
  ctx.fillStyle = '#0d2b45';
  ctx.fillRect(-7, -8 + bob, 4, 11);
  ctx.fillRect(3, -8 + bob, 4, 11);
  ctx.fillStyle = '#1b4965';
  ctx.fillRect(-6, -8 + bob, 2, 9);
  ctx.fillRect(4, -8 + bob, 2, 9);

  // Brazo adelante
  ctx.fillStyle = '#0d2b45';
  ctx.fillRect(-8, -6 + bob - legSwing * 0.3, 3, 7);
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-8, 1 + bob - legSwing * 0.3, 3, 3);

  // Cabeza (piel latina cálida)
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-6, -20 + bob, 12, 12);
  // Mejilla suave
  ctx.fillStyle = '#e07a5f';
  ctx.fillRect(1, -13 + bob, 2, 2);

  // Ojos con brillo
  ctx.fillStyle = '#1b1b1b';
  ctx.fillRect(0, -16 + bob, 2, 3);
  ctx.fillRect(4, -16 + bob, 2, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, -16 + bob, 1, 1);
  ctx.fillRect(4, -16 + bob, 1, 1);

  // Cabello negro + cola alta + moña púrpura (SIN casco)
  ctx.fillStyle = '#111111';
  ctx.fillRect(-7, -23 + bob, 14, 6);
  ctx.fillRect(-7, -20 + bob, 4, 9);
  // Cola alta definida
  ctx.fillRect(-11, -26 + bob, 6, 10);
  ctx.fillRect(-13, -23 + bob, 4, 9);
  // Moña púrpura
  ctx.fillStyle = '#9d4edd';
  ctx.fillRect(-8, -24 + bob, 3, 4);
  ctx.fillStyle = '#e0aaff';
  ctx.fillRect(-8, -24 + bob, 1.5, 2);

  ctx.restore();
}

function drawNpcPixel(ctx, npc, sx, sy) {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(1.6, 1.6);

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-9, 13, 18, 5);

  // Piernas y zapatos
  ctx.fillStyle = '#2b2d42';
  ctx.fillRect(-5, 5, 4, 8);
  ctx.fillRect(1, 5, 4, 8);
  ctx.fillStyle = '#111';
  ctx.fillRect(-6, 12, 5, 3);
  ctx.fillRect(1, 12, 5, 3);

  // Camisa / atuendo según sector
  ctx.fillStyle = npc.shirt;
  ctx.fillRect(-6, -8, 12, 13);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-2, -7, 4, 10);

  // Cabeza
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-5, -19, 10, 11);

  // Ojos
  ctx.fillStyle = '#1b1b1b';
  ctx.fillRect(-2, -15, 2, 2);
  ctx.fillRect(2, -15, 2, 2);

  // Cabello
  ctx.fillStyle = npc.hair;
  ctx.fillRect(-6, -22, 12, 5);

  // Indicador de diálogo
  ctx.fillStyle = npc.resolved ? '#52b788' : '#ffd166';
  ctx.fillRect(-3, -28, 6, 5);

  ctx.restore();
}

function drawPointedArch(ctx, cx, bottomY, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, bottomY);
  ctx.lineTo(cx - w / 2, bottomY - h * 0.62);
  ctx.quadraticCurveTo(cx - w / 4, bottomY - h, cx, bottomY - h);
  ctx.quadraticCurveTo(cx + w / 4, bottomY - h, cx + w / 2, bottomY - h * 0.62);
  ctx.lineTo(cx + w / 2, bottomY);
  ctx.closePath();
  ctx.fill();
}

function drawPineTree(ctx, tx, ty) {
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(tx - 3, ty - 14, 6, 14);
  const layers = [
    [16, -12],
    [13, -26],
    [10, -40],
    [7, -52]
  ];
  for (const [rw, dy] of layers) {
    ctx.fillStyle = '#1b4332';
    ctx.beginPath();
    ctx.moveTo(tx - rw, ty + dy);
    ctx.lineTo(tx, ty + dy - 18);
    ctx.lineTo(tx + rw, ty + dy);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBuilding25D(ctx, b, camX, camY, time = 0) {
  const x = Math.round(b.x - camX);
  const y = Math.round(b.y - camY);
  const depth = b.status === 'destruido' ? 14 : 30;

  // Sombra proyectada
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.fillRect(x + 7, y + 7, b.w, b.h);

  if (b.kind === 'ermita') {
    // --- IGLESIA LA ERMITA (Fiel a las fotografías reales) ---
    // Nave colonial blanca derecha + techo de teja de barro + jardín
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(x + 80, y + 24, b.w - 80, b.h - 24);
    ctx.strokeStyle = '#dee2e6';
    ctx.strokeRect(x + 80, y + 24, b.w - 80, b.h - 24);
    // Ventanas coloniales laterales
    ctx.fillStyle = '#495057';
    ctx.fillRect(x + 96, y + 48, 12, 22);
    ctx.fillRect(x + 124, y + 48, 12, 22);
    // Techo de tejas de barro inclinado
    ctx.fillStyle = '#8c3b2b';
    ctx.beginPath();
    ctx.moveTo(x + 76, y + 26);
    ctx.lineTo(x + 90, y - 6);
    ctx.lineTo(x + b.w + 4, y + 8);
    ctx.lineTo(x + b.w + 2, y + 28);
    ctx.closePath();
    ctx.fill();
    // Seto verde frente a la nave
    ctx.fillStyle = '#2d6a4f';
    ctx.fillRect(x + 86, y + b.h - 14, b.w - 90, 14);

    // Escalinata frontal de ladrillo
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(x - 2, y + b.h - 6, 86, 8);
    ctx.fillStyle = '#ced4da';
    ctx.fillRect(x + 2, y + b.h - 3, 78, 4);

    // Fachada principal de ladrillo terracota
    const fx = x + 4;
    const fw = 76;
    ctx.fillStyle = b.status === 'destruido' ? '#7a7267' : '#d96b43';
    ctx.fillRect(fx, y - 14, fw, b.h + 8);

    // Textura de hiladas de ladrillo y cornisas
    ctx.fillStyle = '#b54926';
    for (let ly = y - 10; ly < y + b.h - 8; ly += 8) {
      ctx.fillRect(fx + 2, ly, fw - 4, 1.5);
    }
    ctx.fillStyle = '#a43818';
    ctx.fillRect(fx - 2, y + 14, fw + 4, 4);
    ctx.fillRect(fx - 2, y - 14, fw + 4, 4);

    // 4 contrafuertes / pináculos escalonados con remate triangular
    const pillars = [fx - 3, fx + 12, fx + fw - 20, fx + fw - 5];
    for (const px of pillars) {
      ctx.fillStyle = '#c85a32';
      ctx.fillRect(px, y - 28, 8, b.h + 22);
      ctx.fillStyle = '#adb5bd';
      ctx.beginPath();
      ctx.moveTo(px - 1, y - 28);
      ctx.lineTo(px + 4, y - 36);
      ctx.lineTo(px + 9, y - 28);
      ctx.closePath();
      ctx.fill();
    }

    // Espadaña / Campanario central con frontón curvo y dos arcos ojivales
    ctx.fillStyle = '#d96b43';
    ctx.fillRect(fx + 16, y - 56, 44, 44);
    ctx.beginPath();
    ctx.arc(fx + 38, y - 56, 22, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a43818';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dos arcos ojivales de campanas con el cielo azul al fondo
    drawPointedArch(ctx, fx + 29, y - 26, 11, 20, '#48cae4');
    drawPointedArch(ctx, fx + 47, y - 26, 11, 20, '#48cae4');
    // Campanas colgantes
    ctx.fillStyle = '#ced4da';
    ctx.beginPath();
    ctx.arc(fx + 29, y - 35, 3.5, Math.PI, 0);
    ctx.arc(fx + 47, y - 35, 3.5, Math.PI, 0);
    ctx.fill();

    // Cruz de hierro forjado en la cúspide
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(fx + 37, y - 92, 2.5, 16);
    ctx.fillRect(fx + 32, y - 87, 12, 2.5);

    // Ventana ojival central y dos nichos laterales
    drawPointedArch(ctx, fx + 38, y + 12, 11, 18, '#457b9d');
    drawPointedArch(ctx, fx + 11, y + 62, 9, 18, '#9e3a1c');
    drawPointedArch(ctx, fx + fw - 11, y + 62, 9, 18, '#9e3a1c');

    // Gran portal ojival con doble puerta de madera tallada (fiel a las fotos)
    drawPointedArch(ctx, fx + 38, y + b.h - 6, 34, 52, '#7a321a');
    drawPointedArch(ctx, fx + 38, y + b.h - 6, 28, 46, '#5a2512');
    ctx.fillStyle = '#3e1a0c';
    ctx.fillRect(fx + 37, y + b.h - 50, 2, 44);
    // Tablones verticales y remaches de hierro de la puerta
    ctx.fillStyle = '#2b1308';
    for (let lx = fx + 26; lx <= fx + 50; lx += 5) {
      ctx.fillRect(lx, y + b.h - 44, 1, 38);
    }

    // Poste de energía y cableado frontal como en la fotografía real
    ctx.fillStyle = '#6c757d';
    ctx.fillRect(fx + fw + 8, y - 68, 5, b.h + 64);
    ctx.fillStyle = '#343a40';
    ctx.fillRect(fx + fw - 4, y - 60, 28, 3.5);
    ctx.fillRect(fx + fw - 1, y - 46, 22, 3);
    ctx.fillStyle = '#ced4da';
    ctx.fillRect(fx + fw - 2, y - 63, 3, 3);
    ctx.fillRect(fx + fw + 20, y - 63, 3, 3);
    ctx.strokeStyle = '#212529';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fx - 40, y - 54);
    ctx.quadraticCurveTo(fx + fw / 2, y - 44, fx + fw + 8, y - 60);
    ctx.quadraticCurveTo(fx + fw + 60, y - 50, fx + fw + 130, y - 55);
    ctx.stroke();
  } else if (b.kind === 'sanchebas') {
    // --- IGLESIA "SANCHEBAS" (Parroquia San Sebastián - Parque Central) ---
    // Cuerpo central blanco/crema y techo terracota
    ctx.fillStyle = '#8c3b2b';
    ctx.fillRect(x + 12, y - 24, b.w - 24, 34);
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(x + 8, y, b.w - 16, b.h);

    // Dos torres campanario gemelas altas a los lados
    for (const tx of [x + 4, x + b.w - 36]) {
      ctx.fillStyle = '#f1faee';
      ctx.fillRect(tx, y - 54, 32, b.h + 54);
      ctx.strokeStyle = '#ced4da';
      ctx.strokeRect(tx, y - 54, 32, b.h + 54);
      // Cúpula terracota y cruz
      ctx.fillStyle = '#a63a2b';
      ctx.beginPath();
      ctx.arc(tx + 16, y - 54, 15, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(tx + 15, y - 78, 2, 10);
      ctx.fillRect(tx + 12, y - 75, 8, 2);
      // Ventanales de campanas
      drawPointedArch(ctx, tx + 16, y - 24, 12, 18, '#1d3557');
    }

    // Frontón central + rosetón/reloj + 3 portales en arco
    ctx.fillStyle = '#e9ecef';
    ctx.beginPath();
    ctx.moveTo(x + 36, y);
    ctx.lineTo(x + b.w / 2, y - 28);
    ctx.lineTo(x + b.w - 36, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y + 18, 9, 0, Math.PI * 2);
    ctx.fill();

    drawPointedArch(ctx, x + b.w / 2, y + b.h, 26, 42, '#582f0e');
    drawPointedArch(ctx, x + 20, y + b.h, 16, 30, '#582f0e');
    drawPointedArch(ctx, x + b.w - 20, y + b.h, 16, 30, '#582f0e');
  } else if (b.kind === 'dospinos') {
    // --- IGLESIA "LOS DOS PINOS" (La Trinidad) junto al Parque de los Poetas ---
    const damaged = b.status === 'destruido' || b.status === 'averiado';
    ctx.fillStyle = '#8c3b2b';
    ctx.fillRect(x + 6, y - 22, b.w - 12, 30);
    ctx.fillStyle = damaged ? '#d6ccc2' : '#f2e8cf';
    ctx.fillRect(x + 8, y, b.w - 16, b.h);

    // Torre campanario central (queda GRAVEMENTE AVERIADO tras el terremoto)
    ctx.save();
    if (damaged) {
      // Campanario partido, inclinado y con derrumbe parcial en la cúspide
      ctx.translate(x + b.w / 2, y - 16);
      ctx.rotate(0.14);
      ctx.fillStyle = '#d5bdaf';
      ctx.fillRect(-18, -36, 34, 42);
      // Vigas de madera expuestas y techo derrumbado
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(-16, -42, 26, 5);
      ctx.fillRect(-6, -48, 18, 4);
      ctx.strokeStyle = '#1b1b1b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -34);
      ctx.lineTo(4, -14);
      ctx.lineTo(-8, 4);
      ctx.stroke();
      ctx.restore();
      // Escombros del campanario en el suelo
      ctx.fillStyle = '#a63a2b';
      ctx.fillRect(x + b.w / 2 + 12, y + b.h - 14, 22, 12);
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(x + b.w / 2 - 28, y + b.h - 12, 18, 10);
    } else {
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(x + b.w / 2 - 18, y - 58, 36, 62);
      ctx.fillStyle = '#a63a2b';
      ctx.beginPath();
      ctx.moveTo(x + b.w / 2 - 20, y - 58);
      ctx.lineTo(x + b.w / 2, y - 78);
      ctx.lineTo(x + b.w / 2 + 20, y - 58);
      ctx.closePath();
      ctx.fill();
      drawPointedArch(ctx, x + b.w / 2, y - 28, 12, 18, '#1d3557');
      ctx.restore();
    }

    drawPointedArch(ctx, x + b.w / 2, y + b.h, 24, 38, '#7f4f24');

    // 3 pequeños pinos frente a la iglesia La Trinidad
    const drawSmallPine = (px, py) => {
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(px - 2, py - 4, 4, 8);
      for (const [rw, dy] of [[9, -4], [7, -11], [5, -17]]) {
        ctx.fillStyle = '#1b4332';
        ctx.beginPath();
        ctx.moveTo(px - rw, py + dy);
        ctx.lineTo(px, py + dy - 10);
        ctx.lineTo(px + rw, py + dy);
        ctx.closePath();
        ctx.fill();
      }
    };
    drawSmallPine(x + 22, y + b.h + 4);
    drawSmallPine(x + b.w / 2 - 32, y + b.h + 6);
    drawSmallPine(x + b.w - 22, y + b.h + 4);
  } else if (b.kind === 'university_republican') {
    // --- UNIVERSIDAD: EDIFICIO REPUBLICANO ANTIGUO (Patrimonio histórico, reparación profunda 5/5) ---
    const damaged = b.status === 'destruido' || b.status === 'averiado';
    // Fachada crema neoclásica republicana con columnas y frontón
    ctx.fillStyle = damaged ? '#c9bfb2' : '#f5ebe0';
    ctx.fillRect(x, y + 6, b.w, b.h - 6);
    ctx.strokeStyle = '#9c8977';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y + 6, b.w, b.h - 6);

    // Techo de teja de barro y frontón triangular republicano
    ctx.fillStyle = damaged ? '#6c4f3d' : '#8c3b2b';
    ctx.fillRect(x - 4, y - 16, b.w + 8, 24);
    ctx.fillStyle = damaged ? '#b5a899' : '#e3d5ca';
    ctx.beginPath();
    ctx.moveTo(x + b.w / 2 - 44, y + 6);
    ctx.lineTo(x + b.w / 2, y - 28);
    ctx.lineTo(x + b.w / 2 + 44, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7f5539';
    ctx.stroke();

    // Columnata y balcones republicanos de dos niveles
    ctx.fillStyle = '#ffffff';
    for (let cx = x + 14; cx < x + b.w - 10; cx += 28) {
      ctx.fillRect(cx, y + 14, 6, b.h - 22);
    }
    ctx.fillStyle = '#4a3f35';
    ctx.fillRect(x + 4, y + 54, b.w - 8, 5); // baranda balcón
    // Ventanales arqueados en segundo piso y portal central
    for (let wx = x + 22; wx < x + b.w - 22; wx += 28) {
      drawPointedArch(ctx, wx + 6, y + 50, 12, 22, damaged ? '#2b2d42' : '#457b9d');
    }
    drawPointedArch(ctx, x + b.w / 2, y + b.h, 24, 38, '#582f0e');
  } else if (b.kind === 'university') {
    // --- UNIVERSIDAD Y COLEGIOS (Queda GRAVEMENTE AVERIADA tras el terremoto) ---
    const damaged = b.status === 'destruido' || b.status === 'averiado';
    ctx.fillStyle = damaged ? '#8d8177' : '#f4a261';
    ctx.fillRect(x, y + 10, b.w, b.h - 10);
    // Ala superior / segundo piso
    ctx.fillStyle = damaged ? '#6c584c' : '#9e2a2b';
    if (damaged) {
      // Losa superior parcialmente colapsada y hundida en el centro
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 12);
      ctx.lineTo(x + 65, y - 16);
      ctx.lineTo(x + 115, y + 18);
      ctx.lineTo(x + 165, y - 18);
      ctx.lineTo(x + b.w + 4, y + 12);
      ctx.closePath();
      ctx.fill();
      // Columnas fracturadas y varillas expuestas
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 55, y + 14);
      ctx.lineTo(x + 75, y + 58);
      ctx.lineTo(x + 62, y + 105);
      ctx.moveTo(x + 140, y + 12);
      ctx.lineTo(x + 122, y + 66);
      ctx.lineTo(x + 148, y + 110);
      ctx.stroke();
      // Montículos de escombros y cinta amarilla de peligro
      ctx.fillStyle = '#495057';
      ctx.fillRect(x + 78, y + b.h - 18, 60, 18);
      ctx.fillStyle = '#ffbe0b';
      ctx.fillRect(x + 12, y + b.h - 8, b.w - 24, 4);
    } else {
      ctx.fillRect(x - 4, y - 22, b.w + 8, 34);
    }
    // Ventanales de aulas universitarias
    ctx.fillStyle = damaged ? '#2b2d42' : '#caf0f8';
    for (let wx = x + 16; wx < x + b.w - 26; wx += 36) {
      ctx.fillRect(wx, y + 26, 22, 18);
      ctx.fillRect(wx, y + 56, 22, 18);
    }
  } else if (b.kind === 'stadium') {
    // --- ESTADIO MUNICIPAL DE ROLDA ---
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = '#2d6a4f';
    ctx.fillRect(x + 18, y + 18, b.w - 36, b.h - 36);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 26, y + 24, b.w - 52, b.h - 48);
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y + b.h / 2, 16, 0, Math.PI * 2);
    ctx.stroke();
  } else if (b.kind === 'farm' || b.kind === 'crops') {
    // --- CAMPO, GRANJA AVÍCOLA Y CULTIVOS INTENSIVOS ---
    ctx.fillStyle = b.kind === 'farm' ? '#ddb892' : '#70e000';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = b.kind === 'farm' ? '#7f5539' : '#38b000';
    for (let ry = y + 14; ry < y + b.h - 14; ry += 18) {
      ctx.fillRect(x + 12, ry, b.w - 24, 7);
    }
    if (b.kind === 'farm') {
      // Galpón avícola con techo rojo
      ctx.fillStyle = '#bc6c25';
      ctx.fillRect(x + 24, y + 20, 90, 48);
      ctx.fillStyle = '#9e2a2b';
      ctx.fillRect(x + 20, y + 6, 98, 20);
    }
  } else if (b.kind === 'obelisk') {
    // --- PARQUE DE LOS POETAS Y SU OBELISCO INTACTO ---
    ctx.fillStyle = '#52b788';
    ctx.fillRect(x, y, b.w, b.h);
    // Senderos adoquinados en cruz y glorieta central
    ctx.fillStyle = '#d9ae94';
    ctx.fillRect(x + b.w / 2 - 10, y, 20, b.h);
    ctx.fillRect(x, y + b.h / 2 - 10, b.w, 20);
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y + b.h / 2, 26, 0, Math.PI * 2);
    ctx.fill();
    // Jardineras y bancas
    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.arc(x + 24, y + 26, 12, 0, Math.PI * 2);
    ctx.arc(x + b.w - 24, y + 26, 12, 0, Math.PI * 2);
    ctx.fill();

    // Pedestal escalonado + Obelisco blanco + Placa Cápsula del Tiempo 450 años
    const ox = x + b.w / 2;
    const oy = y + b.h / 2 + 6;
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(ox - 18, oy - 6, 36, 10);
    ctx.fillStyle = '#dee2e6';
    ctx.fillRect(ox - 14, oy - 16, 28, 12);
    // Placa dorada de la Cápsula del Tiempo
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(ox - 7, oy - 13, 14, 6);
    // Fuste piramidal del Obelisco
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(ox - 10, oy - 16);
    ctx.lineTo(ox - 5, oy - 78);
    ctx.lineTo(ox + 5, oy - 78);
    ctx.lineTo(ox + 10, oy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e9ecef';
    ctx.beginPath();
    ctx.moveTo(ox, oy - 16);
    ctx.lineTo(ox, oy - 78);
    ctx.lineTo(ox + 5, oy - 78);
    ctx.lineTo(ox + 10, oy - 16);
    ctx.closePath();
    ctx.fill();
    // Punta piramidión del Obelisco
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(ox - 5, oy - 78);
    ctx.lineTo(ox, oy - 90);
    ctx.lineTo(ox + 5, oy - 78);
    ctx.closePath();
    ctx.fill();
  } else if (b.kind === 'museum') {
    // --- MUSEO DEL TRAZO (Módulos Octogonales / Piramidales estilo Museo Rayo) ---
    ctx.fillStyle = '#ced4da';
    ctx.fillRect(x, y + 18, b.w, b.h - 18);
    const modules = [
      [x + 28, y + 45, 24],
      [x + 78, y + 38, 28],
      [x + 128, y + 46, 24],
      [x + 52, y + 84, 24],
      [x + 106, y + 84, 24]
    ];
    for (const [mx, my, mr] of modules) {
      // Paredes blancas del módulo octogonal
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx - mr, my - 12, mr * 2, 28);
      ctx.strokeStyle = '#adb5bd';
      ctx.strokeRect(mx - mr, my - 12, mr * 2, 28);
      // Techo piramidal facetado low-poly (sello arquitectónico del Museo Rayo)
      ctx.fillStyle = '#2b2d42';
      ctx.beginPath();
      ctx.moveTo(mx - mr - 3, my - 12);
      ctx.lineTo(mx, my - 42);
      ctx.lineTo(mx + mr + 3, my - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a4e69';
      ctx.beginPath();
      ctx.moveTo(mx, my - 12);
      ctx.lineTo(mx, my - 42);
      ctx.lineTo(mx + mr + 3, my - 12);
      ctx.closePath();
      ctx.fill();
    }
  } else if (b.kind === 'park') {
    // --- PLAZA CENTRAL DEL SAMÁN ---
    ctx.fillStyle = '#4e9a51';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = '#d9ae94';
    ctx.fillRect(x + 8, y + b.h / 2 - 8, b.w - 16, 16);
    ctx.fillRect(x + b.w / 2 - 8, y + 8, 16, b.h - 16);
    // Gran Samán frondoso en el centro
    ctx.fillStyle = '#582f0e';
    ctx.fillRect(x + b.w / 2 - 6, y + b.h / 2 - 14, 12, 22);
    ctx.fillStyle = '#1b4332';
    ctx.beginPath();
    ctx.ellipse(x + b.w / 2, y + b.h / 2 - 26, 38, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.ellipse(x + b.w / 2 - 8, y + b.h / 2 - 30, 26, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arco / pendón del evento anual "EL RETO ROSA" en el Parque San Sebastián
    if (b.id === 'plaza') {
      const ax = x + b.w / 2;
      const ay = y + b.h - 28;
      ctx.fillStyle = '#db2777';
      ctx.fillRect(ax - 52, ay - 22, 6, 30);
      ctx.fillRect(ax + 46, ay - 22, 6, 30);
      ctx.fillStyle = '#fdf2f8';
      ctx.fillRect(ax - 56, ay - 30, 112, 16);
      ctx.strokeStyle = '#ff4da6';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(ax - 56, ay - 30, 112, 16);
      ctx.fillStyle = '#ec4899';
      ctx.font = 'bold 9.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🎗️ EL RETO ROSA', ax, ay - 19);
    }
  } else if (b.kind === 'sports') {
    // --- COMPLEJO DEPORTIVO (Fútbol, Basketball y Canchas de Tejo) ---
    ctx.fillStyle = '#3f8f5c';
    ctx.fillRect(x, y, b.w, b.h);
    // Cancha de Fútbol con arcos y círculo central
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 10, y + 24, 78, 66);
    ctx.beginPath();
    ctx.arc(x + 49, y + 57, 11, 0, Math.PI * 2);
    ctx.stroke();
    // Cancha de Basketball naranja con tableros
    ctx.fillStyle = '#d97724';
    ctx.fillRect(x + 98, y + 24, 54, 66);
    ctx.strokeRect(x + 98, y + 24, 54, 66);
    // Canchas de Tejo cubiertas con cajas de greda y bocines
    ctx.fillStyle = '#7f5539';
    ctx.fillRect(x + 160, y + 18, 52, 74);
    ctx.fillStyle = '#ddb892';
    ctx.fillRect(x + 166, y + 26, 16, 58);
    ctx.fillRect(x + 188, y + 26, 16, 58);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(x + 171, y + 30, 6, 6);
    ctx.fillRect(x + 193, y + 30, 6, 6);
  } else if (b.kind === 'paragliding') {
    // --- VOLADERO AGUAPANELA (Las Tres Cruces SOLO existen en la montaña de Roldanillo, NO en mundo_voladero) ---
    ctx.fillStyle = '#52b788';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + b.h);
    ctx.lineTo(x + 55, y - 42);
    ctx.lineTo(x + 125, y - 28);
    ctx.lineTo(x + b.w + 8, y + b.h);
    ctx.closePath();
    ctx.fill();
    if ((b.worldId || 'rolda_centro') === 'rolda_centro') {
      // Las Tres Cruces blancas únicamente en el cerro de Roldanillo
      ctx.fillStyle = '#ffffff';
      for (const [cx, cy, ch] of [
        [x + 46, y - 52, 12],
        [x + 55, y - 56, 15],
        [x + 64, y - 52, 12]
      ]) {
        ctx.fillRect(cx - 1, cy, 2, ch);
        ctx.fillRect(cx - 4, cy + 3, 8, 2);
      }
    }
    // Rampa de despegue y manga de viento naranja/blanca
    ctx.fillStyle = '#74c69d';
    ctx.fillRect(x + 24, y + 32, b.w - 48, 48);
    ctx.fillStyle = '#fb8500';
    ctx.fillRect(x + b.w - 34, y + 8, 16, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + b.w - 26, y + 8, 6, 6);
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(x + b.w - 35, y + 8, 2, 28);
  } else if (b.kind === 'white_hostel') {
    // --- HOSTEL HOME (ESTILO MODERNO CONTEMPORÁNEO — NO COLONIAL) ---
    // Fachada blanca limpia de líneas rectas, 2 pisos, sin arcos ni teja colonial
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, b.w, b.h);

    // Losa plana moderna en voladizo oscuro (techo contemporáneo)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 6, y - 14, b.w + 12, 15);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x - 4, y - 2, b.w + 8, 2.5);

    // Línea divisoria moderna entre 1er y 2do piso
    const midY = y + Math.round(b.h * 0.52);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 1, midY - 3, b.w - 2, 5);

    // === SEGUNDO PISO ===
    // Izquierda: BALCÓN MODERNO con puerta-ventana corrediza de vidrio y baranda de cristal/acero
    const balcX = x + 14;
    const balcW = Math.round(b.w * 0.44);
    const balcY = y + 22;
    const balcH = midY - balcY - 4;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(balcX, balcY, balcW, balcH);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(balcX + 3, balcY + 3, balcW / 2 - 4, balcH - 5);
    ctx.fillRect(balcX + balcW / 2 + 1, balcY + 3, balcW / 2 - 4, balcH - 5);
    // Reflejo diagonal de cristal
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(balcX + 6, balcY + 4, 8, balcH - 7);
    // Baranda moderna de vidrio templado y pasamanos metálico
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.fillRect(balcX - 4, midY - 22, balcW + 8, 18);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(balcX - 4, midY - 22, balcW + 8, 18);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(balcX - 6, midY - 5, balcW + 12, 4);

    // Derecha (2do piso): VENTANA MODERNA rectangular con marco negro minimalista
    const w2X = x + Math.round(b.w * 0.64);
    const w2W = Math.round(b.w * 0.27);
    const w2H = Math.max(24, balcH - 8);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w2X, balcY + 4, w2W, w2H);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(w2X + 3, balcY + 7, w2W - 6, w2H - 6);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(w2X + 5, balcY + 8, 6, w2H - 8);

    // === PRIMER PISO ===
    // Izquierda: GARAGE BLANCO moderno de paneles horizontales
    const garX = x + 14;
    const garW = Math.round(b.w * 0.44);
    const garY = midY + 10;
    const garH = y + b.h - garY;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(garX - 2, garY - 2, garW + 4, garH + 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(garX, garY, garW, garH);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.2;
    for (let gy = garY + 10; gy < y + b.h - 4; gy += 10) {
      ctx.beginPath();
      ctx.moveTo(garX + 1, gy);
      ctx.lineTo(garX + garW - 1, gy);
      ctx.stroke();
    }
    // Tirador horizontal metálico del garage
    ctx.fillStyle = '#64748b';
    ctx.fillRect(garX + garW / 2 - 7, y + b.h - 14, 14, 3);

    // Derecha (1er piso): VENTANA MODERNA rectangular
    const w1X = x + Math.round(b.w * 0.64);
    const w1W = Math.round(b.w * 0.27);
    const w1Y = midY + 14;
    const w1H = Math.max(26, Math.round((y + b.h - w1Y) * 0.65));
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w1X, w1Y, w1W, w1H);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(w1X + 3, w1Y + 3, w1W - 6, w1H - 6);
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(w1X + 5, w1Y + 4, 6, w1H - 8);
    // Zócalo moderno gris cemento muy fino
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x, y + b.h - 5, b.w, 5);

    // Letrero moderno "HOSTEL HOME"
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + b.w / 2 - 48, y + 4, 96, 13);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HOSTEL HOME', x + b.w / 2, y + 13.5);
  } else if (b.kind === 'cultura') {
    // --- CASA DE LA CULTURA Y BANDA SINFÓNICA MUNICIPAL (Averiada inicialmente) ---
    const damaged = b.status === 'destruido' || b.status === 'averiado';
    ctx.fillStyle = damaged ? '#d5bdaf' : '#ffedd8';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#bc6c25';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, b.w, b.h);

    // Techo colonial acústico (con hundimiento parcial si está averiada)
    ctx.fillStyle = damaged ? '#6c584c' : '#9e2a2b';
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 4);
    ctx.lineTo(x + 16, y - 24);
    if (damaged) {
      ctx.lineTo(x + b.w * 0.45, y - 10);
      ctx.lineTo(x + b.w * 0.65, y - 24);
    }
    ctx.lineTo(x + b.w - 16, y - 24);
    ctx.lineTo(x + b.w + 6, y + 4);
    ctx.closePath();
    ctx.fill();

    // Arcos de la sala de ensayo sinfónico
    drawPointedArch(ctx, x + 42, y + b.h - 10, 30, 48, '#1d3557');
    drawPointedArch(ctx, x + b.w / 2, y + b.h - 6, 38, 56, '#582f0e');
    drawPointedArch(ctx, x + b.w - 42, y + b.h - 10, 30, 48, '#1d3557');

    // Emblema dorado de Lira / Clarinete en el frontón
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y + 24, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🎵', x + b.w / 2, y + 29);
  } else if (b.kind === 'kindergarten') {
    // --- JARDÍN INFANTIL PEQUEÑOS SABIOS ---
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = '#ff006e';
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 4);
    ctx.lineTo(x + 14, y - 22);
    ctx.lineTo(x + b.w - 14, y - 22);
    ctx.lineTo(x + b.w + 5, y + 4);
    ctx.closePath();
    ctx.fill();

    // Bloques de colores ABC y zona de juegos infantiles (resbaladero)
    const blockCols = ['#00b4d8', '#38b000', '#ffbe0b', '#8338ec'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = blockCols[i];
      ctx.fillRect(x + 18 + i * 44, y + 24, 28, 26);
    }
    // Resbaladero y patio infantil
    ctx.fillStyle = '#fb8500';
    ctx.fillRect(x + 24, y + b.h - 24, 34, 16);
    ctx.fillStyle = '#3a86ff';
    ctx.fillRect(x + b.w / 2 - 14, y + b.h - 36, 28, 36);
  } else if (b.kind === 'nursing_home') {
    // --- ANCIANATO HOGAR SAN JOSÉ ---
    ctx.fillStyle = '#faedcd';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = '#8c3b2b';
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 4);
    ctx.lineTo(x + 14, y - 22);
    ctx.lineTo(x + b.w - 14, y - 22);
    ctx.lineTo(x + b.w + 5, y + 4);
    ctx.closePath();
    ctx.fill();

    // Corredor con baranda accesible, jardín tranquilo y bancas
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(x + 10, y + b.h - 20, b.w - 20, 8);
    ctx.fillStyle = '#52b788';
    ctx.fillRect(x + 14, y + b.h - 12, 46, 10);
    ctx.fillRect(x + b.w - 60, y + b.h - 12, 46, 10);
    for (let wx = x + 22; wx < x + b.w - 30; wx += 44) {
      drawPointedArch(ctx, wx + 12, y + 62, 22, 34, '#48cae4');
    }
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(x + b.w / 2 - 14, y + b.h - 38, 28, 38);
  } else if (b.kind === 'base_colonial') {
    // --- MODELO BASE 1: ARQUITECTURA COLONIAL VALLUNA (BAHAREQUE Y TEJA) ---
    const wallCol = b.status === 'destruido' ? '#9e9589' : (b.color || '#fdf0d5');
    const roofCol = b.status === 'destruido' ? '#5c4b42' : (b.roof || '#9e2a2b');
    ctx.fillStyle = wallCol;
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, b.w, b.h);

    // Zócalo valluno pintado en la base
    ctx.fillStyle = roofCol;
    ctx.fillRect(x, y + b.h - 14, b.w, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x, y + b.h - 15, b.w, 2);

    // Techo inclinado de teja de barro con alero y vigas de madera
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 5);
    ctx.lineTo(x + 14, y - Math.max(24, depth));
    ctx.lineTo(x + b.w - 14, y - Math.max(24, depth));
    ctx.lineTo(x + b.w + 8, y + 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1;
    for (let tx = x + 6; tx < x + b.w - 6; tx += 14) {
      ctx.beginPath();
      ctx.moveTo(tx, y + 4);
      ctx.lineTo(tx + 4, y - Math.max(22, depth - 2));
      ctx.stroke();
    }

    // Ventanas coloniales con rejas de madera y postigos
    const winStep = Math.max(42, Math.floor((b.w - 32) / Math.max(2, Math.floor(b.w / 56))));
    for (let wx = x + 18; wx < x + b.w - 34; wx += winStep) {
      if (Math.abs(wx + 12 - (x + b.w / 2)) < 24) continue;
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(wx - 2, y + 28, 28, 30);
      ctx.fillStyle = b.status === 'destruido' ? '#2b2d42' : '#90e0ef';
      ctx.fillRect(wx + 1, y + 31, 22, 24);
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(wx + 11, y + 31, 2, 24);
      ctx.fillRect(wx + 1, y + 42, 22, 2);
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(wx - 4, y + 57, 32, 4);
    }

    // Portón central doble de madera con umbral de piedra
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(x + b.w / 2 - 20, y + b.h - 4, 40, 5);
    ctx.fillStyle = '#582f0e';
    ctx.fillRect(x + b.w / 2 - 16, y + b.h - 46, 32, 46);
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(x + b.w / 2 - 13, y + b.h - 42, 11, 38);
    ctx.fillRect(x + b.w / 2 + 2, y + b.h - 42, 11, 38);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x + b.w / 2 - 4, y + b.h - 24, 2, 3);
    ctx.fillRect(x + b.w / 2 + 2, y + b.h - 24, 2, 3);
  } else if (b.kind === 'base_republican') {
    // --- MODELO BASE 2: ARQUITECTURA REPUBLICANA / NEOCLÁSICA ---
    const wallCol = b.status === 'destruido' ? '#9c9288' : (b.color || '#f5ebe0');
    const accentCol = b.status === 'destruido' ? '#5c554c' : (b.roof || '#7f4f24');
    ctx.fillStyle = wallCol;
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, b.w, b.h);

    // Cornisa dentada y frontón triangular clásico
    ctx.fillStyle = accentCol;
    ctx.fillRect(x - 6, y - 6, b.w + 12, 10);
    ctx.beginPath();
    ctx.moveTo(x + b.w * 0.2, y - 6);
    ctx.lineTo(x + b.w / 2, y - 30);
    ctx.lineTo(x + b.w * 0.8, y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y - 14, 5, 0, Math.PI * 2);
    ctx.fill();

    // Pilastras / columnas clásicas verticales
    ctx.fillStyle = '#ffffff';
    const colPositions = [x + 8, x + b.w * 0.34, x + b.w * 0.66 - 8, x + b.w - 16];
    for (const cxp of colPositions) {
      ctx.fillRect(cxp, y + 6, 8, b.h - 10);
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(cxp - 2, y + 4, 12, 4);
      ctx.fillRect(cxp - 2, y + b.h - 8, 12, 4);
      ctx.fillStyle = '#ffffff';
    }

    // Ventanales arqueados en dos pisos y balcón corrido de hierro forjado
    for (let wx = x + 28; wx < x + b.w - 28; wx += 42) {
      drawPointedArch(ctx, wx + 10, y + 48, 18, 28, b.status === 'destruido' ? '#2b2d42' : '#48cae4');
    }
    ctx.fillStyle = '#2b2d42';
    ctx.fillRect(x + 12, y + 50, b.w - 24, 5);
    for (let rx = x + 16; rx < x + b.w - 16; rx += 7) {
      ctx.fillRect(rx, y + 43, 1.5, 8);
    }

    // Gran arco de entrada neoclásico con escalinata
    drawPointedArch(ctx, x + b.w / 2, y + b.h, 30, 44, '#582f0e');
    ctx.fillStyle = '#dee2e6';
    ctx.fillRect(x + b.w / 2 - 24, y + b.h - 4, 48, 5);
  } else if (b.kind === 'base_modern') {
    // --- MODELO BASE 3: ARQUITECTURA MODERNA / INSTITUCIONAL ---
    const wallCol = b.status === 'destruido' ? '#8d99ae' : (b.color || '#f1f5f9');
    const accentCol = b.status === 'destruido' ? '#334155' : (b.roof || '#1d3557');
    ctx.fillStyle = wallCol;
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, b.w, b.h);

    // Losa plana en voladizo y franja arquitectónica moderna
    ctx.fillStyle = accentCol;
    ctx.fillRect(x - 7, y - 14, b.w + 14, 16);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x - 5, y - 2, b.w + 10, 3);

    // Ventanales panorámicos horizontales con reflejo de cristal (2 pisos)
    const glassCol = b.status === 'destruido' ? '#1e293b' : '#38bdf8';
    ctx.fillStyle = glassCol;
    ctx.fillRect(x + 12, y + 18, b.w - 24, 22);
    ctx.fillRect(x + 12, y + 48, b.w - 24, 22);
    // Reflejos diagonales y marcos de aluminio
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let gx = x + 16; gx < x + b.w - 26; gx += 34) {
      ctx.fillRect(gx, y + 18, 8, 22);
      ctx.fillRect(gx + 6, y + 48, 8, 22);
    }
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 12, y + 18, b.w - 24, 22);
    ctx.strokeRect(x + 12, y + 48, b.w - 24, 22);

    // Acceso moderno acristalado con marquesina
    ctx.fillStyle = accentCol;
    ctx.fillRect(x + b.w / 2 - 26, y + b.h - 36, 52, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + b.w / 2 - 20, y + b.h - 30, 40, 30);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(x + b.w / 2 - 17, y + b.h - 28, 15, 28);
    ctx.fillRect(x + b.w / 2 + 2, y + b.h - 28, 15, 28);
  } else if (b.kind === 'police') {
    // --- ESTACIÓN DE POLICÍA NACIONAL DE ROLDANILLO ---
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, b.w, b.h);

    // Techo institucional verde esmeralda y franja inferior verde Policía
    ctx.fillStyle = '#14532d';
    ctx.fillRect(x - 5, y - 14, b.w + 10, 16);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x, y + b.h - 14, b.w, 14);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x, y + b.h - 16, b.w, 2.5);

    // Baliza azul/roja de patrulla en la azotea
    const blinkBlue = Math.floor(time / 240) % 2 === 0;
    ctx.fillStyle = blinkBlue ? '#2563eb' : '#dc2626';
    ctx.fillRect(x + b.w / 2 - 14, y - 20, 12, 6);
    ctx.fillStyle = blinkBlue ? '#dc2626' : '#2563eb';
    ctx.fillRect(x + b.w / 2 + 2, y - 20, 12, 6);

    // Ventanas y acceso central con escudo dorado
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 16, y + 28, 36, 28);
    ctx.fillRect(x + b.w - 52, y + 28, 36, 28);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + b.w / 2 - 18, y + b.h - 46, 36, 46);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y + 36, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★', x + b.w / 2, y + 40);
  } else if (b.kind === 'hardware') {
    // --- FERRETERÍA DE ROLDANILLO (Tejas, varillas y bodega de construcción) ---
    ctx.fillStyle = '#f4e4c1';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, b.w, b.h);
    // Techo acanalado metálico rojo ferretería
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x - 6, y - 16, b.w + 12, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let rx = x; rx < x + b.w; rx += 12) ctx.fillRect(rx, y - 16, 4, 18);
    // Cortina enrollable metálica izquierda (bodega de varillas/tejas)
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 14, y + 36, 74, b.h - 36);
    ctx.fillStyle = '#64748b';
    for (let ry = y + 42; ry < y + b.h - 4; ry += 8) ctx.fillRect(x + 16, ry, 70, 3);
    // Exhibidor derecho con herramientas y varillas
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 102, y + 38, b.w - 116, 44);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 102, y + 38, b.w - 116, 44);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x + 108, y + 48, 28, 22); // muestra teja
    ctx.fillStyle = '#334155';
    for (let vx = 0; vx < 4; vx++) ctx.fillRect(x + 144 + vx * 7, y + 44, 3, 32); // varillas hierro
  } else if (b.kind === 'barberia') {
    // --- BARBERÍA DE JERSSON MURCI (Sin nombre comercial, solo "Barbería", nunca sufre daños) ---
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, b.w, b.h);
    // Techo / marquesina oscura moderna con franja tricolor de barbería
    ctx.fillStyle = '#18181b';
    ctx.fillRect(x - 5, y - 14, b.w + 10, 18);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x, y + 3, b.w / 3, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + b.w / 3, y + 3, b.w / 3, 4);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x + (b.w * 2) / 3, y + 3, b.w / 3, 4);
    // Vitrina amplia con silla de barbero interior y espejo
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(x + 14, y + 34, b.w - 48, 52);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x + 14, y + 34, b.w - 48, 52);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x + 28, y + 58, 22, 18); // silla de barbero
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 35, y + 76, 8, 8);
    // Puerta de acceso derecha
    ctx.fillStyle = '#27272a';
    ctx.fillRect(x + b.w - 28, y + b.h - 54, 20, 54);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(x + b.w - 25, y + b.h - 48, 14, 24);
    // Poste giratorio clásico de barbería (animado)
    const poleX = x + 6;
    const poleY = y + 40;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(poleX, poleY, 7, 34);
    const shift = Math.floor(time / 120) % 12;
    for (let py = 0; py < 32; py += 6) {
      ctx.fillStyle = ((py + shift) % 12 < 6) ? '#dc2626' : '#2563eb';
      ctx.fillRect(poleX + 1, poleY + py, 5, 3);
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.strokeRect(poleX, poleY, 7, 34);
  } else if (b.kind === 'mifoto') {
    // --- LOCAL COMERCIAL "MI FOTO" (Mario: Tecnología, Electrodomésticos y Fotografía) ---
    const damaged = b.status === 'destruido' || b.status === 'averiado';
    ctx.fillStyle = damaged ? '#cbd5e1' : '#f8fafc';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, b.w, b.h);
    // Marquesina azul fotográfica con franja amarilla
    ctx.fillStyle = damaged ? '#475569' : '#0369a1';
    ctx.fillRect(x - 6, y - 15, b.w + 12, 18);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 4, y + 1, b.w + 8, 3.5);
    // Vitrina izquierda: Cámaras y trípode fotográfico
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(x + 12, y + 34, 72, 54);
    ctx.strokeStyle = '#0284c7';
    ctx.strokeRect(x + 12, y + 34, 72, 54);
    // Ícono cámara DSLR en vitrina
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 28, y + 52, 34, 22);
    ctx.fillRect(x + 37, y + 46, 16, 7);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(x + 45, y + 63, 7, 0, Math.PI * 2);
    ctx.fill();
    // Vitrina derecha: Tecnología y electrodomésticos (TV / nevera / parlante)
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 100, y + 34, b.w - 112, 54);
    ctx.strokeStyle = '#d97706';
    ctx.strokeRect(x + 100, y + 34, b.w - 112, 54);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 108, y + 44, 30, 20); // Smart TV
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 111, y + 47, 24, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 144, y + 42, 18, 36); // Electrodoméstico
    // Puerta central comercial
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + b.w / 2 - 14, y + b.h - 46, 28, 46);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(x + b.w / 2 - 10, y + b.h - 42, 20, 30);
  } else if (b.kind === 'jvc_limonar') {
    // --- BARRIO BALDÍO "JVC EL GRAN LIMONAR" (Campo abierto en autoconstrucción) ---
    const paved = b.status === 'normalizado' || b.status === 'mejorado';
    // Terreno abierto verde/tierra con lotización
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = paved ? '#64748b' : '#c2a074';
    ctx.fillRect(x + 18, y + b.h - 54, b.w - 36, 36); // Vía comunitaria central
    if (paved) {
      ctx.fillStyle = '#facc15';
      for (let lx = x + 32; lx < x + b.w - 40; lx += 34) {
        ctx.fillRect(lx, y + b.h - 38, 18, 4);
      }
    }
    // Zanja y tuberías azules de acueducto
    ctx.fillStyle = '#5c3d2e';
    ctx.fillRect(x + 26, y + 66, b.w - 52, 18);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(x + 32, y + 71, paved ? b.w - 64 : (b.w - 64) * 0.45, 8);
    // Primeros cimientos y muros de autoconstrucción comunitaria
    for (const cx of [x + 26, x + 124, x + 222]) {
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(cx, y + 96, 68, 42);
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cx, y + 96, 68, 42);
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(cx - 2, y + 90, 72, 8);
    }
    // Acopio de materiales (tubos y bloques) + árboles de limón en las esquinas
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 22, y + 36, 36, 18);
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(x + b.w - 28, y + 46, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bef264';
    ctx.fillRect(x + b.w - 33, y + 42, 4, 4);
    ctx.fillRect(x + b.w - 24, y + 48, 4, 4);
    // Estacas topográficas con cinta amarilla
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x + 4, y + 4, b.w - 8, b.h - 8);
    ctx.setLineDash([]);
  } else if (b.kind === 'house') {
    // --- CASAS Y EDIFICIOS BARRIALES EN LAS CUADRAS ---
    ctx.fillStyle = b.color;
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, b.w, b.h);

    // Techo 2.5D (colonial de teja de barro o terraza moderna)
    ctx.fillStyle = b.roof;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 3);
    ctx.lineTo(x + 10, y - 20);
    ctx.lineTo(x + b.w - 10, y - 20);
    ctx.lineTo(x + b.w + 4, y + 3);
    ctx.closePath();
    ctx.fill();

    // Zócalo tradicional valluno
    ctx.fillStyle = b.roof;
    ctx.fillRect(x, y + b.h - 10, b.w, 10);

    // Ventanas con portones y puerta central
    ctx.fillStyle = '#48cae4';
    ctx.fillRect(x + 16, y + 24, 24, 22);
    ctx.fillRect(x + b.w - 40, y + 24, 24, 22);
    ctx.strokeStyle = '#582f0e';
    ctx.strokeRect(x + 16, y + 24, 24, 22);
    ctx.strokeRect(x + b.w - 40, y + 24, 24, 22);

    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(x + b.w / 2 - 11, y + b.h - 36, 22, 36);
  } else {
    // Edificios detallados: Alcaldía, Hospital, Mercado y los 4 Colegios
    ctx.fillStyle = b.status === 'destruido' ? '#7a7267' : b.color;
    ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = b.status === 'destruido' ? '#5c554c' : b.roof;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 4);
    ctx.lineTo(x + 14, y - depth);
    ctx.lineTo(x + b.w - 14, y - depth);
    ctx.lineTo(x + b.w + 6, y + 4);
    ctx.closePath();
    ctx.fill();

    // Ventanales en dos niveles y pórtico
    ctx.fillStyle = b.status === 'destruido' ? '#333' : '#90e0ef';
    for (let wx = x + 16; wx < x + b.w - 24; wx += 32) {
      ctx.fillRect(wx, y + 16, 18, 16);
      ctx.fillRect(wx, y + 44, 18, 16);
    }
    ctx.fillStyle = '#582f0e';
    ctx.fillRect(x + b.w / 2 - 12, y + b.h - 28, 24, 28);

    if (b.kind === 'hospital') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + b.w / 2, y - depth / 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d62828';
      ctx.fillRect(x + b.w / 2 - 3, y - depth / 2 - 9, 6, 18);
      ctx.fillRect(x + b.w / 2 - 9, y - depth / 2 - 3, 18, 6);
    } else if (b.kind === 'market') {
      // Toldos coloridos del Mercado del Valle
      const colors = ['#e63946', '#ffbe0b', '#2a9d8f', '#f4a261'];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = colors[i];
        ctx.fillRect(x + 10 + i * 34, y + b.h - 36, 30, 10);
      }
    }
  }

  // --- DETALLES ARQUITECTÓNICOS DE AVERÍAS Y GRIETAS PIXEL-ART ---
  // Solo se dibujan después del terremoto en edificios efectivamente averiados o destruidos
  if (
    (b.status === 'destruido' || b.status === 'averiado') &&
    b.kind !== 'obelisk' &&
    b.kind !== 'park' &&
    b.kind !== 'barberia' &&
    b.kind !== 'jvc_limonar'
  ) {
    const isSevere = b.status === 'destruido';

    // 1. Parche de revoque desprendido dejando ver ladrillo terracota interior
    const spallX = x + Math.round(b.w * 0.16);
    const spallY = y + Math.round(b.h * 0.28);
    ctx.fillStyle = '#9c4221';
    ctx.fillRect(spallX, spallY, 18, 12);
    ctx.fillStyle = '#c05621';
    ctx.fillRect(spallX + 1, spallY + 1, 7, 4);
    ctx.fillRect(spallX + 10, spallY + 1, 6, 4);
    ctx.fillRect(spallX + 4, spallY + 6, 8, 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(spallX - 0.5, spallY - 0.5, 19, 13);

    // 2. Fisuras finas con relieve (luz de borde + grieta interna delgada)
    const drawFineCrack = (pts) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Borde claro de yeso levantado
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.5)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px + 1, py + 1) : ctx.lineTo(px + 1, py + 1)));
      ctx.stroke();
      // Fisura oscura nítida
      ctx.strokeStyle = '#2d2420';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
    };

    drawFineCrack([
      [spallX + 9, spallY + 12],
      [spallX + 14, spallY + 24],
      [spallX + 8, spallY + 38],
      [spallX + 12, Math.min(y + b.h - 10, spallY + 50)]
    ]);
    drawFineCrack([
      [spallX + 14, spallY + 24],
      [spallX + 26, spallY + 30]
    ]);

    if (isSevere) {
      // Segunda fisura estructural en el ala derecha + vigas expuestas en techo
      const rx = x + Math.round(b.w * 0.72);
      const ry = y + Math.round(b.h * 0.22);
      drawFineCrack([
        [rx, ry],
        [rx - 8, ry + 18],
        [rx + 3, ry + 34],
        [rx - 5, Math.min(y + b.h - 8, ry + 52)]
      ]);
      // Tejas desprendidas en el alero superior
      ctx.fillStyle = '#2b1e16';
      ctx.fillRect(x + Math.round(b.w * 0.55), y - Math.min(depth, 14), 22, 7);
      ctx.fillStyle = '#5c3d2e';
      ctx.fillRect(x + Math.round(b.w * 0.55) + 4, y - Math.min(depth, 14) + 1, 2, 6);
      ctx.fillRect(x + Math.round(b.w * 0.55) + 13, y - Math.min(depth, 14) + 1, 2, 6);

      // Tablones en X apuntalando una abertura afectada
      const bx = x + Math.round(b.w * 0.62);
      const by = y + Math.round(b.h * 0.45);
      ctx.strokeStyle = '#8d5b4c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 20, by + 18);
      ctx.moveTo(bx + 20, by);
      ctx.lineTo(bx, by + 18);
      ctx.stroke();
    }

    // 3. Polvo y cascajo realista agrupado al pie de la fachada (con sombra suave)
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(x + 22, y + b.h - 2, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a44a2a';
    ctx.fillRect(x + 12, y + b.h - 7, 8, 4.5);
    ctx.fillStyle = '#8d99ae';
    ctx.fillRect(x + 21, y + b.h - 6, 9, 4.5);
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(x + 16, y + b.h - 9.5, 6, 4);

    if (isSevere) {
      // Cinta de prevención sísmica amarilla y negra a rayas al pie del edificio destruido
      const tapeY = y + b.h - 4;
      for (let tx = x + 6; tx < x + b.w - 14; tx += 12) {
        ctx.fillStyle = '#ffbe0b';
        ctx.fillRect(tx, tapeY, 6, 3);
        ctx.fillStyle = '#1b1b1b';
        ctx.fillRect(tx + 6, tapeY, 6, 3);
      }
    }
  }

  if (b.status === 'mejorado') {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y - depth, b.w, b.h + depth);
  }

  if (!b.isHouseBlock && b.name) {
    // Nombre en la parte superior de la fachada (con ancho en caché para evitar measureText cada frame)
    const upperY = y + 8;
    const displayName = b._displayName || (b._displayName = (b.shortName || b.name).toUpperCase().slice(0, 32));
    ctx.font = 'bold 10px monospace';
    if (!b._plaqueW) {
      b._plaqueW = Math.max(ctx.measureText(displayName).width + 16, 84);
    }
    const plaqueW = b._plaqueW;
    const plaqueX = x + (b.w - plaqueW) / 2;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(plaqueX, upperY - 8, plaqueW, 16);
    ctx.strokeStyle = b.status === 'destruido' ? '#e63946' : b.status === 'averiado' ? '#f4a261' : '#ffd166';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(plaqueX, upperY - 8, plaqueW, 16);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(displayName, x + b.w / 2, upperY + 4);
  }
}

function drawPortalGate(ctx, p, camX, camY, time) {
  const x = Math.round(p.x - camX);
  const y = Math.round(p.y - camY);
  const pulse = 0.55 + 0.45 * Math.sin(time * 0.005);

  // Plataforma luminosa de transición de mundo
  ctx.fillStyle = 'rgba(13, 27, 42, 0.78)';
  ctx.fillRect(x, y, p.w, p.h);
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, p.w, p.h);

  // Pilares y Pórtico 2.5D de "Paso a Otro Mundo"
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(x + 8, y - 28, 14, p.h + 24);
  ctx.fillRect(x + p.w - 22, y - 28, 14, p.h + 24);
  ctx.fillStyle = p.color;
  ctx.fillRect(x + 2, y - 34, p.w - 4, 18);

  // Brillo interior animado
  ctx.fillStyle = `rgba(255, 209, 102, ${0.18 + pulse * 0.22})`;
  ctx.fillRect(x + 24, y + 8, p.w - 48, p.h - 16);

  ctx.fillStyle = '#0d1b2a';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🚪 ' + p.name.slice(0, 32), x + p.w / 2, y - 21);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(p.subtitle, x + p.w / 2, y + p.h / 2 + 4);
}

// Coordenadas fijas en el mundo para los parapentes en el cielo (dispersos por todo el mapa, NO siguen la cámara)
const SKY_PARAGLIDER_ANCHORS = [
  { x: 520, y: 380 },
  { x: 1180, y: 290 },
  { x: 1760, y: 340 },
  { x: 2420, y: 420 },
  { x: 640, y: 920 },
  { x: 1450, y: 840 },
  { x: 2150, y: 960 },
  { x: 2780, y: 880 },
  { x: 480, y: 1520 },
  { x: 1120, y: 1440 },
  { x: 1680, y: 1510 },
  { x: 2340, y: 1480 },
  { x: 780, y: 2120 },
  { x: 1540, y: 2060 },
  { x: 2260, y: 2180 },
  { x: 960, y: 2740 },
  { x: 1620, y: 2680 },
  { x: 2380, y: 2790 },
  { x: 1240, y: 3220 },
  { x: 1980, y: 3180 }
];

export function renderExplorer(ctx, canvas, state, time) {
  const { player, buildings, npcs, quakeOccurred, season, treasure, shakeTimer } = state;
  const currentWorld = state.currentWorld || 'rolda_centro';
  const worldMeta = (state.worldsMeta && state.worldsMeta[currentWorld]) || EXTERIOR_WORLDS[currentWorld] || EXTERIOR_WORLDS.rolda_centro;

  const vp = computeExplorerViewport(canvas);
  const { dpr, cssW, cssH, worldZoom, viewWorldW, viewWorldH, platform } = vp;
  const w = viewWorldW;
  const h = viewWorldH;
  state.viewportMeta = vp;

  const shakeMag = state.shakeIntensity || 14;
  const shakeX = shakeTimer > 0 ? (Math.random() - 0.5) * shakeMag : 0;
  const shakeY = shakeTimer > 0 ? (Math.random() - 0.5) * shakeMag : 0;

  const maxCamX = Math.max(0, WORLD_WIDTH - viewWorldW);
  const maxCamY = Math.max(0, WORLD_HEIGHT - viewWorldH);
  const camX = Math.max(0, Math.min(maxCamX, player.x - viewWorldW / 2)) + shakeX;
  const camY = Math.max(0, Math.min(maxCamY, player.y - viewWorldH / 2)) + shakeY;

  // Reportar posición vertical relativa del jugador para atenuar el HUD superior si se acerca
  state.playerScreenRatioY = ((player.y - camY) * worldZoom) / Math.max(1, cssH);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = quakeOccurred ? (worldMeta.bgQuake || '#556451') : (worldMeta.bgNormal || '#5e9456');
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Escalado uniforme 1:1 adaptado a la plataforma (Celular / Tablet / PC) sin distorsión
  ctx.scale(dpr * worldZoom, dpr * worldZoom);

  // Helper de vías horizontales y verticales (con recorte al área visible para máximo rendimiento)
  const drawRoadH = (ry, rh, main = false) => {
    if (ry + rh + 16 < camY || ry - 16 > camY + h) return;
    const visX0 = Math.max(0, camX - 20);
    const visX1 = Math.min(WORLD_WIDTH, camX + w + 20);
    const visW = visX1 - visX0;
    if (visW <= 0) return;
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(visX0 - camX, ry - 8 - camY, visW, rh + 16);
    ctx.fillStyle = quakeOccurred ? '#495057' : '#595f66';
    ctx.fillRect(visX0 - camX, ry - camY, visW, rh);
    ctx.fillStyle = main ? '#ffd166' : '#dee2e6';
    const startLx = Math.max(24, Math.floor((visX0 - 24) / 64) * 64 + 24);
    for (let lx = startLx; lx < visX1; lx += 64) {
      ctx.fillRect(lx - camX, ry + rh / 2 - 2 - camY, 30, 4);
    }
  };
  const drawRoadV = (rx, rw, main = false) => {
    if (rx + rw + 16 < camX || rx - 16 > camX + w) return;
    const visY0 = Math.max(0, camY - 20);
    const visY1 = Math.min(WORLD_HEIGHT, camY + h + 20);
    const visH = visY1 - visY0;
    if (visH <= 0) return;
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(rx - 8 - camX, visY0 - camY, rw + 16, visH);
    ctx.fillStyle = quakeOccurred ? '#495057' : '#595f66';
    ctx.fillRect(rx - camX, visY0 - camY, rw, visH);
    ctx.fillStyle = main ? '#ffd166' : '#dee2e6';
    const startLy = Math.max(24, Math.floor((visY0 - 24) / 64) * 64 + 24);
    for (let ly = startLy; ly < visY1; ly += 64) {
      ctx.fillRect(rx + rw / 2 - 2 - camX, ly - camY, 4, 30);
    }
  };

  if (currentWorld === 'rolda_centro') {
    // Ríos exteriores Norte y Sur (sin tocar edificios)
    ctx.fillStyle = '#0096c7';
    ctx.fillRect(120 - camX, 460 - camY, 560, 52);
    ctx.fillRect(2460 - camX, 460 - camY, 620, 52);
    ctx.fillRect(120 - camX, 3360 - camY, 920, 56);
    ctx.fillRect(1920 - camX, 3360 - camY, 1140, 56);
  }

  // Renderizar vías del mundo actual (desde worlds.json / Dev Studio o por defecto en rolda_centro)
  const worldRoads = (state.roads || []).filter((r) => (r.worldId || 'rolda_centro') === currentWorld);
  if (worldRoads.length > 0) {
    for (const rd of worldRoads) {
      if (rd.type === 'road_h' || (rd.w && rd.h && rd.w > rd.h)) {
        drawRoadH(rd.y, rd.h || 84, (rd.h || 84) >= 88);
      } else {
        drawRoadV(rd.x, rd.w || 84, (rd.w || 84) >= 88);
      }
    }
  } else if (currentWorld === 'rolda_centro') {
    drawRoadH(840, 92, true);
    drawRoadH(1260, 92, true);
    drawRoadH(1680, 92, true);
    drawRoadH(2120, 78, false);
    drawRoadH(2560, 78, false);
    drawRoadH(2980, 78, false);
    drawRoadV(1220, 92, true);
    drawRoadV(1820, 92, true);
    drawRoadV(740, 78, false);
    drawRoadV(2320, 78, false);
  }

  if (currentWorld === 'mundo_voladero') {
    // Terreno de alta montaña del Voladero Aguapanela y vista aérea al valle
    ctx.fillStyle = '#74c69d';
    ctx.fillRect(200 - camX, 900 - camY, 2800, 700);
    ctx.fillStyle = '#d9ae94';
    ctx.fillRect(1540 - camX, 1400 - camY, 120, 2000);
  } else if (currentWorld === 'mundo_reserva') {
    // Senderos ecológicos y bosque nativo
    ctx.fillStyle = '#d9ae94';
    ctx.fillRect(1540 - camX, 1200 - camY, 110, 2200);
    for (let i = 0; i < 28; i++) {
      drawPineTree(ctx, 800 + (i % 7) * 260 - camX, 1100 + Math.floor(i / 7) * 480 - camY);
    }
  } else if (currentWorld === 'mundo_cultivos') {
    // Surcos agrícolas extensos del Valle
    for (let cy = 600; cy < 3100; cy += 180) {
      ctx.fillStyle = (cy / 180) % 2 === 0 ? '#80b918' : '#55a630';
      ctx.fillRect(400 - camX, cy - camY, 2400, 120);
    }
    ctx.fillStyle = '#d9ae94';
    ctx.fillRect(1540 - camX, 200 - camY, 120, 3100);
  } else if (currentWorld === 'mundo_rios') {
    // Gran cauce del Río Rolda y puentes de madera
    ctx.fillStyle = '#0096c7';
    ctx.fillRect(980 - camX, 0 - camY, 340, WORLD_HEIGHT);
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(940 - camX, 1720 - camY, 420, 110);
  }

  // Portales / Puertas de cambio de mundo (con recorte a pantalla visible)
  const portalsList = state.portals || [];
  for (let i = 0; i < portalsList.length; i++) {
    const p = portalsList[i];
    if (p.fromWorld !== currentWorld) continue;
    if (p.x + p.w < camX - 60 || p.x > camX + w + 60 || p.y + p.h < camY - 60 || p.y > camY + h + 60) continue;
    drawPortalGate(ctx, p, camX, camY, time);
  }

  // --- ELEMENTOS URBANOS Y DECORACIÓN (en un solo recorrido con recorte al área visible) ---
  if (currentWorld === 'rolda_centro') {
    const urbanDecor = state.urbanDecor || (state.urbanDecor = createUrbanDecorations());
    const minX = camX - 64;
    const maxX = camX + w + 64;
    const minY = camY - 80;
    const maxY = camY + h + 80;

    for (let i = 0; i < urbanDecor.length; i++) {
      const d = urbanDecor[i];
      if (d.x < minX || d.x > maxX || d.y < minY || d.y > maxY) continue;

      if (d.type === 'fountain') {
        const fx = d.x - camX;
        const fy = d.y - camY;
        const r = d.r || 24;

        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(fx, fy + 4, r + 4, r * 0.55 + 2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#6c757d';
        ctx.beginPath();
        ctx.ellipse(fx, fy, r, r * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#00b4d8';
        ctx.beginPath();
        ctx.ellipse(fx, fy, r - 5, (r - 5) * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        const wave = Math.sin(time * 0.006) * 1.5;
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(fx, fy, r - 10 + wave, (r - 10 + wave) * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#495057';
        ctx.fillRect(fx - 3, fy - 14, 6, 14);
        ctx.fillStyle = '#caf0f8';
        const spray = Math.sin(time * 0.012) * 2;
        ctx.fillRect(fx - 1.5, fy - 22 + spray, 3, 8);
      } else if (d.type === 'colonial_lantern') {
        const lx = d.x - camX;
        const ly = d.y - camY;
        const lh = d.h || 42;

        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(lx + 2, ly, 4, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#111827';
        ctx.fillRect(lx - 2, ly - lh, 4, lh);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(lx - 4, ly - 4, 8, 4);
        ctx.fillRect(lx - 3, ly - lh * 0.5, 6, 2.5);

        ctx.fillStyle = '#111827';
        ctx.fillRect(lx - 7, ly - lh - 2, 14, 2);
        ctx.fillRect(lx - 5, ly - lh - 12, 10, 10);

        ctx.fillStyle = '#ffd166';
        ctx.fillRect(lx - 3.5, ly - lh - 10, 7, 7);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lx - 1.5, ly - lh - 8, 3, 3);

        if (season === 'december') {
          ctx.fillStyle = '#e63946';
          ctx.fillRect(lx - 3, ly - lh + 2, 6, 4);
          ctx.fillStyle = '#52b788';
          ctx.fillRect(lx - 5, ly - lh + 6, 10, 3);
        }
      } else if (d.type === 'bench' || d.type === 'park_bench') {
        const bx = d.x - camX;
        const by = d.y - camY;
        const bw = d.w || 34;

        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(bx - bw / 2, by + 4, bw, 4);

        ctx.fillStyle = '#111827';
        ctx.fillRect(bx - bw / 2 + 2, by - 2, 3, 8);
        ctx.fillRect(bx + bw / 2 - 5, by - 2, 3, 8);

        ctx.fillStyle = '#8d5b4c';
        ctx.fillRect(bx - bw / 2, by - 6, bw, 4);
        ctx.fillStyle = '#a26754';
        ctx.fillRect(bx - bw / 2, by - 12, bw, 4);
        ctx.fillStyle = '#5c3d2e';
        ctx.fillRect(bx - bw / 2 + 1, by - 2, bw - 2, 3);
      } else if (d.type === 'flower_pot') {
        const px = d.x - camX;
        const py = d.y - camY;
        const col = d.flowerColor || '#ff006e';

        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath();
        ctx.ellipse(px, py + 2, 7, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#b5651d';
        ctx.fillRect(px - 6, py - 6, 12, 8);
        ctx.fillStyle = '#8a4b10';
        ctx.fillRect(px - 7, py - 8, 14, 2.5);

        ctx.fillStyle = '#2d6a4f';
        ctx.beginPath();
        ctx.arc(px, py - 9, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(px - 3, py - 11, 3, 0, Math.PI * 2);
        ctx.arc(px + 3, py - 11, 3, 0, Math.PI * 2);
        ctx.arc(px, py - 13, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(px - 1, py - 12, 2, 2);
      }
    }
  }

  // --- ESCOMBROS INTERACTIVOS EN CALZADAS Y PLAZAS ---
  if (currentWorld === 'rolda_centro' && state.debrisList) {
    for (const deb of state.debrisList) {
      if (deb.cleared) continue;
      const dx = deb.x - camX;
      const dy = deb.y - camY;

      // Montículo de ladrillos, tejas y cascajo
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(dx + 18, dy + 18, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ladrillos partidos y escombros terracota / gris
      ctx.fillStyle = '#9c6644';
      ctx.fillRect(dx + 4, dy + 4, 12, 8);
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(dx + 18, dy + 2, 14, 9);
      ctx.fillStyle = '#6c757d';
      ctx.fillRect(dx + 10, dy + 10, 16, 10);
      ctx.fillStyle = '#d90429';
      ctx.fillRect(dx + 6, dy + 12, 8, 6);
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(dx + 14, dy - 2, 8, 7);

      // Distancia a Luci para interactuar
      const distToPlayer = Math.hypot(player.x - (deb.x + deb.w / 2), player.y - (deb.y + deb.h / 2));
      if (distToPlayer < 55) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(dx - 18, dy - 26, 78, 20);
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(dx - 18, dy - 26, 78, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('[E] Limpiar 🧹', dx + 21, dy - 13);
      }
    }
  }

  // --- MISTERIOS HISTÓRICOS (Cripta en Cementerio D3 y Túnel Ermita B1) ---
  if (currentWorld === 'rolda_centro' && state.mysteries) {
    for (const myst of state.mysteries) {
      const mx = myst.x - camX;
      const my = myst.y - camY;
      const distToPlayer = Math.hypot(player.x - myst.x, player.y - myst.y);

      if (myst.id === 'misterio_cementerio') {
        // Cripta Poética en Cementerio
        ctx.fillStyle = '#212529';
        ctx.fillRect(mx - 14, my - 14, 28, 28);
        ctx.fillStyle = myst.solved ? '#52b788' : '#ffd166';
        ctx.beginPath();
        ctx.arc(mx, my, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('📜', mx, my + 3);

        if (distToPlayer < 55) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.fillRect(mx - 50, my - 34, 100, 20);
          ctx.strokeStyle = '#ffd166';
          ctx.strokeRect(mx - 50, my - 34, 100, 20);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('[E] Cripta Poética', mx, my - 21);
        }
      } else if (myst.id === 'misterio_tunel_ermita') {
        // Túnel Secreto de La Ermita al Obelisco
        ctx.fillStyle = '#7f4f24';
        ctx.fillRect(mx - 16, my - 12, 32, 24);
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(mx, my + 4, 10, Math.PI, 0);
        ctx.fill();

        if (distToPlayer < 55) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.fillRect(mx - 50, my - 34, 100, 20);
          ctx.strokeStyle = '#52b788';
          ctx.strokeRect(mx - 50, my - 34, 100, 20);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('[E] Túnel Secreto', mx, my - 21);
        }
      }
    }
  }

  const worldBuildings = buildings.filter((b) => (b.worldId || 'rolda_centro') === currentWorld);
  for (let i = 0; i < worldBuildings.length; i++) {
    const b = worldBuildings[i];
    if (b.x + b.w < camX - 150 || b.x > camX + w + 150 || b.y + b.h < camY - 140 || b.y > camY + h + 140) {
      continue;
    }
    drawBuilding25D(ctx, b, camX, camY, time);
  }

  if (currentWorld === 'rolda_centro' && !treasure.found) {
    const tx = treasure.x - camX;
    const ty = treasure.y - camY;
    if (tx >= -30 && tx <= w + 30 && ty >= -30 && ty <= h + 30) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.006);
      ctx.fillStyle = `rgba(255, 209, 102, ${0.45 + pulse * 0.5})`;
      ctx.fillRect(tx - 9, ty - 9, 18, 18);
    }
  }

  if (currentWorld === 'rolda_centro') {
    const vehiclesList = state.vehicles || [];
    for (let i = 0; i < vehiclesList.length; i++) {
      const v = vehiclesList[i];
      if (v.x < camX - 120 || v.x > camX + w + 120 || v.y < camY - 120 || v.y > camY + h + 120) continue;
      drawVehiclePixel(ctx, v, camX, camY, time);
      if (v.isInfractor) {
        const vx = v.x - camX;
        const vy = v.y - camY;
        const distP = Math.hypot(player.x - v.x, player.y - v.y);
        if (distP < 175 || (!v.reformed && v.wheelieActive)) {
          const shortRider = formatPersonDisplayName(v.riderName);
          const badgeTxt = v.reformed
            ? `✅ ${shortRider} (Conduce seguro)`
            : distP < 110
            ? `🏍️ ${shortRider} • [E] Detener`
            : v.wheelieActive
            ? '⚠️ ¡SIN CASCO / CANGURO!'
            : `⚠️ ${shortRider} (Sin casco)`;
          ctx.font = 'bold 9.5px monospace';
          const tw = ctx.measureText(badgeTxt).width + 12;
          ctx.fillStyle = v.reformed ? 'rgba(20, 83, 45, 0.9)' : 'rgba(127, 29, 29, 0.9)';
          ctx.fillRect(vx - tw / 2, vy - 56, tw, 17);
          ctx.strokeStyle = v.reformed ? '#4ade80' : '#facc15';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(vx - tw / 2, vy - 56, tw, 17);
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText(badgeTxt, vx, vy - 44);
        }
      }
    }
  }

  // --- NPCS, BRIGADA JUVENIL Y ANIMALES AUTÓCTONOS (con recorte al área visible) ---
  for (let i = 0; i < npcs.length; i++) {
    const entity = npcs[i];
    if ((entity.worldId || 'rolda_centro') !== currentWorld) continue;
    if (entity.x < camX - 90 || entity.x > camX + w + 90 || entity.y < camY - 90 || entity.y > camY + h + 90) continue;
    const sx = entity.x - camX;
    const sy = entity.y - camY;
    const walk = time * 0.005 + (entity.x % 10);

    if (entity.isAnimal) {
      const aType = entity.animalType || entity.kind;
      const dir = entity.facingDir || ((entity.vx || 1) < 0 ? 'left' : 'right');
      if (aType === 'dog') drawDogPixel(ctx, sx, sy, walk, dir);
      else if (aType === 'cat') drawCatPixel(ctx, sx, sy, walk, dir);
      else if (aType === 'horse') drawHorsePixel(ctx, sx, sy, walk, dir);
      else if (aType === 'cow') drawCowPixel(ctx, sx, sy, walk, dir);
      else if (aType === 'bird') drawBirdPixel(ctx, sx, sy, time * 0.005);
    } else {
      drawNpcCharacter(ctx, entity, sx, sy, time * 0.006);

      // Etiqueta contextual clara con nombre completo al acercarse (nunca truncado a solo "Don"/"Doña")
      const dist = Math.hypot(player.x - entity.x, player.y - entity.y);
      if (dist < 210 || entity.isBrigade) {
        const tag = entity.isParaglider
          ? `${entity.flag || '🪂'} ${entity.name} (${entity.flightStyle || 'piloto'})`
          : entity.isBrigade
          ? '👷 Brigada Juvenil (Mateo, Sofía y Camilo)'
          : entity.name;
        ctx.font = 'bold 10.5px monospace';
        const tw = ctx.measureText(tag).width + 14;
        ctx.fillStyle = 'rgba(13, 27, 42, 0.88)';
        ctx.beginPath();
        ctx.roundRect(sx - tw / 2, sy - 56, tw, 18, 5);
        ctx.fill();
        ctx.strokeStyle = entity.isBrigade ? '#f97316' : '#ffd166';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(tag, sx, sy - 43);
      }
    }
  }

  drawLuciCharacter(ctx, player.x - camX, player.y - camY, {
    walkPhase: player.walkPhase,
    facing: player.facing,
    moving: player.moving,
    carrying: Boolean(state.carryingMysteryBox)
  });

  // Si Luci lleva la Caja Misteriosa del Cementerio, mostrarla brillando + faro guía hacia la Policía
  if (state.carryingMysteryBox) {
    const lx = player.x - camX;
    const ly = player.y - camY;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(lx - 9, ly - 52, 18, 13);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(lx - 9, ly - 52, 18, 13);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('?', lx, ly - 42);

    const pol = worldBuildings.find((b) => b.id === 'estacion_policia' || b.kind === 'police');
    if (pol) {
      const px = pol.x + pol.w / 2 - camX;
      const py = pol.y - 34 - camY + Math.sin(time * 0.008) * 5;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(px - 76, py - 14, 152, 20);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - 76, py - 14, 152, 20);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 9.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🚔 ENTREGAR CAJA AQUÍ', px, py - 1);
    }
  }

  // --- TEMPORADA DECEMBRINA: ÁRBOLES DE NAVIDAD CON LUCES Y JUEGOS PIROTÉCNICOS EN PARQUES ---
  if (season === 'december' && currentWorld === 'rolda_centro') {
    const parkTargets = worldBuildings.filter((b) => b.kind === 'park' || b.kind === 'obelisk');
    const lightCols = ['#ff006e', '#ffd166', '#00f5d4', '#38bdf8', '#f97316', '#ffffff'];

    for (let idx = 0; idx < parkTargets.length; idx++) {
      const pk = parkTargets[idx];
      const tx = pk.x + pk.w - 34 - camX;
      const ty = pk.y + pk.h - 26 - camY;
      if (tx < -120 || tx > w + 120 || ty < -120 || ty > h + 120) continue;

      // Sombra y tronco del árbol navideño
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(tx, ty + 4, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(tx - 5, ty - 10, 10, 14);

      // 3 niveles frondosos del árbol de Navidad
      for (let tier = 0; tier < 3; tier++) {
        const bw = 28 - tier * 6;
        const base = ty - 8 - tier * 17;
        ctx.fillStyle = tier === 0 ? '#14532d' : tier === 1 ? '#15803d' : '#16a34a';
        ctx.beginPath();
        ctx.moveTo(tx - bw, base);
        ctx.lineTo(tx, base - 25);
        ctx.lineTo(tx + bw, base);
        ctx.closePath();
        ctx.fill();
      }

      // Luces navideñas titilantes alrededor del árbol
      const blinkShift = Math.floor(time / 240);
      const bulbPts = [
        [-14, -14], [0, -16], [14, -14],
        [-10, -28], [2, -31], [11, -27],
        [-6, -42], [6, -42], [0, -52]
      ];
      bulbPts.forEach(([bx, by], bIdx) => {
        const col = lightCols[(bIdx + blinkShift + idx) % lightCols.length];
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(tx + bx, ty + by, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Estrella dorada brillante en la punta
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(tx, ty - 69, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tx, ty - 69, 3, 0, Math.PI * 2);
      ctx.fill();

      // Regalos al pie del árbol
      ctx.fillStyle = '#e63946'; ctx.fillRect(tx - 17, ty - 5, 9, 8);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(tx - 14, ty - 5, 3, 8);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(tx + 9, ty - 4, 9, 7);

      // Juegos pirotécnicos animados estallando en el cielo sobre cada parque
      const fwCycle = ((time * 0.00055 + idx * 0.37) % 1);
      const fwx = pk.x + pk.w * 0.5 - camX + Math.sin(idx * 2.1) * 35;
      const fwy = pk.y - 45 - camY;
      if (fwCycle < 0.72) {
        const prog = fwCycle / 0.72;
        const radius = 12 + prog * 54;
        const alpha = Math.max(0, 1 - prog);
        const fwColor = lightCols[(idx * 2 + Math.floor(time / 1800)) % lightCols.length];
        ctx.save();
        ctx.globalAlpha = alpha;
        for (let ray = 0; ray < 14; ray++) {
          const ang = (ray / 14) * Math.PI * 2 + prog * 0.35;
          const rx = fwx + Math.cos(ang) * radius;
          const ry = fwy + Math.sin(ang) * radius + prog * prog * 18;
          ctx.strokeStyle = fwColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(fwx + Math.cos(ang) * (radius * 0.55), fwy + Math.sin(ang) * (radius * 0.55));
          ctx.lineTo(rx, ry);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  // --- TEMPORADA DE AGOSTO (MES DE LAS COMETAS): 5 COMETAS (3 ROMBOS DE COLORES + 2 TIPO PÁJARO) ---
  if (season === 'august' && currentWorld === 'rolda_centro') {
    const augustKites = [
      // 3 cometas en forma de rombo de colores
      { kind: 'diamond', x: 1455, y: 1430, colors: ['#ffbe0b', '#3a86ff', '#ff006e', '#fb5607'], tailColor: '#ffd166', phase: 0.2 },
      { kind: 'diamond', x: 1445, y: 2705, colors: ['#06d6a0', '#ef476f', '#ffd166', '#118ab2'], tailColor: '#ff758f', phase: 1.9 },
      { kind: 'diamond', x: 1440, y: 655, colors: ['#8338ec', '#ffbe0b', '#00f5d4', '#ff006e'], tailColor: '#38bdf8', phase: 3.4 },
      // 2 cometas tipo pájaro
      { kind: 'bird', x: 1580, y: 1545, primary: '#e63946', secondary: '#ffd166', accent: '#0077b6', phase: 1.1 },
      { kind: 'bird', x: 1530, y: 2410, primary: '#00b4d8', secondary: '#80ed99', accent: '#ff9f1c', phase: 2.7 }
    ];

    for (const k of augustKites) {
      const swayX = Math.sin(time * 0.0017 + k.phase) * 34;
      const swayY = Math.cos(time * 0.0023 + k.phase) * 18;
      const kx = k.x + swayX - camX;
      const ky = k.y - 68 + swayY - camY;
      const anchorX = k.x - camX;
      const anchorY = k.y + 34 - camY;

      if (kx < -120 || kx > w + 120 || ky < -120 || ky > h + 120) continue;

      // Sombra ligera en el suelo/parque
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.beginPath();
      ctx.ellipse(kx + 12, anchorY + 6, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cuerda tensa ligeramente curvada por el viento de agosto
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.quadraticCurveTo((anchorX + kx) / 2 - 14, (anchorY + ky) / 2 + 12, kx, ky + 6);
      ctx.stroke();

      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(Math.sin(time * 0.002 + k.phase) * 0.18);

      if (k.kind === 'diamond') {
        // Cola larga ondulante con moños de colores
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 22);
        for (let seg = 1; seg <= 6; seg++) {
          const tx = Math.sin(time * 0.007 + k.phase + seg * 0.9) * (6 + seg * 1.4);
          const ty = 22 + seg * 9;
          ctx.lineTo(tx, ty);
        }
        ctx.stroke();
        for (let bow = 1; bow <= 4; bow++) {
          const bx = Math.sin(time * 0.007 + k.phase + bow * 1.1) * (5 + bow * 1.4);
          const by = 24 + bow * 12;
          ctx.fillStyle = k.colors[bow % k.colors.length];
          ctx.beginPath();
          ctx.moveTo(bx - 5, by - 3);
          ctx.lineTo(bx, by);
          ctx.lineTo(bx - 5, by + 3);
          ctx.moveTo(bx + 5, by - 3);
          ctx.lineTo(bx, by);
          ctx.lineTo(bx + 5, by + 3);
          ctx.fill();
        }

        // 4 cuadrantes coloridos del rombo
        const rw = 19;
        const rt = -22;
        const rb = 24;
        // Superior izquierdo
        ctx.fillStyle = k.colors[0];
        ctx.beginPath(); ctx.moveTo(0, rt); ctx.lineTo(-rw, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
        // Superior derecho
        ctx.fillStyle = k.colors[1];
        ctx.beginPath(); ctx.moveTo(0, rt); ctx.lineTo(rw, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
        // Inferior izquierdo
        ctx.fillStyle = k.colors[2];
        ctx.beginPath(); ctx.moveTo(0, rb); ctx.lineTo(-rw, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
        // Inferior derecho
        ctx.fillStyle = k.colors[3];
        ctx.beginPath(); ctx.moveTo(0, rb); ctx.lineTo(rw, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();

        // Varillas de madera y borde blanco del papalote
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, rt); ctx.lineTo(rw, 0); ctx.lineTo(0, rb); ctx.lineTo(-rw, 0); ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, rt); ctx.lineTo(0, rb);
        ctx.moveTo(-rw, 0); ctx.lineTo(rw, 0);
        ctx.stroke();
      } else {
        // Cometa tipo PÁJARO con aleteo suave y cintas de cola
        const flap = Math.sin(time * 0.008 + k.phase) * 5;

        // Cintas fluidas de cola del pájaro
        for (const [offX, col] of [[-5, k.secondary], [0, k.primary], [5, k.accent]]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(offX, 12);
          ctx.quadraticCurveTo(
            offX + Math.sin(time * 0.008 + k.phase) * 8,
            26,
            offX + Math.cos(time * 0.007 + k.phase) * 10,
            40
          );
          ctx.stroke();
        }

        // Alas desplegadas coloridas (izquierda y derecha)
        ctx.fillStyle = k.primary;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.quadraticCurveTo(-18, -16 - flap, -34, -2 - flap);
        ctx.quadraticCurveTo(-20, 8 - flap * 0.5, -6, 8);
        ctx.lineTo(0, 14);
        ctx.lineTo(6, 8);
        ctx.quadraticCurveTo(20, 8 - flap * 0.5, 34, -2 - flap);
        ctx.quadraticCurveTo(18, -16 - flap, 0, -10);
        ctx.closePath();
        ctx.fill();

        // Franja de plumas secundarias
        ctx.fillStyle = k.secondary;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.quadraticCurveTo(-14, -8 - flap * 0.7, -25, -1 - flap * 0.8);
        ctx.quadraticCurveTo(-14, 4, 0, 6);
        ctx.quadraticCurveTo(14, 4, 25, -1 - flap * 0.8);
        ctx.quadraticCurveTo(14, -8 - flap * 0.7, 0, -5);
        ctx.closePath();
        ctx.fill();

        // Cuerpo y cabeza del pájaro + pico dorado
        ctx.fillStyle = k.accent;
        ctx.beginPath();
        ctx.ellipse(0, 1, 5.5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.moveTo(-3, -10);
        ctx.lineTo(0, -18);
        ctx.lineTo(3, -10);
        ctx.closePath();
        ctx.fill();
        // Ojos blancos del ave
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-3.2, -9, 2, 2);
        ctx.fillRect(1.2, -9, 2, 2);
      }

      ctx.restore();
    }
  }

  // Parapentes en el cielo anclados en COORDENADAS DEL MUNDO (grandes, proporcionados y detallados)
  const skyCount = season === 'paragliding' ? 20 : season === 'august' ? 3 : 1;
  const canopyPalettes = [
    ['#ff006e', '#ffbe0b', '#ffffff'],
    ['#00b4d8', '#023e8a', '#90e0ef'],
    ['#fb8500', '#ffb703', '#ffffff'],
    ['#38b000', '#ccff33', '#004b23'],
    ['#8338ec', '#ff006e', '#ffffff'],
    ['#e63946', '#1d3557', '#f8f9fa']
  ];
  for (let i = 0; i < skyCount; i++) {
    const anchor = SKY_PARAGLIDER_ANCHORS[i % SKY_PARAGLIDER_ANCHORS.length];
    const angle = time * (0.00065 + (i % 3) * 0.00016) + i * 1.7;
    const worldPx = anchor.x + Math.cos(angle) * 165;
    const worldPy = anchor.y + Math.sin(angle * 1.25) * 95;
    const sx = worldPx - camX;
    const sy = worldPy - camY;

    if (sx < -100 || sx > w + 100 || sy < -100 || sy > h + 100) continue;

    const pal = canopyPalettes[i % canopyPalettes.length];
    const bank = Math.cos(angle) * 0.14;

    // Sombra proporcional en el suelo
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 96, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(bank);

    // 1. Vela de parapente arqueada multicelda (grande y bien proporcionada: ~84px envergadura)
    ctx.fillStyle = pal[0];
    ctx.beginPath();
    ctx.moveTo(-42, 4);
    ctx.quadraticCurveTo(-36, -18, 0, -22);
    ctx.quadraticCurveTo(36, -18, 42, 4);
    ctx.quadraticCurveTo(22, -6, 0, -7);
    ctx.quadraticCurveTo(-22, -6, -42, 4);
    ctx.closePath();
    ctx.fill();

    // Franja central de contraste y celdas visibles del ala
    ctx.fillStyle = pal[1];
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.quadraticCurveTo(-18, -19, 0, -21);
    ctx.quadraticCurveTo(18, -19, 24, -4);
    ctx.quadraticCurveTo(12, -8, 0, -8);
    ctx.quadraticCurveTo(-12, -8, -24, -4);
    ctx.closePath();
    ctx.fill();

    // Franja de borde de ataque y celdas de entrada de aire
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1.2;
    for (const cxOff of [-30, -20, -10, 0, 10, 20, 30]) {
      ctx.beginPath();
      ctx.moveTo(cxOff, -20 + Math.abs(cxOff) * 0.42);
      ctx.lineTo(cxOff * 0.92, -6 + Math.abs(cxOff) * 0.22);
      ctx.stroke();
    }
    ctx.strokeStyle = pal[2];
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-40, 3);
    ctx.quadraticCurveTo(0, -18, 40, 3);
    ctx.stroke();

    // 2. Líneas de suspensión (cordinos) convergentes hacia el arnés
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1;
    for (const lxOff of [-34, -22, -10, 10, 22, 34]) {
      ctx.beginPath();
      ctx.moveTo(lxOff, -2 + Math.abs(lxOff) * 0.12);
      ctx.lineTo(lxOff < 0 ? -3 : 3, 24);
      ctx.stroke();
    }

    // 3. Piloto detallado en arnés/pod aerodinámico con casco
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-8, 25, 16, 12, 4); // arnés/silla
    ctx.fill();
    ctx.fillStyle = pal[1];
    ctx.fillRect(-5, 20, 10, 9); // chaqueta del piloto
    ctx.fillStyle = pal[2];
    ctx.beginPath();
    ctx.arc(0, 17, 4.5, 0, Math.PI * 2); // casco
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-2.5, 16, 5, 2.5); // visor del casco

    ctx.restore();
  }

  ctx.restore();

  // Etiqueta responsiva del mundo actual, Día simulado y Sector GPS en coordenadas de pantalla (nítida y sin tapar el HUD)
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sectorInfo = getSectorAt(currentWorld, player.x, player.y);
  const simDay = state.simDay || 1;
  const hudTop = Math.max(40, (state.hudTopOffset || 44) + 6);
  const secBadge = sectorInfo ? `[${sectorInfo.coord}] ${sectorInfo.name}` : worldMeta.name;
  const playerName = state.playerProfile?.name || 'Luci';
  const labelText =
    platform === 'phone'
      ? `📅 D${simDay} • ${playerName} • 📍 ${secBadge}`
      : `📅 Día ${simDay} • 👤 ${playerName} • 📍 ${secBadge}`;

  const fontSize = platform === 'phone' ? 11 : 12;
  ctx.font = `bold ${fontSize}px monospace`;
  const maxBoxW = Math.max(180, cssW - (platform === 'phone' ? 118 : 172));
  let shownText = labelText;
  while (ctx.measureText(shownText).width + 18 > maxBoxW && shownText.length > 18) {
    shownText = shownText.slice(0, -2) + '…';
  }
  const boxW = Math.min(maxBoxW, ctx.measureText(shownText).width + 18);
  const boxH = platform === 'phone' ? 22 : 25;

  ctx.fillStyle = 'rgba(13, 27, 42, 0.82)';
  ctx.beginPath();
  ctx.roundRect(10, hudTop, boxW, boxH, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'left';
  ctx.fillText(shownText, 19, hudTop + (platform === 'phone' ? 15 : 17));
  ctx.restore();
}

export function renderMinimap(miniCanvas, state) {
  const ctx = miniCanvas.getContext('2d');
  const currentWorld = state.currentWorld || 'rolda_centro';
  const mw = miniCanvas.width;
  const mh = miniCanvas.height;
  ctx.fillStyle = '#1b263b';
  ctx.fillRect(0, 0, mw, mh);

  const sx = mw / WORLD_WIDTH;
  const sy = mh / WORLD_HEIGHT;

  for (const b of state.buildings.filter((item) => (item.worldId || 'rolda_centro') === currentWorld)) {
    ctx.fillStyle = b.isHouseBlock
      ? '#6c757d'
      : b.status === 'destruido'
      ? '#e63946'
      : b.status === 'averiado'
      ? '#f4a261'
      : b.status === 'mejorado'
      ? '#ffd166'
      : '#52b788';
    ctx.fillRect(b.x * sx, b.y * sy, Math.max(3, b.w * sx), Math.max(3, b.h * sy));
  }

  for (const p of (state.portals || []).filter((item) => item.fromWorld === currentWorld)) {
    ctx.fillStyle = '#ffbe0b';
    ctx.fillRect(p.x * sx, p.y * sy, Math.max(5, p.w * sx), Math.max(4, p.h * sy));
  }

  for (const npc of state.npcs.filter((item) => (item.worldId || 'rolda_centro') === currentWorld)) {
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(npc.x * sx - 1, npc.y * sy - 1, 3, 3);
  }

  ctx.fillStyle = '#ff758f';
  ctx.fillRect(state.player.x * sx - 2, state.player.y * sy - 2, 5, 5);
}
