/**
 * ROLDA RPG2D — Minijuego Común de Iglesias (La Ermita, San Sebastián, La Trinidad)
 * Recoge los diezmos de los feligreses y llévalos a las 3 urnas:
 *  1) Urna Grande: Vaticano (abundante y fácil)
 *  2) Urna Mediana: Arquidiócesis (fácil)
 *  3) Urna Pequeña: Parroquia (¡escasean los diezmos! Corre antes de las campanas)
 *
 * Incluye muros sólidos cerrados en los 4 costados y UNA SOLA PUERTA DE SALIDA visible al sur.
 */

import { drawLuciCharacter } from '../engine/characters.js';

const WALL_LEFT = 22;
const WALL_RIGHT = 618;
const WALL_TOP = 104;
const WALL_BOTTOM = 354;
const EXIT_DOOR = { x: 288, y: 344, w: 64, h: 24 };

export function createChurchSession(building) {
  return {
    building,
    stage: 0, // 0 = Vaticano, 1 = Arquidiócesis, 2 = Parroquia
    chests: [
      { id: 'vaticano', label: 'VATICANO', sub: 'Urna Grande', x: 76, y: 54, w: 126, h: 46, current: 0, goal: 4, color: '#eab308' },
      { id: 'arquidiocesis', label: 'ARQUIDIÓCESIS', sub: 'Urna Mediana', x: 244, y: 58, w: 122, h: 42, current: 0, goal: 4, color: '#a855f7' },
      { id: 'parroquia', label: 'PARROQUIA', sub: 'Urna Pequeña', x: 410, y: 64, w: 94, h: 36, current: 0, goal: 5, color: '#10b981' }
    ],
    pews: [
      { x: 65, y: 158, w: 195, h: 20 },
      { x: 375, y: 158, w: 195, h: 20 },
      { x: 65, y: 220, w: 195, h: 20 },
      { x: 375, y: 220, w: 195, h: 20 },
      { x: 65, y: 282, w: 195, h: 20 },
      { x: 375, y: 282, w: 195, h: 20 }
    ],
    coins: [],
    spawnTimer: 0.2,
    carrying: 0,
    massTimeLeft: 34, // Campana suena más rápido para que sea un verdadero reto completar las 3 urnas
    bellShake: 0,
    graceTimer: 1.5, // Evita salida accidental al aparecer cerca de la entrada
    statusText: '⚱️ Fase 1: Llena la URNA GRANDE (Vaticano) antes de que suenen las campanas',
    luci: { x: 320, y: 318, facing: 'up', walkPhase: 0, moving: false }
  };
}

function spawnChurchCoin(session) {
  const spots = [
    { x: 44, y: 134 }, { x: 160, y: 134 }, { x: 460, y: 134 }, { x: 594, y: 134 },
    { x: 44, y: 196 }, { x: 160, y: 196 }, { x: 460, y: 196 }, { x: 594, y: 196 },
    { x: 44, y: 258 }, { x: 160, y: 258 }, { x: 460, y: 258 }, { x: 594, y: 258 },
    { x: 140, y: 324 }, { x: 495, y: 324 }
  ];

  let chosen;
  if (session.stage === 2) {
    const farSpots = spots.filter((s) => Math.hypot(s.x - session.luci.x, s.y - session.luci.y) > 220);
    const pool = farSpots.length > 0 ? farSpots : spots;
    chosen = pool[Math.floor(Math.random() * pool.length)];
  } else {
    chosen = spots[Math.floor(Math.random() * spots.length)];
  }

  session.coins.push({
    x: chosen.x + (Math.random() - 0.5) * 14,
    y: chosen.y + (Math.random() - 0.5) * 8,
    ttl: session.stage === 2 ? 3.8 : 11.0,
    maxTtl: session.stage === 2 ? 3.8 : 11.0,
    small: session.stage === 2
  });
}

export function updateChurchSession(session, input, dt) {
  const { luci, pews, chests } = session;
  session.massTimeLeft = Math.max(0, session.massTimeLeft - dt);
  if (session.graceTimer > 0) session.graceTimer = Math.max(0, session.graceTimer - dt);

  if (session.massTimeLeft < 10) {
    session.bellShake = Math.sin(performance.now() * 0.036) * 0.42;
  } else {
    session.bellShake *= 0.9;
  }

  // Movimiento estrictamente contenido dentro de las 4 paredes sólidas de piedra
  const spd = input.turbo ? 265 : 185;
  const nx = Math.max(WALL_LEFT + 14, Math.min(WALL_RIGHT - 14, luci.x + input.x * spd * dt));
  const ny = Math.max(WALL_TOP + 8, Math.min(WALL_BOTTOM - 4, luci.y + input.y * spd * dt));

  const hitsPew = (tx, ty) =>
    pews.some((p) => tx + 11 > p.x && tx - 11 < p.x + p.w && ty + 10 > p.y && ty - 10 < p.y + p.h);

  if (!hitsPew(nx, luci.y)) luci.x = nx;
  if (!hitsPew(luci.x, ny)) luci.y = ny;

  luci.moving = Math.abs(input.x) > 0.08 || Math.abs(input.y) > 0.08;
  if (luci.moving) {
    luci.walkPhase += dt * (input.turbo ? 15 : 11);
    if (Math.abs(input.x) >= Math.abs(input.y)) luci.facing = input.x > 0 ? 'right' : 'left';
    else luci.facing = input.y > 0 ? 'down' : 'up';
  }

  // ÚNICA SALIDA: Puerta principal sur (solo si el jugador presiona hacia abajo justo en el umbral)
  if (
    session.graceTimer <= 0 &&
    input.y > 0.5 &&
    luci.x >= EXIT_DOOR.x + 8 &&
    luci.x <= EXIT_DOOR.x + EXIT_DOOR.w - 8 &&
    luci.y >= WALL_BOTTOM - 8
  ) {
    return { won: false, exited: true };
  }

  // Aparición de monedas según el depósito activo
  session.spawnTimer -= dt;
  const maxCoins = session.stage === 0 ? 5 : session.stage === 1 ? 4 : 1;
  const spawnInterval = session.stage === 0 ? 0.55 : session.stage === 1 ? 0.8 : 1.9;
  if (session.spawnTimer <= 0 && session.coins.length < maxCoins) {
    spawnChurchCoin(session);
    session.spawnTimer = spawnInterval;
  }

  for (let i = session.coins.length - 1; i >= 0; i--) {
    const c = session.coins[i];
    c.ttl -= dt;
    if (Math.hypot(luci.x - c.x, luci.y - c.y) < 26) {
      session.carrying += 1;
      session.coins.splice(i, 1);
      continue;
    }
    if (c.ttl <= 0) {
      session.coins.splice(i, 1);
    }
  }

  // Entregar diezmos en la urna activa en el altar
  const activeChest = chests[session.stage];
  if (activeChest && session.carrying > 0) {
    const cx = activeChest.x + activeChest.w / 2;
    const cy = activeChest.y + activeChest.h + 14;
    if (Math.hypot(luci.x - cx, luci.y - cy) < 52) {
      const needed = activeChest.goal - activeChest.current;
      const deposited = Math.min(needed, session.carrying);
      activeChest.current += deposited;
      session.carrying -= deposited;

      if (activeChest.current >= activeChest.goal) {
        session.stage += 1;
        session.coins = [];
        session.carrying = 0;
        if (session.stage === 1) {
          session.statusText = '⚱️ Fase 2: ¡Urna del Vaticano llena! Ahora llena la URNA MEDIANA (Arquidiócesis)';
        } else if (session.stage === 2) {
          session.statusText = '🏃 ¡Fase 3! Escasean los diezmos para la URNA PEQUEÑA (Parroquia): ¡corre antes de las campanas!';
        } else {
          return { won: true, exited: false };
        }
      }
    }
  }

  // Si suenan las campanas (tiempo agotado): se acaba la misa y toca reintentar la fase actual
  if (session.massTimeLeft <= 0) {
    if (activeChest) activeChest.current = Math.max(0, activeChest.current - 2);
    session.carrying = 0;
    session.massTimeLeft = 28;
    session.statusText = '🔔 ¡SONARON LAS CAMPANAS! Se acabó la misa — ¡corre más rápido en la nueva ronda!';
    session.bellShake = 0.5;
  }

  return { won: false, exited: false };
}

export function renderChurchSession(ctx, canvas, session) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#1b1512';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const ox = (w - 640 * scale) / 2;
  const oy = (h - 380 * scale) / 2;
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // Nave colonial de la iglesia + alfombra roja central
  ctx.fillStyle = '#ede0d4';
  ctx.fillRect(0, 34, 640, 346);
  ctx.fillStyle = '#9e2a2b';
  ctx.fillRect(285, 98, 70, 260);
  ctx.fillStyle = '#d4a373';
  ctx.fillRect(0, 34, 640, 72);

  // Muros sólidos visibles en los 4 bordes (sin salidas falsas en paredes)
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(0, 34, WALL_LEFT, 346);           // Muro izquierdo
  ctx.fillRect(WALL_RIGHT, 34, 640 - WALL_RIGHT, 346); // Muro derecho
  ctx.fillRect(0, WALL_BOTTOM, EXIT_DOOR.x, 26); // Muro sur izquierdo
  ctx.fillRect(EXIT_DOOR.x + EXIT_DOOR.w, WALL_BOTTOM, 640 - (EXIT_DOOR.x + EXIT_DOOR.w), 26); // Muro sur derecho

  // ÚNICA PUERTA DE SALIDA visible al sur-centro
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(EXIT_DOOR.x, EXIT_DOOR.y + 8, EXIT_DOOR.w, 18);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.strokeRect(EXIT_DOOR.x, EXIT_DOOR.y + 8, EXIT_DOOR.w, 18);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🚪 SALIDA', EXIT_DOOR.x + EXIT_DOOR.w / 2, EXIT_DOOR.y + 20);

  // Las 3 Urnas de Diezmos en el Altar (Grande Vaticano, Mediana Arquidiócesis, Pequeña Parroquia)
  session.chests.forEach((ch, idx) => {
    const isActive = idx === session.stage;
    const isDone = idx < session.stage;
    const fillRatio = Math.min(1, ch.current / Math.max(1, ch.goal));

    // Base / Pedestal de la urna
    ctx.fillStyle = isActive ? '#3f2e21' : '#2c2520';
    ctx.fillRect(ch.x + 6, ch.y + ch.h - 4, ch.w - 12, 6);

    // Cuerpo de la urna con bordes redondeados y ranura superior para monedas
    ctx.fillStyle = isDone ? '#334155' : isActive ? ch.color : '#6c757d';
    ctx.beginPath();
    ctx.roundRect(ch.x, ch.y, ch.w, ch.h - 2, [8, 8, 4, 4]);
    ctx.fill();
    ctx.strokeStyle = isActive ? '#ffffff' : isDone ? '#4ade80' : '#343a40';
    ctx.lineWidth = isActive ? 3 : 1.5;
    ctx.stroke();

    // Tapa y ranura de diezmos arriba
    ctx.fillStyle = isActive ? '#fef08a' : '#94a3b8';
    ctx.fillRect(ch.x - 3, ch.y - 3, ch.w + 6, 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ch.x + ch.w / 2 - 14, ch.y - 2, 28, 3);

    // Barra de progreso inferior dentro de la urna
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(ch.x + 6, ch.y + ch.h - 10, ch.w - 12, 5);
    ctx.fillStyle = isDone ? '#4ade80' : '#ffffff';
    ctx.fillRect(ch.x + 6, ch.y + ch.h - 10, (ch.w - 12) * fillRatio, 5);

    ctx.fillStyle = isDone ? '#cbd5e1' : '#111827';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ch.label, ch.x + ch.w / 2, ch.y + 15);
    ctx.font = 'bold 11px monospace';
    ctx.fillText(isDone ? '✓ LLENA' : `${ch.current}/${ch.goal}`, ch.x + ch.w / 2, ch.y + 29);
    ctx.fillStyle = isActive ? '#1e293b' : '#475569';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText(ch.sub, ch.x + ch.w / 2, ch.y - 7);
  });

  // Campana superior con animación
  ctx.save();
  ctx.translate(580, 62);
  ctx.rotate(session.bellShake);
  ctx.fillStyle = session.massTimeLeft < 10 ? '#ef4444' : '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 0, 14, Math.PI, 0);
  ctx.lineTo(16, 14);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(0, 15, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bancas de madera con feligreses
  for (const p of session.pews) {
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#582f0e';
    ctx.fillRect(p.x, p.y, p.w, 6);
    const peopleStep = session.stage === 2 ? 90 : 42;
    for (let fx = p.x + 22; fx < p.x + p.w - 16; fx += peopleStep) {
      ctx.fillStyle = '#3d5a80';
      ctx.fillRect(fx - 5, p.y + 6, 10, 10);
      ctx.fillStyle = '#d4955a';
      ctx.beginPath();
      ctx.arc(fx, p.y + 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Monedas de diezmo
  for (const c of session.coins) {
    const blink = c.ttl < 1.3 && Math.floor(c.ttl * 10) % 2 === 0;
    if (blink) continue;
    const r = c.small ? 7 : 10;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('$', c.x, c.y + 3.5);
  }

  drawLuciCharacter(ctx, session.luci.x, session.luci.y, {
    walkPhase: session.luci.walkPhase,
    facing: session.luci.facing,
    moving: session.luci.moving,
    carrying: session.carrying > 0,
    scale: 1.0
  });

  if (session.carrying > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`💰 x${session.carrying}`, session.luci.x, session.luci.y - 34);
  }

  // HUD Superior
  ctx.fillStyle = '#1f1612';
  ctx.fillRect(0, 0, 640, 34);
  ctx.fillStyle = session.massTimeLeft < 10 ? '#ff4d6d' : '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`⛪ ${session.building.name} | 🔔 Campanas: ${Math.ceil(session.massTimeLeft)}s | Llevas: ${session.carrying}`, 10, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '10px monospace';
  ctx.fillText(session.statusText.slice(0, 88), 10, 29);

  ctx.restore();
}
