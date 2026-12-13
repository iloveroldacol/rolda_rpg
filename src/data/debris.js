export function createInitialDebris() {
  return [
    // Escombros iniciales o tras sismo distribuidos por calles y plazas
    { id: 'deb_1', worldId: 'rolda_centro', x: 1266, y: 1120, w: 36, h: 28, cleared: false, label: 'Ladrillos y tejas caídas' },
    { id: 'deb_2', worldId: 'rolda_centro', x: 1480, y: 1306, w: 36, h: 28, cleared: false, label: 'Bloques de concreto' },
    { id: 'deb_3', worldId: 'rolda_centro', x: 1040, y: 1726, w: 36, h: 28, cleared: false, label: 'Vigas y escombros de muro' },
    { id: 'deb_4', worldId: 'rolda_centro', x: 1866, y: 1420, w: 36, h: 28, cleared: false, label: 'Restos de fachada' },
    { id: 'deb_5', worldId: 'rolda_centro', x: 1250, y: 2240, w: 36, h: 28, cleared: false, label: 'Escombros de calzada' },
    { id: 'deb_6', worldId: 'rolda_centro', x: 1540, y: 2159, w: 36, h: 28, cleared: false, label: 'Tejas rotas y adoquines' },
    { id: 'deb_7', worldId: 'rolda_centro', x: 1120, y: 2599, w: 36, h: 28, cleared: false, label: 'Escombros frente a Los Dos Pinos' },
    { id: 'deb_8', worldId: 'rolda_centro', x: 1866, y: 2480, w: 36, h: 28, cleared: false, label: 'Montículo de arena y cascajo' },
    { id: 'deb_9', worldId: 'rolda_centro', x: 1420, y: 3019, w: 36, h: 28, cleared: false, label: 'Ramas y piedras en vía al campo' },
    { id: 'deb_10', worldId: 'rolda_centro', x: 779, y: 1880, w: 36, h: 28, cleared: false, label: 'Escombros sector universitario' }
  ];
}

/**
 * Calcula la penalización de escombros sobre los KPIs de Movilidad, Medio Ambiente y Sociedad.
 */
export function computeDebrisPenalty(debrisList) {
  const activeCount = debrisList.filter((d) => !d.cleared).length;
  return {
    movilidad: activeCount * 2.5,
    medioAmbiente: activeCount * 1.5,
    sociedad: activeCount * 0.8
  };
}
