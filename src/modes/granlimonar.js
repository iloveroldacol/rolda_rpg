/**
 * ROLDA RPG2D — Minijuego Arcade Inmersivo: "JVC EL GRAN LIMONAR" (Autoconstrucción Comunitaria)
 *
 * Barrio nuevo en terreno baldío de campo abierto liderado por Doña Myriam.
 * Mecánica arcade desafiante en 2 fases progresivas:
 *  - Fase 1 (Acueducto y Tuberías): Transporta 4 tramos de tubería desde el acopio oeste
 *    hasta las zanjas abiertas del barrio.
 *  - Fase 2 (Pavimentación Comunitaria): Transporta 4 cargas de adoquín/concreto desde el acopio
 *    este para pavimentar la vía principal del barrio.
 *
 * Obstáculos y desafíos en campo abierto:
 *  - Carretillas/volquetas de obra cruzando los carriles (esquivar o saltar con Espacio).
 *  - Charcos de lodo que ralentizan al caminar (saltar o rodear).
 *  - Desprendimientos de gravilla anunciados por sombra en el suelo.
 *  - Temporizador de minga comunitaria + 3 corazones de seguridad.
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

const PIPE_DEPOT = { x: 24, y: 212, w: 76, h: 68, label: 'TUBERÍAS', icon: '🔧' };
const PAVE_DEPOT = { x: 540, y: 212, w: 76, h: 68, label: 'PAVIMENTO', icon: '🧱' };

const TRENCH_SLOTS = [
  { id: 'pipe_1', x: 168, y: 174, w: 68, h: 24, installed: false },
  { id: 'pipe_2', x: 256, y: 174, w: 68, h: 24, installed: false },
  { id: 'pipe_3', x: 344, y: 174, w: 68, h: 24, installed: false },
  { id: 'pipe_4', x: 432, y: 174, w: 68, h: 24, installed: false }
];

const ROAD_SLOTS = [
  { id: 'pave_1', x: 158, y: 318, w: 78, h: 32, installed: false },
  { id: 'pave_2', x: 246, y: 318, w: 78, h: 32, installed: false },
  { id: 'pave_3', x: 334, y: 318, w: 78, h: 32, installed: false },
  { id: 'pave_4', x: 422, y: 318, w: 78, h: 32, installed: false }
];

const MUD_PUDDLES = [
  { x: 205, y: 236, rx: 32, ry: 12 },
  { x: 410, y: 266, rx: 34, ry: 13 }
];

export function createGranLimonarSession(building) {
  return {
    building,
    phase: 1, // 1: Tuberías (4), 2: Pavimentación (4)
    pipesDone: 0,
    paveDone: 0,
    totalWork: 8,
    timeLeft: 110,
    lives: 3,
    invulnTimer: 0,
    player: {
      x: 320,
      y: 252,
      z: 0,
      vz: 0,
      facing: 'left',
      walkPhase: 0,
      moving: false
    },
    carrying: null, // 'pipe' | 'pave' | null
    trenchSlots: TRENCH_SLOTS.map((s) => ({ ...s, installed: false })),
    roadSlots: ROAD_SLOTS.map((s) => ({ ...s, installed: false })),
    carts: [
      { id: 'c1', x: 130, y: 218, vx: 112, w: 36, h: 20, color: '#eab308' },
      { id: 'c2', x: 495, y: 278, vx: -124, w: 36, h: 20, color: '#f97316' }
    ],
    fallingRocks: [],
    rockSpawnTimer: 2.8,
    popups: [],
    feedback: '🏗️ FASE 1: Recoge TUBERÍAS (izquierda) y llévalas a la zanja norte. ¡Salta [Espacio] charcos y carretillas!',
    ended: false,
    won: false,
    finishTimer: 0
  };
}

function resetGranLimonarSession(session) {
  const fresh = createGranLimonarSession(session.building);
  Object.assign(session, fresh);
}

export function updateGranLimonarSession(session, input, dt) {
  if (session.ended) {
    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0) {
        return { won: true, exited: false, workDone: session.pipesDone + session.paveDone };
      }
      return { won: false, exited: false };
    }
    if (input.grabPressed || input.jumpPressed || input.actionPressed) {
      resetGranLimonarSession(session);
    }
    return { won: false, exited: false };
  }

  session.timeLeft = Math.max(0, session.timeLeft - dt);
  session.invulnTimer = Math.max(0, session.invulnTimer - dt);

  const p = session.player;

  // Salto para esquivar charcos, carretillas y rocas
  if (input.jumpPressed && p.z === 0) {
    p.vz = 275;
  }
  if (p.z > 0 || p.vz !== 0) {
    p.z += p.vz * dt;
    p.vz -= 820 * dt;
    if (p.z <= 0) {
      p.z = 0;
      p.vz = 0;
    }
  }

  // Verificar si está pisando un charco de lodo
  let inMud = false;
  if (p.z < 5) {
    for (const m of MUD_PUDDLES) {
      const dx = (p.x - m.x) / m.rx;
      const dy = (p.y - m.y) / m.ry;
      if (dx * dx + dy * dy <= 1) {
        inMud = true;
        break;
      }
    }
  }

  const carryPenalty = session.carrying ? 0.86 : 1.0;
  const mudPenalty = inMud ? 0.52 : 1.0;
  const baseSpd = (input.turbo ? 245 : 190) * carryPenalty * mudPenalty;

  p.x = Math.max(36, Math.min(604, p.x + input.x * baseSpd * dt));
  p.y = Math.max(166, Math.min(342, p.y + input.y * baseSpd * dt));
  p.moving = Math.abs(input.x) > 0.08 || Math.abs(input.y) > 0.08;
  if (p.moving) {
    p.walkPhase += dt * (input.turbo ? 12 : 9.5);
    if (Math.abs(input.x) >= Math.abs(input.y)) p.facing = input.x > 0 ? 'right' : 'left';
    else p.facing = input.y > 0 ? 'down' : 'up';
  }

  // Carretillas / volquetas en movimiento horizontal por el lote
  const speedScale = session.phase === 2 ? 1.22 : 1.0;
  for (const c of session.carts) {
    c.x += c.vx * speedScale * dt;
    if (c.x < 108 && c.vx < 0) c.vx = Math.abs(c.vx);
    if (c.x > 528 && c.vx > 0) c.vx = -Math.abs(c.vx);

    if (session.invulnTimer <= 0 && p.z < 14 && Math.abs(p.x - c.x) < 24 && Math.abs(p.y - c.y) < 16) {
      session.invulnTimer = 1.4;
      session.lives -= 1;
      if (session.carrying) {
        session.carrying = null;
        session.popups.push({ x: p.x, y: p.y - 36, text: '💥 ¡Se cayó la carga!', color: '#f87171', life: 1.3 });
      } else {
        session.popups.push({ x: p.x, y: p.y - 36, text: '⚠️ ¡Cuidado!', color: '#f87171', life: 1.2 });
      }
      session.feedback = '⚠️ ¡Golpe de carretilla en obra! Usa [Espacio] para saltar o esquívala.';
    }
  }

  // Caída de gravilla anunciada con sombra (reto adicional en campo abierto)
  session.rockSpawnTimer -= dt;
  if (session.rockSpawnTimer <= 0) {
    session.rockSpawnTimer = session.phase === 2 ? 2.2 : 3.0;
    session.fallingRocks.push({
      x: 135 + Math.random() * 370,
      y: 198 + Math.random() * 112,
      warn: 0.95,
      height: 150,
      done: false
    });
  }
  for (const rk of session.fallingRocks) {
    if (rk.warn > 0) {
      rk.warn -= dt;
    } else {
      rk.height -= 420 * dt;
      if (rk.height <= 0) {
        rk.done = true;
        if (session.invulnTimer <= 0 && p.z < 10 && Math.hypot(p.x - rk.x, p.y - rk.y) < 22) {
          session.invulnTimer = 1.4;
          session.lives -= 1;
          session.carrying = null;
          session.popups.push({ x: p.x, y: p.y - 34, text: '🪨 ¡Gravilla!', color: '#fb923c', life: 1.2 });
          session.feedback = '🪨 ¡Te golpeó gravilla suelta! Evita las sombras rojas en el suelo.';
        }
      }
    }
  }
  session.fallingRocks = session.fallingRocks.filter((rk) => !rk.done);

  if (session.lives <= 0) {
    session.ended = true;
    session.won = false;
    session.feedback = '❌ Te quedaste sin corazones de seguridad en obra. Pulsa [E / Espacio] para Reintentar.';
    return { won: false, exited: false };
  }

  // 1. Recoger materiales en los acopios (automático o con E/Agarrar)
  const nearPipeDepot =
    p.x >= PIPE_DEPOT.x - 16 &&
    p.x <= PIPE_DEPOT.x + PIPE_DEPOT.w + 26 &&
    p.y >= PIPE_DEPOT.y - 14 &&
    p.y <= PIPE_DEPOT.y + PIPE_DEPOT.h + 16;

  const nearPaveDepot =
    p.x >= PAVE_DEPOT.x - 26 &&
    p.x <= PAVE_DEPOT.x + PAVE_DEPOT.w + 16 &&
    p.y >= PAVE_DEPOT.y - 14 &&
    p.y <= PAVE_DEPOT.y + PAVE_DEPOT.h + 16;

  if (!session.carrying) {
    if (session.phase === 1 && nearPipeDepot) {
      session.carrying = 'pipe';
      session.popups.push({ x: p.x, y: p.y - 30, text: '🔧 Tubo en hombro', color: '#38bdf8', life: 1.0 });
      session.feedback = '🔧 Llevas un tramo de TUBERÍA. ¡Instálalo en cualquier espacio iluminado de la zanja norte!';
    } else if (session.phase === 2 && nearPaveDepot) {
      session.carrying = 'pave';
      session.popups.push({ x: p.x, y: p.y - 30, text: '🧱 Bloque concreto', color: '#fde047', life: 1.0 });
      session.feedback = '🧱 Llevas carga de PAVIMENTO. ¡Colócalo en la vía comunitaria destapada abajo!';
    }
  } else if (input.actionPressed || input.grabPressed) {
    // Permitir soltar material manualmente si el jugador quiere correr más rápido
    if (!nearPipeDepot && !nearPaveDepot) {
      session.carrying = null;
      session.popups.push({ x: p.x, y: p.y - 28, text: '↩️ Soltado', color: '#cbd5e1', life: 0.9 });
    }
  }

  // 2. Instalar tuberías en la zanja norte (Fase 1)
  if (session.carrying === 'pipe') {
    for (const sl of session.trenchSlots) {
      if (sl.installed) continue;
      const cx = sl.x + sl.w / 2;
      const cy = sl.y + sl.h / 2;
      if (Math.hypot(p.x - cx, p.y - cy) < 38) {
        sl.installed = true;
        session.carrying = null;
        session.pipesDone += 1;
        session.popups.push({ x: cx, y: cy - 16, text: `✅ Tubería ${session.pipesDone}/4`, color: '#4ade80', life: 1.3 });
        if (session.pipesDone >= 4) {
          session.phase = 2;
          session.feedback = '🎉 ¡Acueducto y tuberías listos! FASE 2: Recoge PAVIMENTO (derecha) y pavimenta la vía sur.';
        } else {
          session.feedback = `🔧 ¡Tramo de tubería instalado (${session.pipesDone}/4)! Ve por el siguiente al acopio izquierdo.`;
        }
        break;
      }
    }
  }

  // 3. Pavimentar vía comunitaria sur (Fase 2)
  if (session.carrying === 'pave') {
    for (const sl of session.roadSlots) {
      if (sl.installed) continue;
      const cx = sl.x + sl.w / 2;
      const cy = sl.y + sl.h / 2;
      if (Math.hypot(p.x - cx, p.y - cy) < 42) {
        sl.installed = true;
        session.carrying = null;
        session.paveDone += 1;
        session.popups.push({ x: cx, y: cy - 16, text: `🛣️ Vía ${session.paveDone}/4`, color: '#4ade80', life: 1.3 });
        if (session.paveDone >= 4) {
          session.ended = true;
          session.won = true;
          session.finishTimer = 2.2;
          session.feedback = '🏆🏘️ ¡JVC EL GRAN LIMONAR AVANZA! Tuberías instaladas y vía comunitaria pavimentada.';
        } else {
          session.feedback = `🧱 ¡Tramo pavimentado (${session.paveDone}/4)! Ve por más concreto al acopio derecho.`;
        }
        break;
      }
    }
  }

  // Popups flotantes
  for (const pop of session.popups) {
    pop.y -= 24 * dt;
    pop.life -= dt;
  }
  session.popups = session.popups.filter((pop) => pop.life > 0);

  if (session.timeLeft <= 0 && !session.ended) {
    session.ended = true;
    session.won = false;
    session.feedback = '⏱️ Se agotó el tiempo de la jornada comunitaria. Pulsa [E / Espacio] para Reintentar.';
  }

  return { won: false, exited: false };
}

export function renderGranLimonarSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const ox = (w - 640 * scale) / 2;
  const oy = (h - 380 * scale) / 2;
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  const pulse = 0.5 + 0.5 * Math.sin(time * 0.009);

  // === FONDO DE CAMPO ABIERTO BIEN DEFINIDO (BARRIO NUEVO EN EL VALLE) ===
  const sky = ctx.createLinearGradient(0, 44, 0, 146);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(0.65, '#7dd3fc');
  sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 44, 640, 102);

  // Nubes suaves del Valle del Cauca
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  const cloudShift = (time * 0.008) % 680;
  for (const [cx, cy, rw] of [[95, 68, 32], [295, 60, 40], [510, 74, 34]]) {
    const x = ((cx + cloudShift) % 680) - 30;
    ctx.beginPath();
    ctx.ellipse(x, cy, rw, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 14, cy - 5, rw * 0.65, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cordillera Occidental verde de fondo
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(0, 146);
  ctx.lineTo(75, 96);
  ctx.lineTo(175, 118);
  ctx.lineTo(295, 86);
  ctx.lineTo(420, 112);
  ctx.lineTo(545, 90);
  ctx.lineTo(640, 118);
  ctx.lineTo(640, 146);
  ctx.closePath();
  ctx.fill();

  // Árboles de limonar y cercas rurales en el horizonte
  ctx.fillStyle = '#15803d';
  for (let tx = 26; tx < 620; tx += 88) {
    ctx.fillStyle = '#582f0e';
    ctx.fillRect(tx - 2, 128, 4, 18);
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(tx, 124, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bef264'; // limones
    ctx.fillRect(tx - 4, 122, 3, 3);
    ctx.fillRect(tx + 3, 126, 3, 3);
  }

  // Primeras casitas de autoconstrucción comunitaria levantándose al fondo
  for (const hx of [136, 316, 488]) {
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(hx, 116, 44, 28);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(hx - 4, 110, 52, 8);
    ctx.fillStyle = '#475569';
    ctx.fillRect(hx + 16, 128, 12, 16);
  }

  // Doña Myriam y vecinos voluntarios animando la minga en el borde norte
  drawNpcCharacter(ctx, { id: 'dona_myriam', shirt: '#15803d', hair: '#451a03', roaming: false }, 225, 142, time * 0.004);
  drawNpcCharacter(ctx, { id: 'minga_v1', shirt: '#0284c7', hair: '#1c1917', roaming: false }, 405, 142, time * 0.004 + 2);

  // === TERRENO BALDÍO ABIERTO (PRADERA + AFIRMADO DE OBRA) ===
  const ground = ctx.createLinearGradient(0, 146, 0, 380);
  ground.addColorStop(0, '#84cc16');
  ground.addColorStop(0.28, '#a3a86b');
  ground.addColorStop(0.65, '#c2a074');
  ground.addColorStop(1, '#9c7a4c');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 146, 640, 234);

  // Estacas topográficas con cinta amarilla demarcando el barrio nuevo
  for (const sx of [118, 522]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(sx, 150, 4, 210);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx - 3, 152, 10, 5);
  }

  // === ZANJA NORTE DE ACUEDUCTO Y TUBERÍAS ===
  ctx.fillStyle = '#5c3d2e';
  ctx.fillRect(156, 168, 356, 36);
  ctx.strokeStyle = '#3b2416';
  ctx.lineWidth = 2;
  ctx.strokeRect(156, 168, 356, 36);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ZANJA DE ACUEDUCTO Y TUBERÍAS', 334, 164);

  for (const sl of session.trenchSlots) {
    if (sl.installed) {
      // Tubo azul PVC / acueducto instalado con bridas
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(sl.x + 2, sl.y + 4, sl.w - 4, sl.h - 8);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(sl.x + 2, sl.y + 6, sl.w - 4, 4);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(sl.x, sl.y + 2, 7, sl.h - 4);
      ctx.fillRect(sl.x + sl.w - 7, sl.y + 2, 7, sl.h - 4);
    } else {
      ctx.strokeStyle = session.carrying === 'pipe' ? `rgba(56, 189, 248, ${0.5 + pulse * 0.5})` : '#94a3b8';
      ctx.lineWidth = session.carrying === 'pipe' ? 2.5 : 1.2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(sl.x, sl.y, sl.w, sl.h);
      ctx.setLineDash([]);
    }
  }

  // === VÍA COMUNITARIA SUR POR PAVIMENTAR ===
  ctx.fillStyle = '#785a3a';
  ctx.fillRect(148, 312, 364, 46);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VÍA COMUNITARIA — JVC EL GRAN LIMONAR', 330, 308);

  for (const sl of session.roadSlots) {
    if (sl.installed) {
      // Losa pavimentada gris con línea vial amarilla
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sl.x, sl.y, sl.w, sl.h);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sl.x, sl.y, sl.w, sl.h);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(sl.x + 14, sl.y + sl.h / 2 - 2, sl.w - 28, 4);
    } else {
      ctx.strokeStyle = session.carrying === 'pave' ? `rgba(250, 204, 21, ${0.5 + pulse * 0.5})` : '#d6b38b';
      ctx.lineWidth = session.carrying === 'pave' ? 2.5 : 1.2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(sl.x, sl.y, sl.w, sl.h);
      ctx.setLineDash([]);
    }
  }

  // === CHARCOS DE LODO ===
  for (const m of MUD_PUDDLES) {
    ctx.fillStyle = 'rgba(92, 61, 46, 0.78)';
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(146, 102, 74, 0.55)';
    ctx.beginPath();
    ctx.ellipse(m.x - 6, m.y - 2, m.rx * 0.45, m.ry * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // === ZONAS DE ACOPIO DE MATERIALES (TUBERÍAS IZQ / PAVIMENTO DER) ===
  const drawDepot = (dep, active, borderCol, bgCol) => {
    ctx.fillStyle = active ? bgCol : 'rgba(30, 41, 59, 0.82)';
    ctx.beginPath();
    ctx.roundRect(dep.x, dep.y, dep.w, dep.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? `rgba(250, 204, 21, ${0.55 + pulse * 0.45})` : borderCol;
    ctx.lineWidth = active ? 3.2 : 1.8;
    ctx.stroke();
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(dep.icon, dep.x + dep.w / 2, dep.y + 30);
    ctx.fillStyle = active ? '#0f172a' : '#e2e8f0';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText(dep.label, dep.x + dep.w / 2, dep.y + 48);
    ctx.fillStyle = active ? '#b45309' : '#94a3b8';
    ctx.font = 'bold 7.5px monospace';
    ctx.fillText(active ? '★ RECOGER' : 'LISTO', dep.x + dep.w / 2, dep.y + 60);
  };
  drawDepot(PIPE_DEPOT, session.phase === 1 && !session.carrying, '#0284c7', '#bae6fd');
  drawDepot(PAVE_DEPOT, session.phase === 2 && !session.carrying, '#d97706', '#fef08a');

  // === CARRETILLAS / VOLQUETAS EN MOVIMIENTO ===
  for (const c of session.carts) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(c.x - 18, c.y + 7, 36, 6);
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.roundRect(c.x - 18, c.y - 10, 36, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Carga de tierra/piedra y ruedas
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(c.x, c.y - 10, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(c.x - 11, c.y + 9, 4.5, 0, Math.PI * 2);
    ctx.arc(c.x + 11, c.y + 9, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // === GRAVILLA CAYENDO CON SOMBRA DE ALERTA ===
  for (const rk of session.fallingRocks) {
    ctx.fillStyle = rk.warn > 0 ? 'rgba(239, 68, 68, 0.45)' : 'rgba(15, 23, 42, 0.45)';
    ctx.beginPath();
    ctx.ellipse(rk.x, rk.y, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (rk.warn <= 0) {
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(rk.x, rk.y - rk.height, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // === JUGADOR PERSONALIZADO (CON SOMBRA DE SALTO Y CARGA EN MANO) ===
  const p = session.player;
  const blink = session.invulnTimer > 0 && Math.floor(time / 80) % 2 === 0;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 14, Math.max(8, 16 - p.z * 0.15), 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!blink) {
    drawLuciCharacter(ctx, p.x, p.y - p.z, {
      walkPhase: p.walkPhase,
      facing: p.facing,
      moving: p.moving,
      carrying: Boolean(session.carrying),
      scale: 1.04
    });
    if (session.carrying === 'pipe') {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(p.x - 18, p.y - p.z - 36, 36, 7);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(p.x - 18, p.y - p.z - 35, 36, 2);
    } else if (session.carrying === 'pave') {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(p.x - 12, p.y - p.z - 38, 24, 12);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x - 12, p.y - p.z - 38, 24, 12);
    }
  }

  // Popups flotantes
  for (const pop of session.popups) {
    ctx.fillStyle = pop.color;
    ctx.font = 'bold 11.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pop.text, pop.x, pop.y);
  }

  // === HUD SUPERIOR ===
  const hearts = '❤️'.repeat(Math.max(0, session.lives)) + '🖤'.repeat(Math.max(0, 3 - session.lives));
  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  ctx.fillRect(0, 0, 640, 46);
  ctx.fillStyle = '#84cc16';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `🏘️ JVC EL GRAN LIMONAR | Fase ${session.phase}/2 | 🔧 ${session.pipesDone}/4  🧱 ${session.paveDone}/4`,
    12,
    19
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = session.timeLeft < 20 ? '#f87171' : '#38bdf8';
  ctx.fillText(`${hearts}  ⏱️ ${Math.ceil(session.timeLeft)}s`, 628, 19);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 9.3px monospace';
  ctx.fillText(session.feedback.slice(0, 92), 12, 37);

  // Pantalla final
  if (session.ended) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(86, 114, 468, 146, 14);
    ctx.fill();
    ctx.strokeStyle = session.won ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#f87171';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(
      session.won ? '🏆🏘️ ¡AUTOCONSTRUCCIÓN EXITOSA!' : '❌ JORNADA INTERRUMPIDA',
      320,
      152
    );
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText(
      session.won
        ? 'Tuberías instaladas y vía comunitaria pavimentada en JVC El Gran Limonar.'
        : 'Pulsa [E / Espacio / Agarrar] para Reintentar o [Salir]',
      320,
      188
    );
    ctx.fillStyle = '#fde047';
    ctx.font = '10.5px monospace';
    ctx.fillText('“La autoconstrucción comunitaria transforma vidas y construye ciudad.” — Doña Myriam', 320, 222);
  }

  ctx.restore();
}
