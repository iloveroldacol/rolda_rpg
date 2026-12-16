/**
 * ROLDA RPG2D — Minijuego Arcade Insignia: HOSTEL HOME (2 Pisos Modernos — Rediseño Claro y Fluido)
 *
 * Diseño arquitectónico limpio y legible en 2 pisos sin saturación ni globos superpuestos:
 *  - 2° PISO: Balcón Mirador (izquierda) + Habitaciones 201 y 202 (derecha) + Parlante silencioso/ruidoso.
 *  - 1° PISO: Cafetería / Recepción / Lounge con 3 espacios fijos para huéspedes + 4 estaciones amplias abajo.
 *  - Progresión en 3 Turnos del Día (Mañana, Mediodía, Tarde de Competencia — 12 huéspedes en total)
 *    con ritmo entretenido, guía visual clara (estaciones y destinos iluminados) y cero caos.
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

// 5 estaciones amplias y claramente espaciadas en el borde inferior del 1° Piso
// Distinción lógica por nacionalidad:
//  - `guide` (📘 Guía Idioma): cualquier huésped puede pedir guía turístico/de vuelo en SU idioma (incluidos hispanohablantes en Español).
//  - `translator` (🗣️ Trad. ↔ ES): SOLO huéspedes extranjeros que NO hablan español (nunca traductor de su mismo idioma).
const STATIONS = [
  { id: 'healthy', icon: '🥗', label: 'Cocina Saludable', short: 'Saludable', x: 19, y: 316, w: 114, h: 48, color: '#16a34a', bg: '#dcfce7' },
  { id: 'coffee', icon: '☕', label: 'Café del Valle', short: 'Café Valle', x: 141, y: 316, w: 114, h: 48, color: '#b45309', bg: '#fef3c7' },
  { id: 'tour', icon: '🗺️', label: 'Tour Regional', short: 'Tour Valle', x: 263, y: 316, w: 114, h: 48, color: '#0284c7', bg: '#e0f2fe' },
  { id: 'guide', icon: '📘', label: 'Guía en su Idioma', short: 'Guía Idioma', x: 385, y: 316, w: 114, h: 48, color: '#7c3aed', bg: '#f3e8ff' },
  { id: 'translator', icon: '🗣️', label: 'Traductor ↔ Español', short: 'Trad. ↔ ES', x: 507, y: 316, w: 114, h: 48, color: '#0f766e', bg: '#ccfbf1' }
];

// 6 espacios fijos y bien separados para huéspedes (garantiza que NUNCA se tapen sus globos de pedido)
const GUEST_SLOTS = [
  // 2° Piso (y = 148)
  { id: 'f2_balcony', floor: 2, x: 122, y: 154, zone: 'Balcón' },
  { id: 'f2_room1', floor: 2, x: 458, y: 154, zone: 'Hab. 201' },
  { id: 'f2_room2', floor: 2, x: 566, y: 154, zone: 'Hab. 202' },
  // 1° Piso (y = 266)
  { id: 'f1_cafe', floor: 1, x: 118, y: 266, zone: 'Cafetería' },
  { id: 'f1_lounge', floor: 1, x: 462, y: 266, zone: 'Lounge' },
  { id: 'f1_desk', floor: 1, x: 568, y: 266, zone: 'Recepción' }
];

// Parlante en el pasillo del 2° piso (junto a la escalera derecha, fácil de ver y alcanzar)
const SPEAKER_POS = { x: 386, y: 128 };

// Escalera central amplia conectando 1° y 2° piso
const STAIRS = { x: 286, y: 152, w: 68, h: 86 };

// 3 Turnos progresivos (12 huéspedes en total — entretenido, progresivo y no demasiado corto)
const SHIFTS = [
  { num: 1, name: 'Turno 1: Mañana (Desayunos)', count: 4, maxConcurrent: 2, patience: 38, spawnGap: 3.6, allowQuiet: false },
  { num: 2, name: 'Turno 2: Mediodía (Café & Tours)', count: 4, maxConcurrent: 3, patience: 32, spawnGap: 3.1, allowQuiet: true },
  { num: 3, name: 'Turno 3: Tarde de Competencia', count: 4, maxConcurrent: 3, patience: 27, spawnGap: 2.6, allowQuiet: true }
];

const GUEST_PROFILES = [
  { name: 'Liam', flag: '🇨🇦', country: 'Canadá', langCode: 'EN', nativeLang: 'Inglés', speaksSpanish: false, style: 'Competidor', want: 'healthy', preferFloor: 2, shirt: '#dc2626', hair: '#5c3a21' },
  { name: 'Zofia', flag: '🇵🇱', country: 'Polonia', langCode: 'PL', nativeLang: 'Polaco', speaksSpanish: false, style: 'Freeflyer', want: 'translator', preferFloor: 1, shirt: '#ec4899', hair: '#d4a373' },
  { name: 'Nikos', flag: '🇬🇷', country: 'Grecia', langCode: 'EL', nativeLang: 'Griego', speaksSpanish: false, style: 'Freeflyer', want: 'coffee', preferFloor: 1, shirt: '#2563eb', hair: '#1e293b' },
  { name: 'Sarah', flag: '🇺🇸', country: 'EEUU', langCode: 'EN', nativeLang: 'Inglés', speaksSpanish: false, style: 'Novata', want: 'translator', preferFloor: 1, shirt: '#7c3aed', hair: '#92400e' },
  { name: 'Mikko', flag: '🇫🇮', country: 'Finlandia', langCode: 'FI', nativeLang: 'Finés', speaksSpanish: false, style: 'Competidor', want: 'quiet', preferFloor: 2, shirt: '#0284c7', hair: '#eab308' },
  { name: 'Tariq', flag: '🇦🇪', country: 'Emiratos', langCode: 'AR', nativeLang: 'Árabe', speaksSpanish: false, style: 'Freeflyer', want: 'tour', preferFloor: 1, shirt: '#0f766e', hair: '#0f172a' },
  { name: 'Astrid', flag: '🇸🇪', country: 'Suecia', langCode: 'SV', nativeLang: 'Sueco', speaksSpanish: false, style: 'Competidor', want: 'healthy', preferFloor: 2, shirt: '#eab308', hair: '#fde047' },
  // Mateo (España) habla Español: puede pedir guía local en Español, NUNCA traductor de su mismo idioma
  { name: 'Mateo', flag: '🇪🇸', country: 'España', langCode: 'ES', nativeLang: 'Español', speaksSpanish: true, style: 'Novato', want: 'guide', preferFloor: 1, shirt: '#f97316', hair: '#3b2416' },
  { name: 'Lucas', flag: '🇧🇷', country: 'Brasil', langCode: 'PT', nativeLang: 'Portugués', speaksSpanish: false, style: 'Freeflyer', want: 'coffee', preferFloor: 2, shirt: '#16a34a', hair: '#1e293b' },
  { name: 'Emma', flag: '🇬🇧', country: 'Inglaterra', langCode: 'EN', nativeLang: 'Inglés', speaksSpanish: false, style: 'Novata', want: 'guide', preferFloor: 1, shirt: '#6366f1', hair: '#78350f' },
  { name: 'Marco', flag: '🇮🇹', country: 'Italia', langCode: 'IT', nativeLang: 'Italiano', speaksSpanish: false, style: 'Competidor', want: 'quiet', preferFloor: 2, shirt: '#15803d', hair: '#111827' },
  { name: 'Chloé', flag: '🇫🇷', country: 'Francia', langCode: 'FR', nativeLang: 'Francés', speaksSpanish: false, style: 'Freeflyer', want: 'tour', preferFloor: 2, shirt: '#e11d48', hair: '#451a03' }
];

/**
 * Garantiza coherencia lingüística y cultural según nacionalidad:
 * - Un huésped puede pedir Guía en su propio idioma (`Guía (ES)`, `Guía (EN)`, `Guía (FR)`, etc.).
 * - Un huésped NUNCA pide traductor de su mismo idioma (si habla Español en Roldanillo,
 *   no solicita `translator`; solo huéspedes no hispanohablantes solicitan Traductor `XX↔ES`).
 */
export function resolveLogicalGuestRequest(profile, allowQuiet = true) {
  let want = profile.want;
  if (want === 'quiet' && !allowQuiet) {
    want = profile.style === 'Competidor' ? 'healthy' : 'coffee';
  }
  // Regla estricta: jamás pedir traductor del mismo idioma local (Español -> Español)
  if (want === 'translator' && (profile.speaksSpanish || profile.langCode === 'ES')) {
    want = 'guide';
  }

  let wantTxt = 'Servicio';
  let wantDetail = 'su pedido';
  if (want === 'healthy') {
    wantTxt = 'Saludable';
    wantDetail = 'menú saludable de competencia';
  } else if (want === 'coffee') {
    wantTxt = 'Café Valle';
    wantDetail = 'café especial del Valle';
  } else if (want === 'tour') {
    wantTxt = `Tour (${profile.langCode})`;
    wantDetail = `tour regional en ${profile.nativeLang}`;
  } else if (want === 'guide') {
    wantTxt = `Guía (${profile.langCode})`;
    wantDetail = `guía local en ${profile.nativeLang}`;
  } else if (want === 'translator') {
    wantTxt = `Trad. ${profile.langCode}↔ES`;
    wantDetail = `traductor ${profile.nativeLang} ↔ Español`;
  } else if (want === 'quiet') {
    wantTxt = 'Silencio';
    wantDetail = 'descanso silencioso';
  }

  return { ...profile, want, wantTxt, wantDetail };
}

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
  if (id === 'translator') return '🗣️';
  if (id === 'quiet') return '🤫';
  return '✨';
}

function itemColor(id) {
  if (id === 'healthy') return '#16a34a';
  if (id === 'coffee') return '#b45309';
  if (id === 'tour') return '#0284c7';
  if (id === 'guide') return '#7c3aed';
  if (id === 'translator') return '#0f766e';
  if (id === 'quiet') return '#dc2626';
  return '#0ea5e9';
}

export function createHostelHomeSession(building) {
  const session = {
    building,
    goalServed: 12,
    served: 0,
    shiftIndex: 0,
    shiftSpawned: 0,
    shiftServed: 0,
    shiftBannerTimer: 2.2,
    unhappy: 0,
    maxUnhappy: 3,
    timeLeft: 130,
    score: 0,
    combo: 0,
    stars: 4.2,
    luci: { x: 320, y: 274, facing: 'down', walkPhase: 0, moving: false },
    carrying: null,
    dropCooldown: 0,
    stationDwellId: null,
    stationDwellTime: 0,
    deck: shuffle(GUEST_PROFILES),
    guests: [],
    spawnTimer: 0.7,
    noiseActive: false,
    popups: [],
    feedback: '☀️ Turno 1: Recoge el pedido iluminado abajo y entrégalo al huésped con el aro dorado.',
    ended: false,
    won: false,
    finishTimer: 0
  };
  spawnGuest(session);
  return session;
}

function resetHostelSession(session) {
  const fresh = createHostelHomeSession(session.building);
  Object.assign(session, fresh);
}

function pickProfileForShift(session, shift) {
  if (session.deck.length === 0) session.deck = shuffle(GUEST_PROFILES);
  const alreadyHasQuiet = session.guests.some((g) => g.want === 'quiet');
  const idx = session.deck.findIndex((p) => {
    if (p.want === 'quiet' && (!shift.allowQuiet || alreadyHasQuiet)) return false;
    return true;
  });
  const raw = idx >= 0 ? session.deck.splice(idx, 1)[0] : session.deck.shift();
  return resolveLogicalGuestRequest(raw, shift.allowQuiet && !alreadyHasQuiet);
}

function spawnGuest(session) {
  const shift = SHIFTS[session.shiftIndex];
  if (!shift) return false;
  if (session.guests.length >= shift.maxConcurrent) return false;
  if (session.shiftSpawned >= shift.count) return false;

  const occupiedIds = new Set(session.guests.map((g) => g.slotId));
  const prof = pickProfileForShift(session, shift);

  // Priorizar un espacio libre en su piso preferido (sin solapar nunca con otro huésped)
  let freeSlots = GUEST_SLOTS.filter((s) => !occupiedIds.has(s.id) && s.floor === prof.preferFloor);
  if (freeSlots.length === 0) {
    freeSlots = GUEST_SLOTS.filter((s) => !occupiedIds.has(s.id));
  }
  if (freeSlots.length === 0) return false;

  const slot = freeSlots[Math.floor(Math.random() * freeSlots.length)];
  if (prof.want === 'quiet') {
    session.noiseActive = true;
    session.feedback = `🔊 ¡El parlante del 2° piso está alto! Sube y acércate para silenciarlo para ${prof.name} (${prof.flag}).`;
  }

  session.shiftSpawned += 1;
  session.guests.push({
    ...prof,
    id: `g_${Date.now()}_${Math.random()}`,
    slotId: slot.id,
    floor: slot.floor,
    zone: slot.zone,
    x: slot.x,
    y: slot.y,
    patience: shift.patience,
    maxPatience: shift.patience,
    walkPhase: Math.random() * 6
  });
  return true;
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

  if (session.shiftBannerTimer > 0) {
    session.shiftBannerTimer = Math.max(0, session.shiftBannerTimer - dt);
  }

  session.timeLeft = Math.max(0, session.timeLeft - dt);
  const { luci, guests } = session;
  const shift = SHIFTS[session.shiftIndex] || SHIFTS[SHIFTS.length - 1];

  // Movimiento fluido en los 2 pisos conectados por la escalera central amplia
  const spd = input.turbo ? 265 : 210;
  let nx = Math.max(32, Math.min(608, luci.x + input.x * spd * dt));
  let ny = Math.max(114, Math.min(312, luci.y + input.y * spd * dt));

  const onStairsX = nx >= STAIRS.x - 6 && nx <= STAIRS.x + STAIRS.w + 6;
  const currentlyFloor2 = luci.y < 204;
  if (!onStairsX) {
    if (currentlyFloor2 && ny > 180) ny = 180;
    if (!currentlyFloor2 && ny < 230) ny = 230;
  }

  luci.x = nx;
  luci.y = ny;
  luci.moving = Math.abs(input.x) > 0.08 || Math.abs(input.y) > 0.08;
  if (luci.moving) {
    luci.walkPhase += dt * (input.turbo ? 13 : 10);
    if (Math.abs(input.x) >= Math.abs(input.y)) luci.facing = input.x > 0 ? 'right' : 'left';
    else luci.facing = input.y > 0 ? 'down' : 'up';
  }

  // Avance progresivo entre Turnos (Turno 1 -> Turno 2 -> Turno 3)
  if (session.shiftServed >= shift.count && guests.length === 0 && session.shiftIndex < SHIFTS.length - 1) {
    session.shiftIndex += 1;
    session.shiftSpawned = 0;
    session.shiftServed = 0;
    session.shiftBannerTimer = 2.4;
    session.spawnTimer = 0.6;
    const nextShift = SHIFTS[session.shiftIndex];
    session.feedback = `✨ ¡${nextShift.name}! Nuevos pilotos internacionales llegan al hostal.`;
  } else {
    session.spawnTimer -= dt;
    if (session.spawnTimer <= 0 && guests.length < shift.maxConcurrent && session.shiftSpawned < shift.count) {
      if (spawnGuest(session)) {
        session.spawnTimer = shift.spawnGap;
      }
    }
  }

  // Actualizar paciencia de huéspedes en sus puestos fijos
  for (let i = guests.length - 1; i >= 0; i--) {
    const g = guests[i];
    g.patience -= dt;
    g.walkPhase += dt * 2.5; // leve movimiento natural en su sitio

    if (g.patience <= 0) {
      guests.splice(i, 1);
      if (g.want === 'quiet' && !guests.some((other) => other.want === 'quiet')) {
        session.noiseActive = false;
      }
      session.unhappy += 1;
      session.shiftServed += 1; // permite avanzar de turno sin atascarse
      session.combo = 0;
      session.stars = Math.max(1.5, Number((session.stars - 0.5).toFixed(1)));
      session.popups.push({ x: g.x, y: g.y - 26, text: `${g.flag} 😞 Se fue`, color: '#f87171', life: 1.5 });
      session.feedback = `😞 ${g.name} (${g.flag}) esperó demasiado su ${g.wantTxt}.`;
      if (session.unhappy >= session.maxUnhappy) {
        session.ended = true;
        session.won = false;
        session.feedback = '❌ 3 huéspedes se marcharon sin atención. Pulsa [E / Espacio] para Reintentar.';
        return { won: false, exited: false };
      }
    }
  }

  const actionTriggered = input.grabPressed || input.jumpPressed || input.actionPressed;
  session.dropCooldown = Math.max(0, (session.dropCooldown || 0) - dt);

  // 1. Silenciar parlante del 2° piso (al acercarse o pulsar E)
  let silencedSpeakerNow = false;
  if (session.noiseActive && Math.hypot(luci.x - SPEAKER_POS.x, luci.y - SPEAKER_POS.y) < 42) {
    session.noiseActive = false;
    silencedSpeakerNow = true;
    let calmed = 0;
    for (let i = guests.length - 1; i >= 0; i--) {
      if (guests[i].want === 'quiet') {
        const g = guests[i];
        guests.splice(i, 1);
        calmed += 1;
        session.served += 1;
        session.shiftServed += 1;
        session.combo += 1;
        const pts = 140 + session.combo * 20;
        session.score += pts;
        session.stars = Math.min(5.0, Number((session.stars + 0.15).toFixed(1)));
        session.popups.push({ x: g.x, y: g.y - 28, text: `${g.flag} 🤫 +${pts}`, color: '#4ade80', life: 1.6 });
      }
    }
    session.feedback =
      calmed > 0
        ? `🤫 ¡Silencio restaurado! ${calmed} competidor(es) descansan felices (${session.served}/${session.goalServed}).`
        : '🤫 Parlante silenciado en el 2° piso.';
  }

  // 2. Recoger, cambiar o devolver pedido en una estación de Planta Baja
  let nearStation = null;
  for (const st of STATIONS) {
    const cx = st.x + st.w / 2;
    const cy = st.y + 10;
    if (Math.abs(luci.x - cx) < st.w * 0.56 && Math.abs(luci.y - cy) < 36) {
      nearStation = st;
      break;
    }
  }

  let handledStationAction = false;
  if (nearStation) {
    if (actionTriggered) {
      handledStationAction = true;
      if (session.carrying === nearStation.id) {
        // Devolver / soltar el objeto en su propia estación si se equivocó
        session.carrying = null;
        session.dropCooldown = 0.65;
        session.stationDwellId = nearStation.id;
        session.stationDwellTime = 0;
        session.popups.push({ x: luci.x, y: luci.y - 28, text: '↩️ Soltado', color: '#fbbf24', life: 1.2 });
        session.feedback = `↩️ Devolviste ${nearStation.icon} ${nearStation.label}. Elige el pedido correcto.`;
      } else {
        // Recoger o reemplazar directamente el objeto que lleva en la mano
        const swapped = Boolean(session.carrying);
        session.carrying = nearStation.id;
        session.stationDwellId = nearStation.id;
        session.stationDwellTime = 0;
        session.feedback = swapped
          ? `🔄 Cambiaste a ${nearStation.icon} ${nearStation.label}. Entrégalo al huésped con el aro dorado.`
          : `${nearStation.icon} Llevas ${nearStation.label}. Entrégalo al huésped con el aro dorado (o pulsa [E/Soltar] para soltarlo).`;
      }
    } else if (session.dropCooldown <= 0) {
      const carryingWrongItem = Boolean(
        session.carrying &&
          session.carrying !== nearStation.id &&
          !guests.some((g) => g.want === session.carrying)
      );
      if (!session.carrying || carryingWrongItem) {
        if (session.stationDwellId === nearStation.id) {
          session.stationDwellTime += dt;
          const dwellNeeded = carryingWrongItem ? 0.34 : 0.24;
          if (session.stationDwellTime >= dwellNeeded) {
            session.carrying = nearStation.id;
            session.stationDwellTime = 0;
            session.feedback = carryingWrongItem
              ? `🔄 Cambiaste a ${nearStation.icon} ${nearStation.label}. ¡Llévalo al huésped indicado!`
              : `${nearStation.icon} Recogiste ${nearStation.label}. ¡Llévalo al huésped indicado!`;
          }
        } else {
          session.stationDwellId = nearStation.id;
          session.stationDwellTime = 0;
        }
      }
    }
  } else {
    session.stationDwellId = null;
    session.stationDwellTime = 0;
  }

  // 3. Entregar pedido automáticamente al acercarse al huésped que lo solicitó, o SOLTARLO si te equivocaste
  if (session.carrying) {
    let delivered = false;
    let wrongGuest = null;
    for (let i = guests.length - 1; i >= 0; i--) {
      const g = guests[i];
      const sameFloor = (luci.y < 204 ? 2 : 1) === g.floor;
      const dist = Math.hypot(luci.x - g.x, luci.y - g.y);
      if (sameFloor && dist < 44 && g.want === session.carrying) {
        guests.splice(i, 1);
        session.carrying = null;
        session.served += 1;
        session.shiftServed += 1;
        session.combo += 1;
        const pts = 130 + session.combo * 20;
        session.score += pts;
        session.stars = Math.min(5.0, Number((session.stars + 0.15).toFixed(1)));
        session.popups.push({ x: g.x, y: g.y - 30, text: `${g.flag} ⭐ +${pts}`, color: '#4ade80', life: 1.6 });
        session.feedback = `⭐ ¡${g.name} (${g.flag} ${g.country}) feliz con su ${g.wantDetail || g.wantTxt}! (${session.served}/${session.goalServed})`;
        delivered = true;
        break;
      } else if (sameFloor && dist < 44 && g.want !== session.carrying) {
        wrongGuest = g;
      }
    }

    // Aviso educativo si intentan llevar Traductor ↔ Español a un huésped hispanohablante
    if (!delivered && wrongGuest && session.carrying === 'translator' && wrongGuest.speaksSpanish) {
      session.feedback = `ℹ️ ${wrongGuest.name} (${wrongGuest.flag} ${wrongGuest.country}) ya habla Español: no necesita traductor, pide ${itemIcon(wrongGuest.want)} ${wrongGuest.wantTxt}.`;
    }

    // Permitir soltar el objeto en cualquier lugar pulsando E / Espacio / F / Agarrar-Soltar
    if (!delivered && actionTriggered && !handledStationAction && !silencedSpeakerNow) {
      const droppedId = session.carrying;
      session.carrying = null;
      session.dropCooldown = 0.5;
      session.popups.push({ x: luci.x, y: luci.y - 28, text: '↩️ Soltado', color: '#fbbf24', life: 1.2 });
      session.feedback = wrongGuest
        ? wrongGuest.speaksSpanish && droppedId === 'translator'
          ? `↩️ ${wrongGuest.name} (${wrongGuest.flag}) ya habla Español: pide ${itemIcon(wrongGuest.want)} ${wrongGuest.wantTxt}, no traductor.`
          : `↩️ Soltaste ${itemIcon(droppedId)} (${wrongGuest.name} pide ${itemIcon(wrongGuest.want)} ${wrongGuest.wantTxt}). ¡Baja por el pedido correcto!`
        : `↩️ Soltaste ${itemIcon(droppedId)}. Recoge el pedido correcto en la planta baja.`;
    }
  }

  // Popups flotantes
  for (const p of session.popups) {
    p.y -= 26 * dt;
    p.life -= dt;
  }
  session.popups = session.popups.filter((p) => p.life > 0);

  // Condición de victoria / fin de tiempo
  if (session.served >= session.goalServed) {
    session.ended = true;
    session.won = true;
    session.finishTimer = 1.9;
    session.feedback = `🏆⭐ ¡HOSTEL HOME ${session.stars.toFixed(1)} ESTRELLAS! Atendiste a los ${session.served} pilotos.`;
  } else if (session.timeLeft <= 0) {
    session.ended = true;
    session.won = session.served >= 9;
    session.finishTimer = 1.6;
    session.feedback = session.won
      ? `🏆 ¡Gran jornada! Atendiste ${session.served}/${session.goalServed} pilotos.`
      : `⏱️ Tiempo agotado (${session.served}/${session.goalServed}). Pulsa [E / Espacio] para Reintentar.`;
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

  const pulse = 0.5 + 0.5 * Math.sin(time * 0.008);
  const neededItems = new Set(session.guests.map((g) => g.want));
  const playerFloor = session.luci.y < 204 ? 2 : 1;

  // === 2° PISO: BALCÓN MIRADOR + HABITACIONES LIMPIAS ===
  // Balcón izquierdo con vista a montañas de Roldanillo
  const sky = ctx.createLinearGradient(0, 56, 0, 122);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky;
  ctx.fillRect(14, 58, 258, 60);
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.moveTo(14, 118);
  ctx.lineTo(80, 86);
  ctx.lineTo(156, 102);
  ctx.lineTo(222, 80);
  ctx.lineTo(272, 118);
  ctx.closePath();
  ctx.fill();
  // Parapente suave cruzando el horizonte
  const pgX = 48 + ((time * 0.012) % 190);
  const pgY = 74 + Math.sin(time * 0.003) * 4;
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(pgX, pgY, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(pgX - 1, pgY + 4, 2, 4);

  // Deck de madera del balcón
  ctx.fillStyle = '#d97706';
  ctx.fillRect(14, 118, 258, 72);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(14, 118, 258, 8);
  ctx.fillStyle = '#fffbeb';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('🏔️ 2° PISO • BALCÓN', 22, 184);

  // Zona derecha 2° piso: Pasillo + Habitaciones 201 y 202
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(272, 58, 354, 132);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(272, 132, 354, 58);

  // 2 camas ordenadas en el fondo de las habitaciones
  for (const [bx, rLabel] of [[424, '201'], [534, '202']]) {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(bx, 74, 68, 34, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 5, 78, 58, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx + 5, 89, 58, 15);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`HAB. ${rLabel}`, bx + 34, 70);
  }

  // Parlante del 2° piso (solo destaca con fuerza cuando está activo)
  ctx.fillStyle = session.noiseActive ? '#dc2626' : '#475569';
  ctx.beginPath();
  ctx.roundRect(SPEAKER_POS.x - 14, SPEAKER_POS.y - 16, 28, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(SPEAKER_POS.x, SPEAKER_POS.y + 4, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(SPEAKER_POS.x, SPEAKER_POS.y - 7, 3.8, 0, Math.PI * 2);
  ctx.fill();
  if (session.noiseActive) {
    const ring = (time * 0.006) % 1;
    ctx.strokeStyle = `rgba(239, 68, 68, ${1 - ring})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(SPEAKER_POS.x, SPEAKER_POS.y, 16 + ring * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.roundRect(SPEAKER_POS.x - 42, SPEAKER_POS.y - 38, 84, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🔊 SILENCIAR', SPEAKER_POS.x, SPEAKER_POS.y - 26);
  } else {
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🤫 OK', SPEAKER_POS.x, SPEAKER_POS.y - 20);
  }

  // === LOSA DIVISORIA LIMPIA ENTRE 1° Y 2° PISO ===
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(14, 190, STAIRS.x - 14, 18);
  ctx.fillRect(STAIRS.x + STAIRS.w, 190, 626 - (STAIRS.x + STAIRS.w), 18);

  // === 1° PISO: RECEPCIÓN, CAFETERÍA, LOUNGE Y 4 ESTACIONES ABAJO ===
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(14, 208, 612, 164);
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  for (let gx = 14; gx <= 626; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx, 208);
    ctx.lineTo(gx, 372);
    ctx.stroke();
  }

  // Zonas sutiles de alfombra en 1° piso para orientar visualmente
  ctx.fillStyle = '#ecfdf5';
  ctx.beginPath();
  ctx.roundRect(56, 224, 132, 76, 10);
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('☕ CAFETERÍA', 122, 236);

  ctx.fillStyle = '#eff6ff';
  ctx.beginPath();
  ctx.roundRect(410, 224, 204, 76, 10);
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  ctx.fillText('🛋️ LOUNGE Y RECEPCIÓN', 512, 236);

  // === ESCALERA CENTRAL CON FLECHA GUÍA SI EL DESTINO ESTÁ EN EL OTRO PISO ===
  const matchingOnOtherFloor =
    (session.carrying && session.guests.some((g) => g.want === session.carrying && g.floor !== playerFloor)) ||
    (!session.carrying && session.noiseActive && playerFloor === 1) ||
    (!session.carrying && session.guests.some((g) => g.want !== 'quiet') && playerFloor === 2);

  ctx.fillStyle = '#92400e';
  ctx.fillRect(STAIRS.x, STAIRS.y, STAIRS.w, STAIRS.h);
  for (let sy = STAIRS.y + 7; sy < STAIRS.y + STAIRS.h; sy += 11) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(STAIRS.x + 4, sy, STAIRS.w - 8, 6);
  }
  ctx.strokeStyle = matchingOnOtherFloor ? `rgba(250, 204, 21, ${0.55 + pulse * 0.45})` : '#38bdf8';
  ctx.lineWidth = matchingOnOtherFloor ? 3.5 : 2;
  ctx.strokeRect(STAIRS.x, STAIRS.y, STAIRS.w, STAIRS.h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    matchingOnOtherFloor ? (playerFloor === 1 ? '▲ SUBIR ▲' : '▼ BAJAR ▼') : '▲ ESCALERA ▼',
    STAIRS.x + STAIRS.w / 2,
    STAIRS.y + STAIRS.h + 11
  );

  // === 5 ESTACIONES DE SERVICIO AMPLIAS Y RESALTADAS ===
  for (const st of STATIONS) {
    const isCarrying = session.carrying === st.id;
    const isNeeded = !session.carrying && neededItems.has(st.id);

    ctx.fillStyle = isCarrying ? '#fef08a' : isNeeded ? st.bg : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(st.x, st.y, st.w, st.h, 9);
    ctx.fill();

    ctx.strokeStyle = isCarrying ? '#16a34a' : isNeeded ? '#f59e0b' : st.color;
    ctx.lineWidth = isCarrying || isNeeded ? 3.2 : 1.8;
    ctx.stroke();

    if (isNeeded) {
      ctx.strokeStyle = `rgba(245, 158, 11, ${0.25 + pulse * 0.65})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(st.x - 2, st.y - 2, st.w + 4, st.h + 4, 11);
      ctx.stroke();
    }

    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.icon, st.x + 21, st.y + 30);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(st.short, st.x + 36, st.y + 22);
    ctx.fillStyle = isCarrying ? '#b45309' : isNeeded ? '#b45309' : '#64748b';
    ctx.font = 'bold 7.8px monospace';
    ctx.fillText(isCarrying ? '↩️ [E] Soltar' : isNeeded ? '★ ¡PEDIDO!' : '[E] Tomar', st.x + 36, st.y + 36);
  }

  // === HUÉSPEDES EN PUESTOS FIJOS (CERO SOLAPAMIENTO) ===
  for (const g of session.guests) {
    const isTarget = Boolean(session.carrying && g.want === session.carrying);

    // Aro dorado pulsante bajo el huésped que espera exactamente lo que llevas
    if (isTarget) {
      ctx.strokeStyle = `rgba(34, 197, 94, ${0.5 + pulse * 0.5})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(g.x, g.y + 14, 24 + pulse * 4, 10 + pulse * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawNpcCharacter(
      ctx,
      { id: g.id, shirt: g.shirt, hair: g.hair, roaming: false },
      g.x,
      g.y,
      g.walkPhase
    );

    // Tarjeta limpia y legible arriba del huésped
    const bx = Math.max(58, Math.min(582, g.x));
    const by = g.y - 46;
    ctx.fillStyle = isTarget ? '#dcfce7' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(bx - 52, by - 22, 104, 32, 8);
    ctx.fill();
    ctx.strokeStyle = isTarget ? '#16a34a' : g.patience < 8 ? '#ef4444' : itemColor(g.want);
    ctx.lineWidth = isTarget ? 3 : 2;
    ctx.stroke();

    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${g.flag} ${itemIcon(g.want)}`, bx, by - 6);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText(g.wantTxt, bx, by + 6);

    // Barra de paciencia nítida debajo del huésped
    const pct = Math.max(0, g.patience / g.maxPatience);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(bx - 30, g.y + 18, 60, 5);
    ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(bx - 30, g.y + 18, 60 * pct, 5);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText(g.name, bx, g.y + 32);
  }

  // === JUGADOR PERSONALIZADO + BANDEJA ===
  drawLuciCharacter(ctx, session.luci.x, session.luci.y, {
    walkPhase: session.luci.walkPhase,
    facing: session.luci.facing,
    moving: session.luci.moving,
    carrying: Boolean(session.carrying),
    scale: 1.08
  });
  if (session.carrying) {
    const isMistake = !neededItems.has(session.carrying);
    ctx.fillStyle = isMistake ? '#fecaca' : '#fef08a';
    ctx.beginPath();
    ctx.arc(session.luci.x + 17, session.luci.y - 25, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isMistake ? '#dc2626' : '#d97706';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemIcon(session.carrying), session.luci.x + 17, session.luci.y - 20);
    if (isMistake) {
      ctx.fillStyle = 'rgba(185, 28, 28, 0.92)';
      ctx.beginPath();
      ctx.roundRect(session.luci.x - 32, session.luci.y - 54, 68, 15, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('[E] Soltar', session.luci.x + 2, session.luci.y - 44);
    }
  }

  // Popups flotantes
  for (const p of session.popups) {
    ctx.fillStyle = p.color;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x, p.y);
  }

  // === HUD SUPERIOR LIMPIO Y LEGIBLE ===
  const curShift = SHIFTS[session.shiftIndex] || SHIFTS[SHIFTS.length - 1];
  const heartsLeft = Math.max(0, session.maxUnhappy - session.unhappy);
  const heartsStr = '❤️'.repeat(heartsLeft) + '🖤'.repeat(session.unhappy);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
  ctx.fillRect(0, 0, 640, 54);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `🏨 HOSTEL HOME | Turno ${curShift.num}/3 | Pilotos: ${session.served}/${session.goalServed} | ⭐ ${session.stars.toFixed(1)}`,
    12,
    20
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = session.timeLeft < 20 ? '#f87171' : '#38bdf8';
  ctx.fillText(`${heartsStr}  ⏱️ ${Math.ceil(session.timeLeft)}s`, 628, 20);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(session.feedback.slice(0, 86), 12, 41);

  // Banner breve de inicio de turno
  if (session.shiftBannerTimer > 0 && !session.ended) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(140, 174, 360, 48, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(curShift.name, 320, 203);
  }

  // Pantalla final
  if (session.ended) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(82, 112, 476, 156, 14);
    ctx.fill();
    ctx.strokeStyle = session.won ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#f87171';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(session.won ? '🏆⭐ ¡HOSTEL HOME 5 ESTRELLAS!' : '❌ TURNO INCOMPLETO', 320, 150);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(
      `Pilotos felices: ${session.served}/${session.goalServed} • Calificación: ⭐ ${session.stars.toFixed(1)} • Pts: ${session.score}`,
      320,
      182
    );
    ctx.fillStyle = '#ffd166';
    ctx.font = '11px monospace';
    ctx.fillText(
      session.won
        ? '¡Los pilotos internacionales recomiendan Roldanillo al mundo!'
        : 'Pulsa [E / Espacio / Agarrar] para REINTENTAR o [Salir]',
      320,
      218
    );
  }

  ctx.restore();
}
