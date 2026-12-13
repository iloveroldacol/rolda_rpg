export function createMysteries() {
  return [
    {
      id: 'misterio_cementerio',
      name: 'Misterio de la Cripta de los Poetas',
      location: 'Cementerio Municipal (Sector D3)',
      x: 2540,
      y: 1940,
      w: 42,
      h: 42,
      solved: false,
      riddle: 'En la losa más antigua de mármol negro hay grabado un verso de Carlos Villafañe: "Bajo la sombra del Samán descansa el verso que renace en el viento".',
      solutionReward: {
        title: '📜 Archivo Poético Fundacional de Roldanillo',
        desc: '¡Has descifrado la inscripción funeraria! Revela la historia de los pioneros de Rolda.',
        kpiDelta: { educacion: 12, sociedad: 10, resiliencia: 8 }
      }
    },
    {
      id: 'misterio_tunel_ermita',
      name: 'Misterio del Túnel de La Ermita al Obelisco',
      location: 'Atrio de La Ermita (Sector B1)',
      x: 1460,
      y: 430,
      w: 42,
      h: 42,
      solved: false,
      riddle: 'Una aldaba de hierro forjado con forma de espiga revela una trampilla hacia el túnel colonial que conecta La Ermita con el Parque de los Poetas.',
      solutionReward: {
        title: '🗝️ Manuscrito Colonial de 1782 y Atajo del Peregrino',
        desc: '¡Encontraste la ruta subterránea secreta que protegía al pueblo durante los terremotos!',
        kpiDelta: { resiliencia: 14, turismo: 12, sociedad: 8 }
      }
    }
  ];
}
