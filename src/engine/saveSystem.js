/**
 * ROLDA RPG2D — Sistema de Perfil de Jugador y Múltiples Partidas Guardadas Persistentes
 * - Personalización del jugador: género (niña/niño), nombre, color de piel, cabello y ropa.
 * - Múltiples ranuras de guardado en localStorage para conservar varios personajes con su avance y estado.
 * - Migración automática del guardado anterior (v1) para no perder partidas existentes.
 */

import { getLang, setLang } from './i18n.js';

export const SAVE_STORAGE_KEY = 'rolda_rpg_autosave_v1';
export const SAVE_SLOTS_KEY = 'rolda_rpg_save_slots_v2';
export const AUTOSAVE_PREF_KEY = 'rolda_rpg_autosave_enabled_v1';
const MAX_SAVE_SLOTS = 12;

export const SKIN_PALETTE = [
  { id: 'porcelana', name: 'Clara', hex: '#f4d1b4' },
  { id: 'triguena', name: 'Trigueña', hex: '#e6b48a' },
  { id: 'latina', name: 'Canela', hex: '#d4955a' },
  { id: 'bronceada', name: 'Bronceada', hex: '#b87643' },
  { id: 'morena', name: 'Morena', hex: '#8d5524' },
  { id: 'ebano', name: 'Oscura', hex: '#5c3818' }
];

export const HAIR_PALETTE = [
  { id: 'negro', name: 'Negro', hex: '#141414' },
  { id: 'cafe_oscuro', name: 'Café Oscuro', hex: '#3b2416' },
  { id: 'castano', name: 'Castaño', hex: '#6f4528' },
  { id: 'rubio', name: 'Rubio', hex: '#d4a234' },
  { id: 'pelirrojo', name: 'Cobrizo', hex: '#b54424' },
  { id: 'azul', name: 'Azul', hex: '#2563eb' },
  { id: 'morado', name: 'Morado', hex: '#7e22ce' }
];

export const CLOTHES_PALETTE = [
  { id: 'turqui', name: 'Azul Turquí', hex: '#0d2b45', accent: '#ff758f', pants: '#2b4c7e', shoes: '#6a1b9a' },
  { id: 'rojo', name: 'Rojo Valle', hex: '#9e2a2b', accent: '#ffd166', pants: '#1f2937', shoes: '#b91c1c' },
  { id: 'verde', name: 'Verde Montaña', hex: '#1b4332', accent: '#74c69d', pants: '#2d3748', shoes: '#15803d' },
  { id: 'morado', name: 'Morado Rolda', hex: '#5a189a', accent: '#f472b6', pants: '#1e293b', shoes: '#7b2cbf' },
  { id: 'naranja', name: 'Naranja Sol', hex: '#c2410c', accent: '#fde047', pants: '#1e3a5f', shoes: '#ea580c' },
  { id: 'turquesa', name: 'Cielo Valle', hex: '#0369a1', accent: '#67e8f9', pants: '#1e293b', shoes: '#0284c7' },
  { id: 'fucsia', name: 'Rosa Fucsia', hex: '#be185d', accent: '#fbcfe8', pants: '#2b4c7e', shoes: '#9d174d' },
  { id: 'urbano', name: 'Negro Urbano', hex: '#1f2937', accent: '#38bdf8', pants: '#374151', shoes: '#0f172a' }
];

export const DEFAULT_PLAYER_PROFILE = {
  gender: 'girl', // 'girl' | 'boy'
  name: 'Luci',
  skinColor: '#d4955a',
  hairColor: '#141414',
  clothesColor: '#0d2b45',
  accentColor: '#ff758f',
  pantsColor: '#2b4c7e',
  shoesColor: '#6a1b9a'
};

export function createNewSaveSlotId() {
  return `slot_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

export function normalizePlayerProfile(raw) {
  const base = { ...DEFAULT_PLAYER_PROFILE };
  if (!raw || typeof raw !== 'object') return base;

  const gender = raw.gender === 'boy' ? 'boy' : 'girl';
  const cleanName = typeof raw.name === 'string' ? raw.name.trim().slice(0, 16) : '';
  const name = cleanName || (gender === 'boy' ? 'Santi' : 'Luci');

  const clothesColor = typeof raw.clothesColor === 'string' ? raw.clothesColor : base.clothesColor;
  const preset = CLOTHES_PALETTE.find((c) => c.hex.toLowerCase() === clothesColor.toLowerCase());

  return {
    gender,
    name,
    skinColor: typeof raw.skinColor === 'string' ? raw.skinColor : base.skinColor,
    hairColor: typeof raw.hairColor === 'string' ? raw.hairColor : base.hairColor,
    clothesColor,
    accentColor: typeof raw.accentColor === 'string' ? raw.accentColor : preset ? preset.accent : base.accentColor,
    pantsColor: typeof raw.pantsColor === 'string' ? raw.pantsColor : preset ? preset.pants : base.pantsColor,
    shoesColor: typeof raw.shoesColor === 'string' ? raw.shoesColor : preset ? preset.shoes : base.shoesColor
  };
}

/**
 * Adapta textos, diálogos, avisos y títulos al nombre y género elegido por el jugador.
 */
export function personalizeText(text, profile) {
  if (typeof text !== 'string' || !text) return text || '';
  const p = normalizePlayerProfile(profile);
  let out = text;

  if (p.name && p.name !== 'Luci') {
    out = out.replace(/\bLuciDroid\b/g, `${p.name}Droid`);
    out = out.replace(/\bLuci\b/g, p.name);
    out = out.replace(/لوسي/g, p.name);
  }

  if (p.gender === 'boy') {
    out = out.replace(/\bTeletransportada\b/g, 'Teletransportado');
    out = out.replace(/\bteletransportada\b/g, 'teletransportado');
    out = out.replace(/\bGuardiana\b/g, 'Guardián');
    out = out.replace(/\bencantada\b/g, 'encantado');
    out = out.replace(/\blista\b/g, 'listo');
  }

  return out;
}

export function isAutosaveEnabled() {
  try {
    const val = localStorage.getItem(AUTOSAVE_PREF_KEY);
    return val === null ? true : val !== 'false';
  } catch {
    return true;
  }
}

export function setAutosaveEnabled(enabled) {
  try {
    localStorage.setItem(AUTOSAVE_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function buildSavePayload(state) {
  if (!state.saveSlotId) {
    state.saveSlotId = createNewSaveSlotId();
  }

  const buildingsState = {};
  let restoredBuildings = 0;
  let totalKeyBuildings = 0;
  for (const b of state.buildings || []) {
    if (!b || !b.id || b.isHouseBlock) continue;
    buildingsState[b.id] = {
      status: b.status,
      damageStatus: b.damageStatus,
      damageLevel: b.damageLevel,
      repairHits: b.repairHits
    };
    if (b.postQuakeStatus && b.postQuakeStatus !== 'intacto') {
      totalKeyBuildings++;
      if (b.status === 'normalizado' || b.status === 'mejorado' || b.status === 'intacto') {
        restoredBuildings++;
      }
    }
  }

  const npcsState = {};
  for (const n of [...(state.townNpcs || []), ...(state.allParagliders || [])]) {
    if (!n || !n.id) continue;
    if (n.met || n.resolved) {
      npcsState[n.id] = { met: Boolean(n.met), resolved: Boolean(n.resolved) };
    }
  }

  const mysteriesSolved = {};
  for (const m of state.mysteries || []) {
    if (m && m.id && m.solved) mysteriesSolved[m.id] = true;
  }

  const infractorVehicles = (state.vehicles || [])
    .filter((v) => v && v.type === 'moto_infractor')
    .map((v) => ({
      id: v.id,
      riderName: v.riderName,
      bikeColor: v.bikeColor,
      shirtColor: v.shirtColor,
      hairColor: v.hairColor,
      x: Math.round(v.x),
      y: Math.round(v.y),
      vx: v.vx,
      vy: v.vy,
      baseSpeed: v.baseSpeed,
      reformed: Boolean(v.reformed),
      contravia: Boolean(v.contravia)
    }));

  return {
    version: 2,
    slotId: state.saveSlotId,
    createdAt: state.saveCreatedAt || Date.now(),
    savedAt: Date.now(),
    lang: getLang(),
    playerProfile: normalizePlayerProfile(state.playerProfile),
    currentWorld: state.currentWorld || 'rolda_centro',
    player: {
      x: Math.round(state.player?.x ?? 1465),
      y: Math.round(state.player?.y ?? 1625),
      facing: state.player?.facing || 'down',
      dirX: state.player?.dirX ?? 1
    },
    season: state.season || 'calm',
    seasonTimer: state.seasonTimer ?? 300,
    elapsed: state.elapsed ?? 0,
    simulatedSeconds: state.simulatedSeconds ?? 8 * 3600,
    simDay: state.simDay ?? 1,
    quakeOccurred: Boolean(state.quakeOccurred),
    autoQuakeTimer: state.autoQuakeTimer ?? 108,
    quakeWarned: Boolean(state.quakeWarned),
    aftershockStep: state.aftershockStep ?? 0,
    aftershockMagnitude: state.aftershockMagnitude ?? 5.0,
    aftershockCountdown: Number.isFinite(state.aftershockCountdown) ? state.aftershockCountdown : null,
    storyFlags: { ...(state.storyFlags || {}) },
    cheatUnlocked: Boolean(state.cheatUnlocked),
    cheatActive: Boolean(state.cheatActive),
    carryingMysteryBox: Boolean(state.carryingMysteryBox),
    mysteryBoxDelivered: Boolean(state.mysteryBoxDelivered),
    cuadrillaActive: Boolean(state.cuadrillaActive),
    brigadeMode: state.brigadeMode || 'pausa',
    kpis: { ...(state.kpis || {}) },
    treasureFound: Boolean(state.treasure?.found),
    buildingsState,
    restoredBuildings,
    totalKeyBuildings,
    debrisList: Array.isArray(state.debrisList) ? state.debrisList.slice(0, 40) : [],
    mysteriesSolved,
    npcsState,
    infractorVehicles,
    infractorSpawnSeq: state.infractorSpawnSeq ?? 4,
    seasonsSinceZeroInfractors: state.seasonsSinceZeroInfractors ?? 0,
    seasonsPassed: state.seasonsPassed ?? 0,
    retoRosaLastYear: state.retoRosaLastYear ?? 0,
    retoRosaMedals: Array.isArray(state.retoRosaMedals) ? state.retoRosaMedals.slice(-20) : [],
    socialFeed: Array.isArray(state.socialFeed) ? state.socialFeed.slice(-50) : []
  };
}

function readRawSlots() {
  try {
    const raw = localStorage.getItem(SAVE_SLOTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((s) => s && typeof s === 'object' && s.player);
      }
    }
  } catch {
    // fallback below
  }

  // Migración automática desde guardado único v1
  try {
    const legacyRaw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      if (legacy && typeof legacy === 'object' && legacy.player) {
        const migrated = {
          ...legacy,
          version: 2,
          slotId: legacy.slotId || 'slot_legacy_v1',
          createdAt: legacy.savedAt || Date.now()
        };
        writeRawSlots([migrated]);
        return [migrated];
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function writeRawSlots(slots) {
  try {
    const trimmed = [...slots]
      .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
      .slice(0, MAX_SAVE_SLOTS);
    localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(trimmed));
    return true;
  } catch {
    return false;
  }
}

export function getAllSavedGames() {
  return readRawSlots().sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
}

export function saveGameState(state, { force = false } = {}) {
  if (!force && !isAutosaveEnabled()) return false;
  try {
    const payload = buildSavePayload(state);
    const slots = readRawSlots();
    const idx = slots.findIndex((s) => s.slotId === payload.slotId);
    if (idx >= 0) {
      slots[idx] = payload;
    } else {
      slots.unshift(payload);
    }
    const ok = writeRawSlots(slots);
    // Mantener referencia más reciente en v1 por retrocompatibilidad
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
    if (ok) {
      state.lastSavedAt = payload.savedAt;
      if (!state.saveCreatedAt) state.saveCreatedAt = payload.createdAt;
    }
    return ok;
  } catch {
    return false;
  }
}

export function loadSavedGameById(slotId = null) {
  const slots = getAllSavedGames();
  if (slots.length === 0) return null;
  if (!slotId) return slots[0];
  return slots.find((s) => s.slotId === slotId) || null;
}

export function loadSavedGame() {
  return loadSavedGameById(null);
}

export function hasSavedGame() {
  return getAllSavedGames().length > 0;
}

function summarizeSave(saved) {
  const profile = normalizePlayerProfile(saved.playerProfile);
  const kpis = saved.kpis || {};
  const vals = Object.values(kpis).filter((v) => typeof v === 'number');
  const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 74;

  // Calcular avance de edificios si no venía precalculado
  let restored = saved.restoredBuildings;
  let totalKey = saved.totalKeyBuildings;
  if (typeof restored !== 'number' && saved.buildingsState) {
    const entries = Object.values(saved.buildingsState);
    totalKey = entries.length;
    restored = entries.filter((b) => b.status === 'normalizado' || b.status === 'mejorado' || b.status === 'intacto').length;
  }

  return {
    slotId: saved.slotId || 'slot_legacy_v1',
    name: profile.name,
    gender: profile.gender,
    simDay: saved.simDay || 1,
    season: saved.season || 'calm',
    currentWorld: saved.currentWorld || 'rolda_centro',
    quakeOccurred: Boolean(saved.quakeOccurred),
    credibility: avg,
    restoredBuildings: restored ?? 0,
    totalKeyBuildings: totalKey ?? 0,
    savedAt: saved.savedAt || Date.now(),
    profile
  };
}

export function getSavedGameSummaries() {
  return getAllSavedGames().map(summarizeSave);
}

export function getSaveSummary() {
  const slots = getAllSavedGames();
  return slots.length > 0 ? summarizeSave(slots[0]) : null;
}

export function deleteSavedGame(slotId) {
  if (!slotId) return false;
  const slots = readRawSlots().filter((s) => s.slotId !== slotId);
  const ok = writeRawSlots(slots);
  try {
    if (slots.length === 0) {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    } else {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(slots[0]));
    }
  } catch {
    // ignore
  }
  return ok;
}

export function clearSavedGame(slotId = null) {
  if (slotId) {
    deleteSavedGame(slotId);
    return;
  }
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
    localStorage.removeItem(SAVE_SLOTS_KEY);
  } catch {
    // ignore
  }
}

export function formatSavedTime(ts) {
  if (!ts) return 'Nunca';
  try {
    const d = new Date(ts);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    const hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (sameDay) return hm;
    return `${d.toLocaleDateString([], { day: '2-digit', month: '2-digit' })} ${hm}`;
  } catch {
    return 'Reciente';
  }
}

export function applySavedGameToState(state, saved, sanitizePosFn = null) {
  if (!saved) return false;

  if (saved.lang) {
    setLang(saved.lang);
  }

  state.saveSlotId = saved.slotId || createNewSaveSlotId();
  state.saveCreatedAt = saved.createdAt || saved.savedAt || Date.now();
  state.playerProfile = normalizePlayerProfile(saved.playerProfile);
  state.currentWorld =
    saved.currentWorld && state.worldsMeta && state.worldsMeta[saved.currentWorld]
      ? saved.currentWorld
      : 'rolda_centro';

  state.season = saved.season || 'calm';
  state.seasonTimer = typeof saved.seasonTimer === 'number' ? saved.seasonTimer : 300;
  state.elapsed = typeof saved.elapsed === 'number' ? saved.elapsed : 0;
  state.simulatedSeconds = typeof saved.simulatedSeconds === 'number' ? saved.simulatedSeconds : 8 * 3600;
  state.simDay = typeof saved.simDay === 'number' ? saved.simDay : 1;

  state.quakeOccurred = Boolean(saved.quakeOccurred);
  state.autoQuakeTimer = typeof saved.autoQuakeTimer === 'number' ? saved.autoQuakeTimer : 108;
  state.quakeWarned = Boolean(saved.quakeWarned);
  state.aftershockStep = typeof saved.aftershockStep === 'number' ? saved.aftershockStep : 0;
  state.aftershockMagnitude = typeof saved.aftershockMagnitude === 'number' ? saved.aftershockMagnitude : 5.0;
  state.aftershockCountdown =
    typeof saved.aftershockCountdown === 'number' ? saved.aftershockCountdown : Infinity;

  state.storyFlags = { ...(saved.storyFlags || {}) };
  state.cheatUnlocked = Boolean(saved.cheatUnlocked);
  state.cheatActive = Boolean(saved.cheatActive);
  state.carryingMysteryBox = Boolean(saved.carryingMysteryBox);
  state.mysteryBoxDelivered = Boolean(saved.mysteryBoxDelivered);
  state.cuadrillaActive = Boolean(saved.cuadrillaActive);
  state.brigadeMode = saved.brigadeMode || 'pausa';
  state.infractorSpawnSeq = typeof saved.infractorSpawnSeq === 'number' ? saved.infractorSpawnSeq : 4;
  state.seasonsSinceZeroInfractors =
    typeof saved.seasonsSinceZeroInfractors === 'number' ? saved.seasonsSinceZeroInfractors : 0;
  state.seasonsPassed = typeof saved.seasonsPassed === 'number' ? saved.seasonsPassed : 0;
  state.retoRosaLastYear = typeof saved.retoRosaLastYear === 'number' ? saved.retoRosaLastYear : 0;
  state.retoRosaMedals = Array.isArray(saved.retoRosaMedals) ? saved.retoRosaMedals : [];

  if (saved.kpis && typeof saved.kpis === 'object') {
    state.kpis = { ...state.kpis, ...saved.kpis };
  }

  if (state.treasure && typeof saved.treasureFound === 'boolean') {
    state.treasure.found = saved.treasureFound;
  }

  if (saved.buildingsState && typeof saved.buildingsState === 'object') {
    for (const b of state.buildings || []) {
      const bs = saved.buildingsState[b.id];
      if (bs) {
        if (bs.status) b.status = bs.status;
        if (bs.damageStatus) b.damageStatus = bs.damageStatus;
        if (typeof bs.damageLevel === 'number') b.damageLevel = bs.damageLevel;
        if (typeof bs.repairHits === 'number') b.repairHits = bs.repairHits;
      }
    }
  }

  if (Array.isArray(saved.debrisList)) {
    state.debrisList = saved.debrisList;
  }

  if (saved.mysteriesSolved && typeof saved.mysteriesSolved === 'object') {
    for (const m of state.mysteries || []) {
      if (saved.mysteriesSolved[m.id]) m.solved = true;
    }
  }

  if (saved.npcsState && typeof saved.npcsState === 'object') {
    for (const n of [...(state.townNpcs || []), ...(state.allParagliders || [])]) {
      const ns = saved.npcsState[n.id];
      if (ns) {
        n.met = Boolean(ns.met);
        n.resolved = Boolean(ns.resolved);
      }
    }
  }

  if (Array.isArray(saved.socialFeed) && saved.socialFeed.length > 0) {
    state.socialFeed = saved.socialFeed;
  }

  let px = saved.player?.x ?? 1465;
  let py = saved.player?.y ?? 1625;
  if (typeof sanitizePosFn === 'function') {
    const safe = sanitizePosFn(px, py, state);
    px = safe.x;
    py = safe.y;
  }
  state.player.x = px;
  state.player.y = py;
  state.player.facing = saved.player?.facing || 'down';
  state.player.dirX = saved.player?.dirX ?? 1;
  state.lastSavedAt = saved.savedAt || Date.now();

  return true;
}
