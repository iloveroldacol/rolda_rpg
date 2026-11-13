import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

// Melodía festiva valluna / sinfónica en frecuencias Hz (Do5, Re5, Mi5, Sol5, La5, Sol5, Mi5, Re5, Do5...)
const CLARINET_MELODY_HZ = [
  523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 1046.5
];

function playClarinetTone(freq = 523.25) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!playClarinetTone.ctx) playClarinetTone.ctx = new AudioCtx();
    const ctx = playClarinetTone.ctx;
    const now = ctx.currentTime;

    // El clarinete tiene armónicos impares (onda cuadrada suavizada)
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, now);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.34);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  } catch (_) {
    // Ignorar si no hay contexto de audio activo
  }
}

export function createClarinetSession(building) {
  const lanesY = [95, 130, 165]; // Agudo (▲), Medio (●), Grave (▼)
  const notes = [];
  for (let i = 0; i < 18; i++) {
    const lane = i % 3 === 0 ? 1 : (i * 2) % 3;
    notes.push({
      id: i,
      x: 360 + i * 135,
      lane,
      y: lanesY[lane],
      freq: CLARINET_MELODY_HZ[i % CLARINET_MELODY_HZ.length],
      hit: false,
      missed: false
    });
  }

  return {
    building,
    hits: 0,
    goalHits: 10,
    score: 0,
    cursorLane: 1, // 0: Agudo, 1: Medio, 2: Grave
    lanesY,
    targetX: 145,
    notes,
    floatingNotes: [],
    completed: false,
    finishTimer: 0,
    statusMsg: '🎶 Mueve ▲/▼ (W/S) a la línea de la nota o pulsa ESPACIO/SALTAR cuando pase por el círculo dorado 🎵'
  };
}

export function updateClarinetSession(session, input, dt) {
  if (session.completed) {
    session.finishTimer -= dt;
    if (session.finishTimer <= 0) {
      return { won: true, exited: false, score: session.score };
    }
    return { won: false, exited: false };
  }

  // Selector de registro del clarinete con Arriba / Abajo
  if (input.y < -0.35) {
    session.cursorLane = 0;
  } else if (input.y > 0.35) {
    session.cursorLane = 2;
  } else if (Math.abs(input.y) <= 0.35 && (input.jumpPressed || input.actionPressed)) {
    // Mantener carril o auto-alinear con la nota más cercana al pulsar botón de toque
    const nearest = session.notes.find((n) => !n.hit && !n.missed && Math.abs(n.x - session.targetX) < 52);
    if (nearest) session.cursorLane = nearest.lane;
  }

  const speed = 155;
  const pressTrigger = input.jumpPressed || input.actionPressed || input.grabPressed;

  for (const n of session.notes) {
    if (n.hit || n.missed) continue;
    n.x -= speed * dt;

    const dist = Math.abs(n.x - session.targetX);
    // Se acierta si el jugador pulsa botón cerca del anillo O si tiene el clarinete alineado en la línea correcta
    if ((pressTrigger && dist < 48) || (dist < 20 && session.cursorLane === n.lane)) {
      n.hit = true;
      session.cursorLane = n.lane;
      session.hits += 1;
      session.score += 120;
      playClarinetTone(n.freq);
      session.floatingNotes.push({
        x: 315,
        y: 255,
        vy: -55,
        life: 0.9,
        symbol: session.hits % 2 === 0 ? '♫' : '♪',
        color: '#ffd166'
      });
      session.statusMsg = `🎵 ¡Nota de Clarinete perfecta! (${session.hits}/${session.goalHits}) +120 pts`;
    } else if (n.x < session.targetX - 38) {
      n.missed = true;
      // Reponer nota al final de la cola para que nunca se quede sin notas antes de llegar a la meta
      const maxX = Math.max(...session.notes.map((item) => item.x), 550);
      n.x = maxX + 135;
      n.missed = false;
    }
  }

  for (const fn of session.floatingNotes) {
    fn.y += fn.vy * dt;
    fn.life -= dt;
  }
  session.floatingNotes = session.floatingNotes.filter((fn) => fn.life > 0);

  if (session.hits >= session.goalHits) {
    session.completed = true;
    session.finishTimer = 1.4;
    playClarinetTone(1046.5);
    session.statusMsg = '🏆🎶 ¡CONCIERTO MAGISTRAL! La Casa de la Cultura ha sido restaurada';
  }

  return { won: false, exited: false };
}

export function renderClarinetSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#18122b';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const offsetX = (w - 640 * scale) / 2;
  const offsetY = (h - 380 * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Telones de terciopelo vinotinto de la Casa de la Cultura
  ctx.fillStyle = '#69140e';
  ctx.fillRect(0, 42, 48, 290);
  ctx.fillRect(592, 42, 48, 290);
  ctx.fillStyle = '#a44200';
  ctx.fillRect(0, 40, 640, 14);

  // Pentagrama Sinfónico Superior
  ctx.fillStyle = 'rgba(13, 27, 42, 0.85)';
  ctx.fillRect(60, 72, 520, 115);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const ly = 86 + i * 22;
    ctx.beginPath();
    ctx.moveTo(70, ly);
    ctx.lineTo(570, ly);
    ctx.stroke();
  }

  // Anillo Dorado de Clarinete en x = targetX
  const targetY = session.lanesY[session.cursorLane];
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(session.targetX, 76);
  ctx.lineTo(session.targetX, 182);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 209, 102, 0.3)';
  ctx.beginPath();
  ctx.arc(session.targetX, targetY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffbe0b';
  ctx.stroke();

  // Notas desplazándose por el pentagrama
  const laneColors = ['#ff006e', '#00f5d4', '#ffbe0b'];
  for (const n of session.notes) {
    if (n.hit || n.x < 65 || n.x > 570) continue;
    ctx.fillStyle = laneColors[n.lane];
    ctx.beginPath();
    ctx.arc(n.x, n.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(n.lane === 0 ? '▲' : n.lane === 1 ? '♪' : '▼', n.x, n.y + 4);
  }

  // Escenario de madera de la Casa de la Cultura
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(0, 310, 640, 70);
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(40, 295, 560, 20);

  // Músicos de la Banda Sinfónica Municipal acompañando a Luci
  const bandMembers = [
    { x: 160, y: 292, shirt: '#1d3557', hair: '#2b2d42', inst: '🎺 Trompeta' },
    { x: 235, y: 292, shirt: '#1d3557', hair: '#582f0e', inst: '🥁 Percusión' },
    { x: 405, y: 292, shirt: '#1d3557', hair: '#111111', inst: '🎷 Saxofón' },
    { x: 480, y: 292, shirt: '#1d3557', hair: '#adb5bd', inst: '🎼 Maestro' }
  ];
  for (const bm of bandMembers) {
    drawNpcCharacter(
      ctx,
      { id: 'band', shirt: bm.shirt, hair: bm.hair, roaming: true, resolved: true },
      bm.x,
      bm.y,
      time * 0.008
    );
    ctx.fillStyle = '#ffd166';
    ctx.font = '9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(bm.inst, bm.x, bm.y + 32);
  }

  // Luci en el centro del escenario tocando el Clarinete
  const lx = 320;
  const ly = 294;
  drawLuciCharacter(ctx, lx, ly, {
    walkPhase: time * 0.01,
    facing: 'right',
    moving: true,
    carrying: true,
    scale: 1.28
  });

  // Clarinete negro con llaves de plata en manos de Luci
  ctx.save();
  ctx.translate(lx + 12, ly - 18);
  ctx.rotate(0.28 + Math.sin(time * 0.008) * 0.08);
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, -2, 32, 4.5);
  // Campana del clarinete con aro plateado
  ctx.beginPath();
  ctx.moveTo(30, -3);
  ctx.lineTo(38, -6);
  ctx.lineTo(38, 5);
  ctx.lineTo(30, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e9ecef';
  for (let kx = 6; kx <= 26; kx += 5) {
    ctx.fillRect(kx, -2.5, 2, 2);
  }
  ctx.fillRect(36, -6, 2, 11);
  ctx.restore();

  ctx.fillStyle = '#ff758f';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🎵 Luci (Clarinete Solista)', lx, ly + 34);

  // Notas flotantes al tocar
  for (const fn of session.floatingNotes) {
    ctx.fillStyle = fn.color;
    ctx.font = 'bold 18px monospace';
    ctx.fillText(fn.symbol, fn.x, fn.y);
  }

  // HUD Superior
  ctx.fillStyle = 'rgba(13, 27, 42, 0.92)';
  ctx.fillRect(10, 6, 620, 34);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `🎼 BANDA SINFÓNICA DE ROLDA (Clarinete) | Armonía: ${session.hits}/${session.goalHits} notas | Puntaje: ${session.score}`,
    18,
    20
  );
  ctx.fillStyle = '#ffffff';
  ctx.font = '10px monospace';
  ctx.fillText(session.statusMsg, 18, 34);

  ctx.restore();
}
