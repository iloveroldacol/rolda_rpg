import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  EXTERIOR_WORLDS,
  createInitialBuildings,
  createInitialNpcs,
  createSeasonalParagliders,
  createWorldPortals,
  HIDDEN_TREASURE
} from './data/world.js';
import {
  KPI_KEYS,
  computeCredibility,
  applyKpiDelta,
  clampKpi,
  evaluateMilestones
} from './engine/kpis.js';
import { t } from './engine/i18n.js';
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
import { renderPhoneModal } from './ui/phone.js';

const SEASONS = ['calm', 'school', 'august', 'december', 'paragliding'];

const state = {
  mode: 'explorer', // 'explorer' | 'arcade' | 'paraglider' | 'tejo' | 'clarinet'
  currentWorld: 'rolda_centro',
  season: 'calm',
  quakeOccurred: false,
  shakeTimer: 0,
  elapsed: 0,
  player: { x: 1465, y: 1625, walkPhase: 0, dirX: 1, facing: 'down', moving: false },
  cheatUnlocked: false,
  cheatActive: false,
  kpis: {
    resiliencia: 75,
    economia: 72,
    sociedad: 78,
    educacion: 74,
    empleo: 70,
    medioAmbiente: 76,
    turismo: 75
  },
  buildings: createInitialBuildings(),
  portals: createWorldPortals(),
  npcs: [...createInitialNpcs(), ...createSeasonalParagliders('calm')],
  vehicles: createInitialVehicles(),
  treasure: { ...HIDDEN_TREASURE },
  socialFeed: [
    {
      author: 'Rolda Hoy',
      tag: 'Ciudad',
      text: '¡Buenos días Rolda! Luci sale a recorrer las calles amplias del pueblo con su morral escolar.'
    }
  ],
  phoneOpen: false,
  phoneTab: 'home',
  activeDialogueNpc: null,
  arcadeSession: null,
  paragliderSession: null,
  tejoSession: null,
  clarinetSession: null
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

const input = {
  x: 0,
  y: 0,
  jumpPressed: false,
  jumpHeld: false,
  turbo: false,
  grabPressed: false,
  actionPressed: false
};
const keys = new Set();

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add('hidden'), 3600);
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
      <span class="kpi-name">${t('credibility')}</span>
      <span class="kpi-val">${cred}%</span>
      <span class="kpi-name">Hitos ${unlockedCount}/5</span>
    </div>`;

  document.getElementById('btn-phone').textContent = t('btn_phone');
  document.getElementById('btn-jump').textContent = t('btn_jump');
  document.getElementById('btn-grab').textContent = t('btn_grab');
  document.getElementById('btn-exit-arcade').textContent = t('btn_exit_arcade');
  quakeBtn.textContent = t('btn_quake');
}

function triggerEarthquake() {
  if (state.quakeOccurred) return;
  state.quakeOccurred = true;
  state.shakeTimer = 1.6;
  quakeBtn.classList.add('hidden');

  for (const b of state.buildings) {
    if (!b.isHouseBlock) {
      b.status = b.postQuakeStatus;
    }
  }
  for (const k of KPI_KEYS) {
    state.kpis[k] = clampKpi(state.kpis[k] - 42);
  }
  state.socialFeed.push({
    author: 'Alerta Rolda',
    tag: 'EMERGENCIA',
    text: t('quake_alert_body')
  });

  updateHud();
  showToast(t('quake_alert_title'));
}

quakeBtn.onclick = triggerEarthquake;

seasonSelect.onchange = () => {
  if (SEASONS.includes(seasonSelect.value)) {
    state.season = seasonSelect.value;
    const baseNpcs = state.npcs.filter((n) => !n.isParaglider);
    state.npcs = [...baseNpcs, ...createSeasonalParagliders(state.season)];
    showToast(t('season_' + state.season));
  }
};

// Teclado
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (e.key === ' ') {
    e.preventDefault();
    if (!input.jumpHeld) input.jumpPressed = true;
    input.jumpHeld = true;
  }
  if (e.key === 'Shift') {
    input.turbo = true;
  }
  if (e.key === 'Control' || k === 'e' || k === 'z' || k === 'j') {
    if (e.key === 'Control') e.preventDefault();
    if (state.mode === 'arcade') input.grabPressed = true;
    else if (state.mode !== 'explorer') input.jumpPressed = true;
    else handleInteract();
  }
  if ((k === 'f' || k === 'x' || k === 'k') && state.mode !== 'explorer') {
    input.actionPressed = true;
  }
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (e.key === ' ') {
    input.jumpHeld = false;
  }
  if (e.key === 'Shift') {
    input.turbo = false;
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
  state.paragliderSession = null;
  state.tejoSession = null;
  state.clarinetSession = null;
  arcadeControls.classList.add('hidden');
  interactBtn.classList.remove('hidden');
}

// Celular Android de Luci
document.getElementById('btn-phone').onclick = () => {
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
};

function findNearbyTarget() {
  const { x, y } = state.player;
  const currentWorld = state.currentWorld || 'rolda_centro';

  // 1. Portales / Puertas de cambio de mundo
  const portal = state.portals.find(
    (p) =>
      p.fromWorld === currentWorld &&
      x >= p.x - 28 &&
      x <= p.x + p.w + 28 &&
      y >= p.y - 28 &&
      y <= p.y + p.h + 28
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

  // 3. NPCs en el mundo actual
  const npc = state.npcs.find(
    (n) => (n.worldId || 'rolda_centro') === currentWorld && Math.hypot(x - n.x, y - n.y) < 76
  );
  if (npc) return { type: 'npc', npc };

  // 4. Edificios interactivos (excluyendo bloques de casas residenciales)
  const building = state.buildings.find(
    (b) =>
      !b.isHouseBlock &&
      (b.worldId || 'rolda_centro') === currentWorld &&
      x >= b.x - 30 &&
      x <= b.x + b.w + 30 &&
      y >= b.y - 30 &&
      y <= b.y + b.h + 30
  );
  if (building) return { type: 'building', building };
  return null;
}

function openNpcDialogue(npc) {
  if (!npc.met) {
    npc.met = true;
    state.socialFeed.push({
      author: npc.name,
      tag: npc.role.split('—')[0].trim(),
      text: state.quakeOccurred ? npc.socialPostPost : npc.socialPostPre
    });
    showToast(`📇 ${npc.name} agregado a Contactos de tu Android`);
  }

  const cred = computeCredibility(state.kpis);
  const byId = Object.fromEntries(state.buildings.map((b) => [b.id, b]));
  dialogueModal.classList.remove('hidden');

  const promptText = state.quakeOccurred ? npc.problemPost : npc.problemPre;
  const optionsHtml = state.quakeOccurred
    ? npc.options
        .map((opt) => {
          const credOk = cred >= opt.minCredibility;
          const bOk =
            !opt.requiresBuilding ||
            ['normalizado', 'mejorado', 'intacto'].includes(byId[opt.requiresBuilding]?.status);
          const locked = !credOk || !bOk;
          const reqHint = !credOk
            ? ` (Requiere Credibilidad ≥ ${opt.minCredibility}%)`
            : !bOk
            ? ` (Requiere normalizar ${byId[opt.requiresBuilding]?.name})`
            : '';
          return `<button class="opt-btn" data-opt="${opt.id}" ${locked ? 'disabled' : ''}>${
            opt.label
          }${reqHint}</button>`;
        })
        .join('')
    : `<button class="opt-btn" id="close-dlg-ok">Seguir recorriendo Rolda</button>`;

  dialogueModal.innerHTML = `
    <div class="dlg-box">
      <div class="dlg-head">
        <strong>${npc.name}</strong>
        <span class="badge">Influencia ${npc.influence}% • Tu Credibilidad ${cred}%</span>
      </div>
      <p class="muted"><strong>${npc.role}</strong></p>
      <p>${promptText}</p>
      <div class="dlg-opts">${optionsHtml}</div>
      <button id="close-dlg-x" class="btn-small">Cerrar</button>
    </div>
  `;

  dialogueModal.querySelector('#close-dlg-x').onclick = () => dialogueModal.classList.add('hidden');
  const okBtn = dialogueModal.querySelector('#close-dlg-ok');
  if (okBtn) okBtn.onclick = () => dialogueModal.classList.add('hidden');

  dialogueModal.querySelectorAll('[data-opt]').forEach((btn) => {
    btn.onclick = () => {
      const opt = npc.options.find((o) => o.id === btn.dataset.opt);
      if (!opt) return;
      state.kpis = applyKpiDelta(state.kpis, opt.delta, state.season);
      npc.resolved = true;
      state.socialFeed.push({
        author: npc.name,
        tag: 'RoldaNet',
        text: opt.socialAfter
      });
      updateHud();
      dialogueModal.classList.add('hidden');
      showToast(opt.reply);
    };
  });
}

function switchWorld(portal) {
  state.currentWorld = portal.toWorld;
  state.player.x = portal.spawnX;
  state.player.y = portal.spawnY;
  const worldMeta = EXTERIOR_WORLDS[portal.toWorld] || EXTERIOR_WORLDS.rolda_centro;
  showToast(`🌍 Has entrado a: ${worldMeta.name}`);
}

function launchParagliderMinigame(building) {
  state.mode = 'paraglider';
  state.paragliderSession = createParagliderSession(building);
  arcadeControls.classList.remove('hidden');
  interactBtn.classList.add('hidden');
  showToast('✈️ ¡Vuelo en Parapente desde Voladero Sirope! Usa Térmicas ☀️ para subir.');
}

function handleInteract() {
  const target = findNearbyTarget();
  if (!target) return;

  if (target.type === 'portal') {
    switchWorld(target.portal);
    return;
  }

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

  if (target.type === 'npc') {
    openNpcDialogue(target.npc);
    return;
  }

  if (target.type === 'building') {
    const b = target.building;
    // 1. En el Voladero Sirope siempre se lanza el Minijuego de Vuelo en Parapente
    if (b.kind === 'paragliding') {
      launchParagliderMinigame(b);
      return;
    }

    // 2. En el Centro Deportivo se lanza el Minijuego de Tejo
    if (b.kind === 'sports') {
      state.mode = 'tejo';
      state.tejoSession = createTejoSession(b);
      arcadeControls.classList.remove('hidden');
      interactBtn.classList.add('hidden');
      showToast('💥 ¡Minijuego de Tejo! Apunta al Bocín y las Mechas para llegar a 15 pts.');
      return;
    }

    // 3. En la Casa de la Cultura se lanza el Minijuego de Clarinete con la Banda Sinfónica
    if (b.kind === 'cultura') {
      state.mode = 'clarinet';
      state.clarinetSession = createClarinetSession(b);
      arcadeControls.classList.remove('hidden');
      interactBtn.classList.add('hidden');
      showToast('🎵 ¡Luci en el Clarinete con la Banda Sinfónica Municipal!');
      return;
    }

    if (b.status === 'destruido' || b.status === 'averiado') {
      state.mode = 'arcade';
      state.arcadeSession = createArcadeSession(b);
      arcadeControls.classList.remove('hidden');
      interactBtn.classList.add('hidden');
      showToast(t('arcade_goal'));
    } else {
      showToast(`${b.name}: ${t('building_' + b.status)}`);
    }
  }
}

interactBtn.onclick = handleInteract;

// Bucle principal
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.elapsed += dt;

  // Disparo automático del terremoto a los 10s solo cuando está en modo explorador
  if (!state.quakeOccurred && state.mode === 'explorer' && state.elapsed > 10) {
    triggerEarthquake();
  }
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);

  let kx = 0;
  let ky = 0;
  if (keys.has('a') || keys.has('arrowleft')) kx -= 1;
  if (keys.has('d') || keys.has('arrowright')) kx += 1;
  if (keys.has('w') || keys.has('arrowup')) ky -= 1;
  if (keys.has('s') || keys.has('arrowdown')) ky += 1;
  const moveX = kx !== 0 ? kx : input.x;
  const moveY = ky !== 0 ? ky : input.y;

  if (state.mode === 'explorer' && !state.phoneOpen && dialogueModal.classList.contains('hidden')) {
    const crisisRecovered = evaluateMilestones(state.buildings, state.kpis)[0]?.unlocked ?? false;
    updateTrafficAndNpcs(state, dt, crisisRecovered);

    const speed = state.cheatActive || input.turbo ? 290 : 210;
    const nextX = state.player.x + moveX * speed * dt;
    const nextY = state.player.y + moveY * speed * dt;

    const currentWorld = state.currentWorld || 'rolda_centro';
    const worldBuildings = state.buildings.filter((b) => (b.worldId || 'rolda_centro') === currentWorld);
    const worldNpcs = state.npcs.filter((n) => (n.worldId || 'rolda_centro') === currentWorld);
    const worldVehicles = currentWorld === 'rolda_centro' ? state.vehicles : [];

    const resolved = resolveBuildingCollision(
      nextX,
      nextY,
      20,
      worldBuildings,
      state.player.x,
      state.player.y,
      worldVehicles,
      worldNpcs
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
      near?.type === 'portal'
        ? `🚪 ${near.portal.name.slice(0, 18)}`
        : near?.type === 'npc'
        ? `💬 ${near.npc.name}`
        : near?.type === 'building'
        ? near.building.kind === 'paragliding'
          ? '✈️ Volar Parapente'
          : near.building.kind === 'sports'
          ? '💥 Jugar Tejo'
          : near.building.kind === 'cultura'
          ? '🎵 Tocar Clarinete'
          : `🏚️ ${near.building.name.slice(0, 14)}`
        : near?.type === 'treasure'
        ? '✨ Abrir Cápsula'
        : t('btn_interact');

    renderExplorer(ctx, canvas, state, now);
    renderMinimap(miniCanvas, state);
  } else if (state.mode === 'arcade' && state.arcadeSession) {
    const res = updateArcadeSession(
      state.arcadeSession,
      { ...input, x: moveX, y: moveY, turbo: input.turbo || state.cheatActive },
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
      b.status = 'normalizado';
      state.kpis = applyKpiDelta(state.kpis, { [b.sector]: 10, resiliencia: 6 }, state.season);
      state.socialFeed.push({
        author: 'Rolda Hoy',
        tag: 'Reconstrucción',
        text: `¡Luci ayudó a normalizar ${b.name}!`
      });
      updateHud();
      exitMinigame();
      showToast(t('arcade_win'));
    }
  } else if (state.mode === 'paraglider' && state.paragliderSession) {
    const res = updateParagliderSession(
      state.paragliderSession,
      { ...input, x: moveX, y: moveY, turbo: input.turbo || state.cheatActive },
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
      b.status = 'mejorado';
      const volMain = state.buildings.find((item) => item.id === 'voladero');
      if (volMain) volMain.status = 'mejorado';
      state.kpis = applyKpiDelta(
        state.kpis,
        { turismo: 14, economia: 10, medioAmbiente: 8, resiliencia: 6 },
        state.season
      );
      state.socialFeed.push({
        author: 'Club Parapente Rolda',
        tag: 'Vuelo Épico',
        text: `¡Luci aterrizó en la Diana Oficial desde el Voladero Sirope con ${res.rings}/7 anillos y ${res.score} pts!`
      });
      updateHud();
      exitMinigame();
      showToast(`✈️ ¡Aterrizaje perfecto en Rolda! (+Turismo y Economía, ${res.score} pts)`);
    }
  } else if (state.mode === 'tejo' && state.tejoSession) {
    const res = updateTejoSession(
      state.tejoSession,
      { ...input, x: moveX, y: moveY, turbo: input.turbo || state.cheatActive },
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
      b.status = 'mejorado';
      state.kpis = applyKpiDelta(state.kpis, { sociedad: 12, turismo: 10, economia: 8 }, state.season);
      state.socialFeed.push({
        author: 'Canchas de Tejo Rolda',
        tag: 'Deporte Tradicional',
        text: `¡Luci ganó el torneo de Tejo con ${res.score} puntos y reactivó el Centro Deportivo!`
      });
      updateHud();
      exitMinigame();
      showToast(`💥🏆 ¡Ganaste en Tejo (${res.score} pts)! Centro Deportivo mejorado.`);
    }
  } else if (state.mode === 'clarinet' && state.clarinetSession) {
    const res = updateClarinetSession(
      state.clarinetSession,
      { ...input, x: moveX, y: moveY, turbo: input.turbo || state.cheatActive },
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
      b.status = 'mejorado';
      state.kpis = applyKpiDelta(state.kpis, { educacion: 14, sociedad: 12, turismo: 9 }, state.season);
      state.socialFeed.push({
        author: 'Casa de la Cultura Rolda',
        tag: 'Banda Sinfónica',
        text: `¡Emocionante concierto de Luci en el clarinete junto a la Banda Sinfónica Municipal! Casa de la Cultura restaurada.`
      });
      updateHud();
      exitMinigame();
      showToast('🎶🏆 ¡Concierto de Clarinete completado! Casa de la Cultura restaurada.');
    }
  }

  requestAnimationFrame(loop);
}

updateHud();
requestAnimationFrame(loop);
