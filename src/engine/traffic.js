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
  if (type === 'camion_frutas' || type === 'camion_ganado') {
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

/**
 * Crea los agentes viales con 4 direcciones cardinales reales y sin bloqueos mutuos:
 * - 'route_voladero_poetas': El Toyota FJ40 rojo (más grande) SOLO viaja entre el Voladero Sirope y el Obelisco.
 * - 'route_cultivos_mercado': El Camión de Frutas SOLO viaja entre los Cultivos del Campo y los Supermercados.
 * - 'emergency': Ambulancias.
 * - 'random' / 'slow': Resto de agentes viales.
 */
export function createInitialVehicles() {
  const list = [
    // --- TOYOTA FJ40 ROJO DE DON ÁLVARO: Más grande, SOLO viaja entre Voladero Sirope (y=230) y Obelisco (y=2820) ---
    {
      id: 'fj40_alvaro',
      type: 'fj40',
      behavior: 'route_voladero_poetas',
      x: 1250,
      y: 2550,
      w: 74,
      h: 46,
      vx: 0,
      vy: -1,
      baseSpeed: 68
    },

    // --- CAMIONES DE FRUTAS: SOLO viajan entre los Cultivos del Campo (Sur) y los Supermercados (Centro-Norte) ---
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

    // --- 6 AMBULANCIAS ---
    { id: 'amb_1', type: 'ambulancia', behavior: 'emergency', x: 1282, y: 1020, w: 70, h: 40, vx: 0, vy: 1, baseSpeed: 78 },
    { id: 'amb_2', type: 'ambulancia', behavior: 'emergency', x: 1520, y: 870, w: 70, h: 40, vx: 1, vy: 0, baseSpeed: 78 },
    { id: 'amb_3', type: 'ambulancia', behavior: 'emergency', x: 1850, y: 1480, w: 70, h: 40, vx: 0, vy: -1, baseSpeed: 78 },
    { id: 'amb_4', type: 'ambulancia', behavior: 'emergency', x: 960, y: 1710, w: 70, h: 40, vx: 1, vy: 0, baseSpeed: 78 },
    { id: 'amb_5', type: 'ambulancia', behavior: 'emergency', x: 1250, y: 2320, w: 70, h: 40, vx: 0, vy: -1, baseSpeed: 78 },
    { id: 'amb_6', type: 'ambulancia', behavior: 'emergency', x: 2120, y: 1290, w: 70, h: 40, vx: -1, vy: 0, baseSpeed: 78 },

    // --- CAMIONETA DE LUJO DEL ALCALDE ---
    { id: 'alcalde_suv', type: 'camioneta_lujo', behavior: 'slow', x: 1650, y: 1320, w: 74, h: 40, vx: -1, vy: 0, baseSpeed: 54 },

    // --- AUTOMÓVILES FAMILIARES GRISES Y BLANCOS ---
    { id: 'gris_1', type: 'auto_gris', behavior: 'random', x: 620, y: 870, w: 58, h: 34, vx: 1, vy: 0, baseSpeed: 56 },
    { id: 'gris_2', type: 'auto_gris', behavior: 'slow', x: 1020, y: 1320, w: 58, h: 34, vx: -1, vy: 0, baseSpeed: 40 },
    { id: 'gris_3', type: 'auto_gris', behavior: 'random', x: 765, y: 1500, w: 58, h: 34, vx: 0, vy: 1, baseSpeed: 56 },
    { id: 'gris_4', type: 'auto_gris', behavior: 'slow', x: 2100, y: 1710, w: 58, h: 34, vx: 1, vy: 0, baseSpeed: 38 },
    { id: 'gris_5', type: 'auto_gris', behavior: 'random', x: 1500, y: 2145, w: 58, h: 34, vx: -1, vy: 0, baseSpeed: 54 },
    { id: 'gris_6', type: 'auto_gris', behavior: 'slow', x: 2345, y: 1120, w: 58, h: 34, vx: 0, vy: 1, baseSpeed: 36 },
    { id: 'gris_7', type: 'auto_gris', behavior: 'random', x: 1050, y: 2585, w: 58, h: 34, vx: 1, vy: 0, baseSpeed: 54 },
    { id: 'gris_8', type: 'auto_gris', behavior: 'slow', x: 420, y: 2170, w: 58, h: 34, vx: 1, vy: 0, baseSpeed: 34 },

    { id: 'blanco_1', type: 'auto_blanco', behavior: 'random', x: 1450, y: 1740, w: 68, h: 36, vx: -1, vy: 0, baseSpeed: 55 },
    { id: 'blanco_2', type: 'auto_blanco', behavior: 'slow', x: 1850, y: 720, w: 68, h: 36, vx: 0, vy: 1, baseSpeed: 38 },
    { id: 'blanco_3', type: 'auto_blanco', behavior: 'random', x: 2550, y: 900, w: 68, h: 36, vx: -1, vy: 0, baseSpeed: 55 },
    { id: 'blanco_4', type: 'auto_blanco', behavior: 'slow', x: 1620, y: 2610, w: 68, h: 36, vx: 1, vy: 0, baseSpeed: 36 },
    { id: 'blanco_5', type: 'auto_blanco', behavior: 'random', x: 790, y: 2420, w: 68, h: 36, vx: 0, vy: -1, baseSpeed: 54 },
    { id: 'blanco_6', type: 'auto_blanco', behavior: 'slow', x: 2370, y: 2020, w: 68, h: 36, vx: 0, vy: -1, baseSpeed: 35 },
    { id: 'blanco_7', type: 'auto_blanco', behavior: 'random', x: 1100, y: 870, w: 68, h: 36, vx: 1, vy: 0, baseSpeed: 55 },

    // --- CAMIONES DE GANADO ---
    { id: 'ganado_1', type: 'camion_ganado', behavior: 'random', x: 1880, y: 1980, w: 86, h: 46, vx: 0, vy: -1, baseSpeed: 44 },
    { id: 'ganado_2', type: 'camion_ganado', behavior: 'random', x: 640, y: 1710, w: 86, h: 46, vx: 1, vy: 0, baseSpeed: 44 },
    { id: 'ganado_3', type: 'camion_ganado', behavior: 'slow', x: 1850, y: 3150, w: 86, h: 46, vx: 0, vy: -1, baseSpeed: 35 },
    { id: 'ganado_4', type: 'camion_ganado', behavior: 'random', x: 2520, y: 1740, w: 86, h: 46, vx: -1, vy: 0, baseSpeed: 44 },

    // --- MUCHAS MOTOS (3 TIPOS: Deportivas, Scooters, Trabajo) ---
    { id: 'moto_d1', type: 'moto_deportiva', behavior: 'random', x: 880, y: 870, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 74 },
    { id: 'moto_d2', type: 'moto_deportiva', behavior: 'random', x: 1480, y: 1290, w: 40, h: 28, vx: -1, vy: 0, baseSpeed: 74 },
    { id: 'moto_d3', type: 'moto_deportiva', behavior: 'random', x: 1282, y: 1520, w: 40, h: 28, vx: 0, vy: 1, baseSpeed: 74 },
    { id: 'moto_d4', type: 'moto_deportiva', behavior: 'random', x: 790, y: 1080, w: 40, h: 28, vx: 0, vy: -1, baseSpeed: 74 },
    { id: 'moto_d5', type: 'moto_deportiva', behavior: 'slow', x: 1980, y: 900, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 45 },
    { id: 'moto_d6', type: 'moto_deportiva', behavior: 'random', x: 1850, y: 2240, w: 40, h: 28, vx: 0, vy: 1, baseSpeed: 74 },
    { id: 'moto_d7', type: 'moto_deportiva', behavior: 'random', x: 1120, y: 2150, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 72 },
    { id: 'moto_d8', type: 'moto_deportiva', behavior: 'slow', x: 1560, y: 3010, w: 40, h: 28, vx: -1, vy: 0, baseSpeed: 44 },
    { id: 'moto_d9', type: 'moto_deportiva', behavior: 'random', x: 2370, y: 1560, w: 40, h: 28, vx: 0, vy: -1, baseSpeed: 74 },
    { id: 'moto_d10', type: 'moto_deportiva', behavior: 'random', x: 520, y: 2590, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 72 },

    { id: 'moto_s1', type: 'moto_scooter', behavior: 'random', x: 680, y: 1320, w: 38, h: 28, vx: 1, vy: 0, baseSpeed: 64 },
    { id: 'moto_s2', type: 'moto_scooter', behavior: 'random', x: 1950, y: 1740, w: 38, h: 28, vx: -1, vy: 0, baseSpeed: 64 },
    { id: 'moto_s3', type: 'moto_scooter', behavior: 'random', x: 1250, y: 2040, w: 38, h: 28, vx: 0, vy: -1, baseSpeed: 64 },
    { id: 'moto_s4', type: 'moto_scooter', behavior: 'slow', x: 1880, y: 1120, w: 38, h: 28, vx: 0, vy: 1, baseSpeed: 42 },
    { id: 'moto_s5', type: 'moto_scooter', behavior: 'random', x: 1380, y: 870, w: 38, h: 28, vx: 1, vy: 0, baseSpeed: 64 },
    { id: 'moto_s6', type: 'moto_scooter', behavior: 'random', x: 920, y: 2610, w: 38, h: 28, vx: -1, vy: 0, baseSpeed: 64 },
    { id: 'moto_s7', type: 'moto_scooter', behavior: 'slow', x: 1740, y: 2170, w: 38, h: 28, vx: 1, vy: 0, baseSpeed: 40 },
    { id: 'moto_s8', type: 'moto_scooter', behavior: 'random', x: 765, y: 1960, w: 38, h: 28, vx: 0, vy: 1, baseSpeed: 64 },
    { id: 'moto_s9', type: 'moto_scooter', behavior: 'random', x: 2370, y: 2480, w: 38, h: 28, vx: 0, vy: -1, baseSpeed: 64 },
    { id: 'moto_s10', type: 'moto_scooter', behavior: 'slow', x: 1420, y: 3030, w: 38, h: 28, vx: 1, vy: 0, baseSpeed: 40 },

    { id: 'moto_t1', type: 'moto_trabajo', behavior: 'random', x: 1140, y: 2170, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 62 },
    { id: 'moto_t2', type: 'moto_trabajo', behavior: 'random', x: 1680, y: 900, w: 40, h: 28, vx: -1, vy: 0, baseSpeed: 62 },
    { id: 'moto_t3', type: 'moto_trabajo', behavior: 'random', x: 2345, y: 1420, w: 40, h: 28, vx: 0, vy: 1, baseSpeed: 62 },
    { id: 'moto_t4', type: 'moto_trabajo', behavior: 'slow', x: 960, y: 1290, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 38 },
    { id: 'moto_t5', type: 'moto_trabajo', behavior: 'random', x: 1282, y: 640, w: 40, h: 28, vx: 0, vy: 1, baseSpeed: 62 },
    { id: 'moto_t6', type: 'moto_trabajo', behavior: 'random', x: 1880, y: 2820, w: 40, h: 28, vx: 0, vy: -1, baseSpeed: 62 },
    { id: 'moto_t7', type: 'moto_trabajo', behavior: 'slow', x: 2120, y: 2590, w: 40, h: 28, vx: -1, vy: 0, baseSpeed: 38 },
    { id: 'moto_t8', type: 'moto_trabajo', behavior: 'random', x: 790, y: 2840, w: 40, h: 28, vx: 0, vy: -1, baseSpeed: 62 },
    { id: 'moto_t9', type: 'moto_trabajo', behavior: 'random', x: 420, y: 1710, w: 40, h: 28, vx: 1, vy: 0, baseSpeed: 62 },
    { id: 'moto_t10', type: 'moto_trabajo', behavior: 'slow', x: 2620, y: 2150, w: 40, h: 28, vx: -1, vy: 0, baseSpeed: 40 },

    // --- BICICLETAS, PATINES Y SKATES ---
    { id: 'bici_1', type: 'bicicleta', behavior: 'random', x: 1420, y: 1490, w: 34, h: 26, vx: 1, vy: 0, baseSpeed: 44 },
    { id: 'bici_2', type: 'bicicleta', behavior: 'random', x: 1480, y: 2590, w: 34, h: 26, vx: -1, vy: 0, baseSpeed: 44 },
    { id: 'bici_3', type: 'bicicleta', behavior: 'slow', x: 1440, y: 690, w: 34, h: 26, vx: 1, vy: 0, baseSpeed: 34 },
    { id: 'bici_4', type: 'bicicleta', behavior: 'random', x: 2540, y: 1490, w: 34, h: 26, vx: 1, vy: 0, baseSpeed: 44 },
    { id: 'bici_5', type: 'bicicleta', behavior: 'random', x: 1080, y: 1740, w: 34, h: 26, vx: -1, vy: 0, baseSpeed: 44 },
    { id: 'bici_6', type: 'bicicleta', behavior: 'slow', x: 1430, y: 2780, w: 34, h: 26, vx: 1, vy: 0, baseSpeed: 34 },

    { id: 'patin_1', type: 'patines', behavior: 'random', x: 1460, y: 1520, w: 26, h: 28, vx: 1, vy: 0, baseSpeed: 48 },
    { id: 'patin_2', type: 'patines', behavior: 'slow', x: 2580, y: 1520, w: 26, h: 28, vx: -1, vy: 0, baseSpeed: 38 },
    { id: 'skate_1', type: 'skate', behavior: 'random', x: 1460, y: 2750, w: 28, h: 28, vx: 1, vy: 0, baseSpeed: 50 },
    { id: 'skate_2', type: 'skate', behavior: 'slow', x: 1440, y: 710, w: 28, h: 28, vx: -1, vy: 0, baseSpeed: 38 }
  ];

  return list.map((v, idx) => ({ ...v, turnCooldown: (idx % 5) * 0.25, pauseTimer: 0 }));
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/**
 * Comprueba colisión contra edificios, límites de vía, NPCs y jugador.
 * IMPORTANTE: NO bloquea vehículos entre sí para que jamás se atasquen ni formen trancón perpetuo.
 */
function hitsObstacle(nx, ny, w, h, selfId, buildings, npcs, player, vehicleType = null) {
  if (nx < 30 || ny < 30 || nx + w > WORLD_WIDTH - 30 || ny + h > WORLD_HEIGHT - 30) return true;

  if (vehicleType && !isAllowedSurface(vehicleType, nx + w / 2, ny + h / 2)) {
    return true;
  }

  for (const b of buildings) {
    if (b.kind === 'park') continue;
    if (rectsOverlap(nx, ny, w, h, b.x, b.y + 8, b.w, b.h - 8)) return true;
  }

  for (const npc of npcs) {
    if (npc.id === selfId) continue;
    if (rectsOverlap(nx, ny, w, h, npc.x - 16, npc.y - 18, 32, 36)) return true;
  }

  if (rectsOverlap(nx, ny, w, h, player.x - 18, player.y - 18, 36, 36)) return true;

  return false;
}

const CARDINALS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1]
];

export function updateTrafficAndNpcs(state, dt, crisisRecovered) {
  const currentWorld = state.currentWorld || 'rolda_centro';
  if (currentWorld !== 'rolda_centro') return;

  const { quakeOccurred, buildings, vehicles, npcs, player } = state;
  const worldBuildings = buildings.filter((b) => (b.worldId || 'rolda_centro') === currentWorld);
  const worldNpcs = npcs.filter((n) => (n.worldId || 'rolda_centro') === currentWorld);
  const erratic = quakeOccurred && !crisisRecovered;

  for (const v of vehicles) {
    v.turnCooldown = Math.max(0, v.turnCooldown - dt);

    // --- 1. TOYOTA FJ40 ROJO: SOLO viaja del Voladero Sirope (y=230) al Obelisco (y=2820) ---
    if (v.behavior === 'route_voladero_poetas') {
      const laneX = v.vy < 0 ? 1282 : 1250; // Carril derecho según sentido norte/sur
      v.x += (laneX - v.x) * Math.min(1, 6 * dt);
      v.vx = 0;
      if (v.vy === 0) v.vy = -1;
      if (v.y <= 235) v.vy = 1;
      if (v.y >= 2820) v.vy = -1;

      const spd = v.baseSpeed * (erratic ? 0.85 : 1.05);
      const ny = v.y + v.vy * spd * dt;
      if (!hitsObstacle(v.x - v.h / 2, ny - v.w / 2, v.h, v.w, v.id, worldBuildings, worldNpcs, player, null)) {
        v.y = ny;
      }
      continue;
    }

    // --- 2. CAMIÓN DE FRUTAS: SOLO viaja entre los Cultivos del Campo (Sur y=3020) y Supermercados (x=960, y=1285) ---
    if (v.behavior === 'route_cultivos_mercado') {
      const spd = v.baseSpeed * 1.0;
      if (v.routePhase === 'to_market_up') {
        v.x += (1282 - v.x) * Math.min(1, 8 * dt);
        v.vx = 0;
        v.vy = -1;
        if (v.y <= 1288) {
          v.y = 1288;
          v.routePhase = 'to_market_west';
        }
      } else if (v.routePhase === 'to_market_west') {
        v.y += (1288 - v.y) * Math.min(1, 8 * dt);
        v.vx = -1;
        v.vy = 0;
        if (v.x <= 940) {
          v.x = 940;
          v.routePhase = 'to_crops_east';
        }
      } else if (v.routePhase === 'to_crops_east') {
        v.y += (1320 - v.y) * Math.min(1, 8 * dt);
        v.vx = 1;
        v.vy = 0;
        if (v.x >= 1250) {
          v.x = 1250;
          v.routePhase = 'to_crops_down';
        }
      } else {
        v.x += (1250 - v.x) * Math.min(1, 8 * dt);
        v.vx = 0;
        v.vy = 1;
        if (v.y >= 3020) {
          v.y = 3020;
          v.routePhase = 'to_market_up';
        }
      }

      const nx = v.x + v.vx * spd * dt;
      const ny = v.y + v.vy * spd * dt;
      const bw = Math.abs(v.vy) > Math.abs(v.vx) ? v.h : v.w;
      const bh = Math.abs(v.vy) > Math.abs(v.vx) ? v.w : v.h;
      if (!hitsObstacle(nx - bw / 2, ny - bh / 2, bw, bh, v.id, worldBuildings, worldNpcs, player, null)) {
        v.x = nx;
        v.y = ny;
      }
      continue;
    }

    // --- 3. RESTO DE AGENTES VIALES ---
    let speedMult = 0.88;
    const isCar = v.type === 'auto_gris' || v.type === 'auto_blanco' || v.type === 'camioneta_lujo';

    if (erratic) {
      if (v.type === 'ambulancia') {
        speedMult = 1.9;
      } else if (isCar) {
        speedMult = 0.3;
        if (Math.random() < 0.025) v.pauseTimer = 2.0;
      } else {
        speedMult = 1.2;
      }
    } else {
      if (v.behavior === 'slow') {
        speedMult = 0.45;
        if (Math.random() < 0.012) v.pauseTimer = 2.2;
      } else if (v.type === 'ambulancia') {
        speedMult = 0.92;
      } else {
        speedMult = 0.88;
      }
    }

    if (v.pauseTimer > 0) {
      v.pauseTimer = Math.max(0, v.pauseTimer - dt);
      continue;
    }

    if ((erratic || v.behavior === 'random') && v.turnCooldown <= 0 && Math.random() < (erratic ? 0.025 : 0.012)) {
      const [dx, dy] = CARDINALS[Math.floor(Math.random() * 4)];
      const tx = v.x + dx * 32;
      const ty = v.y + dy * 32;
      const bw = Math.abs(dy) > Math.abs(dx) ? v.h : v.w;
      const bh = Math.abs(dy) > Math.abs(dx) ? v.w : v.h;
      if (!hitsObstacle(tx - bw / 2, ty - bh / 2, bw, bh, v.id, worldBuildings, worldNpcs, player, v.type)) {
        v.vx = dx;
        v.vy = dy;
        v.turnCooldown = 0.9;
      }
    }

    const spd = v.baseSpeed * speedMult;
    const nx = v.x + v.vx * spd * dt;
    const ny = v.y + v.vy * spd * dt;
    const bw = Math.abs(v.vy) > Math.abs(v.vx) ? v.h : v.w;
    const bh = Math.abs(v.vy) > Math.abs(v.vx) ? v.w : v.h;

    if (!hitsObstacle(nx - bw / 2, ny - bh / 2, bw, bh, v.id, worldBuildings, worldNpcs, player, v.type)) {
      v.x = nx;
      v.y = ny;
    } else {
      const options = [
        [-v.vy, v.vx],
        [v.vy, -v.vx],
        [-v.vx, -v.vy]
      ];
      for (const [ox, oy] of options) {
        const tx = v.x + ox * spd * dt * 2.0;
        const ty = v.y + oy * spd * dt * 2.0;
        const ow = Math.abs(oy) > Math.abs(ox) ? v.h : v.w;
        const oh = Math.abs(oy) > Math.abs(ox) ? v.w : v.h;
        if (!hitsObstacle(tx - ow / 2, ty - oh / 2, ow, oh, v.id, worldBuildings, worldNpcs, player, v.type)) {
          v.vx = ox;
          v.vy = oy;
          break;
        }
      }
    }
  }

  for (const npc of worldNpcs) {
    if (!npc.roaming) continue;
    npc.turnTimer = (npc.turnTimer ?? 0) - dt;
    if (npc.turnTimer <= 0) {
      const [dx, dy] = CARDINALS[Math.floor(Math.random() * 4)];
      npc.vx = dx;
      npc.vy = dy;
      npc.turnTimer = erratic ? 1.0 + Math.random() * 1.2 : 2.6 + Math.random() * 2.5;
    }

    const nSpd = erratic ? 68 : 38;
    const nx = npc.x + (npc.vx || 0) * nSpd * dt;
    const ny = npc.y + (npc.vy || 0) * nSpd * dt;
    if (!hitsObstacle(nx - 18, ny - 20, 36, 40, npc.id, worldBuildings, worldNpcs, player)) {
      npc.x = nx;
      npc.y = ny;
    } else {
      npc.vx = -(npc.vx || 1);
      npc.vy = -(npc.vy || 0);
    }
  }
}

function drawWheel3D(ctx, cx, cy, r = 5.5) {
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ced4da';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Dibuja la vista Norte (UP / Espalda) o Sur (DOWN / Frente) para las 4 direcciones cardinales de los vehículos.
 */
function drawVehicleVertical25D(ctx, v, isDown, time) {
  // Sombra vertical
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 15, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  if (v.type === 'moto_deportiva' || v.type === 'moto_scooter' || v.type === 'moto_trabajo' || v.type === 'bicicleta' || v.type === 'patines' || v.type === 'skate') {
    const bodyColor =
      v.type === 'moto_deportiva'
        ? '#ff006e'
        : v.type === 'moto_scooter'
        ? '#00b4d8'
        : v.type === 'moto_trabajo'
        ? '#fca311'
        : v.type === 'bicicleta'
        ? '#52b788'
        : '#9d4edd';
    // Llanta frontal/trasera vista de frente/espalda
    ctx.fillStyle = '#141414';
    ctx.fillRect(-3, 4, 6, 11);
    // Chasis / Carenado vertical
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-6, -6, 12, 12);
    // Manubrio
    ctx.fillStyle = '#343a40';
    ctx.fillRect(-11, -7, 22, 2.5);
    // Piloto (frente o espalda)
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(-6, -16, 12, 11);
    ctx.fillStyle = v.type === 'moto_deportiva' ? '#ffbe0b' : '#f8f9fa';
    ctx.beginPath();
    ctx.arc(0, -20, 5, 0, Math.PI * 2);
    ctx.fill();
    if (isDown) {
      // Visor del casco y faro delantero brillante
      ctx.fillStyle = '#111';
      ctx.fillRect(-4, -21, 8, 3);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Stop rojo trasero y cajón si es moto de trabajo
      if (v.type === 'moto_trabajo') {
        ctx.fillStyle = '#fca311';
        ctx.fillRect(-7, -12, 14, 9);
      }
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-3, 1, 6, 3);
    }
    return;
  }

  // Ruedas laterales izquierda y derecha vistas en perspectiva vertical
  ctx.fillStyle = '#141414';
  ctx.fillRect(-17, -12, 4, 10);
  ctx.fillRect(13, -12, 4, 10);
  ctx.fillRect(-17, 4, 4, 10);
  ctx.fillRect(13, 4, 4, 10);

  if (v.type === 'fj40') {
    // Toyota FJ40 Rojo Corto en vista Norte (Espalda con llanta de repuesto) o Sur (Frente con parrilla blanca y faros redondos)
    // Carpa beige superior
    ctx.fillStyle = '#dfd3c3';
    ctx.fillRect(-14, -20, 28, 18);
    ctx.fillStyle = '#c7b198';
    ctx.fillRect(-14, -20, 28, 4);
    // Carrocería roja ancha
    ctx.fillStyle = '#d62828';
    ctx.fillRect(-15, -4, 30, 18);
    ctx.fillStyle = '#222';
    ctx.fillRect(-17, 2, 4, 8);
    ctx.fillRect(13, 2, 4, 8);

    if (isDown) {
      // Vista Sur (Frente del FJ40): Parabrisas dividido + capó rojo + bisel blanco con 2 faros redondos clásicos
      ctx.fillStyle = '#90e0ef';
      ctx.fillRect(-12, -13, 11, 7);
      ctx.fillRect(1, -13, 11, 7);
      ctx.fillStyle = '#9b0000';
      ctx.fillRect(-13, -5, 26, 9);
      // Bisel frontal blanco icónico del Toyota FJ40
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-12, 5, 24, 6);
      ctx.fillStyle = '#343a40';
      ctx.fillRect(-5, 6, 10, 4);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(-8, 8, 2.5, 0, Math.PI * 2);
      ctx.arc(8, 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Vista Norte (Trasera del FJ40): Ventanillas traseras de la carpa + llanta de repuesto colgada atrás + stops rojos
      ctx.fillStyle = '#3d5a80';
      ctx.fillRect(-11, -15, 8, 7);
      ctx.fillRect(3, -15, 8, 7);
      // Llanta de repuesto en la puerta trasera
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.arc(5, 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ced4da';
      ctx.beginPath();
      ctx.arc(5, 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
      // Luces traseras rojas
      ctx.fillStyle = '#ffbe0b';
      ctx.fillRect(-13, 10, 5, 3);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(8, 10, 5, 3);
    }
    return;
  }

  if (v.type === 'ambulancia') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-15, -22, 30, 36);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-15, -2, 30, 4);
    // Cruz médica en el techo
    ctx.fillRect(-3, -18, 6, 12);
    ctx.fillRect(-6, -15, 12, 6);
    // Sirena parpadeante
    ctx.fillStyle = Math.floor(time / 140) % 2 === 0 ? '#e63946' : '#00b4d8';
    ctx.fillRect(-9, -6, 18, 4);
    if (isDown) {
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(-12, 0, 24, 7);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-13, 10, 6, 3);
      ctx.fillRect(7, 10, 6, 3);
    } else {
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(-11, -20, 9, 7);
      ctx.fillRect(2, -20, 9, 7);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-13, 10, 6, 3);
      ctx.fillRect(7, 10, 6, 3);
    }
    return;
  }

  if (v.type === 'camion_frutas' || v.type === 'camion_ganado') {
    const isFruit = v.type === 'camion_frutas';
    // Platón de madera con estacas
    ctx.fillStyle = isFruit ? '#7f4f24' : '#582f0e';
    ctx.fillRect(-16, -24, 32, 36);
    if (isFruit) {
      // Carga abundante de frutas vista desde arriba/frente/atrás
      ctx.fillStyle = '#ffbe0b';
      ctx.beginPath();
      ctx.arc(-7, -12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb8500';
      ctx.beginPath();
      ctx.arc(6, -12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38b000';
      ctx.beginPath();
      ctx.arc(0, -4, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(-11, -16, 10, 14);
      ctx.fillRect(1, -14, 10, 14);
    }
    if (isDown) {
      // Cabina en la parte inferior mirando al sur
      ctx.fillStyle = isFruit ? '#1d3557' : '#9e2a2b';
      ctx.fillRect(-14, 0, 28, 15);
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(-11, 3, 22, 6);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-12, 12, 5, 3);
      ctx.fillRect(7, 12, 5, 3);
    } else {
      // Cabina al norte y compuerta trasera de estacas al sur
      ctx.fillStyle = isFruit ? '#1d3557' : '#9e2a2b';
      ctx.fillRect(-14, -26, 28, 10);
      ctx.fillStyle = '#ddb892';
      ctx.fillRect(-15, 8, 30, 4);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-13, 12, 6, 3);
      ctx.fillRect(7, 12, 6, 3);
    }
    return;
  }

  // Automóviles (auto_gris, auto_blanco, camioneta_lujo) en vista Norte o Sur
  const mainCol =
    v.type === 'camioneta_lujo' ? '#1b1b1b' : v.type === 'auto_blanco' ? '#f8f9fa' : '#6c757d';
  const roofCol =
    v.type === 'camioneta_lujo' ? '#343a40' : v.type === 'auto_blanco' ? '#dee2e6' : '#adb5bd';
  ctx.fillStyle = mainCol;
  ctx.fillRect(-14, -18, 28, 32);
  ctx.fillStyle = roofCol;
  ctx.fillRect(-11, -10, 22, 14);

  if (isDown) {
    // Frente (Sur): Parabrisas + faros amarillos + parrilla
    ctx.fillStyle = v.type === 'camioneta_lujo' ? '#111827' : '#48cae4';
    ctx.fillRect(-11, -1, 22, 6);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-12, 10, 5, 3);
    ctx.fillRect(7, 10, 5, 3);
    ctx.fillStyle = '#ced4da';
    ctx.fillRect(-5, 11, 10, 2);
  } else {
    // Espalda (Norte): Vidrio trasero + stops rojos
    ctx.fillStyle = v.type === 'camioneta_lujo' ? '#111827' : '#48cae4';
    ctx.fillRect(-10, -14, 20, 5);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-12, 10, 5, 3);
    ctx.fillRect(7, 10, 5, 3);
  }
}

export function drawVehiclePixel(ctx, v, camX, camY, time) {
  const x = Math.round(v.x - camX);
  const y = Math.round(v.y - camY);

  ctx.save();
  ctx.translate(x, y);

  // El Toyota FJ40 rojo es aún más grande (1.68x) que el resto de vehículos (1.38x)
  const scale = v.type === 'fj40' ? 1.68 : 1.38;
  ctx.scale(scale, scale);

  // Si se desplaza verticalmente (Norte o Sur), dibujamos sus direcciones cardinales Norte (arriba) o Sur (abajo)
  if (Math.abs(v.vy) > Math.abs(v.vx)) {
    drawVehicleVertical25D(ctx, v, v.vy > 0, time);
    ctx.restore();
    return;
  }

  // Dirección Este (derecha) o Oeste (izquierda)
  if (v.vx < 0) ctx.scale(-1, 1);

  // Sombra proyectada en el asfalto
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 9, (v.w / scale) * 0.48, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (v.type) {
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
      ctx.fillStyle = '#1b1b1b';
      ctx.fillRect(-24, -10, 4, 11);
      ctx.fillStyle = '#dfd3c3';
      ctx.fillRect(-20, -18, 25, 11);
      ctx.fillStyle = '#c7b198';
      ctx.fillRect(-20, -18, 25, 3);
      ctx.fillStyle = '#3d5a80';
      ctx.fillRect(-17, -14, 8, 6);
      ctx.fillRect(-6, -14, 8, 6);
      ctx.fillStyle = '#9b0000';
      ctx.fillRect(-20, -7, 41, 4);
      ctx.fillStyle = '#d62828';
      ctx.fillRect(-20, -5, 41, 11);
      ctx.fillStyle = '#90e0ef';
      ctx.fillRect(4, -16, 4, 9);
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(19, -4, 3, 8);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(20, -3, 3, 3);
      ctx.fillStyle = '#222';
      ctx.fillRect(-18, 2, 12, 4);
      ctx.fillRect(8, 2, 12, 4);
      drawWheel3D(ctx, -12, 7, 6.5);
      drawWheel3D(ctx, 14, 7, 6.5);
      break;
    }

    case 'auto_gris': {
      ctx.fillStyle = '#adb5bd';
      ctx.beginPath();
      ctx.moveTo(-16, -5);
      ctx.lineTo(-10, -14);
      ctx.lineTo(6, -14);
      ctx.lineTo(13, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(-9, -12, 6, 6);
      ctx.fillRect(-1, -12, 7, 6);
      ctx.fillStyle = '#6c757d';
      ctx.fillRect(-19, -5, 38, 11);
      ctx.fillStyle = '#495057';
      ctx.fillRect(-19, 3, 38, 3);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(17, -2, 3, 4);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-19, -2, 2, 4);
      drawWheel3D(ctx, -11, 7, 5.2);
      drawWheel3D(ctx, 11, 7, 5.2);
      break;
    }

    case 'camioneta_lujo': {
      ctx.fillStyle = '#343a40';
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.lineTo(-16, -17);
      ctx.lineTo(10, -17);
      ctx.lineTo(18, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.fillRect(-14, -15, 10, 8);
      ctx.fillRect(-2, -15, 11, 8);
      ctx.fillStyle = '#1b1b1b';
      ctx.fillRect(-26, -6, 52, 13);
      ctx.fillStyle = '#ced4da';
      ctx.fillRect(-16, 5, 32, 2);
      ctx.fillRect(23, -4, 3, 9);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(24, -4, 3, 3);
      drawWheel3D(ctx, -16, 8, 6.2);
      drawWheel3D(ctx, 16, 8, 6.2);
      break;
    }

    case 'auto_blanco': {
      ctx.fillStyle = '#dee2e6';
      ctx.beginPath();
      ctx.moveTo(-14, -5);
      ctx.lineTo(-7, -15);
      ctx.lineTo(9, -15);
      ctx.lineTo(16, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(-6, -13, 6, 7);
      ctx.fillRect(2, -13, 7, 7);
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(-24, -5, 48, 11);
      ctx.fillStyle = '#ced4da';
      ctx.fillRect(-24, 3, 48, 3);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(22, -2, 3, 4);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-24, -2, 3, 4);
      drawWheel3D(ctx, -14, 7, 5.5);
      drawWheel3D(ctx, 14, 7, 5.5);
      break;
    }

    case 'camion_frutas': {
      ctx.fillStyle = '#7f4f24';
      ctx.fillRect(-30, -14, 38, 20);
      ctx.fillStyle = '#ffbe0b';
      ctx.beginPath();
      ctx.arc(-22, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb8500';
      ctx.beginPath();
      ctx.arc(-12, -15, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38b000';
      ctx.beginPath();
      ctx.arc(-2, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.fillRect(-19, -12, 16, 4);
      ctx.fillStyle = '#b08968';
      ctx.fillRect(-30, -10, 38, 3);
      ctx.fillRect(-30, -4, 38, 3);
      ctx.fillStyle = '#1d3557';
      ctx.fillRect(8, -16, 18, 22);
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(15, -13, 10, 8);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(24, 0, 3, 4);
      drawWheel3D(ctx, -21, 8, 6);
      drawWheel3D(ctx, -8, 8, 6);
      drawWheel3D(ctx, 16, 8, 6);
      break;
    }

    case 'camion_ganado': {
      ctx.fillStyle = '#582f0e';
      ctx.fillRect(-31, -19, 40, 25);
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(-26, -13, 12, 9);
      ctx.fillRect(-10, -12, 12, 9);
      ctx.fillStyle = '#222';
      ctx.fillRect(-23, -11, 4, 4);
      ctx.fillRect(-6, -10, 4, 4);
      ctx.fillStyle = '#ddb892';
      for (let sx = -29; sx <= 6; sx += 6) {
        ctx.fillRect(sx, -19, 3, 24);
      }
      ctx.fillStyle = '#d62828';
      ctx.fillRect(-31, 2, 40, 4);
      ctx.fillStyle = '#9e2a2b';
      ctx.fillRect(9, -16, 18, 22);
      ctx.fillStyle = '#48cae4';
      ctx.fillRect(16, -13, 10, 8);
      drawWheel3D(ctx, -22, 8, 6);
      drawWheel3D(ctx, -9, 8, 6);
      drawWheel3D(ctx, 17, 8, 6);
      break;
    }

    case 'moto_deportiva':
    case 'moto_scooter':
    case 'moto_trabajo': {
      drawWheel3D(ctx, -9, 5, 4.8);
      drawWheel3D(ctx, 9, 5, 4.8);
      const bodyColor =
        v.type === 'moto_deportiva' ? '#ff006e' : v.type === 'moto_scooter' ? '#00b4d8' : '#2b2d42';
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-10, 2);
      ctx.lineTo(-2, -4);
      ctx.lineTo(10, -3);
      ctx.lineTo(6, 4);
      ctx.closePath();
      ctx.fill();
      if (v.type === 'moto_trabajo') {
        ctx.fillStyle = '#fca311';
        ctx.fillRect(-14, -10, 8, 8);
      }
      ctx.fillStyle = '#1d3557';
      ctx.fillRect(-4, -11, 6, 8);
      ctx.fillStyle = v.type === 'moto_deportiva' ? '#ffbe0b' : '#f8f9fa';
      ctx.beginPath();
      ctx.arc(0, -14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(9, -5, 3, 3);
      break;
    }

    case 'bicicleta': {
      drawWheel3D(ctx, -8, 5, 4.5);
      drawWheel3D(ctx, 8, 5, 4.5);
      ctx.strokeStyle = '#52b788';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 5);
      ctx.lineTo(0, -2);
      ctx.lineTo(8, 5);
      ctx.moveTo(0, -2);
      ctx.lineTo(5, -7);
      ctx.stroke();
      ctx.fillStyle = '#3a86ff';
      ctx.fillRect(-4, -11, 5, 8);
      ctx.fillStyle = '#d4955a';
      ctx.beginPath();
      ctx.arc(-1, -14, 3.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'patines': {
      ctx.fillStyle = '#9d4edd';
      ctx.fillRect(-4, -10, 8, 9);
      ctx.fillStyle = '#d4955a';
      ctx.beginPath();
      ctx.arc(0, -14, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffbe0b';
      ctx.fillRect(-5, 3, 5, 4);
      ctx.fillRect(1, 3, 5, 4);
      ctx.fillStyle = '#111';
      ctx.fillRect(-5, 7, 5, 2);
      ctx.fillRect(1, 7, 5, 2);
      break;
    }

    case 'skate': {
      ctx.fillStyle = '#e76f51';
      ctx.fillRect(-10, 5, 20, 3);
      ctx.fillStyle = '#111';
      ctx.fillRect(-7, 8, 3, 2);
      ctx.fillRect(4, 8, 3, 2);
      ctx.fillStyle = '#3a86ff';
      ctx.fillRect(-4, -9, 8, 9);
      ctx.fillStyle = '#d4955a';
      ctx.beginPath();
      ctx.arc(0, -13, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
