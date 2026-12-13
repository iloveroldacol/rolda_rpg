/**
 * ROLDA RPG2D — Minijuego Arcade Personalizado: FERRETERÍA
 *
 * Luci transporta TEJAS LARGAS y VARILLAS DE HIERRO desde los estantes del almacén
 * hasta el CAMIÓN REPARTIDOR esquivando obstáculos y compradores.
 * - Cuenta regresiva: a medida que pasa el tiempo SUBEN los precios de los materiales.
 * - Presupuesto X limitado del camión: cada carga descuenta el precio actual hasta
 *   agotar tiempo o presupuesto.
 * - Objetivo: llenar el camión MÁS DEL 50% (> 50%); de lo contrario pierde.
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

const MATERIALS = {
  tejas: {
    id: 'tejas',
    name: 'Tejas Largas',
    basePrice: 155000,
    fillGain: 12,
    color: '#b91c1c',
    accent: '#fca5a5',
    shelfY: 112
  },
  varillas: {
    id: 'varillas',
    name: 'Varillas de Hierro',
    basePrice: 210000,
    fillGain: 16,
    color: '#475569',
    accent: '#cbd5e1',
    shelfY: 238
  }
};

function currentPrice(matId, elapsed, totalTime) {
  const m = MATERIALS[matId];
  // Inflación progresiva conforme corre el cronómetro (1.0x -> 2.45x)
  const ratio = Math.min(1, elapsed / totalTime);
  const mult = 1 + ratio * 1.45;
  return Math.round((m.basePrice * mult) / 1000) * 1000;
}

function fmtMoney(v) {
  return '$' + Math.max(0, Math.round(v)).toLocaleString('es-CO');
}

export function createHardwareSession(building) {
  return {
    building,
    totalTime: 58,
    timeLeft: 58,
    elapsed: 0,
    budgetMax: 1550000,
    budget: 1550000,
    fillPct: 0,
    loadedItems: [], // 'tejas' | 'varillas'
    carrying: null,  // null | 'tejas' | 'varillas'
    luci: { x: 145, y: 190, facing: 'right', walkPhase: 0, moving: false, stunTimer: 0 },
    obstacles: [
      { x: 226, y: 116, w: 46, h: 34, kind: 'cement', label: 'Cemento' },
      { x: 358, y: 244, w: 46, h: 34, kind: 'cement', label: 'Bultos' },
      { x: 266, y: 268, w: 38, h: 28, kind: 'paint', label: 'Pintura' },
      { x: 384, y: 108, w: 40, h: 28, kind: 'cart', label: 'Carretilla' }
    ],
    shoppers: [
      { x: 298, y: 132, vx: 0, vy: 64, minY: 84, maxY: 312, shirt: '#0ea5e9', hair: '#2b1b17' },
      { x: 440, y: 270, vx: 0, vy: -70, minY: 84, maxY: 312, shirt: '#f59e0b', hair: '#582f0e' },
      { x: 332, y: 192, vx: 58, vy: 0, minX: 210, maxX: 460, shirt: '#10b981', hair: '#1e293b' }
    ],
    feedback: '🏗️ Acércate al estante izquierdo (Tejas o Varillas) y pulsa [E / Espacio] para cargar',
    feedbackTimer: 3.6,
    ended: false,
    won: false,
    endReason: '',
    finishTimer: 0
  };
}

function resetHardwareSession(session) {
  const fresh = createHardwareSession(session.building);
  Object.assign(session, fresh);
}

export function updateHardwareSession(session, input, dt) {
  if (session.ended) {
    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0) {
        return { won: true, exited: false, fillPct: session.fillPct };
      }
      return { won: false, exited: false };
    }
    // Derrota: permite reintentar inmediatamente con E / Espacio / Agarrar
    if (input.grabPressed || input.jumpPressed || input.actionPressed) {
      resetHardwareSession(session);
    }
    return { won: false, exited: false };
  }

  session.elapsed += dt;
  session.timeLeft = Math.max(0, session.timeLeft - dt);
  if (session.feedbackTimer > 0) session.feedbackTimer = Math.max(0, session.feedbackTimer - dt);

  const { luci, obstacles, shoppers } = session;
  if (luci.stunTimer > 0) luci.stunTimer = Math.max(0, luci.stunTimer - dt);

  // Actualizar compradores/operarios patrullando los pasillos
  for (const s of shoppers) {
    if (s.vy !== 0) {
      s.y += s.vy * dt;
      if (s.y < s.minY) { s.y = s.minY; s.vy = Math.abs(s.vy); }
      if (s.y > s.maxY) { s.y = s.maxY; s.vy = -Math.abs(s.vy); }
    } else if (s.vx !== 0) {
      s.x += s.vx * dt;
      if (s.x < s.minX) { s.x = s.minX; s.vx = Math.abs(s.vx); }
      if (s.x > s.maxX) { s.x = s.maxX; s.vx = -Math.abs(s.vx); }
    }
  }

  // Movimiento de Luci (llevando tejas o varillas largas pesa un poco más)
  const baseSpd = session.carrying ? (input.turbo ? 210 : 162) : (input.turbo ? 255 : 196);
  const spd = luci.stunTimer > 0 ? baseSpd * 0.42 : baseSpd;
  const nx = Math.max(96, Math.min(522, luci.x + input.x * spd * dt));
  const ny = Math.max(82, Math.min(324, luci.y + input.y * spd * dt));

  const hitStatic = (tx, ty) =>
    obstacles.some((o) => tx + 15 > o.x && tx - 15 < o.x + o.w && ty + 13 > o.y && ty - 13 < o.y + o.h);

  if (!hitStatic(nx, luci.y)) luci.x = nx;
  if (!hitStatic(luci.x, ny)) luci.y = ny;

  luci.moving = Math.abs(input.x) > 0.08 || Math.abs(input.y) > 0.08;
  if (luci.moving) {
    luci.walkPhase += dt * (input.turbo ? 13 : 10);
    if (Math.abs(input.x) >= Math.abs(input.y)) luci.facing = input.x > 0 ? 'right' : 'left';
    else luci.facing = input.y > 0 ? 'down' : 'up';
  }

  // Colisión con compradores en el pasillo
  if (luci.stunTimer <= 0) {
    for (const s of shoppers) {
      const dist = Math.hypot(luci.x - s.x, luci.y - s.y);
      if (dist < (session.carrying ? 28 : 22)) {
        luci.stunTimer = 0.75;
        const pushX = luci.x >= s.x ? 18 : -18;
        const pushY = luci.y >= s.y ? 12 : -12;
        const tx = Math.max(96, Math.min(522, luci.x + pushX));
        const ty = Math.max(82, Math.min(324, luci.y + pushY));
        if (!hitStatic(tx, ty)) {
          luci.x = tx;
          luci.y = ty;
        }
        session.feedback = '⚠️ ¡Cuidado con los clientes en el pasillo! Esquívalos para no perder tiempo.';
        session.feedbackTimer = 1.6;
        break;
      }
    }
  }

  const tejaPrice = currentPrice('tejas', session.elapsed, session.totalTime);
  const varillaPrice = currentPrice('varillas', session.elapsed, session.totalTime);
  const minAffordable = Math.min(tejaPrice, varillaPrice);

  // Recoger material del estante izquierdo (con E/Espacio/Agarrar o tocando el estante)
  const nearTejasShelf = luci.x < 134 && luci.y >= 82 && luci.y <= 188;
  const nearVarillasShelf = luci.x < 134 && luci.y > 188 && luci.y <= 324;

  if (!session.carrying && (input.grabPressed || input.jumpPressed || input.actionPressed || luci.x <= 104)) {
    if (nearTejasShelf) {
      if (session.budget >= tejaPrice) {
        session.carrying = 'tejas';
        session.feedback = `🟥 Llevas TEJAS LARGAS (${fmtMoney(tejaPrice)} • +12% camión). ¡Llévatelas al camión a la derecha!`;
        session.feedbackTimer = 2.4;
      } else {
        session.feedback = `💸 Presupuesto insuficiente para Tejas (${fmtMoney(tejaPrice)}).`;
        session.feedbackTimer = 1.8;
      }
    } else if (nearVarillasShelf) {
      if (session.budget >= varillaPrice) {
        session.carrying = 'varillas';
        session.feedback = `🔩 Llevas VARILLAS DE HIERRO (${fmtMoney(varillaPrice)} • +16% camión). ¡Llévatelas al camión!`;
        session.feedbackTimer = 2.4;
      } else {
        session.feedback = `💸 Presupuesto insuficiente para Varillas (${fmtMoney(varillaPrice)}).`;
        session.feedbackTimer = 1.8;
      }
    }
  }

  // Depositar carga en el Camión Repartidor (lado derecho x >= 492)
  if (session.carrying && luci.x >= 492 && luci.y >= 112 && luci.y <= 298) {
    const mat = MATERIALS[session.carrying];
    const costNow = currentPrice(mat.id, session.elapsed, session.totalTime);
    if (session.budget >= costNow) {
      session.budget -= costNow;
      session.fillPct = Math.min(100, session.fillPct + mat.fillGain);
      session.loadedItems.push(mat.id);
      session.carrying = null;
      session.feedback = `🚚 ¡${mat.name} cargadas por ${fmtMoney(costNow)}! Camión al ${session.fillPct}% (Meta > 50%)`;
      session.feedbackTimer = 2.4;
    } else {
      session.carrying = null;
      session.feedback = `📈 ¡El precio subió a ${fmtMoney(costNow)} en el trayecto y superó el presupuesto restante!`;
      session.feedbackTimer = 2.4;
    }
  }

  // Verificar condición de finalización: tiempo agotado, camión lleno al 100%, o presupuesto agotado sin nada cargado
  const budgetExhausted = !session.carrying && session.budget < minAffordable;
  if (session.fillPct >= 100 || session.timeLeft <= 0 || budgetExhausted) {
    session.ended = true;
    session.won = session.fillPct > 50;
    session.endReason =
      session.fillPct >= 100
        ? '¡Camión cargado al 100%!'
        : session.timeLeft <= 0
        ? 'Se agotó el tiempo'
        : 'Se agotó el presupuesto del camión';
    if (session.won) {
      session.finishTimer = 1.8;
      session.feedback = `🏆 ¡ÉXITO! ${session.endReason} — Llenaste el ${session.fillPct}% (> 50%).`;
    } else {
      session.feedback = `❌ ${session.endReason} — Solo llenaste ${session.fillPct}% (necesitas > 50%). Pulsa [E / Espacio] para Reintentar.`;
    }
  }

  return { won: false, exited: false };
}

export function renderHardwareSession(ctx, canvas, session, time = performance.now()) {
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

  const tejaPrice = currentPrice('tejas', session.elapsed, session.totalTime);
  const varillaPrice = currentPrice('varillas', session.elapsed, session.totalTime);

  // Piso de concreto de la bodega de Ferretería
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 62, 640, 318);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  for (let gx = 96; gx < 520; gx += 42) {
    ctx.beginPath(); ctx.moveTo(gx, 62); ctx.lineTo(gx, 360); ctx.stroke();
  }
  for (let gy = 62; gy < 360; gy += 42) {
    ctx.beginPath(); ctx.moveTo(96, gy); ctx.lineTo(520, gy); ctx.stroke();
  }
  // Franja amarilla de seguridad frente al muelle del camión
  ctx.fillStyle = '#facc15';
  ctx.fillRect(508, 66, 8, 290);
  ctx.fillStyle = '#0f172a';
  for (let sy = 70; sy < 350; sy += 22) ctx.fillRect(508, sy, 8, 10);

  // === ESTANTES DEL ALMACÉN (IZQUIERDA) ===
  // 1. Estante superior: TEJAS LARGAS
  ctx.fillStyle = '#78350f';
  ctx.fillRect(10, 74, 86, 114);
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(10, 74, 86, 114);
  // Dibujo de tejas acanaladas largas apiladas
  for (let t = 0; t < 4; t++) {
    ctx.fillStyle = t % 2 === 0 ? '#dc2626' : '#b91c1c';
    ctx.fillRect(18, 92 + t * 14, 70, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let rx = 22; rx < 84; rx += 10) ctx.fillRect(rx, 92 + t * 14, 3, 10);
  }
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TEJAS LARGAS', 53, 86);
  ctx.fillStyle = session.budget >= tejaPrice ? '#86efac' : '#fca5a5';
  ctx.fillText(fmtMoney(tejaPrice), 53, 164);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 8.5px monospace';
  ctx.fillText('+12% carga', 53, 178);

  // 2. Estante inferior: VARILLAS DE HIERRO
  ctx.fillStyle = '#334155';
  ctx.fillRect(10, 200, 86, 128);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(10, 200, 86, 128);
  // Dibujo de varillas largas corrugadas de hierro
  for (let v = 0; v < 6; v++) {
    ctx.fillStyle = v % 2 === 0 ? '#64748b' : '#94a3b8';
    ctx.fillRect(16, 224 + v * 10, 74, 5);
    ctx.fillStyle = '#1e293b';
    for (let vx = 20; vx < 86; vx += 8) ctx.fillRect(vx, 224 + v * 10, 2, 5);
  }
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VARILLAS', 53, 214);
  ctx.fillStyle = session.budget >= varillaPrice ? '#86efac' : '#fca5a5';
  ctx.fillText(fmtMoney(varillaPrice), 53, 304);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 8.5px monospace';
  ctx.fillText('+16% carga', 53, 318);

  // === CAMIÓN REPARTIDOR (DERECHA) ===
  const tx = 524;
  const ty = 104;
  // Cabina del camión repartidor (arriba)
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath(); ctx.roundRect(tx + 8, ty - 28, 86, 36, 8); ctx.fill();
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(tx + 18, ty - 22, 66, 14);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(tx + 14, ty - 28, 12, 4);
  ctx.fillRect(tx + 74, ty - 28, 12, 4);
  // Platón / Caja de carga abierta del camión
  ctx.fillStyle = '#475569';
  ctx.fillRect(tx, ty + 8, 102, 198);
  ctx.fillStyle = '#334155';
  ctx.fillRect(tx + 6, ty + 14, 90, 186);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.strokeRect(tx, ty + 8, 102, 198);

  // Línea meta del 50% dentro del platón del camión
  const halfY = ty + 14 + 186 * 0.5;
  ctx.strokeStyle = '#facc15';
  ctx.setLineDash([5, 3]);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(tx + 4, halfY); ctx.lineTo(tx + 98, halfY); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('META > 50%', tx + 51, halfY - 4);

  // Materiales cargados visualmente apilándose de abajo hacia arriba en el platón
  const filledH = (session.fillPct / 100) * 182;
  if (filledH > 0) {
    ctx.fillStyle = session.fillPct > 50 ? 'rgba(34, 197, 94, 0.28)' : 'rgba(250, 204, 21, 0.25)';
    ctx.fillRect(tx + 8, ty + 198 - filledH, 86, filledH);
  }
  session.loadedItems.forEach((matId, idx) => {
    const iy = ty + 186 - idx * 20;
    if (iy < ty + 16) return;
    if (matId === 'tejas') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(tx + 12, iy, 78, 12);
      ctx.fillStyle = '#fca5a5';
      for (let rx = tx + 16; rx < tx + 86; rx += 12) ctx.fillRect(rx, iy, 3, 12);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx + 12, iy + 2, 78, 4);
      ctx.fillRect(tx + 12, iy + 8, 78, 4);
    }
  });

  // Etiqueta del camión
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🚚 CAMIÓN', tx + 51, ty + 222);
  ctx.fillStyle = session.fillPct > 50 ? '#4ade80' : '#ffd166';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`${session.fillPct}%`, tx + 51, ty + 238);

  // === OBSTÁCULOS DE BODEGA ===
  for (const o of session.obstacles) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(o.x + 3, o.y + 4, o.w, o.h);
    if (o.kind === 'cement') {
      ctx.fillStyle = '#92400e'; ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#d6d3d1'; ctx.fillRect(o.x + 4, o.y + 4, o.w - 8, 11);
      ctx.fillStyle = '#e7e5e4'; ctx.fillRect(o.x + 4, o.y + 18, o.w - 8, 11);
    } else if (o.kind === 'paint') {
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(o.x + 12, o.y + 14, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.arc(o.x + 28, o.y + 16, 10, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#1e40af'; ctx.fillRect(o.x + 4, o.y + 4, o.w - 10, o.h - 8);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(o.x + o.w - 8, o.y + 10, 8, 6);
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(o.label, o.x + o.w / 2, o.y - 3);
  }

  // === COMPRADORES / PERSONAS EN PASILLOS ===
  for (const s of session.shoppers) {
    drawNpcCharacter(ctx, { id: 'shopper', shirt: s.shirt, hair: s.hair, roaming: true }, s.x, s.y, time * 0.01);
  }

  // === LUCI + CARGA LARGA VISIBLE (TEJAS LARGAS O VARILLAS DE HIERRO) ===
  const blink = session.luci.stunTimer > 0 && Math.floor(time / 80) % 2 === 0;
  if (!blink) {
    drawLuciCharacter(ctx, session.luci.x, session.luci.y, {
      walkPhase: session.luci.walkPhase,
      facing: session.luci.facing,
      moving: session.luci.moving,
      carrying: Boolean(session.carrying),
      scale: 1.05
    });
  }
  if (session.carrying === 'tejas') {
    // Teja larga acanalada roja cargada sobre los hombros/brazos
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(session.luci.x - 28, session.luci.y - 22, 56, 11);
    ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.5;
    ctx.strokeRect(session.luci.x - 28, session.luci.y - 22, 56, 11);
    ctx.fillStyle = '#fca5a5';
    for (let rx = session.luci.x - 24; rx < session.luci.x + 24; rx += 8) {
      ctx.fillRect(rx, session.luci.y - 21, 2.5, 9);
    }
  } else if (session.carrying === 'varillas') {
    // Haz de varillas largas de hierro
    ctx.fillStyle = '#475569';
    ctx.fillRect(session.luci.x - 32, session.luci.y - 20, 64, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(session.luci.x - 30, session.luci.y - 15, 62, 4);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(session.luci.x - 32, session.luci.y - 10, 64, 3);
  }

  // === HUD SUPERIOR (TIEMPO, PRESUPUESTO, CARGA E INFLACIÓN) ===
  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  ctx.fillRect(0, 0, 640, 62);

  // Barra de llenado del camión + marca 50%
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(14, 10, 210, 16);
  ctx.fillStyle = session.fillPct > 50 ? '#22c55e' : '#f59e0b';
  ctx.fillRect(16, 12, 206 * (session.fillPct / 100), 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(16 + 103, 9, 2, 18); // marca 50%
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`🚚 CARGA: ${session.fillPct}% (Meta > 50%)`, 119, 21);

  // Presupuesto restante & Cronómetro
  ctx.textAlign = 'left';
  ctx.fillStyle = session.budget < 300000 ? '#f87171' : '#86efac';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`💰 Presupuesto: ${fmtMoney(session.budget)}`, 238, 22);

  ctx.fillStyle = session.timeLeft < 12 ? '#f87171' : '#ffd166';
  ctx.textAlign = 'right';
  ctx.fillText(`⏱️ ${Math.ceil(session.timeLeft)}s`, 626, 22);

  // Tasa de inflación + feedback en línea 2 del HUD (sin superponer controles inferiores)
  const inflPct = Math.round((session.elapsed / session.totalTime) * 145);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fb923c';
  ctx.font = 'bold 9.5px monospace';
  ctx.fillText(`📈 Inflación +${inflPct}%`, 14, 48);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 9.5px monospace';
  ctx.fillText(session.feedback.slice(0, 74), 126, 48);

  // Pantalla de resultado final (Victoria o Derrota con reintento)
  if (session.ended) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(90, 118, 460, 152);
    ctx.strokeStyle = session.won ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(90, 118, 460, 152);

    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#f87171';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(session.won ? '🏆 ¡CAMIÓN LISTO PARA REPARTO!' : '❌ CARGA INSUFICIENTE (≤ 50%)', 320, 156);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`${session.endReason} • Carga final: ${session.fillPct}%`, 320, 186);
    ctx.fillStyle = '#ffd166';
    ctx.font = '11px monospace';
    ctx.fillText(
      session.won
        ? '¡Excelente logística en la Ferretería! Volviendo a Roldanillo...'
        : 'Pulsa [E / Espacio / Agarrar] para REINTENTAR o [Salir]',
      320,
      222
    );
  }

  ctx.restore();
}
