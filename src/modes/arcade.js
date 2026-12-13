/**
 * ROLDA RPG2D — Minijuego Genérico Renovado: ARCADE DE OBRA (Scroll Horizontal 1600px)
 * Usado para Universidad (Edificio Republicano - reparación profunda), Parques y edificios nuevos.
 * Incluye fondo arquitectónico con paralaje, 3 peligros bien definidos (cable eléctrico con arco,
 * ladrillos que caen con aviso de polvo y fuga de vapor) y 3 cajas de suministros.
 */

import { drawLuciCharacter } from '../engine/characters.js';

const LEVEL_WIDTH = 1600;
const VIEW_W = 640;
const VIEW_H = 380;

export function createArcadeSession(building) {
  const isDeep = Boolean(building?.deepRepair || building?.id === 'universidad_republicano');
  return {
    building,
    isDeep,
    levelWidth: LEVEL_WIDTH,
    camX: 0,
    delivered: 0,
    goal: 3,
    hitsTaken: 0,
    maxHits: 3,
    invulnTimer: 0,
    hitFlashTimer: 0,
    exitCountdown: 0,
    hitSparks: [],
    luci: {
      x: 84,
      y: 340,
      vx: 0,
      vy: 0,
      onGround: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      onLadder: false,
      crouching: false,
      dirX: 1,
      walkPhase: 0
    },
    carrying: null,
    exitDoor: { x: 18, y: 292, w: 34, h: 48 },
    platforms: [
      { x: 0, y: 340, w: LEVEL_WIDTH, h: 40 },
      // Tramo 1 (Izquierda)
      { x: 130, y: 252, w: 220, h: 16 },
      { x: 390, y: 174, w: 210, h: 16 },
      // Tramo 2 (Centro)
      { x: 650, y: 252, w: 260, h: 16 },
      { x: 940, y: 174, w: 220, h: 16 },
      // Tramo 3 (Derecha — Zona de Entrega)
      { x: 1200, y: 252, w: 240, h: 16 },
      { x: 1310, y: 156, w: 250, h: 16 }
    ],
    ladders: [
      { x: 315, y: 252, w: 28, h: 88 },
      { x: 550, y: 174, w: 28, h: 166 },
      { x: 860, y: 252, w: 28, h: 88 },
      { x: 1120, y: 174, w: 28, h: 166 },
      { x: 1340, y: 156, w: 28, h: 184 }
    ],
    crates: [
      { id: 1, spawnX: 215, spawnY: 238, x: 215, y: 238, vy: 0, delivered: false, label: 'Viga' },
      { id: 2, spawnX: 770, spawnY: 238, x: 770, y: 238, vy: 0, delivered: false, label: 'Cemento' },
      { id: 3, spawnX: 1060, spawnY: 160, x: 1060, y: 160, vy: 0, delivered: false, label: 'Tejas' }
    ],
    // Peligros bien definidos
    electricArcs: [
      { x: 470, y: 150, minX: 410, maxX: 560, vx: 72, disabledTimer: 0 },
      { x: 1020, y: 150, minX: 960, maxX: 1100, vx: -84, disabledTimer: 0 }
    ],
    fallingBricks: [
      { x: 640, y: 40, state: 'wait', timer: 1.5, vy: 0 },
      { x: 1235, y: 40, state: 'wait', timer: 2.8, vy: 0 }
    ],
    steamPipes: [
      { x: 520, y: 312, timer: 0, active: false },
      { x: 1165, y: 312, timer: 1.5, active: false }
    ],
    goalZone: { x: 1470, y: 112, w: 66, h: 44 },
    time: 0
  };
}

function applyArcadeHit(session, hitX, hitY) {
  if (session.invulnTimer > 0 || session.exitCountdown > 0) return;
  const { luci } = session;
  session.hitsTaken += 1;
  session.invulnTimer = 1.55;
  session.hitFlashTimer = 0.28;

  // Empujón mínimo sin desplazar a Luci lejos ni reiniciarla al piso
  const pushDir = luci.x >= hitX ? 1 : -1;
  luci.vx = pushDir * 58;
  if (luci.onGround) luci.vy = -110;

  // Chispas de impacto y etiqueta flotante de golpe
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    session.hitSparks.push({
      x: luci.x,
      y: hitY,
      vx: Math.cos(a) * (65 + Math.random() * 55),
      vy: Math.sin(a) * (65 + Math.random() * 55),
      life: 0.45,
      kind: 'spark',
      color: i % 2 === 0 ? '#ef4444' : '#facc15'
    });
  }
  session.hitSparks.push({
    x: luci.x,
    y: hitY - 14,
    vx: 0,
    vy: -42,
    life: 0.85,
    kind: 'text',
    text: `💥 -1 ❤️ (${Math.max(0, session.maxHits - session.hitsTaken)}/${session.maxHits})`
  });

  // 3 daños -> sale del minijuego automáticamente tras breve aviso visual
  if (session.hitsTaken >= session.maxHits) {
    session.exitCountdown = 0.95;
  }
}

export function updateArcadeSession(session, input, dt) {
  const { luci, platforms, ladders, crates, electricArcs, fallingBricks, steamPipes, goalZone, exitDoor } = session;
  session.time += dt;
  if (session.invulnTimer > 0) session.invulnTimer = Math.max(0, session.invulnTimer - dt);
  if (session.hitFlashTimer > 0) session.hitFlashTimer = Math.max(0, session.hitFlashTimer - dt);

  // Actualizar partículas de impacto
  for (let i = session.hitSparks.length - 1; i >= 0; i--) {
    const sp = session.hitSparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.life -= dt;
    if (sp.life <= 0) session.hitSparks.splice(i, 1);
  }

  // Si sufrió 3 daños, cuenta regresiva breve y sale del minijuego
  if (session.exitCountdown > 0) {
    session.exitCountdown -= dt;
    if (session.exitCountdown <= 0) {
      return { won: false, exited: true, defeated: true };
    }
    return { won: false, exited: false };
  }

  // Puerta de salida mirando hacia arriba
  const atDoor =
    luci.onGround &&
    luci.x >= exitDoor.x - 6 &&
    luci.x <= exitDoor.x + exitDoor.w + 6 &&
    Math.abs(luci.y - (exitDoor.y + exitDoor.h)) < 12;

  if (atDoor && input.y < -0.5) {
    return { won: false, exited: true };
  }

  // Coyote time y jump buffer
  if (luci.onGround) luci.coyoteTimer = 0.11;
  else luci.coyoteTimer = Math.max(0, (luci.coyoteTimer || 0) - dt);

  if (input.jumpPressed) luci.jumpBufferTimer = 0.11;
  else luci.jumpBufferTimer = Math.max(0, (luci.jumpBufferTimer || 0) - dt);

  // Detectar escalera
  const ladder = ladders.find(
    (l) => luci.x >= l.x - 10 && luci.x <= l.x + l.w + 10 && luci.y >= l.y - 8 && luci.y <= l.y + l.h + 8
  );
  if (ladder && Math.abs(input.y) > 0.35 && !input.jumpPressed && !atDoor) {
    luci.onLadder = true;
    luci.crouching = false;
  } else if (!ladder) {
    luci.onLadder = false;
  }

  luci.crouching = !luci.onLadder && luci.onGround && (input.y > 0.45 || input.crouch);

  // Movimiento horizontal fluido
  const targetMaxSpeed = luci.crouching ? 80 : input.turbo ? 325 : 220;
  if (Math.abs(input.x) > 0.08) {
    const targetVx = input.x * targetMaxSpeed;
    const accel = luci.onGround ? 18 : 11;
    luci.vx += (targetVx - luci.vx) * Math.min(1, accel * dt);
    luci.dirX = input.x > 0 ? 1 : -1;
    luci.walkPhase += dt * (input.turbo ? 16 : 12);
  } else {
    const decel = luci.onGround ? 28 : 16;
    luci.vx += (0 - luci.vx) * Math.min(1, decel * dt);
    if (Math.abs(luci.vx) < 8) luci.vx = 0;
  }

  // Acción (F/Q o botón Acción): Neutralizar cable eléctrico cercano con guante aislante
  if (input.actionPressed) {
    input.actionPressed = false;
    for (const arc of electricArcs) {
      if (Math.hypot(luci.x - arc.x, luci.y - 18 - arc.y) < 92) {
        arc.disabledTimer = 4.2;
      }
    }
  }

  if (luci.onLadder) {
    luci.vy = input.y * 185;
    if (Math.abs(input.y) > 0.1) luci.walkPhase += dt * 11;
    if (luci.jumpBufferTimer > 0) {
      luci.onLadder = false;
      luci.vy = input.turbo ? -550 : -510;
      luci.jumpBufferTimer = 0;
    }
  } else {
    if (luci.jumpBufferTimer > 0 && luci.coyoteTimer > 0 && !luci.crouching) {
      const speedBonus = input.turbo && Math.abs(luci.vx) > 240 ? -18 : 0;
      luci.vy = (input.turbo ? -550 : -510) + speedBonus;
      luci.onGround = false;
      luci.coyoteTimer = 0;
      luci.jumpBufferTimer = 0;
    }
    if (!input.jumpHeld && luci.vy < -220) luci.vy += 880 * dt;
    const gravity = luci.vy < 0 ? 1380 : 1880;
    luci.vy = Math.min(720, luci.vy + gravity * dt);
  }
  input.jumpPressed = false;

  luci.x = Math.max(20, Math.min(LEVEL_WIDTH - 24, luci.x + luci.vx * dt));
  const prevY = luci.y;
  luci.y += luci.vy * dt;
  luci.onGround = false;

  if (!luci.onLadder && luci.vy >= 0) {
    for (const p of platforms) {
      if (luci.x >= p.x && luci.x <= p.x + p.w && prevY <= p.y + 8 && luci.y >= p.y) {
        luci.y = p.y;
        luci.vy = 0;
        luci.onGround = true;
      }
    }
  } else if (luci.onLadder && luci.y > 340) {
    luci.y = 340;
    luci.onLadder = false;
  }

  // Cámara horizontal suave siguiendo a Luci a través de los 1600px
  const targetCam = Math.max(0, Math.min(LEVEL_WIDTH - VIEW_W, luci.x - VIEW_W * 0.45));
  session.camX += (targetCam - session.camX) * Math.min(1, 8 * dt);

  const luciHitY = luci.crouching ? luci.y - 8 : luci.y - 22;

  // Peligro 1: Cables eléctricos vivos con arco voltaico
  for (const arc of electricArcs) {
    if (arc.disabledTimer > 0) {
      arc.disabledTimer = Math.max(0, arc.disabledTimer - dt);
    } else {
      arc.x += arc.vx * dt;
      if (arc.x < arc.minX) { arc.x = arc.minX; arc.vx = Math.abs(arc.vx); }
      if (arc.x > arc.maxX) { arc.x = arc.maxX; arc.vx = -Math.abs(arc.vx); }
      if (Math.hypot(luci.x - arc.x, luciHitY - arc.y) < (luci.crouching ? 12 : 18)) {
        applyArcadeHit(session, arc.x, luciHitY);
      }
    }
  }

  // Peligro 2: Ladrillos que caen desde el techo con aviso previo de polvo
  for (const fb of fallingBricks) {
    if (fb.state === 'wait') {
      fb.timer -= dt;
      if (fb.timer <= 0) { fb.state = 'warn'; fb.timer = 1.0; fb.y = 42; }
    } else if (fb.state === 'warn') {
      fb.timer -= dt;
      if (fb.timer <= 0) { fb.state = 'fall'; fb.vy = 260; }
    } else {
      fb.y += fb.vy * dt;
      fb.vy += 420 * dt;
      if (Math.hypot(luci.x - fb.x, luciHitY - fb.y) < 18) {
        applyArcadeHit(session, fb.x, luciHitY);
        fb.state = 'wait';
        fb.timer = 2.2;
      } else if (fb.y >= 340) {
        fb.state = 'wait';
        fb.timer = 2.4 + Math.random() * 1.4;
      }
    }
  }

  // Peligro 3: Fugas intermitentes de vapor en tuberías
  for (const sp of steamPipes) {
    sp.timer = (sp.timer + dt) % 3.4;
    sp.active = sp.timer >= 2.0;
    if (sp.active && Math.abs(luci.x - sp.x) < 16 && luci.y > 282 && !luci.crouching) {
      applyArcadeHit(session, sp.x, luciHitY);
    }
  }

  // Agarrar o entregar cajas
  if (input.grabPressed) {
    input.grabPressed = false;
    if (session.carrying) {
      const dropped = session.carrying;
      const dropX = Math.max(24, Math.min(LEVEL_WIDTH - 24, luci.x + luci.dirX * 18));
      const dropY = luci.y - 14;
      dropped.x = dropX;
      dropped.y = dropY;
      dropped.vy = Math.max(0, luci.vy * 0.25);
      const inGoalX = dropX >= goalZone.x - 18 && dropX <= goalZone.x + goalZone.w + 18;
      const inGoalY = Math.abs(luci.y - (goalZone.y + goalZone.h)) < 36;
      if (inGoalX && inGoalY) {
        dropped.delivered = true;
        session.delivered += 1;
      }
      session.carrying = null;
    } else {
      const near = crates.find((c) => !c.delivered && Math.hypot(c.x - luci.x, c.y - (luci.y - 12)) < 54);
      if (near) {
        near.vy = 0;
        session.carrying = near;
      }
    }
  }

  if (session.carrying) {
    session.carrying.x = luci.x + luci.dirX * 18;
    session.carrying.y = luci.y - (luci.crouching ? 14 : 25);
    session.carrying.vy = 0;
  }

  // Gravedad física para TODAS las cajas sueltas (nunca quedan flotando en el aire al soltarlas saltando)
  for (const c of crates) {
    if (c.delivered || c === session.carrying) continue;
    const prevCy = c.y;
    c.vy = Math.min(720, (c.vy || 0) + 1350 * dt);
    c.y += c.vy * dt;

    for (const p of platforms) {
      if (c.x >= p.x - 4 && c.x <= p.x + p.w + 4 && prevCy + 11 <= p.y + 10 && c.y + 11 >= p.y) {
        c.y = p.y - 11;
        c.vy = 0;
        break;
      }
    }
    if (c.y > 329) {
      c.y = 329;
      c.vy = 0;
    }

    // Si la caja cae y aterriza dentro de la zona verde de entrega, también cuenta como entregada
    if (
      c.vy === 0 &&
      c.x >= goalZone.x - 12 &&
      c.x <= goalZone.x + goalZone.w + 12 &&
      Math.abs((c.y + 11) - (goalZone.y + goalZone.h)) < 20
    ) {
      c.delivered = true;
      session.delivered += 1;
    }
  }

  return { won: session.delivered >= session.goal, exited: false };
}

export function renderArcadeSession(ctx, canvas, session) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#1b1d29';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / VIEW_W, h / VIEW_H);
  const offsetX = (w - VIEW_W * scale) / 2;
  const offsetY = (h - VIEW_H * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Recortar al viewport arcade
  ctx.beginPath();
  ctx.rect(0, 0, VIEW_W, VIEW_H);
  ctx.clip();

  const cam = session.camX || 0;

  // --- FONDO INTERIOR ARQUITECTÓNICO CON PARALAJE ---
  // Pared de ladrillo/estuco interior cálido
  ctx.fillStyle = '#2d2624';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Hileras suaves de ladrillo en paralaje (0.5x)
  ctx.fillStyle = 'rgba(138, 75, 45, 0.22)';
  const brickOff = -(cam * 0.5) % 48;
  for (let by = 40; by < 340; by += 24) {
    const rowShift = (by / 24) % 2 === 0 ? 0 : 24;
    for (let bx = brickOff - 48; bx < VIEW_W + 48; bx += 48) {
      ctx.fillRect(bx + rowShift, by, 42, 18);
    }
  }

  // Ventanales arqueados mostrando el cielo y montañas verdes de Roldanillo (paralaje 0.35x)
  for (let wi = 0; wi < 6; wi++) {
    const wx = wi * 260 + 80 - cam * 0.35;
    if (wx < -120 || wx > VIEW_W + 120) continue;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(wx, 75, 86, 110);
    // Montaña verde al fondo
    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.moveTo(wx, 185);
    ctx.lineTo(wx + 32, 130);
    ctx.lineTo(wx + 66, 152);
    ctx.lineTo(wx + 86, 126);
    ctx.lineTo(wx + 86, 185);
    ctx.closePath();
    ctx.fill();
    // Marco colonial de madera
    ctx.strokeStyle = '#5c3d2e';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, 75, 86, 110);
    ctx.beginPath();
    ctx.moveTo(wx + 43, 75); ctx.lineTo(wx + 43, 185);
    ctx.moveTo(wx, 130); ctx.lineTo(wx + 86, 130);
    ctx.stroke();
  }

  // Vigas de techo y lámparas cálidas de obra (scroll 1:1)
  ctx.save();
  ctx.translate(-cam, 0);

  ctx.fillStyle = '#3f2e24';
  ctx.fillRect(0, 32, LEVEL_WIDTH, 14);
  for (let lx = 180; lx < LEVEL_WIDTH; lx += 280) {
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, 46); ctx.lineTo(lx, 68); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(lx, 72, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 209, 102, 0.1)';
    ctx.beginPath(); ctx.arc(lx, 74, 48, 0, Math.PI * 2); ctx.fill();
  }

  // Puerta de salida (izquierda)
  const ed = session.exitDoor;
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(ed.x, ed.y, ed.w, ed.h);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.strokeRect(ed.x, ed.y, ed.w, ed.h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SALIR ▲', ed.x - 2, ed.y - 5);

  // Plataformas / Andamios de obra con barandas
  for (const p of session.platforms) {
    ctx.fillStyle = p.y >= 340 ? '#5c5552' : '#b07d4f';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = p.y >= 340 ? '#3f3a38' : '#7f4f24';
    ctx.fillRect(p.x, p.y + 5, p.w, p.h - 5);
    if (p.y < 340) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(p.x + 6, p.y + p.h, 5, 340 - (p.y + p.h));
      ctx.fillRect(p.x + p.w - 11, p.y + p.h, 5, 340 - (p.y + p.h));
    }
  }

  // Escaleras de obra
  for (const l of session.ladders) {
    ctx.fillStyle = '#e09f3e';
    ctx.fillRect(l.x, l.y, 4, l.h);
    ctx.fillRect(l.x + l.w - 4, l.y, 4, l.h);
    for (let ry = l.y + 10; ry < l.y + l.h; ry += 16) {
      ctx.fillRect(l.x, ry, l.w, 3);
    }
  }

  // Zona de entrega de materiales (derecha)
  const gz = session.goalZone;
  ctx.fillStyle = session.carrying ? 'rgba(16, 185, 129, 0.5)' : 'rgba(16, 185, 129, 0.25)';
  ctx.fillRect(gz.x, gz.y, gz.w, gz.h);
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(gz.x, gz.y, gz.w, gz.h);
  ctx.fillStyle = '#d1fae5';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ENTREGAR', gz.x + gz.w / 2, gz.y - 6);

  // Cajas de materiales (Viga, Cemento, Tejas)
  for (const c of session.crates) {
    if (c.delivered) continue;
    const nearCrate = !session.carrying && Math.hypot(c.x - session.luci.x, c.y - (session.luci.y - 12)) < 52;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(c.x - 11, c.y - 11, 22, 22);
    ctx.strokeStyle = nearCrate ? '#fef08a' : '#78350f';
    ctx.lineWidth = nearCrate ? 2.5 : 1.5;
    ctx.strokeRect(c.x - 11, c.y - 11, 22, 22);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 7.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(c.label.slice(0, 4), c.x, c.y + 3);
  }

  // Peligro 1: Cables eléctricos vivos con arco voltaico animado
  for (const arc of session.electricArcs) {
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(arc.x, 46);
    ctx.quadraticCurveTo(arc.x - 12, (46 + arc.y) / 2, arc.x, arc.y);
    ctx.stroke();

    if (arc.disabledTimer > 0) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.beginPath(); ctx.arc(arc.x, arc.y, 7, 0, Math.PI * 2); ctx.fill();
    } else {
      // Destello azul-amarillo de arco eléctrico
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath(); ctx.arc(arc.x, arc.y, 16 + Math.sin(session.time * 28) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arc.x - 10, arc.y - 6);
      ctx.lineTo(arc.x - 2, arc.y + 2);
      ctx.lineTo(arc.x + 4, arc.y - 5);
      ctx.lineTo(arc.x + 11, arc.y + 6);
      ctx.stroke();
    }
  }

  // Peligro 2: Ladrillos que caen con aviso de polvo
  for (const fb of session.fallingBricks) {
    if (fb.state === 'warn') {
      ctx.fillStyle = 'rgba(255, 209, 102, 0.75)';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️', fb.x, 62);
      ctx.fillStyle = 'rgba(214, 204, 194, 0.7)';
      for (let d = 0; d < 4; d++) {
        ctx.fillRect(fb.x - 8 + d * 5, 68 + ((session.time * 90 + d * 17) % 36), 3, 3);
      }
    } else if (fb.state === 'fall') {
      ctx.fillStyle = '#b54926';
      ctx.fillRect(fb.x - 9, fb.y - 6, 18, 12);
      ctx.strokeStyle = '#5c2410';
      ctx.strokeRect(fb.x - 9, fb.y - 6, 18, 12);
    }
  }

  // Peligro 3: Tubería rota con fuga de vapor
  for (const sp of session.steamPipes) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(sp.x - 8, 326, 16, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(sp.x - 10, 324, 20, 4);
    if (sp.active) {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.arc(sp.x + Math.sin(session.time * 18 + k) * 4, 316 - k * 11, 7 + k * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Luci (con transparencia parpadeante y halo de golpe al recibir daño)
  const arcadeFacing = session.luci.onLadder ? 'up' : session.luci.dirX < 0 ? 'left' : 'right';
  const arcadeMoving = Math.abs(session.luci.vx) > 15 || (session.luci.onLadder && Math.abs(session.luci.vy) > 10);
  ctx.save();
  if (session.invulnTimer > 0) {
    ctx.globalAlpha = Math.floor(session.time * 18) % 2 === 0 ? 0.28 : 0.95;
  }
  drawLuciCharacter(ctx, session.luci.x, session.luci.y - 16, {
    walkPhase: session.luci.walkPhase,
    facing: arcadeFacing,
    moving: arcadeMoving,
    crouching: session.luci.crouching,
    carrying: Boolean(session.carrying),
    onLadder: session.luci.onLadder,
    inAir: !session.luci.onGround && !session.luci.onLadder,
    vy: session.luci.vy,
    turbo: Math.abs(session.luci.vx) > 240,
    scale: 1.08
  });
  ctx.restore();

  // Anillo visual de impacto y chispas al recibir daño
  if (session.hitFlashTimer > 0) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(session.luci.x, session.luci.y - 18, 22 + (0.28 - session.hitFlashTimer) * 45, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const sp of session.hitSparks || []) {
    if (sp.kind === 'text') {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sp.text, sp.x, sp.y);
    } else {
      ctx.fillStyle = sp.color;
      ctx.fillRect(sp.x - 2.5, sp.y - 2.5, 5, 5);
    }
  }

  ctx.restore();

  // Destello rojo sutil de golpe en los bordes de pantalla
  if (session.hitFlashTimer > 0) {
    ctx.fillStyle = `rgba(220, 38, 38, ${session.hitFlashTimer * 0.65})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  // HUD Superior fijo (con 3 vidas/daños restantes)
  const livesLeft = Math.max(0, session.maxHits - session.hitsTaken);
  const hearts = '❤️'.repeat(livesLeft) + '🖤'.repeat(Math.min(session.maxHits, session.hitsTaken));
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(0, 0, VIEW_W, 30);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 10.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `🔨 ${session.building.name.slice(0, 20)} | Cajas: ${session.delivered}/${session.goal} | ${hearts} (${livesLeft}/3) | E: Agarrar | F: Chispa`,
    10,
    19
  );

  if (session.exitCountdown > 0) {
    ctx.fillStyle = 'rgba(69, 10, 10, 0.92)';
    ctx.fillRect(130, 145, 380, 74);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(130, 145, 380, 74);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('💥 3 DAÑOS SUFRIDOS — SALIENDO', VIEW_W / 2, 186);
  }

  // Mini indicador de progreso horizontal
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(VIEW_W - 108, 34, 96, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(VIEW_W - 108 + (session.luci.x / LEVEL_WIDTH) * 90, 34, 6, 6);
  ctx.fillStyle = '#34d399';
  ctx.fillRect(VIEW_W - 108 + (gz.x / LEVEL_WIDTH) * 90, 34, 6, 6);

  ctx.restore();
}
