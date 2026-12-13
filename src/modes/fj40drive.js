/**
 * ROLDA RPG2D — Minijuego del Parque del Obelisco:
 * "Toyota FJ40 Rojo al Voladero Aguapanela"
 *
 * Fase 1 (Embarque en el Obelisco):
 *  - El Toyota FJ40 rojo está parqueado frente al Obelisco (visto de lado).
 *  - Luci recorre la plaza e invita a 5 parapentistas cercanos a subir al FJ40.
 *
 * Fase 2 (Conducción por Roldanillo):
 *  - Luci conduce el Toyota FJ40 rojo por un trayecto largo de Roldanillo hasta la
 *    Salida al Voladero Aguapanela, esquivando escombros, baches, otros vehículos,
 *    peatones y animales locales.
 *  - Cada choque o bache resta 1 punto (5 puntos máximo; si llega a 0 pierde).
 *  - Al llegar a la Salida al Voladero Aguapanela, el minijuego termina y sale
 *    automáticamente sumando KPI de Turismo y (en menor medida) Movilidad.
 */

import {
  drawLuciCharacter,
  drawNpcCharacter,
  drawDogPixel,
  drawCowPixel,
  drawHorsePixel
} from '../engine/characters.js';

const W = 960;
const H = 540;

const ALLOWED_PILOT_TEMPLATES = [
  { name: 'Liam', nationality: 'Canadá', flag: '🇨🇦', gender: 'M', shirt: '#e63946', hair: '#3d2616', bag: '#ff006e' },
  { name: 'Zofia', nationality: 'Polonia', flag: '🇵🇱', gender: 'F', shirt: '#f8f9fa', hair: '#d4a373', bag: '#00b4d8' },
  { name: 'Mikko', nationality: 'Finlandia', flag: '🇫🇮', gender: 'M', shirt: '#1d4ed8', hair: '#e9c46a', bag: '#ffbe0b' },
  { name: 'Elena', nationality: 'Grecia', flag: '🇬🇷', gender: 'F', shirt: '#0077b6', hair: '#1b1b1b', bag: '#38b000' },
  { name: 'Tariq', nationality: 'Emiratos Árabes', flag: '🇦🇪', gender: 'M', shirt: '#059669', hair: '#111827', bag: '#fb8500' },
  { name: 'Astrid', nationality: 'Suecia', flag: '🇸🇪', gender: 'F', shirt: '#2563eb', hair: '#f4d35e', bag: '#8338ec' },
  { name: 'Mateo', nationality: 'España', flag: '🇪🇸', gender: 'M', shirt: '#d62828', hair: '#2b1b17', bag: '#ffd166' },
  { name: 'Chloe', nationality: 'EEUU', flag: '🇺🇸', gender: 'F', shirt: '#457b9d', hair: '#6c3c18', bag: '#e63946' },
  { name: 'Lucas', nationality: 'Brasil', flag: '🇧🇷', gender: 'M', shirt: '#2a9d8f', hair: '#1b1b1b', bag: '#ffbe0b' },
  { name: 'Hannah', nationality: 'Inglaterra', flag: '🇬🇧', gender: 'F', shirt: '#7209b7', hair: '#b5651d', bag: '#00b4d8' },
  { name: 'Marco', nationality: 'Italia', flag: '🇮🇹', gender: 'M', shirt: '#38b000', hair: '#231915', bag: '#ff006e' }
];

const LANDMARKS = [
  { dist: 420, label: 'Parque de los Poetas & Hostel Home', color: '#ffffff', roof: '#1d3557' },
  { dist: 1450, label: 'Casa de la Cultura', color: '#ffedd8', roof: '#9e2a2b' },
  { dist: 2550, label: 'Parque Central y San Sebastián', color: '#e76f51', roof: '#8c3b2b' },
  { dist: 3650, label: 'Hospital San Antonio', color: '#ffffff', roof: '#d62828' },
  { dist: 4650, label: 'Iglesia La Ermita', color: '#c85a32', roof: '#7f4f24' }
];

const LANES_Y = [258, 336, 414];

function spawnPlazaPilots() {
  const spots = [
    { x: 160, y: 205 },
    { x: 265, y: 282 },
    { x: 350, y: 175 },
    { x: 615, y: 185 },
    { x: 705, y: 275 },
    { x: 810, y: 215 },
    { x: 210, y: 325 },
    { x: 755, y: 330 }
  ];

  const offset = Math.floor(Math.random() * ALLOWED_PILOT_TEMPLATES.length);
  return spots.map((sp, i) => {
    const tpl = ALLOWED_PILOT_TEMPLATES[(offset + i) % ALLOWED_PILOT_TEMPLATES.length];
    return {
      ...tpl,
      id: `pilot_${i}`,
      x: sp.x,
      y: sp.y,
      homeX: sp.x,
      homeY: sp.y,
      vx: (i % 2 === 0 ? 1 : -1) * 18,
      vy: 0,
      wanderTimer: 1 + (i % 3) * 0.7,
      state: 'waiting', // 'waiting' | 'boarding' | 'boarded'
      bubble: i % 2 === 0 ? '¿Subes a Aguapanela?' : '¡Busco transporte!'
    };
  });
}

function spawnPlazaAmbient() {
  return {
    bystanders: [
      { id: 'plaza_p1', x: 115, y: 270, vx: 14, minX: 70, maxX: 250, shirt: '#f4a261', hair: '#2b1b17', gender: 'F' },
      { id: 'plaza_p2', x: 850, y: 285, vx: -16, minX: 720, maxX: 905, shirt: '#2a9d8f', hair: '#4a4e69', gender: 'M' }
    ],
    animals: [
      { type: 'dog', x: 385, y: 318, vx: 22, minX: 290, maxX: 430 },
      { type: 'dog', x: 645, y: 322, vx: -18, minX: 545, maxX: 710 }
    ]
  };
}

function resetBoarding(session) {
  session.phase = 'boarding';
  session.luci = { x: 475, y: 315, facing: 'down', walkPhase: 0, moving: false };
  session.fjParked = { x: 480, y: 405 };
  session.pilots = spawnPlazaPilots();
  session.ambient = spawnPlazaAmbient();
  session.boardedCount = 0;
  session.phaseTimer = 0;
  session.bannerText = '🚙 ¡Invita a 5 parapentistas cercanos para viajar al Voladero Aguapanela!';
  session.bannerTimer = 3.2;
}

function startDrivingPhase(session) {
  session.phase = 'driving';
  session.roadDist = 0;
  session.roadLength = 5600; // Trayecto largo por toda la ciudad hasta Aguapanela
  session.car = {
    x: 185,
    y: LANES_Y[1],
    vx: 0,
    vy: 0,
    wheelAngle: 0,
    invuln: 0
  };
  session.obstacles = [];
  session.sidewalkActors = [];
  session.particles = [];
  session.spawnTimer = 0.85;
  session.ambientTimer = 1.1;
  session.shakeTimer = 0;
  session.bannerText = '🚙 Rumbo al Voladero Aguapanela: esquiva escombros, baches, vehículos, personas y animales';
  session.bannerTimer = 3.2;
}

export function createFj40Session(building) {
  const session = {
    building,
    passengersNeeded: 5,
    points: 5,
    maxPoints: 5,
    crashes: 0,
    phase: 'boarding',
    phaseTimer: 0,
    bannerText: '',
    bannerTimer: 0,
    luci: { x: 475, y: 315, facing: 'down', walkPhase: 0, moving: false },
    fjParked: { x: 480, y: 405 },
    pilots: [],
    ambient: { bystanders: [], animals: [] },
    boardedCount: 0,
    roadDist: 0,
    roadLength: 5600,
    car: { x: 185, y: LANES_Y[1], wheelAngle: 0, invuln: 0 },
    obstacles: [],
    sidewalkActors: [],
    particles: [],
    spawnTimer: 0.9,
    ambientTimer: 1.0,
    shakeTimer: 0,
    time: 0
  };
  resetBoarding(session);
  return session;
}

function spawnRoadWave(session) {
  // Siempre garantiza al menos 1 de los 3 carriles completamente libre
  const lanes = [0, 1, 2];
  const progress = session.roadDist / session.roadLength;
  const count = Math.random() < (0.35 + progress * 0.25) ? 2 : 1;
  for (let i = lanes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
  }

  for (let k = 0; k < count; k++) {
    const laneIdx = lanes[k];
    const roll = Math.random();
    const xOffset = W + 75 + k * (110 + Math.random() * 85);

    if (roll < 0.26) {
      // Bache profundo en el asfalto (también daña el carro)
      session.obstacles.push({
        kind: 'pothole',
        lane: laneIdx,
        x: xOffset,
        y: LANES_Y[laneIdx],
        w: 64,
        h: 32,
        relSpeed: 0,
        hit: false
      });
    } else if (roll < 0.50) {
      // Montículo de escombros
      session.obstacles.push({
        kind: 'debris',
        lane: laneIdx,
        x: xOffset,
        y: LANES_Y[laneIdx],
        w: 58,
        h: 34,
        relSpeed: 0,
        hit: false
      });
    } else if (roll < 0.64) {
      // Animal caminando hacia adelante (su orientación coincide exactamente con su dirección real sobre el asfalto)
      const aTypes = ['dog', 'cow', 'horse'];
      const animalType = aTypes[Math.floor(Math.random() * aTypes.length)];
      const walksRight = Math.random() < 0.5;
      session.obstacles.push({
        kind: 'animal',
        animalType,
        facing: walksRight ? 'right' : 'left',
        lane: laneIdx,
        x: xOffset,
        y: LANES_Y[laneIdx],
        w: animalType === 'dog' ? 36 : 56,
        h: animalType === 'dog' ? 24 : 34,
        crossVy: (Math.random() < 0.5 ? 1 : -1) * (animalType === 'dog' ? 24 : 14),
        // Si camina a la derecha (misma dirección que el Toyota), relSpeed < 0; si camina a la izquierda, relSpeed > 0
        relSpeed: walksRight ? -52 : 48,
        hit: false
      });
    } else if (roll < 0.74) {
      // Peatón cruzando la calle despacio
      const shirts = ['#f4a261', '#2a9d8f', '#e76f51', '#457b9d', '#9d4edd'];
      session.obstacles.push({
        kind: 'pedestrian',
        lane: laneIdx,
        x: xOffset,
        y: LANES_Y[laneIdx],
        w: 28,
        h: 32,
        shirt: shirts[Math.floor(Math.random() * shirts.length)],
        hair: '#2b1b17',
        gender: Math.random() < 0.5 ? 'F' : 'M',
        crossVy: (Math.random() < 0.5 ? 1 : -1) * 26,
        relSpeed: 18,
        hit: false
      });
    } else {
      // Otro vehículo
      const types = ['car_gray', 'car_white', 'truck', 'moto'];
      const vKind = types[Math.floor(Math.random() * types.length)];
      const isOncoming = Math.random() < 0.38;
      const dims =
        vKind === 'truck'
          ? { w: 92, h: 42 }
          : vKind === 'moto'
          ? { w: 46, h: 26 }
          : { w: 72, h: 36 };
      session.obstacles.push({
        kind: vKind,
        lane: laneIdx,
        x: xOffset,
        y: LANES_Y[laneIdx],
        w: dims.w,
        h: dims.h,
        oncoming: isOncoming,
        relSpeed: isOncoming ? 120 : -85,
        hit: false
      });
    }
  }
}

function spawnSidewalkActor(session) {
  const isTop = Math.random() < 0.55;
  const isAnimal = Math.random() < 0.4;
  const shirts = ['#e63946', '#2a9d8f', '#f4a261', '#3a86ff', '#8338ec'];
  session.sidewalkActors.push({
    x: W + 40,
    y: isTop ? 204 : 478,
    isAnimal,
    animalType: isAnimal ? (Math.random() < 0.65 ? 'dog' : 'horse') : null,
    shirt: shirts[Math.floor(Math.random() * shirts.length)],
    hair: '#2b1b17',
    gender: Math.random() < 0.5 ? 'F' : 'M',
    walkVx: (Math.random() < 0.5 ? -1 : 1) * 22
  });
}

export function updateFj40Session(session, input, dt) {
  session.time += dt;
  if (session.bannerTimer > 0) session.bannerTimer = Math.max(0, session.bannerTimer - dt);
  if (session.shakeTimer > 0) session.shakeTimer = Math.max(0, session.shakeTimer - dt);

  if (session.phase === 'lost') {
    if (input.jumpPressed || input.grabPressed || input.actionPressed) {
      session.points = session.maxPoints;
      session.crashes = 0;
      resetBoarding(session);
    }
    return { won: false, exited: false };
  }

  // Salida automática al terminar el viaje exitosamente
  if (session.phase === 'finishing') {
    session.phaseTimer -= dt;
    session.car.x += 180 * dt;
    session.car.wheelAngle += 14 * dt;
    if (session.phaseTimer <= 0) {
      return {
        won: true,
        exited: false,
        pointsRemaining: session.points,
        crashes: session.crashes
      };
    }
    return { won: false, exited: false };
  }

  // ========================================================
  // FASE 1: EMBARQUE DE 5 PARAPENTISTAS FRENTE AL OBELISCO
  // ========================================================
  if (session.phase === 'boarding') {
    const moveX = input.x || 0;
    const moveY = input.y || 0;
    const speed = input.turbo ? 245 : 185;
    const moving = Math.abs(moveX) > 0.08 || Math.abs(moveY) > 0.08;
    session.luci.moving = moving;

    if (moving) {
      session.luci.x = Math.max(55, Math.min(W - 55, session.luci.x + moveX * speed * dt));
      session.luci.y = Math.max(135, Math.min(372, session.luci.y + moveY * speed * dt));
      session.luci.walkPhase += dt * (input.turbo ? 12 : 9);
      if (Math.abs(moveX) >= Math.abs(moveY)) {
        session.luci.facing = moveX > 0 ? 'right' : 'left';
      } else {
        session.luci.facing = moveY > 0 ? 'down' : 'up';
      }
    }

    // Mover vecinos y perros de ambiente en el parque
    for (const bp of session.ambient.bystanders) {
      bp.x += bp.vx * dt;
      if (bp.x < bp.minX || bp.x > bp.maxX) bp.vx *= -1;
    }
    for (const an of session.ambient.animals) {
      an.x += an.vx * dt;
      if (an.x < an.minX || an.x > an.maxX) an.vx *= -1;
    }

    const inviteAction = input.grabPressed || input.jumpPressed || input.actionPressed;
    const fjX = session.fjParked.x;
    const fjY = session.fjParked.y - 10;

    for (const p of session.pilots) {
      if (p.state === 'waiting') {
        p.wanderTimer -= dt;
        if (p.wanderTimer <= 0) {
          p.vx = (Math.random() - 0.5) * 32;
          p.vy = (Math.random() - 0.5) * 20;
          p.wanderTimer = 1.8 + Math.random() * 1.8;
        }
        p.x = Math.max(70, Math.min(W - 70, p.x + p.vx * dt));
        p.y = Math.max(150, Math.min(345, p.y + p.vy * dt));
        if (Math.hypot(p.x - p.homeX, p.y - p.homeY) > 70) {
          p.vx = (p.homeX - p.x) * 0.4;
          p.vy = (p.homeY - p.y) * 0.4;
        }

        const dist = Math.hypot(session.luci.x - p.x, session.luci.y - p.y);
        const activeCount = session.pilots.filter((x) => x.state !== 'waiting').length;
        if (activeCount < session.passengersNeeded && ((dist < 64 && inviteAction) || dist < 30)) {
          p.state = 'boarding';
          p.bubble = '¡Sí! ¡A Aguapanela!';
        }
      } else if (p.state === 'boarding') {
        const dx = fjX - p.x;
        const dy = fjY - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 22) {
          p.state = 'boarded';
          session.boardedCount++;
          session.bannerText = `🪂 ${p.flag} ${p.name} subió al Toyota FJ40 (${session.boardedCount}/${session.passengersNeeded})`;
          session.bannerTimer = 1.7;
        } else {
          const runSpd = 175;
          p.x += (dx / d) * runSpd * dt;
          p.y += (dy / d) * runSpd * dt;
        }
      }
    }

    if (session.boardedCount >= session.passengersNeeded) {
      session.phase = 'departing';
      session.phaseTimer = 1.15;
      session.bannerText = '🚙 ¡5/5 pasajeros listos! Luci enciende el Toyota FJ40 rumbo al Voladero Aguapanela...';
      session.bannerTimer = 1.4;
    }

    return { won: false, exited: false };
  }

  if (session.phase === 'departing') {
    session.phaseTimer -= dt;
    session.fjParked.x += 135 * dt;
    if (session.phaseTimer <= 0) {
      startDrivingPhase(session);
    }
    return { won: false, exited: false };
  }

  // ========================================================
  // FASE 2: CONDUCCIÓN DEL TOYOTA FJ40 POR ROLDANILLO
  // ========================================================
  if (session.phase === 'driving') {
    const baseCruise = 250;
    const speedBoost = (input.x || 0) * 65 + (input.turbo ? 60 : 0);
    const roadSpeed = Math.max(165, Math.min(375, baseCruise + speedBoost));

    session.roadDist += roadSpeed * dt;
    session.car.wheelAngle += roadSpeed * dt * 0.09;
    if (session.car.invuln > 0) session.car.invuln = Math.max(0, session.car.invuln - dt);

    const steerY = input.y || 0;
    const steerX = input.x || 0;
    session.car.y = Math.max(232, Math.min(436, session.car.y + steerY * 245 * dt));
    session.car.x = Math.max(125, Math.min(310, session.car.x + steerX * 145 * dt));

    // Spawner de obstáculos (escombros, baches, vehículos, peatones y animales)
    if (session.roadDist < session.roadLength - 460) {
      session.spawnTimer -= dt;
      if (session.spawnTimer <= 0) {
        spawnRoadWave(session);
        session.spawnTimer = 0.96 + Math.random() * 0.34;
      }
    }

    // Personas y animales caminando por los andenes de Roldanillo
    session.ambientTimer -= dt;
    if (session.ambientTimer <= 0) {
      spawnSidewalkActor(session);
      session.ambientTimer = 1.15 + Math.random() * 0.8;
    }
    for (let i = session.sidewalkActors.length - 1; i >= 0; i--) {
      const sa = session.sidewalkActors[i];
      sa.x -= (roadSpeed * 0.85 - sa.walkVx) * dt;
      if (sa.x < -80) session.sidewalkActors.splice(i, 1);
    }

    const carBox = { x: session.car.x - 42, y: session.car.y - 16, w: 84, h: 32 };

    for (let i = session.obstacles.length - 1; i >= 0; i--) {
      const ob = session.obstacles[i];
      const approachSpeed =
        ob.kind === 'debris' || ob.kind === 'pothole'
          ? roadSpeed
          : Math.max(80, roadSpeed + (ob.relSpeed || 0));
      ob.x -= approachSpeed * dt;
      if (ob.crossVy) {
        ob.y += ob.crossVy * dt;
        if (ob.y < 236 || ob.y > 432) ob.crossVy *= -1;
      }

      if (ob.x < -140) {
        session.obstacles.splice(i, 1);
        continue;
      }

      if (!ob.hit && session.car.invuln <= 0) {
        const obBox = { x: ob.x - ob.w * 0.42, y: ob.y - ob.h * 0.4, w: ob.w * 0.84, h: ob.h * 0.8 };
        const overlap =
          carBox.x < obBox.x + obBox.w &&
          carBox.x + carBox.w > obBox.x &&
          carBox.y < obBox.y + obBox.h &&
          carBox.y + carBox.h > obBox.y;

        if (overlap) {
          ob.hit = true;
          session.points = Math.max(0, session.points - 1);
          session.crashes++;
          session.car.invuln = 1.45;
          session.shakeTimer = 0.42;

          for (let p = 0; p < 12; p++) {
            session.particles.push({
              x: session.car.x + 24,
              y: session.car.y + (ob.kind === 'pothole' ? 12 : 0),
              vx: (Math.random() - 0.5) * 180,
              vy: (Math.random() - 0.5) * 140,
              life: 0.45 + Math.random() * 0.25,
              color: ob.kind === 'pothole' ? '#475569' : ob.kind === 'debris' ? '#d4a373' : '#ffd166'
            });
          }

          if (session.points <= 0) {
            session.phase = 'lost';
            session.bannerText = '❌ ¡5 daños acumulados! El Toyota FJ40 debe detenerse.';
            return { won: false, exited: false };
          } else {
            const label =
              ob.kind === 'pothole'
                ? 'un bache profundo'
                : ob.kind === 'debris'
                ? 'escombros'
                : ob.kind === 'pedestrian'
                ? 'un peatón'
                : ob.kind === 'animal'
                ? 'un animal en la vía'
                : 'otro vehículo';
            session.bannerText = `💥 ¡Golpe con ${label}! -1 punto (Integridad: ${session.points}/${session.maxPoints})`;
            session.bannerTimer = 2.2;
          }
        }
      }
    }

    for (let i = session.particles.length - 1; i >= 0; i--) {
      const pt = session.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) session.particles.splice(i, 1);
    }

    // Al llegar a la Salida al Voladero Aguapanela: breve celebración y salida automática
    if (session.roadDist >= session.roadLength) {
      session.phase = 'finishing';
      session.phaseTimer = 0.75;
      session.bannerText = '🏁 ¡Llegaste a la Salida al Voladero Aguapanela! Saliendo al mapa...';
      session.bannerTimer = 1.0;
    }

    return { won: false, exited: false };
  }

  return { won: false, exited: false };
}

// ========================================================
// DIBUJO DEL TOYOTA FJ40 ROJO EN VISTA LATERAL (FRENTE ROJO)
// ========================================================
function drawFj40SideView(ctx, cx, cy, wheelAngle = 0, passengers = 0, luciDriving = false, blink = false) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  if (blink) ctx.globalAlpha = 0.55;

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 21, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Llanta de repuesto trasera
  ctx.fillStyle = '#1b1b1b';
  ctx.fillRect(-55, -14, 9, 22);
  ctx.fillStyle = '#495057';
  ctx.fillRect(-53, -10, 5, 14);

  // Paragolpes trasero y delantero metálicos
  ctx.fillStyle = '#343a40';
  ctx.fillRect(-49, 6, 8, 7);
  ctx.fillRect(45, 5, 9, 8);

  // Carrocería y frente completamente ROJOS
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.roundRect(-47, -14, 94, 27, 4);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(16, -15, 31, 14);
  // Moldura lateral negra delgada + manijas
  ctx.fillStyle = '#9b0000';
  ctx.fillRect(-45, -2, 89, 2.5);
  ctx.fillStyle = '#111827';
  ctx.fillRect(-2, -6, 6, 2);
  ctx.fillRect(-26, -6, 6, 2);

  // Techo hardtop blanco clásico (únicamente el techo de la cabina)
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath();
  ctx.roundRect(-45, -34, 64, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#adb5bd';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-44, -33, 62, 20);

  // Parrilla porta-parapentes en el techo blanco
  ctx.fillStyle = '#334155';
  ctx.fillRect(-41, -38, 54, 3);
  ctx.fillRect(-37, -36, 3, 3);
  ctx.fillRect(6, -36, 3, 3);
  const bagCols = ['#ff006e', '#00b4d8', '#ffbe0b', '#38b000', '#8338ec'];
  for (let i = 0; i < Math.min(5, passengers); i++) {
    ctx.fillStyle = bagCols[i];
    ctx.beginPath();
    ctx.roundRect(-39 + i * 10, -45, 9, 8, 2);
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-39 + i * 10, -45, 9, 8);
  }

  // Ventanas laterales
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-40, -30, 17, 14);
  ctx.fillRect(-20, -30, 16, 14);
  ctx.fillRect(-1, -30, 16, 14);
  ctx.fillStyle = 'rgba(144, 224, 239, 0.45)';
  ctx.fillRect(-39, -29, 15, 12);
  ctx.fillRect(-19, -29, 14, 12);
  ctx.fillRect(0, -29, 14, 12);

  if (passengers >= 1) {
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(-32, -22, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (passengers >= 3) {
    ctx.fillStyle = '#e0ac69';
    ctx.beginPath();
    ctx.arc(-12, -22, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (luciDriving) {
    ctx.fillStyle = '#d4955a';
    ctx.beginPath();
    ctx.arc(6, -22, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141414';
    ctx.fillRect(1, -27, 8, 4);
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-1, -25, 3, 3);
  }

  // Farola delantera redonda y luz trasera
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(45, -12, 3, 15);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(46, -8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff006e';
  ctx.fillRect(-48, -10, 3, 7);

  // Guardabarros negros
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(-28, 13, 14, Math.PI, 0);
  ctx.arc(28, 13, 14, Math.PI, 0);
  ctx.fill();

  for (const wx of [-28, 28]) {
    ctx.save();
    ctx.translate(wx, 14);
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ced4da';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(wheelAngle);
    ctx.fillStyle = '#495057';
    ctx.fillRect(-5, -1.2, 10, 2.4);
    ctx.fillRect(-1.2, -5, 2.4, 10);
    ctx.restore();
  }

  ctx.restore();
}

function drawRoadObstacle(ctx, ob, time) {
  ctx.save();
  ctx.translate(Math.round(ob.x), Math.round(ob.y));

  if (ob.kind === 'pothole') {
    // Bache profundo y agrietado en el asfalto
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(0, 3, 31, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(-2, 4, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Charco y borde de asfalto quebrado
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(3, 5, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-29, 0); ctx.lineTo(-37, -5);
    ctx.moveTo(27, 4); ctx.lineTo(35, 9);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚠️ BACHE', 0, -13);
  } else if (ob.kind === 'debris') {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 13, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6c757d';
    ctx.beginPath();
    ctx.moveTo(-26, 12);
    ctx.lineTo(-14, -10);
    ctx.lineTo(4, -14);
    ctx.lineTo(22, -4);
    ctx.lineTo(28, 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#b54524';
    ctx.fillRect(-16, -2, 12, 7);
    ctx.fillRect(2, -7, 11, 6);
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(-5, 3, 14, 7);

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(18, 10);
    ctx.lineTo(23, -12);
    ctx.lineTo(28, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20.5, -2, 5, 3);
  } else if (ob.kind === 'animal') {
    const walk = time * 0.008;
    const face = ob.facing || 'left';
    if (ob.animalType === 'dog') drawDogPixel(ctx, 0, 0, walk, face);
    else if (ob.animalType === 'cow') drawCowPixel(ctx, 0, 0, walk, face);
    else drawHorsePixel(ctx, 0, 0, walk, face);
  } else if (ob.kind === 'pedestrian') {
    drawNpcCharacter(ctx, { id: 'ped', shirt: ob.shirt, hair: ob.hair, gender: ob.gender, roaming: true }, 0, 0, time * 0.008);
  } else {
    if (ob.oncoming) ctx.scale(-1, 1);

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 14, ob.w * 0.48, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (ob.kind === 'truck') {
      ctx.fillStyle = '#2a9d8f';
      ctx.fillRect(-44, -22, 56, 30);
      ctx.fillStyle = '#e76f51';
      ctx.fillRect(14, -14, 28, 22);
      ctx.fillStyle = '#90e0ef';
      ctx.fillRect(26, -11, 13, 10);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(40, -2, 4, 5);
    } else if (ob.kind === 'moto') {
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-14, -6, 28, 10);
      ctx.fillStyle = '#1d3557';
      ctx.fillRect(-6, -18, 12, 12);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, -22, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const col = ob.kind === 'car_white' ? '#f8f9fa' : '#6c757d';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-34, -8, 68, 18, 5);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-20, -20, 38, 14, 5);
      ctx.fill();
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(-16, -17, 14, 9);
      ctx.fillRect(1, -17, 14, 9);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(31, -4, 4, 5);
    }

    const r = ob.kind === 'moto' ? 7 : 9;
    const wx = ob.kind === 'truck' ? [-26, 26] : ob.kind === 'moto' ? [-14, 14] : [-20, 20];
    for (const px of wx) {
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(px, 10, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ced4da';
      ctx.beginPath();
      ctx.arc(px, 10, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawHudBar(ctx, session) {
  ctx.fillStyle = 'rgba(13, 27, 42, 0.92)';
  ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 50, W, 2);

  ctx.textAlign = 'left';
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('🚙 TOYOTA FJ40 — RUTA AL VOLADERO AGUAPANELA', 16, 22);

  ctx.font = '12px monospace';
  ctx.fillStyle = '#e2e8f0';
  if (session.phase === 'boarding' || session.phase === 'departing') {
    ctx.fillText(`🪂 Pasajeros abordados: ${session.boardedCount}/${session.passengersNeeded} (Acércate y pulsa E / Espacio)`, 16, 41);
  } else {
    const pct = Math.min(100, Math.round((session.roadDist / session.roadLength) * 100));
    ctx.fillText(`🛣️ Trayecto a Salida al Voladero Aguapanela: ${pct}%`, 16, 41);
  }

  ctx.textAlign = 'right';
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = session.points <= 1 ? '#ff4d6d' : '#ffffff';
  const hearts = '❤️'.repeat(session.points) + '🖤'.repeat(Math.max(0, session.maxPoints - session.points));
  ctx.fillText(`INTEGRIDAD: ${hearts} (${session.points}/${session.maxPoints})`, W - 16, 30);

  if (session.bannerTimer > 0 && session.bannerText) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(W / 2 - 340, 58, 680, 28);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(W / 2 - 340, 58, 680, 28);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText(session.bannerText, W / 2, 76);
  }
}

export function renderFj40Session(ctx, canvas, session, now = performance.now()) {
  ctx.save();
  ctx.fillStyle = '#0d1b2a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const scale = Math.min(canvas.width / W, canvas.height / H);
  const offX = (canvas.width - W * scale) / 2;
  const offY = (canvas.height - H * scale) / 2;
  const shakeX = session.shakeTimer > 0 ? (Math.random() - 0.5) * 12 : 0;
  const shakeY = session.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;

  ctx.translate(offX + shakeX, offY + shakeY);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  if (session.phase === 'boarding' || session.phase === 'departing') {
    const sky = ctx.createLinearGradient(0, 50, 0, 150);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 50, W, 100);

    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(180, 92);
    ctx.lineTo(390, 132);
    ctx.lineTo(620, 86);
    ctx.lineTo(840, 122);
    ctx.lineTo(W, 95);
    ctx.lineTo(W, 150);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#52b788';
    ctx.fillRect(0, 145, W, 225);
    ctx.fillStyle = '#d4c5a9';
    ctx.fillRect(0, 345, W, 30);
    ctx.beginPath();
    ctx.ellipse(480, 245, 195, 76, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hostel Home moderno (fondo derecho): 1er piso garage blanco izq + ventana der; 2do piso balcón izq + ventana der
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(760, 84, 175, 92);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(755, 78, 185, 8);
    // 2do piso: balcón moderno izq + ventana moderna der
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(774, 96, 56, 26);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.fillRect(770, 114, 64, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(866, 98, 46, 24);
    // 1er piso: garage blanco izq + ventana der
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(774, 138, 62, 38);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(774, 138, 62, 38);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(866, 144, 46, 22);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HOSTEL HOME', 848, 86);

    // Obelisco
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(442, 232, 76, 22);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(454, 212, 52, 22);
    ctx.fillStyle = '#f8f9fa';
    ctx.beginPath();
    ctx.moveTo(466, 214);
    ctx.lineTo(475, 104);
    ctx.lineTo(485, 104);
    ctx.lineTo(494, 214);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(475, 104);
    ctx.lineTo(480, 88);
    ctx.lineTo(485, 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('OBELISCO DE ROLDA', 480, 247);

    // Calle asfaltada
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 375, W, 165);
    ctx.fillStyle = '#ffd166';
    for (let lx = 20; lx < W; lx += 68) {
      ctx.fillRect(lx, 452, 36, 4);
    }

    // Vecinos y perros locales paseando en el parque
    for (const bp of session.ambient.bystanders) {
      drawNpcCharacter(ctx, { ...bp, roaming: true }, bp.x, bp.y, now * 0.006);
    }
    for (const an of session.ambient.animals) {
      drawDogPixel(ctx, an.x, an.y, now * 0.008, an.vx < 0 ? 'left' : 'right');
    }

    // Parapentistas alrededor del Obelisco
    for (const p of session.pilots) {
      if (p.state === 'boarded') continue;
      ctx.fillStyle = p.bag;
      ctx.fillRect(p.x - 13, p.y - 26, 9, 17);
      drawNpcCharacter(ctx, p, p.x, p.y, now * 0.006);

      const d = Math.hypot(session.luci.x - p.x, session.luci.y - p.y);
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      if (p.state === 'waiting') {
        const msg = d < 66 ? '[E / Espacio] ¡Invitar al FJ40!' : `${p.flag} ${p.name}`;
        const tw = ctx.measureText(msg).width + 12;
        ctx.fillStyle = d < 66 ? 'rgba(217, 119, 6, 0.95)' : 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(p.x - tw / 2, p.y - 54, tw, 17);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(msg, p.x, p.y - 42);
      } else if (p.state === 'boarding') {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.92)';
        ctx.fillRect(p.x - 52, p.y - 54, 104, 17);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('¡A Aguapanela!', p.x, p.y - 42);
      }
    }

    if (session.phase === 'boarding') {
      drawLuciCharacter(ctx, session.luci.x, session.luci.y, {
        walkPhase: session.luci.walkPhase,
        facing: session.luci.facing,
        moving: session.luci.moving
      });
    }

    drawFj40SideView(
      ctx,
      session.fjParked.x,
      session.fjParked.y,
      session.phase === 'departing' ? session.time * 12 : 0,
      session.boardedCount,
      session.phase === 'departing',
      false
    );

    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(session.fjParked.x - 86, session.fjParked.y + 34, 172, 22);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`TOYOTA FJ40 (${session.boardedCount}/5 PILOTOS)`, session.fjParked.x, session.fjParked.y + 49);
  } else {
    // --- ESCENA 2: CONDUCCIÓN POR ROLDANILLO HASTA VOLADERO AGUAPANELA ---
    const sky = ctx.createLinearGradient(0, 50, 0, 165);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 50, W, 115);

    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.moveTo(0, 165);
    for (let mx = -100; mx <= W + 200; mx += 180) {
      const shift = (session.roadDist * 0.15) % 180;
      ctx.lineTo(mx - shift + 90, 95 + ((mx / 180) % 2 === 0 ? 0 : 22));
      ctx.lineTo(mx - shift + 180, 165);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, 162, W, 42);
    ctx.fillStyle = '#d4c5a9';
    ctx.fillRect(0, 198, W, 18);

    const houseScroll = session.roadDist % 240;
    for (let hx = -houseScroll; hx < W + 240; hx += 240) {
      ctx.fillStyle = '#f8edeb';
      ctx.fillRect(hx + 20, 140, 84, 58);
      ctx.fillStyle = '#9e2a2b';
      ctx.fillRect(hx + 16, 128, 92, 14);
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(hx + 34, 154, 18, 16);
      ctx.fillRect(hx + 72, 154, 18, 16);
    }

    for (const lm of LANDMARKS) {
      const lx = W - (session.roadDist - lm.dist) * 0.88;
      if (lx > -240 && lx < W + 240) {
        ctx.fillStyle = lm.color;
        ctx.fillRect(lx, 114, 175, 84);
        ctx.fillStyle = lm.roof;
        ctx.fillRect(lx - 6, 102, 187, 14);
        ctx.fillStyle = 'rgba(15,23,42,0.86)';
        ctx.fillRect(lx + 4, 118, 167, 18);
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(lm.label, lx + 87, 130);
      }
    }

    // Calzada asfaltada de 3 carriles
    ctx.fillStyle = '#2b3445';
    ctx.fillRect(0, 216, W, 248);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 220, W, 3);
    ctx.fillRect(0, 458, W, 3);

    const dashOffset = session.roadDist % 74;
    ctx.fillStyle = '#ffd166';
    for (let dx = -dashOffset; dx < W + 74; dx += 74) {
      ctx.fillRect(dx, 296, 38, 4);
      ctx.fillRect(dx, 376, 38, 4);
    }

    // Andén sur
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 464, W, 18);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(0, 482, W, 58);

    // Personas y animales caminando por los andenes (orientación coherente con su dirección real)
    for (const sa of session.sidewalkActors) {
      if (sa.isAnimal) {
        const sFace = sa.walkVx >= 0 ? 'right' : 'left';
        if (sa.animalType === 'horse') drawHorsePixel(ctx, sa.x, sa.y, now * 0.008, sFace);
        else drawDogPixel(ctx, sa.x, sa.y, now * 0.008, sFace);
      } else {
        drawNpcCharacter(ctx, { id: 'sw', shirt: sa.shirt, hair: sa.hair, gender: sa.gender, roaming: true }, sa.x, sa.y, now * 0.008);
      }
    }

    // Arco de meta "SALIDA VOLADERO AGUAPANELA"
    const distLeft = session.roadLength - session.roadDist;
    const goalX = session.car.x + distLeft;
    if (goalX < W + 200) {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(goalX - 10, 182, 16, 286);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(goalX - 105, 166, 210, 32);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 10.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🪂 SALIDA AGUAPANELA', goalX, 186);

      for (let cy = 222; cy < 458; cy += 16) {
        ctx.fillStyle = ((cy / 16) % 2 === 0) ? '#ffffff' : '#111827';
        ctx.fillRect(goalX - 6, cy, 12, 16);
      }
    }

    // Dibujar baches primero en el asfalto, luego obstáculos con volumen + FJ40 ordenados por Y
    for (const ob of session.obstacles) {
      if (ob.kind === 'pothole') drawRoadObstacle(ctx, ob, now);
    }

    const drawables = [
      ...session.obstacles
        .filter((ob) => ob.kind !== 'pothole')
        .map((ob) => ({ y: ob.y, draw: () => drawRoadObstacle(ctx, ob, now) })),
      {
        y: session.car.y,
        draw: () => {
          const blink = session.car.invuln > 0 && Math.floor(session.time * 14) % 2 === 0;
          drawFj40SideView(ctx, session.car.x, session.car.y, session.car.wheelAngle, 5, true, blink);
        }
      }
    ];
    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach((d) => d.draw());

    for (const pt of session.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
    }

    // Barra de progreso de ruta arriba (sin chocar con controles táctiles abajo)
    const prog = Math.max(0, Math.min(1, session.roadDist / session.roadLength));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(20, 56, 290, 22);
    ctx.strokeStyle = '#ffd166';
    ctx.strokeRect(20, 56, 290, 22);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(24, 61, 282 * prog, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Obelisco', 28, 70);
    ctx.textAlign = 'right';
    ctx.fillText('Aguapanela 🪂', 304, 70);
  }

  drawHudBar(ctx, session);

  if (session.phase === 'lost') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(150, 175, 660, 175);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 175, 660, 175);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('❌ 5 DAÑOS — VIAJE INTERRUMPIDO', W / 2, 222);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '14px monospace';
    ctx.fillText('El Toyota FJ40 rojo perdió sus 5 puntos de integridad.', W / 2, 256);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('Pulsa [ESPACIO] o [E] para reintentar • Botón "Salir" para volver al mapa', W / 2, 305);
  }

  ctx.restore();
}
