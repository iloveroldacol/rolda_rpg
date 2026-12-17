import { EXTERIOR_WORLDS } from './data/world.js';
import { recordBuildingRepairHit, DAMAGE_LEVELS } from './data/buildings.js';
import { createInitialDebris } from './data/debris.js';
import { selectSeasonalParagliders } from './data/paragliders.js';
import { loadGameData } from './engine/dataLoader.js';
import { resolveNpcDialogue, applyDialogueChoice } from './engine/narrative.js';
import {
  KPI_KEYS,
  computeCredibility,
  applyKpiDelta,
  evaluateMilestones
} from './engine/kpis.js';
import { t, onLangChange } from './engine/i18n.js';
import { translateNpcContent, translateNotice } from './engine/translator.js';
import { mountIntroScreen } from './ui/intro.js';
import {
  renderExplorer,
  renderMinimap,
  resolveBuildingCollision,
  findSafeNearbyPosition,
  detectDeviceTarget,
  formatPersonDisplayName
} from './modes/explorer.js';
import { setActivePlayerProfile } from './engine/characters.js';
import {
  DEFAULT_PLAYER_PROFILE,
  normalizePlayerProfile,
  personalizeText,
  createNewSaveSlotId,
  saveGameState,
  loadSavedGameById,
  applySavedGameToState,
  isAutosaveEnabled
} from './engine/saveSystem.js';
import { createInitialVehicles, createInfractorMoto, updateTrafficAndNpcs } from './engine/traffic.js';
import { createArcadeSession, updateArcadeSession, renderArcadeSession } from './modes/arcade.js';
import {
  createParagliderSession,
  updateParagliderSession,
  renderParagliderSession
} from './modes/paraglider.js';
import { createTejoSession, updateTejoSession, renderTejoSession, handleTejoPointer } from './modes/tejo.js';
import {
  createClarinetSession,
  updateClarinetSession,
  renderClarinetSession,
  handleClarinetPointer
} from './modes/clarinet.js';
import {
  createRestaurantSession,
  updateRestaurantSession,
  renderRestaurantSession,
  handleRestaurantPointer
} from './modes/restaurant.js';
import { CropsGame } from './modes/crops.js';
import { createHospitalSession, updateHospitalSession, renderHospitalSession } from './modes/hospital.js';
import { createChurchSession, updateChurchSession, renderChurchSession } from './modes/church.js';
import { createFj40Session, updateFj40Session, renderFj40Session } from './modes/fj40drive.js';
import { createHardwareSession, updateHardwareSession, renderHardwareSession } from './modes/hardware.js';
import { createHostelHomeSession, updateHostelHomeSession, renderHostelHomeSession } from './modes/hostelhome.js';
import {
  createAgroSession,
  updateAgroSession,
  renderAgroSession,
  handleAgroPointer
} from './modes/agroinsumos.js';
import {
  createRetoRosaSession,
  updateRetoRosaSession,
  renderRetoRosaSession
} from './modes/retorosa.js';
import {
  createMiFotoSession,
  updateMiFotoSession,
  renderMiFotoSession,
  handleMiFotoPointer
} from './modes/mifoto.js';
import {
  createGranLimonarSession,
  updateGranLimonarSession,
  renderGranLimonarSession
} from './modes/granlimonar.js';
import { getBetaDemoStatus, renderBetaExpiredLockScreen } from './engine/betaExpiry.js';
import { showMinigameInstructions, launchCustomMinigame } from './modes/customMinigames.js';
import { musicEngine } from './engine/music.js';
import { gamepadManager } from './engine/gamepad.js';
import { renderPhoneModal } from './ui/phone.js';

const SEASONS = ['calm', 'school', 'august', 'december', 'paragliding'];

const DEBRIS_ROAD_SPOTS = [
  { x: 920, y: 1270, label: 'Ladrillos y cascajo en Calle 2' },
  { x: 1480, y: 855, label: 'Tejas caídas en Calle 1' },
  { x: 1840, y: 1690, label: 'Mampostería suelta en Carrera 3' },
  { x: 1180, y: 2130, label: 'Bloques de muro en vía sur' },
  { x: 1620, y: 2570, label: 'Escombros cerca al Parque de los Poetas' },
  { x: 1255, y: 1520, label: 'Restos de cornisa en el centro' },
  { x: 1860, y: 1080, label: 'Cascajo frente al sector hospitalario' },
  { x: 760, y: 1480, label: 'Tejas rotas en zona universitaria' },
  { x: 2340, y: 1695, label: 'Ramas y ladrillos en vía oriental' },
  { x: 1420, y: 2995, label: 'Cascajo en salida al campo' }
];

let initialDataSnapshot = null;

const state = {
  mode: 'explorer', // 'explorer' | 'arcade' | 'paraglider' | 'tejo' | 'clarinet' | 'crops' | 'agro'
  saveSlotId: null,
  saveCreatedAt: null,
  currentWorld: 'rolda_centro',
  worldsMeta: { ...EXTERIOR_WORLDS },
  season: 'calm',
  seasonTimer: 300, // 5 min base, acelerado hasta ~3 min con actividad comunitaria
  quakeOccurred: false,
  autoQuakeTimer: 108, // Terremoto 7.5 ocurre automáticamente dentro de los primeros 2 minutos de juego
  quakeWarned: false,
  shakeTimer: 0,
  shakeIntensity: 14,
  elapsed: 0,
  simulatedSeconds: 8 * 3600, // Inicia Día 1 a las 08:00 AM
  simDay: 1,
  // Réplicas sísmicas programadas a los 5, 4, 3 y 2 minutos con magnitud (5.0 -> 3.0) y escombros decrecientes
  aftershockSchedule: [
    { delaySec: 300, magnitude: 5.0, debrisCount: 4 },
    { delaySec: 240, magnitude: 4.4, debrisCount: 3 },
    { delaySec: 180, magnitude: 3.8, debrisCount: 2 },
    { delaySec: 120, magnitude: 3.2, debrisCount: 1 }
  ],
  aftershockStep: 0,
  aftershockMagnitude: 5.0,
  aftershockCountdown: Infinity,
  storyFlags: {},
  playerProfile: { ...DEFAULT_PLAYER_PROFILE },
  player: { x: 1465, y: 1625, walkPhase: 0, dirX: 1, facing: 'down', moving: false },
  lastSavedAt: null,
  autosaveTimer: 25,
  hudTopOffset: 44,
  playerScreenRatioY: 0.5,
  kpisExpanded: false,
  infractorPenaltyTimer: 65,
  infractorSpawnSeq: 4,
  seasonsSinceZeroInfractors: 0,
  seasonsPassed: 0,
  retoRosaLastYear: 0,
  retoRosaMedals: [],
  cheatUnlocked: false,
  cheatActive: false,
  carryingMysteryBox: false,
  mysteryBoxDelivered: false,
  cuadrillaActive: false,
  brigadeMode: 'pausa',
  cuadrillaTimer: 0,
  kpis: {
    resiliencia: 75,
    economia: 72,
    sociedad: 78,
    educacion: 74,
    empleo: 70,
    medioAmbiente: 76,
    turismo: 75,
    movilidad: 74
  },
  buildings: [],
  roads: [],
  debrisList: [], // CERO escombros antes del terremoto
  mysteries: [],
  urbanDecor: [],
  portals: [],
  townNpcs: [],
  allParagliders: [],
  npcs: [],
  vehicles: createInitialVehicles(),
  treasure: { id: 'capsula_poetas', worldId: 'rolda_centro', name: 'Cápsula del Tiempo', x: 1462, y: 2795, found: false },
  credits: {},
  socialFeed: [
    {
      author: 'Rolda Hoy',
      tag: 'Ciudad',
      text: '¡Buenos días Roldanillo! Luci recorre las calles del Pueblo Mágico conociendo a sus vecinos y pilotos.'
    }
  ],
  phoneOpen: false,
  introOpen: true,
  phoneTab: 'home',
  activeDialogueNpc: null,
  arcadeSession: null,
  hospitalSession: null,
  churchSession: null,
  fj40Session: null,
  hardwareSession: null,
  hostelhomeSession: null,
  agroSession: null,
  retorosaSession: null,
  mifotoSession: null,
  granlimonarSession: null,
  paragliderSession: null,
  tejoSession: null,
  clarinetSession: null,
  cropsGame: null
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const miniCanvas = document.getElementById('minimap-canvas');
const topHudEl = document.getElementById('top-hud');
const kpiSummaryEl = document.getElementById('kpi-summary');
const kpiBarEl = document.getElementById('kpi-bar');
const toggleKpisBtn = document.getElementById('btn-toggle-kpis');
const autosaveBadgeEl = document.getElementById('autosave-badge');
const toastEl = document.getElementById('toast');
const phoneModal = document.getElementById('phone-modal');
const dialogueModal = document.getElementById('dialogue-modal');
const interactBtn = document.getElementById('btn-interact');
const interactSubEl = document.getElementById('btn-interact-sub');
const interactContextPill = document.getElementById('interact-context-pill');
const arcadeControls = document.getElementById('arcade-controls');
const seasonSelect = document.getElementById('season-select');
let lastSyncedMode = 'explorer';

function syncMinigameControlsUi(mode) {
  lastSyncedMode = mode;
  const inMinigame = mode !== 'explorer';
  const hideTouch = mode === 'crops' || mode === 'mifoto';
  document.body.classList.toggle('in-minigame', inMinigame);
  document.body.classList.toggle('minigame-hide-controls', hideTouch);
  if (interactBtn) interactBtn.classList.toggle('hidden', inMinigame);
  if (interactContextPill && inMinigame) interactContextPill.classList.add('hidden');
  const jBtn = document.getElementById('btn-jump');
  if (jBtn) jBtn.classList.toggle('hidden', !inMinigame);
  if (arcadeControls) arcadeControls.classList.toggle('hidden', !inMinigame || hideTouch);

  const subX = document.querySelector('#btn-grab .abxy-sub');
  const subY = document.querySelector('#btn-action2 .abxy-sub');
  if (subX) subX.textContent = inMinigame ? 'Agarrar' : 'Mapa';
  if (subY) subY.textContent = inMinigame ? 'Acción' : 'Celular';
  gamepadManager.applyTouchStyles();
}
gamepadManager.applyTouchStyles();

const KPI_ICONS = {
  resiliencia: '🛡️',
  economia: '💰',
  sociedad: '🤝',
  educacion: '📚',
  empleo: '🛠️',
  medioAmbiente: '🌿',
  turismo: '🪂',
  movilidad: '🚲'
};

function syncHudLayout() {
  if (!topHudEl) return;
  const hudH = Math.ceil(topHudEl.getBoundingClientRect().height || 40);
  state.hudTopOffset = hudH;
  if (miniCanvas) miniCanvas.style.top = `${hudH + 6}px`;
  if (toastEl) toastEl.style.top = `${hudH + 10}px`;
}

const DEVICE_TARGET = detectDeviceTarget();
document.documentElement.dataset.platform = DEVICE_TARGET;

// Canvas 100% responsivo con proporción 1:1 exacta y tope seguro de píxeles GPU (evita congelamiento en pantallas 4K/HiDPI)
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(1, rect.width || window.innerWidth || 320);
  const cssH = Math.max(1, rect.height || window.innerHeight || 240);
  const rawDpr = Math.min(window.devicePixelRatio || 1, DEVICE_TARGET === 'pc' ? 1.5 : 2);
  const maxPixels = 2600000;
  const estPixels = cssW * cssH * rawDpr * rawDpr;
  const dpr = estPixels > maxPixels ? Math.max(1, Math.sqrt(maxPixels / (cssW * cssH))) : rawDpr;
  canvas._effectiveDpr = dpr;
  const nextW = Math.max(1, Math.round(cssW * dpr));
  const nextH = Math.max(1, Math.round(cssH * dpr));
  if (canvas.width !== nextW || canvas.height !== nextH) {
    canvas.width = nextW;
    canvas.height = nextH;
  }
  syncHudLayout();
}
let _resizeDebounceTimer = null;
function scheduleResize() {
  if (_resizeDebounceTimer) clearTimeout(_resizeDebounceTimer);
  _resizeDebounceTimer = setTimeout(() => {
    _resizeDebounceTimer = null;
    resizeCanvas();
    refreshLocalizedUi();
  }, 90);
}
window.addEventListener('resize', scheduleResize);
window.addEventListener('orientationchange', () => setTimeout(scheduleResize, 120));
resizeCanvas();

function triggerAutosave({ force = false } = {}) {
  if (state.introOpen) return false;
  const saved = saveGameState(state, { force });
  if (saved && autosaveBadgeEl) {
    autosaveBadgeEl.classList.add('saving');
    autosaveBadgeEl.title = `Guardado automático activo (${new Date(state.lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
    clearTimeout(triggerAutosave._t);
    triggerAutosave._t = setTimeout(() => autosaveBadgeEl.classList.remove('saving'), 1200);
  }
  return saved;
}

// Guardar automáticamente al pasar a segundo plano o cerrar (crucial en Android, iOS y Web)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') triggerAutosave();
});
window.addEventListener('pagehide', () => triggerAutosave());
window.addEventListener('beforeunload', () => triggerAutosave());

if (toggleKpisBtn && topHudEl) {
  toggleKpisBtn.onclick = () => {
    state.kpisExpanded = !state.kpisExpanded;
    topHudEl.classList.toggle('hud-expanded', state.kpisExpanded);
    toggleKpisBtn.textContent = state.kpisExpanded ? '📊 KPIs ▴' : '📊 KPIs ▾';
    syncHudLayout();
  };
}

function showToast(msg) {
  const personalized = personalizeText(translateNotice(msg), state.playerProfile);
  toastEl.textContent = personalized;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add('hidden'), 4200);
}

function refreshLocalizedUi() {
  document.title = `${t('appTitle')} (BETA)`;
  const opts = seasonSelect.options;
  if (opts && opts.length >= 5) {
    opts[0].textContent = t('season_calm');
    opts[1].textContent = t('season_school');
    opts[2].textContent = t('season_august');
    opts[3].textContent = t('season_december');
    opts[4].textContent = t('season_paragliding');
  }
  const bPhone = document.getElementById('btn-phone');
  if (bPhone) bPhone.textContent = window.innerWidth <= 520 ? '📱' : t('btn_phone');
  const bMus = document.getElementById('btn-music');
  if (bMus) bMus.textContent = musicEngine.muted ? '🔇' : '🔊';
  const setSub = (id, text) => {
    const sub = document.querySelector(`#${id} .abxy-sub`);
    if (sub) sub.textContent = String(text || '').slice(0, 9);
  };
  setSub('btn-turbo', t('btn_turbo'));
  setSub('btn-jump', t('btn_jump'));
  setSub('btn-grab', state.mode === 'explorer' ? 'Mapa' : t('btn_grab'));
  setSub('btn-action2', state.mode === 'explorer' ? 'Celular' : t('btn_action'));
  const bExit = document.getElementById('btn-exit-arcade');
  if (bExit) bExit.textContent = `✕ ${t('btn_exit_arcade')}`;
  updateHud();
}
onLangChange(refreshLocalizedUi);

function rebuildActiveNpcs() {
  const activePilots = selectSeasonalParagliders(state.allParagliders, state.season);
  // La Brigada Juvenil de voluntarios SOLO aparece después de ocurrido el terremoto
  const visibleTownNpcs = state.townNpcs.filter((n) => !n.isBrigade || state.quakeOccurred);
  state.npcs = [...visibleTownNpcs, ...activePilots];
}

function updateHud() {
  const cred = computeCredibility(state.kpis);
  const unlockedCount = evaluateMilestones(state.buildings, state.kpis).filter((m) => m.unlocked).length;
  const isWide = window.innerWidth >= 1020;

  if (kpiSummaryEl) {
    const quickIconsHtml = isWide
      ? KPI_KEYS.map(
          (k) => `
          <div class="kpi-pill kpi-pill-mini" title="${t('kpi_' + k)}: ${state.kpis[k]}%">
            <span class="kpi-icon">${KPI_ICONS[k] || '•'}</span>
            <span class="kpi-val">${state.kpis[k]}</span>
          </div>`
        ).join('')
      : '';

    kpiSummaryEl.innerHTML =
      `<div class="kpi-pill cred-pill" title="${t('credibility')}">
        <span>⭐ ${cred}%</span>
      </div>
      <div class="kpi-pill" title="Hitos Comunitarios">
        <span>🏆 ${unlockedCount}/5</span>
      </div>` + quickIconsHtml;
  }

  kpiBarEl.innerHTML = KPI_KEYS.map(
    (k) => `
      <div class="kpi-pill" title="${t('kpi_' + k)}: ${state.kpis[k]}%">
        <span class="kpi-icon">${KPI_ICONS[k] || '•'}</span>
        <span class="kpi-name">${t('kpi_' + k)}</span>
        <div class="kpi-track"><div class="kpi-fill" style="width:${state.kpis[k]}%"></div></div>
        <span class="kpi-val">${state.kpis[k]}</span>
      </div>`
  ).join('');

  if (autosaveBadgeEl) {
    autosaveBadgeEl.style.opacity = isAutosaveEnabled() ? '' : '0.2';
  }

  seasonSelect.value = state.season;
  syncHudLayout();
}

function processSeasonalInfractors() {
  if (state.introOpen) return;
  const activeUnreformed = (state.vehicles || []).filter((v) => v.isInfractor && !v.reformed);

  if (activeUnreformed.length > 2) {
    // Más de 2 infractores sin casco -> aparece 1 nuevo cada temporada (con tope sano para fluidez)
    state.seasonsSinceZeroInfractors = 0;
    if (activeUnreformed.length < 12) {
      state.infractorSpawnSeq = (state.infractorSpawnSeq || 4) + 1;
      const newMoto = createInfractorMoto(state.infractorSpawnSeq);
      state.vehicles.push(newMoto);
      state.socialFeed.push({
        author: 'Observatorio Vial Rolda',
        tag: 'Infracción Moto',
        text: `🏍️⚠️ Al haber más de 2 motociclistas sin casco y en contravía, esta temporada se sumó un nuevo infractor (${newMoto.riderName}). ¡Dialoga con ellos para frenar el mal ejemplo!`
      });
      showToast(`🏍️⚠️ Nuevo motociclista sin casco y en contravía (${newMoto.riderName}) apareció esta temporada.`);
    }
  } else if (activeUnreformed.length < 1) {
    // Menos de 1 infractor (0 activos) -> solo aparece 1 nuevo infractor al año (5 temporadas = 1 año)
    state.seasonsSinceZeroInfractors = (state.seasonsSinceZeroInfractors || 0) + 1;
    if (state.seasonsSinceZeroInfractors >= SEASONS.length) {
      state.seasonsSinceZeroInfractors = 0;
      state.infractorSpawnSeq = (state.infractorSpawnSeq || 4) + 1;
      const newMoto = createInfractorMoto(state.infractorSpawnSeq);
      state.vehicles.push(newMoto);
      state.socialFeed.push({
        author: 'Observatorio Vial Rolda',
        tag: 'Control Vial Anual',
        text: `📅 Tras un año de vías seguras en Roldanillo, apareció 1 nuevo motociclista infractor (${newMoto.riderName}) sin casco y en contravía.`
      });
      showToast(`📅 Ha pasado un año: apareció 1 motociclista infractor (${newMoto.riderName}) en Rolda.`);
    }
  } else {
    // 1 o 2 infractores: estable, no se multiplican cada temporada
    state.seasonsSinceZeroInfractors = 0;
  }
}

function setSeason(nextSeason, { triggerProgression = false } = {}) {
  const changed = state.season !== nextSeason;
  state.season = nextSeason;
  if (triggerProgression && changed) {
    state.seasonsPassed = (state.seasonsPassed || 0) + 1;
    processSeasonalInfractors();
  }
  rebuildActiveNpcs();
  musicEngine.setSeason(nextSeason);
  updateHud();
  triggerAutosave();
}

seasonSelect.onchange = (e) => {
  setSeason(e.target.value, { triggerProgression: true });
  showToast(`📅 Temporada: ${t('season_' + e.target.value)} • 🎶 ${musicEngine.getCurrentGenreLabel()}`);
};

/**
 * Calcula qué proporción de edificios clave siguen dañados (1.0 = emergencia máxima, 0.0 = recuperado).
 */
function getEmergencyIntensity() {
  if (!state.quakeOccurred) return 0;
  const keyBuildings = state.buildings.filter((b) => !b.isHouseBlock && b.postQuakeStatus);
  if (keyBuildings.length === 0) return 0;
  const damaged = keyBuildings.filter((b) => b.status === 'destruido' || b.status === 'averiado').length;
  return damaged / keyBuildings.length;
}

function spawnRandomDebrisMounds(count, maxCap) {
  const activeCount = state.debrisList.filter((d) => !d.cleared).length;
  let spawned = 0;
  for (let i = 0; i < count && activeCount + spawned < maxCap; i++) {
    const base = DEBRIS_ROAD_SPOTS[Math.floor(Math.random() * DEBRIS_ROAD_SPOTS.length)];
    const jitterX = Math.round((Math.random() - 0.5) * 44);
    const jitterY = Math.round((Math.random() - 0.5) * 32);
    state.debrisList.push({
      id: `deb_${Date.now()}_${i}_${Math.floor(Math.random() * 999)}`,
      worldId: 'rolda_centro',
      x: base.x + jitterX,
      y: base.y + jitterY,
      w: 36,
      h: 28,
      cleared: false,
      label: base.label
    });
    spawned++;
  }
  return spawned;
}

/**
 * Ejecuta una réplica sísmica progresivamente menos intensa (de M 5.0 hasta M 3.0)
 * y menos frecuente conforme pasan los días simulados y baja la emergencia.
 */
/**
 * Ejecuta una réplica sísmica según la secuencia programada (5, 4, 3 y 2 min)
 * con magnitud y cantidad de escombros cada vez menores.
 */
function triggerAftershock() {
  const entry = state.aftershockSchedule[state.aftershockStep];
  if (!entry) {
    state.aftershockMagnitude = 0;
    state.aftershockCountdown = Infinity;
    return;
  }

  const mag = entry.magnitude;
  const intensityRatio = getEmergencyIntensity();

  // Sacudida proporcional a la magnitud (5.0 -> moderada fuerte, 3.2 -> leve)
  state.shakeIntensity = Math.round(5 + (mag - 3.0) * 5.5);
  state.shakeTimer = 0.7 + (mag - 3.0) * 0.35;

  // Escombros cada vez menores en cada réplica (4 -> 3 -> 2 -> 1)
  const dynamicCap = Math.max(3, Math.round(14 * Math.max(0.25, intensityRatio)));
  const actualSpawned = spawnRandomDebrisMounds(entry.debrisCount, dynamicCap);

  // Muy de vez en cuando (solo en réplicas >= 4.2) se daña levemente 1 edificio
  let damagedBuildingName = null;
  if (mag >= 4.2 && Math.random() < 0.2) {
    const candidates = state.buildings.filter(
      (b) =>
        !b.isHouseBlock &&
        b.kind !== 'obelisk' &&
        b.kind !== 'park' &&
        b.kind !== 'barberia' &&
        (b.status === 'normalizado' || b.status === 'intacto')
    );
    if (candidates.length > 0) {
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      target.status = 'averiado';
      target.damageStatus = 'averiado';
      target.damageLevel = DAMAGE_LEVELS.AVERIADO;
      target.repairHits = Math.max(1, (target.maxRepairHits || 3) - 1);
      damagedBuildingName = target.name;
    }
  }

  let reportText = `🌋 Réplica #${state.aftershockStep + 1} — Magnitud ${mag.toFixed(1)}.`;
  if (actualSpawned > 0) reportText += ` Cayeron ${actualSpawned} montículo(s) de escombros.`;
  if (damagedBuildingName) reportText += ` ${damagedBuildingName} presentó fisuras leves.`;
  if (actualSpawned === 0 && !damagedBuildingName) reportText += ' Sin daños nuevos.';

  state.socialFeed.push({
    author: 'Red Sísmica Rolda',
    tag: `Réplica M ${mag.toFixed(1)}`,
    text: reportText
  });
  showToast(reportText);

  state.aftershockStep += 1;
  const nextEntry = state.aftershockSchedule[state.aftershockStep];
  if (!nextEntry) {
    state.aftershockMagnitude = 0;
    state.aftershockCountdown = Infinity;
    state.socialFeed.push({
      author: 'Red Sísmica Rolda',
      tag: 'Estabilidad',
      text: '✅ Las réplicas sísmicas han concluido. Roldanillo avanza hacia la estabilidad total.'
    });
  } else {
    state.aftershockMagnitude = nextEntry.magnitude;
    state.aftershockCountdown = nextEntry.delaySec;
  }
  updateHud();
  triggerAutosave();
}

function triggerMainEarthquake() {
  if (state.quakeOccurred) return;

  state.quakeOccurred = true;
  state.autoQuakeTimer = 0;
  state.shakeIntensity = 24;
  state.shakeTimer = 2.0;

  // Afectar edificios según su vulnerabilidad sísmica (la Barbería de Jersson Murci nunca sufre daños)
  state.buildings.forEach((b) => {
    if (b.postQuakeStatus && b.kind !== 'barberia') {
      b.status = b.postQuakeStatus;
      b.damageStatus = b.postQuakeStatus;
      b.damageLevel = b.postQuakeStatus === 'destruido' ? DAMAGE_LEVELS.DESTRUIDO : DAMAGE_LEVELS.AVERIADO;
      b.repairHits = b.postQuakeStatus === 'destruido' || (b.maxRepairHits || 3) <= 1 ? 0 : 1;
    }
  });

  // Oleada principal de escombros (SOLO aparecen al ocurrir el terremoto 7.5)
  state.debrisList = createInitialDebris();
  spawnRandomDebrisMounds(4, 15);
  // Ahora sí aparece la Brigada Juvenil para apoyar la recolección de escombros
  rebuildActiveNpcs();

  // Programar réplicas a los 5, 4, 3 y 2 minutos
  state.aftershockStep = 0;
  state.aftershockMagnitude = state.aftershockSchedule[0].magnitude;
  state.aftershockCountdown = state.aftershockSchedule[0].delaySec; // 300s (5 min)

  state.kpis = {
    resiliencia: 24,
    economia: 32,
    sociedad: 28,
    educacion: 30,
    empleo: 34,
    medioAmbiente: 25,
    turismo: 22,
    movilidad: 26
  };

  state.socialFeed.push({
    author: 'Defensa Civil Rolda',
    tag: 'TERREMOTO 7.5',
    text: '🚨 ¡TERREMOTO MAGNITUD 7.5 sacude Roldanillo! Cayeron escombros en las vías y se dañaron templos y la Universidad. Se esperan réplicas decrecientes en los próximos minutos.'
  });

  showToast('🚨 ¡TERREMOTO MAGNITUD 7.5! Coordina con la Brigada Juvenil y los líderes de Rolda.');
  updateHud();
  triggerAutosave();
}

// Entrada de controles táctiles y teclado
const keys = new Set();
const input = {
  x: 0,
  y: 0,
  jumpPressed: false,
  jumpHeld: false,
  grabPressed: false,
  actionPressed: false,
  digitPressed: 0,
  turbo: false,
  crouch: false
};

canvas.addEventListener('pointerdown', (e) => {
  if (state.phoneOpen || !dialogueModal.classList.contains('hidden')) return;
  if (state.mode === 'agro' && state.agroSession) {
    handleAgroPointer(state.agroSession, canvas, e.clientX, e.clientY);
  } else if (state.mode === 'mifoto' && state.mifotoSession) {
    handleMiFotoPointer(state.mifotoSession, canvas, e.clientX, e.clientY);
  } else if (state.mode === 'restaurant' && state.restaurantSession) {
    handleRestaurantPointer(state.restaurantSession, canvas, e.clientX, e.clientY);
  } else if (state.mode === 'clarinet' && state.clarinetSession) {
    handleClarinetPointer(state.clarinetSession, canvas, e.clientX, e.clientY);
  } else if (state.mode === 'tejo' && state.tejoSession) {
    handleTejoPointer(state.tejoSession, canvas, e.clientX, e.clientY);
  }
});

window.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || state.introOpen) {
    return;
  }
  keys.add(e.key.toLowerCase());
  if (e.key === '1' || e.key === '2' || e.key === '3') {
    input.digitPressed = Number(e.key);
  }
  if (e.key === ' ' || e.key === 'Spacebar') {
    input.jumpPressed = true;
    input.jumpHeld = true;
  }
  if (e.key === 'Shift') {
    input.turbo = true;
  }
  if (e.key === 'c' || e.key === 'C') {
    input.crouch = true;
  }
  if (e.key === 'Control' || e.key === 'x' || e.key === 'X' || e.key === 'z' || e.key === 'Z') {
    input.grabPressed = true;
  }
  if (e.key === 'f' || e.key === 'F' || e.key === 'q' || e.key === 'Q') {
    input.actionPressed = true;
  }
  if (e.key === 'e' || e.key === 'E') {
    if (
      state.mode === 'arcade' ||
      state.mode === 'hospital' ||
      state.mode === 'church' ||
      state.mode === 'fj40' ||
      state.mode === 'hardware' ||
      state.mode === 'hostelhome' ||
      state.mode === 'agro' ||
      state.mode === 'retorosa' ||
      state.mode === 'mifoto' ||
      state.mode === 'granlimonar' ||
      state.mode === 'clarinet'
    ) {
      input.grabPressed = true;
    } else if (state.mode === 'explorer' && dialogueModal.classList.contains('hidden') && !state.phoneOpen) {
      handleInteract();
    }
  }
  if (e.key === 'm' || e.key === 'M' || e.key === 'p' || e.key === 'P') {
    openPhone('home');
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
  if (e.key === ' ' || e.key === 'Spacebar') {
    input.jumpHeld = false;
  }
  if (e.key === 'Shift') {
    input.turbo = false;
  }
  if (e.key === 'c' || e.key === 'C') {
    input.crouch = false;
  }
});

// Joystick táctil
const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');
let joyActive = false;
let joyCenter = { x: 0, y: 0 };

function updateJoystick(clientX, clientY) {
  const dx = clientX - joyCenter.x;
  const dy = clientY - joyCenter.y;
  const maxR = 28;
  const dist = Math.min(maxR, Math.hypot(dx, dy));
  const ang = Math.atan2(dy, dx);
  const nx = (Math.cos(ang) * dist) / maxR;
  const ny = (Math.sin(ang) * dist) / maxR;
  input.x = Math.abs(nx) < 0.12 ? 0 : nx;
  input.y = Math.abs(ny) < 0.12 ? 0 : ny;
  joyKnob.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
}

joyZone.addEventListener('pointerdown', (e) => {
  joyActive = true;
  joyZone.classList.add('stick-active');
  const rect = joyZone.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  updateJoystick(e.clientX, e.clientY);
});
window.addEventListener('pointermove', (e) => {
  if (joyActive) updateJoystick(e.clientX, e.clientY);
});
window.addEventListener('pointerup', () => {
  if (!joyActive) return;
  joyActive = false;
  joyZone.classList.remove('stick-active');
  input.x = 0;
  input.y = 0;
  joyKnob.style.transform = 'translate(0, 0)';
});

// Botones Ergonómicos Gamer (A-B-X-Y)
const turboBtn = document.getElementById('btn-turbo');
turboBtn.onpointerdown = () => (input.turbo = true);
turboBtn.onpointerup = () => (input.turbo = false);
turboBtn.onpointerleave = () => (input.turbo = false);

const jumpBtn = document.getElementById('btn-jump');
jumpBtn.onpointerdown = () => {
  input.jumpPressed = true;
  input.jumpHeld = true;
};
jumpBtn.onpointerup = () => (input.jumpHeld = false);
jumpBtn.onpointerleave = () => (input.jumpHeld = false);

document.getElementById('btn-grab').onclick = () => {
  if (state.mode === 'explorer') openPhone('map');
  else input.grabPressed = true;
};
document.getElementById('btn-action2').onclick = () => {
  if (state.mode === 'explorer') openPhone('home');
  else input.actionPressed = true;
};
document.getElementById('btn-exit-arcade').onclick = exitMinigame;

function exitMinigame() {
  state.mode = 'explorer';
  state.arcadeSession = null;
  state.hospitalSession = null;
  state.churchSession = null;
  state.fj40Session = null;
  state.hardwareSession = null;
  state.hostelhomeSession = null;
  state.agroSession = null;
  state.restaurantSession = null;
  state.retorosaSession = null;
  state.mifotoSession = null;
  state.granlimonarSession = null;
  state.paragliderSession = null;
  state.tejoSession = null;
  state.clarinetSession = null;
  if (state.cropsGame) {
    state.cropsGame.stop();
    state.cropsGame = null;
  }
  musicEngine.setDucking(false);
  syncMinigameControlsUi('explorer');
}

// Desbloqueo automático de música colombiana tras primera interacción del usuario
const unlockAudioOnce = () => {
  musicEngine.unlock();
  musicEngine.setSeason(state.season);
  window.removeEventListener('pointerdown', unlockAudioOnce);
  window.removeEventListener('keydown', unlockAudioOnce);
};
window.addEventListener('pointerdown', unlockAudioOnce);
window.addEventListener('keydown', unlockAudioOnce);

const btnMusic = document.getElementById('btn-music');
if (btnMusic) {
  btnMusic.onclick = () => {
    musicEngine.unlock();
    const muted = musicEngine.toggleMute();
    btnMusic.textContent = muted ? '🔇' : '🔊';
    showToast(muted ? '🔇 Música silenciada' : `🎶 Sonando: ${musicEngine.getCurrentGenreLabel()}`);
  };
}

function showExitedGameScreen() {
  exitMinigame();
  dialogueModal.classList.add('hidden');
  phoneModal.classList.add('hidden');
  state.phoneOpen = false;
  state.introOpen = true;
  if (!musicEngine.muted) {
    musicEngine.toggleMute();
    if (btnMusic) btnMusic.textContent = '🔇';
  }

  // En app de escritorio PC (Electron), cerrar limpiamente
  try {
    if (window.roldaDesktop?.quit) {
      window.roldaDesktop.quit();
      return;
    }
  } catch {
    // fallback web
  }

  // En app nativa Android/iOS (Capacitor), cerrar la aplicación limpiamente
  try {
    if (window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.App?.exitApp) {
      window.Capacitor.Plugins.App.exitApp();
      return;
    }
  } catch {
    // fallback web
  }

  try {
    window.close();
  } catch {
    // los navegadores suelen bloquear window.close() en pestañas normales
  }

  const introEl = document.getElementById('intro-overlay');
  if (!introEl) return;
  const pName = String(state.playerProfile?.name || 'Luci')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  introEl.classList.remove('hidden', 'intro-closing');
  introEl.classList.add('intro-revealed');
  introEl.innerHTML = `
    <div class="intro-backdrop">
      <img src="./assets/intro_cover.jpg" alt="Rolda Retro Pixel Art" class="intro-cover-img" />
      <div class="intro-vignette"></div>
    </div>
    <div class="intro-content">
      <div class="intro-panel" style="max-width:480px;margin:0 auto;">
        <div style="font-size:42px;margin-bottom:6px;">👋</div>
        <h1 class="intro-title intro-title-sm">¡Hasta pronto, ${pName}!</h1>
        <p class="intro-subtitle" style="margin:8px 0 12px;line-height:1.55;">
          Tu partida en <strong>Rolda — Crónicas de Resiliencia</strong> quedó guardada con éxito.
          Ya puedes cerrar esta pestaña o ventana con tranquilidad.
        </p>
        <div class="intro-ready-actions">
          <button id="btn-reopen-menu" class="intro-start-btn">🏠 VOLVER AL MENÚ DE PARTIDAS</button>
        </div>
      </div>
    </div>
  `;
  const reopenBtn = introEl.querySelector('#btn-reopen-menu');
  if (reopenBtn) {
    reopenBtn.onclick = () => openStartMenu({ skipRevealDelay: true });
  }
}

// Celular Android del Jugador y Menú de Créditos/Donar
function openPhone(tab = 'home') {
  state.phoneTab = tab;
  state.phoneOpen = true;
  phoneModal.classList.remove('hidden');
  renderPhoneModal(
    phoneModal,
    state,
    () => updateHud(),
    () => {
      state.phoneOpen = false;
      phoneModal.classList.add('hidden');
    },
    (action) => {
      if (action === 'save') triggerAutosave();
      else if (action === 'saved_manual') {
        showToast('💾 Partida guardada manualmente con éxito.');
      } else if (action === 'return_to_menu') {
        triggerAutosave({ force: true });
        exitMinigame();
        openStartMenu({ skipRevealDelay: true });
      } else if (action === 'return_to_menu_no_save') {
        exitMinigame();
        openStartMenu({ skipRevealDelay: true });
      } else if (action === 'exit_game') {
        triggerAutosave({ force: true });
        showExitedGameScreen();
      }
    }
  );
}

document.getElementById('btn-phone').onclick = () => openPhone('home');
const btnCredits = document.getElementById('btn-credits');
if (btnCredits) {
  btnCredits.onclick = () => openPhone('credits');
}

function findNearbyTarget() {
  const { x, y } = state.player;
  const currentWorld = state.currentWorld || 'rolda_centro';

  // 0. Escombros en la calle (solo existen tras el terremoto)
  if (currentWorld === 'rolda_centro' && state.debrisList && state.debrisList.length > 0) {
    const deb = state.debrisList.find(
      (d) => !d.cleared && Math.hypot(x - (d.x + d.w / 2), y - (d.y + d.h / 2)) < 55
    );
    if (deb) return { type: 'debris', debris: deb };
  }

  // 0.5. Misterios
  if (currentWorld === 'rolda_centro' && state.mysteries) {
    const myst = state.mysteries.find(
      (m) => !m.solved && Math.hypot(x - m.x, y - m.y) < 55
    );
    if (myst) return { type: 'mystery', mystery: myst };
  }

  // 1. Portales / Puertas de cambio de mundo
  const portal = state.portals.find(
    (p) =>
      p.fromWorld === currentWorld &&
      x >= p.x - 30 &&
      x <= p.x + p.w + 30 &&
      y >= p.y - 30 &&
      y <= p.y + p.h + 30
  );
  if (portal) return { type: 'portal', portal };

  // 2. Cápsula del Tiempo en el Obelisco
  if (
    currentWorld === 'rolda_centro' &&
    !state.treasure.found &&
    Math.hypot(x - state.treasure.x, y - state.treasure.y) < 68
  ) {
    return { type: 'treasure' };
  }

  // 2.5. Motociclistas infractores (detener para dialogar sobre seguridad vial)
  if (currentWorld === 'rolda_centro' && state.vehicles) {
    const moto = state.vehicles.find(
      (v) => v.isInfractor && Math.hypot(x - v.x, y - v.y) < 92
    );
    if (moto) return { type: 'infractor_moto', vehicle: moto };
  }

  // 3. NPCs (Ciudadanos, Brigada Juvenil Colectiva, Parapentistas, Animales)
  const npc = state.npcs.find(
    (n) => (n.worldId || 'rolda_centro') === currentWorld && Math.hypot(x - n.x, y - n.y) < (n.isBrigade ? 88 : 76)
  );
  if (npc) return { type: 'npc', npc };

  // 4. Edificios interactivos
  const building = state.buildings.find(
    (b) =>
      !b.isHouseBlock &&
      (b.worldId || 'rolda_centro') === currentWorld &&
      x >= b.x - 32 &&
      x <= b.x + b.w + 32 &&
      y >= b.y - 32 &&
      y <= b.y + b.h + 32
  );
  if (building) return { type: 'building', building };
  return null;
}

function shuffleDialogueOptions(options) {
  const arr = options.map((opt, idx) => ({
    ...opt,
    id: opt.id != null ? String(opt.id) : `opt_${idx}`
  }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildInfractorDialogueNpc(v) {
  if (v.reformed) {
    return {
      id: v.id,
      vehicleId: v.id,
      name: v.riderName,
      role: 'Motociclista — Ahora conduce con casco, por su carril y con precaución',
      influence: 72,
      met: true,
      dialogues: [
        {
          id: `${v.id}_reformed`,
          conditions: {},
          text: '🏍️ ¡Gracias por el consejo, Luci! Ya me puse el casco, respeto el sentido de las calles (nada de andar en contravía), dejé de hacer "canguro" y respeto los límites. Cuidar la movilidad nos salva la vida a todos en Roldanillo.',
          options: []
        }
      ]
    };
  }

  return {
    id: v.id,
    vehicleId: v.id,
    name: v.riderName,
    role: 'Motociclista Infractor — Sin casco, en contravía y haciendo "canguro" (wheelie)',
    influence: 76,
    met: true,
    dialogues: [
      {
        id: `${v.id}_reckless`,
        conditions: {},
        text: '🏍️💨 ¡Ey, qué pasa Luci! Ando sin casco, en contravía, rápido y haciendo "canguro" porque aquí en Roldanillo no hay suficientes agentes de tránsito que controlen la movilidad. Como nadie multa ni vigila, nos metemos en contravía por cualquier calle sin temer por nuestra seguridad ni por la de los demás. ¿Qué nos vas a decir?',
        options: [
          {
            id: `${v.id}_safe`,
            label: 'Recomendarles usar casco, respetar el sentido de las vías (no ir en contravía), bajar la velocidad y dejar el "canguro": la vida no depende de que haya un agente mirando, y apoyar más pedagogía y agentes de tránsito en Rolda',
            conditions: {},
            kpiDelta: { movilidad: 8, sociedad: 8, resiliencia: 3 },
            setFlags: [`reformed_${v.id}`],
            worldAction: `reform_moto:${v.id}`,
            reply: '🪖 ¡Tienes razón, Luci! Ir en contravía y sin casco puede causar una tragedia aunque no haya agentes mirando. Me pongo el casco, respeto mi carril y bajo la velocidad.',
            socialPosts: [
              {
                author: 'Seguridad Vial Rolda',
                tag: 'Movilidad Segura',
                text: `🪖 ¡Excelente ejemplo! Luci convenció a ${v.riderName} de usar casco, dejar de andar en contravía y suspender los piques/"canguro" (+Movilidad, +Sociedad).`
              }
            ]
          },
          {
            id: `${v.id}_mild`,
            label: 'Pedirles solo que bajen un poco la velocidad en el parque central, sin insistir en el casco, la contravía ni el control vial',
            conditions: {},
            kpiDelta: { movilidad: 1.5, sociedad: 1 },
            setFlags: [`warned_${v.id}`],
            reply: 'Mmm bueno, frenamos un poquito en el parque, pero en las otras calles seguiremos en contravía y sin casco mientras no haya agentes.',
            socialPosts: [
              {
                author: 'Vecinos del Centro',
                tag: 'Movilidad',
                text: 'Un llamado suave no bastó: siguen las motos sin casco y en contravía poniendo en riesgo a peatones y familias.'
              }
            ]
          },
          {
            id: `${v.id}_bad`,
            label: 'Reírte de las maniobras y decirles que sin agentes de tránsito cada quien puede ir en contravía y hacer wheelie libremente',
            conditions: {},
            kpiDelta: { movilidad: -7, sociedad: -7 },
            setFlags: [`encouraged_${v.id}`],
            reply: '¡Esooo! ¡En contravía y a toda por todo Roldanillo! — Los vecinos reclaman indignados por el peligro en las vías (-Movilidad, -Sociedad).',
            socialPosts: [
              {
                author: 'Red Ciudadana Rolda',
                tag: 'Alerta Vial',
                text: '🚨 Grave imprudencia: validar motos sin casco, en contravía y sin control de tránsito deteriora la movilidad y la convivencia social.'
              }
            ]
          }
        ]
      }
    ]
  };
}

function openNpcDialogue(npc) {
  state.activeDialogueNpc = npc;
  if (!npc.met && !npc.isAnimal) {
    npc.met = true;
    const introPost = state.quakeOccurred ? npc.socialPostPost : npc.socialPostPre;
    if (introPost) {
      state.socialFeed.push({
        author: npc.flag ? `${npc.name} ${npc.flag}` : npc.name,
        tag: npc.isParaglider ? `Parapente ${npc.flightStyle || ''}` : npc.role.split('—')[0].trim(),
        text: personalizeText(introPost, state.playerProfile)
      });
    }
    showToast(`📇 ${npc.name} agregado a Contactos de tu Android`);
    triggerAutosave();
  }

  const cred = computeCredibility(state.kpis);
  const resolved = resolveNpcDialogue(npc, state);
  const localized = translateNpcContent(npc, resolved, state);
  // Orden ALEATORIO en cada conversación para que la mejor respuesta nunca esté siempre primera
  const shuffledOptions = shuffleDialogueOptions(localized.options || []);
  const dlgRole = personalizeText(localized.role || '', state.playerProfile);
  const dlgText = personalizeText(localized.text || '', state.playerProfile);

  dialogueModal.classList.remove('hidden');

  const metaExtra = npc.isParaglider
    ? `<span class="badge">${npc.flag || '🪂'} ${npc.nationality} • ${npc.flightStyle} • ${npc.gender === 'M' ? '♂️' : '♀️'}</span>`
    : `<span class="badge">${t('lbl_influence')} ${npc.influence || 50}% • ${t('credibility')} ${cred}%</span>`;

  const optionsHtml =
    shuffledOptions.length > 0
      ? shuffledOptions
          .map(
            (opt) =>
              `<button class="opt-btn ${opt.available ? '' : 'disabled'}" data-opt="${opt.id}" ${
                opt.available ? '' : 'disabled'
              }>${personalizeText(opt.label || opt.text || '', state.playerProfile)}${opt.available ? '' : ` (${opt.hint})`}</button>`
          )
          .join('')
      : `<button class="opt-btn" id="close-dlg-ok">${t('btn_continue')}</button>`;

  dialogueModal.innerHTML = `
    <div class="dlg-box">
      <div class="dlg-head">
        <strong>${npc.name}</strong>
        ${metaExtra}
      </div>
      <p class="dlg-role muted">${dlgRole}</p>
      <p class="dlg-prompt" style="white-space:pre-line;">${dlgText}</p>
      <div class="dlg-opts">${optionsHtml}</div>
      <button id="close-dlg-x" class="btn-small">${t('btn_close')}</button>
    </div>
  `;

  const closeDlg = () => {
    state.activeDialogueNpc = null;
    dialogueModal.classList.add('hidden');
  };

  dialogueModal.querySelector('#close-dlg-x').onclick = closeDlg;
  const okBtn = dialogueModal.querySelector('#close-dlg-ok');
  if (okBtn) okBtn.onclick = closeDlg;

  dialogueModal.querySelectorAll('[data-opt]').forEach((btn) => {
    btn.onclick = () => {
      const opt = shuffledOptions.find((o) => o.id === btn.dataset.opt);
      if (!opt || !opt.available) return;
      const result = applyDialogueChoice(npc, opt, state);
      if (opt.worldAction && opt.worldAction.startsWith('reform_moto:')) {
        const motoId = opt.worldAction.split(':')[1];
        const moto = (state.vehicles || []).find((m) => m.id === motoId);
        if (moto) {
          moto.reformed = true;
          moto.contravia = false;
          moto.wheelieActive = false;
        }
      }
      updateHud();
      triggerAutosave();
      closeDlg();
      if (opt.worldAction === 'start_reto_rosa') {
        const plazaB = state.buildings.find((b) => b.id === 'plaza') || null;
        launchRetoRosaMinigame(plazaB);
        return;
      }
      showToast(opt.reply || result.reply);
    };
  });
}

function showWorldConstructionModal(worldMeta) {
  dialogueModal.classList.remove('hidden');
  const worldName = worldMeta?.name || 'Mundo Exterior';
  dialogueModal.innerHTML = `
    <div class="dlg-box" style="max-width:490px;border-color:#f59e0b;">
      <div class="dlg-head">
        <strong>🚧 Mundo en Construcción</strong>
        <span class="badge" style="background:#f59e0b;color:#111;font-weight:800;">En Desarrollo</span>
      </div>
      <p style="margin:6px 0 8px;font-size:14px;font-weight:800;color:#ffd166;">🌍 ${worldName}</p>
      <div style="font-size:13px;line-height:1.6;color:#e2e8f0;margin-bottom:12px;">
        <p style="margin:0 0 8px;">
          ¡Gracias por aventurarte más allá del casco urbano de Roldanillo! Estos mundos exteriores se encuentran actualmente <strong>en construcción</strong> y ya puedes recorrerlos como adelanto mientras seguimos diseñando nuevas misiones, personajes, paisajes y minijuegos exclusivos.
        </p>
        <p style="margin:0;padding:9px 11px;border-radius:8px;background:rgba(245,158,11,0.14);border-left:3px solid #f59e0b;color:#fef3c7;">
          💛 <strong>Rolda — Crónicas de Resiliencia</strong> es un proyecto cultural y educativo gratuito. Su crecimiento y el desarrollo de estos nuevos mundos dependen directamente del respaldo y las <strong>donaciones solidarias de la comunidad</strong> a través de la <strong>Fundación "I LOVE ROLDA"</strong>. ¡Tu apoyo hace posible seguir construyendo este sueño juntos!
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="world-wip-donate" class="btn" style="flex:1;min-width:170px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#111;font-weight:800;padding:10px;">
          💛 Ver Cómo Donar / Apoyar
        </button>
        <button id="world-wip-ok" class="btn" style="flex:1;min-width:150px;background:#10b981;color:#0f172a;font-weight:800;padding:10px;">
          🌍 Seguir Explorando
        </button>
      </div>
    </div>
  `;

  dialogueModal.querySelector('#world-wip-ok').onclick = () => {
    dialogueModal.classList.add('hidden');
  };
  dialogueModal.querySelector('#world-wip-donate').onclick = () => {
    dialogueModal.classList.add('hidden');
    openPhone('credits');
  };
}

function switchWorld(portal) {
  state.currentWorld = portal.toWorld;
  state.player.x = portal.spawnX;
  state.player.y = portal.spawnY;
  const worldMeta = state.worldsMeta[portal.toWorld] || EXTERIOR_WORLDS[portal.toWorld] || { name: portal.toWorld };
  triggerAutosave();
  showToast(`🌍 Has entrado a: ${worldMeta.name}`);
  if (portal.toWorld !== 'rolda_centro') {
    showWorldConstructionModal(worldMeta);
  }
}

function getCurrentSimYear() {
  return 1 + Math.floor((state.seasonsPassed || 0) / SEASONS.length);
}

function launchRetoRosaMinigame(building) {
  const curYear = getCurrentSimYear();
  if ((state.retoRosaLastYear || 0) >= curYear) {
    showToast(`🎗️ Ya corriste EL RETO ROSA del Año ${curYear} en el Parque San Sebastián. ¡La próxima edición anual abre en el Año ${curYear + 1} (al completar un ciclo de temporadas)!`);
    return;
  }
  showMinigameInstructions(
    dialogueModal,
    {
      title: 'EL RETO ROSA — Carrera Solidaria Anual (Parque San Sebastián)',
      icon: '🎗️',
      goal: 'Carrera sin fines de lucro organizada por Juliana en apoyo a mujeres con cáncer. Recorre las calles de Roldanillo esquivando otros corredores, baches y escombros. Sincroniza el botón de acción justo cuando el pulso cruce la zona ROSA para optimizar paso y respiración, aumentar tu velocidad y subir al Podio (🥇 Oro, 🥈 Plata o 🥉 Bronce).',
      controls: '↑/↓ (W/S) cambiar de carril • →/← (D/A) acelerar/desacelerar • Espacio / E / F / Acción sincronizar ritmo paso-respiración.'
    },
    () => {
      state.mode = 'retorosa';
      state.retorosaSession = createRetoRosaSession(building, curYear);
      arcadeControls.classList.remove('hidden');
      interactBtn.classList.add('hidden');
    }
  );
}

function launchParagliderMinigame(building) {
  showMinigameInstructions(
    dialogueModal,
    {
      title: 'Voladero Aguapanela — Vuelo en Parapente',
      icon: '✈️',
      goal: 'Planea desde la montaña, aprovecha las corrientes térmicas (☀️), cruza los anillos y al final sortea la línea de CABLES ELÉCTRICOS (por encima o por debajo; si los tocas pierdes de inmediato) antes de aterrizar en la Diana Oficial.',
      controls: 'Flechas o WASD / Joystick para controlar altura y velocidad • Espacio para impulso en térmica.'
    },
    () => {
      state.mode = 'paraglider';
      state.paragliderSession = createParagliderSession(building);
      arcadeControls.classList.remove('hidden');
      interactBtn.classList.add('hidden');
    }
  );
}

function awardBuildingMinigameWin(b, customDelta, toastMsg, socialTag = 'Reconstrucción') {
  const hitRes = recordBuildingRepairHit(state.buildings, b.id);
  const maxH = hitRes ? hitRes.maxHits : (b.maxRepairHits || 3);
  const delta = customDelta || { [b.sector || 'resiliencia']: 8, resiliencia: 6, sociedad: 4 };
  state.kpis = applyKpiDelta(state.kpis, delta, state.season);
  state.seasonTimer = Math.max(15, state.seasonTimer - 30);
  state.socialFeed.push({
    author: b.name,
    tag: socialTag,
    text: personalizeText(
      `¡Luci completó una jornada de mejora en ${b.name}! Avance: ${hitRes ? hitRes.hits : 1}/${maxH}.`,
      state.playerProfile
    )
  });
  updateHud();
  triggerAutosave();
  showToast(toastMsg || `🏆 ¡Acierto en ${b.name}! Progreso: ${hitRes ? hitRes.hits : 1}/${maxH} (${hitRes ? hitRes.percent : 100}%)`);
}

function resolveCustomMinigameType(b) {
  if (b.id === 'museo' || b.kind === 'museum') return 'museum';
  if (b.id === 'universidad' || b.kind === 'university') return 'engineering';
  if (b.id === 'jardin_infantil' || b.kind === 'kindergarten') return 'kindergarten';
  if (b.id === 'ancianato' || b.kind === 'nursing_home') return 'nursing_home';
  if (b.id === 'mercado' || b.kind === 'market') return 'market';
  if (b.id === 'alcaldia') return 'civic_coe';
  if (b.id === 'comercio_tec' || b.kind === 'tech_commerce') return 'celltech';
  if (b.id === 'estadio' || b.kind === 'stadium') return 'stadium';
  if (b.id === 'combustibles_industria' || b.kind === 'industry') return 'fuel_barrels';
  if (b.id === 'cementerio' || b.kind === 'cemetery') return 'cemetery';
  if (b.id === 'bocatoma_rio' || b.id === 'estacion_reserva') return 'river_eco';
  return null;
}

function handleInteract() {
  const target = findNearbyTarget();
  if (!target) return;

  // 1. Limpieza de escombros manual
  if (target.type === 'debris') {
    target.debris.cleared = true;
    state.kpis = applyKpiDelta(state.kpis, { movilidad: 4, medioAmbiente: 2.5, resiliencia: 1.5 }, state.season);
    state.seasonTimer = Math.max(15, state.seasonTimer - 15);
    updateHud();
    triggerAutosave();
    showToast('🧹 ¡Escombros retirados por Luci! (+Movilidad, +Ambiente)');
    return;
  }

  // 2. Misterios históricos
  if (target.type === 'mystery') {
    const m = target.mystery;
    m.solved = true;
    state.kpis = applyKpiDelta(state.kpis, m.solutionReward.kpiDelta, state.season);
    state.seasonTimer = Math.max(15, state.seasonTimer - 25);
    updateHud();
    if (m.id === 'misterio_tunel_ermita') {
      state.player.x = 1350;
      state.player.y = 2520;
      showToast('🗝️ ¡Túnel Colonial Secreto! Has cruzado bajo tierra desde La Ermita hasta el Obelisco.');
    } else {
      showToast(`📜 ¡Misterio Resuelto! ${m.solutionReward.title}`);
    }
    triggerAutosave();
    return;
  }

  // 3. Portales
  if (target.type === 'portal') {
    switchWorld(target.portal);
    return;
  }

  // 4. Cápsula del Tiempo
  if (target.type === 'treasure') {
    state.treasure.found = true;
    state.cheatUnlocked = true;
    state.cheatActive = true;
    state.kpis = applyKpiDelta(state.kpis, { resiliencia: 10, turismo: 12, educacion: 8 }, state.season);
    state.socialFeed.push({
      author: 'Crónica 450 Años',
      tag: 'Secreto',
      text: personalizeText(
        '¡Luci halló la Cápsula del Tiempo en el Obelisco del Parque de los Poetas! Truco Turbo activado.',
        state.playerProfile
      )
    });
    updateHud();
    triggerAutosave();
    showToast('⏳ ¡Cápsula del Tiempo (450 años) abierta! Truco Turbo desbloqueado.');
    return;
  }

  // 4.5. Motociclistas infractores (detener para dialogar)
  if (target.type === 'infractor_moto') {
    openNpcDialogue(buildInfractorDialogueNpc(target.vehicle));
    return;
  }

  // 5. NPCs
  if (target.type === 'npc') {
    openNpcDialogue(target.npc);
    return;
  }

  // 6. Edificios y Minijuegos (Todos con pantalla previa de instrucciones)
  if (target.type === 'building') {
    const b = target.building;

    // A0. Estación de Policía -> Entrega de la Caja Misteriosa del Cementerio
    if (b.id === 'estacion_policia' || b.kind === 'police') {
      if (state.carryingMysteryBox) {
        state.carryingMysteryBox = false;
        state.mysteryBoxDelivered = true;
        state.storyFlags.cemetery_mystery_box_delivered = true;
        state.kpis = applyKpiDelta(state.kpis, { sociedad: 12, resiliencia: 10, turismo: 8 }, state.season);
        state.socialFeed.push({
          author: 'Estación de Policía Roldanillo',
          tag: 'Misterio Oficial',
          text: '🚔📦 ¡Luci entregó la enigmática Caja Misteriosa hallada tras el muro caído del Cementerio! Su intrigante contenido quedó bajo custodia e investigación.'
        });
        updateHud();
        showToast('🚔📦 ¡Caja Misteriosa entregada a la Policía! Su intrigante contenido queda bajo investigación (+Sociedad, +Resiliencia, +Turismo).');
      } else {
        showToast('🚔 Estación de Policía de Roldanillo: velando por la seguridad del pueblo.');
      }
      return;
    }

    // A. Voladero Aguapanela -> Parapente
    if (b.kind === 'paragliding') {
      launchParagliderMinigame(b);
      return;
    }

    // A2. Parque de los Poetas / Obelisco -> Conducir Toyota FJ40 Rojo al Voladero Aguapanela (1 viaje largo)
    if (b.id === 'poetas' || b.kind === 'obelisk') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'Parque del Obelisco — Toyota FJ40 Rojo a Aguapanela',
          icon: '🚙',
          goal: '1) Invita a 5 parapentistas cercanos al Obelisco para abordar tu Toyota FJ40 rojo. 2) Conduce por Roldanillo hasta la Salida al Voladero Aguapanela esquivando escombros, baches, otros vehículos, peatones y animales (máximo 5 daños o pierdes). Al llegar sales automáticamente sumando Turismo y Movilidad.',
          controls: 'Flechas / WASD / Joystick para caminar y conducir • E, Espacio o botón Agarrar para invitar parapentistas • Shift / Turbo para acelerar.'
        },
        () => {
          state.mode = 'fj40';
          state.fj40Session = createFj40Session(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // B. Hospital San Antonio -> Traslado en Camilla (4 puertas: Urgencias, Imágenes, Pediatría, Cirugía)
    if (b.id === 'hospital' || b.kind === 'hospital') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'Hospital San Antonio — Traslado en Camilla',
          icon: '🏥',
          goal: 'Agarra la camilla desde la ambulancia, sortea obstáculos médicos y pacientes en los pasillos y traslada 3 enfermos a su puerta correcta: Urgencias, Imágenes, Pediatría o Cirugía.',
          controls: 'Flechas / WASD / Joystick para moverte • E, Espacio o botón Agarrar para sujetar/soltar la camilla • Shift para Turbo.'
        },
        () => {
          state.mode = 'hospital';
          state.hospitalSession = createHospitalSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // C. Las 3 Iglesias (La Ermita, San Sebastián, La Trinidad) -> Diezmos en 3 Urnas antes de las Campanas
    if (b.kind === 'ermita' || b.kind === 'sanchebas' || b.kind === 'dospinos') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Recolección de Diezmos`,
          icon: '⛪',
          goal: 'Recoge los diezmos de los feligreses y llena en orden las 3 urnas: 1) Urna Grande (Vaticano), 2) Urna Mediana (Arquidiócesis) y 3) Urna Pequeña (Parroquia, donde los diezmos ya empiezan a escasear). ¡Corre antes de que suenen las campanas!',
          controls: 'Flechas / WASD / Joystick para moverte entre las bancas • Shift / botón Turbo para correr más rápido.'
        },
        () => {
          state.mode = 'church';
          state.churchSession = createChurchSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // D. Centros Deportivos -> Tejo (con introducción cultural como Deporte Nacional poco conocido por turistas)
    if (b.kind === 'sports') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'Centros Deportivos — Torneo de Tejo (Deporte Nacional)',
          icon: '💥',
          goal: 'El tejo es el Deporte Nacional de Colombia, una tradición ancestral muisca aún muy poco conocida entre los turistas. Ajusta ángulo y potencia para lanzar el tejo a la caja de greda y lograr mechas, embocinadas o moñonas.',
          controls: 'Flechas / WASD / Stick para apuntar • Espacio / Botón A o tocar la cancha para lanzar.'
        },
        () => {
          state.mode = 'tejo';
          state.tejoSession = createTejoSession(b);
          syncMinigameControlsUi('tejo');
        }
      );
      return;
    }

    // D2. Comercio y Restaurantes -> Minijuego Full-Screen Dinámico de Cocina y Salón Gastronómico
    if (b.id === 'restaurantes_norte') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Cocina Abierta y Salón Gastronómico`,
          icon: '🍽️',
          goal: 'Cocina y sirve 8 mesas de comensales locales y turistas internacionales junto a la Chef Doña Alba: prepara Chuleta Valluna, Sancocho, Aborrajados, Cholado y Café Rolda (puedes llevar 2 platos en bandeja) antes de que se pierda la paciencia.',
          controls: 'Toca directamente cualquier estación o mesa, o camina con WASD/Joystick/Mando • A/X cocinar y servir • B Turbo • Y vaciar bandeja.'
        },
        () => {
          state.mode = 'restaurant';
          state.restaurantSession = createRestaurantSession(b);
          syncMinigameControlsUi('restaurant');
        }
      );
      return;
    }

    // E. Casa de la Cultura -> Clarinete con la Banda Sinfónica (Director alto y 4 flechas)
    if (b.kind === 'cultura') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'Casa de la Cultura — Clarinete y Banda Sinfónica',
          icon: '🎵',
          goal: 'Sigue la batuta del Director y toca la melodía de la temporada junto a la Banda Sinfónica Municipal (en Diciembre suena "Feliz Navidad").',
          controls: 'Usa SOLO las 4 flechas de dirección (↑ → ↓ ←) según la línea o espacio del pentagrama cuando la nota cruce la línea dorada.'
        },
        () => {
          musicEngine.setDucking(true);
          state.mode = 'clarinet';
          state.clarinetSession = createClarinetSession(b, state.season);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // F. Granja y Cultivos -> Cultivos N-P-K (Fruto vs Gramíneas + Toxicidad)
    if (b.id === 'granja_campesina' || b.id === 'granja' || b.kind === 'farm' || b.kind === 'crops' || b.minigame === 'crops') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Nutrición de Cultivos N-P-K`,
          icon: '🌱',
          goal: 'El orden agronómico SÍ importa: elige libremente N (Nitrógeno), P (Fósforo) o K (Potasio) según la fase biológica del cultivo. Si te equivocas de orden o te excedes, la planta mostrará síntomas visuales reales de deficiencia (hojas amarillas, moradas o bordes secos) o toxicidad por exceso.',
          controls: 'Haz clic o toca los sacos N, P o K (o teclas 1/N, 2/P, 3/K).'
        },
        () => {
          state.mode = 'crops';
          state.cropsGame = new CropsGame(canvas, ctx, (res) => {
            if (res.success) {
              awardBuildingMinigameWin(b, { economia: 10, medioAmbiente: 9, resiliencia: 7 }, null, 'Agroecología');
            }
            exitMinigame();
          });
          state.cropsGame.start();
          arcadeControls.classList.add('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // F2. Ferretería -> Arcade de Tejas Largas y Varillas de Hierro al Camión con Inflación y Presupuesto
    if (b.id === 'alimentos_construccion' || b.kind === 'hardware') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'Ferretería — Carga del Camión antes de la Inflación',
          icon: '🛠️',
          goal: 'Transporta TEJAS LARGAS y VARILLAS DE HIERRO desde los estantes al camión repartidor esquivando obstáculos y personas. Los precios suben con el tiempo y descuentan del presupuesto del camión: ¡llena MÁS DEL 50% antes de que se acabe el tiempo o el presupuesto!',
          controls: 'Flechas / WASD / Joystick mover • Shift Turbo • E / Espacio / Agarrar recoger en estante (entrega automática en el camión).'
        },
        () => {
          state.mode = 'hardware';
          state.hardwareSession = createHardwareSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // F3. Hostel Home -> Minijuego Arcade Insignia de 2 Pisos en 3 Turnos Progresivos
    if (b.id === 'hostal_blanco' || b.kind === 'white_hostel' || b.id === 'hospedaje_oeste') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Arcade de Hospitalidad Internacional`,
          icon: '🏨',
          goal: 'Atiende a 12 pilotos internacionales en 3 turnos (Mañana, Mediodía y Tarde) en los 2 pisos de Hostel Home: recoge abajo el pedido iluminado (🥗 Saludable, ☕ Café, 🗺️ Tour, 📘 Guía en su idioma o 🗣️ Traductor a Español — solo para extranjeros que no hablan español), llévalo al huésped con el aro verde y silencia el parlante del 2° piso (🤫) cuando esté alto.',
          controls: 'Flechas / WASD / Joystick (usa la escalera central) • Shift Turbo • E / Espacio / Agarrar (o detente en la estación) para recoger • Si te equivocas, pulsa E / F / Agarrar-Soltar en cualquier lugar para soltar el objeto o cámbialo en otra estación.'
        },
        () => {
          state.mode = 'hostelhome';
          state.hostelhomeSession = createHostelHomeSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // F4. Agroinsumos (Comercio Varios) -> Almacén Interactivo 2D con Personajes Campesinos y Mostrador
    if (b.id === 'bancos_centro') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Almacén de Insumos Agrícolas y Pecuarios`,
          icon: '🌾',
          goal: 'Recorre el almacén atendiendo a 5 productores de las veredas La Tulia, La Montañuela y El Hobo: lleva sus insumos Pecuarios y Agrícolas al mostrador, repón estantes vacíos y entrega la devuelta exacta en caja.',
          controls: 'Flechas / WASD / Joystick o haz clic/toca directamente un estante y el mostrador • E / Espacio recoger o devolver • F soltar • En caja: toca la devuelta o teclas 1, 2, 3.'
        },
        () => {
          state.mode = 'agro';
          state.agroSession = createAgroSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // F5. Parque San Sebastián (Parque Central) -> Evento Anual "EL RETO ROSA"
    if (b.id === 'plaza') {
      launchRetoRosaMinigame(b);
      return;
    }

    // F6. Barbería de Jersson Murci -> Sin daños ni minijuego
    if (b.id === 'barberia' || b.kind === 'barberia') {
      showToast('💈 Barbería de Jersson Murci: intacta y abierta para un buen corte en el centro de Roldanillo.');
      return;
    }

    // F7. Mi Foto (Mario) -> Fotografía profesional (ISO, Apertura, Exposición en 3 escenarios — 1 victoria repara)
    if (b.id === 'mi_foto' || b.kind === 'mifoto') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'Mi Foto — Estudio Fotográfico y Tecnología de Mario',
          icon: '📷',
          goal: 'Ajusta Sensibilidad ISO, Apertura (f/) y Exposición/Velocidad en 3 escenarios distintos (cada entrada rota nuevas sesiones con 6 escenarios en total: Documento, Fiesta Grupal, Paisaje, Parapente Acrobático, La Ermita Nocturna y Macro de Colibrí). ¡Solo necesitas ganarlo UNA vez para reparar Mi Foto!',
          controls: 'Haz clic/toca los botones − / + y 📸 TOMAR FOTO, o usa ↑/↓ para cambiar parámetro, ←/→ para ajustar y Espacio/E para disparar.'
        },
        () => {
          state.mode = 'mifoto';
          state.mifotoSession = createMiFotoSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // F8. JVC El Gran Limonar -> Minijuego Arcade en Campo Abierto (Tuberías y Pavimentación Comunitaria)
    if (b.id === 'jvc_gran_limonar' || b.kind === 'jvc_limonar') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'JVC El Gran Limonar — Autoconstrucción Comunitaria',
          icon: '🏘️',
          goal: 'Ayuda a Doña Myriam y a las familias en este barrio nuevo en campo abierto: Fase 1) Traslada 4 tramos de tubería desde el acopio izquierdo hacia la zanja norte; Fase 2) Traslada 4 bloques de concreto desde la derecha para pavimentar la vía comunitaria. ¡Esquiva o salta carretillas, charcos de lodo y gravilla!',
          controls: 'Flechas / WASD / Joystick mover • Shift Turbo • Espacio saltar charcos y carretillas • E / Agarrar soltar material.'
        },
        () => {
          state.mode = 'granlimonar';
          state.granlimonarSession = createGranLimonarSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
      return;
    }

    // G. Minijuegos Personalizados por Edificio (Museo Rayo, CellTech, Alcaldía, Combustibles, Cementerio, etc.)
    const customType = resolveCustomMinigameType(b);
    if (customType) {
      launchCustomMinigame(customType, dialogueModal, b, (res) => {
        if (res && res.won) {
          if (res.bonusMysteryBox && !state.mysteryBoxDelivered) {
            state.carryingMysteryBox = true;
            state.storyFlags.cemetery_wall_collapsed = true;
            state.socialFeed.push({
              author: 'Crónica Misteriosa',
              tag: 'Cementerio',
              text: '🧱📦 ¡En tiempo récord cayó un muro del Cementerio revelando una Caja Misteriosa! Luci la lleva hacia la Estación de Policía.'
            });
            awardBuildingMinigameWin(
              b,
              { sociedad: 10, resiliencia: 6, turismo: 8 },
              '📦✨ ¡BONUS RÉCORD! Cayó un muro del Cementerio: lleva la Caja Misteriosa a la Estación de Policía 🚔',
              'Misterio del Cementerio'
            );
          } else {
            awardBuildingMinigameWin(b, { [b.sector || 'resiliencia']: 9, resiliencia: 6, sociedad: 5 }, null, 'Gestión Rolda');
          }
        }
      });
      return;
    }

    // H. Universidad Edificio Republicano (reparación profunda 5/5) + Parques + Edificios personalizados del Dev Studio -> Arcade de Obra Largo (1600px)
    if (b.status === 'destruido' || b.status === 'averiado' || b.kind === 'university_republican') {
      const deepNote = b.kind === 'university_republican'
        ? 'Edificio histórico republicano: requiere una restauración más profunda (5 fases completas).'
        : 'Cada entrega completa aporta ⅓ de reparación.';
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Arcade de Obra`,
          icon: '🔨',
          goal: `Recorre el interior de la obra (desplazamiento lateral amplio), recoge las 3 cajas de materiales y llévalas a la zona verde de entrega esquivando cables eléctricos, ladrillos que caen y fugas de vapor.`,
          controls: 'Flechas/WASD mover • Espacio saltar • Shift turbo • E/Ctrl/X agarrar o soltar caja • F neutralizar chispa eléctrica • C agacharse.',
          tip: deepNote
        },
        () => {
          state.mode = 'arcade';
          state.arcadeSession = createArcadeSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
        }
      );
    } else {
      showToast(`${b.name}: ${t('building_' + (b.status || 'intacto'))}`);
    }
  }
}

interactBtn.onclick = handleInteract;

// Bucle principal del juego (protegido contra pausas de pestaña, mutaciones DOM redundantes y errores transitorios)
let lastTime = performance.now();
let lastMinimapRender = 0;
let lastHudFaded = false;
let lastInteractDisabled = true;
let lastInteractLabel = '';
let lastLoopErrLog = 0;

function loop(now) {
  requestAnimationFrame(loop);

  // Pausar simulación y renderizado si la pestaña está en segundo plano
  if (document.hidden) {
    lastTime = now;
    return;
  }

  try {
    const dt = Math.max(0, Math.min(0.1, (now - lastTime) / 1000));
    lastTime = now;
    state.elapsed += dt;
    // 1 día simulado ≈ 48 segundos reales -> 3–4 días simulados ≈ 2.4–3.2 min de juego
    state.simulatedSeconds += dt * 1800;
    state.simDay = 1 + Math.floor(state.simulatedSeconds / 86400);

    if (state.socialFeed.length > 120) {
      state.socialFeed.splice(0, state.socialFeed.length - 120);
    }

    if (state.shakeTimer > 0) {
      state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    }

    // Autoguardado periódico cada 25 segundos durante la partida activa
    if (!state.introOpen) {
      state.autosaveTimer -= dt;
      if (state.autosaveTimer <= 0) {
        state.autosaveTimer = 25;
        triggerAutosave();
      }
    }

    // Atenuar suavemente el HUD superior SOLO cuando cambia el estado (sin mutar DOM cada frame)
    if (topHudEl) {
      const shouldFade =
        state.mode === 'explorer' &&
        !state.introOpen &&
        !state.phoneOpen &&
        !state.kpisExpanded &&
        dialogueModal.classList.contains('hidden') &&
        state.playerScreenRatioY < 0.28;
      if (shouldFade !== lastHudFaded) {
        lastHudFaded = shouldFade;
        topHudEl.classList.toggle('hud-faded', shouldFade);
      }
    }

  // Avance automático de temporadas (300s base, ~180s con actividad del jugador)
  if (!state.introOpen) {
    state.seasonTimer -= dt;
    if (state.seasonTimer <= 0) {
      state.seasonTimer = 300;
      const curIdx = SEASONS.indexOf(state.season);
      const nextSeason = SEASONS[(curIdx + 1) % SEASONS.length];
      setSeason(nextSeason, { triggerProgression: true });
      showToast(`📅 ¡Ha comenzado la temporada: ${t('season_' + nextSeason)}!`);
    }
  }

  // Impacto negativo en Movilidad y Sociedad mientras haya motociclistas infractores sin casco, en contravía y haciendo "canguro"
  if (!state.introOpen && state.mode === 'explorer' && (state.currentWorld || 'rolda_centro') === 'rolda_centro') {
    const activeInfractores = (state.vehicles || []).filter((v) => v.isInfractor && !v.reformed);
    if (activeInfractores.length > 0) {
      state.infractorPenaltyTimer -= dt;
      if (state.infractorPenaltyTimer <= 0) {
        state.infractorPenaltyTimer = 72;
        state.kpis = applyKpiDelta(state.kpis, { movilidad: -1, sociedad: -1 }, state.season);
        state.socialFeed.push({
          author: 'Observatorio Vial Rolda',
          tag: 'Infracción Moto',
          text: '⚠️ Motociclistas sin casco, en contravía y haciendo "canguro" aprovechan la falta de agentes de tránsito (-Movilidad, -Sociedad). ¡Deténlos para dialogar!'
        });
        updateHud();
        showToast('⚠️ Motos sin casco y en contravía en Rolda (-Movilidad, -Sociedad). ¡Acércate para hablar!');
      }
    }
  }

  // 1. Terremoto automático (Magnitud 7.5) dentro de los primeros 2 minutos de juego (solo tras pasar la pantalla de inicio)
  if (!state.introOpen && !state.quakeOccurred && state.mode === 'explorer') {
    state.autoQuakeTimer -= dt;
    if (!state.quakeWarned && state.autoQuakeTimer <= 10 && state.autoQuakeTimer > 0) {
      state.quakeWarned = true;
      state.shakeIntensity = 4;
      state.shakeTimer = 0.6;
      showToast('⚠️ Se percibe un leve zumbido subterráneo en Roldanillo...');
    }
    if (state.autoQuakeTimer <= 0) {
      triggerMainEarthquake();
    }
  }

  // 2. Réplicas sísmicas automáticas a los 5, 4, 3 y 2 minutos (escombros cada vez menores)
  if (
    state.quakeOccurred &&
    state.aftershockMagnitude >= 3.0 &&
    Number.isFinite(state.aftershockCountdown)
  ) {
    state.aftershockCountdown -= dt;
    if (state.aftershockCountdown <= 0 && state.mode === 'explorer') {
      triggerAftershock();
    }
  }

  // 3. Lectura de Control Externo (Web Gamepad API)
  const gp = gamepadManager.poll();
  if (gp.connected) {
    if (gp.phonePressed) {
      if (state.phoneOpen) {
        state.phoneOpen = false;
        phoneModal.classList.add('hidden');
      } else if (state.mode === 'explorer') {
        openPhone('home');
      }
    }
    if (gp.exitPressed && state.mode !== 'explorer') {
      exitMinigame();
    }
    if (gp.interactPressed && state.mode === 'explorer' && !state.phoneOpen && dialogueModal.classList.contains('hidden')) {
      handleInteract();
    }
    if (gp.jumpPressed) input.jumpPressed = true;
    if (gp.grabPressed) input.grabPressed = true;
    if (gp.actionPressed) input.actionPressed = true;
  }

  // Automatización de la Brigada Juvenil Colectiva (activa vs pasiva)
  if (state.quakeOccurred && state.debrisList.some((d) => !d.cleared)) {
    state.cuadrillaTimer += dt;
    const brigadeInterval = state.cuadrillaActive ? 8.5 : 44.0;
    if (state.cuadrillaTimer >= brigadeInterval) {
      state.cuadrillaTimer = 0;
      const brigadeNpc = state.npcs.find((n) => n.isBrigade);
      const unclearedList = state.debrisList.filter((d) => !d.cleared);
      if (unclearedList.length > 0) {
        // Limpia el escombro más cercano al grupo de la Brigada Juvenil
        const targetDeb = brigadeNpc
          ? unclearedList.reduce((best, cur) =>
              Math.hypot(cur.x - brigadeNpc.x, cur.y - brigadeNpc.y) <
              Math.hypot(best.x - brigadeNpc.x, best.y - brigadeNpc.y)
                ? cur
                : best
            )
          : unclearedList[0];
        targetDeb.cleared = true;
        const delta =
          state.brigadeMode === 'vecinos'
            ? { sociedad: 3.0, resiliencia: 2.2, movilidad: 1.8 }
            : state.brigadeMode === 'reciclaje'
            ? { medioAmbiente: 3.4, movilidad: 2.2, economia: 1.5 }
            : { movilidad: 3.5, medioAmbiente: 1.8, resiliencia: 1.2 };
        state.kpis = applyKpiDelta(state.kpis, delta, state.season);
        if (state.cuadrillaActive) {
          showToast('👷 Brigada Juvenil (Mateo, Sofía y Camilo) despejó un montículo de escombros.');
        }
        updateHud();
      }
    }
  }

  if (state.mode !== lastSyncedMode) {
    syncMinigameControlsUi(state.mode);
  }

  // Controles de teclado + joystick táctil + control externo (Gamepad)
  let kx = 0;
  let ky = 0;
  if (keys.has('a') || keys.has('arrowleft')) kx -= 1;
  if (keys.has('d') || keys.has('arrowright')) kx += 1;
  if (keys.has('w') || keys.has('arrowup')) ky -= 1;
  if (keys.has('s') || keys.has('arrowdown')) ky += 1;
  const moveX = kx !== 0 ? kx : Math.abs(gp.x) > 0.1 ? gp.x : input.x;
  const moveY = ky !== 0 ? ky : Math.abs(gp.y) > 0.1 ? gp.y : input.y;
  const turboActive = input.turbo || gp.turbo || state.cheatActive;
  const jumpHeldActive = input.jumpHeld || gp.jumpHeld;

  // ==========================================
  // MODO EXPLORADOR 2D
  // ==========================================
  if (state.mode === 'explorer' && !state.introOpen && !state.phoneOpen && dialogueModal.classList.contains('hidden')) {
    const crisisRecovered = evaluateMilestones(state.buildings, state.kpis)[0]?.unlocked ?? false;
    updateTrafficAndNpcs(state, dt, crisisRecovered);

    const speed = turboActive ? 290 : 210;
    const nextX = state.player.x + moveX * speed * dt;
    const nextY = state.player.y + moveY * speed * dt;

    const currentWorld = state.currentWorld || 'rolda_centro';
    const worldBuildings = state.buildings.filter((b) => (b.worldId || 'rolda_centro') === currentWorld);
    const worldNpcs = state.npcs.filter((n) => (n.worldId || 'rolda_centro') === currentWorld);
    const worldVehicles = currentWorld === 'rolda_centro' ? state.vehicles : [];

    const resolved = resolveBuildingCollision(
      nextX,
      nextY,
      14,
      worldBuildings,
      state.player.x,
      state.player.y,
      worldVehicles,
      worldNpcs,
      state.debrisList
    );
    state.player.x = resolved.x;
    state.player.y = resolved.y;

    const isMoving = Math.abs(moveX) > 0.05 || Math.abs(moveY) > 0.05;
    state.player.moving = isMoving;
    if (isMoving) {
      state.player.walkPhase += dt * (state.cheatActive || input.turbo ? 12 : 9);
      if (Math.abs(moveX) >= Math.abs(moveY)) {
        state.player.facing = moveX > 0 ? 'right' : 'left';
        state.player.dirX = moveX > 0 ? 1 : -1;
      } else {
        state.player.facing = moveY > 0 ? 'down' : 'up';
      }
    }

    const near = findNearbyTarget();
    const nextDisabled = !near;
    const nextLabel =
      near?.type === 'debris'
        ? t('act_debris')
        : near?.type === 'mystery'
        ? t('act_mystery')
        : near?.type === 'portal'
        ? `🚪 ${(near.portal.name || '').slice(0, 16)}`
        : near?.type === 'infractor_moto'
        ? near.vehicle.reformed
          ? '🏍️ Saludar Moto'
          : '✋ Detener Moto'
        : near?.type === 'npc'
        ? `💬 ${formatPersonDisplayName(near.npc.name)}`
        : near?.type === 'building'
        ? near.building.kind === 'paragliding'
          ? t('act_paraglider')
          : near.building.id === 'poetas' || near.building.kind === 'obelisk'
          ? t('act_fj40')
          : near.building.kind === 'hospital'
          ? t('act_hospital')
          : near.building.kind === 'museum'
          ? t('act_museum')
          : near.building.id === 'alcaldia'
          ? t('act_alcaldia')
          : near.building.id === 'estacion_policia' || near.building.kind === 'police'
          ? state.carryingMysteryBox
            ? '🚔 Entregar Caja Misteriosa'
            : '🚔 Estación de Policía'
          : near.building.id === 'comercio_tec' || near.building.kind === 'tech_commerce'
          ? '📱 Reparar Celulares'
          : near.building.id === 'alimentos_construccion' || near.building.kind === 'hardware'
          ? '🛠️ Ferretería'
          : near.building.id === 'hostal_blanco' || near.building.kind === 'white_hostel' || near.building.id === 'hospedaje_oeste'
          ? '🏨 Hostel Home'
          : near.building.id === 'restaurantes_norte'
          ? '🍽️ Restaurantes'
          : near.building.id === 'bancos_centro'
          ? '🌾 Agroinsumos'
          : near.building.id === 'plaza'
          ? '🎗️ El Reto Rosa'
          : near.building.id === 'barberia' || near.building.kind === 'barberia'
          ? '💈 Barbería'
          : near.building.id === 'mi_foto' || near.building.kind === 'mifoto'
          ? '📷 Mi Foto'
          : near.building.id === 'jvc_gran_limonar' || near.building.kind === 'jvc_limonar'
          ? '🏘️ JVC El Gran Limonar'
          : near.building.id === 'combustibles_industria' || near.building.kind === 'industry'
          ? '🛢️ Barriles Petróleo'
          : near.building.id === 'cementerio' || near.building.kind === 'cemetery'
          ? '🌺 Flores Cementerio'
          : near.building.kind === 'ermita' || near.building.kind === 'sanchebas' || near.building.kind === 'dospinos'
          ? `⛪ ${near.building.name}`
          : near.building.kind === 'sports'
          ? t('act_tejo')
          : near.building.kind === 'cultura'
          ? t('act_clarinet')
          : near.building.kind === 'farm' || near.building.kind === 'crops' || near.building.minigame === 'crops'
          ? t('act_crops')
          : near.building.kind === 'stadium'
          ? t('act_stadium')
          : `🏛️ ${near.building.name.slice(0, 16)}`
        : near?.type === 'treasure'
        ? t('act_capsule')
        : t('btn_interact');

    if (nextDisabled !== lastInteractDisabled) {
      lastInteractDisabled = nextDisabled;
      interactBtn.disabled = nextDisabled;
      if (interactContextPill) interactContextPill.classList.toggle('hidden', nextDisabled);
    }
    if (nextLabel !== lastInteractLabel) {
      lastInteractLabel = nextLabel;
      if (interactContextPill) {
        interactContextPill.textContent = nextLabel;
        interactContextPill.classList.toggle('hidden', nextDisabled);
      }
      if (interactSubEl) {
        interactSubEl.textContent = nextDisabled
          ? 'Entrar'
          : near?.type === 'npc'
          ? 'Hablar'
          : near?.type === 'debris'
          ? 'Limpiar'
          : 'Entrar';
      }
    }

    renderExplorer(ctx, canvas, state, now);
    // Minimapa a ~8 FPS para liberar CPU/GPU sin perder fluidez
    if (now - lastMinimapRender >= 125) {
      lastMinimapRender = now;
      renderMinimap(miniCanvas, state);
    }

  // ==========================================
  // MODO HOSPITAL SAN ANTONIO (CAMILLAS)
  // ==========================================
  } else if (state.mode === 'hospital' && state.hospitalSession) {
    const res = updateHospitalSession(
      state.hospitalSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderHospitalSession(ctx, canvas, state.hospitalSession);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.hospitalSession.building;
      exitMinigame();
      awardBuildingMinigameWin(b, { resiliencia: 10, sociedad: 8, movilidad: 4 }, null, 'Salud Pública');
    }

  // ==========================================
  // MODO IGLESIAS (DIEZMOS ANTES DE CAMPANAS)
  // ==========================================
  } else if (state.mode === 'church' && state.churchSession) {
    const res = updateChurchSession(
      state.churchSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderChurchSession(ctx, canvas, state.churchSession);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.churchSession.building;
      exitMinigame();
      awardBuildingMinigameWin(b, { sociedad: 9, resiliencia: 8, turismo: 6 }, null, 'Patrimonio');
    }

  // ==========================================
  // MODO CULTIVOS N-P-K
  // ==========================================
  } else if (state.mode === 'crops' && state.cropsGame) {
    state.cropsGame.update();
    state.cropsGame.render();

  // ==========================================
  // MODO ARCADE (REGLA DE ⅓)
  // ==========================================
  } else if (state.mode === 'arcade' && state.arcadeSession) {
    const res = updateArcadeSession(
      state.arcadeSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderArcadeSession(ctx, canvas, state.arcadeSession);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.arcadeSession.building;
      exitMinigame();
      awardBuildingMinigameWin(b, { [b.sector || 'resiliencia']: 8, resiliencia: 6, movilidad: 4 }, null, 'Reconstrucción');
    }

  // ==========================================
  // MODO PARAPENTE
  // ==========================================
  } else if (state.mode === 'paraglider' && state.paragliderSession) {
    const res = updateParagliderSession(
      state.paragliderSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderParagliderSession(ctx, canvas, state.paragliderSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.paragliderSession.building;
      recordBuildingRepairHit(state.buildings, b.id);
      state.kpis = applyKpiDelta(state.kpis, { turismo: 12, economia: 8, resiliencia: 6 }, state.season);
      state.seasonTimer = Math.max(15, state.seasonTimer - 30);
      state.socialFeed.push({
        author: 'Club Parapente Roldanillo',
        tag: 'Vuelos Aguapanela',
        text: personalizeText(
          `¡Luci aterrizó en la Diana Oficial desde el Voladero Aguapanela esquivando los cables con ${res.rings}/12 anillos y ${res.score} pts!`,
          state.playerProfile
        )
      });
      updateHud();
      triggerAutosave();
      exitMinigame();
      showToast(`✈️ ¡Aterrizaje perfecto en Rolda! (+Turismo y Economía, ${res.score} pts)`);
    }

  // ==========================================
  // MODO TEJO (REGLA DE ⅓)
  // ==========================================
  } else if (state.mode === 'tejo' && state.tejoSession) {
    const res = updateTejoSession(
      state.tejoSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderTejoSession(ctx, canvas, state.tejoSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.tejoSession.building;
      const hitRes = recordBuildingRepairHit(state.buildings, b.id);
      state.kpis = applyKpiDelta(state.kpis, { sociedad: 10, turismo: 8, economia: 6 }, state.season);
      state.seasonTimer = Math.max(15, state.seasonTimer - 30);
      state.socialFeed.push({
        author: 'Canchas de Tejo Rolda',
        tag: 'Deporte Tradicional',
        text: personalizeText(
          `¡Luci ganó la ronda de Tejo con ${res.score} puntos! Progreso: ${hitRes ? hitRes.hits : 1}/3.`,
          state.playerProfile
        )
      });
      updateHud();
      triggerAutosave();
      exitMinigame();
      showToast(`💥🏆 ¡Diana en Tejo (+⅓)! Centro Deportivo recuperado al ${hitRes ? hitRes.percent : 33}%.`);
    }

  // ==========================================
  // MODO TOYOTA FJ40 ROJO (OBELISCO -> VOLADERO AGUAPANELA)
  // ==========================================
  } else if (state.mode === 'fj40' && state.fj40Session) {
    const res = updateFj40Session(
      state.fj40Session,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderFj40Session(ctx, canvas, state.fj40Session, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.fj40Session.building;
      exitMinigame();
      awardBuildingMinigameWin(
        b,
        { turismo: 6, movilidad: 3.5 },
        `🚙🏆 ¡Viaje exitoso al Voladero Aguapanela! (+Turismo, +Movilidad • Integridad ${res.pointsRemaining}/5)`,
        'Transporte Turístico'
      );
    }

  // ==========================================
  // MODO FERRETERÍA (TEJAS, VARILLAS, INFLACIÓN Y CAMIÓN)
  // ==========================================
  } else if (state.mode === 'hardware' && state.hardwareSession) {
    const res = updateHardwareSession(
      state.hardwareSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderHardwareSession(ctx, canvas, state.hardwareSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.hardwareSession.building;
      exitMinigame();
      awardBuildingMinigameWin(
        b,
        { economia: 10, empleo: 9, resiliencia: 7 },
        `🛠️🚚 ¡Camión de la Ferretería cargado al ${res.fillPct}%! (+Economía, +Empleo, +Resiliencia)`,
        'Ferretería Rolda'
      );
    }

  // ==========================================
  // MODO HOSTEL HOME (ARCADE 2 PISOS CON PILOTOS INTERNACIONALES)
  // ==========================================
  } else if (state.mode === 'hostelhome' && state.hostelhomeSession) {
    const res = updateHostelHomeSession(
      state.hostelhomeSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderHostelHomeSession(ctx, canvas, state.hostelhomeSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.hostelhomeSession.building;
      exitMinigame();
      awardBuildingMinigameWin(
        b,
        { turismo: 12, economia: 9, sociedad: 7 },
        `🏨⭐ ¡Hostel Home ${res.stars?.toFixed(1) || '5.0'} estrellas! Pilotos felices (+Turismo, +Economía)`,
        'Hospitalidad Rolda'
      );
    }

  // ==========================================
  // MODO AGROINSUMOS (ALMACÉN 2D CON PERSONAJES CAMPESINOS Y MOSTRADOR)
  // ==========================================
  } else if (state.mode === 'agro' && state.agroSession) {
    const res = updateAgroSession(
      state.agroSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    input.digitPressed = 0;
    renderAgroSession(ctx, canvas, state.agroSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.agroSession.building;
      exitMinigame();
      awardBuildingMinigameWin(
        b,
        { economia: 10, medioAmbiente: 6, empleo: 7, sociedad: 5 },
        `🌾🏆 ¡Jornada exitosa en Agroinsumos! Ventas: $${Number(res.score || 0).toLocaleString('es-CO')} (+Economía, +Empleo)`,
        'Agroinsumos Rolda'
      );
    }

  // ==========================================
  // MODO EL RETO ROSA (CARRERA SOLIDARIA ANUAL)
  // ==========================================
  } else if (state.mode === 'retorosa' && state.retorosaSession) {
    const res = updateRetoRosaSession(
      state.retorosaSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderRetoRosaSession(ctx, canvas, state.retorosaSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const yr = state.retorosaSession.simYear || getCurrentSimYear();
      state.retoRosaLastYear = yr;
      const medalIcon =
        res.medal === 'gold' ? '🥇 Oro' : res.medal === 'silver' ? '🥈 Plata' : res.medal === 'bronze' ? '🥉 Bronce' : '🎗️ Participación';
      state.retoRosaMedals = [...(state.retoRosaMedals || []), { year: yr, rank: res.rank, medal: res.medal }];
      const kpiBonus =
        res.medal === 'gold'
          ? { sociedad: 12, turismo: 10, resiliencia: 8 }
          : res.medal === 'silver'
          ? { sociedad: 10, turismo: 8, resiliencia: 6 }
          : res.medal === 'bronze'
          ? { sociedad: 8, turismo: 7, resiliencia: 5 }
          : { sociedad: 6, turismo: 5, resiliencia: 4 };
      state.kpis = applyKpiDelta(state.kpis, kpiBonus, state.season);
      state.socialFeed.push({
        author: 'Juliana • El Reto Rosa',
        tag: 'El Reto Rosa',
        text: personalizeText(
          `🎗️ ¡Luci completó la edición Año ${yr} de EL RETO ROSA en apoyo a mujeres con cáncer! Posición: ${res.rank}° (${medalIcon}) • Tiempo: ${res.timeSec}s.`,
          state.playerProfile
        )
      });
      updateHud();
      triggerAutosave();
      exitMinigame();
      showToast(`🎗️ ¡EL RETO ROSA completado! Podio: ${medalIcon} (${res.rank}° lugar • ${res.timeSec}s)`);
    }

  // ==========================================
  // MODO MI FOTO (ISO, APERTURA Y EXPOSICIÓN — 1 VICTORIA REPARA)
  // ==========================================
  } else if (state.mode === 'mifoto' && state.mifotoSession) {
    const res = updateMiFotoSession(
      state.mifotoSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderMiFotoSession(ctx, canvas, state.mifotoSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.mifotoSession.building;
      exitMinigame();
      awardBuildingMinigameWin(
        b,
        { economia: 11, sociedad: 7, resiliencia: 6 },
        '📷🏆 ¡Sesión fotográfica perfecta en Mi Foto! Local comercial de Mario reparado al 100% (+Economía, +Sociedad)',
        'Mi Foto Rolda'
      );
    }

  // ==========================================
  // MODO JVC EL GRAN LIMONAR (AUTOCONSTRUCCIÓN EN CAMPO ABIERTO)
  // ==========================================
  } else if (state.mode === 'granlimonar' && state.granlimonarSession) {
    const res = updateGranLimonarSession(
      state.granlimonarSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderGranLimonarSession(ctx, canvas, state.granlimonarSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.granlimonarSession.building;
      exitMinigame();
      awardBuildingMinigameWin(
        b,
        { sociedad: 12, resiliencia: 10, empleo: 8, economia: 6 },
        '🏘️🏆 ¡Tuberías instaladas y vía pavimentada en JVC El Gran Limonar! (+Sociedad, +Resiliencia, +Empleo)',
        'JVC El Gran Limonar'
      );
    }

  // ==========================================
  // MODO RESTAURANTES Y COMIDAS DE ROLDANILLO (FULL-SCREEN DINÁMICO)
  // ==========================================
  } else if (state.mode === 'restaurant' && state.restaurantSession) {
    const res = updateRestaurantSession(
      state.restaurantSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderRestaurantSession(ctx, canvas, state.restaurantSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.restaurantSession.building;
      exitMinigame();
      awardBuildingMinigameWin(
        b,
        { economia: 12, turismo: 11, empleo: 8, sociedad: 6 },
        '🍽️🏆 ¡Servicio gastronómico estrella! Comensales locales y turistas fascinados (+Economía, +Turismo)',
        'Gastronomía Rolda'
      );
    }

  // ==========================================
  // MODO CLARINETE (REGLA DE ⅓)
  // ==========================================
  } else if (state.mode === 'clarinet' && state.clarinetSession) {
    const res = updateClarinetSession(
      state.clarinetSession,
      { ...input, x: moveX, y: moveY, turbo: turboActive, jumpHeld: jumpHeldActive },
      dt
    );
    input.jumpPressed = false;
    input.grabPressed = false;
    input.actionPressed = false;
    renderClarinetSession(ctx, canvas, state.clarinetSession, now);
    if (res.exited) {
      exitMinigame();
    } else if (res.won) {
      const b = state.clarinetSession.building;
      const hitRes = recordBuildingRepairHit(state.buildings, b.id);
      state.kpis = applyKpiDelta(state.kpis, { educacion: 12, sociedad: 10, turismo: 8 }, state.season);
      state.seasonTimer = Math.max(15, state.seasonTimer - 30);
      state.socialFeed.push({
        author: 'Casa de la Cultura Rolda',
        tag: 'Banda Sinfónica',
        text: personalizeText(
          `¡Emocionante interpretación de Luci en clarinete con la Banda Sinfónica! Progreso: ${hitRes ? hitRes.hits : 1}/3.`,
          state.playerProfile
        )
      });
      updateHud();
      triggerAutosave();
      exitMinigame();
      showToast(`🎶🏆 ¡Concierto sinfónico completado (+⅓)! Casa de la Cultura al ${hitRes ? hitRes.percent : 33}%.`);
    }
  }

  input.digitPressed = 0;
  } catch (err) {
    if (now - lastLoopErrLog > 4000) {
      lastLoopErrLog = now;
      console.error('[RoldaRPG loop]', err);
    }
  }
}

function cloneJsonData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function resetGameStateToFresh() {
  if (!initialDataSnapshot) return;
  const fresh = cloneJsonData(initialDataSnapshot);
  state.mode = 'explorer';
  state.saveSlotId = null;
  state.saveCreatedAt = null;
  state.lastSavedAt = null;
  state.currentWorld = 'rolda_centro';
  state.worldsMeta = fresh.worldsMeta;
  state.buildings = fresh.buildings;
  state.roads = fresh.roads;
  state.portals = fresh.portals;
  state.urbanDecor = fresh.urbanDecor;
  state.mysteries = fresh.mysteries;
  state.treasure = fresh.treasure;
  state.townNpcs = fresh.townNpcs;
  state.allParagliders = fresh.paragliders;
  state.credits = fresh.credits;

  state.season = 'calm';
  state.seasonTimer = 300;
  state.quakeOccurred = false;
  state.autoQuakeTimer = 108;
  state.quakeWarned = false;
  state.shakeTimer = 0;
  state.shakeIntensity = 14;
  state.elapsed = 0;
  state.simulatedSeconds = 8 * 3600;
  state.simDay = 1;
  state.aftershockStep = 0;
  state.aftershockMagnitude = 5.0;
  state.aftershockCountdown = Infinity;
  state.storyFlags = {};
  state.player = { x: 1465, y: 1625, walkPhase: 0, dirX: 1, facing: 'down', moving: false };
  state.autosaveTimer = 25;
  state.infractorPenaltyTimer = 65;
  state.infractorSpawnSeq = 4;
  state.seasonsSinceZeroInfractors = 0;
  state.seasonsPassed = 0;
  state.retoRosaLastYear = 0;
  state.retoRosaMedals = [];
  state.cheatUnlocked = false;
  state.cheatActive = false;
  state.carryingMysteryBox = false;
  state.mysteryBoxDelivered = false;
  state.cuadrillaActive = false;
  state.brigadeMode = 'pausa';
  state.cuadrillaTimer = 0;
  state.debrisList = [];
  state.vehicles = createInitialVehicles();
  state.kpis = {
    resiliencia: 75,
    economia: 72,
    sociedad: 78,
    educacion: 74,
    empleo: 70,
    medioAmbiente: 76,
    turismo: 75,
    movilidad: 74
  };
  state.socialFeed = [
    {
      author: 'Rolda Hoy',
      tag: 'Ciudad',
      text: '¡Buenos días Roldanillo! Luci recorre las calles del Pueblo Mágico conociendo a sus vecinos y pilotos.'
    }
  ];
  rebuildActiveNpcs();
}

function restoreInfractorsFromSave(saved) {
  if (Array.isArray(saved.infractorVehicles) && saved.infractorVehicles.length > 0) {
    const nonInfractores = (state.vehicles || []).filter((v) => !v.isInfractor);
    const restored = saved.infractorVehicles.map((iv, idx) => {
      const m = /^moto_infractor_(\d+)$/.exec(iv.id || '');
      const seq = m ? Number(m[1]) : idx + 1;
      return createInfractorMoto(seq, {
        ...iv,
        reformed: Boolean(iv.reformed || state.storyFlags?.[`reformed_${iv.id}`]),
        contravia: !Boolean(iv.reformed || state.storyFlags?.[`reformed_${iv.id}`])
      });
    });
    state.vehicles = [...nonInfractores, ...restored];
  } else {
    for (const v of state.vehicles || []) {
      if (v.isInfractor && state.storyFlags?.[`reformed_${v.id}`]) {
        v.reformed = true;
        v.contravia = false;
        v.wheelieActive = false;
      }
    }
  }
}

function openStartMenu({ skipRevealDelay = false } = {}) {
  const introEl = document.getElementById('intro-overlay');
  state.introOpen = true;
  dialogueModal.classList.add('hidden');
  phoneModal.classList.add('hidden');
  state.phoneOpen = false;

  mountIntroScreen(introEl, {
    initialProfile: DEFAULT_PLAYER_PROFILE,
    skipRevealDelay,
    onLanguageSelected: () => refreshLocalizedUi(),
    onContinueGame: (slotId) => {
      resetGameStateToFresh();
      const saved = loadSavedGameById(slotId);
      if (saved) {
        applySavedGameToState(state, saved, (px, py, st) => {
          const wBuildings = (st.buildings || []).filter(
            (b) => (b.worldId || 'rolda_centro') === (st.currentWorld || 'rolda_centro')
          );
          const wDebris = (st.currentWorld || 'rolda_centro') === 'rolda_centro' ? st.debrisList : [];
          return findSafeNearbyPosition(px, py, 16, wBuildings, wDebris);
        });
        setActivePlayerProfile(state.playerProfile);
        restoreInfractorsFromSave(saved);
        rebuildActiveNpcs();
      }
      state.introOpen = false;
      musicEngine.unlock();
      if (musicEngine.muted) {
        musicEngine.toggleMute();
        if (btnMusic) btnMusic.textContent = '🔊';
      }
      musicEngine.setSeason(state.season);
      refreshLocalizedUi();
      resizeCanvas();
      showToast(`💾 ¡Bienvenido de vuelta, ${state.playerProfile.name}! (Día ${state.simDay})`);
    },
    onStartGame: (chosenProfile) => {
      resetGameStateToFresh();
      state.saveSlotId = createNewSaveSlotId();
      state.saveCreatedAt = Date.now();
      state.playerProfile = normalizePlayerProfile(chosenProfile);
      setActivePlayerProfile(state.playerProfile);
      // Personalizar bienvenida en RoldaNet con el nombre elegido
      if (state.socialFeed && state.socialFeed[0]) {
        state.socialFeed[0].text = personalizeText(state.socialFeed[0].text, state.playerProfile);
      }
      state.introOpen = false;
      musicEngine.unlock();
      if (musicEngine.muted) {
        musicEngine.toggleMute();
        if (btnMusic) btnMusic.textContent = '🔊';
      }
      musicEngine.setSeason(state.season);
      refreshLocalizedUi();
      resizeCanvas();
      triggerAutosave({ force: true });
      showToast(`✨ ¡Nueva aventura iniciada con ${state.playerProfile.name}!`);
    }
  });
}

function maybeShowIosInstallHint() {
  try {
    const isIosUa =
      /iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone =
      Boolean(window.navigator.standalone) ||
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.matchMedia?.('(display-mode: fullscreen)')?.matches;
    if (!isIosUa || isStandalone || window.Capacitor?.isNativePlatform?.()) return;
    if (localStorage.getItem('rolda_ios_hint_dismissed') === '1') return;

    const banner = document.createElement('div');
    banner.className = 'ios-install-banner';
    banner.innerHTML = `
      <div style="font-size:20px;flex-shrink:0;">📲</div>
      <div style="flex:1;">
        <strong>Instala Rolda RPG en iPhone/iPad (Offline):</strong><br/>
        Toca <strong>Compartir (□↑)</strong> en Safari y elige <strong>“Añadir a pantalla de inicio”</strong>.
      </div>
      <button type="button" class="ios-install-close" aria-label="Cerrar">✕</button>
    `;
    banner.querySelector('.ios-install-close').onclick = () => {
      try { localStorage.setItem('rolda_ios_hint_dismissed', '1'); } catch {}
      banner.remove();
    };
    document.body.appendChild(banner);
  } catch {}
}

// Arranque asíncrono cargando mundos, NPCs y créditos desde ./data/*.json (o respaldo JS)
async function bootstrap() {
  // Verificación de vigencia Demo Beta (30 días desde edición)
  const demoStatus = getBetaDemoStatus();
  const introEl = document.getElementById('intro-overlay');
  if (demoStatus.expired) {
    state.introOpen = true;
    renderBetaExpiredLockScreen(introEl, demoStatus);
    return;
  }

  const data = await loadGameData('.');
  initialDataSnapshot = cloneJsonData(data);
  resetGameStateToFresh();

  // Permitir probar un mundo específico desde Rolda Dev Studio (?world=mi_mundo)
  const params = new URLSearchParams(window.location.search);
  const startWorld = params.get('world');
  if (startWorld && state.worldsMeta[startWorld]) {
    state.currentWorld = startWorld;
    state.player.x = 1600;
    state.player.y = 1800;
  }

  refreshLocalizedUi();
  maybeShowIosInstallHint();

  // Pantalla de inicio retro pixel-art con idioma, múltiples partidas guardadas y creador de personaje
  if (startWorld && introEl) {
    introEl.classList.add('hidden');
    state.introOpen = false;
    setActivePlayerProfile(state.playerProfile);
  } else {
    openStartMenu({ skipRevealDelay: false });
  }

  // Comprobación periódica de vigencia Demo Beta cada 60 segundos
  setInterval(() => {
    const cur = getBetaDemoStatus();
    if (cur.expired) {
      exitMinigame();
      musicEngine.stop();
      state.introOpen = true;
      renderBetaExpiredLockScreen(document.getElementById('intro-overlay'), cur);
    }
  }, 60000);

  lastTime = performance.now();
  requestAnimationFrame(loop);
}

bootstrap();
