/**
 * ROLDA RPG2D — Minijuego Inmersivo 2D: ALMACÉN DE AGROINSUMOS ROLDA
 *
 * Escena jugable en Canvas 2D con personajes reales:
 * - El jugador personalizado camina por el almacén recogiendo insumos de las estanterías
 *   Pecuario y Agrícola, los lleva al mostrador de madera y cobra en la caja registradora.
 * - Los clientes campesinos y ganaderos entran caminando por la puerta, hacen fila,
 *   conversan frente al mostrador con su historia y pedido, pagan y salen con sus compras.
 * - Soporta controles híbridos: Teclado (WASD/Flechas + E/Espacio/F + 1/2/3),
 *   Joystick táctil, Gamepad y Clic/Toque directo sobre estantes, mostrador y caja.
 */

import { drawLuciCharacter, drawNpcCharacter } from '../engine/characters.js';

const CATALOG_TEMPLATE = [
  // Sección Pecuario (Izquierda: x 20..268)
  { id: 'heno', cat: 'pecuario', icon: '🌾', name: 'Heno', short: 'Heno', price: 18000, maxStock: 3, x: 22, y: 204, w: 112, h: 46, color: '#eab308', bg: '#fef9c3' },
  { id: 'concentrado', cat: 'pecuario', icon: '🥣', name: 'Concentrado', short: 'Concentrado', price: 32000, maxStock: 3, x: 22, y: 262, w: 112, h: 46, color: '#d97706', bg: '#ffedd5' },
  { id: 'med_vet', cat: 'pecuario', icon: '💉', name: 'Medicina Veterinaria', short: 'Med. Vet', price: 45000, maxStock: 2, x: 22, y: 320, w: 112, h: 46, color: '#dc2626', bg: '#fee2e2' },

  // Sección Agrícola (Derecha e Inferior: 4 estantes amplios)
  { id: 'abono_15', cat: 'agricola', icon: '🧪', name: 'Abono 15-15-15', short: '15-15-15', price: 42000, maxStock: 3, x: 506, y: 204, w: 112, h: 46, color: '#2563eb', bg: '#dbeafe' },
  { id: 'abono_org_sol', cat: 'agricola', icon: '🪴', name: 'Orgánico Sólido', short: 'Org. Sólido', price: 26000, maxStock: 3, x: 506, y: 262, w: 112, h: 46, color: '#16a34a', bg: '#dcfce7' },
  { id: 'fert_org_liq', cat: 'agricola', icon: '🧴', name: 'Orgánico Líquido', short: 'Org. Líquido', price: 34000, maxStock: 2, x: 506, y: 320, w: 112, h: 46, color: '#0d9488', bg: '#ccfbf1' },
  { id: 'manguera', cat: 'agricola', icon: '➰', name: 'Manguera Riego', short: 'Manguera', price: 28000, maxStock: 3, x: 256, y: 320, w: 128, h: 46, color: '#0284c7', bg: '#e0f2fe' }
];

const CUSTOMERS_POOL = [
  {
    name: 'Don Hernán',
    origin: 'Vereda La Tulia',
    story: 'El verano secó los potreros en La Tulia y una novilla amaneció con fiebre.',
    items: ['heno', 'concentrado', 'med_vet'],
    shirt: '#b45309',
    hair: '#3f2e21',
    gender: 'M',
    hat: 'sombrero'
  },
  {
    name: 'Doña Lucía',
    origin: 'Vereda La Montañuela',
    story: 'Mi tomate en La Montañuela es 100% orgánico y se dañó el goteo.',
    items: ['abono_org_sol', 'fert_org_liq', 'manguera'],
    shirt: '#15803d',
    hair: '#2b1b17',
    gender: 'F',
    hat: 'sombrero'
  },
  {
    name: 'Jairo',
    origin: 'Vereda El Hobo',
    story: 'En El Hobo necesito arranque mineral 15-15-15 para maíz y riego nuevo.',
    items: ['abono_15', 'manguera'],
    shirt: '#1d4ed8',
    hair: '#141414',
    gender: 'M',
    hat: 'cap'
  },
  {
    name: 'Doña Marleny',
    origin: 'Vereda La Tulia',
    story: 'Busco reforzar la leche diaria en mi establo de La Tulia y asegurar fibra seca.',
    items: ['concentrado', 'heno'],
    shirt: '#9333ea',
    hair: '#451a03',
    gender: 'F',
    hat: 'none'
  },
  {
    name: 'Carlos',
    origin: 'Vereda La Montañuela',
    story: 'En La Montañuela quiero recuperar el suelo con nutrición 100% orgánica.',
    items: ['abono_org_sol', 'fert_org_liq'],
    shirt: '#0f766e',
    hair: '#1f2937',
    gender: 'M',
    hat: 'sombrero'
  },
  {
    name: 'Sofía',
    origin: 'Vereda El Hobo',
    story: 'Traigo encargo de El Hobo: vacuna para terneros, abono orgánico y manguera.',
    items: ['med_vet', 'abono_org_sol', 'manguera'],
    shirt: '#e11d48',
    hair: '#3b2416',
    gender: 'F',
    hat: 'cap'
  },
  {
    name: 'Don Guillermo',
    origin: 'Vereda La Tulia',
    story: 'Fertilizaré el pasto en La Tulia con 15-15-15 y suplementaré el ganado.',
    items: ['abono_15', 'heno', 'concentrado'],
    shirt: '#334155',
    hair: '#cbd5e1',
    gender: 'M',
    hat: 'sombrero'
  },
  {
    name: 'Elena',
    origin: 'Vereda El Hobo',
    story: 'Mis plántulas en El Hobo requieren nutrición líquida orgánica y manguera.',
    items: ['fert_org_liq', 'manguera'],
    shirt: '#ea580c',
    hair: '#7c2d12',
    gender: 'F',
    hat: 'none'
  }
];

const TARGET_SALES = 5;
const MAX_LOST = 2;
const COUNTER_DELIVERY_X = 320;
const COUNTER_DELIVERY_Y = 196;
const DOOR_X = 64;
const DOOR_Y = 116;
const COUNTER_CUSTOMER_X = 278;
const COUNTER_CUSTOMER_Y = 128;

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatCOP(n) {
  return `$${Number(n).toLocaleString('es-CO')}`;
}

export function createAgroSession(building) {
  const catalog = CATALOG_TEMPLATE.map((c) => ({ ...c, stock: c.maxStock }));
  const deck = shuffle(CUSTOMERS_POOL).slice(0, TARGET_SALES + MAX_LOST);

  const session = {
    building,
    catalog,
    queue: deck,
    targetSales: TARGET_SALES,
    maxLost: MAX_LOST,
    served: 0,
    lost: 0,
    combo: 0,
    totalRevenue: 0,
    phase: 'pick', // 'pick' | 'checkout' | 'ended'
    won: false,
    finishTimer: 0,
    player: {
      x: 320,
      y: 254,
      facing: 'up',
      walkPhase: 0,
      moving: false
    },
    walkTarget: null, // { x, y, shelfId?, deliver? }
    carrying: null, // itemId | null
    dropCooldown: 0,
    shelfDwellId: null,
    shelfDwellTime: 0,
    currentCustomer: null,
    leavingCustomers: [],
    pickedIds: [],
    cashTendered: 0,
    changeOptions: [],
    selectedChangeIdx: 0,
    changeRects: [],
    popups: [],
    feedback: '🌾 Camina (o toca un estante) para llevar los insumos al mostrador del campesino.',
    feedbackColor: '#fef08a'
  };

  spawnNextCustomer(session);
  return session;
}

function resetAgroSession(session) {
  const fresh = createAgroSession(session.building);
  Object.assign(session, fresh);
}

function spawnNextCustomer(session) {
  if (session.served >= session.targetSales) {
    session.phase = 'ended';
    session.won = true;
    session.finishTimer = 1.9;
    session.currentCustomer = null;
    session.feedback = `🏆 ¡Excelente jornada en Agroinsumos! Ventas: ${formatCOP(session.totalRevenue)}`;
    session.feedbackColor = '#4ade80';
    return;
  }
  if (session.lost >= session.maxLost || session.queue.length === 0) {
    session.phase = 'ended';
    session.won = session.served >= session.targetSales;
    session.finishTimer = 1.6;
    session.currentCustomer = null;
    session.feedback = session.won
      ? `🏆 ¡Jornada completada! Ventas: ${formatCOP(session.totalRevenue)}`
      : '❌ Se marcharon demasiados clientes. Pulsa [E / Espacio] o clic para Reintentar.';
    session.feedbackColor = session.won ? '#4ade80' : '#f87171';
    return;
  }

  const next = session.queue.shift();
  const maxPat = Math.max(32, 46 - session.served * 2);
  session.currentCustomer = {
    ...next,
    id: `agro_cust_${Date.now()}_${Math.random()}`,
    x: DOOR_X,
    y: DOOR_Y,
    targetX: COUNTER_CUSTOMER_X,
    targetY: COUNTER_CUSTOMER_Y,
    walkPhase: 0,
    arrived: false,
    patience: maxPat,
    maxPatience: maxPat
  };
  session.pickedIds = [];
  session.phase = 'pick';
  session.changeOptions = [];
  session.selectedChangeIdx = 0;
  session.feedback = `👋 Llega ${next.name} (${next.origin}). Lleva sus ${next.items.length} insumos al mostrador.`;
  session.feedbackColor = '#fef08a';
}

function prepareCheckout(session) {
  const cust = session.currentCustomer;
  if (!cust) return;
  const total = cust.items.reduce((acc, id) => {
    const it = session.catalog.find((c) => c.id === id);
    return acc + (it ? it.price : 0);
  }, 0);
  const step = total > 85000 ? 20000 : 10000;
  const baseBill = Math.ceil((total + 4000) / step) * step;
  session.cashTendered = Math.max(baseBill, total + 4000);
  const exactChange = session.cashTendered - total;

  const set = new Set([exactChange]);
  for (const off of shuffle([-10000, -4000, -2000, 2000, 4000, 6000, 10000])) {
    if (set.size >= 3) break;
    const cand = exactChange + off;
    if (cand >= 0 && cand !== exactChange) set.add(cand);
  }
  session.changeOptions = shuffle([...set]);
  session.selectedChangeIdx = 0;
  session.phase = 'checkout';
  session.walkTarget = null;
  session.feedback = `💵 Total ${formatCOP(total)} • Paga con ${formatCOP(session.cashTendered)}. ¡Elige la devuelta exacta (Clic o teclas 1/2/3)!`;
  session.feedbackColor = '#38bdf8';
}

function interactWithShelf(session, shelf) {
  if (!shelf || session.phase !== 'pick') return;
  const { player } = session;

  if (shelf.stock <= 0) {
    shelf.stock = shelf.maxStock;
    session.popups.push({ x: shelf.x + shelf.w / 2, y: shelf.y - 6, text: `📦 +${shelf.maxStock} Stock`, color: '#60a5fa', life: 1.3 });
    session.feedback = `📦 ¡Reabasteciste ${shelf.name}! Tócalo o pulsa [E] otra vez para tomarlo.`;
    session.feedbackColor = '#60a5fa';
    session.dropCooldown = 0.45;
    return;
  }

  if (session.carrying === shelf.id) {
    // Devolver artículo a su estante
    session.carrying = null;
    session.dropCooldown = 0.55;
    session.popups.push({ x: player.x, y: player.y - 28, text: '↩️ Devuelto', color: '#fbbf24', life: 1.1 });
    session.feedback = `↩️ Devolviste ${shelf.icon} ${shelf.name} al estante.`;
    session.feedbackColor = '#fde047';
    return;
  }

  session.carrying = shelf.id;
  session.dropCooldown = 0.35;
  session.popups.push({ x: player.x, y: player.y - 28, text: `${shelf.icon} En mano`, color: '#fef08a', life: 1.0 });
  session.feedback = `${shelf.icon} Llevas ${shelf.name}. Llévalo al mostrador central (o pulsa [F/E] para soltarlo).`;
  session.feedbackColor = '#fef08a';
}

function deliverToCounter(session) {
  if (session.phase !== 'pick' || !session.carrying || !session.currentCustomer) return;
  const cust = session.currentCustomer;
  const itemId = session.carrying;
  const item = session.catalog.find((c) => c.id === itemId);
  if (!item) return;

  if (session.pickedIds.includes(itemId)) {
    session.carrying = null;
    session.feedback = `ℹ️ Ya entregaste ${item.name} en el mostrador.`;
    session.feedbackColor = '#cbd5e1';
    return;
  }

  if (cust.items.includes(itemId)) {
    item.stock = Math.max(0, item.stock - 1);
    session.pickedIds.push(itemId);
    session.carrying = null;
    session.popups.push({
      x: COUNTER_DELIVERY_X + (session.pickedIds.length - 2) * 32,
      y: 148,
      text: `✅ ${item.icon}`,
      color: '#4ade80',
      life: 1.3
    });
    session.feedback = `✅ Despachado ${item.icon} ${item.name} (${session.pickedIds.length}/${cust.items.length}).`;
    session.feedbackColor = '#4ade80';
    if (session.pickedIds.length >= cust.items.length) {
      prepareCheckout(session);
    }
  } else {
    cust.patience = Math.max(1, cust.patience - 3.5);
    session.combo = 0;
    session.carrying = null;
    const orgHint =
      itemId === 'abono_15' && cust.items.some((id) => id === 'abono_org_sol' || id === 'fert_org_liq')
        ? ' ¡Ojo! Su cultivo es ORGÁNICO, no usa 15-15-15.'
        : '';
    session.popups.push({ x: cust.x, y: cust.y - 34, text: '❌ No pedí eso', color: '#f87171', life: 1.4 });
    session.feedback = `❌ ${cust.name} no pidió ${item.name}.${orgHint} (-3.5s paciencia)`;
    session.feedbackColor = '#f87171';
  }
}

export function chooseAgroChangeOption(session, optionIndex) {
  if (!session || session.phase !== 'checkout' || !session.currentCustomer) return;
  const chosenChange = session.changeOptions[optionIndex];
  if (typeof chosenChange !== 'number') return;

  const cust = session.currentCustomer;
  const total = cust.items.reduce((acc, id) => acc + (session.catalog.find((c) => c.id === id)?.price || 0), 0);
  const exactChange = session.cashTendered - total;

  if (chosenChange === exactChange) {
    session.served += 1;
    session.combo += 1;
    session.totalRevenue += total;
    session.popups.push({ x: cust.x, y: cust.y - 36, text: `⭐ +${formatCOP(total)}`, color: '#4ade80', life: 1.7 });
    // El cliente camina feliz hacia la puerta llevando su compra
    session.leavingCustomers.push({
      ...cust,
      happy: true,
      targetX: DOOR_X,
      targetY: DOOR_Y - 12
    });
    session.currentCustomer = null;
    spawnNextCustomer(session);
  } else {
    cust.patience = Math.max(1, cust.patience - 3.5);
    session.combo = 0;
    session.popups.push({ x: 320, y: 156, text: '⚠️ Devuelta errónea', color: '#f87171', life: 1.3 });
    session.feedback = `⚠️ Devuelta incorrecta (${formatCOP(chosenChange)}). Calcula: ${formatCOP(session.cashTendered)} − ${formatCOP(total)}.`;
    session.feedbackColor = '#f87171';
  }
}

export function handleAgroPointer(session, canvas, clientX, clientY) {
  if (!session || !canvas) return;
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(canvas.width / 640, canvas.height / 380);
  const ox = (canvas.width - 640 * scale) / 2;
  const oy = (canvas.height - 380 * scale) / 2;
  const cx = ((clientX - rect.left) * (canvas.width / rect.width) - ox) / scale;
  const cy = ((clientY - rect.top) * (canvas.height / rect.height) - oy) / scale;

  if (session.phase === 'ended') {
    if (!session.won) resetAgroSession(session);
    return;
  }

  // En fase de caja, comprobar clic directo en los 3 botones de devuelta
  if (session.phase === 'checkout') {
    for (let i = 0; i < session.changeRects.length; i++) {
      const r = session.changeRects[i];
      if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
        chooseAgroChangeOption(session, i);
        return;
      }
    }
    return;
  }

  // Clic en un estante -> caminar hacia el borde caminable del estante y recoger/reponer
  for (const sh of session.catalog) {
    if (cx >= sh.x - 6 && cx <= sh.x + sh.w + 6 && cy >= sh.y - 6 && cy <= sh.y + sh.h + 6) {
      let tx = sh.x + sh.w / 2;
      let ty = sh.y + sh.h / 2;
      if (sh.x < 160) {
        tx = sh.x + sh.w + 22;
      } else if (sh.x > 460) {
        tx = sh.x - 22;
      } else {
        ty = sh.y - 20;
      }
      session.walkTarget = { x: tx, y: ty, shelfId: sh.id };
      return;
    }
  }

  // Clic en el mostrador / cliente -> caminar al mostrador para entregar lo que lleva
  if (cy >= 105 && cy <= 205 && cx >= 150 && cx <= 520) {
    session.walkTarget = { x: COUNTER_DELIVERY_X, y: COUNTER_DELIVERY_Y, deliver: true };
    return;
  }

  // Clic libre en el piso del almacén
  if (cy >= 188 && cy <= 358 && cx >= 140 && cx <= 500) {
    session.walkTarget = { x: cx, y: cy };
  }
}

export function updateAgroSession(session, input, dt) {
  // Popups flotantes
  for (const p of session.popups) {
    p.y -= 24 * dt;
    p.life -= dt;
  }
  session.popups = session.popups.filter((p) => p.life > 0);

  // Clientes saliendo caminando hacia la puerta
  for (let i = session.leavingCustomers.length - 1; i >= 0; i--) {
    const lc = session.leavingCustomers[i];
    const dx = lc.targetX - lc.x;
    const dy = lc.targetY - lc.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) {
      session.leavingCustomers.splice(i, 1);
    } else {
      lc.x += (dx / dist) * 135 * dt;
      lc.y += (dy / dist) * 135 * dt;
      lc.walkPhase += dt * 9;
    }
  }

  if (session.phase === 'ended') {
    if (session.won) {
      session.finishTimer -= dt;
      if (session.finishTimer <= 0) {
        return { won: true, exited: false, score: session.totalRevenue };
      }
      return { won: false, exited: false };
    }
    if (input.grabPressed || input.jumpPressed || input.actionPressed) {
      resetAgroSession(session);
    }
    return { won: false, exited: false };
  }

  const cust = session.currentCustomer;
  if (cust) {
    // Caminata de entrada del cliente desde la puerta hasta el mostrador
    if (!cust.arrived) {
      const dx = cust.targetX - cust.x;
      const dy = cust.targetY - cust.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        cust.x = cust.targetX;
        cust.y = cust.targetY;
        cust.arrived = true;
      } else {
        cust.x += (dx / dist) * 140 * dt;
        cust.y += (dy / dist) * 140 * dt;
        cust.walkPhase += dt * 9;
      }
    } else {
      cust.walkPhase += dt * 1.8;
      cust.patience = Math.max(0, cust.patience - dt);
      if (cust.patience <= 0) {
        session.lost += 1;
        session.combo = 0;
        session.carrying = null;
        session.popups.push({ x: cust.x, y: cust.y - 34, text: '😞 Se fue', color: '#f87171', life: 1.5 });
        session.leavingCustomers.push({
          ...cust,
          happy: false,
          targetX: DOOR_X,
          targetY: DOOR_Y - 12
        });
        session.currentCustomer = null;
        spawnNextCustomer(session);
        return { won: false, exited: false };
      }
    }
  }

  // En fase de caja registradora (teclado / gamepad además de clic)
  if (session.phase === 'checkout') {
    if (input.digitPressed === 1) chooseAgroChangeOption(session, 0);
    else if (input.digitPressed === 2) chooseAgroChangeOption(session, 1);
    else if (input.digitPressed === 3) chooseAgroChangeOption(session, 2);
    else {
      if (input.x < -0.5 && !session._navLock) {
        session.selectedChangeIdx = (session.selectedChangeIdx + 2) % 3;
        session._navLock = true;
      } else if (input.x > 0.5 && !session._navLock) {
        session.selectedChangeIdx = (session.selectedChangeIdx + 1) % 3;
        session._navLock = true;
      } else if (Math.abs(input.x) < 0.25) {
        session._navLock = false;
      }
      if (input.grabPressed || input.jumpPressed || input.actionPressed) {
        chooseAgroChangeOption(session, session.selectedChangeIdx);
      }
    }
    return { won: false, exited: false };
  }

  // Movimiento del jugador (teclado/joystick o caminar hacia el punto tocado)
  const { player } = session;
  session.dropCooldown = Math.max(0, session.dropCooldown - dt);

  let mx = input.x;
  let my = input.y;
  const manualMove = Math.abs(mx) > 0.1 || Math.abs(my) > 0.1;
  if (manualMove) {
    session.walkTarget = null;
  } else if (session.walkTarget) {
    const dx = session.walkTarget.x - player.x;
    const dy = session.walkTarget.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) {
      const arrivedTarget = session.walkTarget;
      session.walkTarget = null;
      if (arrivedTarget.shelfId) {
        const sh = session.catalog.find((c) => c.id === arrivedTarget.shelfId);
        interactWithShelf(session, sh);
        // Si recogió un artículo, caminar automáticamente hacia el mostrador para que sea súper ágil con mouse/táctil
        if (session.carrying === arrivedTarget.shelfId) {
          session.walkTarget = { x: COUNTER_DELIVERY_X, y: COUNTER_DELIVERY_Y, deliver: true };
        }
      } else if (arrivedTarget.deliver) {
        deliverToCounter(session);
      }
    } else {
      mx = dx / dist;
      my = dy / dist;
    }
  }

  const spd = input.turbo ? 270 : 215;
  player.x = Math.max(148, Math.min(492, player.x + mx * spd * dt));
  player.y = Math.max(194, Math.min(344, player.y + my * spd * dt));
  // Evitar solaparse sobre el estante inferior central de mangueras
  if (player.x > 246 && player.x < 394 && player.y > 304) {
    player.y = 304;
  }

  player.moving = Math.abs(mx) > 0.08 || Math.abs(my) > 0.08;
  if (player.moving) {
    player.walkPhase += dt * (input.turbo ? 13 : 10);
    if (Math.abs(mx) >= Math.abs(my)) player.facing = mx > 0 ? 'right' : 'left';
    else player.facing = my > 0 ? 'down' : 'up';
  }

  // Detectar estante cercano
  let nearShelf = null;
  let bestDist = Infinity;
  for (const sh of session.catalog) {
    const sx = sh.x + sh.w / 2;
    const sy = sh.y + sh.h / 2;
    const nearHoriz =
      (sh.x < 160 && player.x < sh.x + sh.w + 40 && Math.abs(player.y - sy) < 32) ||
      (sh.x > 460 && player.x > sh.x - 40 && Math.abs(player.y - sy) < 32) ||
      (sh.x >= 160 && sh.x <= 460 && Math.abs(player.x - sx) < 76 && player.y > sh.y - 34);
    if (nearHoriz) {
      const d = Math.hypot(player.x - sx, player.y - sy);
      if (d < bestDist) {
        bestDist = d;
        nearShelf = sh;
      }
    }
  }

  const nearCounter = player.y <= 212 && player.x >= 195 && player.x <= 455;
  const actionTriggered = input.grabPressed || input.jumpPressed;

  // 1. Entrega automática al acercarse al mostrador con un insumo
  if (nearCounter && session.carrying && cust && cust.arrived) {
    deliverToCounter(session);
  }

  // 2. Interacción con estante (tecla E/Espacio o pausa breve)
  let handledShelf = false;
  if (nearShelf) {
    if (actionTriggered) {
      handledShelf = true;
      interactWithShelf(session, nearShelf);
    } else if (!session.carrying && nearShelf.stock > 0 && session.dropCooldown <= 0 && !session.walkTarget) {
      if (session.shelfDwellId === nearShelf.id) {
        session.shelfDwellTime += dt;
        if (session.shelfDwellTime >= 0.32) {
          session.shelfDwellTime = 0;
          interactWithShelf(session, nearShelf);
        }
      } else {
        session.shelfDwellId = nearShelf.id;
        session.shelfDwellTime = 0;
      }
    }
  } else {
    session.shelfDwellId = null;
    session.shelfDwellTime = 0;
  }

  // 3. Soltar objeto en cualquier lugar con F (Acción) o con E lejos de estantes
  if (session.carrying && (input.actionPressed || (actionTriggered && !handledShelf))) {
    const it = session.catalog.find((c) => c.id === session.carrying);
    session.carrying = null;
    session.dropCooldown = 0.45;
    session.popups.push({ x: player.x, y: player.y - 28, text: '↩️ Soltado', color: '#fbbf24', life: 1.1 });
    session.feedback = `↩️ Soltaste ${it ? `${it.icon} ${it.name}` : 'el insumo'}. Recoge el artículo correcto.`;
    session.feedbackColor = '#fde047';
  }

  return { won: false, exited: false };
}

function drawRuralCustomer(ctx, cust, carryingBag = false) {
  drawNpcCharacter(
    ctx,
    {
      id: cust.id,
      gender: cust.gender,
      shirt: cust.shirt,
      hair: cust.hair,
      roaming: !cust.arrived || carryingBag
    },
    cust.x,
    cust.y,
    cust.walkPhase || 0
  );

  // Sombrero campesino vallecaucano o gorra agrícola sobre el personaje
  ctx.save();
  ctx.translate(Math.round(cust.x), Math.round(cust.y));
  if (cust.hat === 'sombrero') {
    ctx.fillStyle = '#e6ccb2';
    ctx.beginPath();
    ctx.ellipse(0, -40, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9c6644';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#d4a373';
    ctx.beginPath();
    ctx.ellipse(0, -44, 10, 6.5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-10, -43, 20, 2.5);
  } else if (cust.hat === 'cap') {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(0, -41, 11, 5.5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-4, -41, 17, 2.5);
  }

  if (carryingBag) {
    // Bolsa / costal de agroinsumos al salir feliz
    ctx.fillStyle = '#d97706';
    ctx.fillRect(12, -8, 12, 14);
    ctx.fillStyle = '#fef08a';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌾', 18, 2);
  }
  ctx.restore();
}

export function renderAgroSession(ctx, canvas, session, time = performance.now()) {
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

  // ==========================================================
  // 1. PARED TRASERA DEL ALMACÉN + PUERTA AL CAMPO + VENTANA
  // ==========================================================
  const wallGrad = ctx.createLinearGradient(0, 46, 0, 148);
  wallGrad.addColorStop(0, '#f5ebe0');
  wallGrad.addColorStop(1, '#e3d5ca');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 46, 640, 102);

  // Zócalo verde agropecuario tradicional
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(0, 116, 640, 32);
  ctx.fillStyle = '#1b4332';
  ctx.fillRect(0, 114, 640, 3);

  // Puerta abierta de entrada (izquierda) con vista soleada a Roldanillo
  ctx.fillStyle = '#582f0e';
  ctx.fillRect(28, 56, 72, 90);
  const skyDoor = ctx.createLinearGradient(0, 62, 0, 140);
  skyDoor.addColorStop(0, '#38bdf8');
  skyDoor.addColorStop(0.65, '#bae6fd');
  skyDoor.addColorStop(0.65, '#52b788');
  skyDoor.addColorStop(1, '#2d6a4f');
  ctx.fillStyle = skyDoor;
  ctx.fillRect(34, 62, 60, 82);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(38, 50, 52, 12);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 7.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ENTRADA', 64, 59);

  // Ventana derecha con paisaje de potreros y montañas
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(516, 58, 98, 50);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(521, 63, 88, 40);
  ctx.fillStyle = '#40916c';
  ctx.beginPath();
  ctx.moveTo(521, 103);
  ctx.lineTo(548, 82);
  ctx.lineTo(576, 92);
  ctx.lineTo(609, 78);
  ctx.lineTo(609, 103);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7f4f24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(565, 63);
  ctx.lineTo(565, 103);
  ctx.stroke();

  // Letrero principal de madera colgado en la pared con las veredas de Roldanillo
  ctx.fillStyle = '#582f0e';
  ctx.beginPath();
  ctx.roundRect(172, 48, 296, 30, 6);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('🌾 AGROINSUMOS ROLDA • PECUARIO & AGRÍCOLA', 320, 61);
  ctx.fillStyle = '#86efac';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('Veredas: La Tulia • La Montañuela • El Hobo', 320, 73);

  // ==========================================================
  // 2. PERSONAJES CLIENTES (EN FILA, EN MOSTRADOR Y SALIENDO)
  // ==========================================================
  // Próximos clientes en fila cerca a la entrada
  const waitingPreview = session.queue.slice(0, 2);
  waitingPreview.forEach((wc, idx) => {
    drawRuralCustomer(
      ctx,
      { ...wc, id: `wait_${idx}`, x: 118 + idx * 36, y: 128, arrived: true, walkPhase: time * 0.002 + idx },
      false
    );
  });

  // Clientes saliendo tras terminar su compra
  for (const lc of session.leavingCustomers) {
    drawRuralCustomer(ctx, lc, lc.happy);
  }

  // Cliente activo frente al mostrador
  const cust = session.currentCustomer;
  if (cust) {
    drawRuralCustomer(ctx, cust, false);
  }

  // ==========================================================
  // 3. MOSTRADOR DE MADERA + ARTÍCULOS DESPACHADOS + CAJA
  // ==========================================================
  const counterGrad = ctx.createLinearGradient(0, 148, 0, 184);
  counterGrad.addColorStop(0, '#b07d4f');
  counterGrad.addColorStop(0.35, '#8c5a32');
  counterGrad.addColorStop(1, '#582f0e');
  ctx.fillStyle = counterGrad;
  ctx.fillRect(140, 148, 480, 36);
  ctx.strokeStyle = '#3b1f0b';
  ctx.lineWidth = 2;
  ctx.strokeRect(140, 148, 480, 36);
  // Borde superior iluminado del mostrador
  ctx.fillStyle = '#d4a373';
  ctx.fillRect(142, 148, 476, 6);

  // Zona de entrega en el mostrador (pulsa cuando el jugador lleva un insumo)
  const carryingNeeded = Boolean(session.carrying && cust && cust.items.includes(session.carrying));
  ctx.fillStyle = carryingNeeded ? `rgba(34, 197, 94, ${0.25 + pulse * 0.25})` : 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.roundRect(244, 154, 152, 24, 6);
  ctx.fill();
  ctx.strokeStyle = carryingNeeded ? '#4ade80' : '#fef3c7';
  ctx.lineWidth = carryingNeeded ? 2.5 : 1;
  ctx.stroke();

  if (session.pickedIds.length === 0) {
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(session.carrying ? '⬇ ENTREGAR AQUÍ ⬇' : 'MOSTRADOR DE ENTREGA', 320, 169);
  } else {
    // Mostrar los artículos ya colocados físicamente sobre el mostrador
    session.pickedIds.forEach((id, idx) => {
      const it = session.catalog.find((c) => c.id === id);
      if (!it) return;
      const ix = 268 + idx * 46;
      ctx.fillStyle = '#dcfce7';
      ctx.beginPath();
      ctx.arc(ix, 166, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.icon, ix, 171);
    });
  }

  // Caja registradora a la derecha del mostrador
  const regGlow = session.phase === 'checkout';
  ctx.fillStyle = regGlow ? '#0284c7' : '#334155';
  ctx.beginPath();
  ctx.roundRect(530, 134, 72, 42, 6);
  ctx.fill();
  ctx.strokeStyle = regGlow ? '#fde047' : '#94a3b8';
  ctx.lineWidth = regGlow ? 2.5 : 1.5;
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(538, 140, 56, 14);
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(regGlow ? '¡COBRAR!' : 'CAJA $', 566, 150);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('💵 REGISTR.', 566, 169);

  // ==========================================================
  // 4. PISO DE BALDOSA DEL ALMACÉN + ESTANTERÍAS PECUARIO Y AGRÍCOLA
  // ==========================================================
  ctx.fillStyle = '#fefae0';
  ctx.fillRect(0, 184, 640, 196);
  ctx.strokeStyle = '#e5dcc5';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= 640; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 184);
    ctx.lineTo(gx, 380);
    ctx.stroke();
  }
  for (let gy = 184; gy <= 380; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(640, gy);
    ctx.stroke();
  }

  // Encabezados de sección en el piso
  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 9.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('🐄 PECUARIO', 24, 198);

  ctx.fillStyle = '#15803d';
  ctx.textAlign = 'right';
  ctx.fillText('🌱 AGRÍCOLA', 616, 198);

  // Dibujar los 7 estantes interactivos con stock y precio
  for (const sh of session.catalog) {
    const isCarrying = session.carrying === sh.id;
    const alreadyPicked = session.pickedIds.includes(sh.id);
    const outOfStock = sh.stock <= 0;

    ctx.fillStyle = isCarrying ? '#fef08a' : alreadyPicked ? '#dcfce7' : outOfStock ? '#fee2e2' : sh.bg;
    ctx.beginPath();
    ctx.roundRect(sh.x, sh.y, sh.w, sh.h, 8);
    ctx.fill();
    ctx.strokeStyle = isCarrying ? '#d97706' : alreadyPicked ? '#16a34a' : outOfStock ? '#ef4444' : sh.color;
    ctx.lineWidth = isCarrying ? 3 : 2;
    ctx.stroke();

    // Ícono del insumo
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sh.icon, sh.x + 19, sh.y + 27);

    // Nombre y precio
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText(sh.short, sh.x + 34, sh.y + 16);
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText(formatCOP(sh.price), sh.x + 34, sh.y + 28);

    // Indicador de stock / estado
    ctx.fillStyle = outOfStock ? '#dc2626' : alreadyPicked ? '#15803d' : '#475569';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(
      outOfStock ? '📦 REPONER' : isCarrying ? '↩️ En mano' : alreadyPicked ? '✅ Listo' : `Stock: ${sh.stock}`,
      sh.x + 34,
      sh.y + 40
    );
  }

  // ==========================================================
  // 5. PERSONAJE JUGADOR PERSONALIZADO CAMINANDO EN EL ALMACÉN
  // ==========================================================
  drawLuciCharacter(ctx, session.player.x, session.player.y, {
    walkPhase: session.player.walkPhase,
    facing: session.player.facing,
    moving: session.player.moving,
    carrying: Boolean(session.carrying),
    scale: 1.15
  });

  if (session.carrying) {
    const it = session.catalog.find((c) => c.id === session.carrying);
    if (it) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(session.player.x + 18, session.player.y - 26, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.icon, session.player.x + 18, session.player.y - 21);
    }
  }

  // ==========================================================
  // 6. GLOBO DE DIÁLOGO DEL CLIENTE ACTIVO (HISTORIA + PEDIDO + PACIENCIA)
  // ==========================================================
  if (cust && cust.arrived) {
    const bx = 318;
    const by = 78;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.beginPath();
    ctx.roundRect(bx, by, 210, 68, 9);
    ctx.fill();
    ctx.strokeStyle = cust.patience < 10 ? '#ef4444' : '#ffd166';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Flecha del globo apuntando al cliente
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.beginPath();
    ctx.moveTo(bx, by + 32);
    ctx.lineTo(bx - 12, by + 38);
    ctx.lineTo(bx, by + 46);
    ctx.closePath();
    ctx.fill();

    // Nombre, origen y tiempo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText(`${cust.name} (${cust.origin})`, bx + 7, by + 13);
    ctx.textAlign = 'right';
    ctx.fillStyle = cust.patience < 10 ? '#f87171' : '#86efac';
    ctx.fillText(`⏱️${Math.ceil(cust.patience)}s`, bx + 203, by + 13);

    // Historia breve (máx 2 líneas cortadas limpiamente por palabras)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '8px sans-serif';
    const words = cust.story.split(' ');
    let line1 = '';
    let line2 = '';
    for (const word of words) {
      if ((line1 + ' ' + word).trim().length <= 42 && !line2) {
        line1 = (line1 + ' ' + word).trim();
      } else {
        line2 = (line2 + ' ' + word).trim();
      }
    }
    ctx.fillText(`"${line1}${line2 ? '' : '"'}`, bx + 7, by + 25);
    if (line2) ctx.fillText(`${line2.slice(0, 42)}"`, bx + 7, by + 35);

    // Chips visuales de los insumos solicitados
    let chipX = bx + 7;
    const chipY = by + 40;
    for (const reqId of cust.items) {
      const it = session.catalog.find((c) => c.id === reqId);
      if (!it) continue;
      const done = session.pickedIds.includes(reqId);
      const chipW = 63;
      ctx.fillStyle = done ? '#15803d' : '#1e293b';
      ctx.beginPath();
      ctx.roundRect(chipX, chipY, chipW, 17, 5);
      ctx.fill();
      ctx.strokeStyle = done ? '#86efac' : '#64748b';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${done ? '✅' : it.icon}${it.short.slice(0, 7)}`, chipX + chipW / 2, chipY + 11.5);
      chipX += chipW + 4;
    }

    // Barra de paciencia dentro del globo
    const pct = Math.max(0, cust.patience / cust.maxPatience);
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx + 7, by + 61, 196, 4);
    ctx.fillStyle = pct > 0.45 ? '#22c55e' : pct > 0.22 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(bx + 7, by + 61, 196 * pct, 4);
  }

  // ==========================================================
  // 7. PANEL INTERACTIVO DE CAJA REGISTRADORA (FASE CHECKOUT)
  // ==========================================================
  session.changeRects = [];
  if (session.phase === 'checkout' && cust) {
    const total = cust.items.reduce((acc, id) => acc + (session.catalog.find((c) => c.id === id)?.price || 0), 0);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.beginPath();
    ctx.roundRect(148, 196, 344, 114, 12);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText(`🧾 CAJA REGISTRADORA — ${cust.name}`, 320, 215);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(
      `Total: ${formatCOP(total)}   •   Paga con: ${formatCOP(session.cashTendered)}`,
      320,
      235
    );
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '9.5px monospace';
    ctx.fillText('Elige la devuelta exacta (Toca o teclas 1 / 2 / 3):', 320, 252);

    const btnW = 98;
    const btnH = 38;
    const startX = 166;
    const btnY = 262;
    session.changeOptions.forEach((chg, idx) => {
      const bx = startX + idx * (btnW + 9);
      const isSel = session.selectedChangeIdx === idx;
      session.changeRects.push({ x: bx, y: btnY, w: btnW, h: btnH });
      ctx.fillStyle = isSel ? '#0284c7' : '#1e3a5f';
      ctx.beginPath();
      ctx.roundRect(bx, btnY, btnW, btnH, 8);
      ctx.fill();
      ctx.strokeStyle = isSel ? '#fde047' : '#7dd3fc';
      ctx.lineWidth = isSel ? 2.5 : 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(`[${idx + 1}]`, bx + btnW / 2, btnY + 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(formatCOP(chg), bx + btnW / 2, btnY + 29);
    });
  }

  // Popups flotantes
  for (const p of session.popups) {
    ctx.fillStyle = 'rgba(15,23,42,0.75)';
    ctx.font = 'bold 11.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x + 1, p.y + 1);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }

  // ==========================================================
  // 8. HUD SUPERIOR
  // ==========================================================
  const hearts = '❤️'.repeat(Math.max(0, session.maxLost - session.lost)) + '🖤'.repeat(session.lost);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
  ctx.fillRect(0, 0, 640, 46);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 44, 640, 2);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(
    `🌾 AGROINSUMOS ROLDA | Clientes: ${session.served}/${session.targetSales} | Caja: ${formatCOP(session.totalRevenue)} | Racha x${session.combo}`,
    10,
    18
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(hearts, 630, 18);

  ctx.textAlign = 'left';
  ctx.fillStyle = session.feedbackColor || '#fef08a';
  ctx.font = 'bold 9.5px monospace';
  ctx.fillText(session.feedback.slice(0, 92), 10, 35);

  // Pantalla de cierre
  if (session.phase === 'ended') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.beginPath();
    ctx.roundRect(96, 118, 448, 146, 14);
    ctx.fill();
    ctx.strokeStyle = session.won ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = session.won ? '#4ade80' : '#f87171';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(session.won ? '🏆🌾 ¡JORNADA EXITOSA EN AGROINSUMOS!' : '❌ TURNO INCOMPLETO', 320, 154);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(
      `Productores atendidos: ${session.served}/${session.targetSales} • Ventas: ${formatCOP(session.totalRevenue)}`,
      320,
      184
    );
    ctx.fillStyle = '#ffd166';
    ctx.font = '11px monospace';
    ctx.fillText(
      session.won
        ? '¡El campo y la ganadería de Roldanillo siguen produciendo!'
        : 'Pulsa [E / Espacio] o toca la pantalla para REINTENTAR',
      320,
      222
    );
  }

  ctx.restore();
}
