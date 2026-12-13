/**
 * ROLDA RPG2D — Minijuego Personalizado: HOSPITAL SAN ANTONIO
 * Luci recoge camillas desde la ambulancia, esquiva obstáculos médicos y personas
 * en los pasillos y traslada cada paciente a una puerta distinta sin repetir área:
 *  - Urgencias | Imágenes | Pediatría | Cirugía
 */

import { drawLuciCharacter } from '../engine/characters.js';

const DOORS = [
  { id: 'urgencias', label: 'URGENCIAS', color: '#e63946', x: 560, y: 74, w: 68, h: 52 },
  { id: 'imagenes', label: 'IMÁGENES', color: '#0077b6', x: 560, y: 138, w: 68, h: 52 },
  { id: 'pediatria', label: 'PEDIATRÍA', color: '#f59e0b', x: 560, y: 202, w: 68, h: 52 },
  { id: 'cirugia', label: 'CIRUGÍA', color: '#7b2cbf', x: 560, y: 266, w: 68, h: 52 }
];

// Un caso único por departamento (garantiza que NUNCA se repita Imágenes ni ninguna otra área)
const UNIQUE_DEPARTMENT_CASES = [
  { doorId: 'urgencias', title: 'Crisis respiratoria aguda', tag: 'URGENCIAS', color: '#e63946' },
  { doorId: 'imagenes', title: 'Golpe fuerte — Rayos X', tag: 'IMÁGENES', color: '#0077b6' },
  { doorId: 'pediatria', title: 'Infante con fiebre alta', tag: 'PEDIATRÍA', color: '#f59e0b' },
  { doorId: 'cirugia', title: 'Fractura expuesta — Quirófano', tag: 'CIRUGÍA', color: '#7b2cbf' }
];

function buildShuffledCaseQueue() {
  const arr = UNIQUE_DEPARTMENT_CASES.map((c) => ({ ...c }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function spawnNextPatient(session) {
  if (!session.caseQueue || session.caseQueue.length === 0) {
    session.caseQueue = buildShuffledCaseQueue();
  }
  const pick = session.caseQueue.shift();
  session.stretcher = {
    x: 112,
    y: 196,
    grabbed: false,
    ...pick
  };
}

export function createHospitalSession(building) {
  const session = {
    building,
    delivered: 0,
    goal: 4, // 1 traslado a cada una de las 4 áreas SIN repetir ninguna
    timeLeft: 95,
    feedback: '🚑 Acércate a la camilla y pulsa [E / Espacio / Agarrar] para llevarla a su área',
    feedbackTimer: 3.5,
    caseQueue: buildShuffledCaseQueue(),
    luci: { x: 82, y: 196, facing: 'right', walkPhase: 0, moving: false },
    stretcher: null,
    staticObs: [
      { x: 225, y: 98, w: 42, h: 24, label: 'Carro', kind: 'cart' },
      { x: 350, y: 258, w: 44, h: 24, label: 'Insumos', kind: 'cart' },
      { x: 452, y: 146, w: 30, h: 30, label: 'Suero', kind: 'iv' },
      { x: 255, y: 266, w: 32, h: 30, label: 'Silla', kind: 'chair' }
    ],
    walkers: [
      { x: 295, y: 120, vy: 54, minY: 84, maxY: 306, shirt: '#48cae4' },
      { x: 412, y: 275, vy: -58, minY: 84, maxY: 306, shirt: '#90be6d' },
      { x: 495, y: 180, vy: 48, minY: 84, maxY: 306, shirt: '#f4a261' }
    ],
    doors: DOORS
  };
  spawnNextPatient(session);
  return session;
}

export function updateHospitalSession(session, input, dt) {
  session.timeLeft = Math.max(0, session.timeLeft - dt);
  if (session.feedbackTimer > 0) session.feedbackTimer = Math.max(0, session.feedbackTimer - dt);

  const { luci, stretcher, staticObs, walkers, doors } = session;

  for (const w of walkers) {
    w.y += w.vy * dt;
    if (w.y < w.minY) { w.y = w.minY; w.vy = Math.abs(w.vy); }
    if (w.y > w.maxY) { w.y = w.maxY; w.vy = -Math.abs(w.vy); }
  }

  const spd = stretcher.grabbed ? (input.turbo ? 205 : 158) : (input.turbo ? 245 : 190);
  const nx = Math.max(46, Math.min(556, luci.x + input.x * spd * dt));
  const ny = Math.max(76, Math.min(314, luci.y + input.y * spd * dt));

  const hitStatic = (tx, ty) =>
    staticObs.some((o) => tx + 15 > o.x && tx - 15 < o.x + o.w && ty + 13 > o.y && ty - 13 < o.y + o.h);

  if (!hitStatic(nx, luci.y)) luci.x = nx;
  if (!hitStatic(luci.x, ny)) luci.y = ny;

  luci.moving = Math.abs(input.x) > 0.08 || Math.abs(input.y) > 0.08;
  if (luci.moving) {
    luci.walkPhase += dt * 11;
    if (Math.abs(input.x) >= Math.abs(input.y)) luci.facing = input.x > 0 ? 'right' : 'left';
    else luci.facing = input.y > 0 ? 'down' : 'up';
  }

  if (input.grabPressed || input.jumpPressed || input.actionPressed) {
    if (stretcher.grabbed) {
      stretcher.grabbed = false;
    } else if (Math.hypot(luci.x - stretcher.x, luci.y - stretcher.y) < 62) {
      stretcher.grabbed = true;
      session.feedback = `🛏️ Camilla sujeta: llévala a la puerta de ${stretcher.tag}`;
      session.feedbackTimer = 2.6;
    }
  }

  if (stretcher.grabbed) {
    const dirOffX = luci.facing === 'left' ? -24 : luci.facing === 'right' ? 24 : 0;
    const dirOffY = luci.facing === 'up' ? -20 : luci.facing === 'down' ? 20 : 0;
    stretcher.x = Math.max(60, Math.min(568, luci.x + dirOffX));
    stretcher.y = Math.max(78, Math.min(314, luci.y + dirOffY));

    for (const w of walkers) {
      if (Math.hypot(stretcher.x - w.x, stretcher.y - w.y) < 25) {
        luci.x = Math.max(60, luci.x - 16);
        session.feedback = '⚠️ ¡Cuidado con los pacientes caminando en el pasillo!';
        session.feedbackTimer = 1.4;
      }
    }

    for (const d of doors) {
      if (stretcher.x >= d.x - 16 && stretcher.y >= d.y - 6 && stretcher.y <= d.y + d.h + 6) {
        if (d.id === stretcher.doorId) {
          session.delivered += 1;
          session.feedback = `✅ ¡Paciente entregado en ${d.label}! (${session.delivered}/${session.goal})`;
          session.feedbackTimer = 2.4;
          if (session.delivered >= session.goal) {
            return { won: true, exited: false };
          }
          luci.x = 84;
          luci.y = 196;
          spawnNextPatient(session);
        } else {
          luci.x -= 48;
          stretcher.x = luci.x + 20;
          session.feedback = `❌ Esa es ${d.label}. Este caso corresponde a ${stretcher.tag}.`;
          session.feedbackTimer = 2.4;
        }
        break;
      }
    }
  }

  if (session.timeLeft <= 0) {
    session.timeLeft = 50;
    session.feedback = '⏰ ¡Prisa! Llegó un nuevo turno de ambulancia.';
    session.feedbackTimer = 2.0;
  }

  return { won: false, exited: false };
}

export function renderHospitalSession(ctx, canvas, session) {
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

  // Piso de baldosas limpias (zona superior reservada para HUD y avisos; zona inferior libre para controles)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 64, 640, 266);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < 640; gx += 32) {
    ctx.beginPath(); ctx.moveTo(gx, 64); ctx.lineTo(gx, 330); ctx.stroke();
  }
  for (let gy = 64; gy < 330; gy += 32) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(640, gy); ctx.stroke();
  }
  // Muro inferior limpio
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 330, 640, 50);

  // Zona de llegada de ambulancia (izquierda)
  ctx.fillStyle = '#fef2f2';
  ctx.fillRect(0, 128, 80, 136);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 128, 76, 136);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(8, 154, 52, 82);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(30, 176, 8, 28);
  ctx.fillRect(20, 186, 28, 8);
  ctx.fillStyle = '#991b1b';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AMBULANCIA', 38, 144);

  // Las 4 puertas médicas (derecha)
  for (const d of session.doors) {
    const isTarget = d.id === session.stretcher.doorId;
    ctx.fillStyle = d.color;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.strokeStyle = isTarget ? '#fef08a' : '#ffffff';
    ctx.lineWidth = isTarget ? 3 : 1.5;
    ctx.strokeRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(d.label, d.x + d.w / 2, d.y + d.h / 2 + 3);
  }

  // Obstáculos médicos en pasillos
  for (const o of session.staticObs) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(o.x + 3, o.y + 4, o.w, o.h);
    ctx.fillStyle = o.kind === 'cart' ? '#64748b' : o.kind === 'iv' ? '#38bdf8' : '#475569';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(o.label, o.x + o.w / 2, o.y + o.h / 2 + 3);
  }

  // Pacientes/enfermeros caminando en pasillos
  for (const wk of session.walkers) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(wk.x, wk.y + 12, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = wk.shirt;
    ctx.fillRect(wk.x - 7, wk.y - 8, 14, 15);
    ctx.fillStyle = '#d4955a';
    ctx.beginPath(); ctx.arc(wk.x, wk.y - 14, 6, 0, Math.PI * 2); ctx.fill();
  }

  // Camilla con el paciente
  const st = session.stretcher;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(st.x - 20, st.y - 8, 42, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(st.x - 22, st.y - 11, 44, 22);
  ctx.strokeStyle = st.grabbed ? '#10b981' : st.color;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(st.x - 22, st.y - 11, 44, 22);
  ctx.fillStyle = st.color;
  ctx.fillRect(st.x - 16, st.y - 7, 26, 14);
  ctx.fillStyle = '#d4955a';
  ctx.beginPath(); ctx.arc(st.x + 14, st.y, 5, 0, Math.PI * 2); ctx.fill();

  if (!st.grabbed) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(st.x - 36, st.y - 30, 72, 15);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[E] AGARRAR', st.x, st.y - 19);
  }

  drawLuciCharacter(ctx, session.luci.x, session.luci.y, {
    walkPhase: session.luci.walkPhase,
    facing: session.luci.facing,
    moving: session.luci.moving,
    carrying: st.grabbed,
    scale: 1.0
  });

  // Barra superior HUD + Anuncios ARRIBA (jamás superpuestos con los controles inferiores)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 640, 64);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 62, 640, 2);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`🏥 Hospital San Antonio | Traslados: ${session.delivered}/${session.goal} (Sin repetir área) | ⏱️ ${Math.ceil(session.timeLeft)}s`, 10, 15);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 10.5px monospace';
  ctx.fillText(`Paciente actual: ${st.title} → Llevar a ${st.tag}`, 10, 32);

  if (session.feedbackTimer > 0 && session.feedback) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.96)';
    ctx.fillRect(10, 38, 620, 21);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 38, 620, 21);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(session.feedback, 320, 52);
  }

  ctx.restore();
}
