import { WORLD_WIDTH, WORLD_HEIGHT } from '../data/world.js';

export const MAIN_ROADS = [
  { x: 0, y: 840, w: WORLD_WIDTH, h: 92 },
  { x: 0, y: 1260, w: WORLD_WIDTH, h: 92 },
  { x: 0, y: 1680, w: WORLD_WIDTH, h: 92 },
  { x: 1220, y: 0, w: 92, h: WORLD_HEIGHT },
  { x: 1820, y: 0, w: 92, h: WORLD_HEIGHT }
];

export const SECONDARY_ROADS = [
  { x: 0, y: 2120, w: WORLD_WIDTH, h: 78 },
  { x: 0, y: 2560, w: WORLD_WIDTH, h: 78 },
  { x: 0, y: 2980, w: WORLD_WIDTH, h: 78 },
  { x: 740, y: 0, w: 78, h: WORLD_HEIGHT },
  { x: 2320, y: 0, w: 78, h: WORLD_HEIGHT }
];

export const PARK_ZONES = [
  { x: 1355, y: 1405, w: 220, h: 175 },
  { x: 1355, y: 2690, w: 215, h: 185 },
  { x: 1350, y: 625, w: 200, h: 135 },
  { x: 2445, y: 1410, w: 280, h: 170 }
];

function pointInRects(x, y, rects, pad = 0) {
  return rects.some(
    (r) => x >= r.x + pad && x <= r.x + r.w - pad && y >= r.y + pad && y <= r.y + r.h - pad
  );
}

function isAllowedSurface(type, cx, cy) {
  if (type === 'camion_frutas' || type === 'camion_ganado' || type === 'bomberos_camion') {
    return pointInRects(cx, cy, MAIN_ROADS, 4) || pointInRects(cx, cy, SECONDARY_ROADS, 4);
  }
  if (type === 'bicicleta' || type === 'patines' || type === 'skate') {
    return (
      pointInRects(cx, cy, PARK_ZONES, 4) ||
      pointInRects(cx, cy, MAIN_ROADS, 4) ||
      pointInRects(cx, cy, SECONDARY_ROADS, 4)
    );
  }
  return pointInRects(cx, cy, MAIN_ROADS, 4) || pointInRects(cx, cy, SECONDARY_ROADS, 4);
}

const INFRACTOR_POOL = [
  { riderName: 'Brayan (Moto Piques)', bikeColor: '#ff006e', shirtColor: '#111827', hairColor: '#1b1b1b', x: 1080, y: 1286, vx: 1, vy: 0, baseSpeed: 118 },
  { riderName: 'Kevin (Moto Stunt)', bikeColor: '#39ff14', shirtColor: '#991b1b', hairColor: '#3b2416', x: 1882, y: 1540, vx: 0, vy: 1, baseSpeed: 124 },
  { riderName: 'Yeferson (Moto Contravía)', bikeColor: '#f97316', shirtColor: '#1e3a8a', hairColor: '#141414', x: 1248, y: 2050, vx: 0, vy: -1, baseSpeed: 120 },
  { riderName: 'Stiven (Moto Canguro)', bikeColor: '#a855f7', shirtColor: '#0f172a', hairColor: '#451a03', x: 1620, y: 906, vx: -1, vy: 0, baseSpeed: 122 },
  { riderName: 'Deiby (Moto Piques)', bikeColor: '#06b6d4', shirtColor: '#374151', hairColor: '#1f2937', x: 1520, y: 1704, vx: 1, vy: 0, baseSpeed: 121 },
  { riderName: 'Maicol (Moto Contravía)', bikeColor: '#eab308', shirtColor: '#7f1d1d', hairColor: '#291204', x: 1850, y: 2380, vx: 0, vy: -1, baseSpeed: 123 },
  { riderName: 'Cristian (Moto Stunt)', bikeColor: '#ef4444', shirtColor: '#111827', hairColor: '#141414', x: 980, y: 2145, vx: 1, vy: 0, baseSpeed: 119 },
  { riderName: 'Jhonatan (Moto Canguro)', bikeColor: '#ec4899', shirtColor: '#1e293b', hairColor: '#3b2416', x: 1282, y: 1020, vx: 0, vy: 1, baseSpeed: 124 }
];

export function createInfractorMoto(seqIndex = 1, overrides = null) {
  const idx = Math.max(0, (seqIndex - 1) % INFRACTOR_POOL.length);
  const base = INFRACTOR_POOL[idx];
  const moto = {
    id: `moto_infractor_${seqIndex}`,
    type: 'moto_infractor',
    behavior: 'infractor',
    isInfractor: true,
    reformed: false,
    contravia: true,
    riderName: base.riderName,
    bikeColor: base.bikeColor,
    shirtColor: base.shirtColor,
    hairColor: base.hairColor,
    x: base.x,
    y: base.y,
    w: 44,
    h: 30,
    vx: base.vx,
    vy: base.vy,
    baseSpeed: base.baseSpeed,
    wheelieActive: false,
    wheelieTimer: 1.0 + (seqIndex % 3) * 0.45,
    swervePhase: seqIndex * 1.3,
    stoppedForPlayer: false,
    stuckTimer: 0,
    turnCooldown: 0,
    pauseTimer: 0
  };
  if (overrides && typeof overrides === 'object') {
    Object.assign(moto, overrides);
    moto.type = 'moto_infractor';
    moto.behavior = 'infractor';
    moto.isInfractor = true;
    moto.w = 44;
    moto.h = 30;
  }
  return moto;
}

export function createInitialVehicles() {
  const list = [
    // --- TOYOTA FJ40 ROJO DE DON ÁLVARO (Vuelta al Parque Central -> Vuelta al Obelisco -> Voladero Aguapanela) ---
    {
      id: 'fj40_alvaro',
      type: 'fj40',
      behavior: 'route_voladero_poetas',
      x: 1246,
      y: 1326,
      w: 78,
      h: 48,
      vx: 0,
      vy: 1,
      baseSpeed: 72,
      wpIndex: 0,
      stopTimer: 0
    },

    // --- NUEVO: HONDA CIVIC 1992-1996 ROJO (Cruza toda la ciudad a buen ritmo) ---
    {
      id: 'honda_civic_rojo',
      type: 'honda_civic',
      behavior: 'random',
      x: 1450,
      y: 870,
      w: 66,
      h: 36,
      vx: 1,
      vy: 0,
      baseSpeed: 82
    },

    // --- NUEVO: SUZUKI DZIRE / SWIFT 2015 (Sedán compacto plata) ---
    {
      id: 'suzuki_dzire',
      type: 'suzuki_dzire',
      behavior: 'random',
      x: 880,
      y: 1290,
      w: 64,
      h: 36,
      vx: 1,
      vy: 0,
      baseSpeed: 62
    },

    // --- CAMIONES DE FRUTAS (Cultivos <-> Supermercados) ---
    {
      id: 'frutas_1',
      type: 'camion_frutas',
      behavior: 'route_cultivos_mercado',
      routePhase: 'to_market_up',
      x: 1282,
      y: 2950,
      w: 84,
      h: 44,
      vx: 0,
      vy: -1,
      baseSpeed: 54
    },
    {
      id: 'frutas_2',
      type: 'camion_frutas',
      behavior: 'route_cultivos_mercado',
      routePhase: 'to_crops_down',
      x: 1248,
      y: 1520,
      w: 84,
      h: 44,
      vx: 0,
      vy: 1,
      baseSpeed: 54
    },

    // --- AMBULANCIAS (1 patrullando en calma, 2 en base esperando sismo) ---
    { id: 'amb_1', type: 'ambulancia', behavior: 'emergency', x: 1282, y: 1020, w: 72, h: 42, vx: 0, vy: 1, baseSpeed: 78, activeInCalm: true },
    { id: 'amb_2', type: 'ambulancia', behavior: 'emergency', x: 1960, y: 1050, w: 72, h: 42, vx: -1, vy: 0, baseSpeed: 84, activeInCalm: false, parked: true },
    { id: 'amb_3', type: 'ambulancia', behavior: 'emergency', x: 1960, y: 1100, w: 72, h: 42, vx: -1, vy: 0, baseSpeed: 84, activeInCalm: false, parked: true },

    // --- CAMIÓN DE BOMBEROS (Estacionado en bahía de bomberos en calma, activo en emergencia) ---
    { id: 'bomberos_camion', type: 'bomberos_camion', behavior: 'emergency', x: 1960, y: 1380, w: 90, h: 46, vx: -1, vy: 0, baseSpeed: 75, activeInCalm: false, parked: true },

    // --- CAMIONETA DE LUJO DEL ALCALDE ---
    { id: 'alcalde_suv', type: 'camioneta_lujo', behavior: 'slow', x: 1650, y: 1320, w: 76, h: 42, vx: -1, vy: 0, baseSpeed: 52 },

    // --- AUTOMÓVILES FAMILIARES ---
    { id: 'gris_1', type: 'auto_gris', behavior: 'random', x: 620, y: 870, w: 60, h: 35, vx: 1, vy: 0, baseSpeed: 54 },
    { id: 'gris_2', type: 'auto_gris', behavior: 'slow', x: 1020, y: 1320, w: 60, h: 35, vx: -1, vy: 0, baseSpeed: 40 },
    { id: 'gris_3', type: 'auto_gris', behavior: 'random', x: 765, y: 1500, w: 60, h: 35, vx: 0, vy: 1, baseSpeed: 54 },
    { id: 'gris_4', type: 'auto_gris', behavior: 'slow', x: 2100, y: 1710, w: 60, h: 35, vx: 1, vy: 0, baseSpeed: 38 },
    { id: 'gris_5', type: 'auto_gris', behavior: 'random', x: 1500, y: 2145, w: 60, h: 35, vx: -1, vy: 0, baseSpeed: 52 },

    { id: 'blanco_1', type: 'auto_blanco', behavior: 'random', x: 1450, y: 1740, w: 68, h: 36, vx: -1, vy: 0, baseSpeed: 55 },
    { id: 'blanco_2', type: 'auto_blanco', behavior: 'slow', x: 1850, y: 720, w: 68, h: 36, vx: 0, vy: 1, baseSpeed: 38 },
    { id: 'blanco_3', type: 'auto_blanco', behavior: 'random', x: 2550, y: 900, w: 68, h: 36, vx: -1, vy: 0, baseSpeed: 55 },
    { id: 'blanco_4', type: 'auto_blanco', behavior: 'slow', x: 1620, y: 2610, w: 68, h: 36, vx: 1, vy: 0, baseSpeed: 36 },

    // --- CAMIÓN DE GANADO ---
    { id: 'ganado_1', type: 'camion_ganado', behavior: 'random', x: 1880, y: 1980, w: 86, h: 46, vx: 0, vy: -1, baseSpeed: 44 },
    { id: 'ganado_2', type: 'camion_ganado', behavior: 'slow', x: 1850, y: 3150, w: 86, h: 46, vx: 0, vy: -1, baseSpeed: 35 },

    // --- MOTOS ---
    { id: 'moto_d1', type: 'moto_deportiva', behavior: 'random', x: 880, y: 870, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 74 },
    { id: 'moto_d2', type: 'moto_deportiva', behavior: 'random', x: 1480, y: 1290, w: 40, h: 28, vx: -1, vy: 0, baseSpeed: 74 },
    { id: 'moto_d3', type: 'moto_deportiva', behavior: 'random', x: 1850, y: 2240, w: 40, h: 28, vx: 0, vy: 1, baseSpeed: 74 },
    { id: 'moto_d4', type: 'moto_deportiva', behavior: 'random', x: 1120, y: 2150, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 72 },

    { id: 'moto_s1', type: 'moto_scooter', behavior: 'random', x: 680, y: 1320, w: 38, h: 28, vx: 1, vy: 0, baseSpeed: 64 },
    { id: 'moto_s2', type: 'moto_scooter', behavior: 'random', x: 1950, y: 1740, w: 38, h: 28, vx: -1, vy: 0, baseSpeed: 64 },
    { id: 'moto_s3', type: 'moto_scooter', behavior: 'slow', x: 1880, y: 1120, w: 38, h: 28, vx: 0, vy: 1, baseSpeed: 42 },

    { id: 'moto_t1', type: 'moto_trabajo', behavior: 'random', x: 920, y: 1680, w: 42, h: 28, vx: 1, vy: 0, baseSpeed: 62 },
    { id: 'moto_t2', type: 'moto_trabajo', behavior: 'random', x: 1282, y: 2600, w: 42, h: 28, vx: 0, vy: 1, baseSpeed: 62 },

    // --- CUATRO MOTOCICLISTAS INFRACTORES INICIALES (SIN CASCO, EN CONTRAVÍA, RÁPIDOS Y HACEN "CANGURO" / WHEELIE) ---
    createInfractorMoto(1),
    createInfractorMoto(2),
    createInfractorMoto(3),
    createInfractorMoto(4),

    // --- BICICLETAS Y PATINES ---
    { id: 'bici_1', type: 'bicicleta', behavior: 'random', x: 1420, y: 1480, w: 32, h: 22, vx: 1, vy: 0, baseSpeed: 48 },
    { id: 'bici_2', type: 'bicicleta', behavior: 'random', x: 1390, y: 2750, w: 32, h: 22, vx: -1, vy: 0, baseSpeed: 48 },
    { id: 'bici_3', type: 'bicicleta', behavior: 'random', x: 1400, y: 680, w: 32, h: 22, vx: 0, vy: 1, baseSpeed: 48 },
    { id: 'patin_1', type: 'patines', behavior: 'random', x: 1450, y: 1510, w: 26, h: 20, vx: -1, vy: 0, baseSpeed: 46 },
    { id: 'patin_2', type: 'patines', behavior: 'random', x: 1460, y: 2780, w: 26, h: 20, vx: 1, vy: 0, baseSpeed: 46 }
  ];

  for (const v of list) {
    v.stuckTimer = 0;
    v.turnCooldown = 0;
    v.pauseTimer = 0;
  }
  return list;
}

function rectsOverlap(r1, r2) {
  return (
    r1.x < r2.x + r2.w &&
    r1.x + r1.w > r2.x &&
    r1.y < r2.y + r2.h &&
    r1.y + r1.h > r2.y
  );
}

function hitsObstacle(x, y, w, h, selfId, buildings, npcs, player, vType = null, debrisList = []) {
  const box = { x, y, w, h };

  // Límites del mundo
  if (x < 40 || y < 40 || x + w > WORLD_WIDTH - 40 || y + h > WORLD_HEIGHT - 40) return true;

  // Restricción vial de superficie
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (vType && !isAllowedSurface(vType, cx, cy)) return true;

  // Edificios
  for (const b of buildings) {
    if (rectsOverlap(box, { x: b.x - 8, y: b.y - 8, w: b.w + 16, h: b.h + 16 })) return true;
  }

  // Escombros activos en la calle
  if (debrisList && debrisList.length > 0) {
    for (const d of debrisList) {
      if (!d.cleared && (d.worldId || 'rolda_centro') === 'rolda_centro') {
        if (rectsOverlap(box, { x: d.x - 4, y: d.y - 4, w: d.w + 8, h: d.h + 8 })) return true;
      }
    }
  }

  // Jugador (Luci)
  if (player && rectsOverlap(box, { x: player.x - 16, y: player.y - 20, w: 32, h: 40 })) return true;

  return false;
}

const CARDINALS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1]
];

function getActiveRoadLists(state) {
  const customRoads = (state.roads || []).filter((r) => (r.worldId || 'rolda_centro') === (state.currentWorld || 'rolda_centro'));
  const all = customRoads.length > 0 ? customRoads : [...MAIN_ROADS, ...SECONDARY_ROADS];
  const hRoads = all.filter((r) => r.type === 'road_h' || r.w > r.h);
  const vRoads = all.filter((r) => r.type === 'road_v' || r.h >= r.w);
  return { hRoads, vRoads };
}

function findNearestRoad(val, roads, isHoriz) {
  let best = null;
  let bestDist = Infinity;
  for (const r of roads) {
    const center = isHoriz ? r.y + r.h / 2 : r.x + r.w / 2;
    const d = Math.abs(val - center);
    if (d < bestDist) {
      bestDist = d;
      best = r;
    }
  }
  return { road: best, dist: bestDist };
}

function findSurroundingRoads(building, hRoads, vRoads) {
  const bx1 = building.x;
  const bx2 = building.x + building.w;
  const by1 = building.y;
  const by2 = building.y + building.h;

  // Vías horizontales inmediatamente al norte y al sur del bloque
  const north = hRoads
    .filter((r) => r.y + r.h <= by1 + 12)
    .sort((a, b) => (by1 - (a.y + a.h)) - (by1 - (b.y + b.h)))[0];
  const south = hRoads
    .filter((r) => r.y >= by2 - 12)
    .sort((a, b) => (a.y - by2) - (b.y - by2))[0];

  // Vías verticales inmediatamente al oeste y al este del bloque
  const west = vRoads
    .filter((r) => r.x + r.w <= bx1 + 12)
    .sort((a, b) => (bx1 - (a.x + a.w)) - (bx1 - (b.x + b.w)))[0];
  const east = vRoads
    .filter((r) => r.x >= bx2 - 12)
    .sort((a, b) => (a.x - bx2) - (b.x - bx2))[0];

  return { north, south, west, east };
}

function buildFj40Circuit(worldBuildings, hRoads, vRoads) {
  const plaza = worldBuildings.find((b) => b.id === 'plaza') || { x: 1355, y: 1405, w: 220, h: 175 };
  const poetas = worldBuildings.find((b) => b.id === 'poetas' || b.kind === 'obelisk') || { x: 1340, y: 3090, w: 215, h: 185 };
  const voladero = worldBuildings.find((b) => b.id === 'voladero' || b.kind === 'paragliding');

  const pRoads = findSurroundingRoads(plaza, hRoads, vRoads);
  const oRoads = findSurroundingRoads(poetas, hRoads, vRoads);

  const vWest = pRoads.west || { x: 1220, w: 92 };
  const vEast = pRoads.east || { x: 1820, w: 92 };
  const hPlazaN = pRoads.north || { y: 1260, h: 92 };
  const hPlazaS = pRoads.south || { y: 1680, h: 92 };
  const hObelN = oRoads.north || { y: 2980, h: 78 };
  const hObelS = oRoads.south || { y: 3300, h: 78 };

  const xWestS = Math.round(vWest.x + vWest.w * 0.28); // Carril sur en Carrera Oeste
  const xWestN = Math.round(vWest.x + vWest.w * 0.72); // Carril norte en Carrera Oeste
  const xEastN = Math.round(vEast.x + vEast.w * 0.72); // Carril norte en Carrera Este

  const yPlazaN_W = Math.round(hPlazaN.y + hPlazaN.h * 0.28); // Oeste
  const yPlazaS_E = Math.round(hPlazaS.y + hPlazaS.h * 0.72); // Este

  const yObelN_W = Math.round(hObelN.y + hObelN.h * 0.28); // Oeste
  const yObelS_E = Math.round(hObelS.y + hObelS.h * 0.72); // Este

  const voladeroY = voladero ? Math.max(185, Math.round(voladero.y + 45)) : 235;

  return [
    // --- VUELTA COMPLETA AL PARQUE CENTRAL DEL SAMÁN ---
    { x: xWestS, y: yPlazaS_E },          // 0: Baja por el costado oeste del Parque Central
    { x: xEastN, y: yPlazaS_E },          // 1: Gira al este por el costado sur del Parque Central
    { x: xEastN, y: yPlazaN_W },          // 2: Sube por el costado este (frente a San Sebastián)
    { x: xWestS, y: yPlazaN_W },          // 3: Gira al oeste por el costado norte (completa vuelta al Parque)
    // --- BAJADA Y VUELTA COMPLETA AL PARQUE DE LOS POETAS / OBELISCO ---
    { x: xWestS, y: yObelS_E },           // 4: Baja por Carrera 2 hasta el costado sur del Obelisco
    { x: xEastN, y: yObelS_E },           // 5: Gira al este rodeando el Obelisco por el sur
    { x: xEastN, y: yObelN_W },           // 6: Sube por el costado este (Hostal Blanco)
    { x: xWestN, y: yObelN_W },           // 7: Gira al oeste por el costado norte (completa vuelta al Obelisco)
    // --- SUBIDA DIRECTA AL VOLADERO AGUAPANELA Y RETORNO ---
    { x: xWestN, y: voladeroY, pause: 1.2 }, // 8: Sube al Voladero Aguapanela y deja parapentistas
    { x: xWestS, y: voladeroY },          // 9: Cambia limpiamente al carril de bajada
    { x: xWestS, y: yPlazaN_W }           // 10: Regresa al Parque Central para reiniciar el circuito
  ];
}

let _cachedFj40Key = null;
let _cachedFj40Circuit = null;

function getCachedFj40Circuit(worldBuildings, hRoads, vRoads) {
  const key = `${worldBuildings.length}:${hRoads.length}:${vRoads.length}`;
  if (_cachedFj40Key === key && _cachedFj40Circuit) {
    return _cachedFj40Circuit;
  }
  _cachedFj40Key = key;
  _cachedFj40Circuit = buildFj40Circuit(worldBuildings, hRoads, vRoads);
  return _cachedFj40Circuit;
}

export function updateTrafficAndNpcs(state, dt, crisisRecovered) {
  const currentWorld = state.currentWorld || 'rolda_centro';
  if (currentWorld !== 'rolda_centro') return;

  const { quakeOccurred, buildings, vehicles, npcs, player, debrisList } = state;
  const worldBuildings = buildings.filter((b) => (b.worldId || 'rolda_centro') === currentWorld);
  const worldNpcs = npcs.filter((n) => (n.worldId || 'rolda_centro') === currentWorld);
  const activeDebris = (debrisList || []).filter((d) => !d.cleared && (d.worldId || 'rolda_centro') === currentWorld);
  const erratic = quakeOccurred && !crisisRecovered;
  const { hRoads, vRoads } = getActiveRoadLists(state);

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];

    // Flota de emergencia en reserva: descansan en bahía hasta el sismo
    if (!erratic && (v.id === 'amb_2' || v.id === 'amb_3' || v.id === 'bomberos_camion')) {
      continue;
    }

    // Incorporación suave a la carrera V3 cuando ocurre el sismo
    if (erratic && v.parked) {
      if (v.x > 1850) {
        v.x -= 48 * dt;
        v.vx = -1;
        v.vy = 0;
        continue;
      } else {
        v.parked = false;
        v.vx = 0;
        v.vy = v.id === 'amb_3' ? -1 : 1;
      }
    }

    v.turnCooldown = Math.max(0, (v.turnCooldown || 0) - dt);

    // --- 1. TOYOTA FJ40 ROJO: Vuelta al Parque Central -> Vuelta al Obelisco -> Voladero Aguapanela ---
    if (v.behavior === 'route_voladero_poetas') {
      const circuit = getCachedFj40Circuit(worldBuildings, hRoads, vRoads);
      if (typeof v.wpIndex !== 'number' || v.wpIndex >= circuit.length) v.wpIndex = 0;

      if ((v.stopTimer || 0) > 0) {
        v.stopTimer = Math.max(0, v.stopTimer - dt);
        continue;
      }

      const target = circuit[v.wpIndex];
      const dx = target.x - v.x;
      const dy = target.y - v.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 10) {
        v.x = target.x;
        v.y = target.y;
        if (target.pause) v.stopTimer = target.pause;
        v.wpIndex = (v.wpIndex + 1) % circuit.length;
        continue;
      }

      // Movimiento estrictamente cardinal por las vías (sin cortar manzanas)
      if (Math.abs(dx) >= Math.abs(dy)) {
        v.vx = dx > 0 ? 1 : -1;
        v.vy = 0;
        v.y += (target.y - v.y) * Math.min(1, 8 * dt);
      } else {
        v.vx = 0;
        v.vy = dy > 0 ? 1 : -1;
        v.x += (target.x - v.x) * Math.min(1, 8 * dt);
      }

      // Ceder el paso cortésmente a Luci si está justo adelante
      const dxP = player.x - v.x;
      const dyP = player.y - v.y;
      const fwdP = dxP * v.vx + dyP * v.vy;
      const latP = Math.abs(dxP * -v.vy + dyP * v.vx);
      const luciAhead = fwdP > 0 && fwdP < 68 && latP < 28;
      if (!luciAhead) {
        const spd = v.baseSpeed * (erratic ? 0.9 : 1.08);
        const step = Math.min(dist, spd * dt);
        v.x += v.vx * step;
        v.y += v.vy * step;
      }
      continue;
    }

    // --- 2. CAMIÓN DE FRUTAS: Cultivos (Sur) <-> Supermercados (Norte) ---
    if (v.behavior === 'route_cultivos_mercado') {
      const spd = v.baseSpeed;
      if (v.routePhase === 'to_market_up') {
        v.x += (1284 - v.x) * Math.min(1, 8 * dt);
        v.vx = 0;
        v.vy = -1;
        if (v.y <= 1286) {
          v.y = 1286;
          v.routePhase = 'to_market_west';
        }
      } else if (v.routePhase === 'to_market_west') {
        v.y += (1286 - v.y) * Math.min(1, 8 * dt);
        v.vx = -1;
        v.vy = 0;
        if (v.x <= 940) {
          v.x = 940;
          v.routePhase = 'to_crops_east';
        }
      } else if (v.routePhase === 'to_crops_east') {
        v.y += (1326 - v.y) * Math.min(1, 8 * dt);
        v.vx = 1;
        v.vy = 0;
        if (v.x >= 1248) {
          v.x = 1248;
          v.routePhase = 'to_crops_down';
        }
      } else {
        v.x += (1248 - v.x) * Math.min(1, 8 * dt);
        v.vx = 0;
        v.vy = 1;
        if (v.y >= 3020) {
          v.y = 3020;
          v.routePhase = 'to_market_up';
        }
      }

      const fDotP = (player.x - v.x) * v.vx + (player.y - v.y) * v.vy;
      const latP = Math.abs((player.x - v.x) * -v.vy + (player.y - v.y) * v.vx);
      if (!(fDotP > 0 && fDotP < 68 && latP < 28)) {
        v.x += v.vx * spd * dt;
        v.y += v.vy * spd * dt;
      }
      continue;
    }

    // --- 3. BICICLETAS Y PATINES (Parques y bordes tranquilos) ---
    if (v.type === 'bicicleta' || v.type === 'patines' || v.type === 'skate') {
      if (v.turnCooldown <= 0 && Math.random() < 0.015) {
        const [dx, dy] = CARDINALS[Math.floor(Math.random() * 4)];
        v.vx = dx;
        v.vy = dy;
        v.turnCooldown = 1.6;
      }
      const nx = v.x + v.vx * v.baseSpeed * dt;
      const ny = v.y + v.vy * v.baseSpeed * dt;
      if (!hitsObstacle(nx - 14, ny - 12, 28, 24, v.id, worldBuildings, worldNpcs, player, v.type, activeDebris)) {
        v.x = nx;
        v.y = ny;
      } else {
        const tmp = v.vx;
        v.vx = -v.vy;
        v.vy = tmp || 1;
        v.turnCooldown = 0.6;
      }
      continue;
    }

    // --- 4. NAVEGACIÓN VIAL POR CARRILES DERECHOS (CERO BLOQUEOS, CERO CHOQUES FRONTALES) ---
    let speedMult = 0.88;
    const isCar = v.type === 'auto_gris' || v.type === 'auto_blanco' || v.type === 'camioneta_lujo' || v.type === 'suzuki_dzire';
    const isFastSport = v.type === 'honda_civic';
    const isEmergency = v.type === 'ambulancia' || v.type === 'bomberos_camion';
    const isRecklessMoto = v.type === 'moto_infractor' && !v.reformed;

    // Si es motociclista infractor, gestionar ciclos de "canguro" (wheelie), manejo errático y detención para diálogo
    if (v.type === 'moto_infractor') {
      const distToPlayer = Math.hypot(player.x - v.x, player.y - v.y);
      const talkingNow = state.activeDialogueNpc && state.activeDialogueNpc.vehicleId === v.id;
      if (talkingNow || (!v.reformed && distToPlayer < 74) || (v.reformed && distToPlayer < 56)) {
        v.stoppedForPlayer = true;
        v.wheelieActive = false;
        continue;
      }
      v.stoppedForPlayer = false;

      if (isRecklessMoto) {
        v.swervePhase = (v.swervePhase || 0) + dt * 6.5;
        v.wheelieTimer = (v.wheelieTimer ?? 1.5) - dt;
        if (v.wheelieTimer <= 0) {
          v.wheelieActive = !v.wheelieActive;
          v.wheelieTimer = v.wheelieActive ? (1.35 + Math.random() * 0.9) : (1.6 + Math.random() * 1.4);
        }
      } else {
        v.wheelieActive = false;
      }
    }

    if (isRecklessMoto) {
      // Mucho más rápidos que el resto; desaceleran un poco si el jugador está cerca para permitir interceptarlos
      const distP = Math.hypot(player.x - v.x, player.y - v.y);
      speedMult = distP < 145 ? 0.62 : v.wheelieActive ? 1.28 : 1.12;
    } else if (v.type === 'moto_infractor' && v.reformed) {
      speedMult = 0.56; // Velocidad prudente tras aceptar el consejo
    } else if (erratic) {
      if (isEmergency) speedMult = 1.65;
      else if (isCar) speedMult = 0.48;
      else if (isFastSport) speedMult = 0.92;
      else speedMult = 1.05;
    } else {
      if (v.behavior === 'slow') speedMult = 0.52;
      else if (isFastSport) speedMult = 1.22;
      else if (isEmergency) speedMult = 0.95;
      else speedMult = 0.88;
    }

    // Normalizar dirección estrictamente cardinal
    if (Math.abs(v.vx) >= Math.abs(v.vy)) {
      v.vx = v.vx >= 0 ? 1 : -1;
      v.vy = 0;
    } else {
      v.vx = 0;
      v.vy = v.vy >= 0 ? 1 : -1;
    }

    const movingHoriz = v.vx !== 0;

    // Alinear suavemente al carril derecho (o EN CONTRAVÍA + zigzagueo errático para infractores sin casco)
    if (movingHoriz && hRoads.length > 0) {
      const { road } = findNearestRoad(v.y, hRoads, true);
      if (road) {
        const swerveOffset = isRecklessMoto ? Math.sin(v.swervePhase || 0) * (road.h * 0.2) : 0;
        const laneFrac = isRecklessMoto
          ? v.vx > 0
            ? 0.28 // En contravía
            : 0.72 // En contravía
          : v.vx > 0
          ? 0.72
          : 0.28;
        const targetY = road.y + road.h * laneFrac + swerveOffset;
        const clampedY = Math.max(road.y + 14, Math.min(road.y + road.h - 14, targetY));
        v.y += (clampedY - v.y) * Math.min(1, (isRecklessMoto ? 9.5 : 7.5) * dt);
      }
      // Giro en intersección con una vía vertical
      if (v.turnCooldown <= 0 && vRoads.length > 0) {
        const { road: vRoad, dist } = findNearestRoad(v.x, vRoads, false);
        const turnChance = isRecklessMoto ? 0.52 : erratic ? 0.32 : 0.22;
        if (vRoad && dist < 16 && Math.random() < turnChance) {
          v.vx = 0;
          v.vy = Math.random() < 0.5 ? 1 : -1;
          v.turnCooldown = isRecklessMoto ? 1.1 : 2.2;
        }
      }
      // Retorno limpio en bordes del mapa
      if (v.x < 120 && v.vx < 0) { v.vx = 1; v.turnCooldown = 1.2; }
      if (v.x > WORLD_WIDTH - 120 && v.vx > 0) { v.vx = -1; v.turnCooldown = 1.2; }
    } else if (!movingHoriz && vRoads.length > 0) {
      const { road } = findNearestRoad(v.x, vRoads, false);
      if (road) {
        const swerveOffset = isRecklessMoto ? Math.sin(v.swervePhase || 0) * (road.w * 0.2) : 0;
        const laneFrac = isRecklessMoto
          ? v.vy > 0
            ? 0.72 // En contravía
            : 0.28 // En contravía
          : v.vy > 0
          ? 0.28
          : 0.72;
        const targetX = road.x + road.w * laneFrac + swerveOffset;
        const clampedX = Math.max(road.x + 14, Math.min(road.x + road.w - 14, targetX));
        v.x += (clampedX - v.x) * Math.min(1, (isRecklessMoto ? 9.5 : 7.5) * dt);
      }
      // Giro en intersección con una vía horizontal
      if (v.turnCooldown <= 0 && hRoads.length > 0) {
        const { road: hRoad, dist } = findNearestRoad(v.y, hRoads, true);
        const turnChance = isRecklessMoto ? 0.52 : erratic ? 0.32 : 0.22;
        if (hRoad && dist < 16 && Math.random() < turnChance) {
          v.vy = 0;
          v.vx = Math.random() < 0.5 ? 1 : -1;
          v.turnCooldown = isRecklessMoto ? 1.1 : 2.2;
        }
      }
      if (v.y < 140 && v.vy < 0) { v.vy = 1; v.turnCooldown = 1.2; }
      if (v.y > WORLD_HEIGHT - 140 && v.vy > 0) { v.vy = -1; v.turnCooldown = 1.2; }
    }

    // Sensor de distancia segura (solo vehículos en el MISMO carril y MISMA dirección)
    let blockedByCar = false;
    for (let j = 0; j < vehicles.length; j++) {
      if (i === j) continue;
      const other = vehicles[j];
      if (!erratic && other.parked) continue;
      const sameDir = v.vx * other.vx + v.vy * other.vy > 0.5;
      if (!sameDir) continue;
      const dx = other.x - v.x;
      const dy = other.y - v.y;
      const fwd = dx * v.vx + dy * v.vy;
      const lat = Math.abs(dx * -v.vy + dy * v.vx);
      const safeDist = (v.w + other.w) * 0.55 + 14;
      if (fwd > 0 && fwd < safeDist && lat < 24) {
        blockedByCar = true;
        break;
      }
    }

    // Sensor cortés para Luci (frena suavemente si está enfrente en su carril)
    const dxP = player.x - v.x;
    const dyP = player.y - v.y;
    const fwdP = dxP * v.vx + dyP * v.vy;
    const latP = Math.abs(dxP * -v.vy + dyP * v.vx);
    const blockedByLuci = fwdP > 0 && fwdP < 64 && latP < 26;

    // Sensor de escombros en su carril (si hay escombro adelante, gira en U al carril libre)
    let blockedByDebris = false;
    for (const d of activeDebris) {
      const dxD = d.x + d.w / 2 - v.x;
      const dyD = d.y + d.h / 2 - v.y;
      const fwdD = dxD * v.vx + dyD * v.vy;
      const latD = Math.abs(dxD * -v.vy + dyD * v.vx);
      if (fwdD > 0 && fwdD < 58 && latD < 24) {
        blockedByDebris = true;
        break;
      }
    }

    if (blockedByDebris) {
      // Cambio limpio de sentido al carril opuesto (evita quedar congelado frente a un escombro)
      v.vx = -v.vx;
      v.vy = -v.vy;
      v.turnCooldown = 1.5;
      continue;
    }

    if (blockedByLuci) {
      continue;
    }

    if (blockedByCar) {
      v.stuckTimer = (v.stuckTimer || 0) + dt;
      if (v.stuckTimer > 2.2) {
        // Si lleva esperando demasiado, cambia de sentido limpiamente
        v.vx = -v.vx;
        v.vy = -v.vy;
        v.stuckTimer = 0;
        v.turnCooldown = 1.4;
      }
      continue;
    }

    v.stuckTimer = 0;
    const spd = v.baseSpeed * speedMult;
    v.x += v.vx * spd * dt;
    v.y += v.vy * spd * dt;
  }

  // --- 5. MOVIMIENTO DE NPCs, ANIMALES Y BRIGADA JUVENIL COLECTIVA ---
  // Los parques abiertos y el Obelisco NO son muros sólidos para peatones ni animales (evita parpadeo/enredo)
  const solidBuildings = worldBuildings.filter((b) => b.kind !== 'park' && b.kind !== 'obelisk');
  const roamingAnimals = worldNpcs.filter((n) => n.isAnimal);

  for (const npc of worldNpcs) {
    if (!npc.roaming && !npc.isBrigade) continue;

    // Brigada Juvenil Colectiva: camina junta hacia el escombro más cercano si hay emergencia
    if (npc.isBrigade) {
      const targetDeb = activeDebris.length > 0
        ? activeDebris.reduce((best, cur) => {
            const db = Math.hypot(best.x - npc.x, best.y - npc.y);
            const dc = Math.hypot(cur.x - npc.x, cur.y - npc.y);
            return dc < db ? cur : best;
          })
        : null;

      if (targetDeb) {
        const dx = targetDeb.x + targetDeb.w / 2 - npc.x;
        const dy = targetDeb.y + targetDeb.h / 2 - npc.y;
        const dist = Math.hypot(dx, dy);
        const bSpd = state.cuadrillaActive ? 78 : 28;
        if (dist > 28) {
          const stepX = (dx / dist) * bSpd * dt;
          const stepY = (dy / dist) * bSpd * dt;
          npc.vx = dx / dist;
          npc.vy = dy / dist;
          if (!hitsObstacle(npc.x + stepX - 22, npc.y + stepY - 18, 44, 36, npc.id, solidBuildings, [], null, null, [])) {
            npc.x += stepX;
            npc.y += stepY;
          } else {
            // Deslizamiento lateral simple alrededor de edificios
            if (!hitsObstacle(npc.x + stepX - 22, npc.y - 18, 44, 36, npc.id, solidBuildings, [], null, null, [])) {
              npc.x += stepX;
            } else if (!hitsObstacle(npc.x - 22, npc.y + stepY - 18, 44, 36, npc.id, solidBuildings, [], null, null, [])) {
              npc.y += stepY;
            }
          }
        }
        continue;
      }
    }

    npc.flipCooldown = Math.max(0, (npc.flipCooldown || 0) - dt);
    npc.turnTimer = (npc.turnTimer ?? 0) - dt;
    if (npc.turnTimer <= 0 || (npc.vx === undefined && npc.vy === undefined)) {
      const [dx, dy] = CARDINALS[Math.floor(Math.random() * 4)];
      npc.vx = dx;
      npc.vy = dy;
      npc.turnTimer = erratic ? 1.8 + Math.random() * 1.6 : 3.2 + Math.random() * 2.8;
    }

    // Separación suave entre animales para que jamás se encimen, emparejen ni enreden
    if (npc.isAnimal) {
      let sepX = 0;
      let sepY = 0;
      for (const other of roamingAnimals) {
        if (other === npc) continue;
        const dx = npc.x - other.x;
        const dy = npc.y - other.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.01 && d < 58) {
          sepX += (dx / d) * (58 - d) * 0.9;
          sepY += (dy / d) * (58 - d) * 0.9;
        }
      }
      if (Math.abs(sepX) > 0.5 || Math.abs(sepY) > 0.5) {
        const sx = npc.x + sepX * dt * 1.4;
        const sy = npc.y + sepY * dt * 1.4;
        if (!hitsObstacle(sx - 16, sy - 16, 32, 32, npc.id, solidBuildings, [], null, null, activeDebris)) {
          npc.x = sx;
          npc.y = sy;
        }
      }
    }

    const nSpd = npc.speed || (erratic ? 42 : 24);
    const nx = npc.x + (npc.vx || 0) * nSpd * dt;
    const ny = npc.y + (npc.vy || 0) * nSpd * dt;
    if (!hitsObstacle(nx - 16, ny - 16, 32, 32, npc.id, solidBuildings, [], null, null, activeDebris)) {
      npc.x = nx;
      npc.y = ny;
    } else {
      // Si quedó tocando un edificio sólido, elegir una dirección cardinal libre sin oscilar cada frame
      let escaped = false;
      for (const [cdx, cdy] of CARDINALS) {
        const tx = npc.x + cdx * 20;
        const ty = npc.y + cdy * 20;
        if (!hitsObstacle(tx - 16, ty - 16, 32, 32, npc.id, solidBuildings, [], null, null, activeDebris)) {
          npc.vx = cdx;
          npc.vy = cdy;
          npc.x += cdx * nSpd * dt;
          npc.y += cdy * nSpd * dt;
          npc.turnTimer = 2.0;
          escaped = true;
          break;
        }
      }
      if (!escaped) {
        npc.vx = -(npc.vx || 1);
        npc.vy = -(npc.vy || 0);
        npc.turnTimer = 1.6;
      }
    }

    // Dirección visual estable con anti-rebote (jamás parpadea izquierda/derecha a 60 FPS)
    if (!npc.facingDir) npc.facingDir = 'right';
    if (Math.abs(npc.vx || 0) > 0.25 && npc.flipCooldown <= 0) {
      const wantDir = npc.vx < 0 ? 'left' : 'right';
      if (wantDir !== npc.facingDir) {
        npc.facingDir = wantDir;
        npc.flipCooldown = 0.55;
      }
    }
  }
}

function drawWheel3D(ctx, cx, cy, r = 5.5) {
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ced4da';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawVehicleVertical25D(ctx, v, isDown, time) {
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 16, 23, 0, 0, Math.PI * 2);
  ctx.fill();

  if (
    v.type === 'moto_deportiva' ||
    v.type === 'moto_scooter' ||
    v.type === 'moto_trabajo' ||
    v.type === 'moto_infractor'
  ) {
    const isInfractor = v.type === 'moto_infractor';
    const doingWheelie = isInfractor && v.wheelieActive && !v.reformed && !v.stoppedForPlayer;
    const bodyColor = isInfractor
      ? (v.bikeColor || '#ff006e')
      : v.type === 'moto_deportiva'
      ? '#e63946'
      : v.type === 'moto_scooter'
      ? '#00b4d8'
      : '#f59e0b';
    const accentColor = isInfractor
      ? '#111827'
      : v.type === 'moto_deportiva'
      ? '#111827'
      : v.type === 'moto_scooter'
      ? '#f8f9fa'
      : '#374151';

    // Sombra estrecha de moto
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 7, 10, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Efecto "canguro" (wheelie) en vista vertical: levanta frente + humo trasero
    ctx.save();
    if (doingWheelie) {
      const hop = Math.sin(time * 0.028) * 2.2;
      ctx.translate(0, -6 + hop);
      ctx.scale(1.06, 0.92);
      // Humo / chispas del escape
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.beginPath();
      ctx.arc(-2, isDown ? -16 : 16, 4.5, 0, Math.PI * 2);
      ctx.arc(3, isDown ? -21 : 21, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Llanta inferior (delantera si baja, trasera si sube)
    ctx.fillStyle = '#141414';
    ctx.fillRect(-2.8, 3, 5.6, 13);
    ctx.fillStyle = '#6c757d';
    ctx.fillRect(-1.2, 6, 2.4, 7);

    // Guardabarros y chasis/carenado
    ctx.fillStyle = bodyColor;
    if (v.type === 'moto_scooter') {
      ctx.beginPath();
      ctx.roundRect(-7, -7, 14, 15, 4);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.fillRect(-4, -4, 8, 9);
    } else {
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(6, -8);
      ctx.lineTo(5, 6);
      ctx.lineTo(-5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.fillRect(-2, -6, 4, 10);
    }

    // Manillar con puños y espejos
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-12, -9, 24, 2.5);
    ctx.fillStyle = '#111';
    ctx.fillRect(-13, -10, 3.5, 4);
    ctx.fillRect(9.5, -10, 3.5, 4);
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(-10, -13, 3.5, 2);
    ctx.fillRect(6.5, -13, 3.5, 2);

    // Chaqueta del motociclista + brazos sujetando el manillar
    ctx.fillStyle = isInfractor
      ? (v.shirtColor || '#111827')
      : v.type === 'moto_deportiva'
      ? '#1d3557'
      : v.type === 'moto_trabajo'
      ? '#334155'
      : '#457b9d';
    ctx.fillRect(-7, -18, 14, 11);
    ctx.fillRect(-10, -14, 3.5, 6);
    ctx.fillRect(6.5, -14, 3.5, 6);

    // Cabeza: SIN CASCO si es infractor no reformado, CON CASCO en los demás
    if (isInfractor && !v.reformed) {
      // Cabeza descubierta sin casco + cabello al viento
      ctx.fillStyle = '#d4955a';
      ctx.beginPath();
      ctx.arc(0, -21, 5.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = v.hairColor || '#1b1b1b';
      ctx.beginPath();
      ctx.arc(0, -22.5, 5.2, Math.PI, 0);
      ctx.fill();
      if (isDown) {
        // Gafas oscuras sin casco
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-3.8, -21.5, 3, 1.8);
        ctx.fillRect(0.8, -21.5, 3, 1.8);
      }
    } else {
      // Casco aerodinámico del piloto
      ctx.fillStyle = isInfractor
        ? '#22c55e'
        : v.type === 'moto_deportiva'
        ? '#f8f9fa'
        : v.type === 'moto_scooter'
        ? '#ffd166'
        : '#1f2937';
      ctx.beginPath();
      ctx.arc(0, -21, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (isDown) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4, -22, 8, 3);
      }
    }

    if (isDown) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.beginPath();
      ctx.moveTo(-3, 1);
      ctx.lineTo(3, 1);
      ctx.lineTo(7, 13);
      ctx.lineTo(-7, 13);
      ctx.closePath();
      ctx.fill();
    } else {
      if (v.type === 'moto_trabajo') {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-7.5, -10, 15, 10);
        ctx.strokeStyle = '#78350f';
        ctx.strokeRect(-7.5, -10, 15, 10);
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-3.5, 2, 7, 3);
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(4.5, 3, 2.5, 7);
    }

    ctx.restore();
    return;
  }

  if (v.type === 'bicicleta' || v.type === 'patines' || v.type === 'skate') {
    const bodyColor = v.type === 'bicicleta' ? '#52b788' : '#9d4edd';
    ctx.fillStyle = '#141414';
    ctx.fillRect(-2, 4, 4, 10);
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-4, -6, 8, 11);
    ctx.fillStyle = '#343a40';
    ctx.fillRect(-9, -7, 18, 2);
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(-5, -15, 10, 10);
    ctx.fillStyle = '#f8f9fa';
    ctx.beginPath();
    ctx.arc(0, -19, 4.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Ruedas laterales
  ctx.fillStyle = '#141414';
  ctx.fillRect(-17, -12, 4, 10);
  ctx.fillRect(13, -12, 4, 10);
  ctx.fillRect(-17, 4, 4, 10);
  ctx.fillRect(13, 4, 4, 10);

  if (v.type === 'fj40') {
    // Techo blanco clásico atrás + carrocería y capó ROJOS adelante
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(-13, -19, 26, 17);
    ctx.strokeStyle = '#adb5bd';
    ctx.lineWidth = 1;
    ctx.strokeRect(-13, -19, 26, 17);
    ctx.fillStyle = '#9b0000';
    ctx.fillRect(-15, -2, 30, 20);
    ctx.fillStyle = '#d62828';
    ctx.fillRect(-14, 0, 28, 18);
    if (isDown) {
      // Frente rojo con parrilla oscura pequeña y farolas redondas
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-13, 8, 26, 9);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-6, 11, 12, 5);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(-9, 13.5, 2.8, 0, Math.PI * 2);
      ctx.arc(9, 13.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.arc(0, 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (v.type === 'honda_civic') {
    // Honda Civic 92-96 Rojo en vertical (Hatchback bajo deportivo)
    ctx.fillStyle = '#d90429';
    ctx.fillRect(-13, -16, 26, 32);
    ctx.fillStyle = '#141414';
    ctx.fillRect(-12, -4, 24, 14); // cabina con techo corredizo
    ctx.fillStyle = '#3a0ca3';
    ctx.fillRect(-10, -2, 20, 10);
    if (isDown) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-11, 14, 4, 2.5);
      ctx.fillRect(7, 14, 4, 2.5);
    } else {
      ctx.fillStyle = '#141414';
      ctx.fillRect(-12, 14, 24, 3); // spoiler trasero
      ctx.fillStyle = '#d90429';
      ctx.fillRect(-10, 13, 20, 2);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-11, 11, 5, 2);
      ctx.fillRect(6, 11, 5, 2);
    }
    return;
  }

  if (v.type === 'suzuki_dzire') {
    // Suzuki Dzire 2015 Plata en vertical
    ctx.fillStyle = '#ced4da';
    ctx.fillRect(-13, -16, 26, 32);
    ctx.fillStyle = '#212529';
    ctx.fillRect(-11, -5, 22, 15);
    ctx.fillStyle = '#e9ecef';
    ctx.fillRect(-10, -3, 20, 11);
    if (isDown) {
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-11, 14, 4, 2.5);
      ctx.fillRect(7, 14, 4, 2.5);
    } else {
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-11, 13, 4, 2.5);
      ctx.fillRect(7, 13, 4, 2.5);
    }
    return;
  }

  if (v.type === 'bomberos_camion') {
    // Camión de Bomberos grande en vertical
    ctx.fillStyle = '#d00000';
    ctx.fillRect(-16, -24, 32, 48);
    ctx.fillStyle = '#ffb703'; // Franja reflectiva
    ctx.fillRect(-16, -2, 32, 4);
    // Escalera plateada en techo
    ctx.fillStyle = '#ced4da';
    ctx.fillRect(-4, -18, 8, 36);
    ctx.fillStyle = Math.floor(time / 120) % 2 === 0 ? '#ff0054' : '#00b4d8';
    ctx.fillRect(-10, -26, 6, 4);
    ctx.fillRect(4, -26, 6, 4);
    return;
  }

  if (v.type === 'ambulancia') {
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(-14, -18, 28, 36);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-14, 0, 28, 4);
    ctx.fillRect(-2, -12, 4, 12);
    ctx.fillRect(-6, -8, 12, 4);
    ctx.fillStyle = Math.floor(time / 140) % 2 === 0 ? '#e63946' : '#00b4d8';
    ctx.fillRect(-4, isDown ? -20 : -16, 8, 4);
    return;
  }

  // Camiones grandes o automóviles estándar
  const color = v.type === 'camion_frutas' ? '#2a9d8f' : v.type === 'camion_ganado' ? '#582f0e' : '#adb5bd';
  ctx.fillStyle = color;
  ctx.fillRect(-13, -16, 26, 32);
  ctx.fillStyle = '#212529';
  ctx.fillRect(-10, -6, 20, 12);
}

export function drawVehiclePixel(ctx, v, camX, camY, time) {
  const x = Math.round(v.x - camX);
  const y = Math.round(v.y - camY);

  ctx.save();
  ctx.translate(x, y);

  const scale = v.type === 'fj40' ? 1.68 : v.type === 'bomberos_camion' ? 1.55 : 1.38;
  ctx.scale(scale, scale);

  if (Math.abs(v.vy) > Math.abs(v.vx)) {
    drawVehicleVertical25D(ctx, v, v.vy > 0, time);
    ctx.restore();
    return;
  }

  if (v.vx < 0) ctx.scale(-1, 1);

  // Sombra proyectada
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 9, (v.w / scale) * 0.48, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (v.type) {
    case 'honda_civic': {
      // Honda Civic 92-96 Rojo Deportivo (Hatchback/Coupe lateral)
      ctx.fillStyle = '#d90429';
      ctx.fillRect(-22, -8, 44, 14);
      // Cabina aerodinámica baja
      ctx.fillStyle = '#1b1b1b';
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-4, -16);
      ctx.lineTo(10, -16);
      ctx.lineTo(18, -8);
      ctx.closePath();
      ctx.fill();
      // Vidrio oscuro
      ctx.fillStyle = '#3a0ca3';
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(-3, -14);
      ctx.lineTo(8, -14);
      ctx.lineTo(15, -8);
      ctx.closePath();
      ctx.fill();
      // Molduras negras de carrocería (estilo 90s)
      ctx.fillStyle = '#111';
      ctx.fillRect(-22, 1, 44, 2.5);
      // Alerón trasero
      ctx.fillStyle = '#111';
      ctx.fillRect(-22, -12, 5, 4);
      // Luces delanteras y traseras
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(20, -4, 3, 4);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-22, -5, 3, 5);
      // Rines deportivos blancos
      drawWheel3D(ctx, -14, 7, 5.5);
      drawWheel3D(ctx, 14, 7, 5.5);
      break;
    }

    case 'suzuki_dzire': {
      // Suzuki Dzire 2015 Sedán Plata
      ctx.fillStyle = '#ced4da';
      ctx.fillRect(-20, -8, 40, 14);
      ctx.fillStyle = '#495057';
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(-7, -15);
      ctx.lineTo(8, -15);
      ctx.lineTo(14, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ced4da';
      ctx.fillRect(-5, -15, 12, 7);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(18, -4, 3, 4);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-20, -5, 3, 5);
      drawWheel3D(ctx, -12, 7, 5.5);
      drawWheel3D(ctx, 12, 7, 5.5);
      break;
    }

    case 'bomberos_camion': {
      // Camión de Bomberos con escalera y luces
      ctx.fillStyle = '#d00000';
      ctx.fillRect(-28, -18, 56, 24);
      ctx.fillStyle = '#ffb703';
      ctx.fillRect(-28, -2, 56, 3.5);
      // Escalera
      ctx.fillStyle = '#ced4da';
      ctx.fillRect(-20, -22, 40, 4);
      // Sirena
      ctx.fillStyle = Math.floor(time / 120) % 2 === 0 ? '#ff0054' : '#00b4d8';
      ctx.fillRect(16, -23, 6, 5);
      drawWheel3D(ctx, -18, 7, 6.5);
      drawWheel3D(ctx, 16, 7, 6.5);
      break;
    }

    case 'ambulancia': {
      ctx.fillStyle = '#e9ecef';
      ctx.fillRect(-24, -18, 36, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-24, -12, 36, 18);
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath();
      ctx.moveTo(12, -14);
      ctx.lineTo(22, -6);
      ctx.lineTo(24, 6);
      ctx.lineTo(12, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#48cae4';
      ctx.beginPath();
      ctx.moveTo(13, -12);
      ctx.lineTo(20, -6);
      ctx.lineTo(13, -4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-24, -2, 47, 4);
      ctx.fillRect(-10, -10, 4, 12);
      ctx.fillRect(-14, -6, 12, 4);
      ctx.fillStyle = Math.floor(time / 140) % 2 === 0 ? '#e63946' : '#00b4d8';
      ctx.fillRect(4, -22, 8, 4);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(22, 0, 3, 4);
      drawWheel3D(ctx, -14, 7, 6);
      drawWheel3D(ctx, 14, 7, 6);
      break;
    }

    case 'fj40': {
      // Llanta de repuesto trasera
      ctx.fillStyle = '#1b1b1b';
      ctx.fillRect(-24, -10, 4, 11);
      // Techo hardtop blanco clásico (solo arriba de la cabina trasera)
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(-20, -18, 25, 11);
      ctx.fillStyle = '#dee2e6';
      ctx.fillRect(-20, -18, 25, 2.5);
      // Ventanas laterales + parabrisas delantero
      ctx.fillStyle = '#3d5a80';
      ctx.fillRect(-17, -14, 8, 6);
      ctx.fillRect(-6, -14, 8, 6);
      ctx.fillStyle = '#90e0ef';
      ctx.fillRect(3, -15, 4, 8);
      // Carrocería y frente/capó completamente ROJOS (nunca frente blanco)
      ctx.fillStyle = '#9b0000';
      ctx.fillRect(-20, -7, 41, 3);
      ctx.fillStyle = '#d62828';
      ctx.fillRect(-20, -5, 41, 11);
      // Capó rojo delantero definido y guardabarros oscuros
      ctx.fillStyle = '#e63946';
      ctx.fillRect(5, -7, 16, 6);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(20, -4, 2, 7); // parrilla frontal delgada
      ctx.fillRect(19, 3, 4, 3);  // bomper delantero metálico
      ctx.fillRect(-22, 3, 3, 3); // bomper trasero
      // Farola redonda delantera cálida
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(20, -1, 2.8, 0, Math.PI * 2);
      ctx.fill();
      drawWheel3D(ctx, -12, 7, 6.5);
      drawWheel3D(ctx, 13, 7, 6.5);
      break;
    }

    case 'camion_frutas': {
      ctx.fillStyle = '#264653';
      ctx.fillRect(8, -14, 16, 18);
      ctx.fillStyle = '#a8dadc';
      ctx.fillRect(15, -12, 8, 6);
      ctx.fillStyle = '#2a9d8f';
      ctx.fillRect(-28, -18, 36, 22);
      ctx.fillStyle = '#e76f51';
      ctx.beginPath();
      ctx.arc(-20, -20, 3.5, 0, Math.PI * 2);
      ctx.arc(-14, -20, 3.5, 0, Math.PI * 2);
      ctx.arc(-8, -20, 3.5, 0, Math.PI * 2);
      ctx.arc(-2, -20, 3.5, 0, Math.PI * 2);
      ctx.fill();
      drawWheel3D(ctx, -20, 7, 6.5);
      drawWheel3D(ctx, -10, 7, 6.5);
      drawWheel3D(ctx, 16, 7, 6.5);
      break;
    }

    case 'camion_ganado': {
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(8, -14, 16, 18);
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(-28, -20, 36, 24);
      ctx.strokeStyle = '#ddb892';
      ctx.lineWidth = 1.5;
      for (let gx = -24; gx < 6; gx += 6) {
        ctx.beginPath();
        ctx.moveTo(gx, -18);
        ctx.lineTo(gx, 2);
        ctx.stroke();
      }
      drawWheel3D(ctx, -20, 7, 6.5);
      drawWheel3D(ctx, 16, 7, 6.5);
      break;
    }

    case 'camioneta_lujo': {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-22, -10, 44, 16);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(-16, -10);
      ctx.lineTo(-8, -16);
      ctx.lineTo(10, -16);
      ctx.lineTo(16, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(19, -4, 3, 4);
      drawWheel3D(ctx, -14, 7, 6);
      drawWheel3D(ctx, 14, 7, 6);
      break;
    }

    case 'auto_gris':
    case 'auto_blanco': {
      const c = v.type === 'auto_blanco' ? '#f8f9fa' : '#6c757d';
      ctx.fillStyle = c;
      ctx.fillRect(-18, -8, 36, 14);
      ctx.fillStyle = '#343a40';
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-6, -14);
      ctx.lineTo(8, -14);
      ctx.lineTo(12, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(16, -3, 2.5, 3.5);
      drawWheel3D(ctx, -10, 7, 5.5);
      drawWheel3D(ctx, 10, 7, 5.5);
      break;
    }

    case 'moto_deportiva':
    case 'moto_scooter':
    case 'moto_trabajo':
    case 'moto_infractor': {
      const isInfractor = v.type === 'moto_infractor';
      const doingWheelie = isInfractor && v.wheelieActive && !v.reformed && !v.stoppedForPlayer;
      const isSport = v.type === 'moto_deportiva' || isInfractor;
      const isScooter = v.type === 'moto_scooter';
      const mc = isInfractor ? (v.bikeColor || '#ff006e') : isSport ? '#e63946' : isScooter ? '#00b4d8' : '#f59e0b';

      const wheelR = isScooter ? 5.2 : 6.2;
      const rearX = -12;
      const frontX = 13;
      const wheelY = 6;

      ctx.save();
      // Si está haciendo "canguro" / wheelie, rotar toda la moto sobre la rueda trasera + humo y chispas!
      if (doingWheelie) {
        // Humo y chispas detrás de la llanta trasera
        ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
        ctx.beginPath();
        ctx.arc(rearX - 10, wheelY + 2, 4.5 + Math.sin(time * 0.03) * 1.2, 0, Math.PI * 2);
        ctx.arc(rearX - 18, wheelY, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(rearX - 9, wheelY + 4, 3, 2);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(rearX - 14, wheelY + 3, 2.5, 2);

        const wheelieTilt = -0.52 + Math.sin(time * 0.022) * 0.07;
        ctx.translate(rearX, wheelY);
        ctx.rotate(wheelieTilt);
        ctx.translate(-rearX, -wheelY);
      }

      // Ruedas detalladas con rin y freno de disco
      drawWheel3D(ctx, rearX, wheelY, wheelR);
      drawWheel3D(ctx, frontX, wheelY, wheelR);

      // Tubo de escape metálico trasero
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-2, 4);
      ctx.lineTo(-14, isSport ? 1.5 : 4.5);
      ctx.stroke();

      // Bloque motor / chasis inferior
      ctx.fillStyle = '#334155';
      ctx.fillRect(-7, -1, 13, 6.5);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-5, 0.5, 8, 3.5);

      // Horquilla delantera telescópica inclinada
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(frontX, wheelY);
      ctx.lineTo(7, -9);
      ctx.stroke();

      // Guardabarros delantero
      ctx.fillStyle = mc;
      ctx.beginPath();
      ctx.arc(frontX, wheelY - 1, wheelR + 1.2, Math.PI * 1.05, Math.PI * 1.85);
      ctx.fill();

      if (isScooter) {
        ctx.fillStyle = mc;
        ctx.beginPath();
        ctx.moveTo(10, -8);
        ctx.quadraticCurveTo(14, -1, 10, 5);
        ctx.lineTo(-13, 5);
        ctx.quadraticCurveTo(-16, -2, -10, -5);
        ctx.lineTo(2, -3);
        ctx.lineTo(7, -8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(-3, 2, 11, 2.5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-12, -7, 13, 3.5);
      } else if (isSport) {
        ctx.fillStyle = mc;
        ctx.beginPath();
        ctx.moveTo(-16, -7);
        ctx.lineTo(-5, -5);
        ctx.lineTo(2, -9.5);
        ctx.lineTo(11, -8);
        ctx.lineTo(12, -1);
        ctx.lineTo(4, 3);
        ctx.lineTo(-6, 1);
        ctx.lineTo(-14, -4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#111827';
        ctx.fillRect(-2, -6, 9, 2.2);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(8, -8);
        ctx.lineTo(13, -11);
        ctx.lineTo(12, -7);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#111827';
        ctx.fillRect(-11, -7.5, 10, 3);
      } else {
        ctx.fillStyle = mc;
        ctx.beginPath();
        ctx.roundRect(-1, -9, 10, 6, 2);
        ctx.fill();
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(-11, -6.5, 11, 3.5);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-19, -14, 9, 9);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1;
        ctx.strokeRect(-19, -14, 9, 9);
      }

      // Manillar + farola delantera encendida + stop rojo trasero
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(5.5, -10.5, 3, 2);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(12, -6.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-15.5, -5.5, 2.2, 2.2);

      // Motociclista sentado de perfil
      const leanX = doingWheelie ? -2.2 : isSport ? 2.5 : 0;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -4, 6, 3.2);
      ctx.fillRect(-2, -2, 3.2, 6);
      ctx.fillStyle = '#111';
      ctx.fillRect(-2, 3, 5, 2.2);
      // Torso / chaqueta
      ctx.fillStyle = isInfractor ? (v.shirtColor || '#111827') : isSport ? '#1d3557' : isScooter ? '#457b9d' : '#334155';
      ctx.beginPath();
      ctx.moveTo(-7, -7);
      ctx.lineTo(-4 + leanX, -17);
      ctx.lineTo(2 + leanX, -16);
      ctx.lineTo(-1, -6.5);
      ctx.closePath();
      ctx.fill();
      // Brazo extendido hasta el manillar
      ctx.strokeStyle = isInfractor ? (v.shirtColor || '#111827') : isSport ? '#1d3557' : '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-1 + leanX, -14.5);
      ctx.lineTo(6.5, -9.8);
      ctx.stroke();

      // Cabeza: SIN CASCO si es infractor activo vs CASCO si es moto normal o reformada
      if (isInfractor && !v.reformed) {
        ctx.fillStyle = '#d4955a';
        ctx.beginPath();
        ctx.arc(-0.5 + leanX, -20.5, 4.4, 0, Math.PI * 2);
        ctx.fill();
        // Cabello despeinado al viento sin casco
        ctx.fillStyle = v.hairColor || '#1b1b1b';
        ctx.beginPath();
        ctx.ellipse(-1.4 + leanX, -23.2, 4.8, 2.5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-6.5 + leanX, -23.5, 3.5, 2.5);
        // Gafas oscuras
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(1.5 + leanX, -21.5, 2.6, 1.8);
      } else {
        ctx.fillStyle = isInfractor ? '#22c55e' : isSport ? '#f8f9fa' : isScooter ? '#ffd166' : '#1f2937';
        ctx.beginPath();
        ctx.arc(-0.5 + leanX, -20.5, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(1 + leanX, -22, 3.6, 2.8);
      }

      ctx.restore();
      break;
    }

    case 'bicicleta': {
      ctx.strokeStyle = '#52b788';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 4);
      ctx.lineTo(0, -4);
      ctx.lineTo(8, 4);
      ctx.stroke();
      drawWheel3D(ctx, -8, 4, 4);
      drawWheel3D(ctx, 8, 4, 4);
      break;
    }

    case 'patines':
    case 'skate': {
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-6, 2, 12, 3);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(-4, 6, 2, 0, Math.PI * 2);
      ctx.arc(4, 6, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
