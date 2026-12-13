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
import { renderExplorer, renderMinimap, resolveBuildingCollision } from './modes/explorer.js';
import { createInitialVehicles, updateTrafficAndNpcs } from './engine/traffic.js';
import { createArcadeSession, updateArcadeSession, renderArcadeSession } from './modes/arcade.js';
import {
  createParagliderSession,
  updateParagliderSession,
  renderParagliderSession
} from './modes/paraglider.js';
import { createTejoSession, updateTejoSession, renderTejoSession } from './modes/tejo.js';
import {
  createClarinetSession,
  updateClarinetSession,
  renderClarinetSession
} from './modes/clarinet.js';
import { CropsGame } from './modes/crops.js';
import { createHospitalSession, updateHospitalSession, renderHospitalSession } from './modes/hospital.js';
import { createChurchSession, updateChurchSession, renderChurchSession } from './modes/church.js';
import { createFj40Session, updateFj40Session, renderFj40Session } from './modes/fj40drive.js';
import { createHardwareSession, updateHardwareSession, renderHardwareSession } from './modes/hardware.js';
import { createHostelHomeSession, updateHostelHomeSession, renderHostelHomeSession } from './modes/hostelhome.js';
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

const state = {
  mode: 'explorer', // 'explorer' | 'arcade' | 'paraglider' | 'tejo' | 'clarinet' | 'crops'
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
  player: { x: 1465, y: 1625, walkPhase: 0, dirX: 1, facing: 'down', moving: false },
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
  paragliderSession: null,
  tejoSession: null,
  clarinetSession: null,
  cropsGame: null
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const miniCanvas = document.getElementById('minimap-canvas');
const kpiBarEl = document.getElementById('kpi-bar');
const toastEl = document.getElementById('toast');
const phoneModal = document.getElementById('phone-modal');
const dialogueModal = document.getElementById('dialogue-modal');
const interactBtn = document.getElementById('btn-interact');
const quakeBtn = document.getElementById('btn-quake');
const arcadeControls = document.getElementById('arcade-controls');
const seasonSelect = document.getElementById('season-select');

// Responsive Canvas
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.min(1280, Math.max(640, Math.floor(rect.width * window.devicePixelRatio)));
  canvas.height = Math.min(768, Math.max(480, Math.floor(rect.height * window.devicePixelRatio)));
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function showToast(msg) {
  toastEl.textContent = translateNotice(msg);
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
  if (bPhone) bPhone.textContent = t('btn_phone');
  const bCred = document.getElementById('btn-credits');
  if (bCred) bCred.textContent = t('btn_credits');
  const bMus = document.getElementById('btn-music');
  if (bMus) bMus.textContent = musicEngine.muted ? t('btn_music_off') : t('btn_music_on');
  if (quakeBtn) quakeBtn.textContent = state.quakeOccurred ? t('btn_aftershock') : t('btn_quake');
  const bTurbo = document.getElementById('btn-turbo');
  if (bTurbo) bTurbo.textContent = t('btn_turbo');
  const bJump = document.getElementById('btn-jump');
  if (bJump) bJump.textContent = t('btn_jump');
  const bGrab = document.getElementById('btn-grab');
  if (bGrab) bGrab.textContent = t('btn_grab');
  const bAct2 = document.getElementById('btn-action2');
  if (bAct2) bAct2.textContent = t('btn_action');
  const bExit = document.getElementById('btn-exit-arcade');
  if (bExit) bExit.textContent = t('btn_exit_arcade');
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

  kpiBarEl.innerHTML =
    KPI_KEYS.map(
      (k) => `
      <div class="kpi-pill">
        <span class="kpi-name">${t('kpi_' + k)}</span>
        <div class="kpi-track"><div class="kpi-fill" style="width:${state.kpis[k]}%"></div></div>
        <span class="kpi-val">${state.kpis[k]}</span>
      </div>`
    ).join('') +
    `<div class="kpi-pill cred-pill">
      <span>${t('credibility')}:</span>
      <span class="kpi-val">${cred}%</span>
    </div>
    <div class="kpi-pill">
      <span>🏆 ${unlockedCount}/5</span>
    </div>`;

  seasonSelect.value = state.season;
}

function setSeason(nextSeason) {
  state.season = nextSeason;
  rebuildActiveNpcs();
  musicEngine.setSeason(nextSeason);
  updateHud();
}

seasonSelect.onchange = (e) => {
  setSeason(e.target.value);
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
      (b) => !b.isHouseBlock && b.kind !== 'obelisk' && b.kind !== 'park' && (b.status === 'normalizado' || b.status === 'intacto')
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
}

function triggerMainEarthquake() {
  if (state.quakeOccurred) return;

  state.quakeOccurred = true;
  state.autoQuakeTimer = 0;
  state.shakeIntensity = 24;
  state.shakeTimer = 2.0;

  // Afectar edificios según su vulnerabilidad sísmica
  state.buildings.forEach((b) => {
    if (b.postQuakeStatus) {
      b.status = b.postQuakeStatus;
      b.damageStatus = b.postQuakeStatus;
      b.damageLevel = b.postQuakeStatus === 'destruido' ? DAMAGE_LEVELS.DESTRUIDO : DAMAGE_LEVELS.AVERIADO;
      b.repairHits = b.postQuakeStatus === 'destruido' ? 0 : 1;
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
}

// Disparador manual del Terremoto 7.5 / Réplica
quakeBtn.onclick = () => {
  if (state.quakeOccurred) {
    if (state.aftershockMagnitude >= 3.0) {
      triggerAftershock();
    } else {
      showToast('🌋 Actividad sísmica estabilizada. Ya ocurrieron todas las réplicas.');
    }
    return;
  }
  triggerMainEarthquake();
};

// Entrada de controles táctiles y teclado
const keys = new Set();
const input = {
  x: 0,
  y: 0,
  jumpPressed: false,
  jumpHeld: false,
  grabPressed: false,
  actionPressed: false,
  turbo: false,
  crouch: false
};

window.addEventListener('keydown', (e) => {
  keys.add(e.key.toLowerCase());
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
  const maxR = 36;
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
  input.x = 0;
  input.y = 0;
  joyKnob.style.transform = 'translate(0, 0)';
});

// Botones Arcade y Parapente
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

document.getElementById('btn-grab').onclick = () => (input.grabPressed = true);
document.getElementById('btn-action2').onclick = () => (input.actionPressed = true);
document.getElementById('btn-exit-arcade').onclick = exitMinigame;

function exitMinigame() {
  state.mode = 'explorer';
  state.arcadeSession = null;
  state.hospitalSession = null;
  state.churchSession = null;
  state.fj40Session = null;
  state.hardwareSession = null;
  state.hostelhomeSession = null;
  state.paragliderSession = null;
  state.tejoSession = null;
  state.clarinetSession = null;
  if (state.cropsGame) {
    state.cropsGame.stop();
    state.cropsGame = null;
  }
  musicEngine.setDucking(false);
  arcadeControls.classList.add('hidden');
  interactBtn.classList.remove('hidden');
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
    btnMusic.textContent = muted ? '🔇 Silencio' : '🔊 Música';
    showToast(muted ? '🔇 Música silenciada' : `🎶 Sonando: ${musicEngine.getCurrentGenreLabel()}`);
  };
}

// Celular Android de Luci y Menú de Créditos/Donar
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

function openNpcDialogue(npc) {
  if (!npc.met && !npc.isAnimal) {
    npc.met = true;
    const introPost = state.quakeOccurred ? npc.socialPostPost : npc.socialPostPre;
    if (introPost) {
      state.socialFeed.push({
        author: npc.flag ? `${npc.name} ${npc.flag}` : npc.name,
        tag: npc.isParaglider ? `Parapente ${npc.flightStyle || ''}` : npc.role.split('—')[0].trim(),
        text: introPost
      });
    }
    showToast(`📇 ${npc.name} agregado a Contactos de tu Android`);
  }

  const cred = computeCredibility(state.kpis);
  const resolved = resolveNpcDialogue(npc, state);
  const localized = translateNpcContent(npc, resolved, state);
  dialogueModal.classList.remove('hidden');

  const metaExtra = npc.isParaglider
    ? `<span class="badge">${npc.flag || '🪂'} ${npc.nationality} • ${npc.flightStyle} • ${npc.gender === 'M' ? '♂️' : '♀️'}</span>`
    : `<span class="badge">${t('lbl_influence')} ${npc.influence || 50}% • ${t('credibility')} ${cred}%</span>`;

  const optionsHtml =
    localized.options.length > 0
      ? localized.options
          .map(
            (opt) =>
              `<button class="opt-btn ${opt.available ? '' : 'disabled'}" data-opt="${opt.id}" ${
                opt.available ? '' : 'disabled'
              }>${opt.label || opt.text}${opt.available ? '' : ` (${opt.hint})`}</button>`
          )
          .join('')
      : `<button class="opt-btn" id="close-dlg-ok">${t('btn_continue')}</button>`;

  dialogueModal.innerHTML = `
    <div class="dlg-box">
      <div class="dlg-head">
        <strong>${npc.name}</strong>
        ${metaExtra}
      </div>
      <p class="dlg-role muted">${localized.role || ''}</p>
      <p class="dlg-prompt" style="white-space:pre-line;">${localized.text}</p>
      <div class="dlg-opts">${optionsHtml}</div>
      <button id="close-dlg-x" class="btn-small">${t('btn_close')}</button>
    </div>
  `;

  dialogueModal.querySelector('#close-dlg-x').onclick = () => dialogueModal.classList.add('hidden');
  const okBtn = dialogueModal.querySelector('#close-dlg-ok');
  if (okBtn) okBtn.onclick = () => dialogueModal.classList.add('hidden');

  dialogueModal.querySelectorAll('[data-opt]').forEach((btn) => {
    btn.onclick = () => {
      const opt = localized.options.find((o) => o.id === btn.dataset.opt);
      if (!opt || !opt.available) return;
      const result = applyDialogueChoice(npc, opt, state);
      updateHud();
      dialogueModal.classList.add('hidden');
      showToast(opt.reply || result.reply);
    };
  });
}

function switchWorld(portal) {
  state.currentWorld = portal.toWorld;
  state.player.x = portal.spawnX;
  state.player.y = portal.spawnY;
  const worldMeta = state.worldsMeta[portal.toWorld] || EXTERIOR_WORLDS[portal.toWorld] || { name: portal.toWorld };
  showToast(`🌍 Has entrado a: ${worldMeta.name}`);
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
    text: `¡Luci completó una jornada de mejora en ${b.name}! Avance: ${hitRes ? hitRes.hits : 1}/${maxH}.`
  });
  updateHud();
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
  if (b.id === 'bancos_centro') return 'solar_grid';
  if (b.id === 'restaurantes_norte') return 'hospitality';
  if (b.id === 'estadio' || b.kind === 'stadium') return 'stadium';
  if (b.id === 'combustibles_industria' || b.kind === 'industry') return 'fuel_barrels';
  if (b.id === 'cementerio' || b.kind === 'cemetery') return 'cemetery';
  if (b.id === 'bocatoma_rio' || b.id === 'estacion_reserva') return 'river_eco';
  return null;
}

function handleInteract() {
  const target = findNearbyTarget();
  if (!target) return;

  // 1. Limpieza de escombros manual por Luci
  if (target.type === 'debris') {
    target.debris.cleared = true;
    state.kpis = applyKpiDelta(state.kpis, { movilidad: 4, medioAmbiente: 2.5, resiliencia: 1.5 }, state.season);
    state.seasonTimer = Math.max(15, state.seasonTimer - 15);
    updateHud();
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
      text: '¡Luci halló la Cápsula del Tiempo en el Obelisco del Parque de los Poetas! Truco Turbo activado.'
    });
    updateHud();
    showToast('⏳ ¡Cápsula del Tiempo (450 años) abierta! Truco Turbo desbloqueado.');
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

    // C. Las 3 Iglesias (La Ermita, San Sebastián, La Trinidad) -> Diezmos antes de las Campanas
    if (b.kind === 'ermita' || b.kind === 'sanchebas' || b.kind === 'dospinos') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Recolección de Diezmos`,
          icon: '⛪',
          goal: 'Recoge los diezmos de los feligreses y llena en orden los 3 depósitos: 1) Grande (Vaticano), 2) Mediano (Arzobispo) y 3) Pequeño (Reconstrucción de la iglesia). ¡En el último escasean los donantes, corre antes de que suenen las campanas!',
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

    // D. Centros Deportivos -> Tejo
    if (b.kind === 'sports') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: 'Centros Deportivos — Torneo de Tejo',
          icon: '💥',
          goal: 'Ajusta ángulo y potencia para lanzar el tejo a la caja de greda, reventar mechas o lograr moñona/embocinada.',
          controls: 'Flechas / WASD para apuntar • Espacio o botón Acción para lanzar.'
        },
        () => {
          state.mode = 'tejo';
          state.tejoSession = createTejoSession(b);
          arcadeControls.classList.remove('hidden');
          interactBtn.classList.add('hidden');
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
          goal: 'Cuida el cultivo según su tipo: si es de FRUTO (Tomate) aplica N → P → K → K (doble Potasio al final); si es GRAMÍNEA (Maíz) aplica N → N → P → K (doble Nitrógeno). ¡Si te pasas de N las hojas se ponen amarillas y pierdes; si te pasas de K la planta se pone negra y pierdes!',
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

    // F3. Hostel Home -> Minijuego Arcade Insignia de 2 Pisos con Pilotos Internacionales
    if (b.id === 'hostal_blanco' || b.kind === 'white_hostel' || b.id === 'hospedaje_oeste') {
      showMinigameInstructions(
        dialogueModal,
        {
          title: `${b.name} — Arcade de Hospitalidad Internacional`,
          icon: '🏨',
          goal: 'Recorre los 2 pisos de Hostel Home (usando la escalera central) atendiendo a 8 pilotos de distintas nacionalidades según sus gustos: comida saludable (🥗), café del Valle (☕), tours regionales (🗺️), guía bilingüe (📘) y bajar el volumen del parlante (🤫) para los competidores descansando.',
          controls: 'Flechas / WASD / Joystick moverte entre los 2 pisos • Shift Turbo • E / Espacio / Agarrar recoger en estaciones o bajar volumen del parlante.'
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

// Bucle principal del juego
let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  state.elapsed += dt;
  // 1 día simulado ≈ 48 segundos reales -> 3–4 días simulados ≈ 2.4–3.2 min de juego
  state.simulatedSeconds += dt * 1800;
  state.simDay = 1 + Math.floor(state.simulatedSeconds / 86400);

  if (state.shakeTimer > 0) {
    state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  }

  // Avance automático de temporadas (300s base, ~180s con actividad del jugador)
  state.seasonTimer -= dt;
  if (state.seasonTimer <= 0) {
    state.seasonTimer = 300;
    const curIdx = SEASONS.indexOf(state.season);
    const nextSeason = SEASONS[(curIdx + 1) % SEASONS.length];
    setSeason(nextSeason);
    showToast(`📅 ¡Ha comenzado la temporada: ${t('season_' + nextSeason)}!`);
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
    interactBtn.disabled = !near;
    interactBtn.textContent =
      near?.type === 'debris'
        ? t('act_debris')
        : near?.type === 'mystery'
        ? t('act_mystery')
        : near?.type === 'portal'
        ? `🚪 ${(near.portal.name || '').slice(0, 16)}`
        : near?.type === 'npc'
        ? `💬 ${near.npc.name.split(' ')[0]}`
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

    renderExplorer(ctx, canvas, state, now);
    renderMinimap(miniCanvas, state);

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
        text: `¡Luci aterrizó en la Diana Oficial desde el Voladero Aguapanela esquivando los cables con ${res.rings}/12 anillos y ${res.score} pts!`
      });
      updateHud();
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
        text: `¡Luci ganó la ronda de Tejo con ${res.score} puntos! Progreso: ${hitRes ? hitRes.hits : 1}/3.`
      });
      updateHud();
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
        text: `¡Emocionante interpretación de Luci en clarinete con la Banda Sinfónica! Progreso: ${hitRes ? hitRes.hits : 1}/3.`
      });
      updateHud();
      exitMinigame();
      showToast(`🎶🏆 ¡Concierto sinfónico completado (+⅓)! Casa de la Cultura al ${hitRes ? hitRes.percent : 33}%.`);
    }
  }

  requestAnimationFrame(loop);
}

// Arranque asíncrono cargando mundos, NPCs y créditos desde ./data/*.json (o respaldo JS)
async function bootstrap() {
  const data = await loadGameData('.');
  state.worldsMeta = data.worldsMeta;
  state.buildings = data.buildings;
  state.roads = data.roads;
  state.portals = data.portals;
  state.urbanDecor = data.urbanDecor;
  state.mysteries = data.mysteries;
  state.treasure = data.treasure;
  state.townNpcs = data.townNpcs;
  state.allParagliders = data.paragliders;
  state.credits = data.credits;

  // Permitir probar un mundo específico desde Rolda Dev Studio (?world=mi_mundo)
  const params = new URLSearchParams(window.location.search);
  const startWorld = params.get('world');
  if (startWorld && state.worldsMeta[startWorld]) {
    state.currentWorld = startWorld;
    state.player.x = 1600;
    state.player.y = 1800;
  }

  rebuildActiveNpcs();
  refreshLocalizedUi();

  // Pantalla de inicio retro pixel-art con difuminado, créditos e idioma (salta si se abrió con ?world= desde Studio)
  const introEl = document.getElementById('intro-overlay');
  if (startWorld && introEl) {
    introEl.classList.add('hidden');
    state.introOpen = false;
  } else {
    state.introOpen = true;
    mountIntroScreen(introEl, {
      onLanguageSelected: () => refreshLocalizedUi(),
      onStartGame: () => {
        state.introOpen = false;
        musicEngine.unlock();
        musicEngine.setSeason(state.season);
        refreshLocalizedUi();
      }
    });
  }

  lastTime = performance.now();
  requestAnimationFrame(loop);
}

bootstrap();
