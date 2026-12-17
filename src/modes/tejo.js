import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';
import { musicEngine } from '../engine/music.js';

function playTejoSound(kind) {
  try {
    if (musicEngine.muted) return;
    const ctx = musicEngine.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;

    if (kind === 'mecha' || kind === 'monona') {
      // Explosión de pólvora de la mecha (buffer reutilizable)
      const buf = musicEngine._getNoiseBuffer();
      if (!buf) return;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.onended = () => {
        try { noise.disconnect(); gain.disconnect(); } catch {}
      };
      noise.start(now, 0, 0.25);
    } else if (kind === 'bocin') {
      // Campaneo metálico del bocín
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.2);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch {}
      };
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (kind === 'thud') {
      // Golpe sordo del tejo clavándose en la greda húmeda
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch {}
      };
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (_) {
    // Ignorar si el navegador bloquea audio sin gesto previo
  }
}

export function createTejoSession(building) {
  return {
    building,
    score: 0,
    goalScore: 15,
    throwsCount: 0,
    angleDeg: 42, // Ángulo de lanzamiento (24° a 64°)
    power: 72, // Fuerza oscilante (25 a 100)
    powerDir: 1,
    state: 'intro', // 'intro' | 'aiming' | 'flying' | 'result' | 'won'
    timer: 0,
    cheerTimer: 0,
    flashTimer: 0,
    hitRects: [],
    lastCallout: '🇨🇴 El Tejo es el Deporte Nacional de Colombia, una joya cultural aún poco conocida por los turistas.',
    tejo: { x: 105, y: 272, vx: 0, vy: 0, spin: 0 },
    trail: [],
    bocin: { x: 505, y: 274, r: 22 },
    mechas: [
      { id: 0, x: 486, y: 266, hit: false },
      { id: 1, x: 524, y: 266, hit: false },
      { id: 2, x: 505, y: 254, hit: false },
      { id: 3, x: 505, y: 292, hit: false }
    ],
    clayMarks: [],
    sparks: [],
    shockwaves: [],
    popups: []
  };
}

export function handleTejoPointer(session, canvas, clientX, clientY) {
  if (!session || !canvas) return;
  if (session.state === 'intro') {
    session.state = 'aiming';
    session.lastCallout = '🎯 Apunta con ▲/▼ (W/S) y pulsa ESPACIO / A o toca la cancha para lanzar el tejo';
    return;
  }

  if (session.state === 'aiming') {
    const rad = (session.angleDeg * Math.PI) / 180;
    const spd = 330 + session.power * 3.15;
    session.tejo.x = 105;
    session.tejo.y = 272;
    session.tejo.vx = Math.cos(rad) * spd;
    session.tejo.vy = -Math.sin(rad) * spd;
    session.tejo.spin = 0;
    session.trail = [];
    session.state = 'flying';
    session.throwsCount += 1;
  }
}

export function updateTejoSession(session, input, dt) {
  if (session.cheerTimer > 0) session.cheerTimer = Math.max(0, session.cheerTimer - dt);
  if (session.flashTimer > 0) session.flashTimer = Math.max(0, session.flashTimer - dt);

  // Actualizar chispas y polvo de greda
  for (const sp of session.sparks) {
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += (sp.gravity ?? 260) * dt;
    sp.life -= dt;
  }
  session.sparks = session.sparks.filter((sp) => sp.life > 0);

  for (const sw of session.shockwaves) {
    sw.r += sw.speed * dt;
    sw.life -= dt;
  }
  session.shockwaves = session.shockwaves.filter((sw) => sw.life > 0);

  for (const p of session.popups) {
    p.y -= 28 * dt;
    p.life -= dt;
  }
  session.popups = session.popups.filter((p) => p.life > 0);

  if (session.state === 'won') {
    session.timer -= dt;
    if (session.timer <= 0) {
      return { won: true, exited: false, score: session.score };
    }
    return { won: false, exited: false };
  }

  if (session.state === 'intro') {
    if (input.jumpPressed || input.actionPressed || input.grabPressed) {
      session.state = 'aiming';
      session.lastCallout = '🎯 Apunta con ▲/▼ (W/S) y pulsa ESPACIO / A o toca la cancha para lanzar el tejo';
    }
    return { won: false, exited: false };
  }

  if (session.state === 'aiming') {
    // Ajustar ángulo con W/S o Arriba/Abajo
    session.angleDeg = Math.max(24, Math.min(64, session.angleDeg - input.y * 38 * dt));
    // Oscilar barra de potencia
    session.power += session.powerDir * 78 * dt;
    if (session.power >= 100) {
      session.power = 100;
      session.powerDir = -1;
    } else if (session.power <= 25) {
      session.power = 25;
      session.powerDir = 1;
    }

    if (input.jumpPressed || input.actionPressed || input.grabPressed) {
      const rad = (session.angleDeg * Math.PI) / 180;
      const spd = 330 + session.power * 3.15;
      session.tejo.x = 105;
      session.tejo.y = 272;
      session.tejo.vx = Math.cos(rad) * spd;
      session.tejo.vy = -Math.sin(rad) * spd;
      session.tejo.spin = 0;
      session.trail = [];
      session.state = 'flying';
      session.throwsCount += 1;
    }
  } else if (session.state === 'flying') {
    session.tejo.x += session.tejo.vx * dt;
    session.tejo.y += session.tejo.vy * dt;
    session.tejo.vy += 580 * dt;
    session.tejo.spin += dt * 16;

    session.trail.push({ x: session.tejo.x, y: session.tejo.y });
    if (session.trail.length > 14) session.trail.shift();

    // Verificar llegada a la Caja de Greda
    if (
      (session.tejo.x >= 450 && session.tejo.y >= 242) ||
      session.tejo.y >= 325 ||
      session.tejo.x >= 575
    ) {
      const tx = session.tejo.x;
      const ty = session.tejo.y;
      const distBocin = Math.hypot(tx - session.bocin.x, ty - session.bocin.y);

      // Registrar marca del tejo en la greda si cayó dentro del cajón
      if (tx >= 448 && tx <= 566 && ty >= 228 && ty <= 316) {
        session.clayMarks.push({ x: tx, y: ty, scorched: false });
        if (session.clayMarks.length > 10) session.clayMarks.shift();
      }

      // ¿Golpeó alguna mecha?
      let hitMecha = null;
      for (const m of session.mechas) {
        if (!m.hit && Math.hypot(tx - m.x, ty - m.y) < 22) {
          hitMecha = m;
          break;
        }
      }

      if (hitMecha && distBocin < 24) {
        hitMecha.hit = true;
        if (session.clayMarks.length) session.clayMarks[session.clayMarks.length - 1].scorched = true;
        session.score += 9;
        session.cheerTimer = 1.6;
        session.flashTimer = 0.25;
        session.lastCallout = '💥🏆 ¡MOÑONA HISTÓRICA! (Mecha + Embocinada: +9 Puntos)';
        playTejoSound('monona');
        spawnSparks(session, tx, ty, 32, true);
        session.shockwaves.push({ x: tx, y: ty, r: 8, speed: 150, life: 0.45, color: '#ffbe0b' });
        session.popups.push({ x: tx, y: ty - 18, text: '💥 +9 ¡MOÑONA!', color: '#fde047', life: 1.4 });
      } else if (distBocin < 18) {
        session.score += 6;
        session.cheerTimer = 1.2;
        session.lastCallout = '🎯 ¡EMBOCINADA LIMPIA EN EL BOCÍN! (+6 Puntos)';
        playTejoSound('bocin');
        spawnSparks(session, tx, ty, 16, false);
        session.shockwaves.push({ x: tx, y: ty, r: 6, speed: 110, life: 0.35, color: '#38bdf8' });
        session.popups.push({ x: tx, y: ty - 18, text: '🎯 +6 ¡EMBOCINADA!', color: '#38bdf8', life: 1.3 });
      } else if (hitMecha || distBocin < 30) {
        if (hitMecha) hitMecha.hit = true;
        if (session.clayMarks.length) session.clayMarks[session.clayMarks.length - 1].scorched = true;
        session.score += 3;
        session.cheerTimer = 1.0;
        session.flashTimer = 0.18;
        session.lastCallout = '💥 ¡MECHA EXPLOTADA! Pólvora pura (+3 Puntos)';
        playTejoSound('mecha');
        spawnSparks(session, tx, ty, 24, true);
        session.shockwaves.push({ x: tx, y: ty, r: 7, speed: 135, life: 0.38, color: '#fb7185' });
        session.popups.push({ x: tx, y: ty - 18, text: '💥 +3 ¡MECHA!', color: '#fb923c', life: 1.2 });
      } else if (distBocin < 52) {
        session.score += 2;
        session.cheerTimer = 0.6;
        session.lastCallout = '👏 ¡MANO! Quedó cerquita del bocín (+2 Puntos)';
        playTejoSound('bocin');
        spawnClayDust(session, tx, ty, 10);
        session.popups.push({ x: tx, y: ty - 16, text: '👏 +2 MANO', color: '#86efac', life: 1.1 });
      } else {
        session.score += 1;
        session.lastCallout = '🧱 Cayó en la greda (+1 Punto) — ¡Ajusta fuerza/ángulo!';
        playTejoSound('thud');
        spawnClayDust(session, tx, ty, 8);
        session.popups.push({ x: tx, y: ty - 14, text: '+1 Greda', color: '#e2e8f0', life: 1.0 });
      }

      // Si todas las mechas explotaron, reponerlas
      if (session.mechas.every((m) => m.hit)) {
        session.mechas.forEach((m) => (m.hit = false));
      }

      if (session.score >= session.goalScore) {
        session.state = 'won';
        session.timer = 1.5;
        session.cheerTimer = 2.0;
        session.lastCallout = `🏆 ¡CAMPEONA DE TEJO EN ROLDA! (${session.score}/${session.goalScore} pts)`;
      } else {
        session.state = 'result';
        session.timer = 0.9;
      }
    }
  } else if (session.state === 'result') {
    session.timer -= dt;
    if (session.timer <= 0) {
      session.state = 'aiming';
      session.tejo.x = 105;
      session.tejo.y = 272;
      session.trail = [];
    }
  }

  return { won: false, exited: false };
}

function spawnSparks(session, x, y, count, withSmoke = false) {
  const palette = ['#fde047', '#ffbe0b', '#fb7185', '#f97316', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 45 + Math.random() * 175;
    session.sparks.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 70,
      life: 0.35 + Math.random() * 0.4,
      size: 2.2 + Math.random() * 2.5,
      gravity: 280,
      color: palette[i % palette.length]
    });
  }
  if (withSmoke) {
    for (let i = 0; i < 8; i++) {
      session.sparks.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 35,
        vy: -30 - Math.random() * 45,
        life: 0.55 + Math.random() * 0.3,
        size: 6 + Math.random() * 5,
        gravity: -15,
        color: 'rgba(226, 232, 240, 0.55)'
      });
    }
  }
}

function spawnClayDust(session, x, y, count) {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI + Math.random() * Math.PI;
    const spd = 20 + Math.random() * 65;
    session.sparks.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 20,
      life: 0.3 + Math.random() * 0.25,
      size: 2.8 + Math.random() * 2.2,
      gravity: 210,
      color: i % 2 === 0 ? '#a47148' : '#d4a373'
    });
  }
}

function drawSpectatorsAndBg(ctx, session, time) {
  // 1. Cielo de atardecer vallecaucano visible por la enramada abierta
  const sky = ctx.createLinearGradient(0, 42, 0, 215);
  sky.addColorStop(0, '#1d3557');
  sky.addColorStop(0.32, '#457b9d');
  sky.addColorStop(0.68, '#f4a261');
  sky.addColorStop(1, '#fde68a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 42, 640, 178);

  // Sol cálido cayendo tras la Cordillera Occidental
  const sunGlow = ctx.createRadialGradient(185, 148, 6, 185, 148, 58);
  sunGlow.addColorStop(0, 'rgba(255, 250, 205, 0.95)');
  sunGlow.addColorStop(0.4, 'rgba(251, 191, 36, 0.45)');
  sunGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(185, 148, 58, 0, Math.PI * 2);
  ctx.fill();

  // Nubes suaves rosadas/doradas
  ctx.fillStyle = 'rgba(255, 241, 218, 0.55)';
  const cloudDrift = (time * 0.004) % 700;
  for (const [cx, cy, r] of [[90, 96, 16], [290, 88, 19], [485, 102, 15]]) {
    const x = ((cx + cloudDrift) % 690) - 35;
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.9, cy - 3, r * 0.8, 0, Math.PI * 2);
    ctx.arc(x + r * 1.6, cy + 2, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parapente lejano planeando sobre Roldanillo
  const pgX = 70 + ((time * 0.011) % 500);
  const pgY = 104 + Math.sin(time * 0.0028) * 5;
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(pgX, pgY, 7, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.5)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(pgX - 5, pgY);
  ctx.lineTo(pgX, pgY + 7);
  ctx.lineTo(pgX + 5, pgY);
  ctx.stroke();

  // Montañas de la Cordillera Occidental (2 planos con profundidad)
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(0, 195);
  ctx.lineTo(75, 140);
  ctx.lineTo(165, 162);
  ctx.lineTo(270, 126);
  ctx.lineTo(395, 158);
  ctx.lineTo(520, 132);
  ctx.lineTo(640, 160);
  ctx.lineTo(640, 215);
  ctx.lineTo(0, 215);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#40916c';
  ctx.beginPath();
  ctx.moveTo(0, 205);
  ctx.lineTo(110, 166);
  ctx.lineTo(220, 184);
  ctx.lineTo(355, 154);
  ctx.lineTo(485, 180);
  ctx.lineTo(640, 164);
  ctx.lineTo(640, 220);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();

  // 2. Muro bajo colonial / ladrillo a la vista del fondo de la cancha
  const wallGrad = ctx.createLinearGradient(0, 186, 0, 272);
  wallGrad.addColorStop(0, '#8d4b32');
  wallGrad.addColorStop(1, '#5e3023');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 186, 640, 88);

  // Textura sutil de ladrillos
  ctx.strokeStyle = 'rgba(40, 18, 10, 0.28)';
  ctx.lineWidth = 1;
  for (let row = 0; row < 6; row++) {
    const ry = 194 + row * 13;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(640, ry);
    ctx.stroke();
    const shift = (row % 2) * 18;
    for (let bx = shift; bx < 640; bx += 36) {
      ctx.beginPath();
      ctx.moveTo(bx, ry - 13);
      ctx.lineTo(bx, ry);
      ctx.stroke();
    }
  }
  // Cornisa crema superior del muro
  ctx.fillStyle = '#e6ccb2';
  ctx.fillRect(0, 182, 640, 7);

  // 3. Columnas de Guadua (estructura típica del Valle del Cauca)
  for (const gx of [18, 178, 376, 608]) {
    const gGrad = ctx.createLinearGradient(gx, 0, gx + 14, 0);
    gGrad.addColorStop(0, '#8c6d3f');
    gGrad.addColorStop(0.45, '#d4a359');
    gGrad.addColorStop(1, '#6f4e22');
    ctx.fillStyle = gGrad;
    ctx.fillRect(gx, 52, 13, 232);
    // Nudos de la guadua
    ctx.fillStyle = '#4a3214';
    for (let ny = 86; ny < 275; ny += 38) {
      ctx.fillRect(gx - 1, ny, 15, 2.5);
    }
  }

  // 4. Tablero de tiza tradicional en el muro del fondo
  ctx.fillStyle = '#582f0e';
  ctx.beginPath();
  ctx.roundRect(216, 126, 136, 74, 5);
  ctx.fill();
  ctx.fillStyle = '#1b4332';
  ctx.fillRect(222, 132, 124, 62);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TURMEQUÉ • ROLDA', 284, 146);
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(230, 151);
  ctx.lineTo(338, 151);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`PTS: ${session.score} / ${session.goalScore}`, 284, 169);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '8px monospace';
  ctx.fillText('Mecha 3 • Bocín 6 • Moñona 9', 284, 185);

  // Letrero rústico decorativo izquierdo ("CLUB DE TEJO I LOVE ROLDA")
  ctx.fillStyle = '#fefae0';
  ctx.strokeStyle = '#9e2a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(46, 194, 114, 34, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9e2a2b';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CANCHA DE TEJO', 103, 208);
  ctx.fillStyle = '#1d3557';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('💛 I LOVE ROLDA', 103, 220);

  // 5. Espectadores locales animando detrás de la baranda de madera
  const cheering = session.cheerTimer > 0;
  const cheerBounce = cheering ? Math.abs(Math.sin(time * 0.02)) * 5 : 0;
  drawNpcCharacter(
    ctx,
    { id: 'spec_1', shirt: '#e63946', hair: '#2b1b17', roaming: false },
    238,
    248 - cheerBounce,
    cheering ? time * 0.015 : 0
  );
  drawNpcCharacter(
    ctx,
    { id: 'spec_2', gender: 'F', shirt: '#f59e0b', hair: '#3b2416', roaming: false },
    286,
    248 - (cheering ? Math.abs(Math.cos(time * 0.02)) * 5 : 0),
    cheering ? time * 0.015 : 0
  );
  drawNpcCharacter(
    ctx,
    { id: 'spec_3', shirt: '#0077b6', hair: '#141414', roaming: false },
    334,
    248 - cheerBounce * 0.8,
    cheering ? time * 0.015 : 0
  );
  if (cheering) {
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('¡BRAVO! 👏', 286, 206);
  }

  // Baranda baja de madera separando al público de la cancha
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(190, 252, 188, 6);
  ctx.fillStyle = '#582f0e';
  for (let px = 200; px <= 370; px += 34) {
    ctx.fillRect(px, 252, 5, 24);
  }

  // 6. Techo de enramada (tejas/viga superior) + banderines + guirnalda de bombillos cálidos
  ctx.fillStyle = '#3d2314';
  ctx.fillRect(0, 42, 640, 14);
  ctx.fillStyle = '#9c6644';
  ctx.fillRect(0, 54, 640, 4);

  // Cable de banderines y bombillos con curva suave
  const flagCols = ['#ffbe0b', '#0077b6', '#e63946', '#52b788', '#fb8500'];
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.quadraticCurveTo(320, 78, 640, 58);
  ctx.stroke();

  for (let i = 0; i < 20; i++) {
    const tNorm = (i + 0.5) / 20;
    const fx = tNorm * 640;
    const sag = 4 * tNorm * (1 - tNorm) * 18;
    const fy = 58 + sag;

    // Banderín triangular
    ctx.fillStyle = flagCols[i % flagCols.length];
    ctx.beginPath();
    ctx.moveTo(fx - 10, fy);
    ctx.lineTo(fx, fy + 16);
    ctx.lineTo(fx + 10, fy);
    ctx.closePath();
    ctx.fill();

    // Bombillo cálido cada 2 banderines
    if (i % 2 === 0) {
      const flicker = 0.85 + 0.15 * Math.sin(time * 0.005 + i);
      ctx.fillStyle = `rgba(254, 240, 138, ${0.26 * flicker})`;
      ctx.beginPath();
      ctx.arc(fx, fy + 3, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(fx, fy + 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCourtAndClayBox(ctx, session, time) {
  // 1. Piso de la cancha en perspectiva (con textura de tierra pisada y cemento lateral)
  const floorGrad = ctx.createLinearGradient(0, 272, 0, 380);
  floorGrad.addColorStop(0, '#5c5552');
  floorGrad.addColorStop(0.25, '#6c645e');
  floorGrad.addColorStop(1, '#3d3835');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 272, 640, 108);

  // Pasillo / carril central de tierra apisonada (más cálido y texturizado)
  const laneGrad = ctx.createLinearGradient(0, 286, 0, 356);
  laneGrad.addColorStop(0, '#a68a64');
  laneGrad.addColorStop(0.5, '#937452');
  laneGrad.addColorStop(1, '#7f5539');
  ctx.fillStyle = laneGrad;
  ctx.beginPath();
  ctx.moveTo(42, 288);
  ctx.lineTo(590, 288);
  ctx.lineTo(628, 354);
  ctx.lineTo(14, 354);
  ctx.closePath();
  ctx.fill();

  // Bordes de madera / rieles de la pista de tejo
  ctx.strokeStyle = '#582f0e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(42, 288);
  ctx.lineTo(590, 288);
  ctx.moveTo(14, 354);
  ctx.lineTo(628, 354);
  ctx.stroke();

  // Tabla / Línea blanca de lanzamiento junto a Luci
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(114, 289, 7, 64);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(116, 289, 3, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LÍNEA', 117, 366);

  // Marcas sutiles de distancia en la cancha
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  for (const [mx, lbl] of [[220, '6m'], [320, '12m'], [412, '18m']]) {
    ctx.beginPath();
    ctx.moveTo(mx, 290);
    ctx.lineTo(mx - 8, 352);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 248, 220, 0.65)';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(lbl, mx - 4, 366);
  }
  ctx.setLineDash([]);

  // Luz cálida de reflector apuntando a la caja de greda
  const spotGrad = ctx.createRadialGradient(505, 265, 12, 505, 265, 115);
  spotGrad.addColorStop(0, 'rgba(254, 243, 199, 0.24)');
  spotGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
  ctx.fillStyle = spotGrad;
  ctx.beginPath();
  ctx.arc(505, 265, 115, 0, Math.PI * 2);
  ctx.fill();

  // 2. TABLERO PROTECTOR TRASERO DE MADERA Y CAUCHO (detrás del cajón)
  ctx.fillStyle = '#2b1b12';
  ctx.beginPath();
  ctx.roundRect(458, 166, 136, 152, 6);
  ctx.fill();
  // Tablas verticales del tablero protector
  for (let px = 464; px < 588; px += 18) {
    ctx.fillStyle = px % 36 === 0 ? '#5c3419' : '#6b3e1f';
    ctx.fillRect(px, 171, 16, 138);
  }
  // Borde metálico protector superior con título "CAJÓN DE GREDA"
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(458, 166, 136, 20);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('⚡ CAJÓN DE GREDA ⚡', 526, 179);

  // Sombra proyectada por el cajón en el piso
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.moveTo(432, 324);
  ctx.lineTo(578, 324);
  ctx.lineTo(592, 338);
  ctx.lineTo(442, 338);
  ctx.closePath();
  ctx.fill();

  // 3. ESTRUCTURA 3D DE MADERA DEL CAJÓN DE GREDA
  // Panel lateral derecho (profundidad 3D)
  ctx.fillStyle = '#432818';
  ctx.beginPath();
  ctx.moveTo(574, 212);
  ctx.lineTo(592, 224);
  ctx.lineTo(584, 326);
  ctx.lineTo(564, 326);
  ctx.closePath();
  ctx.fill();

  // Marco frontal / costado izquierdo robusto de madera
  const woodGrad = ctx.createLinearGradient(432, 212, 578, 326);
  woodGrad.addColorStop(0, '#7f4f24');
  woodGrad.addColorStop(0.5, '#6c3f1a');
  woodGrad.addColorStop(1, '#4a2810');
  ctx.fillStyle = woodGrad;
  ctx.beginPath();
  ctx.moveTo(432, 326);
  ctx.lineTo(460, 212);
  ctx.lineTo(578, 212);
  ctx.lineTo(566, 326);
  ctx.closePath();
  ctx.fill();

  // Borde grueso biselado del cajón
  ctx.strokeStyle = '#b07d4f';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Base frontal de madera con tablón horizontal
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(432, 316, 136, 13);
  ctx.strokeStyle = '#3b1f0b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(432, 316, 136, 13);

  // Herrajes metálicos y pernos en las 4 esquinas del cajón
  for (const [bx, by] of [[462, 216], [572, 216], [438, 319], [560, 319]]) {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(bx - 5, by - 4, 10, 8);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. LECHO DE GREDA HÚMEDA INCLINADA (superficie moldeada realista)
  const clayGrad = ctx.createLinearGradient(460, 222, 555, 314);
  clayGrad.addColorStop(0, '#b07d56');
  clayGrad.addColorStop(0.45, '#8c5a3c');
  clayGrad.addColorStop(1, '#6b4226');
  ctx.fillStyle = clayGrad;
  ctx.beginPath();
  ctx.moveTo(444, 314);
  ctx.lineTo(468, 222);
  ctx.lineTo(568, 222);
  ctx.lineTo(556, 314);
  ctx.closePath();
  ctx.fill();

  // Sombra interior del borde del cajón sobre la greda
  ctx.strokeStyle = 'rgba(38, 18, 8, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Textura húmeda de espátula en la greda
  ctx.strokeStyle = 'rgba(255, 225, 195, 0.14)';
  ctx.lineWidth = 1.5;
  for (let cy = 236; cy < 308; cy += 14) {
    ctx.beginPath();
    ctx.moveTo(470 - (cy - 222) * 0.22, cy);
    ctx.quadraticCurveTo(510, cy + 4, 560 - (cy - 222) * 0.08, cy - 1);
    ctx.stroke();
  }

  // Huellas de impactos previos en la greda
  for (const mark of session.clayMarks || []) {
    ctx.fillStyle = mark.scorched ? 'rgba(15, 23, 42, 0.55)' : 'rgba(58, 30, 14, 0.45)';
    ctx.beginPath();
    ctx.ellipse(mark.x, mark.y, 7.5, 4.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. BOCÍN METÁLICO 3D EN EL CENTRO DE LA GREDA
  // Hueco interno oscuro del bocín
  ctx.fillStyle = 'rgba(30, 15, 6, 0.62)';
  ctx.beginPath();
  ctx.ellipse(session.bocin.x, session.bocin.y, session.bocin.r - 2, (session.bocin.r - 2) * 0.72, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Aro de acero grueso con brillo metálico
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(session.bocin.x, session.bocin.y + 1.5, session.bocin.r, session.bocin.r * 0.72, -0.15, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(session.bocin.x, session.bocin.y, session.bocin.r, session.bocin.r * 0.72, -0.15, 0, Math.PI * 2);
  ctx.stroke();

  // Reflejo metálico sutil
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(session.bocin.x, session.bocin.y, session.bocin.r, session.bocin.r * 0.72, -0.15, Math.PI * 1.1, Math.PI * 1.75);
  ctx.stroke();

  // 6. LAS 4 MECHAS (papeletas triangulares de pólvora dobladas con detalle)
  for (const m of session.mechas) {
    if (m.hit) {
      // Marca de pólvora quemada
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 6, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    const pulse = 0.8 + 0.2 * Math.sin(time * 0.006 + m.id);
    // Sombra de la mecha
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(m.x + 1, m.y + 4.5, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Papeleta roja/amarilla doblada
    ctx.fillStyle = m.id % 2 === 0 ? '#e63946' : '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(m.x - 7.5, m.y + 4.5);
    ctx.lineTo(m.x, m.y - 7.5);
    ctx.lineTo(m.x + 7.5, m.y + 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Doblez blanco central característico
    ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
    ctx.beginPath();
    ctx.moveTo(m.x - 3, m.y + 2.5);
    ctx.lineTo(m.x, m.y - 3);
    ctx.lineTo(m.x + 3, m.y + 2.5);
    ctx.closePath();
    ctx.fill();
  }
}

export function renderTejoSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const offsetX = (w - 640 * scale) / 2;
  const offsetY = (h - 380 * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // 1. Fondo panorámico, enramada de guadua, tablero y público
  drawSpectatorsAndBg(ctx, session, time);

  // 2. Cancha en perspectiva y Cajón de Greda 3D detallado
  drawCourtAndClayBox(ctx, session, time);

  // 3. Guía punteada luminosa de parábola mientras apunta
  if (session.state === 'aiming') {
    const rad = (session.angleDeg * Math.PI) / 180;
    const spd = 330 + session.power * 3.15;
    const vx = Math.cos(rad) * spd;
    const vy = -Math.sin(rad) * spd;
    for (let i = 1; i <= 12; i++) {
      const tStep = i * 0.06;
      const px = 105 + vx * tStep;
      const py = 272 + vy * tStep + 0.5 * 580 * tStep * tStep;
      const alpha = Math.max(0.18, 0.9 - i * 0.06);
      const r = Math.max(1.8, 3.8 - i * 0.16);
      ctx.fillStyle = `rgba(255, 209, 102, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Jugador personalizado en la línea de lanzamiento
  drawLuciCharacter(ctx, 84, 304, {
    walkPhase: time * 0.006,
    facing: 'right',
    moving: session.state === 'flying',
    carrying: session.state === 'aiming',
    scale: 1.28
  });

  // 5. Estela y Tejo metálico 3D con brillo y giro
  if (session.state === 'flying' && session.trail.length > 1) {
    for (let i = 0; i < session.trail.length; i++) {
      const pt = session.trail[i];
      const frac = (i + 1) / session.trail.length;
      ctx.fillStyle = `rgba(255, 209, 102, ${frac * 0.45})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2 + frac * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(session.tejo.x, session.tejo.y);
  ctx.rotate(session.state === 'flying' ? Math.sin(session.tejo.spin) * 0.25 : 0);
  // Base biselada del tejo de acero
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.ellipse(0, 2, 9.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const tejoGrad = ctx.createLinearGradient(-9, -4, 9, 4);
  tejoGrad.addColorStop(0, '#e2e8f0');
  tejoGrad.addColorStop(0.5, '#94a3b8');
  tejoGrad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = tejoGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // 6. Ondas de choque, chispas de pólvora y popups flotantes
  for (const sw of session.shockwaves) {
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = Math.max(0, sw.life * 2.2);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  for (const sp of session.sparks) {
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.size || 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of session.popups) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.font = 'bold 12.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x + 1, p.y + 1);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }

  // Destello breve de explosión de pólvora
  if (session.flashTimer > 0) {
    ctx.fillStyle = `rgba(255, 240, 160, ${session.flashTimer * 1.1})`;
    ctx.fillRect(0, 42, 640, 338);
  }

  // 7. Medidor estilizado de Fuerza y Ángulo (marco de madera y bronce)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect(14, 92, 58, 162, 9);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(session.angleDeg)}°`, 43, 108);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 7.5px monospace';
  ctx.fillText('FUERZA', 43, 118);

  // Canal de potencia
  ctx.fillStyle = '#0b132b';
  ctx.beginPath();
  ctx.roundRect(33, 123, 20, 120, 4);
  ctx.fill();
  // Zona verde óptima de Moñona/Mecha (66..84)
  ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
  ctx.fillRect(35, 123 + (100 - 84) * 1.2, 16, 18 * 1.2);
  // Barra activa
  const barH = (session.power / 100) * 120;
  const inSweetSpot = session.power >= 65 && session.power <= 84;
  ctx.fillStyle = inSweetSpot ? '#22c55e' : '#f59e0b';
  ctx.fillRect(35, 243 - barH, 16, barH);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(33, 123, 20, 120);

  // 8. Encabezado HUD superior
  ctx.fillStyle = 'rgba(13, 27, 42, 0.94)';
  ctx.fillRect(0, 0, 640, 44);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 42, 640, 2);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `💥 CANCHA DE TEJO ROLDA | Puntos: ${session.score}/${session.goalScore} | Tiros: ${session.throwsCount} | Mecha=3 Bocín=6 Moñona=9`,
    12,
    18
  );
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '10px monospace';
  ctx.fillText(session.lastCallout, 12, 34);

  // 9. Tarjeta cultural inicial sobre el Tejo como Deporte Nacional poco conocido por turistas
  if (session.state === 'intro') {
    ctx.fillStyle = 'rgba(11, 19, 43, 0.92)';
    ctx.beginPath();
    ctx.roundRect(66, 78, 508, 224, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('🇨🇴💥 EL TEJO — DEPORTE NACIONAL DE COLOMBIA', 320, 110);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '11.5px sans-serif';
    ctx.fillText('El tejo (o turmequé) es oficialmente el Deporte Nacional de Colombia desde el año 2000', 320, 140);
    ctx.fillText('y nace de una tradición ancestral muisca viva en las canchas populares de Roldanillo.', 320, 160);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('Pese a su enorme valor patrimonial, sigue siendo muy poco conocido entre los turistas:', 320, 188);
    ctx.fillText('¡darlo a conocer fortalece la identidad cultural y el turismo comunitario!', 320, 206);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10.5px monospace';
    ctx.fillText('🎯 Apunta con ▲/▼ y lanza en la zona verde: Mecha +3 • Bocín +6 • Moñona +9', 320, 234);

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.roundRect(195, 250, 250, 36, 10);
    ctx.fill();
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('💥 ¡A JUGAR TEJO! [A / Tocar]', 320, 273);
  }

  ctx.restore();
}
