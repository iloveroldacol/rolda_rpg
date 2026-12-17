/**
 * ROLDA RPG2D — Minijuego Full-Screen Dinámico: COMIDAS Y RESTAURANTES DE ROLDANILLO
 *
 * Cocina abierta y salón gastronómico animado en pantalla completa:
 * - Chef Doña Alba cocinando tras la barra con vapor, chispas de parrilla y reacciones en vivo.
 * - Ventanal panorámico hacia la Cordillera y parapentes volando sobre Roldanillo.
 * - 5 estaciones de cocina con tiempos de cocción y preparación (Chuleta Valluna, Sancocho,
 *   Aborrajados/Empanadas, Cholado/Lulada, Café Rolda + Menú Multilingüe).
 * - Clientes locales y turistas internacionales entran caminando, se sientan, hacen pedidos
 *   de 1 o 2 platos, reaccionan según paciencia, dejan propina y celebran al comer.
 * - Bandeja doble (hasta 2 platos a la vez) + controles híbridos (WASD/Flechas/Joystick/Gamepad
 *   o toque/clic directo sobre estaciones y mesas).
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

const STATIONS = [
  { id: 'chuleta', icon: '🥩', name: 'Chuleta Valluna', short: 'Chuleta', cookSec: 1.5, price: 28000, color: '#dc2626', fx: 0.14 },
  { id: 'sancocho', icon: '🍲', name: 'Sancocho Gallina', short: 'Sancocho', cookSec: 1.7, price: 24000, color: '#ea580c', fx: 0.32 },
  { id: 'empanada', icon: '🥟', name: 'Aborrajado/Emp.', short: 'Aborrajado', cookSec: 1.1, price: 12000, color: '#d97706', fx: 0.50 },
  { id: 'cholado', icon: '🍧', name: 'Cholado / Lulada', short: 'Cholado', cookSec: 0.9, price: 14000, color: '#ec4899', fx: 0.68 },
  { id: 'cafe', icon: '☕', name: 'Café Rolda + Guía', short: 'Café/Guía', cookSec: 0.8, price: 10000, color: '#0284c7', fx: 0.86 }
];

const GUEST_POOL = [
  { name: 'Lucía', flag: '🇨🇴', country: 'Roldanillo', shirt: '#e11d48', hair: '#1c1917', wants: ['chuleta', 'cholado'] },
  { name: 'Pierre', flag: '🇫🇷', country: 'Francia', shirt: '#2563eb', hair: '#451a03', wants: ['cafe', 'empanada'] },
  { name: 'Lukas', flag: '🇩🇪', country: 'Alemania', shirt: '#16a34a', hair: '#ca8a04', wants: ['sancocho', 'cafe'] },
  { name: 'Emily', flag: '🇺🇸', country: 'EE.UU.', shirt: '#9333ea', hair: '#78350f', wants: ['chuleta', 'cafe'] },
  { name: 'Thiago', flag: '🇧🇷', country: 'Brasil', shirt: '#059669', hair: '#111827', wants: ['cholado', 'empanada'] },
  { name: 'Kenji', flag: '🇯🇵', country: 'Japón', shirt: '#0ea5e9', hair: '#0f172a', wants: ['sancocho', 'cholado'] },
  { name: 'Sofía', flag: '🇪🇸', country: 'España', shirt: '#f59e0b', hair: '#292524', wants: ['chuleta'] },
  { name: 'Don Héctor', flag: '🇨🇴', country: 'Valle', shirt: '#b45309', hair: '#94a3b8', wants: ['sancocho', 'empanada'] },
  { name: 'Giulia', flag: '🇮🇹', country: 'Italia', shirt: '#ec4899', hair: '#3b2416', wants: ['cafe', 'cholado'] },
  { name: 'Mateo', flag: '🇨🇴', country: 'Cali', shirt: '#1d4ed8', hair: '#141414', wants: ['chuleta', 'sancocho'] }
];

const TABLE_SLOTS = [
  { id: 0, fx: 0.22, fy: 0.62 },
  { id: 1, fx: 0.44, fy: 0.62 },
  { id: 2, fx: 0.66, fy: 0.62 },
  { id: 3, fx: 0.84, fy: 0.78 }
];

function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createRestaurantSession(building) {
  const stations = STATIONS.map((s) => ({
    ...s,
    state: 'idle', // 'idle' | 'cooking' | 'ready'
    cookTimer: 0
  }));

  const tables = TABLE_SLOTS.map((t) => ({
    ...t,
    guest: null,
    eatTimer: 0
  }));

  const session = {
    building,
    stations,
    tables,
    guestDeck: shuffle(GUEST_POOL),
    served: 0,
    goalServed: 8,
    angryLeft: 0,
    maxAngry: 3,
    combo: 0,
    tips: 0,
    spawnTimer: 0.4,
    player: {
      fx: 0.5,
      fy: 0.48,
      facing: 'down',
      walkPhase: 0,
      moving: false
    },
    walkTarget: null,
    tray: [], // hasta 2 itemIds
    chefMood: 'cook', // 'cook' | 'cheer' | 'hurry'
    chefMoodTimer: 0,
    chefX: 0.5,
    steamParticles: [],
    popups: [],
    hitRects: [],
    feedback: '🔥 ¡Cocina abierta! Toca una estación (o acércate con A/X) para cocinar, recoge el plato listo y llévalo a la mesa.',
    feedbackColor: '#fef08a',
    ended: false,
    won: false,
    exitRequested: false,
    finishTimer: 0
  };

  // Sentar 2 primeros clientes enseguida para acción dinámica desde el segundo 1
  spawnGuest(session);
  spawnGuest(session);
  return session;
}

function resetRestaurantSession(session) {
  const fresh = createRestaurantSession(session.building);
  Object.assign(session, fresh);
}

function spawnGuest(session) {
  const freeTables = session.tables.filter((t) => !t.guest);
  if (freeTables.length === 0) return;
  if (session.guestDeck.length === 0) session.guestDeck = shuffle(GUEST_POOL);
  const template = session.guestDeck.shift();
  const table = freeTables[Math.floor(Math.random() * freeTables.length)];
  const maxPat = Math.max(24, 38 - session.served * 1.4);

  // Pedir 1 plato al inicio y 2 platos a medida que avanza el servicio
  const wantCount = session.served < 2 ? 1 : template.wants.length;
  const order = template.wants.slice(0, wantCount);

  table.guest = {
    ...template,
    order,
    delivered: [],
    patience: maxPat,
    maxPatience: maxPat,
    status: 'waiting', // 'waiting' | 'eating'
    eatTimer: 0,
    fx: 0.08,
    fy: 0.88,
    arrived: false
  };
}

function addPopup(session, fx, fy, text, color = '#fde047') {
  session.popups.push({ fx, fy, text, color, life: 1.35 });
}

function interactStation(session, st) {
  if (!st || session.ended) return;
  if (st.state === 'idle') {
    st.state = 'cooking';
    st.cookTimer = st.cookSec;
    session.chefX = st.fx;
    session.feedback = `🔥 Doña Alba puso a preparar ${st.icon} ${st.name}...`;
    session.feedbackColor = '#fdba74';
    addPopup(session, st.fx, 0.25, `🔥 Cocinando ${st.short}`, '#fb923c');
    return;
  }
  if (st.state === 'ready') {
    if (session.tray.length >= 2) {
      session.feedback = '🤲 ¡Llevas ambas manos llenas (2 platos)! Entrega uno o descarta en 🗑️.';
      session.feedbackColor = '#fca5a5';
      return;
    }
    session.tray.push(st.id);
    st.state = 'idle';
    session.feedback = `🍽️ Recogiste ${st.icon} ${st.name}. ¡Llévalo rápido a la mesa que lo pidió!`;
    session.feedbackColor = '#86efac';
    addPopup(session, session.player.fx, session.player.fy - 0.06, `${st.icon} En bandeja`, '#fef08a');
  } else {
    session.feedback = `⏳ ${st.icon} ${st.name} aún se está cocinando (${st.cookTimer.toFixed(1)}s)...`;
    session.feedbackColor = '#fde047';
  }
}

function interactTable(session, tbl) {
  if (!tbl || !tbl.guest || tbl.guest.status !== 'waiting' || session.ended) return;
  const g = tbl.guest;
  if (session.tray.length === 0) {
    session.feedback = `💬 ${g.flag} ${g.name} pide: ${g.order.map((id) => STATIONS.find((s) => s.id === id)?.icon || id).join(' + ')}`;
    session.feedbackColor = '#fef08a';
    return;
  }

  // Buscar si alguno de los platos en bandeja coincide con un pedido pendiente de la mesa
  let servedAny = false;
  for (let i = session.tray.length - 1; i >= 0; i--) {
    const dishId = session.tray[i];
    const remaining = g.order.filter((id) => !g.delivered.includes(id));
    if (remaining.includes(dishId)) {
      g.delivered.push(dishId);
      session.tray.splice(i, 1);
      g.patience = Math.min(g.maxPatience, g.patience + 8);
      servedAny = true;
      const stInfo = STATIONS.find((s) => s.id === dishId);
      addPopup(session, tbl.fx, tbl.fy - 0.08, `✅ ${stInfo?.icon || '🍽️'} ¡Rico!`, '#4ade80');
    }
  }

  if (!servedAny) {
    session.feedback = `⚠️ ${g.name} no pidió ese plato. Revisa el globo de su mesa o vacía en 🗑️.`;
    session.feedbackColor = '#fca5a5';
    return;
  }

  if (g.delivered.length >= g.order.length) {
    g.status = 'eating';
    g.eatTimer = 2.0;
    session.served += 1;
    session.combo += 1;
    const tip = 6000 + session.combo * 2500 + Math.round((g.patience / g.maxPatience) * 8000);
    session.tips += tip;
    session.chefMood = 'cheer';
    session.chefMoodTimer = 1.8;
    addPopup(session, tbl.fx, tbl.fy - 0.14, `⭐ +$${tip.toLocaleString('es-CO')} (x${session.combo})`, '#fde047');
    session.feedback = `🎉 ¡${g.flag} ${g.name} quedó fascinado! Combo x${session.combo} • Mesas: ${session.served}/${session.goalServed}`;
    session.feedbackColor = '#4ade80';

    if (session.served >= session.goalServed) {
      session.ended = true;
      session.won = true;
      session.finishTimer = 2.1;
      session.feedback = `🏆🍽️ ¡SERVICIO ESTRELLA EN ROLDANILLO! ${session.served} mesas felices • Propinas $${session.tips.toLocaleString('es-CO')}`;
    }
  }
}

export function handleRestaurantPointer(session, canvas, clientX, clientY) {
  if (!session || !canvas) return;
  const rect = canvas.getBoundingClientRect();
  const sx = (clientX - rect.left) * (canvas.width / rect.width);
  const sy = (clientY - rect.top) * (canvas.height / rect.height);

  for (const r of session.hitRects || []) {
    if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
      if (r.action === 'exit') {
        session.exitRequested = true;
        return;
      }
      if (r.action === 'retry') {
        resetRestaurantSession(session);
        return;
      }
      if (session.ended) return;
      if (r.action === 'station') {
        session.walkTarget = { fx: r.station.fx, fy: 0.42, kind: 'station', ref: r.station };
        return;
      }
      if (r.action === 'table') {
        session.walkTarget = { fx: r.table.fx, fy: r.table.fy - 0.08, kind: 'table', ref: r.table };
        return;
      }
      if (r.action === 'trash') {
        session.walkTarget = { fx: 0.1, fy: 0.82, kind: 'trash' };
        return;
      }
    }
  }
}

export function updateRestaurantSession(session, input, dt) {
  if (session.exitRequested) return { won: false, exited: true };

  // Actualizar partículas de vapor y popups
  for (const sp of session.steamParticles) {
    sp.fy -= 0.06 * dt;
    sp.fx += Math.sin(sp.life * 8) * 0.008 * dt;
    sp.life -= dt;
  }
  session.steamParticles = session.steamParticles.filter((sp) => sp.life > 0);

  for (const p of session.popups) {
    p.fy -= 0.045 * dt;
    p.life -= dt;
  }
  session.popups = session.popups.filter((p) => p.life > 0);

  if (session.chefMoodTimer > 0) {
    session.chefMoodTimer -= dt;
    if (session.chefMoodTimer <= 0) session.chefMood = 'cook';
  }

  if (session.ended) {
    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0) {
        return { won: true, exited: false, score: session.tips };
      }
    } else if (input.jumpPressed || input.grabPressed || input.actionPressed) {
      resetRestaurantSession(session);
    }
    return { won: false, exited: false };
  }

  // 1. Cocción en estaciones + vapor animado
  for (const st of session.stations) {
    if (st.state === 'cooking') {
      st.cookTimer -= dt;
      if (Math.random() < 0.28) {
        session.steamParticles.push({ fx: st.fx + (Math.random() - 0.5) * 0.04, fy: 0.29, life: 0.75, color: 'rgba(255,255,255,0.55)' });
      }
      if (st.cookTimer <= 0) {
        st.cookTimer = 0;
        st.state = 'ready';
        addPopup(session, st.fx, 0.25, `🔔 ¡${st.short} listo!`, '#4ade80');
      }
    }
  }

  // 2. Spawneo de nuevos comensales
  session.spawnTimer -= dt;
  const activeCount = session.tables.filter((t) => t.guest).length;
  if (session.spawnTimer <= 0 && activeCount < 4) {
    spawnGuest(session);
    session.spawnTimer = Math.max(2.6, 4.6 - session.served * 0.2);
  }

  // 3. Movimiento y paciencia de comensales en mesas
  for (const tbl of session.tables) {
    const g = tbl.guest;
    if (!g) continue;
    if (!g.arrived) {
      const dx = tbl.fx - g.fx;
      const dy = tbl.fy - g.fy;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.025) {
        g.fx = tbl.fx;
        g.fy = tbl.fy;
        g.arrived = true;
      } else {
        g.fx += (dx / dist) * 0.36 * dt;
        g.fy += (dy / dist) * 0.36 * dt;
      }
      continue;
    }

    if (g.status === 'eating') {
      g.eatTimer -= dt;
      if (g.eatTimer <= 0) {
        tbl.guest = null;
      }
    } else {
      g.patience -= dt;
      if (g.patience < g.maxPatience * 0.28) {
        session.chefMood = 'hurry';
        session.chefMoodTimer = 0.6;
      }
      if (g.patience <= 0) {
        session.angryLeft += 1;
        session.combo = 0;
        addPopup(session, tbl.fx, tbl.fy - 0.1, `😠 ${g.name} se fue`, '#f87171');
        session.feedback = `😠 ${g.flag} ${g.name} se cansó de esperar (${session.angryLeft}/${session.maxAngry} perdidos).`;
        session.feedbackColor = '#f87171';
        tbl.guest = null;
        if (session.angryLeft >= session.maxAngry) {
          session.ended = true;
          session.won = false;
          session.feedback = '❌ Se marcharon demasiados clientes. Toca "Reintentar" o pulsa [Espacio/A].';
        }
      }
    }
  }

  // 4. Movimiento del jugador (teclado/joystick/gamepad o clic directo)
  const spd = input.turbo ? 0.56 : 0.38;
  let vx = input.x;
  let vy = input.y;
  if (Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1) {
    session.walkTarget = null;
  } else if (session.walkTarget) {
    const dx = session.walkTarget.fx - session.player.fx;
    const dy = session.walkTarget.fy - session.player.fy;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.032) {
      const target = session.walkTarget;
      session.walkTarget = null;
      if (target.kind === 'station') interactStation(session, target.ref);
      else if (target.kind === 'table') interactTable(session, target.ref);
      else if (target.kind === 'trash' && session.tray.length > 0) {
        session.tray = [];
        addPopup(session, session.player.fx, session.player.fy - 0.06, '🗑️ Bandeja limpia', '#cbd5e1');
        session.feedback = '🗑️ Bandeja vaciada. Lista para nuevos platos.';
        session.feedbackColor = '#cbd5e1';
      }
    } else {
      vx = dx / dist;
      vy = dy / dist;
    }
  }

  session.player.moving = Math.hypot(vx, vy) > 0.08;
  if (session.player.moving) {
    session.player.fx = Math.max(0.06, Math.min(0.94, session.player.fx + vx * spd * dt));
    session.player.fy = Math.max(0.41, Math.min(0.89, session.player.fy + vy * spd * dt));
    session.player.walkPhase += dt * (input.turbo ? 16 : 11);
    if (Math.abs(vx) > Math.abs(vy)) session.player.facing = vx > 0 ? 'right' : 'left';
    else session.player.facing = vy > 0 ? 'down' : 'up';
  }

  // Botón Y / Acción para vaciar bandeja rápido
  if (input.actionPressed && session.tray.length > 0) {
    session.tray = [];
    addPopup(session, session.player.fx, session.player.fy - 0.06, '🗑️ Bandeja limpia', '#cbd5e1');
  }

  // Botón A / X para interactuar con estación o mesa cercana
  if (input.jumpPressed || input.grabPressed) {
    let acted = false;
    // Revisar estaciones arriba
    if (session.player.fy < 0.48) {
      let bestSt = null;
      let bestD = 0.14;
      for (const st of session.stations) {
        const d = Math.abs(session.player.fx - st.fx);
        if (d < bestD) {
          bestD = d;
          bestSt = st;
        }
      }
      if (bestSt) {
        interactStation(session, bestSt);
        acted = true;
      }
    }
    if (!acted) {
      let bestTbl = null;
      let bestD = 0.16;
      for (const tbl of session.tables) {
        const d = Math.hypot(session.player.fx - tbl.fx, session.player.fy - tbl.fy);
        if (d < bestD) {
          bestD = d;
          bestTbl = tbl;
        }
      }
      if (bestTbl) {
        interactTable(session, bestTbl);
        acted = true;
      }
    }
    if (!acted && Math.hypot(session.player.fx - 0.1, session.player.fy - 0.82) < 0.12) {
      session.tray = [];
      addPopup(session, session.player.fx, session.player.fy - 0.06, '🗑️ Bandeja limpia', '#cbd5e1');
    }
  }

  return { won: false, exited: false };
}

export function renderRestaurantSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;
  session.hitRects = [];

  // === 1. PARED SUPERIOR CON VENTANAL PANORÁMICO HACIA ROLDANILLO ===
  const hudH = Math.max(52, Math.min(64, h * 0.11));
  const counterY = Math.round(h * 0.34);

  // Pared cálida del restaurante
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, hudH, w, counterY - hudH);

  // Ventanal panorámico con montañas, nubes y parapentes en movimiento
  const winX = Math.round(w * 0.04);
  const winY = hudH + 6;
  const winW = Math.round(w * 0.92);
  const winH = Math.max(46, Math.round(h * 0.13));
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 8);
  ctx.clip();
  const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
  skyGrad.addColorStop(0, '#0284c7');
  skyGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(winX, winY, winW, winH);
  // Nubes
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = winX + ((i * 210 + time * 0.018) % (winW + 90)) - 45;
    ctx.beginPath(); ctx.ellipse(cx, winY + 14 + (i % 2) * 10, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Cordillera
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX + winW * 0.22, winY + winH * 0.45);
  ctx.lineTo(winX + winW * 0.5, winY + winH * 0.68);
  ctx.lineTo(winX + winW * 0.78, winY + winH * 0.38);
  ctx.lineTo(winX + winW, winY + winH * 0.62);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.closePath();
  ctx.fill();
  // Parapentes volando
  for (let i = 0; i < 3; i++) {
    const px = winX + ((i * 240 + time * 0.025) % winW);
    const py = winY + 16 + Math.sin(time * 0.002 + i * 2) * 6;
    ctx.fillStyle = i === 0 ? '#ef4444' : i === 1 ? '#facc15' : '#a855f7';
    ctx.beginPath(); ctx.arc(px, py, 9, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(winX, winY, winW, winH, 8); ctx.stroke();

  // === 2. PISO DE BALDOSA CÁLIDA DEL SALÓN ===
  ctx.fillStyle = '#f5d0a9';
  ctx.fillRect(0, counterY, w, h - counterY);
  ctx.fillStyle = 'rgba(146, 64, 14, 0.09)';
  const tile = 38;
  for (let ty = counterY; ty < h; ty += tile) {
    for (let tx = ((Math.floor((ty - counterY) / tile) % 2) * tile); tx < w; tx += tile * 2) {
      ctx.fillRect(tx, ty, tile, tile);
    }
  }

  // Alfombra de entrada
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(w * 0.03, h * 0.86, 62, 26);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ENTRADA', w * 0.03 + 31, h * 0.86 + 16);

  // === 3. CHEF DOÑA ALBA ANIMADA DETRÁS DE LA BARRA ===
  const chefPx = w * (session.chefX + Math.sin(time * 0.002) * 0.02);
  const chefPy = counterY - 12;
  drawNpcCharacter(
    ctx,
    { id: 'chef_alba', name: 'Doña Alba', shirt: '#ffffff', hair: '#3b2416', roaming: false },
    chefPx,
    chefPy,
    time * 0.008
  );
  // Gorro de chef blanco
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(chefPx, chefPy - 34, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(chefPx - 7, chefPy - 32, 14, 7);
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(session.chefMood === 'cheer' ? '🤩' : session.chefMood === 'hurry' ? '🔥' : '👩‍🍳', chefPx + 18, chefPy - 28);

  // === 4. BARRA DE COCINA ABIERTA CON 5 ESTACIONES INTERACTIVAS ===
  const barH = Math.max(54, Math.min(72, h * 0.13));
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, counterY - 6, w, barH + 10);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, counterY - 6, w, 7);

  const stW = Math.min(138, Math.max(82, (w - 40) / 5 - 10));
  const stH = barH - 6;
  for (const st of session.stations) {
    const sx = Math.round(w * st.fx - stW / 2);
    const sy = counterY + 2;
    session.hitRects.push({ x: sx, y: sy, w: stW, h: stH, action: 'station', station: st });

    const pulse = st.state === 'ready' ? 0.5 + 0.5 * Math.sin(time * 0.012) : 0;
    ctx.fillStyle = st.state === 'ready' ? '#14532d' : st.state === 'cooking' ? '#451a03' : '#1e293b';
    ctx.beginPath(); ctx.roundRect(sx, sy, stW, stH, 9); ctx.fill();
    ctx.strokeStyle = st.state === 'ready' ? '#4ade80' : st.state === 'cooking' ? '#fb923c' : st.color;
    ctx.lineWidth = st.state === 'ready' ? 3 : 2;
    ctx.stroke();

    if (pulse > 0.1) {
      ctx.strokeStyle = `rgba(134, 239, 172, ${pulse * 0.7})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(sx - 2, sy - 2, stW + 4, stH + 4);
    }

    ctx.font = `${Math.max(17, Math.min(23, stH * 0.4))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(st.icon, sx + stW / 2, sy + stH * 0.44);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(st.short, sx + stW / 2, sy + stH * 0.72);

    if (st.state === 'cooking') {
      const pct = 1 - st.cookTimer / st.cookSec;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx + 8, sy + stH - 11, stW - 16, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(sx + 8, sy + stH - 11, (stW - 16) * pct, 6);
    } else {
      ctx.fillStyle = st.state === 'ready' ? '#86efac' : '#cbd5e1';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(st.state === 'ready' ? '✨ ¡RECOGER!' : '🔥 Cocinar', sx + stW / 2, sy + stH - 4);
    }
  }

  // Vapor de cocina
  for (const sp of session.steamParticles) {
    ctx.fillStyle = sp.color;
    ctx.globalAlpha = Math.max(0, sp.life);
    ctx.beginPath();
    ctx.arc(w * sp.fx, h * sp.fy, 6 + (1 - sp.life) * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // === 5. 4 MESAS CON COMENSALES ANIMADOS Y GLOBOS DE PEDIDO ===
  for (const tbl of session.tables) {
    const tx = Math.round(w * tbl.fx);
    const ty = Math.round(h * tbl.fy);
    const hitW = 112;
    const hitH = 96;
    session.hitRects.push({ x: tx - hitW / 2, y: ty - 56, w: hitW, h: hitH, action: 'table', table: tbl });

    // Sombra y mesa de madera con mantel colombiano
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(tx, ty + 24, 46, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.roundRect(tx - 44, ty - 4, 88, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(tx - 38, ty - 2, 76, 20, 6); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tx - 38, ty + 5, 76, 4);

    if (tbl.guest) {
      const g = tbl.guest;
      const gx = Math.round(w * g.fx);
      const gy = Math.round(h * g.fy) - 12;
      drawNpcCharacter(
        ctx,
        { id: `rest_${g.name}`, shirt: g.shirt, hair: g.hair, roaming: !g.arrived },
        gx,
        gy,
        time * 0.007
      );

      if (g.arrived) {
        // Globo de pedido y barra de paciencia
        const bw = 116;
        const bh = 50;
        const bx = tx - bw / 2;
        const by = ty - 84;
        ctx.fillStyle = g.status === 'eating' ? '#dcfce7' : 'rgba(255, 255, 255, 0.96)';
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill();
        ctx.strokeStyle = g.status === 'eating' ? '#16a34a' : g.patience < g.maxPatience * 0.3 ? '#ef4444' : '#d97706';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`${g.flag} ${g.name}`, tx, by + 13);

        if (g.status === 'eating') {
          ctx.font = '15px sans-serif';
          ctx.fillText('😋 ⭐ ¡Delicioso!', tx, by + 35);
        } else {
          // Iconos de platos pedidos (tachar los ya entregados)
          const pendingIcons = g.order.map((id) => {
            const st = STATIONS.find((s) => s.id === id);
            const done = g.delivered.includes(id);
            return done ? '✅' : st?.icon || '🍽️';
          });
          ctx.font = '18px sans-serif';
          ctx.fillText(pendingIcons.join('  '), tx, by + 35);

          // Barra de paciencia
          const ratio = Math.max(0, g.patience / g.maxPatience);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(bx + 8, by + bh - 8, bw - 16, 5);
          ctx.fillStyle = ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#f59e0b' : '#ef4444';
          ctx.fillRect(bx + 8, by + bh - 8, (bw - 16) * ratio, 5);
        }
      }
    } else {
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 9.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Mesa Libre', tx, ty + 12);
    }
  }

  // Caneca de descarte (izquierda abajo, para soltar platos equivocados)
  const trashRect = { x: Math.round(w * 0.06), y: Math.round(h * 0.74), w: 72, h: 48, action: 'trash' };
  session.hitRects.push(trashRect);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
  ctx.beginPath(); ctx.roundRect(trashRect.x, trashRect.y, trashRect.w, trashRect.h, 9); ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🗑️ Vaciar', trashRect.x + trashRect.w / 2, trashRect.y + 22);
  ctx.font = '9px monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('[Y / F]', trashRect.x + trashRect.w / 2, trashRect.y + 38);

  // === 6. JUGADOR (LUCI) CON BANDEJA DOBLE ===
  const px = Math.round(w * session.player.fx);
  const py = Math.round(h * session.player.fy);
  drawLuciCharacter(ctx, px, py, {
    walkPhase: session.player.walkPhase,
    facing: session.player.facing,
    moving: session.player.moving,
    carrying: session.tray.length > 0,
    scale: 1.25
  });

  if (session.tray.length > 0) {
    const trayIcons = session.tray.map((id) => STATIONS.find((s) => s.id === id)?.icon || '🍽️').join(' ');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath(); ctx.roundRect(px - 30, py - 58, 60, 24, 8); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(trayIcons, px, py - 41);
  }

  // Popups flotantes
  for (const p of session.popups) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, w * p.fx + 1, h * p.fy + 1);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, w * p.fx, h * p.fy);
  }

  // === 7. BARRA HUD SUPERIOR FULL-WIDTH ===
  ctx.fillStyle = 'rgba(11, 19, 43, 0.95)';
  ctx.fillRect(0, 0, w, hudH);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, hudH - 2, w, 2);

  const exitRect = { x: w - 88, y: 10, w: 76, h: 28, action: 'exit' };
  session.hitRects.push(exitRect);
  ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
  ctx.beginPath(); ctx.roundRect(exitRect.x, exitRect.y, exitRect.w, exitRect.h, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('✕ Salir', exitRect.x + exitRect.w / 2, exitRect.y + 18);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = `bold ${Math.max(12, Math.min(15, w * 0.019))}px monospace`;
  ctx.fillText(
    `🍽️ ${session.building?.name || 'Restaurante Rolda'} | Mesas: ${session.served}/${session.goalServed} | Perdidos: ${session.angryLeft}/${session.maxAngry} | Combo x${session.combo} | Propinas: $${session.tips.toLocaleString('es-CO')}`,
    12,
    21
  );
  ctx.fillStyle = session.feedbackColor || '#fef08a';
  ctx.font = `bold ${Math.max(10, Math.min(12.5, w * 0.014))}px monospace`;
  ctx.fillText(session.feedback.slice(0, Math.floor((w - 24) / 7.2)), 12, hudH - 10);

  // Pantalla final (Victoria o Reintentar)
  if (session.ended) {
    const mw = Math.min(480, w * 0.88);
    const mh = 160;
    const mx = (w - mw) / 2;
    const my = (h - mh) / 2;
    ctx.fillStyle = 'rgba(11, 19, 43, 0.94)';
    ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 16); ctx.fill();
    ctx.strokeStyle = session.won ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#fca5a5';
    ctx.font = 'bold 19px monospace';
    ctx.fillText(session.won ? '🏆🍽️ ¡RESTAURANTE EN SU MÁXIMO ESPLENDOR!' : '😠 TURNO MUY AGITADO', w / 2, my + 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`Mesas satisfechas: ${session.served}/${session.goalServed} • Propinas: $${session.tips.toLocaleString('es-CO')}`, w / 2, my + 78);

    if (!session.won) {
      const retryR = { x: w / 2 - 90, y: my + 102, w: 180, h: 38, action: 'retry' };
      session.hitRects.push(retryR);
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.roundRect(retryR.x, retryR.y, retryR.w, retryR.h, 10); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('🔄 Reintentar Turno', w / 2, retryR.y + 24);
    } else {
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('¡Comercio gastronómico y turismo fortalecidos en Roldanillo!', w / 2, my + 118);
    }
  }
}
