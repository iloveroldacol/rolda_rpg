import { WORLD_WIDTH, WORLD_HEIGHT, EXTERIOR_WORLDS } from '../data/world.js';
import { drawVehiclePixel } from '../engine/traffic.js';
import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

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

export function resolveBuildingCollision(nx, ny, radius, buildings, curX, curY, vehicles = [], npcs = []) {
  let x = nx;
  let y = ny;

  const collidesAt = (tx, ty) => {
    for (const b of buildings) {
      if (b.kind === 'park') continue;
      if (tx + radius > b.x && tx - radius < b.x + b.w && ty + radius > b.y + 10 && ty - radius < b.y + b.h) {
        return true;
      }
    }
    for (const v of vehicles) {
      if (
        tx + radius > v.x - v.w / 2 &&
        tx - radius < v.x + v.w / 2 &&
        ty + radius > v.y - v.h / 2 &&
        ty - radius < v.y + v.h / 2
      ) {
        return true;
      }
    }
    for (const n of npcs) {
      if (tx + radius > n.x - 12 && tx - radius < n.x + 12 && ty + radius > n.y - 12 && ty - radius < n.y + 14) {
        return true;
      }
    }
    return false;
  };

  if (collidesAt(x, curY)) x = curX;
  if (collidesAt(x, y)) y = curY;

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

function drawBuilding25D(ctx, b, camX, camY) {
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

    // Gran portal ojival con doble puerta de madera tallada
    drawPointedArch(ctx, fx + 38, y + b.h - 6, 34, 52, '#a43818');
    drawPointedArch(ctx, fx + 38, y + b.h - 6, 28, 46, '#8d5524');
    ctx.fillStyle = '#582f0e';
    ctx.fillRect(fx + 37, y + b.h - 50, 2, 44);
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

    // Los Dos Pinos emblemáticos flanqueando la iglesia
    drawPineTree(ctx, x + 14, y + b.h - 4);
    drawPineTree(ctx, x + b.w - 14, y + b.h - 4);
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
    // --- ALTO DE LOS VIENTOS + CERRO DE LAS TRES CRUCES ---
    ctx.fillStyle = '#52b788';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + b.h);
    ctx.lineTo(x + 55, y - 42);
    ctx.lineTo(x + 125, y - 28);
    ctx.lineTo(x + b.w + 8, y + b.h);
    ctx.closePath();
    ctx.fill();
    // Las Tres Cruces blancas en la cima del cerro (como en la foto de Roldanillo)
    ctx.fillStyle = '#ffffff';
    for (const [cx, cy, ch] of [
      [x + 46, y - 52, 12],
      [x + 55, y - 56, 15],
      [x + 64, y - 52, 12]
    ]) {
      ctx.fillRect(cx - 1, cy, 2, ch);
      ctx.fillRect(cx - 4, cy + 3, 8, 2);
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
    // --- HOSTAL BLANCO BONITO FRENTE AL OBELISCO ---
    // Fachada blanca impecable de 2 plantas con molduras coloniales y balcones floridos
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, b.w, b.h);
    ctx.strokeStyle = '#dee2e6';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, b.w, b.h);

    // Techo 2.5D en teja azul turquí / mediterránea y alero blanco
    ctx.fillStyle = '#1d3557';
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 4);
    ctx.lineTo(x + 14, y - 26);
    ctx.lineTo(x + b.w - 14, y - 26);
    ctx.lineTo(x + b.w + 6, y + 4);
    ctx.closePath();
    ctx.fill();

    // Cornisa intermedia y zócalo azul claro
    ctx.fillStyle = '#caf0f8';
    ctx.fillRect(x + 2, y + 62, b.w - 4, 6);
    ctx.fillStyle = '#457b9d';
    ctx.fillRect(x, y + b.h - 14, b.w, 14);

    // Balcones de madera en el segundo piso con veraneras (buganvillas) rosadas
    for (let bx = x + 18; bx < x + b.w - 36; bx += 52) {
      drawPointedArch(ctx, bx + 16, y + 54, 24, 34, '#48cae4');
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(bx, y + 52, 32, 6);
      // Flores rosadas en el balcón
      ctx.fillStyle = '#ff006e';
      ctx.beginPath();
      ctx.arc(bx + 8, y + 52, 4.5, 0, Math.PI * 2);
      ctx.arc(bx + 24, y + 52, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ventanales arqueados en primer piso y gran portal de madera con faroles cálidos
    drawPointedArch(ctx, x + 34, y + b.h - 14, 24, 36, '#90e0ef');
    drawPointedArch(ctx, x + b.w - 34, y + b.h - 14, 24, 36, '#90e0ef');
    drawPointedArch(ctx, x + b.w / 2, y + b.h, 34, 52, '#7f4f24');
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x + b.w / 2 - 24, y + b.h - 36, 4, 0, Math.PI * 2);
    ctx.arc(x + b.w / 2 + 24, y + b.h - 36, 4, 0, Math.PI * 2);
    ctx.fill();

    // Letrero elegante "HOSTAL BLANCO"
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(x + b.w / 2 - 48, y + 6, 96, 14);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HOSTAL BLANCO', x + b.w / 2, y + 16);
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

  // Detalles avanzados de averías (grietas ramificadas, escombros 3D y cinta de peligro)
  if ((b.status === 'destruido' || b.status === 'averiado') && b.kind !== 'obelisk') {
    ctx.strokeStyle = '#1b1b1b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 10);
    ctx.lineTo(x + 36, y + 38);
    ctx.lineTo(x + 24, y + 66);
    ctx.moveTo(x + 36, y + 38);
    ctx.lineTo(x + 54, y + 52);
    ctx.moveTo(x + b.w - 30, y + 16);
    ctx.lineTo(x + b.w - 42, y + 48);
    ctx.stroke();

    // Montículos de escombros y bloques caídos
    ctx.fillStyle = '#6c757d';
    ctx.fillRect(x + 8, y + b.h - 11, 20, 10);
    ctx.fillRect(x + b.w - 34, y + b.h - 10, 22, 10);
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(x + 12, y + b.h - 15, 10, 6);

    if (b.status === 'destruido') {
      // Cinta amarilla y negra de peligro sísmico
      ctx.fillStyle = '#ffbe0b';
      ctx.fillRect(x + 6, y + b.h - 4, b.w - 12, 3);
    }
  }

  if (b.status === 'mejorado') {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y - depth, b.w, b.h + depth);
  }

  if (!b.isHouseBlock) {
    ctx.fillStyle = 'rgba(13, 27, 42, 0.9)';
    ctx.fillRect(x, y + b.h + 4, b.w, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b.name.slice(0, 28), x + b.w / 2, y + b.h + 16);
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
  const worldMeta = EXTERIOR_WORLDS[currentWorld] || EXTERIOR_WORLDS.rolda_centro;
  const w = canvas.width;
  const h = canvas.height;

  const shakeX = shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;
  const shakeY = shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;

  const camX = Math.max(0, Math.min(WORLD_WIDTH - w, player.x - w / 2)) + shakeX;
  const camY = Math.max(0, Math.min(WORLD_HEIGHT - h, player.y - h / 2)) + shakeY;

  ctx.fillStyle = quakeOccurred ? worldMeta.bgQuake : worldMeta.bgNormal;
  ctx.fillRect(0, 0, w, h);

  if (currentWorld === 'rolda_centro') {
    // Ríos exteriores Norte y Sur (sin tocar edificios)
    ctx.fillStyle = '#0096c7';
    ctx.fillRect(120 - camX, 460 - camY, 560, 52);
    ctx.fillRect(2460 - camX, 460 - camY, 620, 52);
    ctx.fillRect(120 - camX, 3360 - camY, 920, 56);
    ctx.fillRect(1920 - camX, 3360 - camY, 1140, 56);

    // Calles más grandes y bien separadas de los edificios (Principales: 92px, Secundarias: 78px + aceras de 8px)
    const drawRoadH = (ry, rh, main = false) => {
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(0 - camX, ry - 8 - camY, WORLD_WIDTH, rh + 16);
      ctx.fillStyle = quakeOccurred ? '#495057' : '#595f66';
      ctx.fillRect(0 - camX, ry - camY, WORLD_WIDTH, rh);
      ctx.fillStyle = main ? '#ffd166' : '#dee2e6';
      for (let lx = 24; lx < WORLD_WIDTH; lx += 64) {
        ctx.fillRect(lx - camX, ry + rh / 2 - 2 - camY, 30, 4);
      }
    };
    const drawRoadV = (rx, rw, main = false) => {
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(rx - 8 - camX, 0 - camY, rw + 16, WORLD_HEIGHT);
      ctx.fillStyle = quakeOccurred ? '#495057' : '#595f66';
      ctx.fillRect(rx - camX, 0 - camY, rw, WORLD_HEIGHT);
      ctx.fillStyle = main ? '#ffd166' : '#dee2e6';
      for (let ly = 24; ly < WORLD_HEIGHT; ly += 64) {
        ctx.fillRect(rx + rw / 2 - 2 - camX, ly - camY, 4, 30);
      }
    };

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
  } else if (currentWorld === 'mundo_voladero') {
    // Terreno de alta montaña del Voladero Sirope y vista aérea al valle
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

  // Portales / Puertas de cambio de mundo
  const worldPortals = (state.portals || []).filter((p) => p.fromWorld === currentWorld);
  for (const p of worldPortals) {
    drawPortalGate(ctx, p, camX, camY, time);
  }

  const worldBuildings = buildings.filter((b) => (b.worldId || 'rolda_centro') === currentWorld);
  for (const b of worldBuildings) {
    drawBuilding25D(ctx, b, camX, camY);
  }

  if (currentWorld === 'rolda_centro' && !treasure.found) {
    const tx = treasure.x - camX;
    const ty = treasure.y - camY;
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.006);
    ctx.fillStyle = `rgba(255, 209, 102, ${0.45 + pulse * 0.5})`;
    ctx.fillRect(tx - 9, ty - 9, 18, 18);
  }

  if (currentWorld === 'rolda_centro') {
    for (const v of state.vehicles || []) {
      drawVehiclePixel(ctx, v, camX, camY, time);
    }
  }

  const worldNpcs = npcs.filter((n) => (n.worldId || 'rolda_centro') === currentWorld);
  for (const npc of worldNpcs) {
    drawNpcCharacter(ctx, npc, npc.x - camX, npc.y - camY, time * 0.006);
  }

  drawLuciCharacter(ctx, player.x - camX, player.y - camY, {
    walkPhase: player.walkPhase,
    facing: player.facing,
    moving: player.moving
  });

  // Parapentes en el cielo anclados en COORDENADAS DEL MUNDO (dispersos en el mapa, NO persiguen la cámara)
  const skyCount = season === 'paragliding' ? 20 : season === 'august' ? 3 : 1;
  const canopyColors = ['#ff006e', '#00b4d8', '#ffbe0b', '#38b000', '#8338ec', '#fb8500'];
  for (let i = 0; i < skyCount; i++) {
    const anchor = SKY_PARAGLIDER_ANCHORS[i % SKY_PARAGLIDER_ANCHORS.length];
    const angle = time * (0.0007 + (i % 3) * 0.00018) + i * 1.7;
    const worldPx = anchor.x + Math.cos(angle) * 160;
    const worldPy = anchor.y + Math.sin(angle * 1.3) * 90;
    const sx = worldPx - camX;
    const sy = worldPy - camY;

    if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) continue;

    // Sombra suave en tierra debajo de cada parapente en vuelo
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 75, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vela de parapente multicolor y piloto suspendido
    ctx.fillStyle = canopyColors[i % canopyColors.length];
    ctx.beginPath();
    ctx.ellipse(sx, sy, 22, 8, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx - 12, sy);
    ctx.lineTo(sx, sy + 12);
    ctx.moveTo(sx + 12, sy);
    ctx.lineTo(sx, sy + 12);
    ctx.stroke();
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(sx - 3, sy + 10, 6, 8);
  }

  // Etiqueta del mundo actual en la esquina inferior izquierda sobre el canvas
  ctx.fillStyle = 'rgba(13, 27, 42, 0.82)';
  ctx.fillRect(14, 58, 290, 24);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`🌍 ${worldMeta.name}`, 22, 74);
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
