import { drawLuciCharacter } from '../engine/characters.js';

export function createArcadeSession(building) {
  return {
    building,
    delivered: 0,
    goal: 2,
    luci: {
      x: 88,
      y: 340,
      vx: 0,
      vy: 0,
      onGround: true,
      onLadder: false,
      crouching: false,
      dirX: 1,
      walkPhase: 0
    },
    carrying: null,
    exitDoor: { x: 16, y: 292, w: 34, h: 48 },
    platforms: [
      { x: 0, y: 340, w: 640, h: 30 },
      { x: 40, y: 245, w: 250, h: 16 },
      { x: 340, y: 245, w: 260, h: 16 },
      { x: 120, y: 150, w: 420, h: 16 }
    ],
    ladders: [
      { x: 245, y: 245, w: 28, h: 95 },
      { x: 380, y: 150, w: 28, h: 95 }
    ],
    crates: [
      { id: 1, x: 140, y: 326, delivered: false },
      { id: 2, x: 520, y: 231, delivered: false }
    ],
    hazard: { x: 280, y: 122, minX: 160, maxX: 350, vx: 1.5, disabledTimer: 0 },
    goalZone: { x: 470, y: 108, w: 54, h: 42 }
  };
}

export function updateArcadeSession(session, input, dt) {
  const { luci, platforms, ladders, crates, hazard, goalZone, exitDoor } = session;

  // Puerta de salida mirando hacia arriba
  const atDoor =
    luci.onGround &&
    luci.x >= exitDoor.x - 6 &&
    luci.x <= exitDoor.x + exitDoor.w + 6 &&
    Math.abs(luci.y - (exitDoor.y + exitDoor.h)) < 12;

  if (atDoor && input.y < -0.5) {
    return { won: false, exited: true };
  }

  // Detectar escalera (solo se engancha si no está iniciando un salto)
  const ladder = ladders.find(
    (l) => luci.x >= l.x - 10 && luci.x <= l.x + l.w + 10 && luci.y >= l.y - 8 && luci.y <= l.y + l.h + 8
  );

  if (ladder && Math.abs(input.y) > 0.35 && !input.jumpPressed && !atDoor) {
    luci.onLadder = true;
    luci.crouching = false;
  } else if (!ladder) {
    luci.onLadder = false;
  }

  // Agacharse
  luci.crouching = !luci.onLadder && luci.onGround && input.y > 0.45;

  // Velocidad con Turbo (estilo Mario)
  const targetMaxSpeed = luci.crouching ? 75 : input.turbo ? 330 : 215;
  const targetVx = input.x * targetMaxSpeed;
  const accel = luci.onGround ? 14 : 9;
  luci.vx += (targetVx - luci.vx) * Math.min(1, accel * dt);

  if (Math.abs(input.x) > 0.1) {
    luci.dirX = input.x > 0 ? 1 : -1;
    luci.walkPhase += dt * (input.turbo ? 18 : 13);
  }

  // Acción 2 (SNES X/Y): Neutralizar chispa o pequeño impulso
  if (input.actionPressed) {
    input.actionPressed = false;
    if (Math.hypot(luci.x - hazard.x, luci.y - 18 - hazard.y) < 70) {
      hazard.disabledTimer = 3.2;
    } else if (!luci.onLadder) {
      luci.vx = luci.dirX * 340;
    }
  }

  if (luci.onLadder) {
    luci.vy = input.y * 175;
    if (input.jumpPressed) {
      luci.onLadder = false;
      luci.vy = input.turbo ? -555 : -505;
    }
  } else {
    if (input.jumpPressed && luci.onGround && !luci.crouching) {
      // Salto normal moderado; con Turbo da un impulso controlado sin pasarse
      const speedBonus = input.turbo && Math.abs(luci.vx) > 250 ? -20 : 0;
      luci.vy = (input.turbo ? -555 : -505) + speedBonus;
      luci.onGround = false;
    }
    // Salto corto si suelta el botón antes de tiempo, pero siempre alcanzable
    if (!input.jumpHeld && luci.vy < -220) {
      luci.vy += 900 * dt;
    }
    const gravity = luci.vy < 0 ? 1400 : 1950;
    luci.vy = Math.min(720, luci.vy + gravity * dt);
  }
  input.jumpPressed = false;

  luci.x = Math.max(20, Math.min(620, luci.x + luci.vx * dt));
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

  // Obstáculo (chispa)
  if (hazard.disabledTimer > 0) {
    hazard.disabledTimer = Math.max(0, hazard.disabledTimer - dt);
  } else {
    hazard.x += hazard.vx;
    if (hazard.x < hazard.minX || hazard.x > hazard.maxX) hazard.vx *= -1;
    const luciHitY = luci.crouching ? luci.y - 6 : luci.y - 24;
    if (Math.hypot(luci.x - hazard.x, luciHitY - hazard.y) < (luci.crouching ? 12 : 18)) {
      luci.x = 88;
      luci.y = 340;
      luci.vx = 0;
      luci.vy = 0;
      luci.onLadder = false;
    }
  }

  // Agarrar o soltar caja
  if (input.grabPressed) {
    input.grabPressed = false;
    if (session.carrying) {
      session.carrying.x = luci.x + luci.dirX * 16;
      session.carrying.y = luci.y - 14;
      if (
        session.carrying.x >= goalZone.x - 14 &&
        session.carrying.x <= goalZone.x + goalZone.w + 14 &&
        Math.abs(luci.y - (goalZone.y + goalZone.h)) < 26
      ) {
        session.carrying.delivered = true;
        session.delivered += 1;
      }
      session.carrying = null;
    } else {
      const near = crates.find((c) => !c.delivered && Math.hypot(c.x - luci.x, c.y - (luci.y - 12)) < 44);
      if (near) session.carrying = near;
    }
  }

  if (session.carrying) {
    session.carrying.x = luci.x + luci.dirX * 19;
    session.carrying.y = luci.y - (luci.crouching ? 16 : 27);
  }

  return { won: session.delivered >= session.goal, exited: false };
}

export function renderArcadeSession(ctx, canvas, session) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#1d2d44';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const offsetX = (w - 640 * scale) / 2;
  const offsetY = (h - 380 * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Puerta de salida
  const ed = session.exitDoor;
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(ed.x, ed.y, ed.w, ed.h);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.strokeRect(ed.x, ed.y, ed.w, ed.h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('SALIR ▲', ed.x - 2, ed.y - 5);

  for (const p of session.platforms) {
    ctx.fillStyle = '#748cab';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#3e5c76';
    ctx.fillRect(p.x, p.y + 4, p.w, p.h - 4);
  }

  for (const l of session.ladders) {
    ctx.fillStyle = '#e09f3e';
    ctx.fillRect(l.x, l.y, 4, l.h);
    ctx.fillRect(l.x + l.w - 4, l.y, 4, l.h);
    for (let ry = l.y + 10; ry < l.y + l.h; ry += 16) {
      ctx.fillRect(l.x, ry, l.w, 3);
    }
  }

  const gz = session.goalZone;
  ctx.fillStyle = 'rgba(82, 183, 136, 0.35)';
  ctx.fillRect(gz.x, gz.y, gz.w, gz.h);
  ctx.strokeStyle = '#52b788';
  ctx.lineWidth = 2;
  ctx.strokeRect(gz.x, gz.y, gz.w, gz.h);

  for (const c of session.crates) {
    if (c.delivered) continue;
    ctx.fillStyle = '#f4a261';
    ctx.fillRect(c.x - 10, c.y - 10, 20, 20);
    ctx.strokeStyle = '#9e2a2b';
    ctx.strokeRect(c.x - 10, c.y - 10, 20, 20);
  }

  ctx.fillStyle = session.hazard.disabledTimer > 0 ? 'rgba(150,150,150,0.4)' : '#ffbe0b';
  ctx.fillRect(session.hazard.x - 9, session.hazard.y - 9, 18, 18);
  if (session.hazard.disabledTimer <= 0) {
    ctx.fillStyle = '#ff006e';
    ctx.fillRect(session.hazard.x - 4, session.hazard.y - 4, 8, 8);
  }

  const arcadeFacing = session.luci.onLadder ? 'up' : session.luci.dirX < 0 ? 'left' : 'right';
  const arcadeMoving = Math.abs(session.luci.vx) > 15 || (session.luci.onLadder && Math.abs(session.luci.vy) > 10);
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

  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(10, 10, 520, 24);
  ctx.fillStyle = '#f8f9fa';
  ctx.font = '11px monospace';
  ctx.fillText(
    `Cajas: ${session.delivered}/${session.goal} | Espacio: Saltar | Shift: Turbo | Ctrl: Agarrar | F/X: Acción | ▲ Puerta: Salir`,
    16,
    26
  );

  ctx.restore();
}
