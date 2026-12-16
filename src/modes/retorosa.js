/**
 * ROLDA RPG2D — Minijuego Evento Anual: "EL RETO ROSA"
 *
 * Carrera solidaria sin fines de lucro organizada por Juliana en el Parque San Sebastián
 * (una vez al año) para apoyar a mujeres con cáncer.
 *
 * Mecánica:
 * - Carrera lateral por las calles de Roldanillo (4 carriles).
 * - Direcciones: ↑/↓ (W/S) cambian de carril, →/← (D/A) aceleran/desaceleran.
 * - Botón de acción (Espacio / E / F / Acción / Agarrar): sincroniza el ritmo Respiración/Paso
 *   con la barra rítmica para optimizar zancada y aumentar la velocidad.
 * - Esquiva otros corredores, baches y escombros en la carretera.
 * - Publicidad en vallas y arcos con los logos reales de los patrocinadores:
 *   FOPSAS (Fertilizantes Orgánicos del Pacífico S.A.S.), Hostel Home, CellTech,
 *   JVC El Gran Limonar y Fundación I Love Rolda.
 * - Podio oficial al finalizar: Medalla de Oro (1°), Plata (2°) o Bronce (3°).
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

const SPONSOR_LOGOS = {
  fopsas: { src: './assets/sponsors/fopsas.png', img: null, ready: false, name: 'Fertilizantes Orgánicos del Pacífico S.A.S.', short: 'FOPSAS', bg: '#ffffff', border: '#15803d' },
  hostel_home: { src: './assets/sponsors/hostel_home.png', img: null, ready: false, name: 'Hostel Home', short: 'HOSTEL HOME', bg: '#fffbeb', border: '#991b1b' },
  celltech: { src: './assets/sponsors/celltech.png', img: null, ready: false, name: 'CellTech', short: 'CELL-TECH', bg: '#ffffff', border: '#dc2626' },
  iloverolda: { src: './assets/sponsors/iloverolda.jpg', img: null, ready: false, name: 'Fundación I Love Rolda', short: 'I LOVE ROLDA', bg: '#fefce8', border: '#16a34a' },
  jvc_limonar: { src: null, img: null, ready: false, name: 'JVC El Gran Limonar', short: 'JVC EL GRAN LIMONAR', bg: '#ecfdf5', border: '#059669' }
};

function ensureSponsorLogosLoaded() {
  for (const key of Object.keys(SPONSOR_LOGOS)) {
    const entry = SPONSOR_LOGOS[key];
    if (!entry.src || entry.img) continue;
    const im = new Image();
    im.onload = () => {
      entry.ready = true;
    };
    im.src = entry.src;
    entry.img = im;
  }
}

const SPONSOR_KEYS = ['fopsas', 'hostel_home', 'celltech', 'jvc_limonar', 'iloverolda'];

const LANE_YS = [208, 240, 272, 304];
const RACE_LENGTH = 2600; // distancia total de carrera (metros virtuales ~ 2.6 km)

const LANDMARKS = [
  { dist: 80, label: 'Salida • Parque San Sebastián', color: '#fdf2f8', roof: '#db2777' },
  { dist: 480, label: 'Parroquia San Sebastián', color: '#f8fafc', roof: '#b91c1c' },
  { dist: 920, label: 'Calle del Comercio y Mi Foto', color: '#e0f2fe', roof: '#0369a1' },
  { dist: 1420, label: 'Museo Rayo & Casa Cultura', color: '#f1f5f9', roof: '#334155' },
  { dist: 1960, label: 'Parque de los Poetas & Hostel Home', color: '#ffffff', roof: '#1e293b' },
  { dist: 2560, label: 'META • Parque San Sebastián 🎗️', color: '#fce7f3', roof: '#ec4899' }
];

const RIVAL_TEMPLATES = [
  { name: 'Valentina', shirt: '#ec4899', hair: '#1c1917', lane: 0, baseSpeed: 88, startDist: 16 },
  { name: 'Camila', shirt: '#a855f7', hair: '#451a03', lane: 1, baseSpeed: 84, startDist: 10 },
  { name: 'Andrés', shirt: '#f43f5e', hair: '#111827', lane: 2, baseSpeed: 80, startDist: 22 },
  { name: 'Daniela', shirt: '#db2777', hair: '#78350f', lane: 3, baseSpeed: 76, startDist: 8 },
  { name: 'Sebastián', shirt: '#9333ea', hair: '#292524', lane: 0, baseSpeed: 72, startDist: -4 },
  { name: 'Laura', shirt: '#fb7185', hair: '#3b2416', lane: 2, baseSpeed: 68, startDist: -10 }
];

function drawSponsorLogoTile(ctx, key, x, y, w, h) {
  const sp = SPONSOR_LOGOS[key] || SPONSOR_LOGOS.iloverolda;
  ctx.fillStyle = sp.bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = sp.border;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (key === 'jvc_limonar') {
    // Emblema vectorial propio de JVC El Gran Limonar (vivienda comunitaria + limón verde)
    const cx = x + 15;
    const cy = y + h / 2;
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 1);
    ctx.lineTo(cx, cy - 9);
    ctx.lineTo(cx + 10, cy + 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(cx - 7, cy + 1, 14, 9);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(cx + 7, cy - 6, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#065f46';
    ctx.font = 'bold 7.2px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('JVC EL GRAN', x + 28, y + h / 2 - 2);
    ctx.fillStyle = '#15803d';
    ctx.fillText('LIMONAR', x + 28, y + h / 2 + 8);
    return;
  }

  if (sp.ready && sp.img) {
    const pad = 3;
    const iw = sp.img.naturalWidth || 100;
    const ih = sp.img.naturalHeight || 100;
    const maxW = w - pad * 2;
    const maxH = h - pad * 2;
    const ratio = Math.min(maxW / iw, maxH / ih);
    const dw = iw * ratio;
    const dh = ih * ratio;
    ctx.drawImage(sp.img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 7.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(sp.short, x + w / 2, y + h / 2 + 3);
  }
}

export function createRetoRosaSession(building = null, simYear = 1) {
  ensureSponsorLogosLoaded();

  // Generar obstáculos (baches y escombros) y vallas patrocinadoras bien distribuidos
  const hazards = [];
  for (let d = 190; d < RACE_LENGTH - 120; d += 115 + Math.floor(Math.random() * 60)) {
    const lane = Math.floor(Math.random() * LANE_YS.length);
    const type = Math.random() < 0.55 ? 'pothole' : 'debris';
    hazards.push({
      id: `hz_${d}_${lane}`,
      dist: d,
      lane,
      y: LANE_YS[lane],
      type,
      hit: false
    });
  }

  const billboards = [];
  let sIdx = 0;
  for (let d = 140; d < RACE_LENGTH - 60; d += 190) {
    billboards.push({
      dist: d,
      sponsorKey: SPONSOR_KEYS[sIdx % SPONSOR_KEYS.length]
    });
    sIdx++;
  }

  const rivals = RIVAL_TEMPLATES.map((r, i) => ({
    ...r,
    id: `rival_${i}`,
    dist: r.startDist,
    y: LANE_YS[r.lane],
    targetLane: r.lane,
    laneTimer: 2 + i * 0.7,
    walkPhase: i * 1.4,
    bumpCooldown: 0
  }));

  return {
    building,
    simYear,
    distance: 0,
    raceLength: RACE_LENGTH,
    elapsed: 0,
    playerX: 146,
    playerLane: 1,
    playerY: LANE_YS[1],
    speed: 62,
    minSpeed: 38,
    maxBaseSpeed: 90,
    rhythmBoost: 0,
    rhythmCombo: 0,
    maxCombo: 0,
    perfectBeats: 0,
    stamina: 100,
    walkPhase: 0,
    // Ciclo rítmico Respiración / Paso (0..1; ventana óptima entre 0.72 y 0.96)
    breathPhase: 0.2,
    breathFreq: 1.08, // ciclos/segundo (crece suavemente con la velocidad)
    beatConsumed: false,
    lastBeatFeedback: '',
    lastBeatColor: '#f472b6',
    beatFlashTimer: 0,
    stumbleTimer: 0,
    laneChangeCooldown: 0,
    hazards,
    billboards,
    rivals,
    popups: [],
    confetti: [],
    rank: 4,
    medal: null, // 'gold' | 'silver' | 'bronze' | 'participant'
    ended: false,
    won: false,
    finishTimer: 0,
    feedback: '🎗️ ¡Arranca EL RETO ROSA! Pulsa [Espacio / E / Acción] cuando el pulso cruce la zona ROSA.'
  };
}

function resetRetoRosaSession(session) {
  const fresh = createRetoRosaSession(session.building, session.simYear);
  Object.assign(session, fresh);
}

export function updateRetoRosaSession(session, input, dt) {
  if (session.ended) {
    for (const cf of session.confetti) {
      cf.y += cf.vy * dt;
      cf.x += Math.sin(session.elapsed * 3 + cf.seed) * 18 * dt;
      if (cf.y > 385) cf.y = -10;
    }
    session.elapsed += dt;

    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0 || input.grabPressed || input.actionPressed || input.jumpPressed) {
        return {
          won: true,
          exited: false,
          rank: session.rank,
          medal: session.medal,
          timeSec: Number(session.elapsed.toFixed(1)),
          perfectBeats: session.perfectBeats
        };
      }
      return { won: false, exited: false };
    }

    if (input.grabPressed || input.jumpPressed || input.actionPressed) {
      resetRetoRosaSession(session);
    }
    return { won: false, exited: false };
  }

  session.elapsed += dt;
  session.beatFlashTimer = Math.max(0, session.beatFlashTimer - dt);
  session.stumbleTimer = Math.max(0, session.stumbleTimer - dt);
  session.laneChangeCooldown = Math.max(0, session.laneChangeCooldown - dt);

  // 1. Control de carril (arriba / abajo)
  if (session.laneChangeCooldown <= 0) {
    if (input.y < -0.35 && session.playerLane > 0) {
      session.playerLane -= 1;
      session.laneChangeCooldown = 0.2;
    } else if (input.y > 0.35 && session.playerLane < LANE_YS.length - 1) {
      session.playerLane += 1;
      session.laneChangeCooldown = 0.2;
    }
  }
  const targetY = LANE_YS[session.playerLane];
  session.playerY += (targetY - session.playerY) * Math.min(1, 14 * dt);

  // 2. Aceleración / desaceleración manual (derecha / izquierda)
  const accelInput = input.x;
  let desiredBase = 64 + accelInput * 24;
  if (input.turbo && session.stamina > 12) {
    desiredBase += 10;
    session.stamina = Math.max(0, session.stamina - 12 * dt);
  } else {
    session.stamina = Math.min(100, session.stamina + 5 * dt);
  }
  if (session.stumbleTimer > 0) {
    desiredBase = 34;
  }

  // 3. Ciclo rítmico de Respiración / Paso
  const prevPhase = session.breathPhase;
  const freq = 0.98 + Math.min(0.42, (session.speed - 50) * 0.0045);
  session.breathFreq = freq;
  session.breathPhase = (session.breathPhase + dt * freq) % 1;
  if (session.breathPhase < prevPhase) {
    // Nuevo ciclo iniciado
    session.beatConsumed = false;
  }

  // Sincronización al pulsar el botón de acción (Espacio / E / F / Agarrar / Acción)
  const rhythmPressed = input.actionPressed || input.grabPressed || input.jumpPressed;
  if (rhythmPressed && session.stumbleTimer <= 0) {
    const inSweetSpot = session.breathPhase >= 0.68 && session.breathPhase <= 0.98;
    const inNearSpot = session.breathPhase >= 0.56 && session.breathPhase < 0.68;

    if (!session.beatConsumed && inSweetSpot) {
      session.beatConsumed = true;
      session.rhythmCombo += 1;
      session.maxCombo = Math.max(session.maxCombo, session.rhythmCombo);
      session.perfectBeats += 1;
      session.rhythmBoost = Math.min(46, session.rhythmBoost + 13 + Math.min(10, session.rhythmCombo * 1.5));
      session.stamina = Math.min(100, session.stamina + 12);
      session.lastBeatFeedback = `✨ ¡PASO + RESPIRACIÓN x${session.rhythmCombo}!`;
      session.lastBeatColor = '#4ade80';
      session.beatFlashTimer = 0.45;
      session.popups.push({
        x: session.playerX + 10,
        y: session.playerY - 36,
        text: `💨 +VEL x${session.rhythmCombo}`,
        color: '#4ade80',
        life: 0.95
      });
      session.feedback = `🎀 ¡Ritmo perfecto x${session.rhythmCombo}! Tu zancada acelera con fuerza.`;
    } else if (!session.beatConsumed && inNearSpot) {
      session.beatConsumed = true;
      session.rhythmBoost = Math.min(36, session.rhythmBoost + 6);
      session.lastBeatFeedback = '👍 ¡Buen ritmo!';
      session.lastBeatColor = '#facc15';
      session.beatFlashTimer = 0.35;
      session.popups.push({
        x: session.playerX + 10,
        y: session.playerY - 34,
        text: '👍 Ritmo',
        color: '#facc15',
        life: 0.8
      });
    } else {
      session.rhythmCombo = 0;
      session.rhythmBoost = Math.max(0, session.rhythmBoost - 10);
      session.lastBeatFeedback = '😮‍💨 Fuera de compás';
      session.lastBeatColor = '#f87171';
      session.beatFlashTimer = 0.38;
      session.popups.push({
        x: session.playerX,
        y: session.playerY - 34,
        text: '😮‍💨 Respira',
        color: '#f87171',
        life: 0.85
      });
      session.feedback = '😮‍💨 Sincroniza el botón de acción justo cuando el pulso toque la franja ROSA.';
    }
  }

  // Decaimiento gradual del impulso rítmico
  session.rhythmBoost = Math.max(0, session.rhythmBoost - 7.5 * dt);
  const targetSpeed = Math.max(session.minSpeed, Math.min(136, desiredBase + session.rhythmBoost));
  session.speed += (targetSpeed - session.speed) * Math.min(1, 5.5 * dt);

  session.distance += session.speed * dt;
  session.walkPhase += dt * (session.speed * 0.16);

  // 4. Actualizar corredores rivales (manteniendo la carrera emocionante)
  for (const r of session.rivals) {
    r.bumpCooldown = Math.max(0, r.bumpCooldown - dt);
    r.laneTimer -= dt;
    if (r.laneTimer <= 0) {
      r.laneTimer = 2.4 + Math.random() * 2.4;
      const cand = Math.max(0, Math.min(LANE_YS.length - 1, r.targetLane + (Math.random() < 0.5 ? -1 : 1)));
      r.targetLane = cand;
    }
    r.y += (LANE_YS[r.targetLane] - r.y) * Math.min(1, 6 * dt);
    const wave = Math.sin(session.elapsed * 1.3 + r.startDist) * 5;
    r.dist += Math.max(58, r.baseSpeed + wave) * dt;
    r.walkPhase += dt * 11;

    // Colisión con corredor rival si van muy pegados en el mismo carril
    const relPx = (r.dist - session.distance) * 3.1;
    if (r.bumpCooldown <= 0 && Math.abs(relPx) < 22 && Math.abs(r.y - session.playerY) < 18) {
      r.bumpCooldown = 1.2;
      session.rhythmCombo = 0;
      session.rhythmBoost = Math.max(0, session.rhythmBoost - 14);
      session.speed = Math.max(42, session.speed - 20);
      session.stumbleTimer = 0.42;
      session.popups.push({ x: session.playerX, y: session.playerY - 34, text: '💥 ¡Choque!', color: '#fb7185', life: 1.0 });
      session.feedback = `⚠️ ¡Esquiva a ${r.name}! Cambia de carril para no perder impulso.`;
    }
  }

  // 5. Colisión con baches y escombros en la vía
  for (const hz of session.hazards) {
    if (hz.hit) continue;
    const relPx = (hz.dist - session.distance) * 3.1;
    if (Math.abs(relPx) < 20 && Math.abs(hz.y - session.playerY) < 18) {
      hz.hit = true;
      session.rhythmCombo = 0;
      session.rhythmBoost = 0;
      session.speed = 34;
      session.stumbleTimer = 0.72;
      session.popups.push({
        x: session.playerX,
        y: session.playerY - 34,
        text: hz.type === 'pothole' ? '🕳️ ¡Bache!' : '🧱 ¡Escombros!',
        color: '#f87171',
        life: 1.15
      });
      session.feedback =
        hz.type === 'pothole'
          ? '🕳️ ¡Pisaste un bache! Recupera tu ritmo respiración/paso.'
          : '🧱 ¡Tropezaste con escombros en la vía! Esquívalos cambiando de carril.';
    }
  }

  // Calcular posición actual (1°..7°)
  const aheadCount = session.rivals.filter((r) => r.dist > session.distance).length;
  session.rank = aheadCount + 1;

  // Popups flotantes
  for (const p of session.popups) {
    p.y -= 26 * dt;
    p.life -= dt;
  }
  session.popups = session.popups.filter((p) => p.life > 0);

  // 6. Meta de la carrera
  if (session.distance >= session.raceLength) {
    session.ended = true;
    session.won = true;
    session.finishTimer = 4.6;
    if (session.rank === 1) session.medal = 'gold';
    else if (session.rank === 2) session.medal = 'silver';
    else if (session.rank === 3) session.medal = 'bronze';
    else session.medal = 'participant';

    // Confeti rosa y dorado de celebración
    session.confetti = Array.from({ length: 46 }, (_, i) => ({
      x: (i * 17) % 640,
      y: -(Math.random() * 180),
      vy: 42 + Math.random() * 65,
      color: ['#ff4da6', '#f472b6', '#fde047', '#ffffff', '#a855f7'][i % 5],
      seed: i
    }));

    const medalTitle =
      session.medal === 'gold'
        ? '🥇 ¡MEDALLA DE ORO (1° LUGAR)!'
        : session.medal === 'silver'
        ? '🥈 ¡MEDALLA DE PLATA (2° LUGAR)!'
        : session.medal === 'bronze'
        ? '🥉 ¡MEDALLA DE BRONCE (3° LUGAR)!'
        : `🎗️ ¡META COMPLETADA (${session.rank}° LUGAR)!`;
    session.feedback = `${medalTitle} Gracias por correr EL RETO ROSA en apoyo a las mujeres con cáncer.`;
  }

  return { won: false, exited: false };
}

export function renderRetoRosaSession(ctx, canvas, session, time = performance.now()) {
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

  // === CIELO Y MONTAÑAS DE ROLDANILLO ===
  const sky = ctx.createLinearGradient(0, 44, 0, 152);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(0.6, '#bae6fd');
  sky.addColorStop(1, '#fce7f3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 44, 640, 112);

  // Cordillera Occidental en paralaje
  const mShift = (session.distance * 0.35) % 320;
  ctx.fillStyle = '#40916c';
  ctx.beginPath();
  ctx.moveTo(0, 152);
  for (let mx = -320; mx <= 960; mx += 160) {
    ctx.lineTo(mx - mShift + 80, 92);
    ctx.lineTo(mx - mShift + 160, 152);
  }
  ctx.closePath();
  ctx.fill();

  // Fachadas de Roldanillo pasando al fondo
  const bShift = (session.distance * 1.6) % 240;
  for (let bx = -240; bx <= 720; bx += 120) {
    const x = bx - bShift;
    ctx.fillStyle = (Math.abs(Math.floor(bx / 120)) % 2 === 0) ? '#fff1f2' : '#fef3c7';
    ctx.fillRect(x, 118, 108, 44);
    ctx.fillStyle = '#9e2a2b';
    ctx.fillRect(x - 4, 110, 116, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 14, 128, 18, 16);
    ctx.fillRect(x + 72, 128, 18, 16);
  }

  // Hitos de las calles de Roldanillo
  for (const lm of LANDMARKS) {
    const sx = session.playerX + (lm.dist - session.distance) * 3.1;
    if (sx < -160 || sx > 780) continue;
    // Arco festivo rosa sobre la avenida
    ctx.fillStyle = '#db2777';
    ctx.fillRect(sx - 4, 96, 8, 92);
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.roundRect(sx - 86, 86, 172, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lm.label, sx, 100);
  }

  // === ANDÉN SUPERIOR CON VALLAS PUBLICITARIAS DE PATROCINADORES ===
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 156, 640, 32);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(0, 185, 640, 4);

  for (const bb of session.billboards) {
    const sx = session.playerX + (bb.dist - session.distance) * 3.1;
    if (sx < -120 || sx > 740) continue;
    // Soportes de la valla
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx - 34, 172, 4, 16);
    ctx.fillRect(sx + 30, 172, 4, 16);
    // Valla publicitaria con logo real del patrocinador
    drawSponsorLogoTile(ctx, bb.sponsorKey, sx - 52, 134, 104, 42);
  }

  // === CALZADA DE 4 CARRILES DE ROLDANILLO ===
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 189, 640, 136);
  // Líneas de carriles discontinuas
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  const dashOff = (session.distance * 3.1) % 44;
  for (let laneIdx = 1; laneIdx < LANE_YS.length; laneIdx++) {
    const ly = (LANE_YS[laneIdx - 1] + LANE_YS[laneIdx]) / 2;
    for (let dx = -44; dx < 680; dx += 44) {
      ctx.fillRect(dx - dashOff, ly - 1, 22, 2.5);
    }
  }
  // Borde inferior rosado con banderines
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(0, 323, 640, 5);

  // Línea de META pintada a cuadros en el asfalto
  const finishX = session.playerX + (session.raceLength - session.distance) * 3.1;
  if (finishX > -40 && finishX < 680) {
    for (let cy = 190; cy < 322; cy += 12) {
      ctx.fillStyle = ((cy / 12) % 2 === 0) ? '#ffffff' : '#ec4899';
      ctx.fillRect(finishX, cy, 12, 12);
      ctx.fillStyle = ((cy / 12) % 2 === 0) ? '#ec4899' : '#ffffff';
      ctx.fillRect(finishX + 12, cy, 12, 12);
    }
  }

  // === BACHES Y ESCOMBROS EN LA CARRETERA ===
  for (const hz of session.hazards) {
    const sx = session.playerX + (hz.dist - session.distance) * 3.1;
    if (sx < -40 || sx > 680) continue;
    if (hz.type === 'pothole') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(sx, hz.y + 8, 17, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      // Escombros de obra/cascajo
      ctx.fillStyle = '#9c6644';
      ctx.fillRect(sx - 12, hz.y + 1, 12, 9);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx - 2, hz.y + 3, 14, 9);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(sx - 6, hz.y - 3, 9, 6);
    }
  }

  // === CORREDORES (ORDENADOS POR PROFUNDIDAD Y) ===
  const drawEntities = [];
  for (const r of session.rivals) {
    const rx = session.playerX + (r.dist - session.distance) * 3.1;
    if (rx < -45 || rx > 690) continue;
    drawEntities.push({ y: r.y, kind: 'rival', x: rx, data: r });
  }
  drawEntities.push({ y: session.playerY, kind: 'player', x: session.playerX, data: session });
  drawEntities.sort((a, b) => a.y - b.y);

  for (const ent of drawEntities) {
    if (ent.kind === 'rival') {
      const r = ent.data;
      drawNpcCharacter(
        ctx,
        { id: r.id, shirt: r.shirt, hair: r.hair, roaming: true, vx: 1 },
        ent.x,
        r.y,
        r.walkPhase
      );
      // Dorsal rosa
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ent.x - 5, r.y - 8, 10, 7);
      ctx.fillStyle = '#db2777';
      ctx.fillRect(ent.x - 3, r.y - 6, 6, 3);
    } else {
      // Aro de impulso rítmico bajo los pies si lleva combo activo
      if (session.rhythmCombo >= 1) {
        ctx.strokeStyle = `rgba(244, 114, 182, ${0.45 + 0.35 * Math.sin(time * 0.015)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(ent.x, session.playerY + 14, 22, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawLuciCharacter(ctx, ent.x, session.playerY, {
        walkPhase: session.walkPhase,
        facing: 'right',
        moving: true,
        scale: 1.05
      });
      // Lazo rosa solidario en el dorsal del corredor
      ctx.fillStyle = '#ff4da6';
      ctx.beginPath();
      ctx.arc(ent.x + 2, session.playerY - 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Popups flotantes
  for (const p of session.popups) {
    ctx.fillStyle = p.color;
    ctx.font = 'bold 11.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x, p.y);
  }

  // === FRANJA INFERIOR: BARRA DE RITMO RESPIRACIÓN/PASO + CINTA DE PATROCINADORES ===
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 328, 640, 52);

  // Barra rítmica Respiración / Paso (izquierda-centro)
  const barX = 14;
  const barY = 335;
  const barW = 250;
  const barH = 22;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 8);
  ctx.fill();
  ctx.strokeStyle = session.beatFlashTimer > 0 ? session.lastBeatColor : '#f472b6';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Zona óptima ROSA (0.68..0.98)
  const optX = barX + barW * 0.68;
  const optW = barW * 0.30;
  ctx.fillStyle = 'rgba(236, 72, 153, 0.52)';
  ctx.fillRect(optX, barY + 2, optW, barH - 4);
  ctx.fillStyle = '#fdf2f8';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PASO/RESP.', optX + optW / 2, barY + 14);

  // Etiqueta izquierda del compás
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('🫁 INHALA → EXHALA', barX + 8, barY + 14);

  // Indicador móvil del pulso
  const cursorX = barX + session.breathPhase * (barW - 8) + 4;
  ctx.fillStyle = session.breathPhase >= 0.68 ? '#4ade80' : '#ffd166';
  ctx.beginPath();
  ctx.roundRect(cursorX - 4, barY - 2, 8, barH + 4, 4);
  ctx.fill();

  ctx.fillStyle = session.beatFlashTimer > 0 ? session.lastBeatColor : '#fbcfe8';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    session.beatFlashTimer > 0
      ? session.lastBeatFeedback
      : '[Espacio / E / Acción] Sincronizar paso • Combo x' + session.rhythmCombo,
    barX + 2,
    371
  );

  // Mini logos de los 5 patrocinadores oficiales en la esquina inferior derecha
  let spX = 278;
  for (const key of SPONSOR_KEYS) {
    drawSponsorLogoTile(ctx, key, spX, 333, 68, 40);
    spX += 71;
  }

  // === HUD SUPERIOR CON NOMBRE "EL RETO ROSA" EN FUENTE COLOR ROSA ===
  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  ctx.fillRect(0, 0, 640, 46);
  ctx.fillStyle = '#ff4da6';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('🎗️ EL RETO ROSA', 12, 19);

  const pct = Math.min(100, Math.round((session.distance / session.raceLength) * 100));
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  const rankBadge = session.rank === 1 ? '🥇 1°' : session.rank === 2 ? '🥈 2°' : session.rank === 3 ? '🥉 3°' : `#${session.rank}`;
  ctx.fillText(`Pos: ${rankBadge}  |  Meta: ${pct}%  |  Vel: ${Math.round(session.speed)}  |  ⏱️ ${session.elapsed.toFixed(1)}s`, 628, 19);

  ctx.fillStyle = '#fbcfe8';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(session.feedback.slice(0, 92), 12, 37);

  // === CEREMONIA DE PODIO AL FINALIZAR ===
  if (session.ended) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(0, 46, 640, 334);

    // Confeti animado
    for (const cf of session.confetti) {
      ctx.fillStyle = cf.color;
      ctx.fillRect(cf.x, cf.y, 6, 4);
    }

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.roundRect(76, 66, 488, 252, 14);
    ctx.fill();
    ctx.strokeStyle = '#ff4da6';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ff4da6';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🎗️ PODIO OFICIAL — EL RETO ROSA 🎗️', 320, 96);

    const medalLabel =
      session.medal === 'gold'
        ? '🥇 ¡MEDALLA DE ORO — 1° LUGAR!'
        : session.medal === 'silver'
        ? '🥈 ¡MEDALLA DE PLATA — 2° LUGAR!'
        : session.medal === 'bronze'
        ? '🥉 ¡MEDALLA DE BRONCE — 3° LUGAR!'
        : `🎗️ ${session.rank}° LUGAR — ¡CORRISTE POR UNA GRAN CAUSA!`;
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(medalLabel, 320, 120);

    // 3 escalones del podio (2° izquierda, 1° centro, 3° derecha)
    const steps = [
      { pos: 2, x: 175, h: 48, col: '#cbd5e1', lbl: '🥈 2°' },
      { pos: 1, x: 270, h: 68, col: '#facc15', lbl: '🥇 1°' },
      { pos: 3, x: 365, h: 36, col: '#d97706', lbl: '🥉 3°' }
    ];
    for (const st of steps) {
      ctx.fillStyle = st.col;
      ctx.fillRect(st.x, 246 - st.h, 88, st.h);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(st.x, 246 - st.h, 88, st.h);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(st.lbl, st.x + 44, 246 - st.h + 22);

      if (session.rank === st.pos) {
        drawLuciCharacter(ctx, st.x + 44, 232 - st.h, {
          walkPhase: 0,
          facing: 'down',
          moving: false,
          scale: 0.95
        });
      } else {
        drawNpcCharacter(
          ctx,
          { id: `pod_${st.pos}`, shirt: '#ec4899', hair: '#292524', roaming: false },
          st.x + 44,
          232 - st.h,
          0
        );
      }
    }

    // Juliana organizadora celebrando al lado del podio
    drawNpcCharacter(
      ctx,
      { id: 'juliana_reto_rosa', shirt: '#ec4899', hair: '#111111', roaming: false },
      128,
      230,
      time * 0.004
    );

    ctx.fillStyle = '#fbcfe8';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText(
      `Tiempo: ${session.elapsed.toFixed(1)}s • Ritmos perfectos: ${session.perfectBeats} • Combo máx: x${session.maxCombo}`,
      320,
      268
    );
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('Patrocinan: FOPSAS • Hostel Home • CellTech • JVC El Gran Limonar • Fundación I Love Rolda', 320, 288);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('Pulsa [Espacio / E / Acción] para continuar', 320, 307);
  }

  ctx.restore();
}
