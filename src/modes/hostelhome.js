/**
 * ROLDA RPG2D — Minijuego Arcade Insignia: HOSTEL HOME (2 Pisos Modernos)
 *
 * Minijuego arcade inmersivo con huéspedes NPC internacionales que caminan por
 * los 2 pisos de Hostel Home (Sala Lounge, Recepción Bilingüe, Cocina Saludable,
 * Barra de Café, Balcón con vista a parapentes y Habitaciones de Descanso).
 *
 * Cada huésped pertenece a una de las 11 nacionalidades permitidas y tiene gustos
 * acordes a su estilo de vuelo:
 *  - Competidores: 🥗 Comida Saludable y 🤫 Silencio en habitaciones para descansar bien.
 *  - Freeflyers:   🗺️ Tour Regional del Valle y ☕ Café Especial de Origen.
 *  - Novatos:      📘 Guía Bilingüe (EN/ES/FR/PL/FI/EL/AR) y 🥗 Desayuno Saludable.
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

const STATIONS = [
  { id: 'healthy', icon: '🥗', label: 'Cocina Saludable', short: 'Saludable', x: 58, y: 266, w: 68, h: 48, color: '#16a34a' },
  { id: 'coffee', icon: '☕', label: 'Café del Valle', short: 'Café', x: 58, y: 320, w: 68, h: 44, color: '#92400e' },
  { id: 'tour', icon: '🗺️', label: 'Tour Regional', short: 'Tour Valle', x: 186, y: 318, w: 72, h: 46, color: '#0284c7' },
  { id: 'guide', icon: '📘', label: 'Guía Bilingüe', short: 'Bilingüe', x: 368, y: 318, w: 72, h: 46, color: '#7c3aed' }
];

// Parlante de música en el 2° piso: a veces sube volumen y molesta a los Competidores
const SPEAKER_POS = { x: 406, y: 118 };

// Escaleras modernas conectando Planta Baja (y~245) y 2° Piso (y~155)
const STAIRS = { x: 278, y: 158, w: 56, h: 72 };

// Catálogo exclusivo de las 11 nacionalidades aprobadas con gustos reales por perfil
const GUEST_PROFILES = [
  { name: 'Liam', flag: '🇨🇦', country: 'Canadá', style: 'Competidor', want: 'healthy', wantTxt: 'Healthy Bowl', floor: 2, shirt: '#dc2626', hair: '#5c3a21' },
  { name: 'Zofia', flag: '🇵🇱', country: 'Polonia', style: 'Freeflyer', want: 'tour', wantTxt: 'Tour Valle', floor: 1, shirt: '#ec4899', hair: '#d4a373' },
  { name: 'Mikko', flag: '🇫🇮', country: 'Finlandia', style: 'Competidor', want: 'quiet', wantTxt: 'Quiet Rest', floor: 2, shirt: '#0284c7', hair: '#eab308' },
  { name: 'Nikos', flag: '🇬🇷', country: 'Grecia', style: 'Freeflyer', want: 'coffee', wantTxt: 'Café Origen', floor: 1, shirt: '#2563eb', hair: '#1e293b' },
  { name: 'Tariq', flag: '🇦🇪', country: 'Emiratos Árabes', style: 'Freeflyer', want: 'tour', wantTxt: 'Ruta Cultural', floor: 1, shirt: '#0f766e', hair: '#0f172a' },
  { name: 'Astrid', flag: '🇸🇪', country: 'Suecia', style: 'Competidor', want: 'healthy', wantTxt: 'Fruta & Avena', floor: 2, shirt: '#eab308', hair: '#fde047' },
  { name: 'Mateo', flag: '🇪🇸', country: 'España', style: 'Novato', want: 'guide', wantTxt: 'Guía Vuelo', floor: 1, shirt: '#f97316', hair: '#3b2416' },
  { name: 'Sarah', flag: '🇺🇸', country: 'EEUU', style: 'Novato', want: 'guide', wantTxt: 'Bilingual Map', floor: 1, shirt: '#7c3aed', hair: '#92400e' },
  { name: 'Lucas', flag: '🇧🇷', country: 'Brasil', style: 'Freeflyer', want: 'coffee', wantTxt: 'Café & Vuelo', floor: 1, shirt: '#16a34a', hair: '#1e293b' },
  { name: 'Emma', flag: '🇬🇧', country: 'Inglaterra', style: 'Novato', want: 'healthy', wantTxt: 'Light Meal', floor: 1, shirt: '#6366f1', hair: '#78350f' },
  { name: 'Marco', flag: '🇮🇹', country: 'Italia', style: 'Competidor', want: 'quiet', wantTxt: 'Silenzio!', floor: 2, shirt: '#15803d', hair: '#111827' }
];

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function itemIcon(id) {
  if (id === 'healthy') return '🥗';
  if (id === 'coffee') return '☕';
  if (id === 'tour') return '🗺️';
  if (id === 'guide') return '📘';
  if (id === 'quiet') return '🤫';
  return '✨';
}

export function createHostelHomeSession(building) {
  const session = {
    building,
    goalServed: 8,
    served: 0,
    unhappy: 0,
    maxUnhappy: 3,
    timeLeft: 90,
    score: 0,
    combo: 0,
    stars: 4.0,
    luci: { x: 306, y: 266, facing: 'down', walkPhase: 0, moving: false },
    carrying: null, // null | 'healthy' | 'coffee' | 'tour' | 'guide'
    deck: shuffle(GUEST_PROFILES),
    guests: [],
    spawnTimer: 0.6,
    noiseActive: false,
    popups: [],
    feedback: '🏨 Recoge pedidos abajo (🥗☕🗺️📘) y sube por las escaleras para atender y dar silencio (🤫) a los pilotos',
    ended: false,
    won: false,
    finishTimer: 0
  };
  spawnGuest(session);
  spawnGuest(session);
  return session;
}

function resetHostelSession(session) {
  const fresh = createHostelHomeSession(session.building);
  Object.assign(session, fresh);
}

function spawnGuest(session) {
  if (session.guests.length >= 4) return;
  if (session.deck.length === 0) session.deck = shuffle(GUEST_PROFILES);
  const prof = session.deck.shift();
  const isF2 = prof.floor === 2;
  const xStart = isF2
    ? 440 + Math.random() * 140
    : 455 + Math.random() * 135;
  const yStart = isF2
    ? 112 + Math.random() * 52
    : 242 + Math.random() * 68;

  // Si es un competidor que pide silencio, enciende el parlante ruidoso en el 2° piso
  if (prof.want === 'quiet') {
    session.noiseActive = true;
  }

  session.guests.push({
    ...prof,
    id: `g_${Date.now()}_${Math.random()}`,
    x: xStart,
    y: yStart,
    targetX: isF2 ? 120 + Math.random() * 440 : 445 + Math.random() * 150,
    targetY: yStart,
    moveTimer: 1.5 + Math.random() * 2,
    patience: 29,
    maxPatience: 29,
    walkPhase: Math.random() * 6
  });
}

export function updateHostelHomeSession(session, input, dt) {
  if (session.ended) {
    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0) {
        return { won: true, exited: false, score: session.score, stars: session.stars };
      }
      return { won: false, exited: false };
    }
    if (input.grabPressed || input.jumpPressed || input.actionPressed) {
      resetHostelSession(session);
    }
    return { won: false, exited: false };
  }

  session.timeLeft = Math.max(0, session.timeLeft - dt);
  const { luci, guests } = session;

  // Movimiento de Luci por los 2 pisos conectados mediante la escalera central (x: 274..338)
  const spd = input.turbo ? 248 : 194;
  let nx = Math.max(36, Math.min(604, luci.x + input.x * spd * dt));
  let ny = Math.max(96, Math.min(346, luci.y + input.y * spd * dt));

  // Losa divisoria entre 2° Piso (y <= 178) y 1° Piso (y >= 224): solo se cruza por las escaleras
  const onStairsX = nx >= STAIRS.x - 4 && nx <= STAIRS.x + STAIRS.w + 4;
  const currentlyFloor2 = luci.y < 200;
  if (!onStairsX) {
    if (currentlyFloor2 && ny > 176) ny = 176;
    if (!currentlyFloor2 && ny < 224) ny = 224;
  }

  luci.x = nx;
  luci.y = ny;
  luci.moving = Math.abs(input.x) > 0.08 || Math.abs(input.y) > 0.08;
  if (luci.moving) {
    luci.walkPhase += dt * (input.turbo ? 13 : 10);
    if (Math.abs(input.x) >= Math.abs(input.y)) luci.facing = input.x > 0 ? 'right' : 'left';
    else luci.facing = input.y > 0 ? 'down' : 'up';
  }

  // Aparición progresiva de huéspedes internacionales
  session.spawnTimer -= dt;
  if (session.spawnTimer <= 0 && guests.length < 4 && session.served + guests.length < session.goalServed + 2) {
    spawnGuest(session);
    session.spawnTimer = 4.5;
  }

  // Actualizar movimiento y paciencia de huéspedes NPC
  for (let i = guests.length - 1; i >= 0; i--) {
    const g = guests[i];
    g.patience -= dt;
    g.moveTimer -= dt;
    if (g.moveTimer <= 0) {
      g.moveTimer = 2.4 + Math.random() * 2.5;
      if (g.floor === 2) {
        g.targetX = Math.random() < 0.45 ? 115 + Math.random() * 110 : 435 + Math.random() * 150;
        g.targetY = 108 + Math.random() * 56;
      } else {
        g.targetX = 455 + Math.random() * 135;
        g.targetY = 236 + Math.random() * 94;
      }
    }
    const dx = g.targetX - g.x;
    const dy = g.targetY - g.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      g.x += (dx / d) * 34 * dt;
      g.y += (dy / d) * 34 * dt;
      g.walkPhase += dt * 7;
    }

    if (g.patience <= 0) {
      guests.splice(i, 1);
      session.unhappy++;
      session.combo = 0;
      session.stars = Math.max(1.5, Number((session.stars - 0.5).toFixed(1)));
      session.popups.push({ x: g.x, y: g.y - 24, text: `${g.flag} 😞 Se fue`, color: '#f87171', life: 1.4 });
      session.feedback = `😞 ${g.name} (${g.flag} ${g.country}) esperó demasiado su ${g.wantTxt}.`;
      if (session.unhappy >= session.maxUnhappy) {
        session.ended = true;
        session.won = false;
        session.feedback = '❌ Demasiados huéspedes sin atender. Pulsa [E / Espacio] para Reintentar.';
        return { won: false, exited: false };
      }
    }
  }

  // Acción con E / Espacio / Agarrar (o entrega automática al acercarse con el ítem correcto)
  const actionTriggered = input.grabPressed || input.jumpPressed || input.actionPressed;

  // 1. Apagar parlante ruidoso en el 2° piso para dar silencio a Competidores
  if (session.noiseActive && Math.hypot(luci.x - SPEAKER_POS.x, luci.y - SPEAKER_POS.y) < 44 && (actionTriggered || Math.hypot(luci.x - SPEAKER_POS.x, luci.y - SPEAKER_POS.y) < 26)) {
    session.noiseActive = false;
    let calmed = 0;
    for (let i = guests.length - 1; i >= 0; i--) {
      if (guests[i].want === 'quiet') {
        const g = guests[i];
        guests.splice(i, 1);
        calmed++;
        session.served++;
        session.combo++;
        session.score += 140 + session.combo * 25;
        session.stars = Math.min(5.0, Number((session.stars + 0.2).toFixed(1)));
        session.popups.push({ x: g.x, y: g.y - 26, text: `${g.flag} 🤫 ¡Gracias! ⭐`, color: '#4ade80', life: 1.5 });
      }
    }
    session.feedback = calmed > 0
      ? `🤫 ¡Volumen bajado! ${calmed} competidor(es) descansan felices para su manga (${session.served}/${session.goalServed}).`
      : '🤫 Parlante silenciado en el 2° piso.';
  }

  // 2. Recoger pedido en una estación de Planta Baja
  if (actionTriggered) {
    for (const st of STATIONS) {
      const cx = st.x + st.w / 2;
      const cy = st.y + st.h / 2;
      if (Math.hypot(luci.x - cx, luci.y - cy) < 58) {
        session.carrying = st.id;
        session.feedback = `${st.icon} Llevas ${st.label}. ¡Entrégalo al huésped que lo pide!`;
        break;
      }
    }
  }

  // 3. Entregar pedido a huésped cercano (con acción o al pasarle justo al lado llevando el ítem correcto)
  if (session.carrying) {
    for (let i = guests.length - 1; i >= 0; i--) {
      const g = guests[i];
      const dist = Math.hypot(luci.x - g.x, luci.y - g.y);
      if (dist < 42 && g.want === session.carrying) {
        guests.splice(i, 1);
        session.carrying = null;
        session.served++;
        session.combo++;
        session.score += 130 + session.combo * 25;
        session.stars = Math.min(5.0, Number((session.stars + 0.2).toFixed(1)));
        session.popups.push({ x: g.x, y: g.y - 26, text: `${g.flag} ❤️ +${130 + session.combo * 25}`, color: '#4ade80', life: 1.5 });
        session.feedback = `⭐ ¡${g.name} (${g.flag} ${g.country} — ${g.style}) encantado! (${session.served}/${session.goalServed})`;
        break;
      } else if (actionTriggered && dist < 44 && g.want !== session.carrying) {
        session.feedback = `⚠️ ${g.name} (${g.flag}) pidió ${itemIcon(g.want)} ${g.wantTxt}, no ${itemIcon(session.carrying)}.`;
      }
    }
  }

  // Popups flotantes
  for (const p of session.popups) {
    p.y -= 28 * dt;
    p.life -= dt;
  }
  session.popups = session.popups.filter((p) => p.life > 0);

  // Victoria / Fin de turno
  if (session.served >= session.goalServed) {
    session.ended = true;
    session.won = true;
    session.finishTimer = 1.8;
    session.feedback = `🏆⭐ ¡HOSTEL HOME 5 ESTRELLAS! Atendiste a ${session.served} pilotos internacionales.`;
  } else if (session.timeLeft <= 0) {
    session.ended = true;
    session.won = session.served >= 6;
    session.finishTimer = 1.6;
    session.feedback = session.won
      ? `🏆 ¡Turno completado con ${session.served} huéspedes atendidos!`
      : `⏱️ Se acabó el turno (${session.served}/${session.goalServed}). Pulsa [E / Espacio] para Reintentar.`;
  }

  return { won: false, exited: false };
}

export function renderHostelHomeSession(ctx, canvas, session, time = performance.now()) {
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

  // === FONDO 2° PISO (BALCÓN CON VISTA A MONTAÑA Y PARAPENTES + HABITACIONES MODERNAS) ===
  // Balcón izquierdo con cielo del Valle y parapentes flotando afuera!
  const sky = ctx.createLinearGradient(0, 62, 0, 140);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(16, 66, 232, 66);
  // Montañas verdes de Roldanillo vistas desde el balcón
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.moveTo(16, 132); ctx.lineTo(76, 98); ctx.lineTo(148, 114); ctx.lineTo(208, 92); ctx.lineTo(248, 132);
  ctx.closePath(); ctx.fill();
  // Mini parapentes coloridos volando frente al balcón
  for (let p = 0; p < 3; p++) {
    const px = 48 + ((time * 0.015 + p * 78) % 180);
    const py = 82 + Math.sin(time * 0.003 + p) * 6;
    ctx.fillStyle = ['#ef4444', '#facc15', '#ec4899'][p];
    ctx.beginPath(); ctx.arc(px, py, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.fillRect(px - 1, py + 4, 2, 4);
  }
  // Piso deck de madera del balcón + baranda moderna de vidrio
  ctx.fillStyle = '#d97706';
  ctx.fillRect(16, 132, 232, 56);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
  ctx.fillRect(16, 118, 232, 14);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.strokeRect(16, 118, 232, 14);
  ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 8.5px monospace'; ctx.textAlign = 'left';
  ctx.fillText('🏔️ BALCÓN MIRADOR', 24, 182);

  // Zona derecha 2° piso: Habitaciones Silenciosas modernas blancas
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(248, 66, 376, 122);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(248, 128, 376, 60);
  // 2 Camas modernas con almohadas para descanso de Competidores
  for (const bx of [474, 550]) {
    ctx.fillStyle = '#334155'; ctx.fillRect(bx, 82, 56, 36);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + 4, 86, 48, 12);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(bx + 4, 98, 48, 18);
  }
  ctx.fillStyle = '#475569'; ctx.font = 'bold 8.5px monospace'; ctx.textAlign = 'right';
  ctx.fillText('🛏️ HABITACIONES SILENCIOSAS (2° PISO)', 614, 78);

  // Parlante de música en el 2° piso (vibra con ondas rojas si noiseActive!)
  ctx.fillStyle = session.noiseActive ? '#dc2626' : '#334155';
  ctx.beginPath(); ctx.roundRect(SPEAKER_POS.x - 14, SPEAKER_POS.y - 16, 28, 32, 5); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(SPEAKER_POS.x, SPEAKER_POS.y + 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(SPEAKER_POS.x, SPEAKER_POS.y - 8, 4, 0, Math.PI * 2); ctx.fill();
  if (session.noiseActive) {
    const pulse = (time * 0.008) % 1;
    ctx.strokeStyle = `rgba(239, 68, 68, ${1 - pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(SPEAKER_POS.x, SPEAKER_POS.y, 16 + pulse * 24, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText('🔊 ¡BAJAR [E]!', SPEAKER_POS.x, SPEAKER_POS.y - 22);
  } else {
    ctx.fillStyle = '#15803d'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText('🤫 Silencio', SPEAKER_POS.x, SPEAKER_POS.y - 20);
  }

  // === LOSA DIVISORIA BLANCA MODERNA ENTRE PISOS ===
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(16, 188, STAIRS.x - 16, 20);
  ctx.fillRect(STAIRS.x + STAIRS.w, 188, 624 - (STAIRS.x + STAIRS.w), 20);

  // === FONDO 1° PISO (COCINA SALUDABLE, CAFÉ, RECEPCIÓN BILINGÜE, LOUNGE) ===
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(16, 208, 608, 160);
  // Piso porcelanato moderno cuadriculado suave
  ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1;
  for (let gx = 16; gx <= 624; gx += 38) {
    ctx.beginPath(); ctx.moveTo(gx, 208); ctx.lineTo(gx, 368); ctx.stroke();
  }
  for (let gy = 208; gy <= 368; gy += 32) {
    ctx.beginPath(); ctx.moveTo(16, gy); ctx.lineTo(624, gy); ctx.stroke();
  }

  // Alfombra lounge derecha donde conversan Freeflyers y Novatos
  ctx.fillStyle = '#dbeafe';
  ctx.beginPath(); ctx.roundRect(452, 224, 158, 130, 12); ctx.fill();
  ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2; ctx.stroke();
  // Sofá moderno del lounge
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.roundRect(574, 246, 26, 86, 8); ctx.fill();
  ctx.fillStyle = '#0369a1'; ctx.font = 'bold 8.5px monospace'; ctx.textAlign = 'center';
  ctx.fillText('🛋️ LOUNGE INTERNACIONAL', 528, 238);

  // === ESCALERAS MODERNAS DE MADERA Y VIDRIO ===
  ctx.fillStyle = '#92400e';
  ctx.fillRect(STAIRS.x, STAIRS.y, STAIRS.w, STAIRS.h);
  for (let sy = STAIRS.y + 6; sy < STAIRS.y + STAIRS.h; sy += 10) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(STAIRS.x + 3, sy, STAIRS.w - 6, 6);
  }
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
  ctx.strokeRect(STAIRS.x, STAIRS.y, STAIRS.w, STAIRS.h);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
  ctx.fillText('▲ ESCALERA ▼', STAIRS.x + STAIRS.w / 2, STAIRS.y + STAIRS.h + 10);

  // === 4 ESTACIONES DE SERVICIO EN PLANTA BAJA ===
  for (const st of STATIONS) {
    const active = session.carrying === st.id;
    ctx.fillStyle = active ? '#fef08a' : '#ffffff';
    ctx.beginPath(); ctx.roundRect(st.x, st.y, st.w, st.h, 8); ctx.fill();
    ctx.strokeStyle = active ? '#16a34a' : st.color;
    ctx.lineWidth = active ? 3.5 : 2;
    ctx.stroke();
    ctx.font = '19px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(st.icon, st.x + st.w / 2, st.y + 23);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 8.5px monospace';
    ctx.fillText(st.short, st.x + st.w / 2, st.y + 39);
  }

  // === HUÉSPEDES NPC INTERNACIONALES + GLOBOS DE GUSTOS Y PACIENCIA ===
  for (const g of session.guests) {
    drawNpcCharacter(
      ctx,
      { id: g.id, shirt: g.shirt, hair: g.hair, roaming: true },
      g.x,
      g.y,
      g.walkPhase
    );
    // Globo de pedido con bandera, estilo y gusto específico
    const bx = Math.max(46, Math.min(594, g.x));
    const by = g.y - 42;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(bx - 42, by - 20, 84, 30, 7); ctx.fill();
    ctx.strokeStyle = g.patience < 8 ? '#ef4444' : '#0284c7';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${g.flag} ${itemIcon(g.want)}`, bx, by - 5);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 7.5px monospace';
    ctx.fillText(`${g.wantTxt}`, bx, by + 6);

    // Barra de paciencia del huésped
    const pct = Math.max(0, g.patience / g.maxPatience);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(bx - 30, g.y + 22, 60, 5);
    ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(bx - 30, g.y + 22, 60 * pct, 5);

    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 8px monospace';
    ctx.fillText(`${g.name} (${g.style.slice(0, 4)}.)`, bx, g.y + 35);
  }

  // === LUCI + BANDEJA CON EL PEDIDO QUE LLEVA ===
  drawLuciCharacter(ctx, session.luci.x, session.luci.y, {
    walkPhase: session.luci.walkPhase,
    facing: session.luci.facing,
    moving: session.luci.moving,
    carrying: Boolean(session.carrying),
    scale: 1.05
  });
  if (session.carrying) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(session.luci.x + 16, session.luci.y - 24, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(itemIcon(session.carrying), session.luci.x + 16, session.luci.y - 19);
  }

  // Popups flotantes
  for (const p of session.popups) {
    ctx.fillStyle = p.color;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x, p.y);
  }

  // === HUD SUPERIOR ===
  ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
  ctx.fillRect(0, 0, 640, 62);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `🏨 HOSTEL HOME | ⭐ ${session.stars.toFixed(1)} | Pilotos: ${session.served}/${session.goalServed} | 😞 ${session.unhappy}/${session.maxUnhappy}`,
    14,
    22
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = session.timeLeft < 15 ? '#f87171' : '#38bdf8';
  ctx.fillText(`⏱️ ${Math.ceil(session.timeLeft)}s | Pts: ${session.score}`, 626, 22);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 9.5px monospace';
  ctx.fillText(session.feedback.slice(0, 88), 14, 46);

  // Pantalla de resultado final
  if (session.ended) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(88, 118, 464, 152);
    ctx.strokeStyle = session.won ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(88, 118, 464, 152);

    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#f87171';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(session.won ? '🏆⭐ ¡HOSTEL HOME 5 ESTRELLAS!' : '❌ TURNO INCOMPLETO', 320, 156);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`Huéspedes felices: ${session.served}/${session.goalServed} • Calificación: ⭐ ${session.stars.toFixed(1)}`, 320, 186);
    ctx.fillStyle = '#ffd166';
    ctx.font = '11px monospace';
    ctx.fillText(
      session.won
        ? '¡Los pilotos internacionales recomiendan Roldanillo al mundo!'
        : 'Pulsa [E / Espacio / Agarrar] para REINTENTAR o [Salir]',
      320,
      222
    );
  }

  ctx.restore();
}
