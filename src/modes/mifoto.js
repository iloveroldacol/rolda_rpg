/**
 * ROLDA RPG2D — Minijuego Full-Screen de "Mi Foto" (Estudio Fotográfico y Tecnología de Mario)
 *
 * 2 Sesiones rotativas de 3 escenarios (6 escenarios distintos en total):
 *  Sesión A (1ª visita):
 *    1) Foto Documento de una persona (estudio iluminado)
 *    2) Reunión / Fiesta de un grupo de personas (interior nocturno)
 *    3) Paisaje Amplio del Valle de Roldanillo (montañas, río y parapentes)
 *  Sesión B (siguientes visitas):
 *    4) Parapente Acrobático en el Voladero Aguapanela (alta velocidad de obturación)
 *    5) La Ermita Iluminada al Anochecer (exposición lenta en trípode)
 *    6) Macro de Colibrí y Flor de Café (apertura muy abierta / bokeh + congelado de alas)
 *
 * Solo se necesita ganar UNA sesión para reparar "Mi Foto".
 */

import { drawNpcCharacter } from '../engine/characters.js';

const ISO_VALUES = [100, 200, 400, 800, 1600, 3200]; // EV: 0..+5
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

const SCENARIO_SETS = [
  // SET A: Sesión clásica (Documento, Fiesta Grupal, Paisaje Amplio)
  [
    {
      id: 'documento',
      title: '1/3 • Foto Documento (Estudio)',
      icon: '🪪',
      brief: 'Retrato con focos de estudio: ISO bajo (100–400), apertura media (f/4–f/8) y velocidad media (1/60s–1/250s).',
      sceneEvOffset: 0,
      idealIsoIdx: [0, 1, 2],
      idealApIdx: [2, 3, 4],
      idealShIdx: [2, 3, 4],
      startIso: 4,
      startAp: 0,
      startSh: 1
    },
    {
      id: 'fiesta',
      title: '2/3 • Reunión / Fiesta (Grupo Nocturno)',
      icon: '🎉',
      brief: 'Fiesta nocturna con grupo en movimiento: ISO alto (800–3200), apertura luminosa (f/1.8–f/4) y obturación rápida (1/60s–1/250s).',
      sceneEvOffset: -5,
      idealIsoIdx: [3, 4, 5],
      idealApIdx: [0, 1, 2],
      idealShIdx: [2, 3, 4],
      startIso: 0,
      startAp: 5,
      startSh: 5
    },
    {
      id: 'paisaje',
      title: '3/3 • Paisaje Amplio (Valle de Roldanillo)',
      icon: '🏔️',
      brief: 'Día soleado con montañas y parapentes: ISO bajo (100–200), diafragma cerrado (f/8–f/16) y velocidad rápida (1/125s–1/500s).',
      sceneEvOffset: 3,
      idealIsoIdx: [0, 1],
      idealApIdx: [4, 5, 6],
      idealShIdx: [3, 4, 5],
      startIso: 3,
      startAp: 1,
      startSh: 1
    }
  ],
  // SET B: Nueva sesión profesional (Parapente en acción, La Ermita Nocturna, Macro Colibrí y Café)
  [
    {
      id: 'parapente_accion',
      title: '1/3 • Parapente Acrobático (Aguapanela)',
      icon: '🪂',
      brief: 'Acción rápida bajo el sol: congela el vuelo con obturación muy rápida (1/500s–1/1000s), ISO bajo (100–400) y f/4–f/8.',
      sceneEvOffset: 2,
      idealIsoIdx: [0, 1, 2],
      idealApIdx: [2, 3, 4],
      idealShIdx: [5, 6],
      startIso: 4,
      startAp: 0,
      startSh: 1
    },
    {
      id: 'ermita_noche',
      title: '2/3 • La Ermita Iluminada (Nocturna)',
      icon: '⛪',
      brief: 'Patrimonio iluminado de noche con trípode: exposición lenta (1/15s–1/60s), apertura luminosa (f/2.8–f/5.6) e ISO medio (400–1600).',
      sceneEvOffset: -5,
      idealIsoIdx: [2, 3, 4],
      idealApIdx: [1, 2, 3],
      idealShIdx: [0, 1, 2],
      startIso: 0,
      startAp: 6,
      startSh: 6
    },
    {
      id: 'macro_cafe',
      title: '3/3 • Macro: Colibrí y Flor de Café',
      icon: '🌺',
      brief: 'Primer plano artístico: abre el diafragma (f/1.8–f/2.8) para fondo bokeh, congela las alas (1/250s–1/1000s) e ISO 100–400.',
      sceneEvOffset: -1,
      idealIsoIdx: [0, 1, 2],
      idealApIdx: [0, 1],
      idealShIdx: [4, 5, 6],
      startIso: 5,
      startAp: 5,
      startSh: 0
    }
  ]
];

let visitCounter = 0;

function computeExposureEV(sc, isoIdx, apIdx, shIdx) {
  const isoEv = isoIdx; // 0..5
  const apEv = APERTURE_VALUES[apIdx].ev; // +3..-3
  const shEv = SHUTTER_VALUES[shIdx].ev; // +3..-3
  return isoEv + apEv + shEv + sc.sceneEvOffset;
}

function getParamGuidance(valIdx, idealList) {
  if (idealList.includes(valIdx)) return { ok: true, dir: 0, label: '✓ Óptimo', color: '#4ade80' };
  const minI = Math.min(...idealList);
  const maxI = Math.max(...idealList);
  if (valIdx < minI) return { ok: false, dir: 1, label: '▲ Sube', color: '#fbbf24' };
  return { ok: false, dir: -1, label: '▼ Baja', color: '#fb923c' };
}

export function createMiFotoSession(building, forceSetIdx = null) {
  const setIdx = forceSetIdx !== null ? forceSetIdx % SCENARIO_SETS.length : visitCounter % SCENARIO_SETS.length;
  visitCounter += 1;
  const scenarios = SCENARIO_SETS[setIdx];
  const first = scenarios[0];

  return {
    building,
    setIdx,
    setName: setIdx === 0 ? 'Sesión A (Clásica)' : 'Sesión B (Especial Roldanillo)',
    scenarios,
    stageIdx: 0,
    completedCount: 0,
    isoIdx: first.startIso,
    apIdx: first.startAp,
    shIdx: first.startSh,
    selectedParam: 0,
    navLockX: false,
    navLockY: false,
    shutterFlash: 0,
    stageAdvanceTimer: 0,
    marioMood: 'coach', // 'coach' | 'happy' | 'warn'
    marioMoodTimer: 0,
    hitRects: [],
    feedback: `📸 ${first.brief}`,
    feedbackColor: '#fef08a',
    ended: false,
    won: false,
    exitRequested: false,
    finishTimer: 0
  };
}

function loadStage(session, idx) {
  const sc = session.scenarios[idx];
  session.stageIdx = idx;
  session.isoIdx = sc.startIso;
  session.apIdx = sc.startAp;
  session.shIdx = sc.startSh;
  session.selectedParam = 0;
  session.marioMood = 'coach';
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
  const sc = session.scenarios[session.stageIdx];
  session.shutterFlash = 1.0;

  const ev = computeExposureEV(sc, session.isoIdx, session.apIdx, session.shIdx);
  const isoOk = sc.idealIsoIdx.includes(session.isoIdx);
  const apOk = sc.idealApIdx.includes(session.apIdx);
  const shOk = sc.idealShIdx.includes(session.shIdx);
  // Si los 3 diales están en zona ideal, permitir hasta |EV| <= 2 para evitar rechazos injustos
  const evOk = Math.abs(ev) <= 1.5 || (isoOk && apOk && shOk && Math.abs(ev) <= 2);

  if (isoOk && apOk && shOk && evOk) {
    session.completedCount += 1;
    session.marioMood = 'happy';
    session.marioMoodTimer = 1.6;
    session.feedbackColor = '#4ade80';
    if (session.stageIdx >= session.scenarios.length - 1) {
      session.feedback = `🏆📸 ¡Las 3 fotografías de ${session.setName} quedaron de exposición profesional!`;
      session.ended = true;
      session.won = true;
      session.finishTimer = 2.0;
    } else {
      session.feedback = `✅ ¡Excelente toma en ${sc.title.slice(6)}! Mario prepara el siguiente escenario...`;
      session.stageAdvanceTimer = 1.1;
    }
    return;
  }

  session.marioMood = 'warn';
  session.marioMoodTimer = 1.5;
  const issues = [];
  if (!isoOk) {
    issues.push(
      session.isoIdx > Math.max(...sc.idealIsoIdx)
        ? `Baja el ISO (${ISO_VALUES[session.isoIdx]} da mucho grano)`
        : `Sube el ISO (${ISO_VALUES[session.isoIdx]} falta sensibilidad)`
    );
  }
  if (!apOk) {
    issues.push(
      session.apIdx < Math.min(...sc.idealApIdx)
        ? `Cierra Apertura (${APERTURE_VALUES[session.apIdx].label} desenfoca mucho)`
        : `Abre Apertura (${APERTURE_VALUES[session.apIdx].label} entra poca luz)`
    );
  }
  if (!shOk) {
    issues.push(
      session.shIdx < Math.min(...sc.idealShIdx)
        ? `Acelera Exposición (${SHUTTER_VALUES[session.shIdx].label} sale movida)`
        : `Reduce Velocidad (${SHUTTER_VALUES[session.shIdx].label} entra poca luz)`
    );
  }
  if (!evOk) {
    issues.push(ev > 1.5 ? `Sobreexpuesta (EV +${ev}, baja luz)` : `Subexpuesta (EV ${ev}, sube luz)`);
  }
  session.feedbackColor = '#fca5a5';
  session.feedback = `⚠️ Mario aconseja: ${issues.slice(0, 2).join(' • ')}.`;
}

export function handleMiFotoPointer(session, canvas, clientX, clientY) {
  if (!session || !canvas) return;
  const rect = canvas.getBoundingClientRect();
  const sx = (clientX - rect.left) * (canvas.width / rect.width);
  const sy = (clientY - rect.top) * (canvas.height / rect.height);

  for (const r of session.hitRects || []) {
    if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
      if (r.action === 'exit') {
        session.exitRequested = true;
      } else if (session.ended) {
        return;
      } else if (r.action === 'shoot') {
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
  if (session.exitRequested) {
    return { won: false, exited: true };
  }
  if (session.shutterFlash > 0) {
    session.shutterFlash = Math.max(0, session.shutterFlash - dt * 3.4);
  }
  if (session.marioMoodTimer > 0) {
    session.marioMoodTimer = Math.max(0, session.marioMoodTimer - dt);
    if (session.marioMoodTimer <= 0 && !session.ended) session.marioMood = 'coach';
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

function drawViewfinderScene(ctx, sc, session, time, vx, vy, vw, vh) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();

  const ev = computeExposureEV(sc, session.isoIdx, session.apIdx, session.shIdx);
  const apF = APERTURE_VALUES[session.apIdx].f;
  const isSlowShutter = SHUTTER_VALUES[session.shIdx].slow;

  if (sc.id === 'documento') {
    const grad = ctx.createLinearGradient(vx, vy, vx, vy + vh);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = grad;
    ctx.fillRect(vx, vy, vw, vh);

    // Focos softbox laterales del estudio
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(vx, vy); ctx.lineTo(vx + vw * 0.28, vy); ctx.lineTo(vx + vw * 0.14, vy + vh); ctx.lineTo(vx, vy + vh); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(vx + vw, vy); ctx.lineTo(vx + vw * 0.72, vy); ctx.lineTo(vx + vw * 0.86, vy + vh); ctx.lineTo(vx + vw, vy + vh); ctx.closePath(); ctx.fill();

    // Silueta guía de foto documento
    const cx = vx + vw / 2;
    const cy = vy + vh * 0.76;
    const scUnit = Math.min(vw / 380, vh / 240);
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, vy + vh * 0.46, 52 * scUnit, 66 * scUnit, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Persona posando (parpadeo y leve respiración animada)
    const breath = Math.sin(time * 0.003) * 2.2 * scUnit;
    const blink = (Math.floor(time / 120) % 28) === 0;
    ctx.save();
    ctx.translate(cx, cy + breath);
    ctx.scale(scUnit, scUnit);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath(); ctx.roundRect(-62, -26, 124, 96, 30); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-20, -26); ctx.lineTo(0, 8); ctx.lineTo(20, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(-5, -18); ctx.lineTo(5, -18); ctx.lineTo(7, 14); ctx.lineTo(0, 22); ctx.lineTo(-7, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-15, -52, 30, 30);
    ctx.beginPath(); ctx.ellipse(0, -84, 36, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#29170a';
    ctx.beginPath(); ctx.ellipse(0, -108, 39, 23, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-38, -108, 10, 30);
    ctx.fillRect(28, -108, 10, 30);
    // Ojos con parpadeo
    ctx.fillStyle = '#111827';
    if (blink) {
      ctx.fillRect(-19, -87, 11, 2.5);
      ctx.fillRect(8, -87, 11, 2.5);
    } else {
      ctx.beginPath();
      ctx.arc(-13, -87, 4.2, 0, Math.PI * 2);
      ctx.arc(13, -87, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-14.5, -89, 2.2, 2.2);
      ctx.fillRect(11.5, -89, 2.2, 2.2);
    }
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -70, 12, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.stroke();
    ctx.restore();

    if (apF < 2.8) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.36)';
      ctx.fillRect(vx, vy, vw * 0.24, vh);
      ctx.fillRect(vx + vw * 0.76, vy, vw * 0.24, vh);
    }
  } else if (sc.id === 'fiesta') {
    const bg = ctx.createLinearGradient(vx, vy, vx, vy + vh);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.65, '#312e81');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.fillRect(vx, vy, vw, vh);

    // Luces disco giratorias suaves + confeti animado
    const glowX = vx + vw * (0.5 + Math.sin(time * 0.0018) * 0.3);
    const radG = ctx.createRadialGradient(glowX, vy + vh * 0.25, 10, glowX, vy + vh * 0.25, vw * 0.4);
    radG.addColorStop(0, 'rgba(244, 114, 182, 0.26)');
    radG.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = radG;
    ctx.fillRect(vx, vy, vw, vh);

    // Guirnalda de bombillos cálidos
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(vx, vy + vh * 0.12);
    ctx.quadraticCurveTo(vx + vw / 2, vy + vh * 0.26, vx + vw, vy + vh * 0.12);
    ctx.stroke();
    const bulbCols = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'];
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const bx = vx + t * vw;
      const by = vy + vh * 0.12 + Math.sin(t * Math.PI) * vh * 0.07;
      ctx.fillStyle = bulbCols[i % bulbCols.length];
      ctx.beginPath();
      ctx.arc(bx, by, apF <= 2.8 ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Confeti cayendo
    for (let i = 0; i < 18; i++) {
      const cx = vx + ((i * 73 + time * 0.025) % vw);
      const cy = vy + ((i * 41 + time * 0.04) % (vh * 0.72));
      ctx.fillStyle = bulbCols[i % bulbCols.length];
      ctx.fillRect(cx, cy, 4, 4);
    }

    // Grupo de 5 amigos bailando y celebrando
    const sway = Math.sin(time * 0.0055) * 6;
    const guests = [
      { fx: 0.18, fy: 0.76, shirt: '#ec4899', hair: '#1c1917' },
      { fx: 0.34, fy: 0.72, shirt: '#0ea5e9', hair: '#451a03' },
      { fx: 0.50, fy: 0.77, shirt: '#f59e0b', hair: '#111827' },
      { fx: 0.66, fy: 0.72, shirt: '#10b981', hair: '#78350f' },
      { fx: 0.82, fy: 0.76, shirt: '#a855f7', hair: '#292524' }
    ];
    for (let idx = 0; idx < guests.length; idx++) {
      const g = guests[idx];
      const gx = vx + vw * g.fx + sway * (idx % 2 === 0 ? 1 : -1);
      const gy = vy + vh * g.fy + Math.abs(Math.sin(time * 0.006 + idx)) * -5;
      if (isSlowShutter) {
        ctx.globalAlpha = 0.3;
        drawNpcCharacter(ctx, { id: `pt_${idx}`, shirt: g.shirt, hair: g.hair, roaming: false }, gx - 10, gy, 0);
        drawNpcCharacter(ctx, { id: `pt_${idx}`, shirt: g.shirt, hair: g.hair, roaming: false }, gx + 10, gy, 0);
        ctx.globalAlpha = 1;
      }
      drawNpcCharacter(ctx, { id: `pt_${idx}`, shirt: g.shirt, hair: g.hair, roaming: false }, gx, gy, time * 0.004);
    }

    // Mesa festiva con pastel y velas encendidas
    ctx.fillStyle = '#78350f';
    ctx.fillRect(vx + vw * 0.14, vy + vh * 0.84, vw * 0.72, vh * 0.16);
    ctx.fillStyle = '#fce7f3';
    ctx.fillRect(vx + vw * 0.44, vy + vh * 0.76, vw * 0.12, vh * 0.09);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(vx + vw * 0.5, vy + vh * 0.74, 4 + Math.sin(time * 0.02), 0, Math.PI * 2);
    ctx.fill();
  } else if (sc.id === 'paisaje') {
    const sky = ctx.createLinearGradient(vx, vy, vx, vy + vh * 0.65);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(0.7, '#7dd3fc');
    sky.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = sky;
    ctx.fillRect(vx, vy, vw, vh);

    // Sol y nubes desplazándose
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(vx + vw * 0.84, vy + vh * 0.18, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 3; i++) {
      const cx = vx + ((i * 150 + time * 0.015) % (vw + 80)) - 40;
      const cy = vy + 28 + i * 22;
      ctx.beginPath(); ctx.ellipse(cx, cy, 28, 10, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Cordillera Occidental
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(vx, vy + vh * 0.66);
    ctx.lineTo(vx + vw * 0.19, vy + vh * 0.34);
    ctx.lineTo(vx + vw * 0.42, vy + vh * 0.48);
    ctx.lineTo(vx + vw * 0.65, vy + vh * 0.28);
    ctx.lineTo(vx + vw * 0.88, vy + vh * 0.44);
    ctx.lineTo(vx + vw, vy + vh * 0.38);
    ctx.lineTo(vx + vw, vy + vh * 0.66);
    ctx.closePath();
    ctx.fill();

    // Valle verde y río Cauca
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(vx, vy + vh * 0.64, vw, vh * 0.36);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(vx, vy + vh * 0.78, vw, vh * 0.22);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(vx + vw * 0.56, vy + vh * 0.64);
    ctx.quadraticCurveTo(vx + vw * 0.42, vy + vh * 0.8, vx + vw * 0.66, vy + vh);
    ctx.lineTo(vx + vw * 0.75, vy + vh);
    ctx.quadraticCurveTo(vx + vw * 0.52, vy + vh * 0.8, vx + vw * 0.62, vy + vh * 0.64);
    ctx.closePath();
    ctx.fill();

    // Parapentes planeando
    const pgShift = Math.sin(time * 0.0018) * 18;
    for (const [fx, fy, col] of [[0.28, 0.26, '#ef4444'], [0.54, 0.2, '#f59e0b'], [0.72, 0.32, '#a855f7']]) {
      const px = vx + vw * fx + pgShift;
      const py = vy + vh * fy;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, py, 14, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px - 1.5, py + 4, 3, 6);
    }

    if (apF < 8) {
      ctx.fillStyle = `rgba(186, 230, 253, ${apF <= 2.8 ? 0.5 : 0.26})`;
      ctx.fillRect(vx, vy, vw, vh * 0.64);
    }
  } else if (sc.id === 'parapente_accion') {
    // Escena 4: Parapente acrobático cruzando el cielo a gran velocidad
    const sky = ctx.createLinearGradient(vx, vy, vx, vy + vh);
    sky.addColorStop(0, '#0369a1');
    sky.addColorStop(0.65, '#38bdf8');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(vx, vy, vw, vh);

    // Cordillera inferior
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.moveTo(vx, vy + vh);
    ctx.lineTo(vx + vw * 0.25, vy + vh * 0.74);
    ctx.lineTo(vx + vw * 0.6, vy + vh * 0.84);
    ctx.lineTo(vx + vw, vy + vh * 0.7);
    ctx.lineTo(vx + vw, vy + vh);
    ctx.closePath();
    ctx.fill();

    // Parapente acrobático rápido
    const tLoop = (time * 0.0024) % (Math.PI * 2);
    const px = vx + vw * 0.5 + Math.cos(tLoop) * vw * 0.28;
    const py = vy + vh * 0.42 + Math.sin(tLoop * 2) * vh * 0.14;
    const drawGlider = (gx, gy, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(gx, gy);
      ctx.rotate(Math.sin(tLoop) * 0.28);
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(0, -14, 36, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(0, -14, 22, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-30, -14); ctx.lineTo(0, 14);
      ctx.moveTo(30, -14); ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(-7, 10, 14, 16, 4); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, 6, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };
    if (session.shIdx < 5) {
      drawGlider(px - 22, py + 4, 0.25);
      drawGlider(px - 11, py + 2, 0.42);
    }
    drawGlider(px, py, 1);
  } else if (sc.id === 'ermita_noche') {
    // Escena 5: La Ermita iluminada al anochecer con estrellas y luciérnagas
    const night = ctx.createLinearGradient(vx, vy, vx, vy + vh);
    night.addColorStop(0, '#020617');
    night.addColorStop(0.55, '#1e1b4b');
    night.addColorStop(1, '#1e293b');
    ctx.fillStyle = night;
    ctx.fillRect(vx, vy, vw, vh);

    // Estrellas y luna creciente
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(vx + vw * 0.82, vy + vh * 0.18, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.arc(vx + vw * 0.84, vy + vh * 0.16, 14, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 24; i++) {
      const sx = vx + ((i * 67) % vw);
      const sy = vy + ((i * 29) % (vh * 0.45));
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.003 + i));
      ctx.fillStyle = `rgba(255,255,255,${tw})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Colina y fachada blanca iluminada de La Ermita
    ctx.fillStyle = '#0f291e';
    ctx.fillRect(vx, vy + vh * 0.74, vw, vh * 0.26);
    const ex = vx + vw * 0.5;
    const ey = vy + vh * 0.74;
    // Reflectores cálidos
    const beam = ctx.createRadialGradient(ex, ey - 30, 12, ex, ey - 30, 120);
    beam.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
    beam.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(vx, vy, vw, vh);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(ex - 62, ey - 74, 124, 74);
    ctx.fillStyle = '#b45309';
    ctx.beginPath(); ctx.moveTo(ex - 70, ey - 74); ctx.lineTo(ex, ey - 118); ctx.lineTo(ex + 70, ey - 74); ctx.closePath(); ctx.fill();
    // Campanario + Cruz dorada
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(ex - 20, ey - 144, 40, 32);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(ex - 2, ey - 162, 4, 20);
    ctx.fillRect(ex - 8, ey - 156, 16, 4);
    // Puerta y ventanas cálidas
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.roundRect(ex - 16, ey - 42, 32, 42, [14, 14, 0, 0]); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(ex - 38, ey - 46, 8, 0, Math.PI * 2); ctx.arc(ex + 38, ey - 46, 8, 0, Math.PI * 2); ctx.fill();

    // Luciérnagas danzando
    for (let i = 0; i < 10; i++) {
      const fx = vx + vw * (0.14 + 0.72 * ((i * 0.13) % 1)) + Math.sin(time * 0.002 + i * 2) * 14;
      const fy = vy + vh * 0.68 + Math.cos(time * 0.0025 + i) * 18;
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Escena 6: Macro Colibrí y Flor de Café
    const bg = ctx.createLinearGradient(vx, vy, vx + vw, vy + vh);
    bg.addColorStop(0, '#064e3b');
    bg.addColorStop(0.5, '#15803d');
    bg.addColorStop(1, '#14532d');
    ctx.fillStyle = bg;
    ctx.fillRect(vx, vy, vw, vh);

    // Círculos bokeh de fondo si la apertura es abierta (f/1.8 - f/2.8)
    const bokehR = apF <= 2.8 ? 22 : apF <= 4 ? 11 : 4;
    for (let i = 0; i < 12; i++) {
      const bx = vx + ((i * 71) % vw);
      const by = vy + ((i * 47) % vh);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(134, 239, 172, 0.22)' : 'rgba(253, 224, 71, 0.18)';
      ctx.beginPath(); ctx.arc(bx, by, bokehR, 0, Math.PI * 2); ctx.fill();
    }

    // Rama de café con granos rojos y flores blancas
    const fx = vx + vw * 0.66;
    const fy = vy + vh * 0.56;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(vx + vw, vy + vh * 0.72);
    ctx.quadraticCurveTo(fx + 20, fy + 10, fx - 40, fy + 26);
    ctx.stroke();
    // Hojas verdes brillantes
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(fx + 24, fy + 30, 34, 14, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fx - 12, fy + 40, 30, 12, -0.35, 0, Math.PI * 2); ctx.fill();
    // Granos maduros de café
    ctx.fillStyle = '#dc2626';
    for (const [dx, dy] of [[18, 12], [32, 16], [8, 22]]) {
      ctx.beginPath(); ctx.arc(fx + dx, fy + dy, 7, 0, Math.PI * 2); ctx.fill();
    }
    // Flor blanca de café
    ctx.fillStyle = '#ffffff';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx - 18 + Math.cos(a) * 14, fy + Math.sin(a) * 14, 12, 5.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(fx - 18, fy, 6, 0, Math.PI * 2); ctx.fill();

    // Colibrí esmeralda aleteando
    const hx = vx + vw * 0.36;
    const hy = vy + vh * 0.46 + Math.sin(time * 0.008) * 6;
    const wingY = Math.sin(time * 0.045) * 16;
    // Alas (si velocidad < 1/250s, salen borrosas)
    ctx.fillStyle = session.shIdx < 4 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(125, 211, 252, 0.85)';
    ctx.beginPath();
    ctx.ellipse(hx - 14, hy - 10 + wingY * 0.5, session.shIdx < 4 ? 30 : 22, session.shIdx < 4 ? 14 : 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Cuerpo verde esmeralda y pico
    ctx.fillStyle = '#10b981';
    ctx.beginPath(); ctx.ellipse(hx, hy, 22, 11, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath(); ctx.arc(hx + 18, hy - 7, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(hx + 21, hy - 9, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(hx + 26, hy - 6); ctx.lineTo(fx - 20, fy - 1); ctx.stroke();
  }

  // Simulación óptica de exposición
  if (ev > 0.6) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.84, (ev - 0.4) * 0.15)})`;
    ctx.fillRect(vx, vy, vw, vh);
  } else if (ev < -0.6) {
    ctx.fillStyle = `rgba(2, 6, 23, ${Math.min(0.86, (-ev - 0.4) * 0.16)})`;
    ctx.fillRect(vx, vy, vw, vh);
  }

  // Grano por ISO excesivo
  const maxGoodIso = Math.max(...sc.idealIsoIdx);
  if (session.isoIdx > maxGoodIso) {
    const grainDensity = (session.isoIdx - maxGoodIso) * 70;
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < grainDensity; i++) {
      const gx = vx + ((i * 53 + Math.floor(time * 0.1)) % vw);
      const gy = vy + ((i * 37) % vh);
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Rejilla de tercios y retícula AF
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(vx + vw / 3, vy); ctx.lineTo(vx + vw / 3, vy + vh);
  ctx.moveTo(vx + (vw * 2) / 3, vy); ctx.lineTo(vx + (vw * 2) / 3, vy + vh);
  ctx.moveTo(vx, vy + vh / 3); ctx.lineTo(vx + vw, vy + vh / 3);
  ctx.moveTo(vx, vy + (vh * 2) / 3); ctx.lineTo(vx + vw, vy + (vh * 2) / 3);
  ctx.stroke();

  const evGood = Math.abs(ev) <= 1.5;
  ctx.strokeStyle = evGood ? '#4ade80' : '#facc15';
  ctx.lineWidth = 2;
  ctx.strokeRect(vx + vw / 2 - 28, vy + vh / 2 - 20, 56, 40);

  if (session.shutterFlash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${session.shutterFlash * 0.85})`;
    ctx.fillRect(vx, vy, vw, vh);
  }

  ctx.restore();

  // Marco del visor
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(vx, vy, vw, vh);
}

export function renderMiFotoSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;
  session.hitRects = [];

  // Fondo full-screen del Estudio Fotográfico "Mi Foto" de Mario
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Estanterías decorativas de estudio con fotos colgadas en el fondo
  ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
  for (let gx = 0; gx < w; gx += 48) ctx.fillRect(gx, 0, 1, h);

  const sc = session.scenarios[session.stageIdx] || session.scenarios[0];
  const ev = computeExposureEV(sc, session.isoIdx, session.apIdx, session.shIdx);
  const isoG = getParamGuidance(session.isoIdx, sc.idealIsoIdx);
  const apG = getParamGuidance(session.apIdx, sc.idealApIdx);
  const shG = getParamGuidance(session.shIdx, sc.idealShIdx);
  const allReady = isoG.ok && apG.ok && shG.ok && Math.abs(ev) <= 2;

  // === BARRA SUPERIOR FULL-WIDTH ===
  const hudH = Math.max(54, Math.min(68, h * 0.12));
  ctx.fillStyle = 'rgba(11, 19, 43, 0.96)';
  ctx.fillRect(0, 0, w, hudH);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, hudH - 2, w, 2);

  // Botón Salir (esquina superior derecha)
  const exitRect = { x: w - 90, y: 10, w: 78, h: 30, action: 'exit' };
  session.hitRects.push(exitRect);
  ctx.fillStyle = 'rgba(220, 38, 38, 0.86)';
  ctx.beginPath(); ctx.roundRect(exitRect.x, exitRect.y, exitRect.w, exitRect.h, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('✕ Salir', exitRect.x + exitRect.w / 2, exitRect.y + 19);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#38bdf8';
  ctx.font = `bold ${Math.max(12, Math.min(16, w * 0.02))}px monospace`;
  ctx.fillText(`📷 MI FOTO (Mario) • ${session.setName} — ${sc.icon} ${sc.title}`, 14, 22);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`Fotos: ${session.completedCount}/3`, exitRect.x - 14, 22);

  ctx.textAlign = 'left';
  ctx.fillStyle = session.feedbackColor || '#fef08a';
  ctx.font = `bold ${Math.max(10.5, Math.min(13, w * 0.015))}px monospace`;
  ctx.fillText(session.feedback.slice(0, Math.floor((w - 28) / 7.5)), 14, hudH - 11);

  // === LAYOUT FULL-SCREEN RESPONSIVO (VISOR + FOTÓMETRO IZQ | MARIO + CONTROLES DER) ===
  const pad = Math.max(10, Math.min(18, w * 0.02));
  const bodyY = hudH + pad;
  const bodyH = h - bodyY - pad;
  const panelW = Math.max(220, Math.min(310, w * 0.34));
  const vx = pad;
  const vw = Math.max(220, w - panelW - pad * 3);
  const meterH = 54;
  const vh = Math.max(160, bodyH - meterH - 10);

  // Visor DSLR full-height
  drawViewfinderScene(ctx, sc, session, time, vx, bodyY, vw, vh);

  // Fotómetro EV + Mario animado bajo el visor
  const meterY = bodyY + vh + 8;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath(); ctx.roundRect(vx, meterY, vw, meterH, 10); ctx.fill();
  ctx.strokeStyle = Math.abs(ev) <= 1.5 ? '#22c55e' : '#f59e0b';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Avatar de Mario reaccionando a la izquierda del fotómetro
  drawNpcCharacter(
    ctx,
    { id: 'mario_mifoto', name: 'Mario', shirt: '#0284c7', hair: '#334155', roaming: false },
    vx + 28,
    meterY + 42,
    session.marioMood === 'happy' ? time * 0.015 : 0
  );
  const moodEmoji = session.marioMood === 'happy' ? '🤩' : session.marioMood === 'warn' ? '🤔' : '📷';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(moodEmoji, vx + 46, meterY + 18);

  // Barra EV
  const mBarX = vx + 68;
  const mBarW = Math.max(110, vw - 84);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`FOTÓMETRO EV: ${ev > 0 ? '+' : ''}${ev} ${Math.abs(ev) <= 1.5 ? '✓ ÓPTIMA' : ev > 1.5 ? '☀️ QUEMADA' : '🌑 OSCURA'}`, mBarX, meterY + 17);

  ctx.fillStyle = '#0b132b';
  ctx.fillRect(mBarX, meterY + 24, mBarW, 12);
  ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
  ctx.fillRect(mBarX + mBarW * 0.34, meterY + 24, mBarW * 0.32, 12);
  const clampedEv = Math.max(-4, Math.min(4, ev));
  const evPos = mBarX + ((clampedEv + 4) / 8) * mBarW;
  ctx.fillStyle = Math.abs(ev) <= 1.5 ? '#4ade80' : '#f87171';
  ctx.fillRect(evPos - 4, meterY + 21, 8, 18);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('-3 Oscura      0 Óptima      +3 Quemada', mBarX + mBarW / 2, meterY + 49);

  // === PANEL DERECHO: 3 DIALES CON LED DE ESTADO + DISPARADOR ===
  const px = vx + vw + pad;
  const params = [
    { idx: 0, title: 'SENSIBILIDAD ISO', value: `ISO ${ISO_VALUES[session.isoIdx]}`, guide: isoG, sub: 'Sube luz (+grano)' },
    { idx: 1, title: 'APERTURA (f/)', value: APERTURE_VALUES[session.apIdx].label, guide: apG, sub: 'f/ bajo = +luz y bokeh' },
    { idx: 2, title: 'EXPOSICIÓN / VEL.', value: SHUTTER_VALUES[session.shIdx].label, guide: shG, sub: 'Rápida congela acción' }
  ];

  const shootH = Math.max(46, Math.min(62, bodyH * 0.16));
  const cardGap = 10;
  const cardH = Math.max(66, Math.floor((bodyH - shootH - cardGap * 3) / 3));

  params.forEach((p, i) => {
    const py = bodyY + i * (cardH + cardGap);
    const isSel = session.selectedParam === p.idx;
    ctx.fillStyle = isSel ? '#1e3a5f' : '#162447';
    ctx.beginPath(); ctx.roundRect(px, py, panelW, cardH, 10); ctx.fill();
    ctx.strokeStyle = p.guide.ok ? '#22c55e' : isSel ? '#ffd166' : '#475569';
    ctx.lineWidth = isSel || p.guide.ok ? 2.4 : 1.4;
    ctx.stroke();

    session.hitRects.push({ x: px, y: py, w: panelW, h: cardH, action: 'select', param: p.idx });

    ctx.fillStyle = isSel ? '#ffd166' : '#cbd5e1';
    ctx.font = 'bold 10.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(p.title, px + 10, py + 17);

    // Badge LED en vivo por parámetro
    ctx.fillStyle = p.guide.color;
    ctx.textAlign = 'right';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(p.guide.label, px + panelW - 10, py + 17);

    const btnSize = Math.min(44, Math.max(32, cardH * 0.44));
    const btnY = py + Math.floor((cardH - btnSize) * 0.56);
    const decRect = { x: px + 10, y: btnY, w: btnSize, h: btnSize, action: 'dec', param: p.idx };
    const incRect = { x: px + panelW - btnSize - 10, y: btnY, w: btnSize, h: btnSize, action: 'inc', param: p.idx };
    session.hitRects.unshift(decRect, incRect);

    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(decRect.x, decRect.y, decRect.w, decRect.h, 8); ctx.fill();
    ctx.beginPath(); ctx.roundRect(incRect.x, incRect.y, incRect.w, incRect.h, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('−', decRect.x + decRect.w / 2, decRect.y + decRect.h * 0.68);
    ctx.fillText('+', incRect.x + incRect.w / 2, incRect.y + incRect.h * 0.68);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(p.value, px + panelW / 2, btnY + btnSize * 0.66);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '9.5px monospace';
    ctx.fillText(p.sub, px + panelW / 2, py + cardH - 6);
  });

  // Botón Disparador grande (brilla verde cuando todo está listo!)
  const shootY = bodyY + 3 * (cardH + cardGap);
  const shootRect = { x: px, y: shootY, w: panelW, h: shootH, action: 'shoot' };
  session.hitRects.unshift(shootRect);
  ctx.fillStyle = allReady ? '#16a34a' : '#dc2626';
  ctx.beginPath(); ctx.roundRect(shootRect.x, shootRect.y, shootRect.w, shootRect.h, 12); ctx.fill();
  ctx.strokeStyle = allReady ? '#86efac' : '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(allReady ? '📸 ¡DISPARAR AHORA!' : '📸 TOMAR FOTO', shootRect.x + shootRect.w / 2, shootRect.y + shootRect.h * 0.6);

  // Pantalla de victoria
  if (session.ended && session.won) {
    const mw = Math.min(520, w * 0.88);
    const mh = 160;
    const mx = (w - mw) / 2;
    const my = (h - mh) / 2;
    ctx.fillStyle = 'rgba(11, 19, 43, 0.94)';
    ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 16); ctx.fill();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('🏆📸 ¡SESIÓN COMPLETADA EN MI FOTO!', w / 2, my + 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`Dominaste ISO, Apertura y Exposición en ${session.setName}.`, w / 2, my + 82);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12.5px monospace';
    ctx.fillText('¡Local comercial "Mi Foto" de Mario reparado al 100%! Próxima entrada: nuevos escenarios.', w / 2, my + 118);
  }
}
