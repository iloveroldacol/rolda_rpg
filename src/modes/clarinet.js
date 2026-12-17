/**
 * ROLDA RPG2D — Minijuego Full-Screen de la Casa de la Cultura:
 * Clarinete Solista con la Banda Sinfónica Municipal de Roldanillo
 *
 * - Pantalla previa "Listo para Ensayar" + cuenta regresiva 3-2-1 con golpe de batuta
 *   (la música NO arranca de golpe para dar tiempo de entender el pentagrama).
 * - Velocidad pausada y cómoda (BPM ~80-86, ~110 px/s, ventana amplia).
 * - Director de Orquesta prominente: hombre muy alto y delgado en frac con batuta
 *   luminosa que marca el compás y reacciona a aciertos, rachas y fallos.
 * - Escenario a pantalla completa con telones, reflectores, músicos y público que aplaude.
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';
import { musicEngine } from '../engine/music.js';

const NOTE_HZ = {
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0
};

// Velocidad calmada y clara para disfrutar cada melodía sin estrés
const SEASON_SONGS = {
  december: {
    title: '🎄 "Feliz Navidad" (Banda Sinfónica)',
    bpm: 84,
    pxPerBeat: 78,
    notes: [
      { n: 'G4', lane: 3, b: 0.9 }, { n: 'C5', lane: 1, b: 0.9 }, { n: 'B4', lane: 2, b: 0.9 },
      { n: 'C5', lane: 1, b: 0.9 }, { n: 'A4', lane: 2, b: 2.0, gap: 0.6 },
      { n: 'A4', lane: 2, b: 0.9 }, { n: 'D5', lane: 0, b: 0.9 }, { n: 'C5', lane: 1, b: 0.9 },
      { n: 'B4', lane: 2, b: 0.9 }, { n: 'G4', lane: 3, b: 2.0, gap: 0.6 },
      { n: 'G4', lane: 3, b: 0.9 }, { n: 'C5', lane: 1, b: 0.9 }, { n: 'B4', lane: 2, b: 0.9 },
      { n: 'C5', lane: 1, b: 0.9 }, { n: 'A4', lane: 2, b: 1.6, gap: 0.4 },
      { n: 'A4', lane: 2, b: 0.75 }, { n: 'B4', lane: 2, b: 0.85 },
      { n: 'A4', lane: 3, b: 0.85 }, { n: 'G4', lane: 3, b: 2.0, gap: 0.6 },
      { n: 'E5', lane: 0, b: 0.8 }, { n: 'E5', lane: 0, b: 0.8 }, { n: 'D5', lane: 1, b: 0.9 },
      { n: 'C5', lane: 2, b: 0.9 }, { n: 'A4', lane: 3, b: 1.8, gap: 0.5 },
      { n: 'D5', lane: 0, b: 0.8 }, { n: 'C5', lane: 1, b: 0.9 }, { n: 'B4', lane: 2, b: 0.9 },
      { n: 'G4', lane: 3, b: 1.1 }, { n: 'C5', lane: 1, b: 2.2 }
    ]
  },
  calm: {
    title: '🎻 "La Gata Golosa" (Pasillo Colombiano)',
    bpm: 80,
    pxPerBeat: 76,
    notes: [
      { n: 'E5', lane: 0, b: 0.8 }, { n: 'D5', lane: 1, b: 1.1 }, { n: 'C5', lane: 2, b: 0.8 },
      { n: 'B4', lane: 3, b: 1.6 }, { n: 'C5', lane: 2, b: 0.9 }, { n: 'E5', lane: 0, b: 1.3, gap: 0.5 },
      { n: 'D5', lane: 1, b: 0.85 }, { n: 'C5', lane: 2, b: 0.85 }, { n: 'B4', lane: 3, b: 1.1 },
      { n: 'A4', lane: 3, b: 1.8, gap: 0.6 },
      { n: 'A4', lane: 3, b: 0.85 }, { n: 'C5', lane: 2, b: 0.9 }, { n: 'E5', lane: 0, b: 0.9 },
      { n: 'G5', lane: 0, b: 1.5 }, { n: 'F5', lane: 1, b: 0.9 }, { n: 'E5', lane: 1, b: 1.3, gap: 0.45 },
      { n: 'D5', lane: 2, b: 0.85 }, { n: 'C5', lane: 2, b: 0.9 }, { n: 'B4', lane: 3, b: 0.9 },
      { n: 'C5', lane: 2, b: 1.6, gap: 0.5 },
      { n: 'E5', lane: 0, b: 0.85 }, { n: 'D5', lane: 1, b: 0.85 }, { n: 'C5', lane: 2, b: 0.95 },
      { n: 'B4', lane: 3, b: 0.95 }, { n: 'D5', lane: 1, b: 1.1 }, { n: 'C5', lane: 2, b: 2.0 }
    ]
  },
  school: {
    title: '🪗 "La Gota Fría" (Vallenato Estudiantil)',
    bpm: 84,
    pxPerBeat: 78,
    notes: [
      { n: 'C5', lane: 2, b: 0.8 }, { n: 'E5', lane: 0, b: 0.9 }, { n: 'G5', lane: 0, b: 0.9 },
      { n: 'E5', lane: 1, b: 1.3 }, { n: 'D5', lane: 2, b: 0.85 }, { n: 'C5', lane: 3, b: 1.6, gap: 0.5 },
      { n: 'D5', lane: 1, b: 0.85 }, { n: 'F5', lane: 0, b: 0.9 }, { n: 'E5', lane: 1, b: 0.9 },
      { n: 'D5', lane: 2, b: 1.3 }, { n: 'B4', lane: 3, b: 1.6, gap: 0.55 },
      { n: 'G4', lane: 3, b: 0.85 }, { n: 'C5', lane: 2, b: 0.85 }, { n: 'D5', lane: 1, b: 0.85 },
      { n: 'E5', lane: 0, b: 1.3 }, { n: 'G5', lane: 0, b: 0.9 }, { n: 'F5', lane: 1, b: 1.1 },
      { n: 'E5', lane: 1, b: 0.85 }, { n: 'D5', lane: 2, b: 0.9 }, { n: 'C5', lane: 3, b: 1.6, gap: 0.5 },
      { n: 'E5', lane: 0, b: 0.85 }, { n: 'G5', lane: 0, b: 0.9 }, { n: 'F5', lane: 1, b: 0.9 },
      { n: 'D5', lane: 2, b: 0.9 }, { n: 'B4', lane: 3, b: 0.9 }, { n: 'C5', lane: 2, b: 2.0 }
    ]
  },
  august: {
    title: '🎺 "Colombia Tierra Querida" (Cumbia Festiva)',
    bpm: 86,
    pxPerBeat: 78,
    notes: [
      { n: 'C5', lane: 2, b: 0.9 }, { n: 'E5', lane: 0, b: 0.9 }, { n: 'G5', lane: 0, b: 1.3 },
      { n: 'E5', lane: 1, b: 0.85 }, { n: 'D5', lane: 2, b: 0.9 }, { n: 'C5', lane: 3, b: 1.6, gap: 0.5 },
      { n: 'D5', lane: 2, b: 0.85 }, { n: 'F5', lane: 1, b: 0.9 }, { n: 'A5', lane: 0, b: 1.3 },
      { n: 'G5', lane: 0, b: 0.9 }, { n: 'F5', lane: 1, b: 0.9 }, { n: 'E5', lane: 1, b: 1.6, gap: 0.55 },
      { n: 'E5', lane: 0, b: 0.85 }, { n: 'D5', lane: 1, b: 0.85 }, { n: 'C5', lane: 2, b: 0.9 },
      { n: 'G4', lane: 3, b: 1.1 }, { n: 'C5', lane: 2, b: 0.85 }, { n: 'D5', lane: 1, b: 0.9 },
      { n: 'E5', lane: 0, b: 1.3 }, { n: 'G5', lane: 0, b: 1.6, gap: 0.45 },
      { n: 'A5', lane: 0, b: 0.85 }, { n: 'G5', lane: 0, b: 0.85 }, { n: 'F5', lane: 1, b: 0.9 },
      { n: 'D5', lane: 2, b: 0.9 }, { n: 'E5', lane: 1, b: 0.9 }, { n: 'C5', lane: 3, b: 2.2 }
    ]
  }
};
SEASON_SONGS.paragliding = SEASON_SONGS.august;

const LANE_META = [
  { arrow: '↑', keyName: 'ARRIBA', y: 90, color: '#ff006e' },
  { arrow: '→', keyName: 'DERECHA', y: 112, color: '#00f5d4' },
  { arrow: '↓', keyName: 'ABAJO', y: 134, color: '#ffbe0b' },
  { arrow: '←', keyName: 'IZQUIERDA', y: 156, color: '#a855f7' }
];

function playBatonTap(high = false) {
  try {
    if (musicEngine.muted) return;
    const ctx = musicEngine.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(high ? 920 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch {} };
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {}
}

function playClarinetTone(freq = 523.25, durationSec = 0.42) {
  try {
    const ctx = musicEngine.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dur = Math.max(0.22, Math.min(1.15, durationSec));

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.035);
    gain.gain.setValueAtTime(0.18, now + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.008, now + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      try { osc.disconnect(); osc2.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
    };

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.03);
    osc2.stop(now + dur + 0.03);
  } catch (_) {}
}

export function createClarinetSession(building, season = 'calm') {
  const song = SEASON_SONGS[season] || SEASON_SONGS.calm;
  const beatsPerSec = song.bpm / 60;
  const speed = song.pxPerBeat * beatsPerSec; // ~100–115 px/s (muy cómodo y legible)

  // La primera nota arranca lejos a la derecha (x = 565) para dar tiempo extra al comenzar
  let cursorX = 565;
  const notes = song.notes.map((entry, i) => {
    const beats = entry.b || 1.0;
    const x = cursorX;
    cursorX += (beats + (entry.gap || 0)) * song.pxPerBeat;
    return {
      id: i,
      x,
      beats,
      tailLen: Math.max(0, (beats - 0.85) * song.pxPerBeat * 0.55),
      lane: entry.lane,
      y: LANE_META[entry.lane].y,
      freq: NOTE_HZ[entry.n] || 523.25,
      durSec: beats / beatsPerSec,
      hit: false,
      missed: false
    };
  });

  return {
    building,
    season,
    songTitle: song.title,
    bpm: song.bpm,
    speed,
    phase: 'ready', // 'ready' | 'countdown' | 'playing' | 'ended'
    countdown: 3.0,
    lastCountdownInt: 4,
    hits: 0,
    missed: 0,
    totalNotes: notes.length,
    minPassRatio: 0.5,
    score: 0,
    streak: 0,
    activeLane: -1,
    tappedLane: -1,
    tapLaneTimer: 0,
    conductorMood: 'ready', // 'ready' | 'proud' | 'caution' | 'bow'
    conductorMoodTimer: 0,
    targetX: 152,
    notes,
    floatingNotes: [],
    hitRects: [],
    ended: false,
    won: false,
    exitRequested: false,
    finishTimer: 0,
    beatTime: 0,
    statusMsg: '🎼 El Director espera tu señal: lee el pentagrama y pulsa [EMPEZAR] cuando estés listo.'
  };
}

function resetClarinetSession(session) {
  const fresh = createClarinetSession(session.building, session.season);
  fresh.phase = 'countdown';
  fresh.countdown = 2.7;
  fresh.lastCountdownInt = 4;
  fresh.statusMsg = '🎼 ¡Atención a la batuta del Director! Cuenta regresiva...';
  Object.assign(session, fresh);
}

function startCountdown(session) {
  if (session.phase !== 'ready') return;
  session.phase = 'countdown';
  session.countdown = 2.7;
  session.lastCountdownInt = 4;
  session.statusMsg = '🎼 El Director golpea el atril con su batuta... ¡Prepárate!';
}

function readArrowLane(input) {
  if (input.y < -0.4) return 0; // ↑
  if (input.x > 0.4) return 1;  // →
  if (input.y > 0.4) return 2;  // ↓
  if (input.x < -0.4) return 3; // ←
  return -1;
}

export function handleClarinetPointer(session, canvas, clientX, clientY) {
  if (!session || !canvas) return;
  const rect = canvas.getBoundingClientRect();
  const sx = (clientX - rect.left) * (canvas.width / rect.width);
  const sy = (clientY - rect.top) * (canvas.height / rect.height);

  for (const r of session.hitRects || []) {
    if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
      if (r.action === 'exit') {
        session.exitRequested = true;
      } else if (r.action === 'start') {
        startCountdown(session);
      } else if (r.action === 'retry') {
        resetClarinetSession(session);
      } else if (r.action === 'lane' && session.phase === 'playing') {
        session.tappedLane = r.lane;
        session.tapLaneTimer = 0.22;
      }
      return;
    }
  }
}

export function updateClarinetSession(session, input, dt) {
  if (session.exitRequested) return { won: false, exited: true };

  session.beatTime += dt;
  if (session.tapLaneTimer > 0) {
    session.tapLaneTimer -= dt;
    if (session.tapLaneTimer <= 0) session.tappedLane = -1;
  }
  if (session.conductorMoodTimer > 0) {
    session.conductorMoodTimer -= dt;
    if (session.conductorMoodTimer <= 0 && session.phase === 'playing') {
      session.conductorMood = 'ready';
    }
  }

  // Fase 1: Espera previa para entender el juego con calma
  if (session.phase === 'ready') {
    if (input.jumpPressed || input.grabPressed || input.actionPressed) {
      startCountdown(session);
    }
    return { won: false, exited: false };
  }

  // Fase 2: Cuenta regresiva 3 - 2 - 1 con batuta del Director
  if (session.phase === 'countdown') {
    session.countdown -= dt;
    const curInt = Math.ceil(session.countdown);
    if (curInt < session.lastCountdownInt && curInt >= 1) {
      session.lastCountdownInt = curInt;
      playBatonTap(curInt === 1);
      session.statusMsg = `🎼 Director marca con la batuta: ${curInt}...`;
    }
    if (session.countdown <= 0) {
      session.phase = 'playing';
      playBatonTap(true);
      session.statusMsg = '🎵 ¡A tocar! Sigue el ritmo pausado con las 4 flechas (↑ → ↓ ←) o toca los carriles.';
    }
    return { won: false, exited: false };
  }

  if (session.ended) {
    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0) {
        return { won: true, exited: false, score: session.score };
      }
      return { won: false, exited: false };
    }
    if (input.grabPressed || input.jumpPressed || input.actionPressed) {
      resetClarinetSession(session);
    }
    return { won: false, exited: false };
  }

  const arrowLane = readArrowLane(input);
  const pressedLane = session.tappedLane >= 0 ? session.tappedLane : arrowLane;
  session.activeLane = pressedLane;

  for (const n of session.notes) {
    if (n.hit || n.missed) continue;
    n.x -= session.speed * dt;

    const dist = Math.abs(n.x - session.targetX);
    if (dist < 48 && pressedLane === n.lane) {
      n.hit = true;
      session.hits += 1;
      session.streak += 1;
      session.score += 100 + Math.min(80, session.streak * 10);
      session.conductorMood = 'proud';
      session.conductorMoodTimer = 0.9;
      playClarinetTone(n.freq, n.durSec);
      session.floatingNotes.push({
        x: 380,
        y: 245,
        vy: -52,
        life: 0.95,
        symbol: n.beats >= 1.4 ? '𝅗𝅥' : session.hits % 2 === 0 ? '♫' : '♪',
        color: LANE_META[n.lane].color
      });
      session.statusMsg = `🎵 ¡Bravo! ${LANE_META[n.lane].arrow} en compás • Racha x${session.streak} (${session.hits}/${session.totalNotes})`;
    } else if (n.x < session.targetX - 50) {
      n.missed = true;
      session.missed += 1;
      session.streak = 0;
      session.conductorMood = 'caution';
      session.conductorMoodTimer = 0.7;
    }
  }

  for (const fn of session.floatingNotes) {
    fn.y += fn.vy * dt;
    fn.life -= dt;
  }
  session.floatingNotes = session.floatingNotes.filter((fn) => fn.life > 0);

  if (session.hits + session.missed >= session.totalNotes) {
    const accuracy = session.hits / Math.max(1, session.totalNotes);
    session.ended = true;
    session.phase = 'ended';
    if (accuracy >= session.minPassRatio) {
      session.won = true;
      session.conductorMood = 'bow';
      session.finishTimer = 2.0;
      playClarinetTone(NOTE_HZ.C5, 0.28);
      setTimeout(() => playClarinetTone(NOTE_HZ.E5, 0.28), 160);
      setTimeout(() => playClarinetTone(NOTE_HZ.G5, 0.6), 320);
      session.statusMsg = `🏆🎶 ¡OVACIÓN DE PIE! Precisión ${Math.round(accuracy * 100)}% — Casa de la Cultura orgullosa.`;
    } else {
      session.won = false;
      session.statusMsg = `🎼 Fin del ensayo (${Math.round(accuracy * 100)}% — mínimo 50%). Pulsa [Reintentar] o [Espacio].`;
    }
  }

  return { won: false, exited: false };
}

/**
 * Dibuja al Director de Orquesta prominente: hombre MUY ALTO y DELGADO en frac negro
 * sobre podio carmesí y dorado, agitando su batuta blanca luminosa al compás real.
 */
function drawTallThinConductor(ctx, x, y, beatTime, bpm = 84, mood = 'ready', phase = 'playing') {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Podio elevado de madera noble y alfombra vinotinto con barandilla dorada
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-34, 4, 68, 22);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(-30, 0, 60, 7);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.strokeRect(-32, 2, 64, 22);

  // Atril sinfónico con partitura iluminada
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(22, -46, 3.5, 50);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(12, -58); ctx.lineTo(36, -54); ctx.lineTo(34, -38); ctx.lineTo(10, -42); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, -52); ctx.lineTo(32, -49);
  ctx.moveTo(13, -47); ctx.lineTo(31, -44);
  ctx.stroke();

  const omega = (bpm / 60) * Math.PI;
  const activeSwing = phase === 'ready' ? 0.2 : phase === 'countdown' ? 0.85 : 1.15;
  const sway = Math.sin(beatTime * omega) * activeSwing;
  const lift = Math.cos(beatTime * omega) * activeSwing;
  const bowTilt = mood === 'bow' ? 0.25 : 0;

  ctx.rotate(bowTilt);

  // Piernas MUY LARGAS y DELGADAS (pantalón negro de frac)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-6, -42, 4.2, 44);
  ctx.fillRect(1.8, -42, 4.2, 44);
  ctx.fillStyle = '#020617';
  ctx.fillRect(-8, 0, 7, 4);
  ctx.fillRect(1, 0, 7, 4);

  // Torso MUY ALTO y ESTILIZADO + faldones de frac negro
  ctx.fillStyle = '#111827';
  ctx.fillRect(-8, -94, 16, 52);
  // Faldones elegantes de frac
  ctx.beginPath();
  ctx.moveTo(-8, -44); ctx.lineTo(-13, -18); ctx.lineTo(-5, -24); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -44); ctx.lineTo(13, -18); ctx.lineTo(5, -24); ctx.closePath(); ctx.fill();
  // Pechera blanca impecable, chaleco y corbatín rojo
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-3.5, -92, 7, 26);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-5, -90, 10, 4);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-1, -80, 2, 2);
  ctx.fillRect(-1, -73, 2, 2);

  // Brazo izquierdo expresivo (marca dinámica crescendo)
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const leftHandX = -24 + sway * 7;
  const leftHandY = -82 + (mood === 'proud' ? -14 : 0) + sway * 9;
  ctx.beginPath();
  ctx.moveTo(-8, -86);
  ctx.lineTo(-17, -76);
  ctx.lineTo(leftHandX, leftHandY);
  ctx.stroke();
  ctx.fillStyle = '#d4955a';
  ctx.beginPath(); ctx.arc(leftHandX, leftHandY, 3.2, 0, Math.PI * 2); ctx.fill();

  // Brazo derecho largo sosteniendo la BATUTA DE DIRECTOR
  const rightHandX = 22 + sway * 9;
  const rightHandY = -88 + lift * 14;
  ctx.beginPath();
  ctx.moveTo(8, -86);
  ctx.lineTo(16, -78);
  ctx.lineTo(rightHandX, rightHandY);
  ctx.stroke();
  ctx.fillStyle = '#d4955a';
  ctx.beginPath(); ctx.arc(rightHandX, rightHandY, 3.2, 0, Math.PI * 2); ctx.fill();

  // BATUTA LARGA BLANCA + ESTELA DORADA DE COMPÁS
  const tipX = rightHandX + 26 + sway * 11;
  const tipY = rightHandY - 22 + lift * 13;
  // Estela luminosa de la batuta
  ctx.strokeStyle = mood === 'proud' ? 'rgba(74, 222, 128, 0.55)' : 'rgba(255, 209, 102, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(rightHandX + 12, rightHandY - 10, 18, -1.6 + sway * 0.4, -0.4 + sway * 0.4);
  ctx.stroke();
  // Mango de corcho y vara blanca
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(rightHandX, rightHandY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(tipX, tipY, 3, 0, Math.PI * 2); ctx.fill();

  // Cuello y cabeza alargada de maestro director
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-2.5, -101, 5, 8);
  ctx.beginPath();
  ctx.ellipse(0, -111, 7.2, 9.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cabello canoso elegante peinado atrás
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.ellipse(0, -118, 8, 4.5, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-7.5, -117, 2.5, 5);
  ctx.fillRect(5, -117, 2.5, 5);
  // Anteojos / ojos expresivos y bigote fino
  ctx.fillStyle = '#111827';
  ctx.fillRect(-3.8, -112, 2.2, 2.2);
  ctx.fillRect(1.6, -112, 2.2, 2.2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-3.5, -107, 7, 1.6);

  // Reacción emotiva sobre la cabeza
  if (mood === 'proud') {
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨😊', 0, -130);
  } else if (mood === 'caution') {
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎼👀', 0, -130);
  }

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🎼 Maestro Director', 0, 36);

  ctx.restore();
}

export function renderClarinetSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;
  session.hitRects = [];

  // Fondo full-bleed de teatro de la Casa de la Cultura (sin barras negras)
  const theaterBg = ctx.createLinearGradient(0, 0, 0, h);
  theaterBg.addColorStop(0, '#1a0b2e');
  theaterBg.addColorStop(0.65, '#2b133d');
  theaterBg.addColorStop(1, '#3b1d0c');
  ctx.fillStyle = theaterBg;
  ctx.fillRect(0, 0, w, h);

  // Reflectores suaves de escenario cruzando toda la pantalla
  ctx.save();
  const spotSwing = Math.sin(time * 0.0014) * w * 0.08;
  const g1 = ctx.createRadialGradient(w * 0.28 + spotSwing, 0, 10, w * 0.32 + spotSwing, h * 0.6, h * 0.7);
  g1.addColorStop(0, 'rgba(255, 209, 102, 0.16)');
  g1.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const offsetX = (w - 640 * scale) / 2;
  const offsetY = (h - 380 * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  const toScreenRect = (rx, ry, rw, rh, extra) => ({
    x: offsetX + rx * scale,
    y: offsetY + ry * scale,
    w: rw * scale,
    h: rh * scale,
    ...extra
  });

  // Telones vinotinto elegantes + luces
  ctx.fillStyle = '#69140e';
  ctx.fillRect(0, 44, 42, 310);
  ctx.fillRect(598, 44, 42, 310);
  ctx.fillStyle = '#a44200';
  ctx.fillRect(0, 42, 640, 10);
  if (session.season === 'december') {
    for (let lx = 24; lx < 620; lx += 34) {
      const blink = Math.floor(time / 280 + lx) % 3;
      ctx.fillStyle = blink === 0 ? '#facc15' : blink === 1 ? '#ef4444' : '#22c55e';
      ctx.beginPath(); ctx.arc(lx, 52, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // === PENTAGRAMA SINFÓNICO SUPERIOR (4 CARRILES TOCABLES) ===
  ctx.fillStyle = 'rgba(13, 27, 42, 0.93)';
  ctx.beginPath(); ctx.roundRect(48, 64, 544, 114, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 5; i++) {
    const ly = 79 + i * 22;
    ctx.beginPath();
    ctx.moveTo(96, ly);
    ctx.lineTo(582, ly);
    ctx.stroke();
  }

  // 4 botones de flecha tocables directamente en el pentagrama
  for (let i = 0; i < 4; i++) {
    const lm = LANE_META[i];
    const isPressed = session.activeLane === i;
    session.hitRects.push(toScreenRect(52, lm.y - 11, 116, 22, { action: 'lane', lane: i }));

    ctx.fillStyle = isPressed ? lm.color : 'rgba(30, 41, 59, 0.96)';
    ctx.beginPath(); ctx.roundRect(56, lm.y - 10, 32, 20, 5); ctx.fill();
    ctx.strokeStyle = lm.color;
    ctx.lineWidth = isPressed ? 2.5 : 1.4;
    ctx.stroke();
    ctx.fillStyle = isPressed ? '#0f172a' : '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lm.arrow, 72, lm.y + 4);

    ctx.fillStyle = isPressed ? 'rgba(255, 209, 102, 0.48)' : 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    ctx.arc(session.targetX, lm.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isPressed ? '#ffd166' : lm.color;
    ctx.lineWidth = isPressed ? 2.6 : 1.4;
    ctx.stroke();
  }

  // Línea dorada de compás
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(session.targetX, 70);
  ctx.lineTo(session.targetX, 174);
  ctx.stroke();

  // Notas deslizándose pausadamente
  for (const n of session.notes) {
    if (n.hit || n.missed || n.x < 96 || n.x > 582) continue;
    const lm = LANE_META[n.lane];

    if (n.tailLen > 4) {
      const visTail = Math.min(n.tailLen, 582 - n.x);
      ctx.fillStyle = lm.color;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.roundRect(n.x, n.y - 5, visTail, 10, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = lm.color;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.beats <= 0.85 ? 10 : 12, 0, Math.PI * 2);
    ctx.fill();
    if (n.beats >= 1.4) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lm.arrow, n.x, n.y + 4);
  }

  // Barra de progreso
  const prog = (session.hits + session.missed) / Math.max(1, session.totalNotes);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(48, 182, 544, 7);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(48, 182, 544 * prog, 7);

  // === ESCENARIO DE MADERA CON DIRECTOR ALTO, BANDA SINFÓNICA Y LUCI ===
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(0, 314, 640, 66);
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(36, 298, 568, 22);

  // DIRECTOR DE ORQUESTA (muy alto y delgado con batuta animada!)
  drawTallThinConductor(ctx, 114, 304, session.beatTime, session.bpm, session.conductorMood, session.phase);

  // Músicos de la Banda Sinfónica reaccionando al ritmo
  const bandMembers = [
    { x: 224, y: 294, shirt: '#1d3557', hair: '#2b2d42', inst: '🎺 Trompeta' },
    { x: 292, y: 294, shirt: '#1d3557', hair: '#582f0e', inst: '🥁 Percusión' },
    { x: 468, y: 294, shirt: '#1d3557', hair: '#111111', inst: '🎷 Saxofón' },
    { x: 540, y: 294, shirt: '#1d3557', hair: '#adb5bd', inst: '📯 Tuba' }
  ];
  for (const bm of bandMembers) {
    drawNpcCharacter(
      ctx,
      { id: 'band', shirt: bm.shirt, hair: bm.hair, roaming: session.phase === 'playing', resolved: true },
      bm.x,
      bm.y,
      session.phase === 'playing' ? time * 0.006 : 0
    );
    ctx.fillStyle = '#ffd166';
    ctx.font = '8.8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(bm.inst, bm.x, bm.y + 32);
  }

  // Luci tocando el Clarinete Solista
  const lx = 382;
  const ly = 296;
  drawLuciCharacter(ctx, lx, ly, {
    walkPhase: session.phase === 'playing' ? time * 0.007 : 0,
    facing: 'left',
    moving: session.phase === 'playing',
    carrying: true,
    scale: 1.24
  });

  // Clarinete
  ctx.save();
  ctx.translate(lx - 12, ly - 18);
  ctx.scale(-1, 1);
  ctx.rotate(0.28 + Math.sin(time * 0.006) * 0.07);
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, -2, 32, 4.5);
  ctx.beginPath();
  ctx.moveTo(30, -3); ctx.lineTo(38, -6); ctx.lineTo(38, 5); ctx.lineTo(30, 2.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9ecef';
  for (let kx = 6; kx <= 26; kx += 5) ctx.fillRect(kx, -2.5, 2, 2);
  ctx.fillRect(36, -6, 2, 11);
  ctx.restore();

  ctx.fillStyle = '#ff758f';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🎵 Luci (Clarinete)', lx, ly + 34);

  // Siluetas del público en primer plano aplaudiendo cuando hay racha
  const clapBounce = session.streak >= 3 ? Math.abs(Math.sin(time * 0.014)) * 5 : 0;
  ctx.fillStyle = '#090d1a';
  for (let px = 42; px < 610; px += 46) {
    ctx.beginPath();
    ctx.arc(px, 368 - clapBounce, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(px - 15, 372 - clapBounce, 30, 14);
  }

  for (const fn of session.floatingNotes) {
    ctx.fillStyle = fn.color;
    ctx.font = 'bold 18px monospace';
    ctx.fillText(fn.symbol, fn.x, fn.y);
  }

  // === HUD SUPERIOR ===
  ctx.fillStyle = 'rgba(13, 27, 42, 0.96)';
  ctx.fillRect(8, 5, 624, 36);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 10.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `${session.songTitle} | Aciertos: ${session.hits}/${session.totalNotes} | Pts: ${session.score}`,
    14,
    19
  );
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '9.2px monospace';
  ctx.fillText(session.statusMsg.slice(0, 86), 14, 34);

  // === OVERLAY PREVIO "LISTO PARA EMPEZAR" (NO ARRANCA LA MÚSICA DE GOLPE) ===
  if (session.phase === 'ready') {
    ctx.fillStyle = 'rgba(11, 19, 43, 0.92)';
    ctx.beginPath(); ctx.roundRect(128, 86, 384, 152, 14); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('🎼 CONCIERTO EN LA CASA DE LA CULTURA', 320, 114);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px monospace';
    ctx.fillText('Sigue la batuta del Director y toca las notas', 320, 138);
    ctx.fillText('cuando lleguen a la línea dorada con ↑ → ↓ ←', 320, 155);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '10px monospace';
    ctx.fillText('(También puedes tocar los 4 carriles directamente)', 320, 173);

    const startR = { x: 205, y: 186, w: 230, h: 38 };
    session.hitRects.push(toScreenRect(startR.x, startR.y, startR.w, startR.h, { action: 'start' }));
    ctx.fillStyle = '#16a34a';
    ctx.beginPath(); ctx.roundRect(startR.x, startR.y, startR.w, startR.h, 10); ctx.fill();
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('🎵 ¡EMPEZAR CONCIERTO! [A]', 320, 210);
  }

  // === CUENTA REGRESIVA 3 - 2 - 1 ===
  if (session.phase === 'countdown') {
    const num = Math.max(1, Math.ceil(session.countdown));
    ctx.fillStyle = 'rgba(11, 19, 43, 0.78)';
    ctx.beginPath(); ctx.arc(320, 128, 46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(String(num), 320, 143);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('¡Atentos a la batuta!', 320, 192);
  }

  // === PANTALLA DE RESULTADO ===
  if (session.ended) {
    const pct = Math.round((session.hits / Math.max(1, session.totalNotes)) * 100);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.beginPath(); ctx.roundRect(92, 114, 456, 152, 14); ctx.fill();
    ctx.strokeStyle = session.won ? '#22c55e' : '#f59e0b';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#ffd166';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(session.won ? '🏆🎶 ¡CONCIERTO COMPLETADO!' : '🎼 ENSAYO INCOMPLETO', 320, 148);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`Aciertos: ${session.hits}/${session.totalNotes} (${pct}%) • Puntos: ${session.score}`, 320, 178);

    if (session.won) {
      ctx.fillStyle = '#bae6fd';
      ctx.font = '11px monospace';
      ctx.fillText('¡Ovación del público y saludo del Director! Volviendo a Roldanillo...', 320, 214);
    } else {
      const retryR = { x: 220, y: 204, w: 200, h: 38 };
      session.hitRects.push(toScreenRect(retryR.x, retryR.y, retryR.w, retryR.h, { action: 'retry' }));
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.roundRect(retryR.x, retryR.y, retryR.w, retryR.h, 10); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12.5px monospace';
      ctx.fillText('🔄 Reintentar Concierto', 320, 228);
    }
  }

  ctx.restore();
}
