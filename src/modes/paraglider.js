import { drawLuciCharacter } from '../engine/characters.js';

export function createParagliderSession(building) {
  const thermals = [
    { x: 420, y: 215, w: 82, h: 210, lift: 170 },
    { x: 860, y: 200, w: 80, h: 220, lift: 185 },
    { x: 1320, y: 190, w: 84, h: 230, lift: 190 },
    { x: 1780, y: 205, w: 80, h: 215, lift: 185 },
    { x: 2240, y: 185, w: 86, h: 240, lift: 195 },
    { x: 2720, y: 195, w: 82, h: 225, lift: 190 },
    { x: 3180, y: 190, w: 84, h: 230, lift: 195 },
    { x: 3620, y: 205, w: 82, h: 215, lift: 185 }
  ];

  const rings = [
    { x: 340, y: 155, r: 22, taken: false },
    { x: 640, y: 125, r: 22, taken: false },
    { x: 960, y: 120, r: 22, taken: false },
    { x: 1280, y: 150, r: 22, taken: false },
    { x: 1600, y: 115, r: 22, taken: false },
    { x: 1920, y: 138, r: 22, taken: false },
    { x: 2260, y: 108, r: 22, taken: false },
    { x: 2580, y: 142, r: 22, taken: false },
    { x: 2920, y: 120, r: 22, taken: false },
    { x: 3240, y: 118, r: 22, taken: false },
    { x: 3530, y: 150, r: 24, taken: false } // Último aro bien separado antes de los cables eléctricos (x=3860)
  ];

  // Nubes dinámicas (se mueven verticalmente y generan turbulencia descendente)
  const clouds = [
    { x: 640, baseY: 95, y: 95, rx: 46, ry: 22, sink: 155, phase: 0.4 },
    { x: 1100, baseY: 135, y: 135, rx: 50, ry: 24, sink: 165, phase: 1.2 },
    { x: 1540, baseY: 90, y: 90, rx: 48, ry: 23, sink: 160, phase: 2.1 },
    { x: 2020, baseY: 130, y: 130, rx: 52, ry: 25, sink: 170, phase: 3.0 },
    { x: 2480, baseY: 95, y: 95, rx: 48, ry: 24, sink: 165, phase: 3.8 },
    { x: 2980, baseY: 140, y: 140, rx: 52, ry: 25, sink: 175, phase: 4.5 },
    { x: 3380, baseY: 100, y: 100, rx: 46, ry: 22, sink: 155, phase: 5.2 }
  ];

  // Sitios reales del vuelo en parapente en Roldanillo (desde Montaña El Pico hasta la Meta)
  const ridges = [
    { x: 260, w: 190, peakH: 102, name: 'Montaña El Pico' },
    { x: 780, w: 190, peakH: 92, name: 'Despegue Aguapanela' },
    { x: 1480, w: 200, peakH: 98, name: 'Despegue El Mirador' },
    { x: 2180, w: 210, peakH: 106, name: 'Despegue Los Tanques' },
    { x: 2860, w: 195, peakH: 94, name: 'Montecristo' },
    { x: 3420, w: 185, peakH: 82, name: 'Cascarillo' }
  ];

  return {
    building,
    worldDist: 4180,
    scrollX: 0,
    score: 0,
    ringsCollected: 0,
    totalRings: rings.length,
    completed: false,
    failed: false,
    finishTimer: 0,
    flapCooldown: 0,
    pilot: {
      x: 110,
      y: 135,
      vx: 145,
      vy: 10,
      vario: 0,
      pitch: 0,
      inThermal: false,
      inCloud: false
    },
    thermals,
    rings,
    clouds,
    ridges,
    // Línea compacta y elevada de cables eléctricos (x=3860): amplio espacio libre tanto ARRIBA (y<166) como ABAJO (y>220..315)
    powerLine: { x: 3860, yTop: 174, yBottom: 202, halfW: 26 },
    landingPad: { x: 4160, y: 320, w: 160, h: 18 },
    messageTimer: 3.4,
    statusMsg: '✈️ Ruta El Pico → Aguapanela → El Mirador → Los Tanques → Montecristo → Cascarillo → Meta 🎯'
  };
}

export function updateParagliderSession(session, input, dt) {
  const { pilot, thermals, rings, clouds, ridges, powerLine, landingPad } = session;

  // Si tocó los cables eléctricos: derrota inmediata con opción de reintentar
  if (session.failed) {
    if (input.jumpPressed || input.grabPressed || input.actionPressed) {
      const fresh = createParagliderSession(session.building);
      Object.assign(session, fresh);
    }
    return { won: false, exited: false };
  }

  // Si ya cruzó la meta de aterrizaje, mostrar celebración breve y terminar con victoria
  if (session.completed) {
    session.finishTimer -= dt;
    pilot.vx *= 0.92;
    pilot.y += (landingPad.y - 12 - pilot.y) * Math.min(1, 6 * dt);
    pilot.pitch *= 0.85;
    if (session.finishTimer <= 0) {
      return { won: true, exited: false, score: session.score, rings: session.ringsCollected };
    }
    return { won: false, exited: false };
  }

  session.flapCooldown = Math.max(0, session.flapCooldown - dt);

  // Actualizar movimiento oscilante de las nubes de tormenta
  const nowSec = performance.now() * 0.0018;
  for (const cl of clouds) {
    cl.y = cl.baseY + Math.sin(nowSec + cl.phase) * 28;
  }

  // Control horizontal responsivo: Izquierda frena para girar en térmica, Derecha / Shift acelera (Speed-Bar)
  const speedBar = input.turbo ? 75 : 0;
  const steerX = input.x * 65;
  // Viento en contra en cotas muy altas (y < 85) para hacerlo más estratégico
  const headwind = pilot.y < 85 ? -28 : 0;
  const targetVx = Math.max(75, Math.min(265, 145 + steerX + speedBar + headwind));
  pilot.vx += (targetVx - pilot.vx) * Math.min(1, 6 * dt);

  // Control vertical directo y suave: W/Arriba (input.y < 0) sustenta y sube; S/Abajo (input.y > 0) pica rápido
  let targetVy = 22 + input.y * 125 + (input.turbo ? 16 : 0);

  // Impulso de sustentación (Bombeo de frenos) con Espacio / Saltar / Acción
  if ((input.jumpPressed || input.actionPressed) && session.flapCooldown <= 0) {
    session.flapCooldown = 0.45;
    pilot.vy -= 95;
    if (pilot.inThermal) {
      pilot.vy -= 70;
      session.score += 20;
      session.statusMsg = '🌀 ¡Giro 360° en Térmica! Máxima ganancia de altura (+5.2 m/s)';
      session.messageTimer = 1.3;
    } else {
      session.statusMsg = '🌬️ ¡Bombeo de sustentación! Manteniendo planeo alto';
      session.messageTimer = 1.0;
    }
  }

  // Verificar si está dentro de una columna térmica ascendente
  pilot.inThermal = false;
  for (const th of thermals) {
    if (
      pilot.x >= th.x - th.w / 2 &&
      pilot.x <= th.x + th.w / 2 &&
      pilot.y >= th.y - th.h / 2 &&
      pilot.y <= th.y + th.h / 2
    ) {
      pilot.inThermal = true;
      targetVy -= th.lift;
      break;
    }
  }

  // Verificar turbulencia / nube descendente
  pilot.inCloud = false;
  for (const cl of clouds) {
    const dx = (pilot.x - cl.x) / cl.rx;
    const dy = (pilot.y - cl.y) / cl.ry;
    if (dx * dx + dy * dy <= 1.1) {
      pilot.inCloud = true;
      targetVy += cl.sink;
      session.statusMsg = '⛈️ ¡Turbulencia en nube! Sal de la nube con ► o ▲';
      session.messageTimer = 0.8;
      break;
    }
  }

  pilot.vy += (targetVy - pilot.vy) * Math.min(1, 5.5 * dt);
  pilot.vario = -pilot.vy / 26;
  pilot.pitch = Math.max(-0.28, Math.min(0.28, pilot.vy * 0.0016));

  pilot.x += pilot.vx * dt;
  pilot.y = Math.max(42, Math.min(316, pilot.y + pilot.vy * dt));

  // Verificar paso sobre las lomas/filos intermedios (sustentación dinámica de ladera)
  for (const rg of ridges) {
    const dist = Math.abs(pilot.x - rg.x);
    if (dist < rg.w / 2) {
      const groundY = 326 - rg.peakH * (1 - dist / (rg.w / 2));
      if (pilot.y > groundY - 14) {
        pilot.y = groundY - 16;
        pilot.vy = -85; // Brisa de ladera que evita chocar o reiniciar
        session.statusMsg = `⛰️ ¡Dinámica de ladera en ${rg.name}! Elevando parapente`;
        session.messageTimer = 1.2;
      }
    }
  }

  session.scrollX = Math.max(0, pilot.x - 145);
  if (session.messageTimer > 0) session.messageTimer = Math.max(0, session.messageTimer - dt);

  // Captura de Anillos de Ruta Aérea
  for (const rg of rings) {
    if (!rg.taken && Math.hypot(pilot.x - rg.x, pilot.y - rg.y) < rg.r + 24) {
      rg.taken = true;
      session.ringsCollected += 1;
      session.score += 150;
      session.statusMsg = `⭕ ¡Anillo de Ruta #${session.ringsCollected}/12 capturado! (+150 pts)`;
      session.messageTimer = 1.4;
    }
  }

  // Aviso temprano al acercarse a la línea de cables eléctricos en la aproximación final
  if (powerLine && pilot.x > powerLine.x - 420 && pilot.x < powerLine.x - 90 && session.messageTimer <= 0.1) {
    session.statusMsg = '⚡ ¡CUIDADO! Cables eléctricos en aproximación: pásalos POR ENCIMA o POR DEBAJO';
    session.messageTimer = 1.6;
  }

  // Colisión precisa con la línea compacta de cables eléctricos (deja paso cómodo ARRIBA y ABAJO)
  if (
    powerLine &&
    Math.abs(pilot.x - powerLine.x) < powerLine.halfW &&
    pilot.y + 4 >= powerLine.yTop &&
    pilot.y - 20 <= powerLine.yBottom
  ) {
    session.failed = true;
    pilot.vx = 0;
    pilot.vy = 0;
    session.statusMsg = '⚡ ¡CONTACTO CON CABLES ELÉCTRICOS! Aproximación fallida.';
    return { won: false, exited: false };
  }

  // Si baja mucho antes de la aproximación final, una brisa de valle sustenta suavemente (SIN impedir volar bajo los cables!)
  if (pilot.y >= 312 && pilot.x < powerLine.x - 240) {
    pilot.vy = -65;
  }

  // Llegada a la Meta / Diana Oficial de Aterrizaje en Rolda (x >= 3980)
  if (pilot.x >= landingPad.x - 50) {
    session.completed = true;
    session.finishTimer = 1.35;
    session.score += 400;
    session.statusMsg = `🏆 ¡ATERRIZAJE EXITOSO EN ROLDA! Puntaje: ${session.score} pts`;
    session.messageTimer = 2.0;
  }

  return { won: false, exited: false };
}

export function renderParagliderSession(ctx, canvas, session, time = performance.now()) {
  const w = canvas.width;
  const h = canvas.height;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#0077b6');
  skyGrad.addColorStop(0.55, '#48cae4');
  skyGrad.addColorStop(1, '#caf0f8');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 640, h / 380);
  const offsetX = (w - 640 * scale) / 2;
  const offsetY = (h - 380 * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  const camX = session.scrollX;

  // Cordillera Occidental al fondo
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(0, 340);
  for (let mx = -80; mx <= 760; mx += 110) {
    const px = mx - ((camX * 0.25) % 110);
    ctx.lineTo(px, 210);
    ctx.lineTo(px + 55, 155);
  }
  ctx.lineTo(660, 340);
  ctx.closePath();
  ctx.fill();

  // Valle plano de Roldanillo abajo
  ctx.fillStyle = '#52b788';
  ctx.fillRect(0, 326, 640, 54);
  for (let gx = 0; gx < 4500; gx += 95) {
    const sx = gx - camX;
    if (sx < -100 || sx > 680) continue;
    ctx.fillStyle = (gx / 95) % 2 === 0 ? '#74c69d' : '#95d5b2';
    ctx.fillRect(sx, 330, 86, 20);
    ctx.fillStyle = '#d96b43';
    ctx.fillRect(sx + 18, 334, 16, 10);
    ctx.fillRect(sx + 46, 336, 18, 9);
  }

  // Lomas / Filos montañosos intermedios
  for (const rg of session.ridges) {
    const rx = rg.x - camX;
    if (rx < -160 || rx > 780) continue;
    ctx.fillStyle = '#40916c';
    ctx.beginPath();
    ctx.moveTo(rx - rg.w / 2, 326);
    ctx.lineTo(rx, 326 - rg.peakH);
    ctx.lineTo(rx + rg.w / 2, 326);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8f3dc';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`⛰️ ${rg.name}`, rx, 326 - rg.peakH - 5);
  }

  // Columnas Térmicas Ascendentes (☀️)
  for (const th of session.thermals) {
    const tx = th.x - camX;
    if (tx < -80 || tx > 700) continue;
    const pulse = 0.22 + 0.1 * Math.sin(time * 0.006 + th.x);
    ctx.fillStyle = `rgba(255, 190, 11, ${pulse})`;
    ctx.fillRect(tx - th.w / 2, th.y - th.h / 2, th.w, th.h);
    ctx.strokeStyle = 'rgba(251, 133, 0, 0.65)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const ay = th.y + th.h / 2 - ((time * 0.09 + i * 48) % th.h);
      ctx.beginPath();
      ctx.arc(tx, ay, th.w * 0.36, 0, Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('☀️ TÉRMICA ▲', tx, th.y - th.h / 2 - 4);
  }

  // Nubes turbulentas móviles (⛈️)
  for (const cl of session.clouds) {
    const cx = cl.x - camX;
    if (cx < -80 || cx > 700) continue;
    ctx.fillStyle = '#343a40';
    ctx.beginPath();
    ctx.ellipse(cx, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c757d';
    ctx.beginPath();
    ctx.ellipse(cx - 12, cl.y - 6, cl.rx * 0.65, cl.ry * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffbe0b';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⛈️ DESCENDENTE ▼', cx, cl.y + 4);
  }

  // Anillos de Ruta Aérea (⭕)
  for (const rg of session.rings) {
    if (rg.taken) continue;
    const rx = rg.x - camX;
    if (rx < -40 || rx > 680) continue;
    ctx.strokeStyle = '#ffbe0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(rx, rg.y, 10, rg.r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fb5607';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(rx, rg.y, 6, rg.r - 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Línea compacta y elevada de Cables Eléctricos en aproximación final (amplio espacio ARRIBA y ABAJO)
  if (session.powerLine) {
    const plx = session.powerLine.x - camX;
    if (plx > -120 && plx < 760) {
      const yTop = session.powerLine.yTop;
      const yBot = session.powerLine.yBottom;
      // Dos torres delgadas estrechas flanqueando el haz compacto de cables
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      for (const tx of [plx - 24, plx + 24]) {
        ctx.beginPath();
        ctx.moveTo(tx - 7, 326);
        ctx.lineTo(tx, yTop - 6);
        ctx.lineTo(tx + 7, 326);
        ctx.moveTo(tx - 8, yTop + 4);
        ctx.lineTo(tx + 8, yTop + 4);
        ctx.moveTo(tx - 8, yBot - 2);
        ctx.lineTo(tx + 8, yBot - 2);
        ctx.stroke();
      }
      // 3 cables eléctricos juntos y elevados (dejan gran corredor libre arriba y abajo)
      const spark = Math.floor(time / 120) % 2 === 0;
      ctx.strokeStyle = spark ? '#facc15' : '#0f172a';
      ctx.lineWidth = 2.2;
      for (const wy of [yTop + 3, (yTop + yBot) / 2, yBot - 3]) {
        ctx.beginPath();
        ctx.moveTo(plx - 26, wy);
        ctx.quadraticCurveTo(plx, wy + 5, plx + 26, wy);
        ctx.stroke();
      }
      // Esferas naranjas balizadoras
      ctx.fillStyle = '#f97316';
      for (const bx of [plx - 10, plx + 10]) {
        ctx.beginPath();
        ctx.arc(bx, (yTop + yBot) / 2 + 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Indicadores visuales de paso libre ARRIBA y ABAJO
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(plx - 58, yTop - 28, 116, 16);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ CABLES (▲ o ▼)', plx, yTop - 17);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.85)';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('▼ PASO LIBRE ▼', plx, yBot + 48);
    }
  }

  // Arco y Diana Oficial de Aterrizaje en Rolda
  const lx = session.landingPad.x - camX;
  if (lx > -160 && lx < 740) {
    // Arco inflable de Meta
    ctx.strokeStyle = '#ff006e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(lx, session.landingPad.y, 58, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(lx - 70, session.landingPad.y, 140, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx - 45, session.landingPad.y + 2, 90, 10);
    ctx.fillStyle = '#ffbe0b';
    ctx.fillRect(lx - 20, session.landingPad.y + 3, 40, 8);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🎯 META ATERRIZAJE ROLDA', lx, session.landingPad.y - 68);
  }

  // Parapente de Luci
  const px = session.pilot.x - camX;
  const py = session.pilot.y;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(session.pilot.pitch);

  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  for (const lxOff of [-24, -12, 12, 24]) {
    ctx.beginPath();
    ctx.moveTo(lxOff, -26);
    ctx.lineTo(0, 4);
    ctx.stroke();
  }

  ctx.fillStyle = '#ff006e';
  ctx.beginPath();
  ctx.ellipse(0, -28, 34, 11, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffbe0b';
  ctx.beginPath();
  ctx.ellipse(0, -28, 22, 10, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8338ec';
  ctx.beginPath();
  ctx.ellipse(0, -28, 10, 9, 0, Math.PI, 0);
  ctx.fill();

  drawLuciCharacter(ctx, 0, 8, {
    walkPhase: time * 0.008,
    facing: 'right',
    moving: true,
    inAir: true,
    vy: session.pilot.vy,
    scale: 0.92
  });
  ctx.restore();

  // Instrumentos de vuelo y barra de progreso
  ctx.fillStyle = 'rgba(13, 27, 42, 0.88)';
  ctx.fillRect(10, 8, 620, 34);
  const altMeters = Math.max(920, Math.round(1850 - session.pilot.y * 2.8));
  const varioStr = (session.pilot.vario >= 0 ? '+' : '') + session.pilot.vario.toFixed(1) + ' m/s';
  const progressPct = Math.min(100, Math.round((session.pilot.x / session.landingPad.x) * 100));

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `✈️ VOLADERO AGUAPANELA (4 KM) | Altitud: ${altMeters}m | Vario: ${varioStr} | Anillos: ${session.ringsCollected}/12 | Meta: ${progressPct}%`,
    18,
    21
  );
  ctx.fillStyle = '#ffd166';
  ctx.font = '10px monospace';
  ctx.fillText(
    session.messageTimer > 0
      ? session.statusMsg
      : 'Controles: ▲/▼ (W/S) Subir/Bajar | ◄/► Velocidad | Espacio: Impulso | ¡Sortea los cables eléctricos!',
    18,
    35
  );

  if (session.failed) {
    ctx.fillStyle = 'rgba(69, 10, 10, 0.94)';
    ctx.fillRect(95, 115, 450, 115);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(95, 115, 450, 115);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ ¡TOCASTE LOS CABLES ELÉCTRICOS!', 320, 150);
    ctx.fillStyle = '#ffffff';
    ctx.font = '11.5px monospace';
    ctx.fillText('Debes pasar por ENCIMA o por DEBAJO en la aproximación final.', 320, 178);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('Pulsa [ESPACIO] o [E] para reintentar • Botón "Salir" para volver', 320, 208);
  } else if (session.completed) {
    ctx.fillStyle = 'rgba(20, 54, 40, 0.92)';
    ctx.fillRect(120, 130, 400, 90);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(120, 130, 400, 90);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 ¡ATERRIZAJE PERFECTO EN ROLDA!', 320, 165);
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.fillText(`Anillos: ${session.ringsCollected}/12 • Puntaje Total: ${session.score} pts`, 320, 195);
  }

  ctx.restore();
}
