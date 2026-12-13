export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 3600;

/**
 * Red vial ampliada de Rolda Centro (calles anchas de 92px y 78px con aceras de 8px).
 * Ningún edificio ni casa se superpone con estas franjas.
 *
 * Vías Horizontales (Y):
 * - H1 (Principal Norte): y = 840 .. 932 (centro 886)
 * - H2 (Principal Centro-Norte): y = 1260 .. 1352 (centro 1306)
 * - H3 (Principal Centro-Sur): y = 1680 .. 1772 (centro 1726)
 * - H4 (Secundaria Sur-Media): y = 2120 .. 2198 (centro 2159)
 * - H5 (Secundaria Poetas Norte): y = 2560 .. 2638 (centro 2599)
 * - H6 (Secundaria Poetas Sur / Campo): y = 2980 .. 3058 (centro 3019)
 *
 * Vías Verticales (X):
 * - V1 (Secundaria Occidente): x = 740 .. 818 (centro 779)
 * - V2 (Principal Central-Oeste / Ruta FJ40): x = 1220 .. 1312 (centro 1266)
 * - V3 (Principal Central-Este): x = 1820 .. 1912 (centro 1866)
 * - V4 (Secundaria Oriente): x = 2320 .. 2398 (centro 2359)
 */

export const EXTERIOR_WORLDS = {
  rolda_centro: {
    id: 'rolda_centro',
    name: 'Casco Urbano de Rolda',
    bgNormal: '#5e9456',
    bgQuake: '#556451'
  },
  mundo_voladero: {
    id: 'mundo_voladero',
    name: 'Mundo Exterior: Voladero Aguapanela y Cumbre',
    bgNormal: '#3b7a57',
    bgQuake: '#4a6151'
  },
  mundo_reserva: {
    id: 'mundo_reserva',
    name: 'Mundo Exterior: Reserva Natural y Montaña',
    bgNormal: '#2d6a4f',
    bgQuake: '#3d5a4b'
  },
  mundo_cultivos: {
    id: 'mundo_cultivos',
    name: 'Mundo Exterior: Cultivos Intensivos y Granja',
    bgNormal: '#6a994e',
    bgQuake: '#5c6f4d'
  },
  mundo_rios: {
    id: 'mundo_rios',
    name: 'Mundo Exterior: Ríos y Humedales del Valle',
    bgNormal: '#457b9d',
    bgQuake: '#415a77'
  }
};

export function createWorldPortals() {
  return [
    // Portales desde Rolda Centro hacia los 4 mundos exteriores
    {
      id: 'portal_to_voladero',
      fromWorld: 'rolda_centro',
      toWorld: 'mundo_voladero',
      name: 'Vía al Voladero Aguapanela (Paso a Otro Mundo)',
      subtitle: 'Subir a la cumbre de parapente',
      x: 1180,
      y: 70,
      w: 220,
      h: 95,
      spawnX: 1600,
      spawnY: 3150,
      color: '#ffbe0b'
    },
    {
      id: 'portal_to_reserva',
      fromWorld: 'rolda_centro',
      toWorld: 'mundo_reserva',
      name: 'Sendero Reserva Natural (Paso a Otro Mundo)',
      subtitle: 'Explorar bosque nativo y montaña campesina',
      x: 2540,
      y: 360,
      w: 240,
      h: 95,
      spawnX: 1600,
      spawnY: 3150,
      color: '#52b788'
    },
    {
      id: 'portal_to_cultivos',
      fromWorld: 'rolda_centro',
      toWorld: 'mundo_cultivos',
      name: 'Paso a Cultivos y Granja (Otro Mundo)',
      subtitle: 'Ir a las tierras agrícolas del Valle',
      x: 1180,
      y: 3420,
      w: 240,
      h: 95,
      spawnX: 1600,
      spawnY: 420,
      color: '#80b918'
    },
    {
      id: 'portal_to_rios',
      fromWorld: 'rolda_centro',
      toWorld: 'mundo_rios',
      name: 'Paso a los Ríos (Otro Mundo)',
      subtitle: 'Explorar riberas y puentes del río',
      x: 2840,
      y: 1660,
      w: 230,
      h: 95,
      spawnX: 420,
      spawnY: 1800,
      color: '#00b4d8'
    },

    // Portales de regreso a Rolda Centro
    {
      id: 'portal_back_from_voladero',
      fromWorld: 'mundo_voladero',
      toWorld: 'rolda_centro',
      name: 'Regresar a Rolda Centro',
      subtitle: 'Bajar por la vía de la montaña',
      x: 1480,
      y: 3320,
      w: 240,
      h: 95,
      spawnX: 1266,
      spawnY: 220,
      color: '#ffd166'
    },
    {
      id: 'portal_back_from_reserva',
      fromWorld: 'mundo_reserva',
      toWorld: 'rolda_centro',
      name: 'Regresar a Rolda Centro',
      subtitle: 'Volver al casco urbano',
      x: 1480,
      y: 3320,
      w: 240,
      h: 95,
      spawnX: 2450,
      spawnY: 500,
      color: '#ffd166'
    },
    {
      id: 'portal_back_from_cultivos',
      fromWorld: 'mundo_cultivos',
      toWorld: 'rolda_centro',
      name: 'Regresar a Rolda Centro',
      subtitle: 'Subir hacia el Parque de los Poetas',
      x: 1480,
      y: 160,
      w: 240,
      h: 95,
      spawnX: 1266,
      spawnY: 3320,
      color: '#ffd166'
    },
    {
      id: 'portal_back_from_rios',
      fromWorld: 'mundo_rios',
      toWorld: 'rolda_centro',
      name: 'Regresar a Rolda Centro',
      subtitle: 'Cruzar puente hacia el pueblo',
      x: 180,
      y: 1750,
      w: 230,
      h: 95,
      spawnX: 2740,
      spawnY: 1726,
      color: '#ffd166'
    }
  ];
}

function createNeighborhoodHouses() {
  // Llena las cuadras y bordes de calles con casas coloniales y urbanas bien separadas de la calzada
  const houses = [
    // Cuadra Noroccidental (x: 340..690, y: 970..1210)
    { id: 'casa_no_1', name: 'Casa Tradicional', x: 350, y: 975, w: 145, h: 95, color: '#f8edeb', roof: '#9e2a2b', style: 'colonial' },
    { id: 'casa_no_2', name: 'Vivienda Familiar', x: 525, y: 975, w: 145, h: 95, color: '#fefae0', roof: '#bc6c25', style: 'colonial' },
    { id: 'casa_no_3', name: 'Casa Esquinera', x: 350, y: 1100, w: 145, h: 95, color: '#e8e8e4', roof: '#8c3b2b', style: 'modern' },
    { id: 'casa_no_4', name: 'Residencia Norte', x: 525, y: 1100, w: 145, h: 95, color: '#ffd7ba', roof: '#9e2a2b', style: 'colonial' },

    // Cuadra Nororiental (x: 2440..2800, y: 970..1210)
    { id: 'casa_ne_1', name: 'Casa Balcón Verde', x: 2445, y: 975, w: 150, h: 95, color: '#d8f3dc', roof: '#2d6a4f', style: 'colonial' },
    { id: 'casa_ne_2', name: 'Casa Oriente', x: 2625, y: 975, w: 150, h: 95, color: '#f1faee', roof: '#8c3b2b', style: 'colonial' },
    { id: 'casa_ne_3', name: 'Edificio Residencial', x: 2445, y: 1100, w: 150, h: 95, color: '#dee2e6', roof: '#495057', style: 'modern' },
    { id: 'casa_ne_4', name: 'Vivienda del Sol', x: 2625, y: 1100, w: 150, h: 95, color: '#ffedd8', roof: '#b56576', style: 'colonial' },

    // Cuadra Occidental Media (x: 340..690, y: 1400..1630)
    { id: 'casa_om_1', name: 'Casa Las Palmas', x: 350, y: 1400, w: 145, h: 95, color: '#fff1e6', roof: '#9e2a2b', style: 'colonial' },
    { id: 'casa_om_2', name: 'Casa Artesanal', x: 525, y: 1400, w: 145, h: 95, color: '#f0efeb', roof: '#6c584c', style: 'colonial' },
    { id: 'casa_om_3', name: 'Vivienda El Trazo', x: 350, y: 1520, w: 145, h: 95, color: '#e2ece9', roof: '#457b9d', style: 'modern' },
    { id: 'casa_om_4', name: 'Casa Colonial Oeste', x: 525, y: 1520, w: 145, h: 95, color: '#fae1dd', roof: '#8c3b2b', style: 'colonial' },

    // Cuadra Central-Norte Complementaria (x: 860..1170, y: 580..790)
    { id: 'casa_cn_1', name: 'Casa La Ermita Oeste', x: 865, y: 585, w: 140, h: 90, color: '#f8f9fa', roof: '#8c3b2b', style: 'colonial' },
    { id: 'casa_cn_2', name: 'Casa La Ermita Sur', x: 1025, y: 585, w: 135, h: 90, color: '#fefae0', roof: '#9e2a2b', style: 'colonial' },
    { id: 'casa_cn_3', name: 'Vivienda Tradicional', x: 865, y: 700, w: 140, h: 95, color: '#ffedd8', roof: '#bc6c25', style: 'colonial' },
    { id: 'casa_cn_4', name: 'Botica y Vivienda', x: 1025, y: 700, w: 135, h: 95, color: '#e0fbfc', roof: '#3d5a80', style: 'modern' },

    // Cuadra Central-Este Alta (x: 1955..2275, y: 580..790)
    { id: 'casa_ce_1', name: 'Casa Mirador', x: 1960, y: 585, w: 145, h: 90, color: '#f8edeb', roof: '#8c3b2b', style: 'colonial' },
    { id: 'casa_ce_2', name: 'Vivienda Los Vientos', x: 2125, y: 585, w: 145, h: 90, color: '#e9edc9', roof: '#588157', style: 'colonial' },
    { id: 'casa_ce_3', name: 'Casa Familiar Este', x: 1960, y: 700, w: 145, h: 95, color: '#faedcd', roof: '#9e2a2b', style: 'colonial' },
    { id: 'casa_ce_4', name: 'Apartamentos Rolda', x: 2125, y: 700, w: 145, h: 95, color: '#dee2e6', roof: '#343a40', style: 'modern' },

    // Cuadra Sur-Occidental (x: 340..690, y: 1820..2060)
    { id: 'casa_so_1', name: 'Casa Universitaria', x: 350, y: 1825, w: 145, h: 95, color: '#ffcad4', roof: '#9d8189', style: 'modern' },
    { id: 'casa_so_2', name: 'Residencia Estudiantil', x: 525, y: 1825, w: 145, h: 95, color: '#f8f9fa', roof: '#457b9d', style: 'modern' },
    { id: 'casa_so_3', name: 'Casa del Samán Oeste', x: 350, y: 1945, w: 145, h: 95, color: '#fefae0', roof: '#8c3b2b', style: 'colonial' },
    { id: 'casa_so_4', name: 'Vivienda Jardín', x: 525, y: 1945, w: 145, h: 95, color: '#d8f3dc', roof: '#2d6a4f', style: 'colonial' },

    // Cuadra Deportiva Oeste (x: 860..1170, y: 2245..2510)
    { id: 'casa_do_1', name: 'Casa del Estadio Norte', x: 865, y: 2250, w: 140, h: 100, color: '#f1faee', roof: '#9e2a2b', style: 'colonial' },
    { id: 'casa_do_2', name: 'Tienda y Casa Deportiva', x: 1025, y: 2250, w: 135, h: 100, color: '#ffd166', roof: '#bc6c25', style: 'modern' },
    { id: 'casa_do_3', name: 'Casa Los Pinos Norte', x: 865, y: 2385, w: 140, h: 100, color: '#f8edeb', roof: '#8c3b2b', style: 'colonial' },
    { id: 'casa_do_4', name: 'Vivienda Tradicional Sur', x: 1025, y: 2385, w: 135, h: 100, color: '#e8e8e4', roof: '#6c584c', style: 'colonial' },

    // Cuadra Deportiva Este (x: 1955..2275, y: 2245..2510)
    { id: 'casa_de_1', name: 'Casa Villa Olímpica', x: 1960, y: 2250, w: 145, h: 100, color: '#caf0f8', roof: '#0077b6', style: 'modern' },
    { id: 'casa_de_2', name: 'Casa Oriente Sur', x: 2125, y: 2250, w: 145, h: 100, color: '#fefae0', roof: '#8c3b2b', style: 'colonial' },
    { id: 'casa_de_3', name: 'Casa de los Poetas Este', x: 1960, y: 2385, w: 145, h: 100, color: '#fae1dd', roof: '#9e2a2b', style: 'colonial' },
    { id: 'casa_de_4', name: 'Residencia El Valle', x: 2125, y: 2385, w: 145, h: 100, color: '#f8f9fa', roof: '#495057', style: 'modern' },

    // Cuadra Poetas Oriente (x: 1955..2275, y: 2685..2925)
    { id: 'casa_po_1', name: 'Casa Cultural Poetas', x: 1960, y: 2690, w: 145, h: 95, color: '#fff1e6', roof: '#8c3b2b', style: 'colonial' },
    { id: 'casa_po_2', name: 'Vivienda El Obelisco', x: 2125, y: 2690, w: 145, h: 95, color: '#f1faee', roof: '#9e2a2b', style: 'colonial' },
    { id: 'casa_po_3', name: 'Casa Campesina Urbana', x: 1960, y: 2810, w: 145, h: 95, color: '#faedcd', roof: '#bc6c25', style: 'colonial' },
    { id: 'casa_po_4', name: 'Casa Suroriental', x: 2125, y: 2810, w: 145, h: 95, color: '#e2ece9', roof: '#2d6a4f', style: 'colonial' }
  ];

  return houses.map((h) => ({
    ...h,
    worldId: 'rolda_centro',
    kind: 'house',
    isHouseBlock: true,
    status: 'intacto',
    postQuakeStatus: 'intacto',
    sector: 'sociedad'
  }));
}

export function createInitialBuildings() {
  const mainBuildings = [
    // --- NORTE: VOLADERO AGUAPANELA, MONTAÑA, RESERVA Y LA ERMITA ---
    {
      id: 'voladero',
      worldId: 'rolda_centro',
      name: 'Mirador y Salida al Voladero Aguapanela',
      kind: 'paragliding',
      x: 1360,
      y: 200,
      w: 250,
      h: 145,
      color: '#76c893',
      roof: '#1e6091',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'turismo'
    },
    {
      id: 'montana_campesino',
      worldId: 'rolda_centro',
      name: 'Montaña Campesina y Reserva Natural',
      kind: 'mountain',
      x: 1960,
      y: 260,
      w: 280,
      h: 145,
      color: '#52b788',
      roof: '#2d6a4f',
      status: 'intacto',
      postQuakeStatus: 'intacto',
      sector: 'medioAmbiente'
    },
    {
      id: 'ermita',
      worldId: 'rolda_centro',
      name: 'La Ermita',
      kind: 'ermita',
      x: 1360,
      y: 440,
      w: 200,
      h: 140,
      color: '#c85a32',
      roof: '#8c3b2b',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },
    {
      id: 'parque_ermita',
      worldId: 'rolda_centro',
      name: 'Parque La Ermita',
      kind: 'park',
      x: 1350,
      y: 625,
      w: 200,
      h: 135,
      color: '#52b788',
      roof: '#2d6a4f',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },
    {
      id: 'ancianato',
      worldId: 'rolda_centro',
      name: 'Ancianato Hogar San José',
      kind: 'nursing_home',
      x: 1575,
      y: 625,
      w: 210,
      h: 135,
      color: '#faedcd',
      roof: '#8c3b2b',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },

    // --- FRANJA NORTE-CENTRAL (y: 980..1210): SUPERMERCADOS, CLÍNICA, ALCALDÍA, RESTAURANTES ---
    {
      id: 'mercado',
      worldId: 'rolda_centro',
      name: 'Supermercados y Galería',
      kind: 'market',
      x: 880,
      y: 1000,
      w: 260,
      h: 150,
      color: '#e9c46a',
      roof: '#d96b27',
      status: 'intacto',
      postQuakeStatus: 'destruido',
      sector: 'economia'
    },
    {
      id: 'hospital',
      worldId: 'rolda_centro',
      name: 'Hospital San Antonio',
      kind: 'hospital',
      x: 1355,
      y: 1000,
      w: 205,
      h: 150,
      color: '#eef3f7',
      roof: '#c93b3b',
      status: 'intacto',
      postQuakeStatus: 'destruido',
      sector: 'resiliencia'
    },
    {
      id: 'alcaldia',
      worldId: 'rolda_centro',
      name: 'Alcaldía y Servicios Varios',
      kind: 'civic',
      x: 1585,
      y: 1000,
      w: 195,
      h: 150,
      color: '#d9c7a3',
      roof: '#a63a2b',
      status: 'intacto',
      postQuakeStatus: 'destruido',
      sector: 'resiliencia'
    },
    {
      id: 'restaurantes_norte',
      worldId: 'rolda_centro',
      name: 'Comercio y Restaurantes',
      kind: 'commerce',
      x: 1965,
      y: 1000,
      w: 280,
      h: 150,
      color: '#f4a261',
      roof: '#9e2a2b',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'economia'
    },

    // --- EJE CENTRAL (y: 1400..1630): HOSPEDAJE, PARQUE CENTRAL + SANCHEBAS, COMERCIO TEC, PARQUE EVENTOS ---
    {
      id: 'hospedaje_oeste',
      worldId: 'rolda_centro',
      name: 'Zona de Hospedaje y Bares',
      kind: 'commerce',
      x: 880,
      y: 1410,
      w: 260,
      h: 165,
      color: '#e6ccb2',
      roof: '#6c584c',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'turismo'
    },
    {
      id: 'plaza',
      worldId: 'rolda_centro',
      name: 'Parque Central del Samán',
      kind: 'park',
      x: 1355,
      y: 1405,
      w: 220,
      h: 175,
      color: '#4e9a51',
      roof: '#2e6f34',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },
    {
      id: 'sanchebas',
      worldId: 'rolda_centro',
      name: 'San Sebastián',
      kind: 'sanchebas',
      x: 1605,
      y: 1405,
      w: 175,
      h: 175,
      color: '#f8f9fa',
      roof: '#8c3b2b',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },
    {
      id: 'comercio_tec',
      worldId: 'rolda_centro',
      name: 'Comercio Tec-Hogar y Hospedaje',
      kind: 'tech_commerce',
      x: 1965,
      y: 1410,
      w: 280,
      h: 165,
      color: '#caf0f8',
      roof: '#0077b6',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'economia'
    },
    {
      id: 'parque_eventos',
      worldId: 'rolda_centro',
      name: 'Espacios Públicos y Parque de Eventos',
      kind: 'park',
      x: 2445,
      y: 1410,
      w: 280,
      h: 170,
      color: '#52b788',
      roof: '#2d6a4f',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'turismo'
    },

    // --- FRANJA CULTURAL, UNIVERSIDAD, COLEGIOS (COLEGIO GN), JARDÍN INFANTIL, CASA DE LA CULTURA (y: 1820..2085) ---
    {
      id: 'museo',
      worldId: 'rolda_centro',
      name: 'Museo Rayo',
      kind: 'museum',
      x: 870,
      y: 1812,
      w: 280,
      h: 112,
      color: '#f8f9fa',
      roof: '#2b2d42',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'educacion'
    },
    {
      id: 'universidad',
      worldId: 'rolda_centro',
      name: 'Universidad — Edificio Nuevo',
      kind: 'university',
      x: 850,
      y: 1945,
      w: 165,
      h: 130,
      color: '#f4a261',
      roof: '#9e2a2b',
      status: 'intacto',
      postQuakeStatus: 'destruido',
      maxRepairHits: 3,
      sector: 'educacion'
    },
    {
      id: 'universidad_republicano',
      worldId: 'rolda_centro',
      name: 'Universidad — Edificio Republicano',
      kind: 'university_republican',
      x: 1030,
      y: 1945,
      w: 165,
      h: 130,
      color: '#f2e8cf',
      roof: '#7f2ccb',
      status: 'intacto',
      postQuakeStatus: 'destruido',
      maxRepairHits: 5,
      deepRepair: true,
      sector: 'educacion'
    },
    {
      id: 'casa_cultura',
      worldId: 'rolda_centro',
      name: 'Casa de la Cultura (Banda Sinfónica)',
      kind: 'cultura',
      x: 1355,
      y: 1820,
      w: 210,
      h: 120,
      color: '#ffedd8',
      roof: '#9e2a2b',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'educacion'
    },
    {
      id: 'alimentos_construccion',
      worldId: 'rolda_centro',
      name: 'Ferretería',
      shortName: 'Ferretería',
      kind: 'hardware',
      x: 1585,
      y: 1820,
      w: 195,
      h: 120,
      color: '#f4e4c1',
      roof: '#b91c1c',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'empleo'
    },
    {
      id: 'jardin_infantil',
      worldId: 'rolda_centro',
      name: 'Jardín Infantil Pequeños Sabios',
      kind: 'kindergarten',
      x: 1355,
      y: 1960,
      w: 210,
      h: 115,
      color: '#fff3b0',
      roof: '#ff006e',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'educacion'
    },
    {
      id: 'estacion_policia',
      worldId: 'rolda_centro',
      name: 'Estación de Policía Nacional',
      shortName: 'Policía Nacional',
      kind: 'police',
      x: 1585,
      y: 1960,
      w: 195,
      h: 115,
      color: '#f8fafc',
      roof: '#14532d',
      status: 'intacto',
      postQuakeStatus: 'normalizado',
      sector: 'sociedad'
    },
    {
      id: 'bancos_centro',
      worldId: 'rolda_centro',
      name: 'Comercio Varios y Bancos',
      kind: 'commerce',
      x: 1965,
      y: 1820,
      w: 280,
      h: 110,
      color: '#dee2e6',
      roof: '#343a40',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'economia'
    },
    {
      id: 'combustibles_industria',
      worldId: 'rolda_centro',
      name: 'Combustibles e Industria',
      kind: 'industry',
      x: 1965,
      y: 1955,
      w: 280,
      h: 115,
      color: '#adb5bd',
      roof: '#ae2012',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'empleo'
    },
    {
      id: 'cementerio',
      worldId: 'rolda_centro',
      name: 'Cementerio Municipal',
      kind: 'cemetery',
      x: 2445,
      y: 1850,
      w: 260,
      h: 165,
      color: '#e9ecef',
      roof: '#495057',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },

    // --- FRANJA DEPORTIVA: CENTROS DEPORTIVOS Y ESTADIO (y: 2240..2515) ---
    {
      id: 'deportivo',
      worldId: 'rolda_centro',
      name: 'Centros Deportivos (Tejo, Basket, Polideportivo)',
      kind: 'sports',
      x: 1365,
      y: 2240,
      w: 390,
      h: 125,
      color: '#3f8f5c',
      roof: '#264653',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },
    {
      id: 'estadio',
      worldId: 'rolda_centro',
      name: 'Estadio Municipal de Rolda',
      kind: 'stadium',
      x: 1365,
      y: 2385,
      w: 390,
      h: 130,
      color: '#2d6a4f',
      roof: '#1b4332',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'sociedad'
    },

    // --- SUR: IGLESIA LOS DOS PINOS + PARQUE DE LOS POETAS (OBELISCO) + HOSTAL BLANCO FRENTE AL OBELISCO ---
    {
      id: 'trinidad',
      worldId: 'rolda_centro',
      name: 'La Trinidad',
      kind: 'dospinos',
      x: 940,
      y: 2700,
      w: 200,
      h: 175,
      color: '#f2e8cf',
      roof: '#8c3b2b',
      status: 'intacto',
      postQuakeStatus: 'destruido',
      sector: 'sociedad'
    },
    {
      id: 'poetas',
      worldId: 'rolda_centro',
      name: 'Parque de los Poetas (Obelisco Intacto)',
      kind: 'obelisk',
      x: 1355,
      y: 2690,
      w: 215,
      h: 185,
      color: '#6ea85e',
      roof: '#d9d9d9',
      status: 'intacto',
      postQuakeStatus: 'intacto',
      sector: 'turismo'
    },
    {
      id: 'hostal_blanco',
      worldId: 'rolda_centro',
      name: 'Hostal Blanco Los Poetas (Frente al Obelisco)',
      kind: 'white_hostel',
      x: 1595,
      y: 2700,
      w: 185,
      h: 170,
      color: '#ffffff',
      roof: '#1d3557',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'turismo'
    },

    // --- EXTREMO SUR: CAMPO, GRANJA Y CULTIVOS INTENSIVOS (y: 3110..3320) ---
    {
      id: 'cultivos_oeste',
      worldId: 'rolda_centro',
      name: 'Cultivos Intensivos Occidente',
      kind: 'crops',
      x: 840,
      y: 3120,
      w: 320,
      h: 180,
      color: '#80b918',
      roof: '#55a630',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'medioAmbiente'
    },
    {
      id: 'campo_granja',
      worldId: 'rolda_centro',
      name: 'Campo y Granja Avícola de Rolda',
      kind: 'farm',
      x: 1365,
      y: 3120,
      w: 390,
      h: 180,
      color: '#ddb892',
      roof: '#bc6c25',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'economia'
    },
    {
      id: 'cultivos_este',
      worldId: 'rolda_centro',
      name: 'Cultivos Intensivos Oriente',
      kind: 'crops',
      x: 1960,
      y: 3120,
      w: 320,
      h: 180,
      color: '#80b918',
      roof: '#55a630',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'medioAmbiente'
    },

    // =========================================================================
    // EDIFICIOS EN LOS 4 MUNDOS EXTERIORES (ACCESIBLES POR LAS PUERTAS/PORTALES)
    // =========================================================================
    {
      id: 'voladero_cumbre',
      worldId: 'mundo_voladero',
      name: 'Rampa Principal Voladero Aguapanela (¡Volar en Parapente!)',
      kind: 'paragliding',
      x: 1360,
      y: 1200,
      w: 420,
      h: 220,
      color: '#76c893',
      roof: '#1e6091',
      status: 'intacto',
      postQuakeStatus: 'intacto',
      sector: 'turismo'
    },
    {
      id: 'refugio_pilotos',
      worldId: 'mundo_voladero',
      name: 'Mirador y Refugio de Pilotos Aguapanela',
      kind: 'white_hostel',
      x: 920,
      y: 1620,
      w: 240,
      h: 160,
      color: '#ffffff',
      roof: '#0077b6',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'turismo'
    },
    {
      id: 'estacion_reserva',
      worldId: 'mundo_reserva',
      name: 'Centro de Guardabosques y Reserva Natural',
      kind: 'mountain',
      x: 1380,
      y: 1450,
      w: 380,
      h: 200,
      color: '#52b788',
      roof: '#1b4332',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'medioAmbiente'
    },
    {
      id: 'agro_central',
      worldId: 'mundo_cultivos',
      name: 'Complejo Agroecológico y Trapiche del Valle',
      kind: 'farm',
      x: 1350,
      y: 1550,
      w: 440,
      h: 220,
      color: '#ddb892',
      roof: '#bc6c25',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'economia'
    },
    {
      id: 'bocatoma_rio',
      worldId: 'mundo_rios',
      name: 'Estación Limpia y Puente del Río Rolda',
      kind: 'civic',
      x: 1420,
      y: 1550,
      w: 360,
      h: 190,
      color: '#caf0f8',
      roof: '#0077b6',
      status: 'intacto',
      postQuakeStatus: 'averiado',
      sector: 'medioAmbiente'
    }
  ];

  return [...mainBuildings, ...createNeighborhoodHouses()];
}

export function createInitialNpcs() {
  return [
    {
      id: 'don_alvaro',
      worldId: 'rolda_centro',
      name: 'Don Álvaro (70 años)',
      role: 'Oficio: Campesino y Líder Comunitario (Conductor del Toyota FJ40 rojo) — Parque de los Poetas y Campo',
      sector: 'sociedad',
      influence: 58,
      roaming: false,
      x: 1440,
      y: 2925,
      shirt: '#bc6c25',
      hair: '#dee2e6',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Campesino y Líder Comunitario, 70 años] ¡Hola Luci! Con mi Toyota FJ40 rojo viajo siempre entre el Voladero Aguapanela en la montaña y aquí en el Parque de los Poetas frente al Hostal Blanco.',
      problemPost:
        '[Oficio: Campesino y Líder Comunitario, 70 años] ¡Luci! El Obelisco resistió intacto, pero el campanario de Los Dos Pinos y el Hostal Blanco vecino sufrieron averías. Mientras pasa la emergencia muevo mi FJ40 aquí en el barrio.',
      socialPostPre: 'Subiendo y bajando en mi Toyota FJ40 rojo entre el Voladero Aguapanela y el Parque de los Poetas.',
      socialPostPost: 'El Obelisco sigue en pie; apoyando con mi FJ40 la emergencia local en el Parque de los Poetas.',
      options: [
        {
          id: 'alv_minga',
          label: 'Organizar minga campesina-urbana con tu Toyota FJ40 para asegurar el campanario y traer alimentos',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { sociedad: 12, resiliencia: 10, economia: 8 },
          reply: '¡Cuenta con mi campero rojo y con toda la vereda, Luci!',
          socialAfter: '¡La minga liderada por Don Álvaro y su FJ40 trajo alimentos y aseguró el Parque de los Poetas!'
        },
        {
          id: 'alv_ruta_poetas',
          label: 'Restaurar la Iglesia Los Dos Pinos y reactivar la ruta turística con el Hostal Blanco y el Obelisco',
          minCredibility: 35,
          requiresBuilding: 'trinidad',
          delta: { turismo: 14, sociedad: 11, medioAmbiente: 8 },
          reply: 'Con el campanario de Los Dos Pinos reparado, volveré a mi ruta completa hasta el Voladero Aguapanela.',
          socialAfter: 'El campanario de Los Dos Pinos vuelve a sonar junto al Obelisco y el Hostal Blanco.'
        },
        {
          id: 'alv_aislar',
          label: 'Dejar que el campo resuelva solo sus vías sin coordinar con el barrio',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { sociedad: -8, economia: -6 },
          reply: 'Sin unión entre el campo y el pueblo nos va a costar el doble...',
          socialAfter: 'Retrasos en la llegada de productos campesinos al casco urbano.'
        }
      ]
    },
    {
      id: 'alcalde',
      worldId: 'rolda_centro',
      name: 'El Alcalde',
      role: 'Oficio: Alcalde Municipal de Rolda (con Camioneta de Lujo y Escoltas) — Administración Pública',
      sector: 'resiliencia',
      influence: 88,
      roaming: false,
      x: 1680,
      y: 1205,
      shirt: '#1d3557',
      hair: '#2b2d42',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Alcalde Municipal de Rolda] Saludos, Luci. Recorro el centro con mis escoltas y la camioneta oficial supervisando el municipio.',
      problemPost:
        '[Oficio: Alcalde Municipal de Rolda] Luci, hay mucha presión sobre la Alcaldía tras el terremoto. Para comprometer recursos mayores necesito ver resultados y credibilidad. ¿Qué priorizamos?',
      socialPostPre: 'Comité municipal reunido en la Alcaldía revisando el plan de desarrollo.',
      socialPostPost: 'Declaramos urgencia manifiesta en Rolda. Evaluando prioridades de reconstrucción.',
      options: [
        {
          id: 'alc_transparencia',
          label: 'Abrir cabildo ciudadano y priorizar Clínica, Universidad y servicios básicos antes de obras suntuarias',
          minCredibility: 45,
          requiresBuilding: 'alcaldia',
          delta: { resiliencia: 16, sociedad: 14, educacion: 10, empleo: 9 },
          reply: 'Tu credibilidad en Rolda es innegable. Aprobaremos el presupuesto participativo de inmediato.',
          socialAfter: 'Alcaldía aprueba presupuesto abierto para salud, educación y reconstrucción barrial.'
        },
        {
          id: 'alc_emergencia',
          label: 'Coordinar brigadas de despeje vial y apoyo temporal al comercio local',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { resiliencia: 9, economia: 7, empleo: 6 },
          reply: 'Es una medida pragmática para empezar a estabilizar el centro.',
          socialAfter: 'Maquinaria municipal despeja las vías principales del centro.'
        },
        {
          id: 'alc_fachada',
          label: 'Gastar el fondo de emergencia solo en embellecer las fachadas principales',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { sociedad: -12, resiliencia: -10, turismo: 3 },
          reply: 'La prensa nos criticará fuerte si descuidamos los hospitales y colegios...',
          socialAfter: 'Ciudadanos reclaman que se prioricen hospitales y aulas antes que adornos.'
        }
      ]
    },
    {
      id: 'doctor',
      worldId: 'rolda_centro',
      name: 'Dr. Sebastián',
      role: 'Oficio: Médico Director de Salud Pública — Servicios de Salud y Prevención',
      sector: 'resiliencia',
      influence: 72,
      roaming: false,
      x: 1450,
      y: 1205,
      shirt: '#ffffff',
      hair: '#343a40',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Médico de Salud Pública] ¡Hola Luci! Como médico del municipio vigilo el agua potable, la nutrición y la prevención en Rolda.',
      problemPost:
        '[Oficio: Médico de Salud Pública] Luci, tras el sismo las ambulancias no paran de moverse. Necesitamos evitar epidemias, cuidar el agua y normalizar la Clínica. ¿Qué estrategia recomiendas?',
      socialPostPre: 'Recuerden mantener hábitos saludables e hidratación en esta temporada.',
      socialPostPost: 'Alerta sanitaria preventiva: ambulancias desplegadas y urgente normalizar la Clínica.',
      options: [
        {
          id: 'doc_red_salud',
          label: 'Activar puntos de hidratación, salud mental y saneamiento tras normalizar la Clínica',
          minCredibility: 30,
          requiresBuilding: 'hospital',
          delta: { resiliencia: 15, sociedad: 12, medioAmbiente: 8 },
          reply: '¡Excelente! Con la Clínica operativa, esta red preventiva protegerá a toda la población.',
          socialAfter: 'Dr. Sebastián reporta control sanitario exitoso y brigadas de salud en cada barrio.'
        },
        {
          id: 'doc_primeros_auxilios',
          label: 'Desplegar carpas de primeros auxilios en el Parque Central',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { resiliencia: 10, sociedad: 7 },
          reply: '¡Muy bien pensado! Así atendemos urgencias mientras reparamos el edificio.',
          socialAfter: 'Carpas médicas atienden a vecinos en el Parque Central.'
        },
        {
          id: 'doc_postergar',
          label: 'Postergar el control de aguas residuales hasta el próximo trimestre',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { medioAmbiente: -12, resiliencia: -9 },
          reply: 'Eso es muy peligroso para la salud pública de Rolda...',
          socialAfter: 'Preocupación médica por contaminación de fuentes hídricas tras el sismo.'
        }
      ]
    },
    {
      id: 'felipe',
      worldId: 'rolda_centro',
      name: 'Felipe',
      role: 'Oficio: Comerciante Reconocido y Experto en Tecnología — Comercio Tec-Hogar',
      sector: 'economia',
      influence: 68,
      roaming: false,
      x: 2080,
      y: 1620,
      shirt: '#0077b6',
      hair: '#1b1b1b',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Comerciante y Experto en Tecnología] ¡Qué tal, Luci! Desde mi tienda tecnológica ayudamos a digitalizar los negocios y hospedajes de Rolda, y mejoramos la app Android de tu celular.',
      problemPost:
        '[Oficio: Comerciante y Experto en Tecnología] Se cayó la conectividad de varios comercios y muchos negocios quedaron paralizados. ¿Cómo usamos la tecnología para reactivar a Rolda?',
      socialPostPre: 'Conectando a los comerciantes y hoteles de Rolda con herramientas digitales.',
      socialPostPost: 'Trabajando en restablecer redes y pagos digitales para que el comercio no se detenga.',
      options: [
        {
          id: 'fel_red_solar',
          label: 'Instalar nodos solares de internet gratuito y catálogo digital para comercios y el Hostal Blanco',
          minCredibility: 35,
          requiresBuilding: 'comercio_tec',
          delta: { economia: 14, empleo: 12, turismo: 11, resiliencia: 8 },
          reply: '¡Brillante! Con el sector Tec-Hogar normalizado, pondremos a Rolda a la vanguardia.',
          socialAfter: '¡Felipe activa red solar comunitaria y plataforma digital para comercios y turistas!'
        },
        {
          id: 'fel_radio_local',
          label: 'Armar red de comunicación de emergencia y directorio de empleos en RoldaNet',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { economia: 9, empleo: 10, sociedad: 6 },
          reply: '¡Rápido y efectivo! Hoy mismo subimos la bolsa de empleo y trueque a tu Android.',
          socialAfter: 'Nueva bolsa de empleo local en RoldaNet conecta a técnicos y comercios.'
        },
        {
          id: 'fel_importar',
          label: 'Reemplazar proveedores locales por compras externas automatizadas',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { economia: 4, empleo: -11, sociedad: -6 },
          reply: 'Ahorra costos a corto plazo, pero deja a muchos vecinos sin trabajo...',
          socialAfter: 'Pequeños talleres locales resienten la caída de pedidos.'
        }
      ]
    },
    {
      id: 'maria',
      worldId: 'rolda_centro',
      name: 'Ing. María',
      role: 'Oficio: Docente Universitaria y Consultora en Ingeniería y Gestión de Proyectos — Universidad de Rolda',
      sector: 'educacion',
      influence: 78,
      roaming: false,
      x: 1010,
      y: 2098,
      shirt: '#7209b7',
      hair: '#3d2b1f',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Docente Universitaria y Consultora en Ingeniería y Proyectos] ¡Hola Luci! En la Universidad formamos jóvenes y estructuramos proyectos sismorresistentes para el municipio.',
      problemPost:
        '[Oficio: Docente Universitaria y Consultora en Ingeniería y Proyectos] Luci, el edificio de la Universidad sufrió averías graves en su estructura. Necesitamos recuperar el campus y aplicar ingeniería seria en Rolda.',
      socialPostPre: 'Seminario de ingeniería sostenible y gestión de proyectos hoy en la Universidad.',
      socialPostPost: 'La Universidad sufrió daños estructurales severos. Urgente intervenir con criterio técnico.',
      options: [
        {
          id: 'mar_laboratorio',
          label: 'Reforzar la Universidad con ingeniería sismorresistente y crear oficina técnica de reconstrucción',
          minCredibility: 40,
          requiresBuilding: 'universidad',
          delta: { educacion: 16, resiliencia: 15, empleo: 10, medioAmbiente: 9 },
          reply: '¡Con el campus normalizado, nuestros estudiantes e ingenieros liderarán una reconstrucción ejemplar!',
          socialAfter: 'Ing. María inaugura el Laboratorio de Reconstrucción Sostenible en la Universidad.'
        },
        {
          id: 'mar_peritaje',
          label: 'Desplegar brigadas de evaluación estructural con docentes y estudiantes avanzados',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { educacion: 11, resiliencia: 11, sociedad: 6 },
          reply: '¡Así aprendemos en terreno y evitamos riesgos en viviendas y colegios!',
          socialAfter: 'Equipos técnicos universitarios evalúan viviendas y colegios de Rolda.'
        },
        {
          id: 'mar_reparacion_improvisada',
          label: 'Resanar grietas superficialmente sin estudio de ingeniería',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { resiliencia: -12, educacion: -6 },
          reply: 'Como ingeniera te advierto que tapar grietas sin reforzar columnas es un grave error.',
          socialAfter: 'Expertos advierten riesgos por reparaciones sin norma sismorresistente.'
        }
      ]
    },
    {
      id: 'barrendera',
      worldId: 'rolda_centro',
      name: 'Doña Rosa',
      role: 'Oficio: Barrendera Municipal y Vigía de las Calles — Espacios Públicos de Rolda',
      sector: 'medioAmbiente',
      influence: 32,
      roaming: true,
      x: 1520,
      y: 1625,
      shirt: '#80ed99',
      hair: '#4a4e69',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Barrendera Municipal] ¡Buenos días, Luci! Con mi uniforme verde y mi escoba recorro cada rincón donde nadie más mira. Te cuento qué pasa en los barrios silenciosos y en las puertas a los mundos exteriores.',
      problemPost:
        '[Oficio: Barrendera Municipal] Luci, barriendo las calles vi que en la zona de Combustibles, el Cementerio y el Estadio hay escombros acumulados que nadie reporta en redes. ¡Y recuerda que en los bordes del mapa están las puertas al Voladero, la Reserva, los Cultivos y los Ríos!',
      socialPostPre: 'Calles limpias desde el amanecer. ¡Cuidemos nuestros parques y acequias!',
      socialPostPost: 'Reporte desde la calle: hay escombros sin recoger cerca de la zona industrial y el estadio.',
      options: [
        {
          id: 'bar_reciclaje',
          label: 'Separar escombros reutilizables y crear puntos ecológicos en parques y estadios',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { medioAmbiente: 13, sociedad: 9, turismo: 7 },
          reply: '¡Qué alegría, Luci! Además te doy un dato: revisa bien la Universidad y Los Dos Pinos, que quedaron muy sentidos.',
          socialAfter: 'Doña Rosa lidera las cuadrillas de reciclaje de escombros y limpieza de parques.'
        },
        {
          id: 'bar_alertas',
          label: 'Integrar el reporte diario de aseo urbano al mapa de prioridades del municipio',
          minCredibility: 20,
          requiresBuilding: null,
          delta: { resiliencia: 10, medioAmbiente: 10, empleo: 7 },
          reply: '¡Ahora ningún rincón de Rolda se quedará olvidado!',
          socialAfter: 'Las rutas de aseo ahora reportan en tiempo real el estado de cada cuadra.'
        },
        {
          id: 'bar_acumular',
          label: 'Amontonar los residuos junto al río temporalmente',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { medioAmbiente: -15, turismo: -10 },
          reply: '¡Ay no, Luci! Eso contamina el mundo de los Ríos y los Cultivos...',
          socialAfter: 'Vecinos denuncian acumulación de basuras cerca de la ronda del río.'
        }
      ]
    },
    {
      id: 'anciano',
      worldId: 'rolda_centro',
      name: 'Abuelo Benjamín',
      role: 'Oficio: Sabio Tradicional y Memoria Histórica de Rolda — Consejero de Secretos y Predicciones',
      sector: 'sociedad',
      influence: 18,
      roaming: false,
      x: 1460,
      y: 790,
      shirt: '#b08968',
      hair: '#ffffff',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Sabio Tradicional y Memoria Histórica] Acércate, Luci. Tengo poca influencia entre los políticos, pero conozco los secretos de los 450 años de Rolda y sé leer el viento.',
      problemPost:
        '[Oficio: Sabio Tradicional y Memoria Histórica] Escucha mi consejo y predicción, Luci: 1) En el Obelisco intacto del Parque de los Poetas (frente al Hostal Blanco) hay una Cápsula del Tiempo que te dará el Truco Turbo. 2) Si vas al Voladero Aguapanela podrás jugar el Minijuego de Vuelo en Parapente. 3) Las vías exteriores son puertas para explorar otros mundos.',
      socialPostPre: 'Quien escucha la historia de los abuelos encuentra tesoros donde otros solo ven piedra.',
      socialPostPost: 'El viento anuncia grandes vuelos desde el Voladero Aguapanela si preparamos la montaña y el valle.',
      options: [
        {
          id: 'anc_archivos',
          label: 'Rescatar los archivos históricos y seguir sus pistas hacia el Obelisco y el Voladero Aguapanela',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { educacion: 9, sociedad: 9, turismo: 8, resiliencia: 6 },
          reply: '¡Sabia elección! Ve al pie del Obelisco frente al Hostal Blanco para el Truco, y sube al Voladero para volar en parapente.',
          socialAfter: 'Jóvenes y abuelos rescatan la memoria histórica de los 450 años de Rolda.'
        },
        {
          id: 'anc_clima',
          label: 'Usar el saber tradicional del clima para preparar las temporadas de Agosto y Enero-Marzo',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { medioAmbiente: 10, turismo: 10, resiliencia: 8 },
          reply: 'Cuando lleguen los pilotos de 4 colores al cielo, los verás dispersos por todo el valle.',
          socialAfter: 'Calendario climático tradicional guía la preparación de la temporada de vuelos.'
        },
        {
          id: 'anc_ignorar',
          label: 'Decirle que ahora no hay tiempo para historias antiguas',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { sociedad: -5, educacion: -4 },
          reply: 'Un pueblo que olvida su memoria tropieza dos veces con la misma grieta...',
          socialAfter: 'Tristeza por el descuido del patrimonio oral de los mayores.'
        }
      ]
    },
    {
      id: 'granjera',
      worldId: 'rolda_centro',
      name: 'Doña Lucía',
      role: 'Oficio: Granjera y Empresaria Avícola (Granja de Gallinas) — Campo de Rolda',
      sector: 'economia',
      influence: 75,
      roaming: false,
      x: 1550,
      y: 3345,
      shirt: '#e76f51',
      hair: '#582f0e',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Granjera y Empresaria Avícola] ¡Bienvenida al campo de Rolda, Luci! En mi granja de gallinas producimos huevos y empleo, y aquí al sur tienes la puerta hacia el Mundo de los Cultivos.',
      problemPost:
        '[Oficio: Granjera y Empresaria Avícola] El sismo averió los galpones y los riegos de los cultivos intensivos vecinos. Si el campo cae, la ciudad se queda sin alimentos ni empleo. ¿Qué me aconsejas?',
      socialPostPre: 'Producción avícola limpia y fresca desde el campo de Rolda para todo el Valle.',
      socialPostPost: 'Necesitamos reparar galpones y proteger las rondas de los ríos en la zona agrícola.',
      options: [
        {
          id: 'gra_bioavicola',
          label: 'Reconstruir la granja con energía solar, abono orgánico para cultivos vecinos y empleo rural',
          minCredibility: 35,
          requiresBuilding: 'campo_granja',
          delta: { economia: 15, empleo: 14, medioAmbiente: 13, resiliencia: 8 },
          reply: '¡Como empresaria del campo te aseguro que este modelo orgánico transformará toda la vereda!',
          socialAfter: '¡Doña Lucía reactiva la Granja Avícola con producción orgánica y nuevos empleos rurales!'
        },
        {
          id: 'gra_abasto',
          label: 'Establecer puente directo de huevos y alimentos entre la Granja, Supermercados y Restaurantes',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { economia: 11, empleo: 10, sociedad: 8 },
          reply: '¡Sin intermediarios especuladores ganamos los productores y comen mejor las familias!',
          socialAfter: 'Alianza directa entre la Granja de Doña Lucía y los restaurantes y mercados de Rolda.'
        },
        {
          id: 'gra_intensivo_quimico',
          label: 'Expandir galpones y cultivos invadiendo la ronda del río con químicos baratos',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { economia: 6, medioAmbiente: -16, resiliencia: -10 },
          reply: 'Producimos rápido hoy, pero dañamos el río y el suelo para mañana...',
          socialAfter: 'Alerta ambiental en los ríos del sur por vertimientos agrícolas.'
        }
      ]
    }
  ];
}

const PARAGLIDER_COLORS = ['#ff006e', '#00b4d8', '#ffbe0b', '#38b000', '#8338ec', '#fb8500'];

/**
 * Genera los NPCs parapentistas (hombres y mujeres en ≥4 colores) según la temporada:
 * - Temporada baja ('calm' / 'school' / 'december'): 1 parapentista
 * - Temporada media ('august'): 3 parapentistas
 * - Temporada alta ('paragliding' Ene-Mar): 18 parapentistas
 */
export function createSeasonalParagliders(season) {
  const count = season === 'paragliding' ? 18 : season === 'august' ? 3 : 1;
  const list = [];
  for (let i = 0; i < count; i++) {
    const isFemale = i % 2 === 0;
    const suitColor = PARAGLIDER_COLORS[i % PARAGLIDER_COLORS.length];
    const zone = i % 4;
    const baseX =
      zone === 0
        ? 1350 + ((i * 53) % 300)
        : zone === 1
        ? 900 + ((i * 67) % 260)
        : zone === 2
        ? 1360 + ((i * 47) % 340)
        : 1580 + ((i * 41) % 220);
    const baseY =
      zone === 0
        ? 365 + ((i * 23) % 50)
        : zone === 1
        ? 1600 + ((i * 29) % 45)
        : zone === 2
        ? 1610 + ((i * 31) % 45)
        : 2900 + ((i * 19) % 45);

    list.push({
      id: `parapentista_${i + 1}`,
      worldId: 'rolda_centro',
      name: isFemale ? `Piloto Internacional #${i + 1} (Mujer)` : `Piloto Internacional #${i + 1} (Hombre)`,
      role: 'Oficio: Deportista de Parapente Internacional — Turismo y Economía Local',
      sector: 'turismo',
      influence: 42,
      roaming: true,
      isParaglider: true,
      gender: isFemale ? 'F' : 'M',
      x: baseX,
      y: baseY,
      shirt: suitColor,
      hair: isFemale ? '#2b1b17' : '#d4a373',
      met: false,
      resolved: false,
      problemPre:
        '[Oficio: Piloto Internacional de Parapente] ¡Hola Luci! Vinimos a volar en el Voladero Aguapanela y nos hospedamos en el Hostal Blanco frente al Obelisco y en el centro de Rolda.',
      problemPost:
        '[Oficio: Piloto Internacional de Parapente] Queremos apoyar la economía y el turismo de Rolda durante la temporada de vuelo. ¿Qué nos recomiendas?',
      socialPostPre: '¡Las térmicas del Voladero Aguapanela en Rolda son de clase mundial!',
      socialPostPost: 'Apoyando la reactivación turística de Rolda desde el cielo y el comercio local.',
      options: [
        {
          id: `pg_festival_${i}`,
          label: 'Vincular a los pilotos con el Hostal Blanco, restaurantes y el Voladero Aguapanela',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { turismo: 9, economia: 9, empleo: 6 },
          reply: '¡Increíble experiencia! Recomendaremos a Rolda en todos los clubes de vuelo del mundo.',
          socialAfter: 'Pilotos internacionales llenan el Hostal Blanco y restaurantes de Rolda.'
        },
        {
          id: `pg_escuela_${i}`,
          label: 'Hacer exhibición de vuelo y charla deportiva con los jóvenes en el Estadio',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { turismo: 7, educacion: 6, sociedad: 6 },
          reply: '¡Nos encanta compartir nuestra pasión por el vuelo con los niños y jóvenes de Rolda!',
          socialAfter: 'Exhibición de aterrizaje de parapentes emociona a las familias en el Estadio.'
        },
        {
          id: `pg_aislado_${i}`,
          label: 'Dejar que vuelen sin conectar con el comercio ni la comunidad local',
          minCredibility: 0,
          requiresBuilding: null,
          delta: { turismo: -3, economia: -2 },
          reply: 'Una lástima, queríamos conocer más del pueblo y su gente.',
          socialAfter: 'Visitantes pasan de largo por falta de articulación turística.'
        }
      ]
    });
  }
  return list;
}

export const HIDDEN_TREASURE = {
  id: 'capsula_poetas',
  worldId: 'rolda_centro',
  name: 'Cápsula del Tiempo (450 años)',
  x: 1462,
  y: 2795,
  found: false
};
