/**
 * ROLDA RPG2D — Minijuego de la Casa de la Cultura:
 * Clarinete Solista con la Banda Sinfónica Municipal de Roldanillo
 *
 * - Director de la banda (hombre muy alto y delgado) dirigiendo con batuta al compás real.
 * - Controles exclusivos con las 4 FLECHAS DE DIRECCIÓN (↑, →, ↓, ←) mapeadas a
 *   4 líneas/espacios fijos del pentagrama.
 * - Repertorio COMPLETO según la temporada con intervalos rítmicos reales (notas cortas,
 *   medias, largas y silencios entre frases) sin cortarse antes de terminar la canción:
 *    · Diciembre:   🎄 "Feliz Navidad"
 *    · Tranquila:   🎻 "La Gata Golosa" (Pasillo Colombiano)
 *    · Estudiantil: 🪗 "La Gota Fría" (Vallenato Festivo)
 *    · Agosto / Parapente: 🎺 "Colombia Tierra Querida" (Cumbia Festiva)
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';
import { musicEngine } from '../engine/music.js';

// Frecuencias musicales precisas (Hz)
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

// Canciones completas según temporada con intervalos rítmicos reales (`b` = duración en pulsos, `gap` = silencio extra)
// Cada nota asignada a 4 carriles del pentagrama: 0=↑, 1=→, 2=↓, 3=←
const SEASON_SONGS = {
  december: {
    title: '🎄 "Feliz Navidad" (Banda Sinfónica)',
    bpm: 132,
    pxPerBeat: 108,
    notes: [
      // "Fe-liz Na-vi-dad..."
      { n: 'G4', lane: 3, b: 0.75 }, { n: 'C5', lane: 1, b: 0.75 }, { n: 'B4', lane: 2, b: 0.75 },
      { n: 'C5', lane: 1, b: 0.75 }, { n: 'A4', lane: 2, b: 2.0, gap: 0.5 },
      // "Fe-liz Na-vi-dad..."
      { n: 'A4', lane: 2, b: 0.75 }, { n: 'D5', lane: 0, b: 0.75 }, { n: 'C5', lane: 1, b: 0.75 },
      { n: 'B4', lane: 2, b: 0.75 }, { n: 'G4', lane: 3, b: 2.0, gap: 0.5 },
      // "Fe-liz Na-vi-dad, prós-pe-ro a-ño y fe-li-ci-dad"
      { n: 'G4', lane: 3, b: 0.75 }, { n: 'C5', lane: 1, b: 0.75 }, { n: 'B4', lane: 2, b: 0.75 },
      { n: 'C5', lane: 1, b: 0.75 }, { n: 'A4', lane: 2, b: 1.5, gap: 0.25 },
      { n: 'A4', lane: 2, b: 0.5 }, { n: 'A4', lane: 2, b: 0.5 }, { n: 'B4', lane: 2, b: 0.75 },
      { n: 'A4', lane: 3, b: 0.75 }, { n: 'G4', lane: 3, b: 2.0, gap: 0.6 },
      // "I wan-na wish you a Mer-ry Christ-mas..."
      { n: 'E5', lane: 0, b: 0.5 }, { n: 'E5', lane: 0, b: 0.5 }, { n: 'E5', lane: 0, b: 0.75 },
      { n: 'D5', lane: 1, b: 0.75 }, { n: 'C5', lane: 2, b: 0.75 }, { n: 'A4', lane: 3, b: 1.75, gap: 0.4 },
      // "From the bot-tom of my heart!"
      { n: 'D5', lane: 0, b: 0.5 }, { n: 'D5', lane: 0, b: 0.5 }, { n: 'D5', lane: 0, b: 0.75 },
      { n: 'C5', lane: 1, b: 0.75 }, { n: 'B4', lane: 2, b: 0.75 }, { n: 'G4', lane: 3, b: 1.0 },
      { n: 'C5', lane: 1, b: 2.25 }
    ]
  },
  calm: {
    title: '🎻 "La Gata Golosa" (Pasillo Colombiano)',
    bpm: 126,
    pxPerBeat: 106,
    notes: [
      // Frase A (ritmo 3/4 de pasillo con síncopa corta-larga)
      { n: 'E5', lane: 0, b: 0.5 }, { n: 'D5', lane: 1, b: 1.0 }, { n: 'C5', lane: 2, b: 0.5 },
      { n: 'B4', lane: 3, b: 1.5 }, { n: 'C5', lane: 2, b: 0.75 }, { n: 'E5', lane: 0, b: 1.25, gap: 0.4 },
      { n: 'D5', lane: 1, b: 0.5 }, { n: 'C5', lane: 2, b: 0.5 }, { n: 'B4', lane: 3, b: 1.0 },
      { n: 'A4', lane: 3, b: 1.75, gap: 0.5 },
      // Frase B (ascenso melodioso andino)
      { n: 'A4', lane: 3, b: 0.5 }, { n: 'C5', lane: 2, b: 0.75 }, { n: 'E5', lane: 0, b: 0.75 },
      { n: 'G5', lane: 0, b: 1.5 }, { n: 'F5', lane: 1, b: 0.75 }, { n: 'E5', lane: 1, b: 1.25, gap: 0.35 },
      { n: 'D5', lane: 2, b: 0.5 }, { n: 'C5', lane: 2, b: 0.75 }, { n: 'B4', lane: 3, b: 0.75 },
      { n: 'C5', lane: 2, b: 1.5, gap: 0.4 },
      // Cierre triunfal del pasillo
      { n: 'E5', lane: 0, b: 0.5 }, { n: 'D5', lane: 1, b: 0.5 }, { n: 'C5', lane: 2, b: 0.75 },
      { n: 'B4', lane: 3, b: 0.75 }, { n: 'D5', lane: 1, b: 1.0 }, { n: 'C5', lane: 2, b: 2.0 }
    ]
  },
  school: {
    title: '🪗 "La Gota Fría" (Vallenato Estudiantil)',
    bpm: 134,
    pxPerBeat: 108,
    notes: [
      // Motivo vallenato sincopado
      { n: 'C5', lane: 2, b: 0.5 }, { n: 'E5', lane: 0, b: 0.75 }, { n: 'G5', lane: 0, b: 0.75 },
      { n: 'E5', lane: 1, b: 1.25 }, { n: 'D5', lane: 2, b: 0.5 }, { n: 'C5', lane: 3, b: 1.5, gap: 0.4 },
      { n: 'D5', lane: 1, b: 0.5 }, { n: 'F5', lane: 0, b: 0.75 }, { n: 'E5', lane: 1, b: 0.75 },
      { n: 'D5', lane: 2, b: 1.25 }, { n: 'B4', lane: 3, b: 1.5, gap: 0.45 },
      // Respuesta alegre de acordeón y clarinete
      { n: 'G4', lane: 3, b: 0.5 }, { n: 'C5', lane: 2, b: 0.5 }, { n: 'D5', lane: 1, b: 0.5 },
      { n: 'E5', lane: 0, b: 1.25 }, { n: 'G5', lane: 0, b: 0.75 }, { n: 'F5', lane: 1, b: 1.0 },
      { n: 'E5', lane: 1, b: 0.5 }, { n: 'D5', lane: 2, b: 0.75 }, { n: 'C5', lane: 3, b: 1.5, gap: 0.4 },
      // Remate final
      { n: 'E5', lane: 0, b: 0.5 }, { n: 'G5', lane: 0, b: 0.75 }, { n: 'F5', lane: 1, b: 0.75 },
      { n: 'D5', lane: 2, b: 0.75 }, { n: 'B4', lane: 3, b: 0.75 }, { n: 'C5', lane: 2, b: 2.0 }
    ]
  },
  august: {
    title: '🎺 "Colombia Tierra Querida" (Cumbia Festiva)',
    bpm: 136,
    pxPerBeat: 110,
    notes: [
      // Coro festivo con intervalos cortos y sostenidos
      { n: 'C5', lane: 2, b: 0.75 }, { n: 'E5', lane: 0, b: 0.75 }, { n: 'G5', lane: 0, b: 1.25 },
      { n: 'E5', lane: 1, b: 0.5 }, { n: 'D5', lane: 2, b: 0.75 }, { n: 'C5', lane: 3, b: 1.5, gap: 0.4 },
      { n: 'D5', lane: 2, b: 0.5 }, { n: 'F5', lane: 1, b: 0.75 }, { n: 'A5', lane: 0, b: 1.25 },
      { n: 'G5', lane: 0, b: 0.75 }, { n: 'F5', lane: 1, b: 0.75 }, { n: 'E5', lane: 1, b: 1.5, gap: 0.45 },
      // Segundo fraseo de cumbia
      { n: 'E5', lane: 0, b: 0.5 }, { n: 'D5', lane: 1, b: 0.5 }, { n: 'C5', lane: 2, b: 0.75 },
      { n: 'G4', lane: 3, b: 1.0 }, { n: 'C5', lane: 2, b: 0.5 }, { n: 'D5', lane: 1, b: 0.75 },
      { n: 'E5', lane: 0, b: 1.25 }, { n: 'G5', lane: 0, b: 1.5, gap: 0.35 },
      // Gran cierre de banda
      { n: 'A5', lane: 0, b: 0.5 }, { n: 'G5', lane: 0, b: 0.5 }, { n: 'F5', lane: 1, b: 0.75 },
      { n: 'D5', lane: 2, b: 0.75 }, { n: 'E5', lane: 1, b: 0.75 }, { n: 'C5', lane: 3, b: 2.25 }
    ]
  }
};
SEASON_SONGS.paragliding = SEASON_SONGS.august;

const LANE_META = [
  { arrow: '↑', keyName: 'ARRIBA', y: 94, color: '#ff006e' },
  { arrow: '→', keyName: 'DERECHA', y: 116, color: '#00f5d4' },
  { arrow: '↓', keyName: 'ABAJO', y: 138, color: '#ffbe0b' },
  { arrow: '←', keyName: 'IZQUIERDA', y: 160, color: '#a855f7' }
];

function playClarinetTone(freq = 523.25, durationSec = 0.36) {
  try {
    const ctx = musicEngine.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dur = Math.max(0.18, Math.min(1.1, durationSec));

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Clarinete cálido: onda cuadrada filtrada + leve cuerpo triangular
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
    gain.gain.setValueAtTime(0.18, now + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.008, now + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      try {
        osc.disconnect();
        osc2.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {}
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
  const speed = song.pxPerBeat * beatsPerSec;

  // Posicionar cada nota respetando su intervalo rítmico real (`b` + `gap`)
  let cursorX = 390;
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
    hits: 0,
    missed: 0,
    totalNotes: notes.length,
    minPassRatio: 0.55,
    score: 0,
    streak: 0,
    activeLane: -1,
    targetX: 145,
    notes,
    floatingNotes: [],
    ended: false,
    won: false,
    finishTimer: 0,
    beatTime: 0,
    statusMsg: '🎼 Toca la canción COMPLETA usando las 4 flechas (↑ → ↓ ←) al ritmo del pentagrama'
  };
}

function resetClarinetSession(session) {
  const fresh = createClarinetSession(session.building, session.season);
  Object.assign(session, fresh);
}

function readArrowLane(input) {
  if (input.y < -0.4) return 0; // ↑
  if (input.x > 0.4) return 1;  // →
  if (input.y > 0.4) return 2;  // ↓
  if (input.x < -0.4) return 3; // ←
  return -1;
}

export function updateClarinetSession(session, input, dt) {
  session.beatTime += dt;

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

  const pressedLane = readArrowLane(input);
  session.activeLane = pressedLane;

  for (const n of session.notes) {
    if (n.hit || n.missed) continue;
    n.x -= session.speed * dt;

    const dist = Math.abs(n.x - session.targetX);
    if (dist < 36 && pressedLane === n.lane) {
      n.hit = true;
      session.hits += 1;
      session.streak += 1;
      session.score += 100 + Math.min(80, session.streak * 10);
      playClarinetTone(n.freq, n.durSec);
      session.floatingNotes.push({
        x: 345,
        y: 252,
        vy: -55,
        life: 0.9,
        symbol: n.beats >= 1.4 ? '𝅗𝅥' : session.hits % 2 === 0 ? '♫' : '♪',
        color: LANE_META[n.lane].color
      });
      session.statusMsg = `🎵 ¡${LANE_META[n.lane].arrow} al ritmo! Racha x${session.streak} (${session.hits}/${session.totalNotes})`;
    } else if (n.x < session.targetX - 42) {
      n.missed = true;
      session.missed += 1;
      session.streak = 0;
    }
  }

  for (const fn of session.floatingNotes) {
    fn.y += fn.vy * dt;
    fn.life -= dt;
  }
  session.floatingNotes = session.floatingNotes.filter((fn) => fn.life > 0);

  // La canción solo termina cuando TODAS las notas de la partitura han sonado/pasado (¡NO se corta antes!)
  if (session.hits + session.missed >= session.totalNotes) {
    const accuracy = session.hits / Math.max(1, session.totalNotes);
    session.ended = true;
    if (accuracy >= session.minPassRatio) {
      session.won = true;
      session.finishTimer = 1.9;
      playClarinetTone(NOTE_HZ.C5, 0.25);
      setTimeout(() => playClarinetTone(NOTE_HZ.E5, 0.25), 140);
      setTimeout(() => playClarinetTone(NOTE_HZ.G5, 0.55), 280);
      session.statusMsg = `🏆🎶 ¡CANCIÓN COMPLETA! Precisión ${Math.round(accuracy * 100)}% — Ovación en la Casa de la Cultura`;
    } else {
      session.won = false;
      session.statusMsg = `🎼 Fin de la canción (${Math.round(accuracy * 100)}% — mínimo 55%). Pulsa [Espacio / E] para repetir.`;
    }
  }

  return { won: false, exited: false };
}

/**
 * Dibuja al Director de la Banda Sinfónica: hombre muy alto y delgado en frac negro
 * sobre podio de madera, agitando su batuta al compás exacto del BPM de la canción.
 */
function drawTallThinConductor(ctx, x, y, beatTime, bpm = 128) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Podio de madera del director
  ctx.fillStyle = '#3e2723';
  ctx.fillRect(-22, 6, 44, 14);
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-20, 4, 40, 4);
  // Atril de partituras
  ctx.fillStyle = '#111827';
  ctx.fillRect(14, -24, 3, 30);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(10, -32, 14, 10);

  // Piernas muy largas y delgadas (frac negro)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-5, -24, 3.5, 30);
  ctx.fillRect(1.5, -24, 3.5, 30);
  ctx.fillStyle = '#000';
  ctx.fillRect(-6, 4, 5, 3);
  ctx.fillRect(1, 4, 5, 3);

  // Torso muy alto y estilizado + cola de frac
  ctx.fillStyle = '#111827';
  ctx.fillRect(-6.5, -62, 13, 38);
  ctx.fillRect(-8, -32, 4, 15);
  ctx.fillRect(4, -32, 4, 15);
  // Camisa blanca y corbatín rojo
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2.5, -61, 5, 16);
  ctx.fillStyle = '#e63946';
  ctx.fillRect(-3.5, -60, 7, 3);

  const omega = (bpm / 60) * Math.PI;
  const sway = Math.sin(beatTime * omega);
  const lift = Math.cos(beatTime * omega);

  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -56);
  ctx.lineTo(-16, -46 + sway * 6);
  ctx.stroke();

  const handX = 16 + sway * 6;
  const handY = -58 + lift * 10;
  ctx.beginPath();
  ctx.moveTo(6, -56);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.fillStyle = '#d4955a';
  ctx.beginPath();
  ctx.arc(handX, handY, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.lineTo(handX + 16 + sway * 5, handY - 14 + lift * 8);
  ctx.stroke();

  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-2, -67, 4, 5);
  ctx.beginPath();
  ctx.ellipse(0, -74, 5.8, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(0, -79, 6.2, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.fillRect(-3, -75, 1.8, 1.8);
  ctx.fillRect(1.2, -75, 1.8, 1.8);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🎼 Director', 0, 29);

  ctx.restore();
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

  // Telones vinotinto de la Casa de la Cultura (y luces navideñas si es diciembre!)
  ctx.fillStyle = '#69140e';
  ctx.fillRect(0, 44, 46, 290);
  ctx.fillRect(594, 44, 46, 290);
  ctx.fillStyle = '#a44200';
  ctx.fillRect(0, 42, 640, 12);
  if (session.season === 'december') {
    for (let lx = 24; lx < 620; lx += 34) {
      const blink = Math.floor(time / 280 + lx) % 3;
      ctx.fillStyle = blink === 0 ? '#facc15' : blink === 1 ? '#ef4444' : '#22c55e';
      ctx.beginPath(); ctx.arc(lx, 54, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Pentagrama Sinfónico Superior con 4 carriles fijos (↑ → ↓ ←)
  ctx.fillStyle = 'rgba(13, 27, 42, 0.92)';
  ctx.fillRect(56, 70, 528, 112);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const ly = 84 + i * 22;
    ctx.beginPath();
    ctx.moveTo(96, ly);
    ctx.lineTo(574, ly);
    ctx.stroke();
  }

  // Etiquetas de las 4 flechas a la izquierda del pentagrama
  for (let i = 0; i < 4; i++) {
    const lm = LANE_META[i];
    const isPressed = session.activeLane === i;
    ctx.fillStyle = isPressed ? lm.color : 'rgba(30, 41, 59, 0.95)';
    ctx.fillRect(62, lm.y - 10, 26, 20);
    ctx.strokeStyle = lm.color;
    ctx.lineWidth = isPressed ? 2.5 : 1.2;
    ctx.strokeRect(62, lm.y - 10, 26, 20);
    ctx.fillStyle = isPressed ? '#111' : '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lm.arrow, 75, lm.y + 4);

    // Anillo objetivo en la línea dorada
    ctx.fillStyle = isPressed ? 'rgba(255, 209, 102, 0.45)' : 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(session.targetX, lm.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isPressed ? '#ffd166' : lm.color;
    ctx.lineWidth = isPressed ? 2.5 : 1.2;
    ctx.stroke();
  }

  // Línea vertical dorada de compás
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(session.targetX, 74);
  ctx.lineTo(session.targetX, 178);
  ctx.stroke();

  // Notas musicales con visualización de duración (cortas vs sostenidas)
  for (const n of session.notes) {
    if (n.hit || n.missed || n.x < 96 || n.x > 576) continue;
    const lm = LANE_META[n.lane];

    // Cola de duración para notas largas (blancas / negras con puntillo)
    if (n.tailLen > 4) {
      const visTail = Math.min(n.tailLen, 576 - n.x);
      ctx.fillStyle = lm.color;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.roundRect(n.x, n.y - 5, visTail, 10, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Cabeza de la nota
    ctx.fillStyle = lm.color;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.beats <= 0.6 ? 9.5 : 11.5, 0, Math.PI * 2);
    ctx.fill();
    if (n.beats >= 1.4) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lm.arrow, n.x, n.y + 4);
  }

  // Barra de progreso real de la canción debajo del pentagrama
  const prog = (session.hits + session.missed) / Math.max(1, session.totalNotes);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(56, 186, 528, 7);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(56, 186, 528 * prog, 7);

  // Escenario de madera de la Casa de la Cultura
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(0, 310, 640, 70);
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(40, 295, 560, 20);

  // Director de la Banda Sinfónica sincronizado al BPM real
  drawTallThinConductor(ctx, 118, 298, session.beatTime, session.bpm);

  // Músicos de la Banda Sinfónica Municipal
  const bandMembers = [
    { x: 220, y: 292, shirt: '#1d3557', hair: '#2b2d42', inst: '🎺 Trompeta' },
    { x: 290, y: 292, shirt: '#1d3557', hair: '#582f0e', inst: '🥁 Percusión' },
    { x: 455, y: 292, shirt: '#1d3557', hair: '#111111', inst: '🎷 Saxofón' },
    { x: 530, y: 292, shirt: '#1d3557', hair: '#adb5bd', inst: '📯 Tuba' }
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

  // Luci tocando el Clarinete Solista
  const lx = 372;
  const ly = 294;
  drawLuciCharacter(ctx, lx, ly, {
    walkPhase: time * 0.01,
    facing: 'left',
    moving: true,
    carrying: true,
    scale: 1.24
  });

  // Clarinete negro con llaves de plata
  ctx.save();
  ctx.translate(lx - 12, ly - 18);
  ctx.scale(-1, 1);
  ctx.rotate(0.28 + Math.sin(time * 0.008) * 0.08);
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, -2, 32, 4.5);
  ctx.beginPath();
  ctx.moveTo(30, -3);
  ctx.lineTo(38, -6);
  ctx.lineTo(38, 5);
  ctx.lineTo(30, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e9ecef';
  for (let kx = 6; kx <= 26; kx += 5) ctx.fillRect(kx, -2.5, 2, 2);
  ctx.fillRect(36, -6, 2, 11);
  ctx.restore();

  ctx.fillStyle = '#ff758f';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🎵 Luci (Clarinete)', lx, ly + 34);

  for (const fn of session.floatingNotes) {
    ctx.fillStyle = fn.color;
    ctx.font = 'bold 18px monospace';
    ctx.fillText(fn.symbol, fn.x, fn.y);
  }

  // HUD Superior
  ctx.fillStyle = 'rgba(13, 27, 42, 0.96)';
  ctx.fillRect(10, 6, 620, 36);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 10.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `${session.songTitle} | Aciertos: ${session.hits}/${session.totalNotes} | Pts: ${session.score}`,
    16,
    20
  );
  ctx.fillStyle = '#ffffff';
  ctx.font = '9.5px monospace';
  ctx.fillText(session.statusMsg.slice(0, 86), 16, 35);

  // Pantalla de resultado al finalizar toda la canción
  if (session.ended) {
    const pct = Math.round((session.hits / Math.max(1, session.totalNotes)) * 100);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(92, 120, 456, 144);
    ctx.strokeStyle = session.won ? '#22c55e' : '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(92, 120, 456, 144);
    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#ffd166';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(session.won ? '🏆🎶 ¡CONCIERTO COMPLETADO!' : '🎼 ENSAYO INCOMPLETO', 320, 156);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`Aciertos: ${session.hits}/${session.totalNotes} (${pct}%) • Puntos: ${session.score}`, 320, 186);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '11px monospace';
    ctx.fillText(
      session.won
        ? '¡Aplausos en la Casa de la Cultura! Volviendo a Roldanillo...'
        : 'Necesitas al menos 55% • Pulsa [Espacio / E] para REINTENTAR o [Salir]',
      320,
      222
    );
  }

  ctx.restore();
}
