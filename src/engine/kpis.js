export const KPI_KEYS = [
  'resiliencia',
  'economia',
  'sociedad',
  'educacion',
  'empleo',
  'medioAmbiente',
  'turismo'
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
 */
export function nonLinearKpiScore(key, raw) {
  const x = Math.max(0, Math.min(100, raw)) / 100;
  switch (key) {
    case 'resiliencia':
      // Cuello de botella: muy castigado por debajo de 25
      return x < 0.25 ? x * 40 : 10 + (x - 0.25) * 120 * 0.9;
    case 'economia':
      // Rendimientos decrecientes (raiz cuadrada)
      return Math.sqrt(x) * 100;
    case 'sociedad':
      // Curva sigmoide suave
      return (1 / (1 + Math.exp(-7 * (x - 0.5)))) * 100;
    case 'educacion':
      // Efecto acumulativo lento al inicio, fuerte sobre 50
      return Math.pow(x, 1.35) * 100;
    case 'empleo':
      // Escalones productivos
      return (Math.floor(x * 5) / 5) * 35 + x * 65;
    case 'medioAmbiente':
      // Punto de quiebre bajo 30
      return x < 0.3 ? x * 30 : 9 + ((x - 0.3) / 0.7) * 91;
    case 'turismo':
      // Sensible a infraestructura y reputacion
      return Math.pow(x, 1.15) * 100;
    default:
      return x * 100;
  }
}

/**
 * Calcula la Credibilidad / Influencia de Luci (0..100%) con penalización por desequilibrio.
 */
export function computeCredibility(kpis) {
  const vals = KPI_KEYS.map((k) => kpis[k]);
  const effective = KPI_KEYS.map((k) => nonLinearKpiScore(k, kpis[k]));
  const avgEffective = effective.reduce((a, b) => a + b, 0) / KPI_KEYS.length;

  const maxVal = Math.max(...vals);
  const minVal = Math.min(...vals);
  const spread = maxVal - minVal;

  // Penalización si hay gran desequilibrio entre sectores
  const imbalancePenalty = spread > 45 ? (spread - 45) * 0.32 : 0;
  // Penalización crítica si Resiliencia o Medio Ambiente están en colapso
  const bottleneckPenalty =
    (kpis.resiliencia < 25 ? (25 - kpis.resiliencia) * 0.5 : 0) +
    (kpis.medioAmbiente < 25 ? (25 - kpis.medioAmbiente) * 0.4 : 0);

  return clampKpi(avgEffective - imbalancePenalty - bottleneckPenalty);
}

export function totalKpiPoints(kpis) {
  return KPI_KEYS.reduce((sum, k) => sum + kpis[k], 0);
}

export function applyKpiDelta(kpis, delta, season = 'calm') {
  const next = { ...kpis };
  for (const [k, v] of Object.entries(delta)) {
    if (!(k in next)) continue;
    let mult = 1;
    if (season === 'paragliding' && (k === 'turismo' || k === 'economia')) mult = 1.25;
    if (season === 'school' && (k === 'educacion' || k === 'sociedad')) mult = 1.2;
    if (season === 'december' && (k === 'economia' || k === 'sociedad')) mult = 1.15;
    next[k] = clampKpi(next[k] + v * mult);
  }

  // Interdependencia no lineal: si Medio Ambiente < 25, drena Resiliencia y Turismo
  if (next.medioAmbiente < 25) {
    next.resiliencia = clampKpi(next.resiliencia - 2);
    next.turismo = clampKpi(next.turismo - 2);
  }
  return next;
}

export const MILESTONES = [
  {
    id: 'crisis_inicial',
    name: '1. Superar Crisis Inicial',
    desc: 'Normaliza Clínica Valle Vivo y Mercado del Valle, y alcanza Resiliencia ≥ 40.',
    requiredBuildings: ['hospital', 'mercado'],
    minLevel: 'normalizado',
    minKpis: { resiliencia: 40 }
  },
  {
    id: 'reconstruccion_admin',
    name: '2. Reconstrucción Administrativa',
    desc: 'Normaliza Palacio Cívico (Alcaldía), Clínica Valle Vivo y Plaza Central.',
    requiredBuildings: ['alcaldia', 'hospital', 'plaza'],
    minLevel: 'normalizado',
    minKpis: { resiliencia: 55, sociedad: 50 }
  },
  {
    id: 'ciudad_educadora',
    name: '3. Rolda Educadora y Deportiva',
    desc: 'Normaliza Universidad y Colegios, Centros Deportivos y Estadio Municipal.',
    requiredBuildings: ['universidad', 'deportivo', 'estadio'],
    minLevel: 'normalizado',
    minKpis: { educacion: 65, sociedad: 60 }
  },
  {
    id: 'capital_vientos',
    name: '4. Capital del Parapentismo y Cultura',
    desc: 'Normaliza Alto de los Vientos, Museo del Trazo, Parque de los Poetas e Iglesia La Trinidad.',
    requiredBuildings: ['voladero', 'museo', 'poetas', 'trinidad'],
    minLevel: 'normalizado',
    minKpis: { turismo: 70, medioAmbiente: 60 }
  },
  {
    id: 'maestria_95',
    name: '5. Rolda Futuro (>95% Maestría)',
    desc: 'Supera el 95% de promedio en KPIs para desbloquear niveles especiales y secretos.',
    requiredBuildings: ['alcaldia', 'hospital', 'voladero'],
    minLevel: 'mejorado',
    minAverage: 95
  }
];

export function evaluateMilestones(buildings, kpis) {
  const byId = Object.fromEntries(buildings.map((b) => [b.id, b]));
  const avg = totalKpiPoints(kpis) / KPI_KEYS.length;

  return MILESTONES.map((m) => {
    const minLv = BUILDING_LEVELS[m.minLevel] ?? 2;
    const buildingsOk = m.requiredBuildings.every((id) => {
      const b = byId[id];
      return b && (BUILDING_LEVELS[b.status] ?? 0) >= minLv;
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
