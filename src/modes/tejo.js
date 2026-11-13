import { drawLuciCharacter } from '../engine/characters.js';

function playTejoSound(kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!playTejoSound.ctx) playTejoSound.ctx = new AudioCtx();
    const ctx = playTejoSound.ctx;
    const now = ctx.currentTime;

    if (kind === 'mecha' || kind === 'monona') {
      // Explosión de pólvora de la mecha
      const bufferSize = ctx.sampleRate * 0.22;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.06));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } else if (kind === 'bocin') {
      // Campaneo metálico del bocín
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.18);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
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
    angleDeg: 42, // Ángulo de lanzamiento (25° a 65°)
    power: 72, // Fuerza oscilante (20 a 100)
    powerDir: 1,
    state: 'aiming', // 'aiming' | 'flying' | 'result' | 'won'
    timer: 0,
    lastCallout: '🎯 Apunta con ▲/▼ (W/S) y pulsa ESPACIO / SALTAR cuando la barra esté en la zona verde',
    tejo: { x: 105, y: 272, vx: 0, vy: 0 },
    bocin: { x: 505, y: 274, r: 22 },
    mechas: [
      { id: 0, x: 486, y: 266, hit: false },
      { id: 1, x: 524, y: 266, hit: false },
      { id: 2, x: 505, y: 254, hit: false },
      { id: 3, x: 505, y: 292, hit: false }
    ],
    sparks: []
  };
}

export function updateTejoSession(session, input, dt) {
  if (session.state === 'won') {
    session.timer -= dt;
    if (session.timer <= 0) {
      return { won: true, exited: false, score: session.score };
    }
    return { won: false, exited: false };
  }

  // Actualizar chispas de pólvora
  for (const sp of session.sparks) {
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 260 * dt;
    sp.life -= dt;
  }
  session.sparks = session.sparks.filter((sp) => sp.life > 0);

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
      session.state = 'flying';
      session.throwsCount += 1;
    }
  } else if (session.state === 'flying') {
    session.tejo.x += session.tejo.vx * dt;
    session.tejo.y += session.tejo.vy * dt;
    session.tejo.vy += 580 * dt;

    // Verificar llegada a la Caja de Greda (x >= 445 o y >= 262 en la zona derecha)
    if (
      (session.tejo.x >= 450 && session.tejo.y >= 242) ||
      session.tejo.y >= 325 ||
      session.tejo.x >= 575
    ) {
      const tx = session.tejo.x;
      const ty = session.tejo.y;
      const distBocin = Math.hypot(tx - session.bocin.x, ty - session.bocin.y);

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
        session.score += 9;
        session.lastCallout = '💥🏆 ¡MOÑONA HISTÓRICA! (Mecha + Embocinada: +9 Puntos)';
        playTejoSound('monona');
        spawnSparks(session, tx, ty, 28);
      } else if (distBocin < 18) {
        session.score += 6;
        session.lastCallout = '🎯 ¡EMBOCINADA LIMPIA EN EL BOCÍN! (+6 Puntos)';
        playTejoSound('bocin');
        spawnSparks(session, tx, ty, 12);
      } else if (hitMecha || distBocin < 30) {
        if (hitMecha) hitMecha.hit = true;
        session.score += 3;
        session.lastCallout = '💥 ¡MECHA EXPLOTADA! Pólvora pura (+3 Puntos)';
        playTejoSound('mecha');
        spawnSparks(session, tx, ty, 22);
      } else if (distBocin < 52) {
        session.score += 2;
        session.lastCallout = '👏 ¡MANO! Quedó cerquita del bocín (+2 Puntos)';
        playTejoSound('bocin');
      } else {
        session.score += 1;
        session.lastCallout = '🧱 Cayó en la greda (+1 Punto) — ¡Ajusta fuerza/ángulo!';
      }

      // Si todas las mechas explotaron, reponerlas
      if (session.mechas.every((m) => m.hit)) {
        session.mechas.forEach((m) => (m.hit = false));
      }

      if (session.score >= session.goalScore) {
        session.state = 'won';
        session.timer = 1.4;
        session.lastCallout = `🏆 ¡CAMPEONA DE TEJO EN ROLDA! (${session.score}/${session.goalScore} pts)`;
      } else {
        session.state = 'result';
        session.timer = 0.85;
      }
    }
  } else if (session.state === 'result') {
    session.timer -= dt;
    if (session.timer <= 0) {
      session.state = 'aiming';
      session.tejo.x = 105;
      session.tejo.y = 272;
    }
  }

  return { won: false, exited: false };
}

function spawnSparks(session, x, y, count) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 40 + Math.random() * 160;
    session.sparks.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 60,
      life: 0.4 + Math.random() * 0.35,
      color: i % 2 === 0 ? '#ffbe0b' : '#ff006e'
    });
  }
}

export function renderTejoSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#1b263b';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const offsetX = (w - 640 * scale) / 2;
  const offsetY = (h - 380 * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Fondo de Cancha de Tejo Tradicional (Techo de guadua/teja y banderines festivos)
  ctx.fillStyle = '#2b2d42';
  ctx.fillRect(0, 42, 640, 290);
  const flagCols = ['#ffbe0b', '#0077b6', '#e63946', '#52b788'];
  for (let fx = 20; fx < 620; fx += 32) {
    ctx.fillStyle = flagCols[(fx / 32) % 4];
    ctx.beginPath();
    ctx.moveTo(fx, 44);
    ctx.lineTo(fx + 14, 62);
    ctx.lineTo(fx + 28, 44);
    ctx.closePath();
    ctx.fill();
  }

  // Piso de la cancha
  ctx.fillStyle = '#495057';
  ctx.fillRect(0, 320, 640, 60);

  // Caja de Greda inclinada a la derecha + Tablero protector
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(442, 195, 138, 130);
  ctx.fillStyle = '#7f5539';
  ctx.beginPath();
  ctx.moveTo(445, 318);
  ctx.lineTo(470, 225);
  ctx.lineTo(568, 225);
  ctx.lineTo(555, 318);
  ctx.closePath();
  ctx.fill();

  // Bocín metálico en el centro de la greda
  ctx.strokeStyle = '#ced4da';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(session.bocin.x, session.bocin.y, session.bocin.r, session.bocin.r * 0.72, -0.15, 0, Math.PI * 2);
  ctx.stroke();

  // Las 4 Mechas (papeletas triangulares de pólvora)
  for (const m of session.mechas) {
    if (m.hit) continue;
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(m.x - 6, m.y + 4);
    ctx.lineTo(m.x, m.y - 6);
    ctx.lineTo(m.x + 6, m.y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(m.x - 2, m.y - 1, 4, 3);
  }

  // Guía punteada de parábola mientras apunta
  if (session.state === 'aiming') {
    const rad = (session.angleDeg * Math.PI) / 180;
    const spd = 330 + session.power * 3.15;
    const vx = Math.cos(rad) * spd;
    const vy = -Math.sin(rad) * spd;
    ctx.fillStyle = 'rgba(255, 209, 102, 0.75)';
    for (let tStep = 0.06; tStep < 0.75; tStep += 0.06) {
      const px = 105 + vx * tStep;
      const py = 272 + vy * tStep + 0.5 * 580 * tStep * tStep;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Luci en la línea de lanzamiento
  drawLuciCharacter(ctx, 88, 304, {
    walkPhase: time * 0.006,
    facing: 'right',
    moving: session.state === 'flying',
    carrying: session.state === 'aiming',
    scale: 1.25
  });

  // El Tejo metálico en mano o volando
  ctx.fillStyle = '#adb5bd';
  ctx.beginPath();
  ctx.ellipse(session.tejo.x, session.tejo.y, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Chispas de explosión de mecha
  for (const sp of session.sparks) {
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Barra de Fuerza (con zona verde óptima entre 66 y 82)
  ctx.fillStyle = '#0d1b2a';
  ctx.fillRect(36, 120, 18, 120);
  // Zona ideal de Moñona/Mecha
  ctx.fillStyle = 'rgba(82, 183, 136, 0.55)';
  ctx.fillRect(38, 120 + (100 - 82) * 1.2, 14, 18 * 1.2);
  // Indicador actual de fuerza
  const barH = (session.power / 100) * 120;
  ctx.fillStyle = session.power >= 65 && session.power <= 84 ? '#52b788' : '#ffbe0b';
  ctx.fillRect(38, 240 - barH, 14, barH);
  ctx.strokeStyle = '#ffffff';
  ctx.strokeRect(36, 120, 18, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 9px monospace';
  ctx.fillText(`Ángulo: ${Math.round(session.angleDeg)}°`, 24, 110);

  // Encabezado HUD
  ctx.fillStyle = 'rgba(13, 27, 42, 0.9)';
  ctx.fillRect(10, 8, 620, 34);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `💥 CANCHA DE TEJO ROLDA | Puntos: ${session.score}/${session.goalScore} | Tiros: ${session.throwsCount} | Mecha=3 Embocinada=6 Moñona=9`,
    18,
    22
  );
  ctx.fillStyle = '#ffffff';
  ctx.font = '10px monospace';
  ctx.fillText(session.lastCallout, 18, 36);

  ctx.restore();
}
