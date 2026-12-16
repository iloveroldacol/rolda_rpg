/**
 * ROLDA RPG2D — Motor de Narrativa Condicional e Interrelaciones de NPCs
 * Evalúa nodos de diálogo y opciones según:
 *  - Fase del juego ('pre_quake' | 'emergency' | 'reconstruction' | 'recovered')
 *  - Temporada activa
 *  - Decisiones y comentarios previos de otros NPCs (state.storyFlags / resolved)
 *  - KPIs actuales y Credibilidad de Luci
 *  - Estado de edificios clave
 */

import { computeCredibility, applyKpiDelta, evaluateMilestones } from './kpis.js';

export function getGamePhase(state) {
  if (!state.quakeOccurred) return 'pre_quake';
  const milestones = evaluateMilestones(state.buildings, state.kpis);
  const unlocked = milestones.filter((m) => m.unlocked).length;
  if (unlocked >= 4) return 'recovered';
  if (unlocked >= 1) return 'reconstruction';
  return 'emergency';
}

export function checkConditions(cond, state) {
  if (!cond || Object.keys(cond).length === 0) return { ok: true, hint: '' };

  const phase = getGamePhase(state);
  if (cond.phase) {
    const allowed = Array.isArray(cond.phase) ? cond.phase : [cond.phase];
    if (!allowed.includes(phase)) {
      return { ok: false, hint: `Solo disponible en fase: ${allowed.join('/')}` };
    }
  }

  if (cond.season) {
    const allowedS = Array.isArray(cond.season) ? cond.season : [cond.season];
    if (!allowedS.includes(state.season)) {
      return { ok: false, hint: `Requiere temporada: ${allowedS.join('/')}` };
    }
  }

  const cred = computeCredibility(state.kpis);
  if (typeof cond.minCredibility === 'number' && cred < cond.minCredibility) {
    return { ok: false, hint: `Requiere Credibilidad ≥ ${cond.minCredibility}% (tienes ${cred}%)` };
  }

  if (cond.minKpi) {
    for (const [k, minVal] of Object.entries(cond.minKpi)) {
      const cur = state.kpis[k] ?? 0;
      if (cur < minVal) {
        return { ok: false, hint: `Requiere ${k} ≥ ${minVal} (actual: ${cur})` };
      }
    }
  }

  if (cond.maxKpi) {
    for (const [k, maxVal] of Object.entries(cond.maxKpi)) {
      const cur = state.kpis[k] ?? 0;
      if (cur > maxVal) {
        return { ok: false, hint: `Disponible cuando ${k} ≤ ${maxVal}` };
      }
    }
  }

  const flags = state.storyFlags || {};
  if (Array.isArray(cond.requiresFlags)) {
    for (const f of cond.requiresFlags) {
      if (!flags[f]) {
        return { ok: false, hint: `Requiere decisión previa: ${f.replace(/_/g, ' ')}` };
      }
    }
  }

  if (Array.isArray(cond.forbidsFlags)) {
    for (const f of cond.forbidsFlags) {
      if (flags[f]) {
        return { ok: false, hint: `Bloqueado por decisión previa` };
      }
    }
  }

  if (cond.requiresBuilding) {
    const b = (state.buildings || []).find((x) => x.id === cond.requiresBuilding);
    const ok = b && (b.status === 'normalizado' || b.status === 'mejorado' || b.status === 'intacto');
    if (!ok) {
      return { ok: false, hint: `Requiere ${b?.name || cond.requiresBuilding} normalizado` };
    }
  }

  if (cond.requiresNpcResolved) {
    const targetNpc = (state.npcs || []).find((n) => n.id === cond.requiresNpcResolved);
    if (!targetNpc || !targetNpc.resolved) {
      return { ok: false, hint: `Habla primero con ${targetNpc?.name || cond.requiresNpcResolved}` };
    }
  }

  return { ok: true, hint: '' };
}

/**
 * Construye el reporte callejero EN VIVO de Doña Rosa (La Barrendera) cada vez que Luci habla con ella,
 * comentando lo que acaba de ocurrir en otro sector de Roldanillo o las acciones de NPCs influyentes.
 */
function buildDonaRosaLiveReport(npc, state) {
  const reports = [];
  const feed = state.socialFeed || [];
  const flags = state.storyFlags || {};
  const buildings = state.buildings || [];
  const activeDebris = (state.debrisList || []).filter((d) => !d.cleared);

  // 1. Última noticia real de RoldaNet (lo que acaba de suceder en otro punto del pueblo)
  if (feed.length > 0) {
    const latest = feed[feed.length - 1];
    if (latest && latest.author && !latest.author.includes('Doña Rosa')) {
      reports.push(`🧹 ¡Oye Luci, acabo de enterarme mientras barría por allá! En RoldaNet cuentan que ${latest.author} dijo: "${latest.text}"`);
    }
  }

  // 2. Acciones recientes de NPCs influyentes
  if (flags.resolved_alcalde) {
    const tone = flags.alcalde_diagnostico
      ? 'El Alcalde por fin autorizó el diagnóstico técnico y la gestión de ayuda nacional; la gente en la plaza está hablando muy bien de eso.'
      : flags.alcalde_fachadas
      ? '¡Uy Luci! Por el centro andan molestos porque el Alcalde solo mandó pintar fachadas en vez de atender a los damnificados.'
      : 'El Alcalde ordenó arreglar vías y dar subsidios al comercio; varios comerciantes están respirando un poco más tranquilos.';
    reports.push(`🏛️ Chisme fresco de la Alcaldía: ${tone}`);
  } else {
    reports.push('🏛️ Pasé barriendo frente a la Alcaldía y vi al Alcalde muy indeciso sobre dónde invertir primero; deberías ir a orientarlo.');
  }

  if (flags.resolved_don_alvaro) {
    reports.push('🚙 Don Álvaro pasó hace un ratico pitando en su Toyota FJ40 rojo rumbo al Voladero Aguapanela; anda feliz con el apoyo a competidores y freeflyers.');
  } else {
    reports.push('🚙 Acabo de ver a Don Álvaro cerca del Obelisco y Hostel Home hablando con pilotos extranjeros que piden menús bilingües.');
  }

  if (flags.resolved_don_leo) {
    const leoTone = flags.leo_especulacion || flags.leo_especulacion_post
      ? 'La gente anda preocupada por los altos precios de varillas y tejas en la ferretería de Don Leo.'
      : 'Don Leo está moviendo camiones y manteniendo precios justos en su ferretería; ¡eso aceleró muchísimo la reconstrucción!';
    reports.push(`🛠️ Noticias de la Ferretería: ${leoTone}`);
  } else if (flags.resolved_maria) {
    reports.push('📐 La profe María anda inspeccionando el Edificio Republicano de la Universidad con sus estudiantes de ingeniería.');
  } else if (flags.resolved_felipe) {
    reports.push('📱 Felipe en CellTech anda instalando nodos solares y redes digitales para los comerciantes del centro.');
  } else if (flags.resolved_doctor) {
    reports.push('🏥 El Doctor del Hospital San Antonio está organizando las brigadas de salud preventiva por los barrios.');
  } else {
    reports.push('📱 En la esquina de CellTech vi a Felipe reparando paneles solares y a la profe María revisando grietas cerca de la Universidad.');
  }

  // 3. Estado real de escombros y edificios averiados en otros sectores
  if (state.quakeOccurred && activeDebris.length > 0) {
    const sample = activeDebris[0];
    reports.push(`🧱 ¡Pila pues! Mientras barría conté todavía ${activeDebris.length} montículos de escombros en las calles (hay uno por ${sample.label || 'las vías del centro'}). ¡Habla con la Brigada Juvenil!`);
  } else if (state.quakeOccurred) {
    const damaged = buildings.filter((b) => !b.isHouseBlock && (b.status === 'destruido' || b.status === 'averiado'));
    if (damaged.length > 0) {
      const pick = damaged[(npc._rosaTalkCount || 0) % damaged.length];
      reports.push(`🏗️ Por otro sector del pueblo me contaron que todavía urge reparar "${pick.name}" (estado actual: ${pick.status}).`);
    } else {
      reports.push('✨ ¡Qué belleza ver a Roldanillo limpio y reconstruido! En todos los barrios celebran tu gestión, Luci.');
    }
  } else if (state.season === 'december') {
    reports.push('🎄 ¡Qué ambiente tan sabroso en diciembre! Ya prendieron los árboles de Navidad y la pólvora en los parques, y en la Casa de la Cultura están ensayando "Feliz Navidad".');
  } else {
    reports.push('🪂 Me contaron los vecinos del norte que en el Voladero Aguapanela ya están despegando pilotos y pidiendo más guías y menús bilingües en el pueblo.');
  }

  npc._rosaTalkCount = ((npc._rosaTalkCount || 0) + 1);
  return reports[(npc._rosaTalkCount - 1) % reports.length];
}

/**
 * Selecciona el nodo de diálogo activo más específico para un NPC según el estado actual.
 * Soporta tanto la nueva estructura `npc.dialogues[]` como el formato clásico `problemPre/Post`.
 */
export function resolveNpcDialogue(npc, state) {
  if (Array.isArray(npc.dialogues) && npc.dialogues.length > 0) {
    // Elegir el primer nodo cuyas condiciones de fase/flags/KPIs se cumplan (orden de prioridad: más específico primero)
    let bestNode = null;
    let bestScore = -1;
    for (const node of npc.dialogues) {
      const res = checkConditions(node.conditions, state);
      if (res.ok) {
        const specificity =
          (node.conditions?.requiresFlags?.length || 0) * 4 +
          (node.conditions?.requiresBuilding ? 3 : 0) +
          (node.conditions?.minKpi ? 2 : 0) +
          (node.conditions?.season ? 2 : 0) +
          (node.conditions?.phase ? 1 : 0);
        if (specificity > bestScore) {
          bestScore = specificity;
          bestNode = node;
        }
      }
    }
    if (!bestNode) bestNode = npc.dialogues[0];

    const options = (bestNode.options || []).map((opt) => {
      const mergedCond = { ...(opt.conditions || {}) };
      if (opt.minCredibility && !mergedCond.minCredibility) mergedCond.minCredibility = opt.minCredibility;
      if (opt.requiresBuilding && !mergedCond.requiresBuilding) mergedCond.requiresBuilding = opt.requiresBuilding;
      const evalRes = checkConditions(mergedCond, state);
      return {
        ...opt,
        available: evalRes.ok,
        hint: evalRes.hint
      };
    });

    const finalText =
      npc.id === 'barrendera'
        ? `${buildDonaRosaLiveReport(npc, state)}\n\n${bestNode.text}`
        : bestNode.text;

    return {
      text: finalText,
      options
    };
  }

  // Fallback formato clásico
  const text = state.quakeOccurred ? (npc.problemPost || npc.problemPre || '') : (npc.problemPre || '');
  const rawOpts = state.quakeOccurred ? (npc.options || []) : [];
  const options = rawOpts.map((opt) => {
    const evalRes = checkConditions(
      {
        minCredibility: opt.minCredibility || 0,
        requiresBuilding: opt.requiresBuilding || opt.reqBuilding || null
      },
      state
    );
    return {
      ...opt,
      kpiDelta: opt.kpiDelta || opt.delta || {},
      socialPosts: opt.socialPosts || (opt.socialAfter ? [{ author: npc.name, tag: 'RoldaNet', text: opt.socialAfter }] : []),
      available: evalRes.ok,
      hint: evalRes.hint
    };
  });

  return { text, options };
}

/**
 * Aplica los efectos completos de elegir una opción de diálogo.
 */
export function applyDialogueChoice(npc, opt, state) {
  const delta = opt.kpiDelta || opt.delta || {};
  // Influencia del NPC potencia ligeramente los aciertos comunitarios
  const infMult = 0.85 + ((npc.influence || 50) / 100) * 0.35;
  const scaledDelta = {};
  for (const [k, v] of Object.entries(delta)) {
    scaledDelta[k] = v > 0 ? Number((v * infMult).toFixed(2)) : v;
  }

  state.kpis = applyKpiDelta(state.kpis, scaledDelta, state.season);
  state.seasonTimer = Math.max(15, (state.seasonTimer || 300) - 20);
  npc.resolved = true;

  // Registrar flags para interrelaciones con otros NPCs
  if (!state.storyFlags) state.storyFlags = {};
  if (Array.isArray(opt.setFlags)) {
    for (const fl of opt.setFlags) {
      if (fl) state.storyFlags[fl] = true;
    }
  }
  state.storyFlags[`resolved_${npc.id}`] = true;

  // Publicar comentarios encadenados en RoldaNet
  const posts = opt.socialPosts || (opt.socialAfter ? [{ author: npc.name, tag: 'RoldaNet', text: opt.socialAfter }] : []);
  for (const p of posts) {
    state.socialFeed.push({
      author: p.author || npc.name,
      tag: p.tag || 'RoldaNet',
      text: p.text
    });
  }

  // Acciones especiales sobre el mundo (ej. Brigada Juvenil)
  if (opt.worldAction) {
    if (opt.worldAction.startsWith('brigade_mode:')) {
      const mode = opt.worldAction.split(':')[1];
      state.brigadeMode = mode;
      state.cuadrillaActive = mode !== 'pausa';
    }
  }

  return {
    reply: opt.reply || '¡Gracias por coordinar con la comunidad, Luci!',
    worldAction: opt.worldAction || null
  };
}
