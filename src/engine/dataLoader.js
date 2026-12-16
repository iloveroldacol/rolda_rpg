/**
 * ROLDA RPG2D — Cargador Unificado de Datos (Mundos, NPCs y Créditos)
 * Lee desde ./data/worlds.json, ./data/npcs.json y ./data/credits.json cuando existen
 * (generados o editados en Rolda Dev Studio), con respaldo automático a los módulos JS
 * para máxima compatibilidad offline (Web, Android, iOS / Capacitor).
 */

import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  EXTERIOR_WORLDS,
  createInitialBuildings as createDefaultWorldBuildings,
  createWorldPortals,
  HIDDEN_TREASURE
} from '../data/world.js';
import { createTownNpcRegistry } from '../data/npcs.js';
import { createAllParagliderProfiles } from '../data/paragliders.js';
import { createUrbanDecorations } from '../data/urban.js';
import { createMysteries } from '../data/mysteries.js';
import { MAIN_ROADS, SECONDARY_ROADS } from './traffic.js';

export function buildDefaultRoads() {
  return [
    ...MAIN_ROADS.map((r, idx) => ({
      id: `main_rd_${idx + 1}`,
      worldId: 'rolda_centro',
      type: r.w > r.h ? 'road_h' : 'road_v',
      x: r.x,
      y: r.y,
      w: r.w,
      h: r.h,
      label: r.w > r.h ? `Calle Principal ${idx + 1}` : `Carrera Principal ${idx + 1}`
    })),
    ...SECONDARY_ROADS.map((r, idx) => ({
      id: `sec_rd_${idx + 1}`,
      worldId: 'rolda_centro',
      type: r.w > r.h ? 'road_h' : 'road_v',
      x: r.x,
      y: r.y,
      w: r.w,
      h: r.h,
      label: r.w > r.h ? `Calle Secundaria ${idx + 1}` : `Carrera Secundaria ${idx + 1}`
    }))
  ];
}

export function normalizeBuildingsPreQuake(buildings) {
  return buildings.map((b) => {
    const pq =
      b.postQuakeStatus === null
        ? null
        : b.postQuakeStatus || (b.status === 'destruido' || b.status === 'averiado' ? b.status : null);
    const maxH = b.maxRepairHits || 3;
    return {
      ...b,
      worldId: b.worldId || 'rolda_centro',
      status: 'intacto', // SIEMPRE intacto antes del terremoto
      damageStatus: 'normalizado',
      damageLevel: 1,
      repairHits: maxH,
      maxRepairHits: maxH,
      postQuakeStatus: pq
    };
  });
}

async function fetchJsonSafe(url) {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function loadGameData(basePath = '.') {
  const [worldsJson, npcsJson, creditsJson] = await Promise.all([
    fetchJsonSafe(`${basePath}/data/worlds.json`),
    fetchJsonSafe(`${basePath}/data/npcs.json`),
    fetchJsonSafe(`${basePath}/data/credits.json`)
  ]);

  // 1. Mundos, Edificios, Vías, Portales y Mobiliario Urbano
  const worldsMeta = worldsJson?.worldsMeta || { ...EXTERIOR_WORLDS };
  const rawBuildings = Array.isArray(worldsJson?.buildings) && worldsJson.buildings.length > 0
    ? worldsJson.buildings
    : createDefaultWorldBuildings();
  const buildings = normalizeBuildingsPreQuake(rawBuildings);

  const roads = Array.isArray(worldsJson?.roads) && worldsJson.roads.length > 0
    ? worldsJson.roads
    : buildDefaultRoads();

  const portals = Array.isArray(worldsJson?.portals) && worldsJson.portals.length > 0
    ? worldsJson.portals
    : createWorldPortals();

  const urbanDecor = Array.isArray(worldsJson?.urbanDecor) && worldsJson.urbanDecor.length > 0
    ? worldsJson.urbanDecor
    : createUrbanDecorations();

  const mysteries = Array.isArray(worldsJson?.mysteries) && worldsJson.mysteries.length > 0
    ? worldsJson.mysteries
    : createMysteries();

  // 2. NPCs (Ciudadanos + Brigada Juvenil + Animales + 20 Parapentistas)
  const townNpcs = Array.isArray(npcsJson?.townNpcs) && npcsJson.townNpcs.length > 0
    ? npcsJson.townNpcs
    : createTownNpcRegistry();

  const paragliders = Array.isArray(npcsJson?.paragliders) && npcsJson.paragliders.length > 0
    ? npcsJson.paragliders
    : createAllParagliderProfiles();

  // 3. Créditos y Licencia
  const credits = creditsJson || {
    title: 'Rolda — Crónicas de Resiliencia',
    version: '0.4.0',
    year: '2026',
    intellectualAuthor: 'Fabián Andreison España Vélez',
    sponsor: {
      name: 'Fundación "I LOVE ROLDA"',
      role: 'Patrocinador oficial del desarrollo del juego'
    },
    donate: {
      title: 'Apoyar y Donar al Proyecto',
      summary: 'Proyecto abierto y gratuito patrocinado por la Fundación "I LOVE ROLDA".'
    },
    license: {
      name: 'Licencia Abierta No Comercial (CC BY-NC-SA 4.0)',
      summary: 'Cualquiera puede compartirlo libremente, pero está prohibido lucrarse de él.'
    }
  };

  return {
    worldWidth: worldsJson?.worldWidth || WORLD_WIDTH,
    worldHeight: worldsJson?.worldHeight || WORLD_HEIGHT,
    worldsMeta,
    buildings,
    roads,
    portals,
    urbanDecor,
    mysteries,
    treasure: { ...HIDDEN_TREASURE },
    townNpcs,
    paragliders,
    credits
  };
}
