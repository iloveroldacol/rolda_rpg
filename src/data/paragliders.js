/**
 * Catálogo oficial de 20 Parapentistas Internacionales (10 Hombres, 10 Mujeres).
 * Nacionalidades estrictamente permitidas (11 países):
 * Canadá, Polonia, Finlandia, Grecia, Emiratos Árabes, Suecia, España, EEUU, Brasil, Inglaterra, Italia.
 * Estilos de vuelo: 'novato' | 'competidor' | 'freeflyer'
 */

export const ALLOWED_PARAGLIDER_NATIONALITIES = [
  { country: 'Canadá', flag: '🇨🇦' },
  { country: 'Polonia', flag: '🇵🇱' },
  { country: 'Finlandia', flag: '🇫🇮' },
  { country: 'Grecia', flag: '🇬🇷' },
  { country: 'Emiratos Árabes', flag: '🇦🇪' },
  { country: 'Suecia', flag: '🇸🇪' },
  { country: 'España', flag: '🇪🇸' },
  { country: 'EEUU', flag: '🇺🇸' },
  { country: 'Brasil', flag: '🇧🇷' },
  { country: 'Inglaterra', flag: '🇬🇧' },
  { country: 'Italia', flag: '🇮🇹' }
];

export const FLIGHT_STYLE_LABELS = {
  novato: 'Novato',
  competidor: 'Competidor',
  freeflyer: 'Freeflyer'
};

const PARAGLIDER_ROSTER = [
  { id: 'pg_01', name: 'Liam Tremblay', gender: 'M', nationality: 'Canadá', flag: '🇨🇦', flightStyle: 'competidor', suit: '#e63946', hair: '#582f0e', influence: 48, x: 1380, y: 385, sector: 'B1' },
  { id: 'pg_02', name: 'Zofia Kowalska', gender: 'F', nationality: 'Polonia', flag: '🇵🇱', flightStyle: 'freeflyer', suit: '#00b4d8', hair: '#d4a373', influence: 46, x: 1470, y: 1590, sector: 'B2' },
  { id: 'pg_03', name: 'Mikko Virtanen', gender: 'M', nationality: 'Finlandia', flag: '🇫🇮', flightStyle: 'novato', suit: '#3a86ff', hair: '#e9c46a', influence: 38, x: 1620, y: 2910, sector: 'B4' },
  { id: 'pg_04', name: 'Eleni Papadopoulos', gender: 'F', nationality: 'Grecia', flag: '🇬🇷', flightStyle: 'competidor', suit: '#8338ec', hair: '#1b1b1b', influence: 50, x: 960, y: 1615, sector: 'A3' },
  { id: 'pg_05', name: 'Tariq Al-Mansoori', gender: 'M', nationality: 'Emiratos Árabes', flag: '🇦🇪', flightStyle: 'competidor', suit: '#fb8500', hair: '#141414', influence: 55, x: 1510, y: 395, sector: 'B1' },
  { id: 'pg_06', name: 'Astrid Lindholm', gender: 'F', nationality: 'Suecia', flag: '🇸🇪', flightStyle: 'freeflyer', suit: '#ffbe0b', hair: '#f4d35e', influence: 45, x: 1410, y: 1625, sector: 'B2' },
  { id: 'pg_07', name: 'Javier Morales', gender: 'M', nationality: 'España', flag: '🇪🇸', flightStyle: 'freeflyer', suit: '#ff006e', hair: '#2b1b17', influence: 47, x: 1680, y: 2925, sector: 'B4' },
  { id: 'pg_08', name: 'Chloe Bennett', gender: 'F', nationality: 'EEUU', flag: '🇺🇸', flightStyle: 'novato', suit: '#38b000', hair: '#bc6c25', influence: 40, x: 1020, y: 1605, sector: 'A3' },
  { id: 'pg_09', name: 'Thiago Oliveira', gender: 'M', nationality: 'Brasil', flag: '🇧🇷', flightStyle: 'freeflyer', suit: '#2a9d8f', hair: '#1b1b1b', influence: 49, x: 1580, y: 380, sector: 'B1' },
  { id: 'pg_10', name: 'Hannah Clarke', gender: 'F', nationality: 'Inglaterra', flag: '🇬🇧', flightStyle: 'competidor', suit: '#d62828', hair: '#7f4f24', influence: 52, x: 1545, y: 1615, sector: 'B2' },
  { id: 'pg_11', name: 'Marco Bellini', gender: 'M', nationality: 'Italia', flag: '🇮🇹', flightStyle: 'competidor', suit: '#0077b6', hair: '#222222', influence: 51, x: 1730, y: 2910, sector: 'B4' },
  { id: 'pg_12', name: 'Amélie Gagnon', gender: 'F', nationality: 'Canadá', flag: '🇨🇦', flightStyle: 'novato', suit: '#f72585', hair: '#6f4e37', influence: 39, x: 1105, y: 1620, sector: 'A3' },
  { id: 'pg_13', name: 'Jakub Nowak', gender: 'M', nationality: 'Polonia', flag: '🇵🇱', flightStyle: 'freeflyer', suit: '#4cc9f0', hair: '#8d5b4c', influence: 44, x: 1430, y: 405, sector: 'B1' },
  { id: 'pg_14', name: 'Aino Korhonen', gender: 'F', nationality: 'Finlandia', flag: '🇫🇮', flightStyle: 'freeflyer', suit: '#7209b7', hair: '#e9d8a6', influence: 45, x: 1610, y: 1610, sector: 'B2' },
  { id: 'pg_15', name: 'Nikos Georgiou', gender: 'M', nationality: 'Grecia', flag: '🇬🇷', flightStyle: 'novato', suit: '#52b788', hair: '#1b1b1b', influence: 37, x: 1640, y: 2890, sector: 'B4' },
  { id: 'pg_16', name: 'Noora Al-Hashimi', gender: 'F', nationality: 'Emiratos Árabes', flag: '🇦🇪', flightStyle: 'competidor', suit: '#f4a261', hair: '#141414', influence: 53, x: 920, y: 1595, sector: 'A3' },
  { id: 'pg_17', name: 'Erik Johansson', gender: 'M', nationality: 'Suecia', flag: '🇸🇪', flightStyle: 'competidor', suit: '#0096c7', hair: '#ddb892', influence: 50, x: 1615, y: 390, sector: 'B1' },
  { id: 'pg_18', name: 'Lucía Serrano', gender: 'F', nationality: 'España', flag: '🇪🇸', flightStyle: 'freeflyer', suit: '#e76f51', hair: '#3b2416', influence: 48, x: 1490, y: 1635, sector: 'B2' },
  { id: 'pg_19', name: 'Noah Parker', gender: 'M', nationality: 'EEUU', flag: '🇺🇸', flightStyle: 'freeflyer', suit: '#2ec4b6', hair: '#5c3d2e', influence: 46, x: 1760, y: 2930, sector: 'B4' },
  { id: 'pg_20', name: 'Giulia Conti', gender: 'F', nationality: 'Italia', flag: '🇮🇹', flightStyle: 'novato', suit: '#ff9f1c', hair: '#2b1b17', influence: 41, x: 1145, y: 1600, sector: 'A3' }
];

function buildParagliderDialogues(p) {
  const styleLabel = FLIGHT_STYLE_LABELS[p.flightStyle] || p.flightStyle;
  const header = `[${p.flag} ${p.nationality} • Parapentista ${styleLabel} (${p.gender === 'M' ? 'Hombre' : 'Mujer'})]`;

  if (p.flightStyle === 'competidor') {
    return [
      {
        id: `${p.id}_all`,
        conditions: {},
        text: `${header} ¡Hola Luci! Soy ${p.name} de ${p.nationality}. Vine a las mangas oficiales en el Voladero Aguapanela, pero me preocupa el orden administrativo del campeonato: necesitamos logística puntual, zonas tranquilas para descansar bien antes de cada manga, comida saludable y —algo urgente— menús bilingües y personal bilingüe en restaurantes y hoteles.`,
        options: [
          {
            id: `${p.id}_buena`,
            label: 'Impulsar orden administrativo en Aguapanela, horarios de descanso nocturno, menús saludables bilingües y capacitación de personal en inglés',
            conditions: {},
            kpiDelta: { turismo: 8, economia: 7, educacion: 5, movilidad: 4 },
            setFlags: [`pg_comp_orden_${p.id}`, 'servicio_bilingue_impulsado', 'turismo_competitivo_activo'],
            reply: '¡Exacto! Con buena logística, buen descanso, alimentación sana y atención bilingüe, Roldanillo será sede mundial impecable.',
            socialPosts: [
              { author: `${p.name} ${p.flag}`, tag: 'Competencia & Orden', text: `¡Gran paso en Roldanillo! Mejor logística en Aguapanela, comida saludable y menús bilingües para las mangas.` },
              { author: 'Don Álvaro', tag: 'Turismo Aventura', text: `¡Así se organiza un campeonato de altura, ${p.name}! Todo el pueblo se beneficia.` }
            ]
          },
          {
            id: `${p.id}_media`,
            label: 'Organizar solo el transporte a las mangas sin mejorar los menús bilingües ni las opciones de comida saludable',
            conditions: {},
            kpiDelta: { turismo: 2, movilidad: 2 },
            setFlags: [`pg_parcial_${p.id}`],
            reply: 'Ayuda un poco (~40% de respaldo), pero sin menús bilingües ni buena nutrición los competidores seguimos batallando cada noche.',
            socialPosts: [
              { author: `${p.name} ${p.flag}`, tag: 'Apoyo Parcial (40%)', text: 'Transporte funcional al Voladero Aguapanela, pero aún faltan menús y atención bilingüe.' }
            ]
          },
          {
            id: `${p.id}_mala`,
            label: 'Mantener el desorden administrativo, fiestas ruidosas hasta madrugada y cero servicio bilingüe para los competidores',
            conditions: {},
            kpiDelta: { turismo: -7, economia: -5, sociedad: -4 },
            setFlags: [`pg_impopular_${p.id}`],
            reply: 'El 70% de los pilotos y anfitriones está en desacuerdo: sin descanso, orden ni atención bilingüe los campeonatos se irán a otro país.',
            socialPosts: [
              { author: 'Don Álvaro', tag: 'Desacuerdo (70%)', text: 'El 70% de Rolda exige mejor organización administrativa y atención bilingüe en temporada de competencias.' }
            ]
          }
        ]
      }
    ];
  }

  if (p.flightStyle === 'freeflyer') {
    return [
      {
        id: `${p.id}_all`,
        conditions: {},
        text: `${header} ¡Hola Luci! Soy ${p.name} (${p.nationality}), piloto freeflyer. Además de volar libre desde el Voladero Aguapanela, me encanta hacer turismo local y regional: probar gastronomía, visitar el Museo Rayo, fincas cafeteras y actividades distintas al vuelo. ¡Solo hace mucha falta atención al cliente bilingüe y cartas en inglés!`,
        options: [
          {
            id: `${p.id}_buena`,
            label: 'Crear rutas de turismo regional para freeflyers (Museo Rayo, café, senderismo, cultura) con guías y menús bilingües en todo Roldanillo',
            conditions: {},
            kpiDelta: { turismo: 9, economia: 7, sociedad: 5, medioAmbiente: 4 },
            setFlags: [`pg_free_turismo_${p.id}`, 'freeflyers_integrados', 'servicio_bilingue_impulsado'],
            reply: '¡Maravilloso! Así los freeflyers nos quedamos más semanas explorando el Valle y recomendando Roldanillo al mundo.',
            socialPosts: [
              { author: `${p.name} ${p.flag}`, tag: 'Turismo Regional', text: `¡Roldanillo es mucho más que volar! Arte, café, naturaleza y ahora mejores servicios bilingües para freeflyers.` },
              { author: 'Don Álvaro', tag: 'Parque Poetas', text: `¡Al fin se incluye a los freeflyers con turismo local y regional de calidad!` }
            ]
          },
          {
            id: `${p.id}_media`,
            label: 'Entregar solo un folleto en español del pueblo sin actividades regionales ni personal bilingüe',
            conditions: {},
            kpiDelta: { turismo: 2, economia: 1 },
            setFlags: [`pg_basico_${p.id}`],
            reply: 'Algo sirve (~40% de acogida), pero sin personal bilingüe ni planes fuera del vuelo cuesta aprovechar la región.',
            socialPosts: [
              { author: `${p.name} ${p.flag}`, tag: 'Apoyo Parcial (40%)', text: 'Me encanta el Valle, pero todavía hace falta servicio bilingüe para disfrutar más actividades locales.' }
            ]
          },
          {
            id: `${p.id}_mala`,
            label: 'Ignorar a los freeflyers, no ofrecer turismo local ni capacitar a nadie en atención bilingüe',
            conditions: {},
            kpiDelta: { turismo: -7, economia: -5, sociedad: -5 },
            setFlags: [`pg_excluido_${p.id}`],
            reply: 'El 70% de comerciantes y vecinos rechaza descuidar a los freeflyers: ellos dejan gran derrama económica todo el año.',
            socialPosts: [
              { author: 'Don Álvaro', tag: 'Desacuerdo (70%)', text: 'El 70% de Rolda está en desacuerdo con dejar sin oferta turística ni bilingüismo a los freeflyers.' }
            ]
          }
        ]
      }
    ];
  }

  // Estilo 'novato'
  return [
    {
      id: `${p.id}_all`,
      conditions: {},
      text: `${header} ¡Hola Luci! Soy ${p.name} de ${p.nationality}. Estoy empezando como piloto novato en el Voladero Aguapanela; me encantaría tener instrucciones claras en inglés, menús bilingües y acompañamiento para volar seguro y conocer el pueblo.`,
      options: [
        {
          id: `${p.id}_buena`,
          label: 'Conectarle con instructores locales bilingües, señalización clara en Aguapanela y guía bilingüe de comercios y restaurantes',
          conditions: {},
          kpiDelta: { educacion: 7, turismo: 7, resiliencia: 5, sociedad: 4 },
          setFlags: [`pg_escuela_${p.id}`, 'servicio_bilingue_impulsado'],
          reply: '¡Qué alivio encontrar instrucción y atención bilingüe! Me siento seguro aprendiendo en Roldanillo.',
          socialPosts: [
            { author: `${p.name} ${p.flag}`, tag: 'Respaldo Mayoritario', text: `Aprendiendo a volar en el Voladero Aguapanela con guías bilingües y la mejor hospitalidad.` }
          ]
        },
        {
          id: `${p.id}_media`,
          label: 'Darle solo indicaciones rápidas en español sin cartas ni atención bilingüe',
          conditions: {},
          kpiDelta: { educacion: 2, turismo: 1 },
          setFlags: [`pg_folleto_${p.id}`],
          reply: 'Se logra entender lo mínimo (~40%), pero la barrera del idioma en menús y atención complica bastante.',
          socialPosts: [
            { author: `${p.name} ${p.flag}`, tag: 'Apoyo Parcial (40%)', text: 'Gente muy amable en Rolda, aunque hace falta personal bilingüe para pilotos nuevos.' }
          ]
        },
        {
          id: `${p.id}_mala`,
          label: 'Dejar que despegue en Aguapanela sin revisión, sin traductor y sin advertirle sobre cables ni vientos fuertes',
          conditions: {},
          kpiDelta: { resiliencia: -7, turismo: -6, educacion: -4 },
          setFlags: [`pg_riesgo_${p.id}`],
          reply: 'El 70% de la comunidad y clubes de vuelo rechazan poner en riesgo la seguridad de los novatos.',
          socialPosts: [
            { author: 'Doctor San Antonio', tag: 'Desacuerdo (70%)', text: 'El 70% de los líderes exige acompañamiento bilingüe y seguro para pilotos novatos en Aguapanela.' }
          ]
        }
      ]
    }
  ];
}

export function createAllParagliderProfiles() {
  return PARAGLIDER_ROSTER.map((p) => ({
    id: p.id,
    name: p.name,
    role: `Parapentista ${FLIGHT_STYLE_LABELS[p.flightStyle]} — ${p.flag} ${p.nationality}`,
    gender: p.gender,
    nationality: p.nationality,
    flag: p.flag,
    flightStyle: p.flightStyle,
    sector: 'turismo',
    sectorCode: p.sector,
    influence: p.influence,
    worldId: 'rolda_centro',
    x: p.x,
    y: p.y,
    shirt: p.suit,
    hair: p.hair,
    behavior: 'roam_slow',
    roaming: true,
    speed: 22,
    isParaglider: true,
    met: false,
    resolved: false,
    socialPostPre: `${p.flag} Volando en el Voladero Aguapanela como ${FLIGHT_STYLE_LABELS[p.flightStyle]}.`,
    socialPostPost: `${p.flag} Apoyando el turismo bilingüe y la resiliencia de Roldanillo.`,
    dialogues: buildParagliderDialogues(p)
  }));
}

/**
 * Selecciona los parapentistas activos según la temporada, garantizando SIEMPRE ambos sexos (M y F):
 * - Temporada baja (calm/school/december): 2 pilotos (1 Hombre + 1 Mujer)
 * - Temporada media (august): 4 pilotos (2 Hombres + 2 Mujeres)
 * - Temporada alta (paragliding Ene–Mar): 20 pilotos (10 Hombres + 10 Mujeres)
 */
export function selectSeasonalParagliders(allParagliders, season) {
  const count = season === 'paragliding' ? 20 : season === 'august' ? 4 : 2;
  const men = allParagliders.filter((p) => p.gender === 'M');
  const women = allParagliders.filter((p) => p.gender === 'F');
  const half = Math.ceil(count / 2);
  const selected = [];
  for (let i = 0; i < half; i++) {
    if (men[i] && selected.length < count) selected.push(men[i]);
    if (women[i] && selected.length < count) selected.push(women[i]);
  }
  return selected;
}
