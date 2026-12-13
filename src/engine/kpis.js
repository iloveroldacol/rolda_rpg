/**
 * ROLDA RPG2D — Motor de KPIs, Resiliencia y Gobernanza
 * Gestiona los 8 Indicadores Clave de Desempeño:
 * - Resiliencia, Economía, Sociedad, Educación, Empleo, Medio Ambiente, Turismo, Movilidad.
 * Incorpora la afectación por escombros, curvas no lineales y el Informe de Gestión.
 */

export const KPI_KEYS = [
  'resiliencia',
  'economia',
  'sociedad',
  'educacion',
  'empleo',
  'medioAmbiente',
  'turismo',
  'movilidad'
];

export const BUILDING_LEVELS = {
  destruido: 0,
  averiado: 1,
  normalizado: 2,
  mejorado: 3,
  intacto: 2
};

export function clampKpi(val) {
  return Math.max(0, Math.min(100, Math.round(val)));
}

/**
 * Curvas no lineales por KPI (retorna valor efectivo 0..100).
 * Mayor dificultad de progresión para evitar saturación temprana a 100%.
 */
export function nonLinearKpiScore(key, raw) {
  const x = Math.max(0, Math.min(100, raw)) / 100;
  switch (key) {
    case 'resiliencia':
      // Cuello de botella estructural: muy castigado por debajo de 35
      return x < 0.35 ? x * 35 : 12 + (x - 0.35) * 110 * 0.82;
    case 'economia':
      // Rendimientos decrecientes (curva cóncava suave)
      return Math.pow(x, 0.72) * 100;
    case 'sociedad':
      // Curva logística sigmoide centrada en 50
      return (1 / (1 + Math.exp(-6.5 * (x - 0.5)))) * 100;
    case 'educacion':
      // Proceso acumulativo formativo de mediano plazo
      return Math.pow(x, 1.25) * 100;
    case 'empleo':
      // Escalones de reactivación comercial y productiva
      return (Math.floor(x * 5) / 5) * 30 + x * 70;
    case 'medioAmbiente':
      // Punto crítico ecológico sensible a escombros y polución
      return x < 0.3 ? x * 25 : 8 + ((x - 0.3) / 0.7) * 92;
    case 'turismo':
      // Dependiente de seguridad, patrimonio y temporadas de vuelo
      return Math.pow(x, 1.2) * 100;
    case 'movilidad':
      // Muy sensible a escombros en calzada y atascos viales
      return x < 0.3 ? x * 20 : 6 + ((x - 0.3) / 0.7) * 94;
    default:
      return x * 100;
  }
}

/**
 * Calcula la Credibilidad e Influencia de Luci (0..100%).
 * Incorpora penalizaciones por desequilibrio entre sectores y cuellos de botella.
 */
export function computeCredibility(kpis) {
  const vals = KPI_KEYS.map((k) => kpis[k] ?? 50);
  const effective = KPI_KEYS.map((k) => nonLinearKpiScore(k, kpis[k] ?? 50));
  const avgEffective = effective.reduce((a, b) => a + b, 0) / KPI_KEYS.length;

  const maxVal = Math.max(...vals);
  const minVal = Math.min(...vals);
  const spread = maxVal - minVal;

  // Penalización por desequilibrio intersectorial
  const imbalancePenalty = spread > 40 ? (spread - 40) * 0.35 : 0;

  // Penalización crítica si Movilidad, Resiliencia o Medio Ambiente colapsan
  const bottleneckPenalty =
    ((kpis.resiliencia ?? 50) < 30 ? (30 - kpis.resiliencia) * 0.45 : 0) +
    ((kpis.medioAmbiente ?? 50) < 30 ? (30 - kpis.medioAmbiente) * 0.35 : 0) +
    ((kpis.movilidad ?? 50) < 30 ? (30 - kpis.movilidad) * 0.5 : 0);

  return clampKpi(avgEffective - imbalancePenalty - bottleneckPenalty);
}

export function totalKpiPoints(kpis) {
  return KPI_KEYS.reduce((sum, k) => sum + (kpis[k] ?? 0), 0);
}

/**
 * Aplica variaciones a los KPIs balanceadas y con multiplicadores estacionales.
 */
export function applyKpiDelta(kpis, delta, season = 'calm') {
  const next = { ...kpis };
  for (const [k, v] of Object.entries(delta)) {
    if (!KPI_KEYS.includes(k)) continue;
    let mult = 1.0;
    if (season === 'paragliding' && (k === 'turismo' || k === 'economia')) mult = 1.25;
    if (season === 'school' && (k === 'educacion' || k === 'sociedad')) mult = 1.2;
    if (season === 'december' && (k === 'turismo' || k === 'sociedad' || k === 'economia')) mult = 1.2;
    if (season === 'august' && (k === 'turismo' || k === 'movilidad')) mult = 1.15;

    const currentVal = next[k] ?? 50;
    if (v > 0) {
      // Dificultad exigente: requiere más acciones, minijuegos y limpieza para subir hacia el 100%
      const gainScale = 0.52;
      const diminishingFactor = Math.max(0.38, (105 - currentVal) / 90);
      const effectiveGain = v * mult * gainScale * diminishingFactor;
      next[k] = clampKpi(currentVal + effectiveGain);
    } else {
      next[k] = clampKpi(currentVal + v * mult);
    }
  }

  // Interdependencias:
  // Si la Movilidad es pésima (< 25), drena Economía y Salud
  if ((next.movilidad ?? 50) < 25) {
    next.economia = clampKpi((next.economia ?? 50) - 1.5);
  }
  // Si Medio Ambiente es bajo (< 25), drena Resiliencia y Turismo
  if ((next.medioAmbiente ?? 50) < 25) {
    next.resiliencia = clampKpi((next.resiliencia ?? 50) - 1.5);
    next.turismo = clampKpi((next.turismo ?? 50) - 1.5);
  }

  return next;
}

export const MILESTONES = [
  {
    id: 'crisis_inicial',
    name: '1. Superar la Emergencia Inmediata',
    desc: 'Despeja escombros críticos, normaliza el Hospital San Antonio y la Parroquia Sanchebas (Resiliencia ≥ 45, Movilidad ≥ 40).',
    requiredBuildings: ['hospital', 'iglesia_central'],
    minLevel: 'normalizado',
    minKpis: { resiliencia: 45, movilidad: 40 }
  },
  {
    id: 'reconstruccion_admin',
    name: '2. Reconstrucción Cívica y Mando',
    desc: 'Normaliza la Alcaldía Municipal, el Parque Central del Samán y Supermercados.',
    requiredBuildings: ['alcaldia', 'parque_central', 'super_1'],
    minLevel: 'normalizado',
    minKpis: { resiliencia: 55, sociedad: 50, movilidad: 50 }
  },
  {
    id: 'ciudad_educadora',
    name: '3. Rolda Educadora, Cultural y Deportiva',
    desc: 'Restaura el Museo Rayo, Universidad del Valle, Casa de la Cultura y Canchas de Tejo.',
    requiredBuildings: ['museo_rayo', 'universidad_valle', 'casa_cultura', 'cancha_tejo'],
    minLevel: 'normalizado',
    minKpis: { educacion: 65, sociedad: 60 }
  },
  {
    id: 'patrimonio_vientos',
    name: '4. Capital Mundial de Vientos y Tradición',
    desc: 'Normaliza Iglesia La Ermita, Los Dos Pinos, Parque de los Poetas y Granja Agroecológica.',
    requiredBuildings: ['ermita', 'iglesia_dos_pinos', 'parque_poetas', 'granja_campesina'],
    minLevel: 'normalizado',
    minKpis: { turismo: 70, medioAmbiente: 65, movilidad: 65 }
  },
  {
    id: 'maestria_95',
    name: '5. Municipio Modelo Resiliente (>90% Integral)',
    desc: 'Alcanza más del 90% de promedio en los 8 KPIs y todos los edificios reparados.',
    requiredBuildings: ['alcaldia', 'ermita', 'museo_rayo', 'hospital'],
    minLevel: 'normalizado',
    minAverage: 90
  }
];

export function evaluateMilestones(buildings, kpis) {
  const byId = Object.fromEntries(buildings.map((b) => [b.id, b]));
  const avg = totalKpiPoints(kpis) / KPI_KEYS.length;

  return MILESTONES.map((m) => {
    const minLv = BUILDING_LEVELS[m.minLevel] ?? 2;
    const buildingsOk = m.requiredBuildings.every((id) => {
      const b = byId[id];
      if (!b) return false;
      const statusKey = b.damageStatus || b.status;
      return (BUILDING_LEVELS[statusKey] ?? 0) >= minLv;
    });
    const kpisOk = m.minKpis
      ? Object.entries(m.minKpis).every(([k, v]) => (kpis[k] ?? 0) >= v)
      : true;
    const avgOk = m.minAverage ? avg >= m.minAverage : true;

    return {
      ...m,
      unlocked: buildingsOk && kpisOk && avgOk,
      buildingsOk,
      kpisOk: kpisOk && avgOk
    };
  });
}

/**
 * Genera el Informe de Gestión integral de Luci para el Celular.
 */
export function generateManagementReport(kpis, buildings, milestones, debrisList, totalSimulatedSeconds = 0) {
  const totalBuildings = buildings.length || 1;
  let normalizados = 0;
  let averiados = 0;
  let destruidos = 0;
  let repairHits = 0;

  for (const b of buildings) {
    const status = b.damageStatus || b.status;
    if (status === 'normalizado' || status === 'intacto') normalizados++;
    else if (status === 'averiado') averiados++;
    else destruidos++;

    repairHits += (b.repairHits ?? (status === 'normalizado' ? 3 : status === 'averiado' ? 1 : 0));
  }

  const restorationPct = Math.round((repairHits / (totalBuildings * 3)) * 100);

  const activeMilestones = milestones.filter((m) => m.unlocked).length;
  const milestonesPct = Math.round((activeMilestones / milestones.length) * 100);

  const activeDebris = debrisList ? debrisList.filter((d) => !d.cleared).length : 0;

  const avgKpi = Math.round(totalKpiPoints(kpis) / KPI_KEYS.length);
  const credibility = computeCredibility(kpis);

  // Calificación de Gobernanza
  let grade = 'D';
  let gradeColor = '#e63946';
  if (avgKpi >= 90 && activeDebris === 0) {
    grade = 'A+';
    gradeColor = '#2a9d8f';
  } else if (avgKpi >= 80) {
    grade = 'A';
    gradeColor = '#52b788';
  } else if (avgKpi >= 68) {
    grade = 'B';
    gradeColor = '#e9c46a';
  } else if (avgKpi >= 50) {
    grade = 'C';
    gradeColor = '#f4a261';
  }

  // Pros y Contras dinámicos
  const pros = [];
  const cons = [];

  if (activeDebris === 0) pros.push('Vías libres de escombros: óptima respuesta para ambulancias y camiones.');
  else cons.push(`Hay ${activeDebris} acumulaciones de escombros que frenan la movilidad y el turismo.`);

  if (kpis.movilidad >= 70) pros.push('Excelente fluidez vehicular y peatonal en los 4 cuadrantes.');
  else if (kpis.movilidad < 40) cons.push('Congestión y vías bloqueadas: urge despejar calzadas con la cuadrilla.');

  if (kpis.resiliencia >= 65) pros.push('Alta capacidad comunitaria ante réplicas y desastres.');
  else cons.push('Estructuras frágiles: se requiere apuntalar templos y universidades.');

  if (kpis.turismo >= 65) pros.push('Parapentismo y turismo patrimonial activos generando ingresos.');
  if (kpis.medioAmbiente < 40) cons.push('Contaminación visual y polvo por escombros sin recoger.');

  // Formateo de tiempo simulado
  const days = Math.floor(totalSimulatedSeconds / 86400) + 1;
  const hours = Math.floor((totalSimulatedSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSimulatedSeconds % 3600) / 60);
  const timeFormatted = `Día ${days}, ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

  return {
    timeFormatted,
    grade,
    gradeColor,
    avgKpi,
    credibility,
    restorationPct,
    milestonesPct,
    activeMilestones,
    totalMilestones: milestones.length,
    activeDebris,
    buildingCounts: {
      total: totalBuildings,
      normalizados,
      averiados,
      destruidos
    },
    pros,
    cons
  };
}
