/**
 * ROLDA DEV STUDIO — Suite Independiente de Desarrollador
 * 1) Editor Visual de Mundos (Edificios, Vías, Portales, NPCs, Animales, Mobiliario Colonial)
 * 2) Editor de NPCs, Parapentistas (11 nacionalidades), Diálogos Condicionales, RoldaNet y KPIs
 * 3) Guardado directo a data/worlds.json y data/npcs.json vía dev_server.py + Export/Import CSV/JSON
 */

import { loadGameData } from '../src/engine/dataLoader.js';
import { getSectorAt, WORLD_SECTORS } from '../src/data/sectors.js';
import { ALLOWED_PARAGLIDER_NATIONALITIES } from '../src/data/paragliders.js';
import { KPI_KEYS } from '../src/engine/kpis.js';

const studio = {
  worldWidth: 3200,
  worldHeight: 3600,
  currentWorld: 'rolda_centro',
  worldsMeta: {},
  buildings: [],
  roads: [],
  portals: [],
  urbanDecor: [],
  mysteries: [],
  townNpcs: [],
  paragliders: [],

  // Estado de edición del canvas
  showGrid: true,
  snapToGrid: true,
  zoom: 0.28,
  camX: 40,
  camY: 30,
  isPanning: false,
  panStartX: 0,
  panStartY: 0,
  selectedTool: null, // null = Modo Seleccionar / Mover
  selectedObj: null, // { kind, ref }
  isDraggingObj: false,
  dragOffsetX: 0,
  dragOffsetY: 0,
  hoverWorld: { x: 0, y: 0 },
  undoStack: [],

  // Estado del Editor de NPCs
  npcFilter: 'all',
  npcSearch: '',
  selectedNpcId: null,
  serverWritable: false
};

// DOM refs
const canvas = document.getElementById('world-canvas');
const ctx = canvas.getContext('2d');
const viewport = document.getElementById('viewport');
const coordsHud = document.getElementById('coords-hud');
const toolBanner = document.getElementById('tool-banner');
const worldSelect = document.getElementById('world-select');
const paletteList = document.getElementById('palette-list');
const inspectorBody = document.getElementById('inspector-body');
const inspectorBadge = document.getElementById('inspector-badge');
const serverPill = document.getElementById('server-status-pill');
const toastEl = document.getElementById('studio-toast');
const npcListEl = document.getElementById('npc-list');
const npcEditorMain = document.getElementById('npc-editor-main');

function toast(msg, duration = 3200) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.add('hidden'), duration);
}

function safeInt(val, fallback) {
  const n = parseInt(val, 10);
  return Number.isFinite(n) ? n : fallback;
}

function snap(v) {
  return studio.snapToGrid ? Math.round(v / 10) * 10 : Math.round(v);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getAllNpcs() {
  return [...studio.townNpcs, ...studio.paragliders];
}

function findNpcById(id) {
  return studio.townNpcs.find((n) => n.id === id) || studio.paragliders.find((n) => n.id === id) || null;
}

function pushUndo() {
  const snapshot = JSON.stringify({
    worldsMeta: studio.worldsMeta,
    buildings: studio.buildings,
    roads: studio.roads,
    portals: studio.portals,
    urbanDecor: studio.urbanDecor,
    townNpcs: studio.townNpcs,
    paragliders: studio.paragliders
  });
  studio.undoStack.push(snapshot);
  if (studio.undoStack.length > 25) studio.undoStack.shift();
}

function undo() {
  if (studio.undoStack.length === 0) {
    toast('No hay acciones para deshacer');
    return;
  }
  const prev = JSON.parse(studio.undoStack.pop());
  studio.worldsMeta = prev.worldsMeta;
  studio.buildings = prev.buildings;
  studio.roads = prev.roads;
  studio.portals = prev.portals;
  studio.urbanDecor = prev.urbanDecor;
  studio.townNpcs = prev.townNpcs;
  studio.paragliders = prev.paragliders;
  studio.selectedObj = null;
  refreshWorldSelect();
  renderInspector();
  renderNpcList();
  renderCanvas();
  toast('↩ Acción deshecha');
}

// ==========================================
// 3 MODELOS BASE PARA CREAR EDIFICIOS NUEVOS
// ==========================================
const BUILDING_BASE_MODELS = [
  {
    kind: 'base_colonial',
    label: 'Modelo 1: Colonial Valluno',
    desc: 'Techo de teja de barro, zócalo pintado, ventanas de madera y portón central.',
    icon: '🏘️',
    w: 170,
    h: 115,
    color: '#fdf0d5',
    roof: '#9e2a2b'
  },
  {
    kind: 'base_republican',
    label: 'Modelo 2: Republicano / Neoclásico',
    desc: 'Frontón triangular clásico, 4 columnas, arcos en dos pisos y balcón de hierro.',
    icon: '🏛️',
    w: 200,
    h: 135,
    color: '#f5ebe0',
    roof: '#7f4f24'
  },
  {
    kind: 'base_modern',
    label: 'Modelo 3: Moderno / Institucional',
    desc: 'Losa plana en voladizo, franja celeste y ventanales panorámicos de cristal.',
    icon: '🏢',
    w: 210,
    h: 130,
    color: '#f1f5f9',
    roof: '#1d3557'
  }
];

// ==========================================
// PALETA DEL EDITOR DE MUNDOS
// ==========================================
const PALETTE = {
  buildings: [
    { tool: 'building', kind: 'base_colonial', name: 'Nuevo — Modelo Colonial Valluno', w: 170, h: 115, color: '#fdf0d5', roof: '#9e2a2b', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'base_republican', name: 'Nuevo — Modelo Republicano', w: 200, h: 135, color: '#f5ebe0', roof: '#7f4f24', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'base_modern', name: 'Nuevo — Modelo Moderno', w: 210, h: 130, color: '#f1f5f9', roof: '#1d3557', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'ermita', name: 'La Ermita', w: 220, h: 150, color: '#c85a32', roof: '#8c3b2b', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'sanchebas', name: 'San Sebastián', w: 230, h: 150, color: '#e76f51', roof: '#9e2a2b', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'dospinos', name: 'La Trinidad', w: 210, h: 145, color: '#f2e8cf', roof: '#8c3b2b', postQuakeStatus: 'destruido' },
    { tool: 'building', kind: 'museum', name: 'Museo Rayo', w: 190, h: 135, color: '#f8f9fa', roof: '#2b2d42', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'university', name: 'Universidad — Edificio Nuevo', w: 165, h: 130, color: '#f4a261', roof: '#9e2a2b', postQuakeStatus: 'destruido' },
    { tool: 'building', kind: 'university_republican', name: 'Universidad — Edificio Republicano', w: 165, h: 130, color: '#f5ebe0', roof: '#8c3b2b', postQuakeStatus: 'destruido' },
    { tool: 'building', kind: 'hospital', name: 'Hospital San Antonio', w: 220, h: 125, color: '#ffffff', roof: '#d62828', postQuakeStatus: 'destruido' },
    { tool: 'building', kind: 'cultura', name: 'Casa de la Cultura', w: 220, h: 130, color: '#e9c46a', roof: '#b5651d', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'sports', name: 'Canchas de Tejo', w: 220, h: 135, color: '#3f8f5c', roof: '#7f5539', postQuakeStatus: 'averiado' },
    { tool: 'building', kind: 'farm', name: 'Granja Agroecológica', w: 220, h: 150, color: '#dda15e', roof: '#9e2a2b', postQuakeStatus: 'averiado', minigame: 'crops' },
    { tool: 'building', kind: 'white_hostel', name: 'Hostal Blanco', w: 170, h: 125, color: '#ffffff', roof: '#1d3557', postQuakeStatus: 'normalizado' },
    { tool: 'building', kind: 'park', name: 'Parque del Samán', w: 220, h: 170, color: '#4e9a51', roof: '#2d6a4f', postQuakeStatus: 'normalizado' },
    { tool: 'building', kind: 'obelisk', name: 'Obelisco / Glorieta', w: 210, h: 175, color: '#52b788', roof: '#ffffff', postQuakeStatus: 'normalizado' },
    { tool: 'building', kind: 'house', name: 'Casa Colonial', w: 145, h: 95, color: '#f8edeb', roof: '#8c3b2b', postQuakeStatus: 'averiado' }
  ],
  roads: [
    { tool: 'road_h', name: 'Calle Principal Horizontal (92px)', h: 92 },
    { tool: 'road_h', name: 'Calle Secundaria Horizontal (78px)', h: 78 },
    { tool: 'road_v', name: 'Carrera Principal Vertical (92px)', w: 92 },
    { tool: 'road_v', name: 'Carrera Secundaria Vertical (78px)', w: 78 }
  ],
  portals: [
    { tool: 'portal', name: 'Puerta a Otro Mundo', w: 220, h: 95, color: '#ffd166' }
  ],
  npcs: [
    { tool: 'npc', name: 'Nuevo Ciudadano', role: 'Vecino de Rolda', gender: 'M', shirt: '#2a9d8f', hair: '#2b1b17', influence: 55 },
    { tool: 'npc', name: 'Brigada Juvenil (Grupo)', role: 'Grupo de Jóvenes Voluntarios', gender: 'G', isBrigade: true, shirt: '#f97316', hair: '#1b1b1b', influence: 76 },
    { tool: 'paraglider', name: 'Nuevo Piloto Parapente', gender: 'M', nationality: 'Canadá', flag: '🇨🇦', flightStyle: 'freeflyer', shirt: '#00b4d8', hair: '#3d2616', influence: 45 }
  ],
  animals: [
    { tool: 'animal', animalType: 'dog', name: 'Perro Criollo' },
    { tool: 'animal', animalType: 'cat', name: 'Gato Urbano' },
    { tool: 'animal', animalType: 'horse', name: 'Caballo Campesino' },
    { tool: 'animal', animalType: 'cow', name: 'Vaca Lechera' },
    { tool: 'animal', animalType: 'bird', name: 'Ave de Plaza' }
  ],
  decor: [
    { tool: 'decor', decorType: 'colonial_lantern', name: 'Farola Colonial (Sin Cables)', h: 42 },
    { tool: 'decor', decorType: 'fountain', name: 'Fuente de Piedra', r: 24 },
    { tool: 'decor', decorType: 'urban_tree', treeKind: 'saman', name: 'Árbol Samán', r: 28 },
    { tool: 'decor', decorType: 'urban_tree', treeKind: 'guayacan', name: 'Guayacán Amarillo', r: 26 },
    { tool: 'decor', decorType: 'bench', name: 'Banca de Parque', w: 34, h: 14 },
    { tool: 'decor', decorType: 'flower_pot', name: 'Maceta con Flores', flowerColor: '#ff006e' }
  ]
};

function iconFor(item) {
  if (item.tool === 'building') {
    if (item.kind === 'base_colonial') return '🏘️';
    if (item.kind === 'base_modern') return '🏢';
    return '🏛️';
  }
  if (item.tool === 'road_h' || item.tool === 'road_v') return '🛣️';
  if (item.tool === 'portal') return '🚪';
  if (item.tool === 'paraglider') return '🪂';
  if (item.tool === 'npc') return item.isBrigade ? '👷' : '👤';
  if (item.tool === 'animal') return item.animalType === 'dog' ? '🐕' : item.animalType === 'horse' ? '🐎' : item.animalType === 'cow' ? '🐄' : item.animalType === 'bird' ? '🕊️' : '🐱';
  if (item.tool === 'decor') return item.decorType === 'fountain' ? '⛲' : item.decorType === 'colonial_lantern' ? '🏮' : item.decorType === 'bench' ? '🪑' : '🌳';
  return '📦';
}

function setActiveTool(toolItem) {
  studio.selectedTool = toolItem ? { ...toolItem } : null;
  paletteList.querySelectorAll('.palette-item').forEach((el) => el.classList.remove('active'));
  if (studio.selectedTool) {
    viewport.classList.add('placing');
    toolBanner.textContent = `Colocando: ${studio.selectedTool.name} (Clic izquierdo coloca • Esc o Clic derecho cancela)`;
    toolBanner.classList.remove('hidden');
  } else {
    viewport.classList.remove('placing');
    toolBanner.classList.add('hidden');
  }
  renderCanvas();
}

function renderPalette(cat) {
  const items = PALETTE[cat] || [];
  paletteList.innerHTML = items
    .map(
      (it, idx) => `
      <div class="palette-item" data-cat="${cat}" data-idx="${idx}">
        <span class="palette-icon">${iconFor(it)}</span>
        <div>
          <div class="palette-label">${escapeHtml(it.name)}</div>
          <div class="palette-sub">${escapeHtml(it.kind || it.decorType || it.animalType || it.tool)}</div>
        </div>
      </div>`
    )
    .join('');

  paletteList.querySelectorAll('.palette-item').forEach((el) => {
    el.onclick = () => {
      const item = PALETTE[el.dataset.cat][Number(el.dataset.idx)];
      setActiveTool(item);
      el.classList.add('active');
    };
  });
}

document.querySelectorAll('.palette-tab').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('.palette-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderPalette(btn.dataset.cat);
  };
});

// ==========================================
// RENDERIZADO DEL CANVAS DEL MUNDO
// ==========================================
function resizeCanvas() {
  canvas.width = viewport.clientWidth;
  canvas.height = viewport.clientHeight;
  renderCanvas();
}
window.addEventListener('resize', resizeCanvas);

function screenToWorld(sx, sy) {
  return {
    x: (sx - studio.camX) / studio.zoom,
    y: (sy - studio.camY) / studio.zoom
  };
}

function renderCanvas() {
  if (!canvas.width || !canvas.height) return;
  ctx.fillStyle = '#080d19';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(studio.camX, studio.camY);
  ctx.scale(studio.zoom, studio.zoom);

  const meta = studio.worldsMeta[studio.currentWorld] || { bgNormal: '#4a7c59', name: studio.currentWorld };
  ctx.fillStyle = meta.bgNormal || '#4a7c59';
  ctx.fillRect(0, 0, studio.worldWidth, studio.worldHeight);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, studio.worldWidth, studio.worldHeight);

  // Cuadrícula sectorial
  if (studio.showGrid) {
    const sec = WORLD_SECTORS[studio.currentWorld] || WORLD_SECTORS.rolda_centro;
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.38)';
    ctx.lineWidth = 2;
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'left';
    for (let c = 0; c < sec.cols; c++) {
      for (let r = 0; r < sec.rows; r++) {
        const x = c * sec.cellW;
        const y = r * sec.cellH;
        ctx.strokeRect(x, y, sec.cellW, sec.cellH);
        ctx.fillStyle = 'rgba(255, 209, 102, 0.25)';
        ctx.fillText(`${sec.colLabels[c]}${sec.rowLabels[r]}`, x + 22, y + 54);
      }
    }
  }

  const cw = studio.currentWorld;

  // 1. Vías del mundo actual
  for (const rd of studio.roads.filter((r) => (r.worldId || 'rolda_centro') === cw)) {
    if (rd.type === 'road_h') {
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(0, rd.y - 8, studio.worldWidth, (rd.h || 84) + 16);
      ctx.fillStyle = '#495057';
      ctx.fillRect(0, rd.y, studio.worldWidth, rd.h || 84);
      ctx.fillStyle = '#ffd166';
      for (let lx = 24; lx < studio.worldWidth; lx += 70) {
        ctx.fillRect(lx, rd.y + (rd.h || 84) / 2 - 2, 32, 4);
      }
    } else {
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(rd.x - 8, 0, (rd.w || 84) + 16, studio.worldHeight);
      ctx.fillStyle = '#495057';
      ctx.fillRect(rd.x, 0, rd.w || 84, studio.worldHeight);
      ctx.fillStyle = '#ffd166';
      for (let ly = 24; ly < studio.worldHeight; ly += 70) {
        ctx.fillRect(rd.x + (rd.w || 84) / 2 - 2, ly, 4, 32);
      }
    }
    if (studio.selectedObj?.ref === rd) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 5;
      if (rd.type === 'road_h') ctx.strokeRect(0, rd.y, studio.worldWidth, rd.h || 84);
      else ctx.strokeRect(rd.x, 0, rd.w || 84, studio.worldHeight);
    }
  }

  // 2. Portales del mundo actual
  for (const p of studio.portals.filter((x) => x.fromWorld === cw)) {
    ctx.fillStyle = p.color || '#ffd166';
    ctx.globalAlpha = 0.72;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`🚪 ${(p.name || p.toWorld).slice(0, 20)}`, p.x + p.w / 2, p.y + p.h / 2 + 5);
    if (studio.selectedObj?.ref === p) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 5;
      ctx.strokeRect(p.x - 4, p.y - 4, p.w + 8, p.h + 8);
    }
  }

  // 3. Edificios del mundo actual
  for (const b of studio.buildings.filter((x) => (x.worldId || 'rolda_centro') === cw)) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(b.x + 8, b.y + 8, b.w, b.h);
    ctx.fillStyle = b.color || '#cbd5e1';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = b.roof || '#8c3b2b';
    if (b.kind === 'base_republican') {
      // Techo con frontón triangular clásico
      ctx.fillRect(b.x - 4, b.y - 10, b.w + 8, 12);
      ctx.beginPath();
      ctx.moveTo(b.x + b.w * 0.2, b.y - 10);
      ctx.lineTo(b.x + b.w / 2, b.y - 30);
      ctx.lineTo(b.x + b.w * 0.8, b.y - 10);
      ctx.closePath();
      ctx.fill();
    } else if (b.kind === 'base_modern') {
      // Losa moderna con franja celeste y ventanal panorámico
      ctx.fillRect(b.x - 6, b.y - 14, b.w + 12, 16);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(b.x - 4, b.y - 2, b.w + 8, 4);
      ctx.fillRect(b.x + 12, b.y + 34, Math.max(12, b.w - 24), 16);
    } else if (b.kind === 'base_colonial') {
      // Alero inclinado de teja + zócalo inferior
      ctx.beginPath();
      ctx.moveTo(b.x - 6, b.y + 4);
      ctx.lineTo(b.x + 12, b.y - 20);
      ctx.lineTo(b.x + b.w - 12, b.y - 20);
      ctx.lineTo(b.x + b.w + 6, b.y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(b.x, b.y + b.h - 12, b.w, 12);
    } else {
      ctx.fillRect(b.x, b.y - 16, b.w, 20);
    }
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.fillRect(b.x + 6, b.y + 6, Math.max(20, b.w - 12), 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText((b.shortName || b.name || '').slice(0, 22), b.x + b.w / 2, b.y + 20);
    if (studio.selectedObj?.ref === b) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 5;
      ctx.strokeRect(b.x - 5, b.y - 24, b.w + 10, b.h + 29);
    }
  }

  // 4. Mobiliario Urbano del mundo actual
  for (const dec of studio.urbanDecor.filter((x) => (x.worldId || 'rolda_centro') === cw)) {
    if (dec.type === 'colonial_lantern') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(dec.x - 3, dec.y - 34, 6, 34);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(dec.x - 6, dec.y - 42, 12, 9);
    } else if (dec.type === 'fountain') {
      ctx.fillStyle = '#6c757d';
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, dec.r || 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00b4d8';
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, (dec.r || 24) - 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (dec.type === 'bench') {
      ctx.fillStyle = '#8d5b4c';
      ctx.fillRect(dec.x - 16, dec.y - 6, 32, 12);
    } else if (dec.type === 'flower_pot') {
      ctx.fillStyle = dec.flowerColor || '#ff006e';
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = dec.treeKind === 'guayacan' ? '#ffbe0b' : '#2d6a4f';
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, dec.r || 26, 0, Math.PI * 2);
      ctx.fill();
    }
    if (studio.selectedObj?.ref === dec) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 4;
      ctx.strokeRect(dec.x - 24, dec.y - 24, 48, 48);
    }
  }

  // 5. NPCs, Brigada, Parapentistas y Animales del mundo actual
  for (const n of getAllNpcs().filter((x) => (x.worldId || 'rolda_centro') === cw)) {
    ctx.fillStyle = n.isBrigade ? '#f97316' : n.isParaglider ? (n.shirt || '#00b4d8') : n.isAnimal ? '#a47148' : (n.shirt || '#3a86ff');
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.isBrigade ? 24 : 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    const lbl = n.isParaglider ? `${n.flag || '🪂'} ${n.name.split(' ')[0]}` : n.name.split(' ')[0];
    ctx.fillText(lbl, n.x, n.y + 30);
    if (studio.selectedObj?.ref === n) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 4;
      ctx.strokeRect(n.x - 26, n.y - 26, 52, 62);
    }
  }

  // 6. Ghost Preview de herramienta activa
  if (studio.selectedTool) {
    const t = studio.selectedTool;
    const hx = snap(studio.hoverWorld.x);
    const hy = snap(studio.hoverWorld.y);
    ctx.save();
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
    if (t.tool === 'building' || t.tool === 'portal') {
      ctx.fillRect(hx, hy, t.w || 180, t.h || 120);
      ctx.strokeRect(hx, hy, t.w || 180, t.h || 120);
    } else if (t.tool === 'road_h') {
      ctx.fillRect(0, hy, studio.worldWidth, t.h || 84);
      ctx.strokeRect(0, hy, studio.worldWidth, t.h || 84);
    } else if (t.tool === 'road_v') {
      ctx.fillRect(hx, 0, t.w || 84, studio.worldHeight);
      ctx.strokeRect(hx, 0, t.w || 84, studio.worldHeight);
    } else {
      ctx.beginPath();
      ctx.arc(hx, hy, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ==========================================
// INTERACCIÓN EN CANVAS (SIN BLOQUEOS)
// ==========================================
function hitTest(wx, wy) {
  const cw = studio.currentWorld;
  const npcs = getAllNpcs().filter((x) => (x.worldId || 'rolda_centro') === cw);
  for (let i = npcs.length - 1; i >= 0; i--) {
    const n = npcs[i];
    if (Math.hypot(wx - n.x, wy - n.y) < (n.isBrigade ? 28 : 22)) {
      return { kind: 'npc', ref: n };
    }
  }
  const decs = studio.urbanDecor.filter((x) => (x.worldId || 'rolda_centro') === cw);
  for (let i = decs.length - 1; i >= 0; i--) {
    const d = decs[i];
    if (Math.hypot(wx - d.x, wy - d.y) < 26) return { kind: 'decor', ref: d };
  }
  const portals = studio.portals.filter((x) => x.fromWorld === cw);
  for (let i = portals.length - 1; i >= 0; i--) {
    const p = portals[i];
    if (wx >= p.x && wx <= p.x + p.w && wy >= p.y && wy <= p.y + p.h) return { kind: 'portal', ref: p };
  }
  const blds = studio.buildings.filter((x) => (x.worldId || 'rolda_centro') === cw);
  for (let i = blds.length - 1; i >= 0; i--) {
    const b = blds[i];
    if (wx >= b.x && wx <= b.x + b.w && wy >= b.y - 16 && wy <= b.y + b.h) return { kind: 'building', ref: b };
  }
  const rds = studio.roads.filter((r) => (r.worldId || 'rolda_centro') === cw);
  for (let i = rds.length - 1; i >= 0; i--) {
    const r = rds[i];
    if (r.type === 'road_h' && wy >= r.y && wy <= r.y + (r.h || 84)) return { kind: 'road', ref: r };
    if (r.type === 'road_v' && wx >= r.x && wx <= r.x + (r.w || 84)) return { kind: 'road', ref: r };
  }
  return null;
}

function placeToolAt(wx, wy, t) {
  pushUndo();
  const rx = snap(wx);
  const ry = snap(wy);
  const cw = studio.currentWorld;

  if (t.tool === 'building') {
    const nb = {
      id: `bld_${Date.now()}`,
      worldId: cw,
      kind: t.kind || 'base_colonial',
      name: t.name,
      shortName: t.shortName || t.name.slice(0, 18),
      x: rx,
      y: ry,
      w: t.w || 180,
      h: t.h || 120,
      color: t.color || '#f8f9fa',
      roof: t.roof || '#8c3b2b',
      sector: t.sector || 'resiliencia',
      status: 'intacto',
      damageStatus: 'normalizado',
      postQuakeStatus: t.postQuakeStatus || 'averiado',
      minigame: t.minigame || 'arcade'
    };
    studio.buildings.push(nb);
    studio.selectedObj = { kind: 'building', ref: nb };
    toast(`🏛️ Edificio "${nb.name}" agregado en (${rx}, ${ry})`);
  } else if (t.tool === 'road_h') {
    const nr = { id: `rd_${Date.now()}`, worldId: cw, type: 'road_h', x: 0, y: ry, w: studio.worldWidth, h: t.h || 84, label: t.name };
    studio.roads.push(nr);
    studio.selectedObj = { kind: 'road', ref: nr };
    toast(`🛣️ Vía horizontal agregada en Y=${ry}`);
  } else if (t.tool === 'road_v') {
    const nr = { id: `rd_${Date.now()}`, worldId: cw, type: 'road_v', x: rx, y: 0, w: t.w || 84, h: studio.worldHeight, label: t.name };
    studio.roads.push(nr);
    studio.selectedObj = { kind: 'road', ref: nr };
    toast(`🛣️ Vía vertical agregada en X=${rx}`);
  } else if (t.tool === 'portal') {
    const worldIds = Object.keys(studio.worldsMeta);
    const dest = worldIds.find((id) => id !== cw) || 'rolda_centro';
    const np = {
      id: `portal_${Date.now()}`,
      fromWorld: cw,
      toWorld: dest,
      name: `Paso a ${studio.worldsMeta[dest]?.name || dest}`,
      subtitle: 'Puerta entre mundos',
      x: rx,
      y: ry,
      w: t.w || 220,
      h: t.h || 95,
      spawnX: 1600,
      spawnY: 1800,
      color: t.color || '#ffd166'
    };
    studio.portals.push(np);
    studio.selectedObj = { kind: 'portal', ref: np };
    toast(`🚪 Portal hacia "${dest}" agregado`);
  } else if (t.tool === 'npc' || t.tool === 'animal') {
    const nn = {
      id: `${t.tool}_${Date.now()}`,
      name: t.name,
      role: t.role || (t.tool === 'animal' ? 'Animal local' : 'Ciudadano de Rolda'),
      gender: t.gender || 'M',
      isAnimal: t.tool === 'animal',
      animalType: t.animalType,
      isBrigade: !!t.isBrigade,
      influence: t.influence || 55,
      worldId: cw,
      sectorCode: getSectorAt(cw, rx, ry)?.coord || 'B2',
      x: rx,
      y: ry,
      shirt: t.shirt || '#2a9d8f',
      hair: t.hair || '#2b1b17',
      behavior: t.tool === 'animal' ? 'animal_roam' : 'static',
      roaming: t.tool === 'animal' || !!t.isBrigade,
      speed: 24,
      dialogues: [
        { id: `d_${Date.now()}`, conditions: {}, text: `¡Hola Luci! Soy ${t.name}.`, options: [] }
      ]
    };
    studio.townNpcs.push(nn);
    studio.selectedObj = { kind: 'npc', ref: nn };
    renderNpcList();
    toast(`👤 "${nn.name}" colocado en el mapa`);
  } else if (t.tool === 'paraglider') {
    const npg = {
      id: `pg_${Date.now()}`,
      name: t.name,
      role: `Parapentista ${t.flightStyle} — ${t.flag} ${t.nationality}`,
      gender: t.gender || 'M',
      nationality: t.nationality || 'Canadá',
      flag: t.flag || '🇨🇦',
      flightStyle: t.flightStyle || 'freeflyer',
      isParaglider: true,
      influence: t.influence || 45,
      worldId: cw,
      sectorCode: getSectorAt(cw, rx, ry)?.coord || 'B2',
      x: rx,
      y: ry,
      shirt: t.shirt || '#00b4d8',
      hair: t.hair || '#3d2616',
      behavior: 'roam_slow',
      roaming: true,
      speed: 22,
      dialogues: [
        { id: `d_${Date.now()}`, conditions: {}, text: `[${t.flag} ${t.nationality} • ${t.flightStyle}] ¡Hola Luci! Vengo a volar en Rolda.`, options: [] }
      ]
    };
    studio.paragliders.push(npg);
    studio.selectedObj = { kind: 'npc', ref: npg };
    renderNpcList();
    toast(`🪂 Parapentista "${npg.name}" colocado`);
  } else if (t.tool === 'decor') {
    const nd = {
      id: `dec_${Date.now()}`,
      worldId: cw,
      type: t.decorType,
      treeKind: t.treeKind,
      x: rx,
      y: ry,
      h: t.h || 42,
      r: t.r || 26,
      w: t.w || 34,
      flowerColor: t.flowerColor
    };
    studio.urbanDecor.push(nd);
    studio.selectedObj = { kind: 'decor', ref: nd };
    toast(`🌳 "${t.name}" colocado`);
  }

  renderInspector();
  renderCanvas();
}

viewport.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (studio.selectedTool) {
    setActiveTool(null);
    toast('👆 Modo Seleccionar / Mover');
  }
});

viewport.addEventListener('mousedown', (e) => {
  if (e.button === 2) return;
  const rect = canvas.getBoundingClientRect();
  const wp = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);

  if (e.button === 1 || e.shiftKey) {
    studio.isPanning = true;
    studio.panStartX = e.clientX - studio.camX;
    studio.panStartY = e.clientY - studio.camY;
    return;
  }

  if (studio.selectedTool) {
    placeToolAt(wp.x, wp.y, studio.selectedTool);
    return;
  }

  const hit = hitTest(wp.x, wp.y);
  studio.selectedObj = hit;
  if (hit) {
    pushUndo();
    studio.isDraggingObj = true;
    studio.dragOffsetX = wp.x - (hit.ref.x || 0);
    studio.dragOffsetY = wp.y - (hit.ref.y || 0);
  } else {
    studio.isPanning = true;
    studio.panStartX = e.clientX - studio.camX;
    studio.panStartY = e.clientY - studio.camY;
  }
  renderInspector();
  renderCanvas();
});

window.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const wp = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  studio.hoverWorld = wp;
  const sec = getSectorAt(studio.currentWorld, wp.x, wp.y);
  coordsHud.textContent = `X: ${Math.round(wp.x)} | Y: ${Math.round(wp.y)} | Sector: [${sec?.coord || '--'}] ${sec?.name?.slice(0, 28) || studio.currentWorld} | Zoom: ${Math.round(studio.zoom * 100)}%`;

  if (studio.isPanning) {
    studio.camX = e.clientX - studio.panStartX;
    studio.camY = e.clientY - studio.panStartY;
    renderCanvas();
    return;
  }

  if (studio.isDraggingObj && studio.selectedObj) {
    const obj = studio.selectedObj.ref;
    if (studio.selectedObj.kind === 'road') {
      if (obj.type === 'road_h') obj.y = snap(wp.y - studio.dragOffsetY);
      else obj.x = snap(wp.x - studio.dragOffsetX);
    } else {
      obj.x = snap(wp.x - studio.dragOffsetX);
      obj.y = snap(wp.y - studio.dragOffsetY);
    }
    renderInspector();
    renderCanvas();
    return;
  }

  if (studio.selectedTool) renderCanvas();
});

window.addEventListener('mouseup', () => {
  studio.isPanning = false;
  studio.isDraggingObj = false;
});

viewport.addEventListener('wheel', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const before = screenToWorld(mx, my);
  const factor = e.deltaY < 0 ? 1.15 : 0.87;
  studio.zoom = Math.max(0.12, Math.min(1.8, studio.zoom * factor));
  studio.camX = mx - before.x * studio.zoom;
  studio.camY = my - before.y * studio.zoom;
  renderCanvas();
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  if (e.key === 'Escape') setActiveTool(null);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    undo();
  }
  if ((e.key === 'Delete' || e.key === 'Backspace') && studio.selectedObj) {
    deleteSelectedObject();
  }
});

function deleteSelectedObject() {
  if (!studio.selectedObj) return;
  pushUndo();
  const { kind, ref } = studio.selectedObj;
  if (kind === 'building') studio.buildings = studio.buildings.filter((x) => x !== ref);
  else if (kind === 'road') studio.roads = studio.roads.filter((x) => x !== ref);
  else if (kind === 'portal') studio.portals = studio.portals.filter((x) => x !== ref);
  else if (kind === 'decor') studio.urbanDecor = studio.urbanDecor.filter((x) => x !== ref);
  else if (kind === 'npc') {
    studio.townNpcs = studio.townNpcs.filter((x) => x !== ref);
    studio.paragliders = studio.paragliders.filter((x) => x !== ref);
    renderNpcList();
  }
  studio.selectedObj = null;
  renderInspector();
  renderCanvas();
  toast('🗑️ Elemento eliminado');
}

// ==========================================
// CREADOR DE EDIFICIOS NUEVOS (3 MODELOS BASE)
// ==========================================
function openNewBuildingCreator(initialKind = 'base_colonial') {
  studio.selectedObj = null;
  const base = BUILDING_BASE_MODELS.find((m) => m.kind === initialKind) || BUILDING_BASE_MODELS[0];
  inspectorBadge.textContent = 'Nuevo Edificio';

  const modelCards = BUILDING_BASE_MODELS.map(
    (m) => `
    <label style="display:flex;gap:8px;align-items:flex-start;padding:7px;margin-bottom:6px;border-radius:6px;cursor:pointer;border:1px solid ${
      m.kind === base.kind ? '#38bdf8' : '#334155'
    };background:${m.kind === base.kind ? 'rgba(56,189,248,0.14)' : '#0f172a'};">
      <input type="radio" name="nb-model" value="${m.kind}" ${m.kind === base.kind ? 'checked' : ''} style="margin-top:3px;" />
      <div>
        <div style="font-size:12px;font-weight:700;color:#fff;">${m.icon} ${m.label}</div>
        <div style="font-size:10.5px;color:#94a3b8;line-height:1.3;">${m.desc}</div>
      </div>
    </label>`
  ).join('');

  inspectorBody.innerHTML = `
    <div style="margin-bottom:8px;">
      <div style="font-size:11.5px;font-weight:700;color:#ffd166;margin-bottom:6px;">1. Elige un Modelo Base (3 estilos)</div>
      ${modelCards}
    </div>
    <div class="field"><label>2. Nombre del Edificio</label><input id="nb-name" value="Edificio Nuevo" /></div>
    <div class="field"><label>Letrero Superior en Fachada</label><input id="nb-short" value="Edificio Nuevo" /></div>
    <div class="grid-2">
      <div class="field"><label>Ancho (W)</label><input type="number" id="nb-w" value="${base.w}" /></div>
      <div class="field"><label>Alto (H)</label><input type="number" id="nb-h" value="${base.h}" /></div>
      <div class="field"><label>Color Pared</label><input type="color" id="nb-col" value="${base.color}" style="height:32px;padding:2px;" /></div>
      <div class="field"><label>Color Techo / Acento</label><input type="color" id="nb-roof" value="${base.roof}" style="height:32px;padding:2px;" /></div>
    </div>
    <div class="field"><label>Daño tras Terremoto 7.5</label>
      <select id="nb-pq">
        <option value="averiado" selected>Averiado (Grietas)</option>
        <option value="destruido">Destruido (Daño grave)</option>
        <option value="normalizado">Sin daño (Intacto)</option>
      </select>
    </div>
    <div class="grid-2">
      <div class="field"><label>Sector KPI</label>
        <select id="nb-sector">
          <option value="resiliencia">Resiliencia</option>
          <option value="economia">Economía</option>
          <option value="sociedad">Sociedad</option>
          <option value="educacion">Educación</option>
          <option value="empleo">Empleo</option>
          <option value="medioAmbiente">Ambiente</option>
          <option value="turismo">Turismo</option>
          <option value="movilidad">Movilidad</option>
        </select>
      </div>
      <div class="field"><label>Minijuego</label>
        <select id="nb-mini">
          <option value="arcade" selected>Arcade Obra</option>
          <option value="crops">Cultivos N-P-K</option>
          <option value="none">Ninguno</option>
        </select>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
      <button class="btn btn-primary" id="nb-activate-brush" style="width:100%;">🖌️ Activar para Colocar en Mapa</button>
      <button class="btn btn-info" id="nb-place-center" style="width:100%;">📍 Colocar Ahora en Centro de Vista</button>
    </div>
  `;

  let selectedModel = base.kind;
  inspectorBody.querySelectorAll('input[name="nb-model"]').forEach((rad) => {
    rad.onchange = () => {
      selectedModel = rad.value;
      const preset = BUILDING_BASE_MODELS.find((m) => m.kind === selectedModel);
      if (preset) {
        inspectorBody.querySelector('#nb-w').value = preset.w;
        inspectorBody.querySelector('#nb-h').value = preset.h;
        inspectorBody.querySelector('#nb-col').value = preset.color;
        inspectorBody.querySelector('#nb-roof').value = preset.roof;
      }
      inspectorBody.querySelectorAll('input[name="nb-model"]').forEach((r) => {
        const lbl = r.closest('label');
        lbl.style.borderColor = r.checked ? '#38bdf8' : '#334155';
        lbl.style.background = r.checked ? 'rgba(56,189,248,0.14)' : '#0f172a';
      });
    };
  });

  const buildSpec = () => {
    const name = (inspectorBody.querySelector('#nb-name').value || 'Edificio Nuevo').trim();
    const shortName = (inspectorBody.querySelector('#nb-short').value || name).trim();
    return {
      tool: 'building',
      kind: selectedModel,
      name,
      shortName,
      w: Math.max(60, safeInt(inspectorBody.querySelector('#nb-w').value, 180)),
      h: Math.max(60, safeInt(inspectorBody.querySelector('#nb-h').value, 120)),
      color: inspectorBody.querySelector('#nb-col').value,
      roof: inspectorBody.querySelector('#nb-roof').value,
      postQuakeStatus: inspectorBody.querySelector('#nb-pq').value,
      sector: inspectorBody.querySelector('#nb-sector').value,
      minigame: inspectorBody.querySelector('#nb-mini').value
    };
  };

  inspectorBody.querySelector('#nb-activate-brush').onclick = () => {
    const spec = buildSpec();
    setActiveTool(spec);
    toast(`🏗️ Haz clic en el mapa para colocar "${spec.name}"`);
  };

  inspectorBody.querySelector('#nb-place-center').onclick = () => {
    const spec = buildSpec();
    const center = screenToWorld(canvas.width / 2, canvas.height / 2);
    placeToolAt(center.x - spec.w / 2, center.y - spec.h / 2, spec);
    renderInspector();
    renderCanvas();
  };
}

const btnNewBuilding = document.getElementById('btn-new-building');
if (btnNewBuilding) {
  btnNewBuilding.onclick = () => openNewBuildingCreator('base_colonial');
}

// ==========================================
// INSPECTOR SEGURO DEL EDITOR DE MUNDOS
// ==========================================
function renderInspector() {
  if (!studio.selectedObj) {
    inspectorBadge.textContent = 'Ninguno';
    inspectorBody.innerHTML = `<p class="muted">Haz clic en cualquier edificio, vía, portal, NPC o mobiliario para moverlo o editarlo, o usa <strong>🏗️ Crear Edificio Nuevo</strong> para diseñar uno desde los 3 modelos base.</p>`;
    return;
  }

  const { kind, ref } = studio.selectedObj;

  if (kind === 'building') {
    inspectorBadge.textContent = 'Edificio';
    const baseOpts = [
      ['base_colonial', '🏘️ Modelo Base 1: Colonial Valluno'],
      ['base_republican', '🏛️ Modelo Base 2: Republicano / Neoclásico'],
      ['base_modern', '🏢 Modelo Base 3: Moderno / Institucional'],
      ['house', 'Casa Barrial'],
      ['ermita', 'La Ermita'],
      ['sanchebas', 'San Sebastián'],
      ['dospinos', 'La Trinidad'],
      ['museum', 'Museo Rayo'],
      ['hospital', 'Hospital San Antonio'],
      ['university', 'Universidad Nuevo'],
      ['university_republican', 'Universidad Republicano'],
      ['cultura', 'Casa de la Cultura'],
      ['sports', 'Canchas de Tejo'],
      ['farm', 'Granja Agroecológica'],
      ['white_hostel', 'Hostal Blanco'],
      ['park', 'Parque'],
      ['obelisk', 'Obelisco']
    ];
    const hasCurrent = baseOpts.some(([k]) => k === ref.kind);
    if (!hasCurrent && ref.kind) baseOpts.push([ref.kind, ref.kind]);

    inspectorBody.innerHTML = `
      <div class="field"><label>Nombre</label><input id="ins-name" value="${escapeHtml(ref.name)}" /></div>
      <div class="field"><label>Letrero Fachada</label><input id="ins-short" value="${escapeHtml(ref.shortName || ref.name)}" /></div>
      <div class="field"><label>Modelo Arquitectónico Base</label>
        <select id="ins-kind">
          ${baseOpts.map(([val, lbl]) => `<option value="${val}" ${ref.kind === val ? 'selected' : ''}>${lbl}</option>`).join('')}
        </select>
      </div>
      <div class="grid-2">
        <div class="field"><label>X</label><input type="number" id="ins-x" value="${ref.x}" /></div>
        <div class="field"><label>Y</label><input type="number" id="ins-y" value="${ref.y}" /></div>
        <div class="field"><label>Ancho (W)</label><input type="number" id="ins-w" value="${ref.w}" /></div>
        <div class="field"><label>Alto (H)</label><input type="number" id="ins-h" value="${ref.h}" /></div>
      </div>
      <div class="field"><label>Daño al ocurrir Terremoto 7.5</label>
        <select id="ins-pq">
          <option value="normalizado" ${ref.postQuakeStatus === 'normalizado' ? 'selected' : ''}>Sin daño (Intacto)</option>
          <option value="averiado" ${ref.postQuakeStatus === 'averiado' ? 'selected' : ''}>Averiado (Grietas)</option>
          <option value="destruido" ${ref.postQuakeStatus === 'destruido' ? 'selected' : ''}>Destruido (Daño grave)</option>
        </select>
      </div>
      <div class="grid-2">
        <div class="field"><label>Color Pared</label><input type="color" id="ins-col" value="${ref.color || '#f8f9fa'}" style="height:32px;padding:2px;" /></div>
        <div class="field"><label>Color Techo</label><input type="color" id="ins-roof" value="${ref.roof || '#8c3b2b'}" style="height:32px;padding:2px;" /></div>
      </div>
      <button class="btn btn-danger" id="ins-del" style="width:100%;margin-top:8px;">🗑️ Eliminar Edificio</button>
    `;
    inspectorBody.querySelector('#ins-name').oninput = (e) => { ref.name = e.target.value; renderCanvas(); };
    inspectorBody.querySelector('#ins-short').oninput = (e) => { ref.shortName = e.target.value; renderCanvas(); };
    inspectorBody.querySelector('#ins-kind').onchange = (e) => { ref.kind = e.target.value; renderCanvas(); };
    inspectorBody.querySelector('#ins-x').oninput = (e) => { ref.x = safeInt(e.target.value, ref.x); renderCanvas(); };
    inspectorBody.querySelector('#ins-y').oninput = (e) => { ref.y = safeInt(e.target.value, ref.y); renderCanvas(); };
    inspectorBody.querySelector('#ins-w').oninput = (e) => { ref.w = Math.max(20, safeInt(e.target.value, ref.w)); renderCanvas(); };
    inspectorBody.querySelector('#ins-h').oninput = (e) => { ref.h = Math.max(20, safeInt(e.target.value, ref.h)); renderCanvas(); };
    inspectorBody.querySelector('#ins-pq').onchange = (e) => { ref.postQuakeStatus = e.target.value; };
    inspectorBody.querySelector('#ins-col').oninput = (e) => { ref.color = e.target.value; renderCanvas(); };
    inspectorBody.querySelector('#ins-roof').oninput = (e) => { ref.roof = e.target.value; renderCanvas(); };
    inspectorBody.querySelector('#ins-del').onclick = deleteSelectedObject;
    return;
  }

  if (kind === 'road') {
    inspectorBadge.textContent = ref.type === 'road_h' ? 'Vía Horizontal' : 'Vía Vertical';
    inspectorBody.innerHTML = `
      <div class="field"><label>Etiqueta</label><input id="ins-lbl" value="${escapeHtml(ref.label || '')}" /></div>
      ${
        ref.type === 'road_h'
          ? `<div class="field"><label>Posición Y</label><input type="number" id="ins-pos" value="${ref.y}" /></div>
             <div class="field"><label>Ancho Calzada (H)</label><input type="number" id="ins-sz" value="${ref.h || 84}" /></div>`
          : `<div class="field"><label>Posición X</label><input type="number" id="ins-pos" value="${ref.x}" /></div>
             <div class="field"><label>Ancho Calzada (W)</label><input type="number" id="ins-sz" value="${ref.w || 84}" /></div>`
      }
      <button class="btn btn-danger" id="ins-del" style="width:100%;margin-top:8px;">🗑️ Eliminar Vía</button>
    `;
    inspectorBody.querySelector('#ins-lbl').oninput = (e) => { ref.label = e.target.value; };
    inspectorBody.querySelector('#ins-pos').oninput = (e) => {
      if (ref.type === 'road_h') ref.y = safeInt(e.target.value, ref.y);
      else ref.x = safeInt(e.target.value, ref.x);
      renderCanvas();
    };
    inspectorBody.querySelector('#ins-sz').oninput = (e) => {
      const v = Math.max(40, safeInt(e.target.value, 84));
      if (ref.type === 'road_h') ref.h = v;
      else ref.w = v;
      renderCanvas();
    };
    inspectorBody.querySelector('#ins-del').onclick = deleteSelectedObject;
    return;
  }

  if (kind === 'portal') {
    inspectorBadge.textContent = 'Portal';
    const worldOpts = Object.entries(studio.worldsMeta)
      .map(([id, m]) => `<option value="${id}" ${ref.toWorld === id ? 'selected' : ''}>${escapeHtml(m.name || id)}</option>`)
      .join('');
    inspectorBody.innerHTML = `
      <div class="field"><label>Nombre del Portal</label><input id="ins-name" value="${escapeHtml(ref.name)}" /></div>
      <div class="field"><label>Mundo Destino</label><select id="ins-dest">${worldOpts}</select></div>
      <div class="grid-2">
        <div class="field"><label>X</label><input type="number" id="ins-x" value="${ref.x}" /></div>
        <div class="field"><label>Y</label><input type="number" id="ins-y" value="${ref.y}" /></div>
        <div class="field"><label>Spawn Destino X</label><input type="number" id="ins-sx" value="${ref.spawnX || 1600}" /></div>
        <div class="field"><label>Spawn Destino Y</label><input type="number" id="ins-sy" value="${ref.spawnY || 1800}" /></div>
      </div>
      <button class="btn btn-danger" id="ins-del" style="width:100%;margin-top:8px;">🗑️ Eliminar Portal</button>
    `;
    inspectorBody.querySelector('#ins-name').oninput = (e) => { ref.name = e.target.value; renderCanvas(); };
    inspectorBody.querySelector('#ins-dest').onchange = (e) => { ref.toWorld = e.target.value; renderCanvas(); };
    inspectorBody.querySelector('#ins-x').oninput = (e) => { ref.x = safeInt(e.target.value, ref.x); renderCanvas(); };
    inspectorBody.querySelector('#ins-y').oninput = (e) => { ref.y = safeInt(e.target.value, ref.y); renderCanvas(); };
    inspectorBody.querySelector('#ins-sx').oninput = (e) => { ref.spawnX = safeInt(e.target.value, ref.spawnX); };
    inspectorBody.querySelector('#ins-sy').oninput = (e) => { ref.spawnY = safeInt(e.target.value, ref.spawnY); };
    inspectorBody.querySelector('#ins-del').onclick = deleteSelectedObject;
    return;
  }

  if (kind === 'npc') {
    inspectorBadge.textContent = ref.isParaglider ? 'Parapentista' : ref.isAnimal ? 'Animal' : 'NPC';
    inspectorBody.innerHTML = `
      <div class="field"><label>Nombre</label><input id="ins-name" value="${escapeHtml(ref.name)}" /></div>
      <div class="field"><label>Rol</label><input id="ins-role" value="${escapeHtml(ref.role || '')}" /></div>
      <div class="grid-2">
        <div class="field"><label>X</label><input type="number" id="ins-x" value="${ref.x}" /></div>
        <div class="field"><label>Y</label><input type="number" id="ins-y" value="${ref.y}" /></div>
      </div>
      <button class="btn btn-info" id="ins-open-npc" style="width:100%;margin-top:6px;">✏️ Editar Ficha y Diálogos Completos</button>
      <button class="btn btn-danger" id="ins-del" style="width:100%;margin-top:6px;">🗑️ Eliminar del Mapa</button>
    `;
    inspectorBody.querySelector('#ins-name').oninput = (e) => { ref.name = e.target.value; renderCanvas(); renderNpcList(); };
    inspectorBody.querySelector('#ins-role').oninput = (e) => { ref.role = e.target.value; };
    inspectorBody.querySelector('#ins-x').oninput = (e) => { ref.x = safeInt(e.target.value, ref.x); renderCanvas(); };
    inspectorBody.querySelector('#ins-y').oninput = (e) => { ref.y = safeInt(e.target.value, ref.y); renderCanvas(); };
    inspectorBody.querySelector('#ins-open-npc').onclick = () => {
      studio.selectedNpcId = ref.id;
      switchStudioView('npcs');
      renderNpcList();
      renderNpcEditor();
    };
    inspectorBody.querySelector('#ins-del').onclick = deleteSelectedObject;
    return;
  }

  if (kind === 'decor') {
    inspectorBadge.textContent = 'Mobiliario';
    inspectorBody.innerHTML = `
      <div class="field"><label>Tipo</label><input disabled value="${escapeHtml(ref.type)}" /></div>
      <div class="grid-2">
        <div class="field"><label>X</label><input type="number" id="ins-x" value="${ref.x}" /></div>
        <div class="field"><label>Y</label><input type="number" id="ins-y" value="${ref.y}" /></div>
      </div>
      <button class="btn btn-danger" id="ins-del" style="width:100%;margin-top:8px;">🗑️ Eliminar Mobiliario</button>
    `;
    inspectorBody.querySelector('#ins-x').oninput = (e) => { ref.x = safeInt(e.target.value, ref.x); renderCanvas(); };
    inspectorBody.querySelector('#ins-y').oninput = (e) => { ref.y = safeInt(e.target.value, ref.y); renderCanvas(); };
    inspectorBody.querySelector('#ins-del').onclick = deleteSelectedObject;
  }
}

// ==========================================
// EDITOR DE NPCS, PARAPENTISTAS Y DIÁLOGOS CONDICIONALES
// ==========================================
function renderNpcList() {
  const q = studio.npcSearch.toLowerCase().trim();
  const list = getAllNpcs().filter((n) => {
    if (studio.npcFilter === 'town' && (n.isParaglider || n.isAnimal)) return false;
    if (studio.npcFilter === 'paragliders' && !n.isParaglider) return false;
    if (studio.npcFilter === 'animals' && !n.isAnimal) return false;
    if (q) {
      const hay = `${n.name} ${n.role || ''} ${n.nationality || ''} ${n.flightStyle || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  npcListEl.innerHTML = list
    .map(
      (n) => `
      <div class="npc-row ${studio.selectedNpcId === n.id ? 'active' : ''}" data-id="${escapeHtml(n.id)}">
        <div style="font-weight:700;font-size:12.5px;">
          ${n.isBrigade ? '👷 ' : n.isParaglider ? `${n.flag || '🪂'} ` : n.isAnimal ? '🐾 ' : '👤 '}${escapeHtml(n.name)}
        </div>
        <div class="muted" style="font-size:10.5px;">
          ${n.isParaglider ? `${escapeHtml(n.nationality)} • ${escapeHtml(n.flightStyle)} • ${n.gender === 'M' ? 'Hombre' : 'Mujer'}` : escapeHtml((n.role || '').slice(0, 46))}
        </div>
      </div>`
    )
    .join('');

  npcListEl.querySelectorAll('.npc-row').forEach((el) => {
    el.onclick = () => {
      studio.selectedNpcId = el.dataset.id;
      renderNpcList();
      renderNpcEditor();
    };
  });
}

function renderNpcEditor() {
  const npc = findNpcById(studio.selectedNpcId);
  if (!npc) {
    npcEditorMain.innerHTML = `<div class="card"><p class="muted">Selecciona un NPC o parapentista a la izquierda para editar sus características, diálogos condicionales, relaciones con otros personajes, comentarios en RoldaNet y KPIs.</p></div>`;
    return;
  }

  if (!Array.isArray(npc.dialogues)) npc.dialogues = [];
  const worldOpts = Object.entries(studio.worldsMeta)
    .map(([id, m]) => `<option value="${id}" ${(npc.worldId || 'rolda_centro') === id ? 'selected' : ''}>${escapeHtml(m.name || id)}</option>`)
    .join('');

  const natOpts = ALLOWED_PARAGLIDER_NATIONALITIES.map(
    (c) => `<option value="${c.country}" ${npc.nationality === c.country ? 'selected' : ''}>${c.flag} ${c.country}</option>`
  ).join('');

  const nodesHtml = npc.dialogues
    .map((node, ni) => {
      const cond = node.conditions || {};
      const phaseStr = Array.isArray(cond.phase) ? cond.phase.join(',') : (cond.phase || '');
      const flagsStr = Array.isArray(cond.requiresFlags) ? cond.requiresFlags.join(',') : '';
      const optsHtml = (node.options || [])
        .map((opt, oi) => {
          const kpiInputs = KPI_KEYS.map(
            (k) => `
            <div class="field" style="margin:0;">
              <label>${k}</label>
              <input type="number" class="opt-kpi" data-ni="${ni}" data-oi="${oi}" data-k="${k}" value="${(opt.kpiDelta && opt.kpiDelta[k]) || 0}" />
            </div>`
          ).join('');
          const postsStr = (opt.socialPosts || [])
            .map((p) => `${p.author || npc.name}|${p.tag || 'RoldaNet'}|${p.text || ''}`)
            .join('\n');

          return `
            <div class="option-box">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="font-size:12px;color:#6ee7b7;">Opción #${oi + 1}</strong>
                <button class="btn btn-sm btn-danger btn-del-opt" data-ni="${ni}" data-oi="${oi}">Eliminar Opción</button>
              </div>
              <div class="grid-2">
                <div class="field"><label>Texto Opción del Jugador</label><input class="opt-label" data-ni="${ni}" data-oi="${oi}" value="${escapeHtml(opt.label || '')}" /></div>
                <div class="field"><label>Respuesta del NPC</label><input class="opt-reply" data-ni="${ni}" data-oi="${oi}" value="${escapeHtml(opt.reply || '')}" /></div>
              </div>
              <div class="grid-3">
                <div class="field"><label>Flags que Activa (coma)</label><input class="opt-flags" data-ni="${ni}" data-oi="${oi}" value="${escapeHtml((opt.setFlags || []).join(','))}" placeholder="ej: alcalde_aprobado" /></div>
                <div class="field"><label>Credibilidad Mínima (%)</label><input type="number" class="opt-cred" data-ni="${ni}" data-oi="${oi}" value="${opt.conditions?.minCredibility || 0}" /></div>
                <div class="field"><label>Edificio Requerido (ID)</label><input class="opt-bld" data-ni="${ni}" data-oi="${oi}" value="${escapeHtml(opt.conditions?.requiresBuilding || '')}" placeholder="ej: hospital" /></div>
              </div>
              <div class="field"><label>Acción Especial de Mundo (opcional)</label><input class="opt-action" data-ni="${ni}" data-oi="${oi}" value="${escapeHtml(opt.worldAction || '')}" placeholder="ej: brigade_mode:vias" /></div>
              <div class="field">
                <label>Impacto en los 8 KPIs</label>
                <div class="grid-4">${kpiInputs}</div>
              </div>
              <div class="field">
                <label>Reacciones en RoldaNet (1 por línea: Autor|Etiqueta|Comentario)</label>
                <textarea class="opt-posts" data-ni="${ni}" data-oi="${oi}">${escapeHtml(postsStr)}</textarea>
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="dialogue-node-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:#38bdf8;">💬 Nodo de Diálogo #${ni + 1} (${escapeHtml(node.id)})</strong>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-sm btn-primary btn-add-opt" data-ni="${ni}">➕ Agregar Opción</button>
              <button class="btn btn-sm btn-danger btn-del-node" data-ni="${ni}">🗑️ Quitar Nodo</button>
            </div>
          </div>
          <div class="grid-3">
            <div class="field"><label>Fase(s) del Juego (coma)</label><input class="node-phase" data-ni="${ni}" value="${escapeHtml(phaseStr)}" placeholder="pre_quake | emergency,reconstruction" /></div>
            <div class="field"><label>Flags de Otros NPCs Requeridos</label><input class="node-flags" data-ni="${ni}" value="${escapeHtml(flagsStr)}" placeholder="ej: doctor_red_salud" /></div>
            <div class="field"><label>Temporada (opcional)</label><input class="node-season" data-ni="${ni}" value="${escapeHtml(cond.season || '')}" placeholder="calm | december | paragliding" /></div>
          </div>
          <div class="field">
            <label>Texto que dice el NPC</label>
            <textarea class="node-text" data-ni="${ni}">${escapeHtml(node.text || '')}</textarea>
          </div>
          ${optsHtml}
        </div>
      `;
    })
    .join('');

  npcEditorMain.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>📋 Ficha de Personaje — ${escapeHtml(npc.name)}</span>
        <button class="btn btn-sm btn-danger" id="btn-delete-npc">🗑️ Eliminar Personaje</button>
      </div>
      <div class="grid-3">
        <div class="field"><label>Nombre</label><input id="f-name" value="${escapeHtml(npc.name)}" /></div>
        <div class="field"><label>Rol / Oficio</label><input id="f-role" value="${escapeHtml(npc.role || '')}" /></div>
        <div class="field"><label>Género</label>
          <select id="f-gender">
            <option value="M" ${npc.gender === 'M' ? 'selected' : ''}>♂️ Hombre (M)</option>
            <option value="F" ${npc.gender === 'F' ? 'selected' : ''}>♀️ Mujer (F)</option>
            <option value="G" ${npc.gender === 'G' ? 'selected' : ''}>👥 Grupo Colectivo (G)</option>
          </select>
        </div>
      </div>
      ${
        npc.isParaglider
          ? `<div class="grid-2" style="background:rgba(0,180,216,0.12);padding:8px;border-radius:7px;margin-bottom:10px;border:1px solid #0284c7;">
              <div class="field" style="margin:0;"><label>Nacionalidad (11 países oficiales)</label><select id="f-nat">${natOpts}</select></div>
              <div class="field" style="margin:0;"><label>Estilo de Vuelo</label>
                <select id="f-style">
                  <option value="novato" ${npc.flightStyle === 'novato' ? 'selected' : ''}>Novato</option>
                  <option value="competidor" ${npc.flightStyle === 'competidor' ? 'selected' : ''}>Competidor</option>
                  <option value="freeflyer" ${npc.flightStyle === 'freeflyer' ? 'selected' : ''}>Freeflyer</option>
                </select>
              </div>
            </div>`
          : ''
      }
      <div class="grid-4">
        <div class="field"><label>Influencia (0..100)</label><input type="number" id="f-inf" value="${npc.influence || 50}" min="0" max="100" /></div>
        <div class="field"><label>Mundo</label><select id="f-world">${worldOpts}</select></div>
        <div class="field"><label>Posición X</label><input type="number" id="f-x" value="${npc.x || 1400}" /></div>
        <div class="field"><label>Posición Y</label><input type="number" id="f-y" value="${npc.y || 1600}" /></div>
      </div>
      <div class="grid-3">
        <div class="field"><label>Comportamiento</label>
          <select id="f-beh">
            <option value="static" ${npc.behavior === 'static' ? 'selected' : ''}>Fijo (Estático)</option>
            <option value="roam_slow" ${npc.behavior === 'roam_slow' ? 'selected' : ''}>Deambulante Despacio</option>
            <option value="roam_fast" ${npc.behavior === 'roam_fast' ? 'selected' : ''}>Deambulante Rápido</option>
            <option value="group_patrol" ${npc.behavior === 'group_patrol' ? 'selected' : ''}>Patrulla Grupo Voluntario</option>
            <option value="animal_roam" ${npc.behavior === 'animal_roam' ? 'selected' : ''}>Animal Deambulante</option>
          </select>
        </div>
        <div class="field"><label>Color Camisa / Traje</label><input type="color" id="f-shirt" value="${npc.shirt || '#2a9d8f'}" style="height:32px;padding:2px;" /></div>
        <div class="field"><label>Color Cabello</label><input type="color" id="f-hair" value="${npc.hair || '#2b1b17'}" style="height:32px;padding:2px;" /></div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>🕸️ Diálogos Condicionales, Interrelaciones y KPIs (${npc.dialogues.length} nodos)</span>
        <button class="btn btn-sm btn-primary" id="btn-add-node">➕ Agregar Nodo de Diálogo</button>
      </div>
      ${nodesHtml || '<p class="muted">Sin nodos de diálogo aún. Agrega uno para definir conversaciones y efectos.</p>'}
    </div>
  `;

  // Bind perfil
  npcEditorMain.querySelector('#f-name').oninput = (e) => { npc.name = e.target.value; renderNpcList(); renderCanvas(); };
  npcEditorMain.querySelector('#f-role').oninput = (e) => { npc.role = e.target.value; renderNpcList(); };
  npcEditorMain.querySelector('#f-gender').onchange = (e) => { npc.gender = e.target.value; renderNpcList(); };
  npcEditorMain.querySelector('#f-inf').oninput = (e) => { npc.influence = Math.max(0, Math.min(100, safeInt(e.target.value, 50))); };
  npcEditorMain.querySelector('#f-world').onchange = (e) => { npc.worldId = e.target.value; renderCanvas(); };
  npcEditorMain.querySelector('#f-x').oninput = (e) => { npc.x = safeInt(e.target.value, npc.x); renderCanvas(); };
  npcEditorMain.querySelector('#f-y').oninput = (e) => { npc.y = safeInt(e.target.value, npc.y); renderCanvas(); };
  npcEditorMain.querySelector('#f-beh').onchange = (e) => {
    npc.behavior = e.target.value;
    npc.roaming = e.target.value !== 'static';
    npc.speed = e.target.value === 'roam_fast' ? 52 : e.target.value === 'group_patrol' ? 44 : 22;
  };
  npcEditorMain.querySelector('#f-shirt').oninput = (e) => { npc.shirt = e.target.value; renderCanvas(); };
  npcEditorMain.querySelector('#f-hair').oninput = (e) => { npc.hair = e.target.value; };

  const fNat = npcEditorMain.querySelector('#f-nat');
  const fStyle = npcEditorMain.querySelector('#f-style');
  if (fNat) {
    fNat.onchange = (e) => {
      const found = ALLOWED_PARAGLIDER_NATIONALITIES.find((c) => c.country === e.target.value);
      npc.nationality = found ? found.country : e.target.value;
      npc.flag = found ? found.flag : '🪂';
      npc.role = `Parapentista ${npc.flightStyle || 'freeflyer'} — ${npc.flag} ${npc.nationality}`;
      renderNpcList();
      renderNpcEditor();
    };
  }
  if (fStyle) {
    fStyle.onchange = (e) => {
      npc.flightStyle = e.target.value;
      npc.role = `Parapentista ${npc.flightStyle} — ${npc.flag || ''} ${npc.nationality || ''}`;
      renderNpcList();
      renderNpcEditor();
    };
  }

  npcEditorMain.querySelector('#btn-delete-npc').onclick = () => {
    if (!confirm(`¿Eliminar permanentemente a "${npc.name}"?`)) return;
    studio.townNpcs = studio.townNpcs.filter((x) => x.id !== npc.id);
    studio.paragliders = studio.paragliders.filter((x) => x.id !== npc.id);
    studio.selectedNpcId = null;
    renderNpcList();
    renderNpcEditor();
    renderCanvas();
    toast('🗑️ Personaje eliminado');
  };

  npcEditorMain.querySelector('#btn-add-node').onclick = () => {
    npc.dialogues.push({
      id: `node_${Date.now()}`,
      conditions: { phase: ['emergency', 'reconstruction'] },
      text: 'Escribe aquí el comentario del personaje...',
      options: []
    });
    renderNpcEditor();
  };

  // Bind nodos y opciones
  npcEditorMain.querySelectorAll('.btn-del-node').forEach((btn) => {
    btn.onclick = () => {
      npc.dialogues.splice(Number(btn.dataset.ni), 1);
      renderNpcEditor();
    };
  });
  npcEditorMain.querySelectorAll('.btn-add-opt').forEach((btn) => {
    btn.onclick = () => {
      const node = npc.dialogues[Number(btn.dataset.ni)];
      if (!node.options) node.options = [];
      node.options.push({
        id: `opt_${Date.now()}`,
        label: 'Nueva opción de respuesta',
        conditions: {},
        kpiDelta: { sociedad: 4 },
        setFlags: [],
        reply: '¡Gracias Luci!',
        socialPosts: [{ author: npc.name, tag: 'RoldaNet', text: 'Nuevo comentario en RoldaNet.' }]
      });
      renderNpcEditor();
    };
  });
  npcEditorMain.querySelectorAll('.btn-del-opt').forEach((btn) => {
    btn.onclick = () => {
      npc.dialogues[Number(btn.dataset.ni)].options.splice(Number(btn.dataset.oi), 1);
      renderNpcEditor();
    };
  });

  npcEditorMain.querySelectorAll('.node-phase').forEach((el) => {
    el.oninput = () => {
      const node = npc.dialogues[Number(el.dataset.ni)];
      if (!node.conditions) node.conditions = {};
      const parts = el.value.split(',').map((s) => s.trim()).filter(Boolean);
      if (parts.length === 0) delete node.conditions.phase;
      else node.conditions.phase = parts.length === 1 ? parts[0] : parts;
    };
  });
  npcEditorMain.querySelectorAll('.node-flags').forEach((el) => {
    el.oninput = () => {
      const node = npc.dialogues[Number(el.dataset.ni)];
      if (!node.conditions) node.conditions = {};
      const parts = el.value.split(',').map((s) => s.trim()).filter(Boolean);
      if (parts.length === 0) delete node.conditions.requiresFlags;
      else node.conditions.requiresFlags = parts;
    };
  });
  npcEditorMain.querySelectorAll('.node-season').forEach((el) => {
    el.oninput = () => {
      const node = npc.dialogues[Number(el.dataset.ni)];
      if (!node.conditions) node.conditions = {};
      const val = el.value.trim();
      if (!val) delete node.conditions.season;
      else node.conditions.season = val;
    };
  });
  npcEditorMain.querySelectorAll('.node-text').forEach((el) => {
    el.oninput = () => { npc.dialogues[Number(el.dataset.ni)].text = el.value; };
  });

  npcEditorMain.querySelectorAll('.opt-label').forEach((el) => {
    el.oninput = () => { npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)].label = el.value; };
  });
  npcEditorMain.querySelectorAll('.opt-reply').forEach((el) => {
    el.oninput = () => { npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)].reply = el.value; };
  });
  npcEditorMain.querySelectorAll('.opt-flags').forEach((el) => {
    el.oninput = () => {
      npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)].setFlags = el.value.split(',').map((s) => s.trim()).filter(Boolean);
    };
  });
  npcEditorMain.querySelectorAll('.opt-cred').forEach((el) => {
    el.oninput = () => {
      const opt = npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)];
      if (!opt.conditions) opt.conditions = {};
      opt.conditions.minCredibility = safeInt(el.value, 0);
    };
  });
  npcEditorMain.querySelectorAll('.opt-bld').forEach((el) => {
    el.oninput = () => {
      const opt = npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)];
      if (!opt.conditions) opt.conditions = {};
      const v = el.value.trim();
      if (!v) delete opt.conditions.requiresBuilding;
      else opt.conditions.requiresBuilding = v;
    };
  });
  npcEditorMain.querySelectorAll('.opt-action').forEach((el) => {
    el.oninput = () => { npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)].worldAction = el.value.trim() || undefined; };
  });
  npcEditorMain.querySelectorAll('.opt-kpi').forEach((el) => {
    el.oninput = () => {
      const opt = npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)];
      if (!opt.kpiDelta) opt.kpiDelta = {};
      const val = safeInt(el.value, 0);
      if (val === 0) delete opt.kpiDelta[el.dataset.k];
      else opt.kpiDelta[el.dataset.k] = val;
    };
  });
  npcEditorMain.querySelectorAll('.opt-posts').forEach((el) => {
    el.oninput = () => {
      const opt = npc.dialogues[Number(el.dataset.ni)].options[Number(el.dataset.oi)];
      opt.socialPosts = el.value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [author, tag, ...rest] = line.split('|');
          return { author: (author || npc.name).trim(), tag: (tag || 'RoldaNet').trim(), text: rest.join('|').trim() || author.trim() };
        });
    };
  });
}

// ==========================================
// EXPORTACIÓN E IMPORTACIÓN CSV (RFC-4180)
// ==========================================
function csvEscape(v) {
  const s = String(v ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(field);
        if (row.some((c) => c !== '')) rows.push(row);
        row = [];
        field = '';
      } else field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('btn-export-csv-npcs').onclick = () => {
  const headers = ['id', 'name', 'role', 'gender', 'isParaglider', 'isBrigade', 'isAnimal', 'nationality', 'flag', 'flightStyle', 'influence', 'worldId', 'x', 'y', 'behavior', 'shirt', 'hair'];
  const lines = [headers.join(',')];
  for (const n of getAllNpcs()) {
    lines.push(headers.map((h) => csvEscape(n[h] ?? '')).join(','));
  }
  downloadFile('rolda_npcs_fichas.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('📊 CSV de Fichas de NPCs exportado');
};

document.getElementById('btn-export-csv-dlgs').onclick = () => {
  const headers = ['npcId', 'nodeId', 'phase', 'requiresFlags', 'season', 'npcText', 'optionId', 'optionLabel', 'reply', 'setFlags', 'minCredibility', 'requiresBuilding', 'worldAction', 'kpiDeltaJson', 'socialPostsJson'];
  const lines = [headers.join(',')];
  for (const n of getAllNpcs()) {
    for (const node of n.dialogues || []) {
      const cond = node.conditions || {};
      const phase = Array.isArray(cond.phase) ? cond.phase.join(';') : (cond.phase || '');
      const reqF = Array.isArray(cond.requiresFlags) ? cond.requiresFlags.join(';') : '';
      const opts = node.options && node.options.length > 0 ? node.options : [{}];
      for (const opt of opts) {
        const vals = [
          n.id, node.id, phase, reqF, cond.season || '', node.text || '',
          opt.id || '', opt.label || '', opt.reply || '',
          (opt.setFlags || []).join(';'),
          opt.conditions?.minCredibility || 0,
          opt.conditions?.requiresBuilding || '',
          opt.worldAction || '',
          JSON.stringify(opt.kpiDelta || {}),
          JSON.stringify(opt.socialPosts || [])
        ];
        lines.push(vals.map(csvEscape).join(','));
      }
    }
  }
  downloadFile('rolda_npcs_dialogos.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  toast('📊 CSV de Diálogos y Reglas exportado');
};

document.getElementById('btn-import-csv-npcs').onclick = () => document.getElementById('csv-npcs-input').click();
document.getElementById('csv-npcs-input').onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const rows = parseCsv(ev.target.result);
    if (rows.length < 2) return toast('CSV vacío');
    const hdr = rows[0];
    let updated = 0;
    for (let i = 1; i < rows.length; i++) {
      const rec = Object.fromEntries(hdr.map((h, idx) => [h, rows[i][idx] ?? '']));
      if (!rec.id) continue;
      let target = findNpcById(rec.id);
      const isPg = rec.isParaglider === 'true';
      if (!target) {
        target = { id: rec.id, dialogues: [] };
        if (isPg) studio.paragliders.push(target);
        else studio.townNpcs.push(target);
      }
      target.name = rec.name || target.name;
      target.role = rec.role || target.role;
      target.gender = rec.gender || 'M';
      target.isParaglider = isPg;
      target.isBrigade = rec.isBrigade === 'true';
      target.isAnimal = rec.isAnimal === 'true';
      if (rec.nationality) target.nationality = rec.nationality;
      if (rec.flag) target.flag = rec.flag;
      if (rec.flightStyle) target.flightStyle = rec.flightStyle;
      target.influence = safeInt(rec.influence, 50);
      target.worldId = rec.worldId || 'rolda_centro';
      target.x = safeInt(rec.x, 1400);
      target.y = safeInt(rec.y, 1600);
      target.behavior = rec.behavior || 'static';
      target.roaming = target.behavior !== 'static';
      if (rec.shirt) target.shirt = rec.shirt;
      if (rec.hair) target.hair = rec.hair;
      updated++;
    }
    renderNpcList();
    renderNpcEditor();
    renderCanvas();
    toast(`✅ Importadas ${updated} fichas desde CSV`);
  };
  reader.readAsText(file);
};

document.getElementById('btn-import-csv-dlgs').onclick = () => document.getElementById('csv-dlgs-input').click();
document.getElementById('csv-dlgs-input').onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const rows = parseCsv(ev.target.result);
    if (rows.length < 2) return toast('CSV vacío');
    const hdr = rows[0];
    const grouped = new Map();
    for (let i = 1; i < rows.length; i++) {
      const rec = Object.fromEntries(hdr.map((h, idx) => [h, rows[i][idx] ?? '']));
      if (!rec.npcId || !rec.nodeId) continue;
      if (!grouped.has(rec.npcId)) grouped.set(rec.npcId, new Map());
      const nodeMap = grouped.get(rec.npcId);
      if (!nodeMap.has(rec.nodeId)) {
        const cond = {};
        if (rec.phase) {
          const p = rec.phase.split(';').map((s) => s.trim()).filter(Boolean);
          cond.phase = p.length === 1 ? p[0] : p;
        }
        if (rec.requiresFlags) cond.requiresFlags = rec.requiresFlags.split(';').map((s) => s.trim()).filter(Boolean);
        if (rec.season) cond.season = rec.season;
        nodeMap.set(rec.nodeId, { id: rec.nodeId, conditions: cond, text: rec.npcText || '', options: [] });
      }
      if (rec.optionId && rec.optionLabel) {
        let kpiDelta = {};
        let socialPosts = [];
        try { kpiDelta = JSON.parse(rec.kpiDeltaJson || '{}'); } catch {}
        try { socialPosts = JSON.parse(rec.socialPostsJson || '[]'); } catch {}
        const optCond = {};
        if (safeInt(rec.minCredibility, 0) > 0) optCond.minCredibility = safeInt(rec.minCredibility, 0);
        if (rec.requiresBuilding) optCond.requiresBuilding = rec.requiresBuilding;
        nodeMap.get(rec.nodeId).options.push({
          id: rec.optionId,
          label: rec.optionLabel,
          reply: rec.reply || '',
          setFlags: rec.setFlags ? rec.setFlags.split(';').map((s) => s.trim()).filter(Boolean) : [],
          conditions: optCond,
          worldAction: rec.worldAction || undefined,
          kpiDelta,
          socialPosts
        });
      }
    }
    let count = 0;
    for (const [npcId, nodeMap] of grouped.entries()) {
      const npc = findNpcById(npcId);
      if (npc) {
        npc.dialogues = Array.from(nodeMap.values());
        count++;
      }
    }
    renderNpcEditor();
    toast(`✅ Diálogos actualizados para ${count} NPCs desde CSV`);
  };
  reader.readAsText(file);
};

// ==========================================
// GUARDADO DIRECTO EN PROYECTO + PROBAR MUNDO
// ==========================================
function buildWorldsPayload() {
  return {
    version: '0.4.0',
    updatedAt: new Date().toISOString(),
    worldWidth: studio.worldWidth,
    worldHeight: studio.worldHeight,
    worldsMeta: studio.worldsMeta,
    buildings: studio.buildings,
    roads: studio.roads,
    portals: studio.portals,
    urbanDecor: studio.urbanDecor,
    mysteries: studio.mysteries
  };
}

function buildNpcsPayload() {
  return {
    version: '0.4.0',
    updatedAt: new Date().toISOString(),
    townNpcs: studio.townNpcs,
    paragliders: studio.paragliders
  };
}

async function saveToProjectDisk() {
  const worldsPayload = buildWorldsPayload();
  const npcsPayload = buildNpcsPayload();

  if (studio.serverWritable) {
    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/data/worlds', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(worldsPayload) }),
        fetch('/api/data/npcs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(npcsPayload) })
      ]);
      if (r1.ok && r2.ok) {
        toast('✅ Guardado directamente en data/worlds.json y data/npcs.json');
        return true;
      }
    } catch {}
  }

  downloadFile('worlds.json', JSON.stringify(worldsPayload, null, 2), 'application/json');
  downloadFile('npcs.json', JSON.stringify(npcsPayload, null, 2), 'application/json');
  toast('💾 Archivos worlds.json y npcs.json descargados (ejecuta python3 dev_server.py para guardado directo)');
  return false;
}

document.getElementById('btn-save-disk').onclick = saveToProjectDisk;

document.getElementById('btn-play-world').onclick = async () => {
  await saveToProjectDisk();
  window.open(`../index.html?world=${encodeURIComponent(studio.currentWorld)}`, '_blank');
};

document.getElementById('btn-export-all').onclick = () => {
  const bundle = { worlds: buildWorldsPayload(), npcs: buildNpcsPayload() };
  downloadFile(`rolda_backup_${studio.currentWorld}.json`, JSON.stringify(bundle, null, 2), 'application/json');
  toast('📤 Respaldo completo exportado en JSON');
};

document.getElementById('btn-import-all').onclick = () => document.getElementById('import-json-input').click();
document.getElementById('import-json-input').onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      const w = data.worlds || data;
      if (w.worldsMeta) studio.worldsMeta = w.worldsMeta;
      if (Array.isArray(w.buildings)) studio.buildings = w.buildings;
      if (Array.isArray(w.roads)) studio.roads = w.roads;
      if (Array.isArray(w.portals)) studio.portals = w.portals;
      if (Array.isArray(w.urbanDecor)) studio.urbanDecor = w.urbanDecor;
      const n = data.npcs || data;
      if (Array.isArray(n.townNpcs)) studio.townNpcs = n.townNpcs;
      if (Array.isArray(n.paragliders)) studio.paragliders = n.paragliders;
      refreshWorldSelect();
      renderNpcList();
      renderNpcEditor();
      renderCanvas();
      toast('📥 Proyecto JSON importado correctamente');
    } catch (err) {
      toast('❌ Error al importar JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
};

// ==========================================
// CONTROLES DE BARRA Y PESTAÑAS
// ==========================================
function switchStudioView(viewName) {
  document.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b.dataset.view === viewName));
  document.getElementById('view-world').classList.toggle('hidden', viewName !== 'world');
  document.getElementById('view-npcs').classList.toggle('hidden', viewName !== 'npcs');
  if (viewName === 'world') resizeCanvas();
}

document.querySelectorAll('.mode-tab').forEach((btn) => {
  btn.onclick = () => switchStudioView(btn.dataset.view);
});

function refreshWorldSelect() {
  worldSelect.innerHTML = Object.entries(studio.worldsMeta)
    .map(([id, m]) => `<option value="${escapeHtml(id)}" ${id === studio.currentWorld ? 'selected' : ''}>${escapeHtml(m.name || id)}</option>`)
    .join('');
}

worldSelect.onchange = (e) => {
  studio.currentWorld = e.target.value;
  studio.selectedObj = null;
  renderInspector();
  renderCanvas();
};

document.getElementById('btn-new-world').onclick = () => {
  const name = prompt('Nombre del nuevo mundo (ej. Vereda La Tulia):');
  if (!name || !name.trim()) return;
  const id = 'mundo_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  if (studio.worldsMeta[id]) return toast('Ya existe un mundo con ese identificador');
  pushUndo();
  studio.worldsMeta[id] = { id, name: name.trim(), bgNormal: '#588157', bgQuake: '#4f5d4e' };
  // Agregar vía central y portal de regreso automático a Rolda Centro
  studio.roads.push({ id: `rd_${Date.now()}`, worldId: id, type: 'road_h', x: 0, y: 1750, w: studio.worldWidth, h: 86, label: 'Vía Principal' });
  studio.portals.push({
    id: `portal_back_${id}`,
    fromWorld: id,
    toWorld: 'rolda_centro',
    name: 'Regresar a Rolda Centro',
    subtitle: 'Volver al casco urbano',
    x: 1500,
    y: 3300,
    w: 220,
    h: 90,
    spawnX: 1465,
    spawnY: 1625,
    color: '#ffd166'
  });
  studio.currentWorld = id;
  refreshWorldSelect();
  renderCanvas();
  toast(`🌍 Mundo "${name.trim()}" creado con vía y portal de regreso`);
};

document.getElementById('btn-tool-select').onclick = () => setActiveTool(null);
document.getElementById('btn-snap').onclick = (e) => {
  studio.snapToGrid = !studio.snapToGrid;
  e.target.textContent = `🧲 Snap 10px: ${studio.snapToGrid ? 'ON' : 'OFF'}`;
};
document.getElementById('btn-grid').onclick = (e) => {
  studio.showGrid = !studio.showGrid;
  e.target.textContent = `📐 Cuadrícula: ${studio.showGrid ? 'ON' : 'OFF'}`;
  renderCanvas();
};
document.getElementById('btn-undo').onclick = undo;
document.getElementById('btn-zoom-in').onclick = () => { studio.zoom = Math.min(1.8, studio.zoom * 1.25); renderCanvas(); };
document.getElementById('btn-zoom-out').onclick = () => { studio.zoom = Math.max(0.12, studio.zoom * 0.8); renderCanvas(); };
document.getElementById('btn-zoom-reset').onclick = () => { studio.zoom = 0.28; studio.camX = 40; studio.camY = 30; renderCanvas(); };

// NPC Sidebar controls
document.getElementById('npc-search').oninput = (e) => { studio.npcSearch = e.target.value; renderNpcList(); };
document.querySelectorAll('#npc-filter-bar button').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('#npc-filter-bar button').forEach((b) => b.classList.remove('btn-primary'));
    btn.classList.add('btn-primary');
    studio.npcFilter = btn.dataset.filter;
    renderNpcList();
  };
});

document.getElementById('btn-add-npc').onclick = () => {
  const nn = {
    id: `npc_${Date.now()}`,
    name: 'Nuevo Vecino',
    role: 'Ciudadano de Rolda',
    gender: 'M',
    influence: 55,
    worldId: studio.currentWorld,
    x: 1500,
    y: 1620,
    shirt: '#2a9d8f',
    hair: '#2b1b17',
    behavior: 'static',
    roaming: false,
    speed: 0,
    dialogues: [{ id: `d_${Date.now()}`, conditions: {}, text: '¡Hola Luci! Bienvenida a Roldanillo.', options: [] }]
  };
  studio.townNpcs.push(nn);
  studio.selectedNpcId = nn.id;
  renderNpcList();
  renderNpcEditor();
  renderCanvas();
  toast('👤 Nuevo NPC creado');
};

document.getElementById('btn-add-paraglider').onclick = () => {
  const nat = ALLOWED_PARAGLIDER_NATIONALITIES[0];
  const npg = {
    id: `pg_${Date.now()}`,
    name: 'Nuevo Piloto',
    role: `Parapentista freeflyer — ${nat.flag} ${nat.country}`,
    gender: 'M',
    nationality: nat.country,
    flag: nat.flag,
    flightStyle: 'freeflyer',
    isParaglider: true,
    influence: 45,
    worldId: 'rolda_centro',
    x: 1500,
    y: 1600,
    shirt: '#00b4d8',
    hair: '#3d2616',
    behavior: 'roam_slow',
    roaming: true,
    speed: 22,
    dialogues: [{ id: `d_${Date.now()}`, conditions: {}, text: `[${nat.flag} ${nat.country} • Freeflyer] ¡Hola Luci! Qué gran cielo tiene Rolda.`, options: [] }]
  };
  studio.paragliders.push(npg);
  studio.selectedNpcId = npg.id;
  renderNpcList();
  renderNpcEditor();
  renderCanvas();
  toast('🪂 Nuevo Parapentista creado');
};

// ==========================================
// INICIALIZACIÓN
// ==========================================
async function initStudio() {
  try {
    const health = await fetch('/api/health', { cache: 'no-store' });
    if (health.ok) {
      studio.serverWritable = true;
      serverPill.textContent = '🟢 Guardado Directo Activo (dev_server.py)';
      serverPill.classList.add('online');
    } else {
      serverPill.textContent = '🟡 Modo Descarga Local';
    }
  } catch {
    serverPill.textContent = '🟡 Modo Descarga Local';
  }

  const data = await loadGameData('..');
  studio.worldWidth = data.worldWidth;
  studio.worldHeight = data.worldHeight;
  studio.worldsMeta = data.worldsMeta;
  studio.buildings = data.buildings;
  studio.roads = data.roads;
  studio.portals = data.portals;
  studio.urbanDecor = data.urbanDecor;
  studio.mysteries = data.mysteries;
  studio.townNpcs = data.townNpcs;
  studio.paragliders = data.paragliders;

  refreshWorldSelect();
  renderPalette('buildings');
  renderNpcList();
  resizeCanvas();
}

initStudio();
