export const WORLD_SECTORS = {
  rolda_centro: {
    cols: 4,
    rows: 4,
    colLabels: ['A', 'B', 'C', 'D'],
    rowLabels: ['1', '2', '3', '4'],
    cellW: 800,
    cellH: 900,
    names: {
      'A1': 'Sector Noroccidental — Ronda del Río Norte',
      'B1': 'Sector La Ermita y Vía al Voladero Aguapanela',
      'C1': 'Sector Montaña Campesina y Reserva Norte',
      'D1': 'Sector Nororiental — Salida a la Reserva',
      'A2': 'Sector Supermercados y Hospedaje Oeste',
      'B2': 'Sector Parque Central del Samán y Sanchebas',
      'C2': 'Sector Alcaldía, Servicios Cívicos y Comercio',
      'D2': 'Sector Oriente — Parque de Eventos y Río',
      'A3': 'Sector Cultural — Museo Rayo y Universidades',
      'B3': 'Sector Casa de la Cultura y Jardín Infantil',
      'C3': 'Sector Bancos e Industria de Combustibles',
      'D3': 'Sector Cementerio Municipal y Vía Oriental',
      'A4': 'Sector Suroccidental — Cultivos de Plátano',
      'B4': 'Sector Parque de los Poetas, Obelisco y Hostal Blanco',
      'C4': 'Sector Deportivo — Canchas de Tejo y Estadio',
      'D4': 'Sector Suroriental — Granja y Salida al Campo'
    }
  },
  mundo_voladero: {
    cols: 3,
    rows: 3,
    colLabels: ['V_A', 'V_B', 'V_C'],
    rowLabels: ['1', '2', '3'],
    cellW: 1066,
    cellH: 1200,
    names: {
      'V_A1': 'Cumbre de los Vientos',
      'V_B1': 'Rampa de Despegue Parapente',
      'V_C1': 'Mirador Cordillera',
      'V_A2': 'Zona de Brisa Occidental',
      'V_B2': 'Refugio de Pilotos Aguapanela',
      'V_C2': 'Senda de Altura',
      'V_A3': 'Sendero de Descenso',
      'V_B3': 'Acceso Vía Rolda',
      'V_C3': 'Loma Oriental'
    }
  },
  mundo_reserva: {
    cols: 3,
    rows: 3,
    colLabels: ['R_A', 'R_B', 'R_C'],
    rowLabels: ['1', '2', '3'],
    cellW: 1066,
    cellH: 1200,
    names: {
      'R_A1': 'Bosque de Niebla',
      'R_B1': 'Nacimiento de Aguas',
      'R_C1': 'Filo Ecológico',
      'R_A2': 'Sendero de Aves Nativas',
      'R_B2': 'Estación de Guardabosques',
      'R_C2': 'Reserva Forestal',
      'R_A3': 'Puente Verde',
      'R_B3': 'Pórtico a Rolda',
      'R_C3': 'Mirador del Valle'
    }
  },
  mundo_cultivos: {
    cols: 3,
    rows: 3,
    colLabels: ['C_A', 'C_B', 'C_C'],
    rowLabels: ['1', '2', '3'],
    cellW: 1066,
    cellH: 1200,
    names: {
      'C_A1': 'Lotes de Plátano Dominico',
      'C_B1': 'Riego Norte',
      'C_C1': 'Huertos Agroecológicos',
      'C_A2': 'Cultivos de Cítricos',
      'C_B2': 'Complejo Agroecológico y Trapiche',
      'C_C2': 'Galpones Avícolas',
      'C_A3': 'Compostaje Orgánico',
      'C_B3': 'Portal al Casco Urbano',
      'C_C3': 'Vía de Carga Agrícola'
    }
  },
  mundo_rios: {
    cols: 3,
    rows: 3,
    colLabels: ['H_A', 'H_B', 'H_C'],
    rowLabels: ['1', '2', '3'],
    cellW: 1066,
    cellH: 1200,
    names: {
      'H_A1': 'Ribera Alta del Río',
      'H_B1': 'Puente Colonial de Madera',
      'H_C1': 'Playón del Pescador',
      'H_A2': 'Acequia Tradicional',
      'H_B2': 'Bocatoma Limpia y Estación Hidrológica',
      'H_C2': 'Humedal de Fauna',
      'H_A3': 'Ribera Sur',
      'H_B3': 'Pórtico a Rolda Centro',
      'H_C3': 'Bosque de Guadua'
    }
  }
};

/**
 * Obtiene el código de sector (ej: "B2") y nombre para una coordenada en un mundo dado.
 */
export function getSectorAt(worldId, x, y) {
  const conf = WORLD_SECTORS[worldId] || WORLD_SECTORS.rolda_centro;
  const colIdx = Math.max(0, Math.min(conf.cols - 1, Math.floor(x / conf.cellW)));
  const rowIdx = Math.max(0, Math.min(conf.rows - 1, Math.floor(y / conf.cellH)));
  const code = `${conf.colLabels[colIdx]}${conf.rowLabels[rowIdx]}`;
  const name = conf.names[code] || `Sector ${code}`;
  return { code, name, colIdx, rowIdx };
}
