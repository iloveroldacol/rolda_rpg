/**
 * ROLDA RPG2D — Fichas y Hojas de Datos de Edificios y Estructuras
 * Cada edificio cuenta con su estado de afectación (3 niveles),
 * progreso de reparación fraccionado en tercios (1/3 por acierto de minijuego),
 * sector asignado, coordenadas y configuración de fachada superior.
 */

export const DAMAGE_LEVELS = {
  DESTRUIDO: 3,  // Graves grietas estructurales, colapso parcial de techos o muros
  AVERIADO: 2,   // Grietas diagonales visibles, tejas desprendidas, ventanas rotas
  NORMALIZADO: 1 // Estructura reparada o intacta, fachada limpia y funcional
};

export function createInitialBuildings() {
  return [
    // ========================================================
    // SECTOR B1: LA ERMITA Y NORTE
    // ========================================================
    {
      id: 'ermita',
      name: 'Iglesia La Ermita',
      shortName: 'La Ermita',
      category: 'religioso_historico',
      worldId: 'rolda_centro',
      sectorId: 'B1',
      x: 1360,
      y: 440,
      w: 220,
      h: 150,
      color: '#c85a32', // Ladrillo terracota artesanal
      roof: '#8c3b2b',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1, // 1/3
      maxRepairHits: 3,
      minigame: 'arcade',
      minigameRules: '3 aciertos de apuntalamiento patrimonial (1/3 por acierto)',
      upperFacade: {
        title: 'IGLESIA LA ERMITA',
        subtitle: 'Patrimonio Siglo XVII',
        textColor: '#ffffff',
        bgColor: 'rgba(92, 28, 14, 0.88)'
      },
      crackSeed: 101,
      kpiReward: { resiliencia: 8, sociedad: 6, turismo: 8 },
      desc: 'Templo colonial de ladrillo artesanal a la vista, arco ojival de madera y espadaña con dos campanas.'
    },
    {
      id: 'casa_cn_1',
      name: 'Casa La Ermita Oeste',
      shortName: 'Casa Oeste Ermita',
      category: 'residencial',
      worldId: 'rolda_centro',
      sectorId: 'B1',
      x: 865,
      y: 585,
      w: 140,
      h: 90,
      color: '#f8f9fa',
      roof: '#8c3b2b',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      upperFacade: {
        title: 'CASA COLONIAL NORTE',
        textColor: '#ffffff',
        bgColor: 'rgba(40, 40, 40, 0.8)'
      },
      kpiReward: { sociedad: 4, resiliencia: 3 },
      desc: 'Vivienda tradicional de bahareque y teja de barro con alero frontal.'
    },

    // ========================================================
    // SECTOR A2: SUPERMERCADOS Y COMERCIO OESTE
    // ========================================================
    {
      id: 'super_1',
      name: 'Supermercado Central Roldanillo',
      shortName: 'Supermercado Central',
      category: 'comercio_abastecimiento',
      worldId: 'rolda_centro',
      sectorId: 'A2',
      x: 870,
      y: 1000,
      w: 160,
      h: 120,
      color: '#2b9348',
      roof: '#007f5f',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'crops',
      minigameRules: 'Abastece 3 cargas de alimentos campesinos con N-P-K equilibrado',
      upperFacade: {
        title: 'SUPERMERCADO CENTRAL',
        subtitle: 'Abastecimiento y Víveres',
        textColor: '#ffffff',
        bgColor: 'rgba(20, 90, 45, 0.9)'
      },
      crackSeed: 201,
      kpiReward: { economia: 8, salud: 6, resiliencia: 5 },
      desc: 'Centro de acopio y provisión de víveres para las familias de Roldanillo.'
    },
    {
      id: 'hospedaje_norte',
      name: 'Hospedaje El Mirador Norte',
      shortName: 'Hospedaje Mirador',
      category: 'turismo',
      worldId: 'rolda_centro',
      sectorId: 'A2',
      x: 870,
      y: 1140,
      w: 160,
      h: 95,
      color: '#0077b6',
      roof: '#023e8a',
      damageLevel: DAMAGE_LEVELS.NORMALIZADO,
      damageStatus: 'normalizado',
      repairHits: 3,
      maxRepairHits: 3,
      minigame: null,
      upperFacade: {
        title: 'HOSPEDAJE EL MIRADOR',
        textColor: '#ffffff',
        bgColor: 'rgba(10, 60, 110, 0.9)'
      },
      kpiReward: { turismo: 5, economia: 4 },
      desc: 'Alojamiento para turistas y deportistas de parapente.'
    },

    // ========================================================
    // SECTOR B2: PLAZA CENTRAL, SANCHEBAS Y CENTRO HISTÓRICO
    // ========================================================
    {
      id: 'iglesia_central',
      name: 'Parroquia San Sebastián ("Sanchebas")',
      shortName: 'Iglesia Sanchebas',
      category: 'religioso_historico',
      worldId: 'rolda_centro',
      sectorId: 'B2',
      x: 1350,
      y: 990,
      w: 240,
      h: 155,
      color: '#e76f51',
      roof: '#b7094c',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      minigameRules: '3 aciertos de consolidación de cúpula y atrio (1/3 por acierto)',
      upperFacade: {
        title: 'PARROQUIA SAN SEBASTIÁN',
        subtitle: 'Templo Mayor de Roldanillo',
        textColor: '#ffffff',
        bgColor: 'rgba(120, 25, 45, 0.92)'
      },
      crackSeed: 301,
      kpiReward: { sociedad: 9, resiliencia: 8, turismo: 7 },
      desc: 'El templo más icónico de la plaza central con su majestuosa cúpula y campanas históricas.'
    },
    {
      id: 'parque_central',
      name: 'Parque Central y Samán Histórico',
      shortName: 'Parque Central',
      category: 'espacio_publico',
      worldId: 'rolda_centro',
      sectorId: 'B2',
      x: 1330,
      y: 1190,
      w: 280,
      h: 210,
      color: '#40916c',
      roof: '#1b4332',
      damageLevel: DAMAGE_LEVELS.NORMALIZADO,
      damageStatus: 'normalizado',
      repairHits: 3,
      maxRepairHits: 3,
      minigame: null,
      upperFacade: {
        title: 'PARQUE CENTRAL DEL SAMÁN',
        textColor: '#ffffff',
        bgColor: 'rgba(27, 67, 50, 0.9)'
      },
      kpiReward: { medioAmbiente: 10, sociedad: 7 },
      desc: 'Corazón social de Roldanillo sombreado por el centenario árbol del Samán.'
    },

    // ========================================================
    // SECTOR C2: ALCALDÍA, SALUD Y COMERCIO
    // ========================================================
    {
      id: 'alcaldia',
      name: 'Alcaldía Municipal y Centro de Mando',
      shortName: 'Alcaldía Municipal',
      category: 'institucional',
      worldId: 'rolda_centro',
      sectorId: 'C2',
      x: 1860,
      y: 990,
      w: 220,
      h: 130,
      color: '#1d3557',
      roof: '#457b9d',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      minigameRules: '3 decisiones de gestión y COE municipal (1/3 por acierto)',
      upperFacade: {
        title: 'ALCALDÍA MUNICIPAL',
        subtitle: 'Puesto de Mando Unificado',
        textColor: '#ffffff',
        bgColor: 'rgba(29, 53, 87, 0.92)'
      },
      crackSeed: 401,
      kpiReward: { resiliencia: 10, gobernanza: 9, sociedad: 7 },
      desc: 'Sede del gobierno municipal y coordinación de emergencias y reactivación.'
    },
    {
      id: 'hospital',
      name: 'Hospital San Antonio',
      shortName: 'Hospital San Antonio',
      category: 'salud',
      worldId: 'rolda_centro',
      sectorId: 'C2',
      x: 1860,
      y: 1140,
      w: 220,
      h: 125,
      color: '#e63946',
      roof: '#d62828',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      minigameRules: '3 etapas de triaje y abastecimiento médico (1/3 por acierto)',
      upperFacade: {
        title: 'HOSPITAL SAN ANTONIO',
        subtitle: 'Urgencias y Salud Pública',
        textColor: '#ffffff',
        bgColor: 'rgba(180, 20, 30, 0.92)'
      },
      crackSeed: 402,
      kpiReward: { salud: 12, resiliencia: 8, sociedad: 6 },
      desc: 'Centro asistencial principal de salud del municipio.'
    },
    {
      id: 'bomberos',
      name: 'Estación de Bomberos Voluntarios',
      shortName: 'Bomberos Voluntarios',
      category: 'emergencia',
      worldId: 'rolda_centro',
      sectorId: 'C2',
      x: 1860,
      y: 1285,
      w: 220,
      h: 110,
      color: '#d00000',
      roof: '#9d0208',
      damageLevel: DAMAGE_LEVELS.NORMALIZADO,
      damageStatus: 'normalizado',
      repairHits: 3,
      maxRepairHits: 3,
      minigame: null,
      upperFacade: {
        title: 'BOMBEROS VOLUNTARIOS',
        textColor: '#ffffff',
        bgColor: 'rgba(157, 2, 8, 0.9)'
      },
      kpiReward: { resiliencia: 7, movilidad: 6 },
      desc: 'Base de rescate, extinción de incendios y apoyo en desastres.'
    },

    // ========================================================
    // SECTOR A3: MUSEO RAYO Y UNIVERSIDADES
    // ========================================================
    {
      id: 'museo_rayo',
      name: 'Museo Rayo — Grabado y Dibujo',
      shortName: 'Museo Rayo',
      category: 'cultural_artistico',
      worldId: 'rolda_centro',
      sectorId: 'A3',
      x: 870,
      y: 1420,
      w: 190,
      h: 135,
      color: '#f8f9fa',
      roof: '#212529',
      damageLevel: DAMAGE_LEVELS.DESTRUIDO, // Muy afectado por el sismo
      damageStatus: 'destruido',
      repairHits: 0,
      maxRepairHits: 3,
      minigame: 'arcade',
      minigameRules: '3 aciertos de rescate de obras maestras geométricas (1/3 por acierto)',
      upperFacade: {
        title: 'MUSEO RAYO',
        subtitle: 'Templo del Arte Geométrico',
        textColor: '#ffffff',
        bgColor: 'rgba(20, 20, 20, 0.95)'
      },
      crackSeed: 501,
      kpiReward: { educacion: 10, turismo: 12, resiliencia: 7 },
      desc: 'Cuna del arte moderno y legado del maestro Ómar Rayo con cúpulas modulares blancas y negras.'
    },
    {
      id: 'universidad_valle',
      name: 'Universidad del Valle — Sede Roldanillo',
      shortName: 'Universidad del Valle',
      category: 'educacion_superior',
      worldId: 'rolda_centro',
      sectorId: 'A3',
      x: 870,
      y: 1580,
      w: 190,
      h: 125,
      color: '#d62828',
      roof: '#780000',
      damageLevel: DAMAGE_LEVELS.DESTRUIDO, // Universidad gravemente averiada según el usuario
      damageStatus: 'destruido',
      repairHits: 0,
      maxRepairHits: 3,
      minigame: 'arcade',
      minigameRules: '3 aciertos de refuerzo estructural de aulas (1/3 por acierto)',
      upperFacade: {
        title: 'UNIVERSIDAD DEL VALLE',
        subtitle: 'Sede Regional Roldanillo',
        textColor: '#ffffff',
        bgColor: 'rgba(120, 0, 0, 0.92)'
      },
      crackSeed: 502,
      kpiReward: { educacion: 12, sociedad: 8, resiliencia: 6 },
      desc: 'Edificio universitario con severas grietas de cortante que requieren apuntalamiento técnico.'
    },
    {
      id: 'colegio_gn',
      name: 'Colegio GN (Gimnasio del Norte)',
      shortName: 'Colegio GN',
      category: 'educacion_secundaria',
      worldId: 'rolda_centro',
      sectorId: 'A3',
      x: 870,
      y: 1730,
      w: 190,
      h: 110,
      color: '#ffb703',
      roof: '#fb8500',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      upperFacade: {
        title: 'COLEGIO GN',
        subtitle: 'Educación Secundaria y Media',
        textColor: '#1a1a1a',
        bgColor: 'rgba(255, 183, 3, 0.95)'
      },
      crackSeed: 503,
      kpiReward: { educacion: 8, sociedad: 5 },
      desc: 'Institución educativa municipal de tradición.'
    },

    // ========================================================
    // SECTOR B3: CASA DE LA CULTURA, JARDÍN INFANTIL Y ANCIANATO
    // ========================================================
    {
      id: 'casa_cultura',
      name: 'Casa de la Cultura Municipal',
      shortName: 'Casa de la Cultura',
      category: 'cultural_musical',
      worldId: 'rolda_centro',
      sectorId: 'B3',
      x: 1350,
      y: 1420,
      w: 240,
      h: 135,
      color: '#e9c46a',
      roof: '#f4a261',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'clarinet',
      minigameRules: '3 melodías sinfónicas interpretadas con Luci y la Banda Municipal (1/3 por melodía)',
      upperFacade: {
        title: 'CASA DE LA CULTURA',
        subtitle: 'Banda Sinfónica de Roldanillo',
        textColor: '#ffffff',
        bgColor: 'rgba(160, 90, 30, 0.92)'
      },
      crackSeed: 601,
      kpiReward: { educacion: 9, sociedad: 9, resiliencia: 6 },
      desc: 'Casona colonial averiada por el sismo donde ensaya la Banda Sinfónica Municipal.'
    },
    {
      id: 'jardin_infantil',
      name: 'Jardín Infantil "Gotitas de Alegría"',
      shortName: 'Jardín Infantil',
      category: 'educacion_inicial',
      worldId: 'rolda_centro',
      sectorId: 'B3',
      x: 1350,
      y: 1575,
      w: 130,
      h: 110,
      color: '#90e0ef',
      roof: '#0077b6',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      upperFacade: {
        title: 'JARDÍN INFANTIL',
        subtitle: 'Gotitas de Alegría',
        textColor: '#ffffff',
        bgColor: 'rgba(0, 119, 182, 0.9)'
      },
      kpiReward: { educacion: 6, sociedad: 7 },
      desc: 'Centro de atención para la primera infancia.'
    },
    {
      id: 'ancianato',
      name: 'Centro de Bienestar del Anciano "San José"',
      shortName: 'Ancianato San José',
      category: 'atencion_social',
      worldId: 'rolda_centro',
      sectorId: 'B3',
      x: 1495,
      y: 1575,
      w: 135,
      h: 110,
      color: '#e2ece9',
      roof: '#606c38',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      upperFacade: {
        title: 'ANCIANATO SAN JOSÉ',
        subtitle: 'Bienestar del Adulto Mayor',
        textColor: '#ffffff',
        bgColor: 'rgba(96, 108, 56, 0.9)'
      },
      kpiReward: { salud: 7, sociedad: 8 },
      desc: 'Hogar de los abuelos y guardianes de las historias y leyendas de Roldanillo.'
    },

    // ========================================================
    // SECTOR D3: CEMENTERIO MUNICIPAL Y MISTERIOS
    // ========================================================
    {
      id: 'cementerio',
      name: 'Cementerio Municipal San Sebastián',
      shortName: 'Cementerio Municipal',
      category: 'historico_funerario',
      worldId: 'rolda_centro',
      sectorId: 'D3',
      x: 2480,
      y: 1880,
      w: 220,
      h: 160,
      color: '#e5e5e5',
      roof: '#343a40',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'arcade',
      upperFacade: {
        title: 'CEMENTERIO SAN SEBASTIÁN',
        subtitle: 'Panteón de los Poetas',
        textColor: '#ffffff',
        bgColor: 'rgba(52, 58, 64, 0.95)'
      },
      crackSeed: 701,
      kpiReward: { sociedad: 6, educacion: 5 },
      desc: 'Camposanto histórico con mausoleos y la cripta poética secreta.'
    },

    // ========================================================
    // SECTOR B4: PARQUE DE LOS POETAS, DOS PINOS Y HOSTAL BLANCO
    // ========================================================
    {
      id: 'iglesia_dos_pinos',
      name: 'Iglesia "Los Dos Pinos"',
      shortName: 'Los Dos Pinos',
      category: 'religioso_historico',
      worldId: 'rolda_centro',
      sectorId: 'B4',
      x: 1350,
      y: 2280,
      w: 210,
      h: 150,
      color: '#d4a373',
      roof: '#6f1d1b',
      damageLevel: DAMAGE_LEVELS.DESTRUIDO, // Campanario gravemente averiado según usuario
      damageStatus: 'destruido',
      repairHits: 0,
      maxRepairHits: 3,
      minigame: 'arcade',
      minigameRules: '3 fases de apuntalamiento del campanario histórico (1/3 por acierto)',
      upperFacade: {
        title: 'IGLESIA LOS DOS PINOS',
        subtitle: 'Campanario Histórico en Alerta',
        textColor: '#ffffff',
        bgColor: 'rgba(111, 29, 27, 0.95)'
      },
      crackSeed: 801,
      kpiReward: { resiliencia: 9, sociedad: 8, turismo: 7 },
      desc: 'Templo entrañable cuyo campanario sufrió fracturas críticas tras el sismo.'
    },
    {
      id: 'parque_poetas',
      name: 'Parque de los Poetas y Obelisco',
      shortName: 'Parque de los Poetas',
      category: 'espacio_publico_monumento',
      worldId: 'rolda_centro',
      sectorId: 'B4',
      x: 1330,
      y: 2470,
      w: 270,
      h: 210,
      color: '#52b788',
      roof: '#1b4332',
      damageLevel: DAMAGE_LEVELS.NORMALIZADO,
      damageStatus: 'normalizado',
      repairHits: 3,
      maxRepairHits: 3,
      minigame: null,
      upperFacade: {
        title: 'PARQUE DE LOS POETAS',
        subtitle: 'Monumento del Obelisco',
        textColor: '#ffffff',
        bgColor: 'rgba(27, 67, 50, 0.9)'
      },
      kpiReward: { turismo: 8, educacion: 6 },
      desc: 'Plaza lírica con el obelisco de granito blanco y punto de encuentro de Don Álvaro.'
    },
    {
      id: 'hostal_blanco',
      name: 'Hostal Colonial Blanco del Parque',
      shortName: 'Hostal Blanco',
      category: 'turismo_hospedaje',
      worldId: 'rolda_centro',
      sectorId: 'B4',
      x: 1130,
      y: 2470,
      w: 160,
      h: 125,
      color: '#ffffff', // Hermoso hostal blanco frente al obelisco solicitado por el usuario
      roof: '#9d0208',
      damageLevel: DAMAGE_LEVELS.NORMALIZADO,
      damageStatus: 'normalizado',
      repairHits: 3,
      maxRepairHits: 3,
      minigame: null,
      upperFacade: {
        title: 'HOSTAL COLONIAL BLANCO',
        subtitle: 'Frente al Obelisco',
        textColor: '#ffffff',
        bgColor: 'rgba(157, 2, 8, 0.9)'
      },
      kpiReward: { turismo: 7, economia: 5 },
      desc: 'Hermoso hostal blanco colonial de balcones de madera frente al Obelisco.'
    },

    // ========================================================
    // SECTOR C4: DEPORTES Y TEJO
    // ========================================================
    {
      id: 'cancha_tejo',
      name: 'Canchas Tradicionales de Tejo "El Mechazo"',
      shortName: 'Cancha de Tejo',
      category: 'deporte_tradicion',
      worldId: 'rolda_centro',
      sectorId: 'C4',
      x: 1860,
      y: 2470,
      w: 220,
      h: 140,
      color: '#bc6c25',
      roof: '#606c38',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'tejo',
      minigameRules: '3 mechas o embocinadas logradas (1/3 por cada jugada maestra)',
      upperFacade: {
        title: 'CLUB DE TEJO "EL MECHAZO"',
        subtitle: 'Deporte Nacional Autóctono',
        textColor: '#ffffff',
        bgColor: 'rgba(96, 108, 56, 0.92)'
      },
      crackSeed: 901,
      kpiReward: { sociedad: 8, economia: 5, resiliencia: 6 },
      desc: 'Sede deportiva de tejo colombiano para integración y ánimo comunitario.'
    },

    // ========================================================
    // SECTOR A4 / D4: CULTIVOS Y GRANJA CAMPESINA
    // ========================================================
    {
      id: 'granja_campesina',
      name: 'Granja Avícola y Agrícola La María',
      shortName: 'Granja La María',
      category: 'agropecuario',
      worldId: 'rolda_centro',
      sectorId: 'D4',
      x: 2480,
      y: 2750,
      w: 230,
      h: 160,
      color: '#dda15e',
      roof: '#7f4f24',
      damageLevel: DAMAGE_LEVELS.AVERIADO,
      damageStatus: 'averiado',
      repairHits: 1,
      maxRepairHits: 3,
      minigame: 'crops',
      minigameRules: '3 fases nutricionales de cultivo N-P-K (Crecimiento N, Floración P, Llenado K)',
      upperFacade: {
        title: 'GRANJA AGROECOLÓGICA',
        subtitle: 'Cultivos y Avicultura Sostenible',
        textColor: '#ffffff',
        bgColor: 'rgba(127, 79, 36, 0.92)'
      },
      crackSeed: 951,
      kpiReward: { economia: 10, medioAmbiente: 9, resiliencia: 8 },
      desc: 'Finca productiva agropecuaria de doña María y campesinos de la cuenca.'
    }
  ];
}

/**
 * Aplica un acierto de minijuego a un edificio específico.
 * Cada acierto repara 1/3 (33.33%). Al llegar a 3/3, queda 'normalizado'.
 */
export function recordBuildingRepairHit(buildings, buildingId) {
  const b = buildings.find((item) => item.id === buildingId);
  if (!b) return null;

  const maxHits = b.maxRepairHits || 3;
  b.maxRepairHits = maxHits;
  b.repairHits = Math.min(maxHits, (b.repairHits || 0) + 1);

  if (b.repairHits >= maxHits) {
    b.damageLevel = DAMAGE_LEVELS.NORMALIZADO;
    b.damageStatus = 'normalizado';
    b.status = 'normalizado';
  } else if (b.repairHits >= 1) {
    b.damageLevel = DAMAGE_LEVELS.AVERIADO;
    b.damageStatus = 'averiado';
    b.status = 'averiado';
  } else {
    b.damageLevel = DAMAGE_LEVELS.DESTRUIDO;
    b.damageStatus = 'destruido';
    b.status = 'destruido';
  }

  return {
    buildingId: b.id,
    name: b.name,
    hits: b.repairHits,
    maxHits,
    percent: Math.round((b.repairHits / maxHits) * 100),
    status: b.damageStatus,
    kpiReward: b.kpiReward
  };
}

/**
 * Calcula el resumen de estado de todos los edificios para el Informe de Gestión.
 */
export function computeBuildingsReport(buildings) {
  const total = buildings.length;
  let normalizados = 0;
  let averiados = 0;
  let destruidos = 0;
  let totalHits = 0;
  let maxPossibleHits = total * 3;

  for (const b of buildings) {
    if (b.damageLevel === DAMAGE_LEVELS.NORMALIZADO) normalizados++;
    else if (b.damageLevel === DAMAGE_LEVELS.AVERIADO) averiados++;
    else destruidos++;

    totalHits += (b.repairHits || 0);
  }

  const globalRestorationPct = Math.round((totalHits / maxPossibleHits) * 100);

  return {
    total,
    normalizados,
    averiados,
    destruidos,
    globalRestorationPct
  };
}
