/**
 * ROLDA RPG2D — Minijuego de "Mi Foto" (Estudio Fotográfico y Tecnología de Mario)
 *
 * Objetivo:
 * Tomar 3 fotografías bien calibradas ajustando:
 *  - Sensibilidad ISO (100 .. 3200)
 *  - Apertura de diafragma (f/1.8 .. f/16)
 *  - Exposición / Velocidad de obturación (1/15s .. 1/1000s)
 *
 * 3 Escenarios reales:
 *  1) Foto Documento de una persona (estudio iluminado)
 *  2) Foto Reunión / Fiesta de un grupo de personas (interior nocturno)
 *  3) Foto a un Paisaje Amplio (Valle de Roldanillo, montañas y parapentes)
 *
 * Solo se necesita ganar UNA vez para reparar por completo "Mi Foto".
 */

import { drawNpcCharacter } from '../engine/characters.js';

const ISO_VALUES = [100, 200, 400, 800, 1600, 3200]; // +1 EV por paso
const APERTURE_VALUES = [
  { label: 'f/1.8', f: 1.8, ev: 3 },
  { label: 'f/2.8', f: 2.8, ev: 2 },
  { label: 'f/4', f: 4.0, ev: 1 },
  { label: 'f/5.6', f: 5.6, ev: 0 },
  { label: 'f/8', f: 8.0, ev: -1 },
  { label: 'f/11', f: 11.0, ev: -2 },
  { label: 'f/16', f: 16.0, ev: -3 }
];
const SHUTTER_VALUES = [
  { label: '1/15s', ev: 3, slow: true },
  { label: '1/30s', ev: 2, slow: true },
  { label: '1/60s', ev: 1, slow: false },
  { label: '1/125s', ev: 0, slow: false },
  { label: '1/250s', ev: -1, slow: false },
  { label: '1/500s', ev: -2, slow: false },
  { label: '1/1000s', ev: -3, slow: false }
];

const SCENARIOS = [
  {
    id: 'documento',
    title: '1/3 • Foto Documento (Estudio)',
    icon: '🪪',
    brief: 'Retrato formal con luz de estudio: evita grano (ISO bajo 100–200), rostro nítido (f/4–f/5.6) y exposición equilibrada.',
    // EV base del estudio: con ISO 100 (0), f/4 (+1), 1/250s (-1) => netEV = 0; o ISO 200 (+1), f/5.6 (0), 1/250s (-1) => netEV = 0
    sceneEvOffset: 0,
    idealIsoIdx: [0, 1], // 100 - 200
    idealApIdx: [2, 3], // f/4 - f/5.6
    idealShIdx: [3, 4], // 1/125s - 1/250s
    startIso: 4, // 1600 (mal calibrado a propósito)
    startAp: 0, // f/1.8
    startSh: 1 // 1/30s
  },
  {
    id: 'fiesta',
    title: '2/3 • Reunión / Fiesta (Grupo Nocturno)',
    icon: '🎉',
    brief: 'Interior nocturno con grupo en movimiento: sube ISO (800–1600), apertura luminosa (f/2.8–f/4) y obturación rápida (1/60s–1/125s) para que no salga movida.',
    // Con ISO 800 (+3), f/2.8 (+2), 1/125s (0) => raw = +5; sceneEvOffset = -5 => netEV = 0
    // Con ISO 1600 (+4), f/4 (+1), 1/125s (0) => raw = +5; netEV = 0
    sceneEvOffset: -5,
    idealIsoIdx: [3, 4], // 800 - 1600
    idealApIdx: [1, 2], // f/2.8 - f/4
    idealShIdx: [2, 3], // 1/60s - 1/125s
    startIso: 0, // 100 (muy oscuro!)
    startAp: 5, // f/11
    startSh: 5 // 1/500s
  },
  {
    id: 'paisaje',
    title: '3/3 • Paisaje Amplio (Valle de Roldanillo)',
    icon: '🏔️',
    brief: 'Día soleado con montañas y parapentes: ISO bajo (100–200), diafragma cerrado (f/8–f/16) para gran profundidad de campo y obturación rápida (1/250s–1/500s).',
    // Con ISO 100 (0), f/11 (-2), 1/250s (-1) => raw = -3; sceneEvOffset = +3 => netEV = 0
    // Con ISO 200 (+1), f/11 (-2), 1/500s (-2) => raw = -3; netEV = 0
    // Con ISO 100 (0), f/8 (-1), 1/500s (-2) => raw = -3; netEV = 0
    sceneEvOffset: 3,
    idealIsoIdx: [0, 1], // 100 - 200
    idealApIdx: [4, 5, 6], // f/8 - f/11 - f/16
    idealShIdx: [4, 5], // 1/250s - 1/500s
    startIso: 3, // 800 (sobreexpuesto!)
    startAp: 1, // f/2.8 (fondo borroso!)
    startSh: 2 // 1/60s
  }
];

function computeExposureEV(sc, isoIdx, apIdx, shIdx) {
  const isoEv = isoIdx; // 0..5
  const apEv = APERTURE_VALUES[apIdx].ev; // +3..-3
  const shEv = SHUTTER_VALUES[shIdx].ev; // +3..-3
  return isoEv + apEv + shEv + sc.sceneEvOffset;
}

export function createMiFotoSession(building) {
  const first = SCENARIOS[0];
  return {
    building,
    stageIdx: 0,
    completedCount: 0,
    isoIdx: first.startIso,
    apIdx: first.startAp,
    shIdx: first.startSh,
    selectedParam: 0, // 0=ISO, 1=Apertura, 2=Exposición/Velocidad
    navLockX: false,
    navLockY: false,
    shutterFlash: 0,
    stageAdvanceTimer: 0,
    hitRects: [],
    feedback: `📸 ${first.brief}`,
    feedbackColor: '#fef08a',
    ended: false,
    won: false,
    finishTimer: 0
  };
}

function loadStage(session, idx) {
  const sc = SCENARIOS[idx];
  session.stageIdx = idx;
  session.isoIdx = sc.startIso;
  session.apIdx = sc.startAp;
  session.shIdx = sc.startSh;
  session.selectedParam = 0;
  session.feedback = `📸 ${sc.brief}`;
  session.feedbackColor = '#fef08a';
}

function adjustParam(session, paramIdx, delta) {
  if (session.ended || session.stageAdvanceTimer > 0) return;
  if (paramIdx === 0) {
    session.isoIdx = Math.max(0, Math.min(ISO_VALUES.length - 1, session.isoIdx + delta));
  } else if (paramIdx === 1) {
    session.apIdx = Math.max(0, Math.min(APERTURE_VALUES.length - 1, session.apIdx + delta));
  } else if (paramIdx === 2) {
    session.shIdx = Math.max(0, Math.min(SHUTTER_VALUES.length - 1, session.shIdx + delta));
  }
}

export function shootMiFoto(session) {
  if (!session || session.ended || session.stageAdvanceTimer > 0) return;
  const sc = SCENARIOS[session.stageIdx];
  session.shutterFlash = 1.0;

  const ev = computeExposureEV(sc, session.isoIdx, session.apIdx, session.shIdx);
  const isoOk = sc.idealIsoIdx.includes(session.isoIdx);
  const apOk = sc.idealApIdx.includes(session.apIdx);
  const shOk = sc.idealShIdx.includes(session.shIdx);
  const evOk = Math.abs(ev) <= 1;

  if (isoOk && apOk && shOk && evOk) {
    session.completedCount += 1;
    session.feedbackColor = '#4ade80';
    if (session.stageIdx >= SCENARIOS.length - 1) {
      session.feedback = '🏆📸 ¡Las 3 fotografías quedaron de exposición profesional! "Mi Foto" reparado.';
      session.ended = true;
      session.won = true;
      session.finishTimer = 2.0;
    } else {
      session.feedback = `✅ ¡Foto perfecta en ${sc.title.slice(6)}! Preparando el siguiente escenario...`;
      session.stageAdvanceTimer = 1.15;
    }
    return;
  }

  // Diagnóstico técnico claro de Mario según lo que falló
  const issues = [];
  if (!isoOk) {
    issues.push(
      session.isoIdx > Math.max(...sc.idealIsoIdx)
        ? `ISO muy alto (${ISO_VALUES[session.isoIdx]} genera ruido/grano)`
        : `ISO muy bajo (${ISO_VALUES[session.isoIdx]} falta luz)`
    );
  }
  if (!apOk) {
    issues.push(
      session.apIdx < Math.min(...sc.idealApIdx)
        ? `Apertura muy abierta (${APERTURE_VALUES[session.apIdx].label} desenfoca demasiado)`
        : `Apertura muy cerrada (${APERTURE_VALUES[session.apIdx].label} quita demasiada luz)`
    );
  }
  if (!shOk) {
    issues.push(
      session.shIdx < Math.min(...sc.idealShIdx)
        ? `Exposición muy lenta (${SHUTTER_VALUES[session.shIdx].label} sale movida)`
        : `Exposición muy rápida (${SHUTTER_VALUES[session.shIdx].label} oscurece la toma)`
    );
  }
  if (!evOk) {
    issues.push(ev > 1 ? `Sobreexpuesta (EV +${ev})` : `Subexpuesta (EV ${ev})`);
  }
  session.feedbackColor = '#fca5a5';
  session.feedback = `⚠️ Ajusta tu cámara: ${issues.slice(0, 2).join(' • ')}.`;
}

export function handleMiFotoPointer(session, canvas, clientX, clientY) {
  if (!session || !canvas || session.ended) return;
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(canvas.width / 640, canvas.height / 380);
  const ox = (canvas.width - 640 * scale) / 2;
  const oy = (canvas.height - 380 * scale) / 2;
  const cx = ((clientX - rect.left) * (canvas.width / rect.width) - ox) / scale;
  const cy = ((clientY - rect.top) * (canvas.height / rect.height) - oy) / scale;

  for (const r of session.hitRects || []) {
    if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
      if (r.action === 'shoot') {
        shootMiFoto(session);
      } else if (r.action === 'dec') {
        session.selectedParam = r.param;
        adjustParam(session, r.param, -1);
      } else if (r.action === 'inc') {
        session.selectedParam = r.param;
        adjustParam(session, r.param, 1);
      } else if (r.action === 'select') {
        session.selectedParam = r.param;
      }
      return;
    }
  }
}

export function updateMiFotoSession(session, input, dt) {
  if (session.shutterFlash > 0) {
    session.shutterFlash = Math.max(0, session.shutterFlash - dt * 3.4);
  }

  if (session.stageAdvanceTimer > 0) {
    session.stageAdvanceTimer -= dt;
    if (session.stageAdvanceTimer <= 0) {
      loadStage(session, session.stageIdx + 1);
    }
    return { won: false, exited: false };
  }

  if (session.ended) {
    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0) {
        return { won: true, exited: false, photos: session.completedCount };
      }
    }
    return { won: false, exited: false };
  }

  // Navegación por teclado / joystick / gamepad
  if (input.y < -0.5 && !session.navLockY) {
    session.selectedParam = (session.selectedParam + 2) % 3;
    session.navLockY = true;
  } else if (input.y > 0.5 && !session.navLockY) {
    session.selectedParam = (session.selectedParam + 1) % 3;
    session.navLockY = true;
  } else if (Math.abs(input.y) < 0.25) {
    session.navLockY = false;
  }

  if (input.x < -0.5 && !session.navLockX) {
    adjustParam(session, session.selectedParam, -1);
    session.navLockX = true;
  } else if (input.x > 0.5 && !session.navLockX) {
    adjustParam(session, session.selectedParam, 1);
    session.navLockX = true;
  } else if (Math.abs(input.x) < 0.25) {
    session.navLockX = false;
  }

  if (input.jumpPressed || input.grabPressed || input.actionPressed) {
    shootMiFoto(session);
  }

  return { won: false, exited: false };
}

function drawViewfinderScene(ctx, sc, session, time) {
  const vx = 18;
  const vy = 52;
  const vw = 376;
  const vh = 236;

  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();

  const ev = computeExposureEV(sc, session.isoIdx, session.apIdx, session.shIdx);
  const apF = APERTURE_VALUES[session.apIdx].f;
  const isSlowShutter = SHUTTER_VALUES[session.shIdx].slow;

  if (sc.id === 'documento') {
    // Fondo de estudio fotográfico celeste claro con foco superior
    const grad = ctx.createLinearGradient(vx, vy, vx, vy + vh);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = grad;
    ctx.fillRect(vx, vy, vw, vh);

    // Silueta guía sutil de foto documento
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(vx + vw / 2, vy + 116, 48, 62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Persona posando para foto documento (busto centrado)
    const cx = vx + vw / 2;
    const cy = vy + 186;
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(cx - 56, cy - 26, 112, 86, 28);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 26);
    ctx.lineTo(cx, cy + 4);
    ctx.lineTo(cx + 18, cy - 26);
    ctx.closePath();
    ctx.fill();
    // Cuello y rostro detallado
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(cx - 14, cy - 48, 28, 26);
    ctx.beginPath();
    ctx.ellipse(cx, cy - 78, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cabello
    ctx.fillStyle = '#29170a';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 102, 37, 22, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 36, cy - 102, 10, 28);
    ctx.fillRect(cx + 26, cy - 102, 10, 28);
    // Ojos y sonrisa natural
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(cx - 13, cy - 82, 4, 0, Math.PI * 2);
    ctx.arc(cx + 13, cy - 82, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 14, cy - 84, 2, 2);
    ctx.fillRect(cx + 12, cy - 84, 2, 2);
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 66, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Si f/1.8 es muy abierto en retrato cercano, simular bordes de orejas/hombros desenfocados
    if (apF < 2.8) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.fillRect(vx, vy, 95, vh);
      ctx.fillRect(vx + vw - 95, vy, 95, vh);
    }
  } else if (sc.id === 'fiesta') {
    // Salón nocturno de fiesta en Roldanillo con guirnaldas de bombillos cálidos
    const bg = ctx.createLinearGradient(vx, vy, vx, vy + vh);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.65, '#312e81');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.fillRect(vx, vy, vw, vh);

    // Guirnalda de luces cálidas de fiesta
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(vx, vy + 28);
    ctx.quadraticCurveTo(vx + vw / 2, vy + 58, vx + vw, vy + 28);
    ctx.stroke();
    const bulbCols = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'];
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const bx = vx + t * vw;
      const by = vy + 28 + Math.sin(t * Math.PI) * 16;
      ctx.fillStyle = bulbCols[i % bulbCols.length];
      ctx.beginPath();
      ctx.arc(bx, by, apF <= 2.8 ? 6.5 : 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grupo de 5 amigos celebrando (con leve movimiento)
    const sway = Math.sin(time * 0.005) * 4;
    const guests = [
      { x: vx + 78, y: vy + 184, shirt: '#ec4899', hair: '#1c1917' },
      { x: vx + 134, y: vy + 178, shirt: '#0ea5e9', hair: '#451a03' },
      { x: vx + 190, y: vy + 186, shirt: '#f59e0b', hair: '#111827' },
      { x: vx + 248, y: vy + 178, shirt: '#10b981', hair: '#78350f' },
      { x: vx + 302, y: vy + 184, shirt: '#a855f7', hair: '#292524' }
    ];
    for (let idx = 0; idx < guests.length; idx++) {
      const g = guests[idx];
      const gx = g.x + sway * (idx % 2 === 0 ? 1 : -1);
      // Si la obturación es muy lenta (1/15s o 1/30s), dibujar estela fantasma de foto movida
      if (isSlowShutter) {
        ctx.globalAlpha = 0.32;
        drawNpcCharacter(ctx, { id: `pt_${idx}`, shirt: g.shirt, hair: g.hair, roaming: false }, gx - 8, g.y, 0);
        drawNpcCharacter(ctx, { id: `pt_${idx}`, shirt: g.shirt, hair: g.hair, roaming: false }, gx + 8, g.y, 0);
        ctx.globalAlpha = 1;
      }
      drawNpcCharacter(ctx, { id: `pt_${idx}`, shirt: g.shirt, hair: g.hair, roaming: false }, gx, g.y, time * 0.003);
    }
    // Mesa con torta y bebidas
    ctx.fillStyle = '#78350f';
    ctx.fillRect(vx + 64, vy + 206, 248, 30);
    ctx.fillStyle = '#fce7f3';
    ctx.fillRect(vx + 168, vy + 192, 40, 16);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(vx + 186, vy + 184, 3, 8);
  } else {
    // Paisaje amplio del Valle de Roldanillo con montañas, nubes, La Ermita y parapentes
    const sky = ctx.createLinearGradient(vx, vy, vx, vy + 150);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(0.7, '#7dd3fc');
    sky.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = sky;
    ctx.fillRect(vx, vy, vw, vh);

    // Sol brillante
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(vx + 318, vy + 42, 22, 0, Math.PI * 2);
    ctx.fill();

    // Cordillera Occidental
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(vx, vy + 160);
    ctx.lineTo(vx + 72, vy + 82);
    ctx.lineTo(vx + 155, vy + 114);
    ctx.lineTo(vx + 245, vy + 68);
    ctx.lineTo(vx + 335, vy + 106);
    ctx.lineTo(vx + vw, vy + 92);
    ctx.lineTo(vx + vw, vy + 160);
    ctx.closePath();
    ctx.fill();

    // Valle verde con cultivos y río
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(vx, vy + 154, vw, 86);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(vx, vy + 188, vw, 52);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(vx + 220, vy + 156);
    ctx.quadraticCurveTo(vx + 170, vy + 190, vx + 250, vy + 236);
    ctx.lineTo(vx + 286, vy + 236);
    ctx.quadraticCurveTo(vx + 206, vy + 190, vx + 240, vy + 156);
    ctx.closePath();
    ctx.fill();

    // Silueta de parapentes en el cielo
    const pgShift = Math.sin(time * 0.002) * 10;
    for (const [px, py, col] of [[vx + 108, vy + 58, '#ef4444'], [vx + 210, vy + 46, '#f59e0b'], [vx + 272, vy + 74, '#a855f7']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px + pgShift, py, 12, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + pgShift - 1.5, py + 4, 3, 5);
    }

    // Si la apertura es muy abierta (< f/8), las montañas lejanas pierden nitidez (velo de desenfoque)
    if (apF < 8) {
      ctx.fillStyle = `rgba(186, 230, 253, ${apF <= 2.8 ? 0.52 : 0.28})`;
      ctx.fillRect(vx, vy, vw, 152);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Fondo desenfocado (cierra más la apertura f/)', vx + vw / 2, vy + 144);
    }
  }

  // Simulación óptica de sobreexposición / subexposición en tiempo real
  if (ev > 0.5) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.84, (ev - 0.3) * 0.16)})`;
    ctx.fillRect(vx, vy, vw, vh);
  } else if (ev < -0.5) {
    ctx.fillStyle = `rgba(2, 6, 23, ${Math.min(0.86, (-ev - 0.3) * 0.17)})`;
    ctx.fillRect(vx, vy, vw, vh);
  }

  // Simulación de grano/ruido cuando ISO excede lo recomendado
  const maxGoodIso = Math.max(...sc.idealIsoIdx);
  if (session.isoIdx > maxGoodIso) {
    const grainDensity = (session.isoIdx - maxGoodIso) * 75;
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < grainDensity; i++) {
      const gx = vx + ((i * 53 + Math.floor(time * 0.1)) % vw);
      const gy = vy + ((i * 37) % vh);
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Rejilla de tercios y retícula de enfoque del visor DSLR
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(vx + vw / 3, vy); ctx.lineTo(vx + vw / 3, vy + vh);
  ctx.moveTo(vx + (vw * 2) / 3, vy); ctx.lineTo(vx + (vw * 2) / 3, vy + vh);
  ctx.moveTo(vx, vy + vh / 3); ctx.lineTo(vx + vw, vy + vh / 3);
  ctx.moveTo(vx, vy + (vh * 2) / 3); ctx.lineTo(vx + vw, vy + (vh * 2) / 3);
  ctx.stroke();

  // Cuadro AF central
  ctx.strokeStyle = Math.abs(ev) <= 1 ? '#4ade80' : '#facc15';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(vx + vw / 2 - 24, vy + vh / 2 - 18, 48, 36);

  // Flash de obturador al disparar
  if (session.shutterFlash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${session.shutterFlash * 0.85})`;
    ctx.fillRect(vx, vy, vw, vh);
  }

  ctx.restore();

  // Marco del visor + Fotómetro EV en la base del visor
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(vx, vy, vw, vh);

  const meterY = vy + vh + 10;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(vx, meterY, vw, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FOTÓMETRO EV:', vx + 10, meterY + 14);
  const clampedEv = Math.max(-4, Math.min(4, ev));
  const mBarX = vx + 102;
  const mBarW = 248;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(mBarX, meterY + 7, mBarW, 10);
  // Zona ideal EV (-1..+1)
  ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
  ctx.fillRect(mBarX + mBarW * 0.375, meterY + 7, mBarW * 0.25, 10);
  const evPos = mBarX + ((clampedEv + 4) / 8) * mBarW;
  ctx.fillStyle = Math.abs(ev) <= 1 ? '#4ade80' : '#f87171';
  ctx.fillRect(evPos - 3, meterY + 4, 6, 16);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('-3 (Oscura)        0 (Óptima)        +3 (Quemada)', mBarX + mBarW / 2, meterY + 29);
}

export function renderMiFotoSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#0b132b';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const ox = (w - 640 * scale) / 2;
  const oy = (h - 380 * scale) / 2;
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  const sc = SCENARIOS[session.stageIdx] || SCENARIOS[0];
  session.hitRects = [];

  // === HUD SUPERIOR ===
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 640, 44);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`📷 MI FOTO (Mario) — ${sc.icon} ${sc.title}`, 14, 19);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`Fotos: ${session.completedCount}/3`, 626, 19);

  ctx.fillStyle = session.feedbackColor || '#fef08a';
  ctx.font = 'bold 9.2px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(session.feedback.slice(0, 92), 14, 36);

  // === VISOR ÓPTICO IZQUIERDO ===
  drawViewfinderScene(ctx, sc, session, time);

  // === PANEL DE CONTROLES MANUALES DE CÁMARA (DERECHA) ===
  const px = 408;
  const pw = 216;
  const params = [
    { idx: 0, title: 'SENSIBILIDAD ISO', value: `ISO ${ISO_VALUES[session.isoIdx]}`, sub: 'Más alto = más luz y grano' },
    { idx: 1, title: 'APERTURA (f/)', value: APERTURE_VALUES[session.apIdx].label, sub: 'f/ bajo = más luz y bokeh' },
    { idx: 2, title: 'EXPOSICIÓN / VEL.', value: SHUTTER_VALUES[session.shIdx].label, sub: 'Rápida congela movimiento' }
  ];

  params.forEach((p, i) => {
    const py = 54 + i * 74;
    const isSel = session.selectedParam === p.idx;
    ctx.fillStyle = isSel ? '#1e3a5f' : '#1e293b';
    ctx.beginPath();
    ctx.roundRect(px, py, pw, 64, 9);
    ctx.fill();
    ctx.strokeStyle = isSel ? '#ffd166' : '#475569';
    ctx.lineWidth = isSel ? 2.4 : 1.4;
    ctx.stroke();

    session.hitRects.push({ x: px, y: py, w: pw, h: 64, action: 'select', param: p.idx });

    ctx.fillStyle = isSel ? '#ffd166' : '#94a3b8';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.title, px + pw / 2, py + 15);

    // Botón -
    const decRect = { x: px + 10, y: py + 22, w: 38, h: 28, action: 'dec', param: p.idx };
    const incRect = { x: px + pw - 48, y: py + 22, w: 38, h: 28, action: 'inc', param: p.idx };
    session.hitRects.unshift(decRect, incRect);

    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(decRect.x, decRect.y, decRect.w, decRect.h, 6); ctx.fill();
    ctx.beginPath(); ctx.roundRect(incRect.x, incRect.y, incRect.w, incRect.h, 6); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('−', decRect.x + 19, decRect.y + 19);
    ctx.fillText('+', incRect.x + 19, incRect.y + 19);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(p.value, px + pw / 2, py + 41);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '8px monospace';
    ctx.fillText(p.sub, px + pw / 2, py + 58);
  });

  // Botón grande de Disparador 📸 TOMAR FOTO
  const shootRect = { x: px, y: 282, w: pw, h: 48, action: 'shoot' };
  session.hitRects.unshift(shootRect);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.roundRect(shootRect.x, shootRect.y, shootRect.w, shootRect.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('📸 TOMAR FOTO [Espacio]', shootRect.x + shootRect.w / 2, shootRect.y + 29);

  // Nota rápida de controles abajo
  ctx.fillStyle = '#94a3b8';
  ctx.font = '8.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('🖱️ Toca − / + y 📸 TOMAR FOTO   •   ⌨️ ↑/↓ parámetro • ←/→ ajustar • Espacio/E disparar', 18, 362);

  // Pantalla de victoria
  if (session.ended && session.won) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(96, 118, 448, 138, 14);
    ctx.fill();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🏆📸 ¡SESIÓN COMPLETADA EN MI FOTO!', 320, 158);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('Calibraste ISO, Apertura y Exposición en los 3 escenarios.', 320, 188);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText('¡Local comercial "Mi Foto" de Mario reparado al 100%!', 320, 218);
  }

  ctx.restore();
}
