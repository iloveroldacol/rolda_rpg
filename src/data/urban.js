export function createUrbanDecorations() {
  return [
    // --- FAROLAS ORNAMENTALES COLONIALES (Hierro forjado con luz cálida, SIN cables ni postes de tendido) ---
    { id: 'lantern_1', type: 'colonial_lantern', x: 840, y: 840, h: 42 },
    { id: 'lantern_2', type: 'colonial_lantern', x: 1200, y: 840, h: 42 },
    { id: 'lantern_3', type: 'colonial_lantern', x: 1800, y: 840, h: 42 },
    { id: 'lantern_4', type: 'colonial_lantern', x: 2300, y: 840, h: 42 },

    { id: 'lantern_5', type: 'colonial_lantern', x: 840, y: 1260, h: 42 },
    { id: 'lantern_6', type: 'colonial_lantern', x: 1200, y: 1260, h: 42 },
    { id: 'lantern_7', type: 'colonial_lantern', x: 1800, y: 1260, h: 42 },
    { id: 'lantern_8', type: 'colonial_lantern', x: 2300, y: 1260, h: 42 },

    { id: 'lantern_9', type: 'colonial_lantern', x: 840, y: 1680, h: 42 },
    { id: 'lantern_10', type: 'colonial_lantern', x: 1200, y: 1680, h: 42 },
    { id: 'lantern_11', type: 'colonial_lantern', x: 1800, y: 1680, h: 42 },
    { id: 'lantern_12', type: 'colonial_lantern', x: 2300, y: 1680, h: 42 },

    { id: 'lantern_13', type: 'colonial_lantern', x: 1200, y: 2560, h: 42 },
    { id: 'lantern_14', type: 'colonial_lantern', x: 1800, y: 2560, h: 42 },

    // --- FUENTES DE PIEDRA DE PARQUE ---
    { id: 'fountain_1', type: 'fountain', x: 1465, y: 1490, r: 24, label: 'Fuente Central de Piedra' },
    { id: 'fountain_2', type: 'fountain', x: 2580, y: 1490, r: 22, label: 'Fuente Plaza Cultural' },

    // --- ÁRBOLES URBANOS, SAMANES Y GUAYACANES AMARILLOS ---
    { id: 'tree_1', type: 'urban_tree', treeKind: 'saman', x: 1320, y: 1410, r: 28 },
    { id: 'tree_2', type: 'urban_tree', treeKind: 'guayacan', x: 1585, y: 1410, r: 26 },
    { id: 'tree_3', type: 'urban_tree', treeKind: 'saman', x: 1330, y: 2710, r: 28 },
    { id: 'tree_4', type: 'urban_tree', treeKind: 'guayacan', x: 1580, y: 2710, r: 26 },
    { id: 'tree_5', type: 'urban_tree', treeKind: 'saman', x: 860, y: 1390, r: 24 },
    { id: 'tree_6', type: 'urban_tree', treeKind: 'guayacan', x: 1940, y: 1390, r: 24 },
    { id: 'tree_7', type: 'urban_tree', treeKind: 'saman', x: 1330, y: 640, r: 24 },
    { id: 'tree_8', type: 'urban_tree', treeKind: 'guayacan', x: 1560, y: 640, r: 24 },

    // --- BANCAS DE MADERA CON BRAZOS DE HIERRO FORJADO ---
    { id: 'bench_1', type: 'bench', x: 1380, y: 1540, w: 34, h: 14 },
    { id: 'bench_2', type: 'bench', x: 1540, y: 1540, w: 34, h: 14 },
    { id: 'bench_3', type: 'bench', x: 1380, y: 2830, w: 34, h: 14 },
    { id: 'bench_4', type: 'bench', x: 1530, y: 2830, w: 34, h: 14 },
    { id: 'bench_5', type: 'bench', x: 2460, y: 1530, w: 34, h: 14 },
    { id: 'bench_6', type: 'bench', x: 2680, y: 1530, w: 34, h: 14 },

    // --- MACETAS DE BARRO CON VERANERAS Y FLORES VIBRANTES ---
    { id: 'pot_1', type: 'flower_pot', x: 1340, y: 1380, flowerColor: '#ff006e' },
    { id: 'pot_2', type: 'flower_pot', x: 1575, y: 1380, flowerColor: '#ffbe0b' },
    { id: 'pot_3', type: 'flower_pot', x: 1340, y: 2680, flowerColor: '#ff006e' },
    { id: 'pot_4', type: 'flower_pot', x: 1575, y: 2680, flowerColor: '#8338ec' },
    { id: 'pot_5', type: 'flower_pot', x: 1610, y: 2715, flowerColor: '#ffbe0b' },
    { id: 'pot_6', type: 'flower_pot', x: 1760, y: 2715, flowerColor: '#ff006e' },
    { id: 'pot_7', type: 'flower_pot', x: 890, y: 1010, flowerColor: '#e63946' },
    { id: 'pot_8', type: 'flower_pot', x: 1120, y: 1010, flowerColor: '#ffbe0b' }
  ];
}
