/**
 * ROLDA RPG2D — Registro Canónico de NPCs, Brigada Juvenil, Parapentistas y Animales
 * Cada NPC ciudadano cuenta con 3 opciones de gestión con impacto diferenciado en KPIs y consenso social:
 *  1) Opción Buena (respaldo mayoritario ~85%): mayor aumento de KPIs y apoyo amplio en RoldaNet.
 *  2) Opción Media (respaldo moderado ~40%): aumento leve de KPIs y opiniones divididas.
 *  3) Opción Impopular (70% de los NPCs en desacuerdo): sin aumento o reducción de KPIs y fuerte rechazo comunitario.
 */

import { createAllParagliderProfiles } from './paragliders.js';

export function createTownNpcRegistry() {
  return [
    {
      id: 'don_alvaro',
      name: 'Don Álvaro',
      role: 'Campesino y Líder Comunitario del Parque de los Poetas',
      gender: 'M',
      influence: 64,
      worldId: 'rolda_centro',
      sectorCode: 'B4',
      x: 1440,
      y: 2925,
      shirt: '#bc6c25',
      hair: '#dee2e6',
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'Recorriendo en mi Toyota FJ40 rojo entre el Voladero Aguapanela y el Parque de los Poetas.',
      socialPostPost: 'El turismo de aventura necesita integrar tanto a competidores como a los freeflyers que visitan Rolda.',
      dialogues: [
        {
          id: 'alvaro_pre',
          conditions: { phase: 'pre_quake' },
          text: '[Líder Comunitario] ¡Hola Luci! Aquí en el Obelisco veo pasar a muchos pilotos. Es clave invertir en el negocio del turismo de aventura para competidores y también para los freeflyers, porque a estos últimos casi no los tienen en cuenta en los eventos oficiales y ellos mueven mucho el pueblo.',
          options: [
            {
              id: 'alv_pre_buena',
              label: 'Impulsar una estrategia de turismo de aventura inclusiva que acoja a competidores y freeflyers por igual',
              conditions: {},
              kpiDelta: { turismo: 7, economia: 6, sociedad: 5 },
              setFlags: ['alvaro_turismo_inclusivo'],
              reply: '¡Eso es visión, Luci! Cuando incluimos a los freeflyers, ganan los hostales, el campo y los guías.',
              socialPosts: [
                { author: 'Don Álvaro', tag: 'Turismo Aventura', text: 'Gran consenso comunitario: Roldanillo abre espacios y rutas oficiales también para pilotos freeflyers.' },
                { author: 'Felipe (Comerciante Tech)', tag: 'Comercio Local', text: '¡Excelente! Los freeflyers se quedan más semanas y consumen en todo el comercio local.' }
              ]
            },
            {
              id: 'alv_pre_media',
              label: 'Apoyar solo los campeonatos grandes de competidores y dejar a los freeflyers sin programación',
              conditions: {},
              kpiDelta: { turismo: 2, economia: 2 },
              setFlags: ['alvaro_solo_competidores'],
              reply: 'Sirve un poco en temporada alta, aunque solo cerca del 40% de la gente queda conforme dejando por fuera a los freeflyers.',
              socialPosts: [
                { author: 'Don Álvaro', tag: 'Opinión Dividida (40%)', text: 'Apoyo parcial (~40%): se benefician los campeonatos, pero muchos lamentan olvidar a los freeflyers.' }
              ]
            },
            {
              id: 'alv_pre_mala',
              label: 'Cobrar peajes excesivos al Voladero Aguapanela sin invertir en servicios ni acogida a pilotos',
              conditions: {},
              kpiDelta: { turismo: -7, economia: -5, sociedad: -4 },
              setFlags: ['alvaro_tarifas_impopulares'],
              reply: '¡Qué error! El 70% de los vecinos y comerciantes se oponen porque espanta el turismo de aventura.',
              socialPosts: [
                { author: 'Don Álvaro', tag: 'Rechazo (70%)', text: 'El 70% de los líderes y vecinos rechazan medidas que alejan a competidores y freeflyers de Rolda.' },
                { author: 'Doña Rosa (Barrendera)', tag: 'Comunidad', text: 'Así se quedan vacíos el Hostal Blanco y los restaurantes del parque.' }
              ]
            }
          ]
        },
        {
          id: 'alvaro_post',
          conditions: { phase: ['emergency', 'reconstruction', 'recovered'] },
          text: '[Líder Comunitario] Tras el terremoto debemos reactivar el turismo de aventura con inteligencia: respaldar tanto a los competidores como a los freeflyers —que suelen ser poco tenidos en cuenta— y conectarlos con el campo y el Obelisco. ¿Qué decidimos?',
          options: [
            {
              id: 'alv_post_buena',
              label: 'Crear circuito comunitario de turismo aventura (competidores + freeflyers), rutas seguras al Voladero y minga campesina',
              conditions: {},
              kpiDelta: { turismo: 9, economia: 8, sociedad: 6, movilidad: 6 },
              setFlags: ['alvaro_minga_activa', 'turismo_inclusivo_post'],
              reply: '¡Cuenta con mi FJ40 y con toda la comunidad! Competidores, freeflyers y campesinos reactivaremos Rolda.',
              socialPosts: [
                { author: 'Don Álvaro', tag: 'Respaldo Mayoritario', text: '¡Alianza histórica en Rolda! Turismo de aventura inclusivo para competidores y freeflyers impulsa la recuperación.' },
                { author: 'Doña Lucía (Granjera)', tag: 'Campo Rolda', text: '¡Apoyo total! Más visitantes significan más ventas directas para nuestras granjas.' }
              ]
            },
            {
              id: 'alv_post_media',
              label: 'Habilitar únicamente transporte para competidores registrados sin crear espacios para freeflyers ni veredas',
              conditions: {},
              kpiDelta: { turismo: 3, economia: 2 },
              setFlags: ['alvaro_medida_parcial'],
              reply: 'Ayuda un poco, pero apenas un 40% de los vecinos respalda una salida tan limitada.',
              socialPosts: [
                { author: 'Don Álvaro', tag: 'Apoyo Parcial (40%)', text: 'Medida moderada: cerca del 40% la respalda, pero los freeflyers y pequeños comercios piden ser incluidos.' }
              ]
            },
            {
              id: 'alv_post_mala',
              label: 'Cerrar indefinidamente el turismo de aventura y prohibir el paso de freeflyers por el Parque de los Poetas',
              conditions: {},
              kpiDelta: { turismo: -9, economia: -7, empleo: -5 },
              setFlags: ['alvaro_cierre_impopular'],
              reply: 'El 70% de los pobladores está en desacuerdo: frenar el turismo de aventura agrava la crisis económica.',
              socialPosts: [
                { author: 'Don Álvaro', tag: 'Desacuerdo (70%)', text: 'Fuerte malestar: el 70% de los NPCs y familias rechazan cerrar el turismo de aventura en Roldanillo.' },
                { author: 'Felipe (Comerciante Tech)', tag: 'Economía', text: 'Sin competidores ni freeflyers se pierden empleos clave en hostales y comercio.' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'alcalde',
      name: 'Alcalde Municipal',
      role: 'Alcalde Municipal de Rolda',
      gender: 'M',
      influence: 90,
      worldId: 'rolda_centro',
      sectorCode: 'C2',
      x: 1620,
      y: 1200,
      shirt: '#1b263b',
      hair: '#343a40',
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'Trabajando desde la Alcaldía Municipal por el desarrollo y la gestión pública de Roldanillo.',
      socialPostPost: 'Activado el Comité de Gestión del Riesgo en la Alcaldía Municipal tras el terremoto de 7.5.',
      dialogues: [
        {
          id: 'alcalde_pre',
          conditions: { phase: 'pre_quake' },
          text: '[Alcalde Municipal] Bienvenida a Roldanillo, Luci. Desde la Alcaldía definimos las prioridades de inversión y gestión del riesgo del municipio. ¿Qué línea de gobierno recomiendas fortalecer?',
          options: [
            {
              id: 'alc_pre_buena',
              label: 'Invertir en planes preventivos sismorresistentes, sensores y participación ciudadana abierta',
              conditions: {},
              kpiDelta: { resiliencia: 7, sociedad: 6, educacion: 4 },
              setFlags: ['alcalde_prevencion_activa'],
              reply: '¡Excelente visión! La gran mayoría de líderes comunitarios y técnicos respaldan la prevención real.',
              socialPosts: [
                { author: 'Alcaldía Municipal', tag: 'Respaldo Mayoritario', text: 'Roldanillo adopta agenda preventiva de resiliencia con amplio respaldo ciudadano.' },
                { author: 'María (Docente y Consultora)', tag: 'Ingeniería', text: 'Aplaudimos que la Alcaldía escuche criterios técnicos preventivos.' }
              ]
            },
            {
              id: 'alc_pre_media',
              label: 'Hacer campañas publicitarias breves y arreglos menores en algunas esquinas',
              conditions: {},
              kpiDelta: { turismo: 2, sociedad: 1 },
              setFlags: ['alcalde_pre_parcial'],
              reply: 'Es una salida tibia que convence aproximadamente al 40% de los habitantes.',
              socialPosts: [
                { author: 'Alcaldía Municipal', tag: 'Apoyo Parcial (40%)', text: 'La comunidad se divide (~40% de apoyo): valoran la difusión, pero piden obras de fondo.' }
              ]
            },
            {
              id: 'alc_pre_mala',
              label: 'Recortar presupuesto de gestión del riesgo para destinarlo solo a eventos protocolarios',
              conditions: {},
              kpiDelta: { resiliencia: -6, sociedad: -5 },
              setFlags: ['alcalde_recorte_riesgo'],
              reply: 'El 70% de la comunidad y los organismos de socorro rechazan descuidar la gestión del riesgo.',
              socialPosts: [
                { author: 'Doctor San Antonio', tag: 'Desacuerdo (70%)', text: 'El 70% de los líderes expresan desacuerdo con recortar prevención en una zona sísmica.' }
              ]
            }
          ]
        },
        {
          id: 'alcalde_post',
          conditions: { phase: ['emergency', 'reconstruction', 'recovered'] },
          text: '[Alcalde Municipal] El terremoto de 7.5 y las réplicas exigen decisiones inmediatas sobre los recursos públicos de Rolda. ¿Cuál debe ser la estrategia oficial de la Alcaldía?',
          options: [
            {
              id: 'alc_post_buena',
              label: 'Realizar un diagnóstico intensivo de los daños estructurales y el censo de damnificados para solicitar ayuda nacional e internacional',
              conditions: {},
              kpiDelta: { resiliencia: 10, sociedad: 8, economia: 7, educacion: 6, movilidad: 5 },
              setFlags: ['alcalde_diagnostico_ayuda', 'presupuesto_aprobado'],
              reply: '¡Decisión responsable y transparente! Con cifras reales obtendremos ayuda nacional e internacional con el respaldo de todo el pueblo.',
              socialPosts: [
                { author: 'Alcaldía Municipal', tag: 'Respaldo Mayoritario', text: 'Iniciado diagnóstico técnico intensivo y censo de damnificados para gestionar cooperación nacional e internacional.' },
                { author: 'María (Docente y Consultora)', tag: 'Ingeniería', text: '¡Gran acierto! El diagnóstico técnico riguroso abre las puertas a recursos reales de reconstrucción.' },
                { author: 'Doctor San Antonio', tag: 'Salud Pública', text: 'Respaldamos totalmente esta medida: priorizar a los damnificados salva vidas.' }
              ]
            },
            {
              id: 'alc_post_media',
              label: 'Mejorar las vías principales y otorgar subsidios temporales a los comercios afectados',
              conditions: {},
              kpiDelta: { movilidad: 3, economia: 3 },
              setFlags: ['alcalde_subsidios_vias'],
              reply: 'Es un alivio parcial que respalda cerca del 40% de la población, aunque varios barrios sienten que faltó un diagnóstico integral.',
              socialPosts: [
                { author: 'Alcaldía Municipal', tag: 'Apoyo Parcial (40%)', text: 'Anunciados subsidios a comercios y bacheo de vías. El 40% apoya la medida, mientras otros piden atención estructural.' },
                { author: 'Felipe (Comerciante Tech)', tag: 'Comercio', text: 'Los subsidios ayudan al comercio, pero aún necesitamos censo real de viviendas dañadas.' }
              ]
            },
            {
              id: 'alc_post_mala',
              label: 'Invertir los recursos en maquillar fachadas y embellecer superficialmente la imagen del centro sin atender las fallas de fondo',
              conditions: {},
              kpiDelta: { resiliencia: -9, sociedad: -8, turismo: -2 },
              setFlags: ['alcalde_fachadas_impopular'],
              reply: 'Decisión muy impopular: el 70% de los vecinos y líderes municipales manifiestan abierto desacuerdo por ocultar los daños reales.',
              socialPosts: [
                { author: 'Doña Rosa (Barrendera)', tag: 'Desacuerdo (70%)', text: '¡Indignación en Rolda! El 70% de los ciudadanos rechaza gastar dinero en maquillar fachadas mientras hay edificios fracturados.' },
                { author: 'María (Docente y Consultora)', tag: 'Alerta Técnica', text: 'Pintar muros agrietados no resiste réplicas. Urge rectificar esta decisión.' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'doctor',
      name: 'Doctor San Antonio',
      role: 'Médico de Salud Pública (Hospital San Antonio)',
      gender: 'M',
      influence: 76,
      worldId: 'rolda_centro',
      sectorCode: 'C2',
      x: 1620,
      y: 1005,
      shirt: '#ffffff',
      hair: '#2b2d42',
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'Promoviendo prevención, vacunación y salud comunitaria desde el Hospital San Antonio.',
      socialPostPost: 'Triaje activo en el Hospital San Antonio: necesitamos agua segura, brigadas y atención mental.',
      dialogues: [
        {
          id: 'doctor_all',
          conditions: {},
          text: '[Médico de Salud Pública] Luci, en el Hospital San Antonio debemos organizar la respuesta sanitaria para toda la población, incluidos niños y adultos mayores. ¿Qué plan priorizamos?',
          options: [
            {
              id: 'doc_buena',
              label: 'Desplegar brigadas médicas barriales, puntos de agua segura, salud mental y apoyo directo al Ancianato y Jardín Infantil',
              conditions: {},
              kpiDelta: { resiliencia: 9, sociedad: 8, medioAmbiente: 6, educacion: 4 },
              setFlags: ['doctor_red_salud'],
              reply: '¡Excelente plan! La gran mayoría de familias y líderes respaldan una salud pública preventiva y cercana.',
              socialPosts: [
                { author: 'Doctor San Antonio', tag: 'Respaldo Mayoritario', text: 'Brigadas de salud y agua segura recorren todos los sectores de Rolda con apoyo comunitario.' },
                { author: 'Don Ernesto (Anciano Sabio)', tag: 'Adulto Mayor', text: 'Gracias al Doctor y a Luci por cuidar especialmente al Hogar San José.' }
              ]
            },
            {
              id: 'doc_media',
              label: 'Atender solo consultas básicas en la entrada del hospital sin salir a los barrios ni veredas',
              conditions: {},
              kpiDelta: { resiliencia: 3, sociedad: 2 },
              setFlags: ['doctor_atencion_basica'],
              reply: 'Resuelve casos leves y tiene alrededor de un 40% de respaldo, pero las zonas rurales quedan desatendidas.',
              socialPosts: [
                { author: 'Doctor San Antonio', tag: 'Apoyo Parcial (40%)', text: 'Atención limitada a la sede central: el 40% la ve práctica, pero veredas y abuelos piden brigadas móviles.' }
              ]
            },
            {
              id: 'doc_mala',
              label: 'Restringir la atención a urgencias privadas de pago y suspender la prevención comunitaria',
              conditions: {},
              kpiDelta: { resiliencia: -8, sociedad: -8, economia: -3 },
              setFlags: ['doctor_medida_impopular'],
              reply: 'El 70% de los ciudadanos y líderes rechaza tajantemente restringir el acceso solidario a la salud.',
              socialPosts: [
                { author: 'Doña Lucía (Granjera)', tag: 'Desacuerdo (70%)', text: 'El 70% de Roldanillo rechaza cualquier barrera económica en el Hospital San Antonio.' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'felipe',
      name: 'Felipe (Comerciante Tech)',
      role: 'Comerciante y Experto en Tecnología de Rolda',
      gender: 'M',
      influence: 74,
      worldId: 'rolda_centro',
      sectorCode: 'B4',
      x: 1420,
      y: 2808,
      shirt: '#457b9d',
      hair: '#1b1b1b',
      glasses: true,
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'Impulsando el comercio digital, energías limpias y conectividad local en Roldanillo.',
      socialPostPost: 'Necesitamos reactivar el comercio y mantener comunicados a vecinos y visitantes.',
      dialogues: [
        {
          id: 'felipe_all',
          conditions: {},
          text: '[Comerciante y Experto Tech] ¡Hola Luci! Muchos negocios locales necesitan tecnología y energía confiable para no cerrar ni quedar incomunicados. ¿Qué solución impulsamos?',
          options: [
            {
              id: 'fel_buena',
              label: 'Instalar red comunitaria de energía solar, Wi-Fi abierto de alertas y directorio digital gratuito para comercios locales',
              conditions: {},
              kpiDelta: { economia: 8, empleo: 7, resiliencia: 6, medioAmbiente: 5 },
              setFlags: ['red_solar_felipe'],
              reply: '¡Brillante! Casi todo el comercio y los vecinos respaldan esta red limpia y abierta.',
              socialPosts: [
                { author: 'Felipe (Comerciante Tech)', tag: 'Respaldo Mayoritario', text: 'Puntos solares de carga, alertas sísmicas y vitrina digital impulsan al comercio local.' },
                { author: 'Don Álvaro', tag: 'Turismo', text: '¡Buenísimo Felipe! Ahora los pilotos y turistas encuentran rápido los servicios del pueblo.' }
              ]
            },
            {
              id: 'fel_media',
              label: 'Ofrecer internet solo en dos cafés céntricos con tarifa preferencial',
              conditions: {},
              kpiDelta: { economia: 3, empleo: 1 },
              setFlags: ['felipe_cobertura_parcial'],
              reply: 'Ayuda a un grupo pequeño; alrededor del 40% lo respalda, pero los barrios periféricos quedan sin señal.',
              socialPosts: [
                { author: 'Felipe (Comerciante Tech)', tag: 'Apoyo Parcial (40%)', text: 'Conectividad limitada al parque central: el 40% la aprovecha, el resto sigue esperando cobertura.' }
              ]
            },
            {
              id: 'fel_mala',
              label: 'Importar productos externos baratos desplazando a los artesanos y tiendas tradicionales de Rolda',
              conditions: {},
              kpiDelta: { economia: -6, empleo: -7, sociedad: -5 },
              setFlags: ['felipe_importacion_impopular'],
              reply: 'El 70% de los pobladores y tenderos se opone porque golpea el empleo y el comercio local.',
              socialPosts: [
                { author: 'Doña Lucía (Granjera)', tag: 'Desacuerdo (70%)', text: 'El 70% de la comunidad rechaza desplazar la producción y el comercio propio de Roldanillo.' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'maria',
      name: 'María (Docente y Consultora)',
      role: 'Docente Universitaria y Consultora en Ingeniería y Proyectos',
      gender: 'F',
      influence: 80,
      worldId: 'rolda_centro',
      sectorCode: 'A3',
      x: 1120,
      y: 1620,
      shirt: '#9b5de5',
      hair: '#3d2616',
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'Formando profesionales en ingeniería sismorresistente y gestión comunitaria.',
      socialPostPost: 'La Universidad (Edificio Nuevo y Edificio Republicano) y el patrimonio requieren criterio técnico serio.',
      dialogues: [
        {
          id: 'maria_all',
          conditions: {},
          text: '[Docente e Ingeniera] Luci, los dos edificios de la Universidad —especialmente el antiguo Edificio Republicano— y los templos necesitan intervención técnica bien planeada. ¿Cómo procedemos?',
          options: [
            {
              id: 'mar_buena',
              label: 'Crear laboratorio ciudadano de ingeniería sismorresistente y restaurar a profundidad el Edificio Republicano con estudiantes y maestros de obra',
              conditions: {},
              kpiDelta: { educacion: 9, resiliencia: 8, empleo: 6, sociedad: 5 },
              setFlags: ['peritaje_maria_activo', 'laboratorio_resiliencia'],
              reply: '¡Extraordinaria propuesta! Estudiantes, docentes y constructores respaldan masivamente este enfoque.',
              socialPosts: [
                { author: 'María (Docente y Consultora)', tag: 'Respaldo Mayoritario', text: 'Estudiantes y maestros de obra lideran la restauración profunda del Edificio Republicano.' },
                { author: 'Alcalde Municipal', tag: 'Academia', text: 'Valoramos el rigor técnico de la Universidad en beneficio de todo Roldanillo.' }
              ]
            },
            {
              id: 'mar_media',
              label: 'Dictar solo clases virtuales temporales sin intervenir todavía los edificios universitarios',
              conditions: {},
              kpiDelta: { educacion: 3, resiliencia: 1 },
              setFlags: ['maria_virtual_parcial'],
              reply: 'Mantiene algunas clases activas y cuenta con cerca del 40% de apoyo, pero no resuelve el daño físico.',
              socialPosts: [
                { author: 'María (Docente y Consultora)', tag: 'Apoyo Parcial (40%)', text: 'Clases virtuales temporales: 40% conforme, mientras estudiantes piden recuperar sus aulas pronto.' }
              ]
            },
            {
              id: 'mar_mala',
              label: 'Demoler el histórico Edificio Republicano sin estudio patrimonial para hacer un parqueadero improvisado',
              conditions: {},
              kpiDelta: { educacion: -7, turismo: -8, sociedad: -7 },
              setFlags: ['maria_demolicion_impopular'],
              reply: 'El 70% de la comunidad educativa y cultural rechaza destruir la historia arquitectónica de Rolda.',
              socialPosts: [
                { author: 'Don Ernesto (Anciano Sabio)', tag: 'Desacuerdo (70%)', text: '¡No a la demolición! El 70% de Roldanillo defiende la restauración del Edificio Republicano.' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'barrendera',
      name: 'Doña Rosa (Barrendera)',
      role: 'Barrendera Municipal (Conoce cada rincón del pueblo)',
      gender: 'F',
      influence: 60,
      worldId: 'rolda_centro',
      sectorCode: 'B2',
      x: 1560,
      y: 1625,
      shirt: '#74c69d',
      hair: '#2b1b17',
      behavior: 'roam_slow',
      roaming: true,
      speed: 24,
      met: false,
      resolved: false,
      socialPostPre: 'Manteniendo impecables los parques y calles de Roldanillo desde temprano.',
      socialPostPost: 'Reportando cuadra a cuadra dónde caen escombros y qué rincones necesitan limpieza.',
      dialogues: [
        {
          id: 'bar_all',
          conditions: {},
          text: '[Barrendera Municipal] ¡Hola Luci! Recorriendo cada calle veo el estado real de los parques, los escombros y el río. ¿Cómo organizamos el manejo ambiental y el aseo urbano?',
          options: [
            {
              id: 'bar_buena',
              label: 'Separar escombros reutilizables junto a la Brigada Juvenil e instalar puntos ecológicos en parques y barrios',
              conditions: {},
              kpiDelta: { medioAmbiente: 9, movilidad: 7, sociedad: 6 },
              setFlags: ['reciclaje_escombros_activo'],
              reply: '¡Qué belleza! La gran mayoría de vecinos se suma al reciclaje y las vías quedan libres y limpias.',
              socialPosts: [
                { author: 'Doña Rosa (Barrendera)', tag: 'Respaldo Mayoritario', text: 'Rolda ejemplo ambiental: escombros clasificados y parques limpios junto a la Brigada Juvenil.' }
              ]
            },
            {
              id: 'bar_media',
              label: 'Barrer únicamente el Parque Central y dejar los barrios periféricos para la próxima semana',
              conditions: {},
              kpiDelta: { medioAmbiente: 2, movilidad: 2 },
              setFlags: ['barrendera_solo_centro'],
              reply: 'Deja bonito el centro y lo aprueba un 40%, pero los demás sectores siguen con polvo y cascajo.',
              socialPosts: [
                { author: 'Doña Rosa (Barrendera)', tag: 'Apoyo Parcial (40%)', text: 'Limpieza concentrada en el centro (~40% de respaldo); vecinos del sur piden atención.' }
              ]
            },
            {
              id: 'bar_mala',
              label: 'Arrojar los escombros y basuras a la orilla del Río Rolda para salir rápido del problema',
              conditions: {},
              kpiDelta: { medioAmbiente: -12, turismo: -6, resiliencia: -5 },
              setFlags: ['barrendera_rio_contaminado'],
              reply: '¡Jamás! El 70% de la ciudadanía protesta por la grave contaminación al río y humedales.',
              socialPosts: [
                { author: 'Doctor San Antonio', tag: 'Desacuerdo (70%)', text: 'Alerta sanitaria y ambiental: el 70% de los vecinos rechaza arrojar escombros al Río Rolda.' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'anciano',
      name: 'Don Ernesto (Anciano Sabio)',
      role: 'Memoria Histórica y Consejero Comunitario de Rolda',
      gender: 'M',
      influence: 58,
      worldId: 'rolda_centro',
      sectorCode: 'B2',
      x: 1385,
      y: 1625,
      shirt: '#6c757d',
      hair: '#f8f9fa',
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'Bajo el Samán guardo secretos del Obelisco, la Cápsula del Tiempo y el túnel de La Ermita.',
      socialPostPost: 'Rolda ya ha superado grandes pruebas; la memoria cultural y la unión nos levantarán.',
      dialogues: [
        {
          id: 'anc_all',
          conditions: {},
          text: '[Anciano Sabio] Luci, recuerda buscar la Cápsula del Tiempo en el Obelisco y el túnel secreto cerca de La Ermita. Además, debemos decidir cómo cuidar el patrimonio cultural y poético de Roldanillo.',
          options: [
            {
              id: 'anc_buena',
              label: 'Rescatar archivos del Museo Rayo, el Cementerio y la Casa de la Cultura con encuentros intergeneracionales',
              conditions: {},
              kpiDelta: { educacion: 8, turismo: 7, sociedad: 7 },
              setFlags: ['archivos_rescatados', 'pista_anciano_conocida'],
              reply: '¡Sabia elección! Casi todo el pueblo celebra proteger el arte, la música y la poesía de Rolda.',
              socialPosts: [
                { author: 'Don Ernesto (Anciano Sabio)', tag: 'Respaldo Mayoritario', text: 'Jóvenes y mayores unen fuerzas para proteger el Museo Rayo y la memoria poética de Rolda.' }
              ]
            },
            {
              id: 'anc_media',
              label: 'Guardar los documentos históricos en bodegas cerradas sin compartirlos con las escuelas',
              conditions: {},
              kpiDelta: { educacion: 2, sociedad: 1 },
              setFlags: ['archivos_guardados'],
              reply: 'Protege algunos papeles y tiene un 40% de aceptación, aunque la cultura pierde vida en las calles.',
              socialPosts: [
                { author: 'Don Ernesto (Anciano Sabio)', tag: 'Apoyo Parcial (40%)', text: 'Archivos resguardados en bodega (~40% apoyo); docentes piden acceso educativo.' }
              ]
            },
            {
              id: 'anc_mala',
              label: 'Descartar los archivos antiguos y suspender la Banda Sinfónica por considerarlos innecesarios',
              conditions: {},
              kpiDelta: { educacion: -7, sociedad: -8, turismo: -6 },
              setFlags: ['cultura_abandonada'],
              reply: 'El 70% de los vecinos se opone rotundamente: sin arte ni banda sinfónica, Roldanillo pierde su alma.',
              socialPosts: [
                { author: 'María (Docente y Consultora)', tag: 'Desacuerdo (70%)', text: 'El 70% de Rolda rechaza apagar la Casa de la Cultura y su historia.' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'granjera',
      name: 'Doña Lucía (Granjera)',
      role: 'Empresaria Avícola y Agricultora del Campo',
      gender: 'F',
      influence: 78,
      worldId: 'rolda_centro',
      sectorCode: 'D4',
      x: 2430,
      y: 2860,
      shirt: '#dda15e',
      hair: '#582f0e',
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'Produciendo alimentos frescos y sanos desde el campo hacia los supermercados de Rolda.',
      socialPostPost: 'Lista para abastecer al pueblo con agroecología y nutrición balanceada N-P-K.',
      dialogues: [
        {
          id: 'gra_all',
          conditions: {},
          text: '[Empresaria Agrícola] ¡Hola Luci! Desde nuestras granjas y cultivos alimentamos a Rolda. ¿Qué modelo agrícola y comercial debemos promover en el campo?',
          options: [
            {
              id: 'gra_buena',
              label: 'Impulsar producción agroecológica (N-P-K equilibrado) y mercados campesinos directos sin intermediarios',
              conditions: {},
              kpiDelta: { economia: 8, empleo: 7, medioAmbiente: 8, resiliencia: 5 },
              setFlags: ['agroecologia_activa', 'mercado_campesino_activo'],
              reply: '¡Maravilloso! La mayoría de familias y campesinos apoyan comida sana a precio justo.',
              socialPosts: [
                { author: 'Doña Lucía (Granjera)', tag: 'Respaldo Mayoritario', text: 'Mercado campesino agroecológico abastece con éxito a Roldanillo cuidando suelo y agua.' }
              ]
            },
            {
              id: 'gra_media',
              label: 'Vender la cosecha solo a grandes mayoristas de otras ciudades dejando poco abasto local',
              conditions: {},
              kpiDelta: { economia: 3, empleo: 1 },
              setFlags: ['granja_exportacion_parcial'],
              reply: 'Deja ingresos a unos pocos (~40% de respaldo), pero encarece los alimentos en el pueblo.',
              socialPosts: [
                { author: 'Doña Lucía (Granjera)', tag: 'Apoyo Parcial (40%)', text: 'Envíos externos dan liquidez (~40% apoyo), pero las familias locales piden abastecimiento prioritario.' }
              ]
            },
            {
              id: 'gra_mala',
              label: 'Usar químicos baratos sin control invadiendo la ronda de la quebrada para producir más rápido',
              conditions: {},
              kpiDelta: { medioAmbiente: -12, resiliencia: -7, sociedad: -5 },
              setFlags: ['contaminacion_agricola'],
              reply: 'El 70% de los habitantes y el Hospital protestan por el daño al agua y a la tierra.',
              socialPosts: [
                { author: 'Doctor San Antonio', tag: 'Desacuerdo (70%)', text: 'El 70% de la comunidad rechaza químicos descontrolados cerca de las fuentes de agua de Rolda.' }
              ]
            }
          ]
        }
      ]
    },

    // =========================================================================
    // NPC COLECTIVO ÚNICO: BRIGADA JUVENIL DE VOLUNTARIOS (Mateo, Sofía y Camilo)
    // =========================================================================
    {
      id: 'brigada_juvenil',
      name: 'Brigada Juvenil de Voluntarios',
      role: 'Grupo Unido de Jóvenes (Mateo, Sofía y Camilo) — Limpieza y Ayuda Comunitaria',
      gender: 'G',
      isBrigade: true,
      isCuadrilla: true,
      influence: 76,
      worldId: 'rolda_centro',
      sectorCode: 'B2',
      x: 1350,
      y: 1620,
      shirt: '#f97316',
      hair: '#1b1b1b',
      behavior: 'group_patrol',
      roaming: true,
      speed: 44,
      met: false,
      resolved: false,
      socialPostPre: 'Somos Mateo, Sofía y Camilo: la Brigada Juvenil lista para jornadas cívicas en Rolda.',
      socialPostPost: '¡Recorriendo juntos las calles de Roldanillo recogiendo escombros y apoyando a las familias!',
      dialogues: [
        {
          id: 'brigada_pre',
          conditions: { phase: 'pre_quake' },
          text: '[Brigada Juvenil — Mateo, Sofía y Camilo] ¡Hola Luci! Caminamos siempre juntos como equipo voluntario juvenil. ¿Cómo nos organizamos hoy en el pueblo?',
          options: [
            {
              id: 'bri_pre_buena',
              label: 'Organizar protocolo juvenil de emergencias, limpieza de parques y acompañamiento comunitario',
              conditions: {},
              kpiDelta: { resiliencia: 6, sociedad: 6, medioAmbiente: 5 },
              setFlags: ['brigada_preparada'],
              reply: '¡Listos Luci! Si ocurre un terremoto saldremos en equipo a despejar vías y ayudar a los vecinos.',
              socialPosts: [
                { author: 'Brigada Juvenil Rolda', tag: 'Respaldo Mayoritario', text: 'Mateo, Sofía y Camilo preparan brigadas juveniles con gran apoyo ciudadano.' }
              ]
            },
            {
              id: 'bri_pre_media',
              label: 'Hacer solo una reunión informativa corta en el parque sin simulacro práctico',
              conditions: {},
              kpiDelta: { sociedad: 2 },
              setFlags: ['brigada_reunion_corta'],
              reply: 'Bueno, algo suma (~40% de interés), aunque nos gustaría entrenar en terreno.',
              socialPosts: [
                { author: 'Brigada Juvenil Rolda', tag: 'Apoyo Parcial (40%)', text: 'Charla breve en el parque: 40% participó, varios vecinos piden prácticas reales.' }
              ]
            },
            {
              id: 'bri_pre_mala',
              label: 'Disolver el grupo voluntario diciendo que la comunidad no necesita jóvenes organizados',
              conditions: {},
              kpiDelta: { sociedad: -7, resiliencia: -6 },
              setFlags: ['brigada_desmotivada'],
              reply: 'El 70% del pueblo está en desacuerdo: ¡la energía juvenil es vital para Roldanillo!',
              socialPosts: [
                { author: 'Doña Rosa (Barrendera)', tag: 'Desacuerdo (70%)', text: 'El 70% de los vecinos defiende a la Brigada Juvenil: ¡no podemos perder su apoyo!' }
              ]
            }
          ]
        },
        {
          id: 'brigada_post',
          conditions: { phase: ['emergency', 'reconstruction', 'recovered'] },
          text: '[Brigada Juvenil — Mateo, Sofía y Camilo] ¡Luci! Aquí estamos los tres con carretilla, palas y botiquín. Cuando nos coordinas despejamos los escombros mucho más rápido. ¿Qué misión tomamos?',
          options: [
            {
              id: 'bri_vias',
              label: '🚜 Prioridad Integral: despejar escombros de vías principales, reciclar ladrillos y acompañar vecinos afectados',
              conditions: {},
              kpiDelta: { movilidad: 8, medioAmbiente: 6, sociedad: 6, resiliencia: 5 },
              setFlags: ['brigada_vias_activa'],
              worldAction: 'brigade_mode:vias',
              reply: '¡A toda marcha! Vamos juntos despejando calles para ambulancias y ayudando en cada cuadra.',
              socialPosts: [
                { author: 'Brigada Juvenil Rolda', tag: 'Respaldo Mayoritario', text: '¡En acción! Mateo, Sofía y Camilo despejan vías y apoyan familias con aplauso general.' }
              ]
            },
            {
              id: 'bri_vecinos',
              label: '🤝 Trabajar a ritmo moderado solo en dos cuadras del parque central',
              conditions: {},
              kpiDelta: { sociedad: 3, movilidad: 2 },
              setFlags: ['brigada_vecinos_activa'],
              worldAction: 'brigade_mode:vecinos',
              reply: 'Ayudaremos en el parque (~40% conforme), aunque en otros sectores siguen esperando.',
              socialPosts: [
                { author: 'Brigada Juvenil Rolda', tag: 'Apoyo Parcial (40%)', text: 'Limpieza parcial en el centro (40% de aprobación); barrios del sur piden más apoyo.' }
              ]
            },
            {
              id: 'bri_pausa',
              label: '⏸️ Suspender la brigada y dejar todos los escombros acumulados en las calles',
              conditions: {},
              kpiDelta: { movilidad: -6, medioAmbiente: -5, sociedad: -5 },
              worldAction: 'brigade_mode:pausa',
              reply: 'El 70% de los vecinos está en desacuerdo: sin limpieza se bloquean las ambulancias y el pueblo.',
              socialPosts: [
                { author: 'Don Álvaro', tag: 'Desacuerdo (70%)', text: 'El 70% de la comunidad pide reactivar de inmediato a la Brigada Juvenil.' }
              ]
            }
          ]
        }
      ]
    },

    {
      id: 'don_leo',
      name: 'Don Leo',
      role: 'Dueño de la Ferretería — Logística y Precios de Reconstrucción',
      gender: 'M',
      influence: 88,
      worldId: 'rolda_centro',
      sectorCode: 'C3',
      x: 1682,
      y: 1796,
      shirt: '#b91c1c',
      hair: '#262626',
      behavior: 'static',
      roaming: false,
      speed: 0,
      met: false,
      resolved: false,
      socialPostPre: 'En mi ferretería tenemos tejas, varillas y cemento listos con logística directa para las obras de Roldanillo.',
      socialPostPost: 'La logística y los precios de la ferretería son decisivos para que Roldanillo se levante rápido tras el sismo.',
      dialogues: [
        {
          id: 'leo_pre',
          conditions: { phase: 'pre_quake' },
          text: '[Dueño de la Ferretería] ¡Quiubo Luci! Soy Don Leo, dueño de la Ferretería. Por aquí pasan las tejas, varillas, cemento y tubos de todo Roldanillo. Una buena logística de materiales y precios justos evitan sobrecostos si llega una emergencia. ¿Cómo me aconsejas organizar la bodega?',
          options: [
            {
              id: 'leo_pre_buena',
              label: 'Crear red logística con proveedores locales, inventario de emergencia y compromiso de precios justos sin especulación',
              conditions: {},
              kpiDelta: { economia: 8, resiliencia: 8, empleo: 6, sociedad: 5 },
              setFlags: ['leo_logistica_justa'],
              reply: '¡Trato hecho, Luci! Tendremos reserva estratégica de tejas y varillas con precios claros para todo el pueblo.',
              socialPosts: [
                { author: 'Don Leo (Ferretería)', tag: 'Logística Justa', text: 'Ferretería de Don Leo firma pacto de precios justos y stock preventivo para obras de Roldanillo.' },
                { author: 'María (Docente y Consultora)', tag: 'Ingeniería', text: 'Gran paso: tener materiales certificados y sin especulación salva meses en cualquier reconstrucción.' }
              ]
            },
            {
              id: 'leo_pre_media',
              label: 'Mantener precios normales y dar descuentos solo a grandes contratistas de obras privadas',
              conditions: {},
              kpiDelta: { economia: 3, empleo: 2 },
              setFlags: ['leo_descuento_parcial'],
              reply: 'Algo ayuda al comercio, aunque cerca del 40% opina que las familias pequeñas también necesitan respaldo en precios.',
              socialPosts: [
                { author: 'Don Leo (Ferretería)', tag: 'Apoyo Parcial (40%)', text: 'Descuentos solo a grandes obras: ayuda al sector constructor, pero vecinos pequeños piden mejor acceso.' }
              ]
            },
            {
              id: 'leo_pre_mala',
              label: 'Subir los márgenes desde ya y acaparar materiales clave esperando mayor escasez',
              conditions: {},
              kpiDelta: { economia: -6, sociedad: -7, resiliencia: -5 },
              setFlags: ['leo_especulacion'],
              reply: '¡Uy no! El 70% de los constructores y familias critican duramente la especulación con materiales básicos.',
              socialPosts: [
                { author: 'Don Leo (Ferretería)', tag: 'Rechazo (70%)', text: 'Molestia en el 70% de la comunidad por alzas injustificadas en cemento, tejas y varillas.' }
              ]
            }
          ]
        },
        {
          id: 'leo_post',
          conditions: { phase: ['emergency', 'reconstruction', 'recovered'] },
          text: '[Dueño de la Ferretería] ¡Luci, el terremoto disparó los pedidos de tejas, hierro y cemento en todo Roldanillo! Los camiones de proveedores subieron fletes, pero mi ferretería es clave en la logística y los precios de recuperación. ¿Qué política aplicamos?',
          options: [
            {
              id: 'leo_post_buena',
              label: 'Congelar precios solidarios, consolidar viajes de carga con la comunidad y priorizar entregas a hospital, escuelas y damnificados',
              conditions: {},
              kpiDelta: { resiliencia: 10, economia: 9, empleo: 7, sociedad: 7 },
              setFlags: ['leo_precios_solidarios', 'leo_logistica_activa'],
              reply: '¡Así se levanta un pueblo, Luci! Organizamos despachos directos y precios solidarios para que nadie se quede sin techo.',
              socialPosts: [
                { author: 'Don Leo (Ferretería)', tag: 'Recuperación Clave', text: '¡Ferretería de Don Leo activa logística solidaria y precios justos en tejas y varillas para reconstruir Roldanillo!' },
                { author: 'Alcalde Municipal', tag: 'Alianza', text: 'Agradecemos a Don Leo: controlar fletes y precios acelera la reparación de toda la ciudad.' }
              ]
            },
            {
              id: 'leo_post_media',
              label: 'Ajustar precios según el mercado diario y despachar por orden de llegada sin priorizar emergencias',
              conditions: {},
              kpiDelta: { economia: 3, empleo: 2 },
              setFlags: ['leo_mercado_libre'],
              reply: 'Funciona a medias (~40% conforme), pero las obras prioritarias y familias vulnerables sufren retrasos por los costos.',
              socialPosts: [
                { author: 'Don Leo (Ferretería)', tag: 'Opinión Dividida (40%)', text: 'Despachos regulares sin prioridad de emergencia: el 40% aprueba, pero faltan facilidades para damnificados.' }
              ]
            },
            {
              id: 'leo_post_mala',
              label: 'Duplicar precios aprovechando la urgencia y vender primero a quien pague sobreprecio',
              conditions: {},
              kpiDelta: { economia: -8, sociedad: -9, resiliencia: -7 },
              setFlags: ['leo_especulacion_post'],
              reply: 'El 70% de Roldanillo rechaza el abuso de precios: frena la reconstrucción y golpea duro la credibilidad.',
              socialPosts: [
                { author: 'Doña Rosa (Barrendera)', tag: 'Indignación (70%)', text: '¡Qué duro! Con precios especulativos en la ferretería las familias no pueden reparar sus techos.' }
              ]
            }
          ]
        }
      ]
    },

    // =========================================================================
    // ANIMALES AUTÓCTONOS Y MASCOTAS
    // =========================================================================
    {
      id: 'perro_firulais',
      name: 'Firulais (Perro Criollo)',
      role: 'Mascota amigable del Parque Central',
      gender: 'M',
      isAnimal: true,
      animalType: 'dog',
      worldId: 'rolda_centro',
      sectorCode: 'B2',
      x: 1475,
      y: 1520,
      behavior: 'animal_roam',
      roaming: true,
      speed: 28,
      dialogues: [
        { id: 'dog_1', conditions: {}, text: '🐕 ¡Guau, guau! (Firulais mueve la cola alegremente buscando caricias bajo el Samán).', options: [] }
      ]
    },
    {
      id: 'gato_michi',
      name: 'Michi (Gato del Hostal)',
      role: 'Gato vigilante del Parque de los Poetas',
      gender: 'F',
      isAnimal: true,
      animalType: 'cat',
      worldId: 'rolda_centro',
      sectorCode: 'B4',
      x: 1625,
      y: 2810,
      behavior: 'animal_roam',
      roaming: true,
      speed: 20,
      dialogues: [
        { id: 'cat_1', conditions: {}, text: '🐱 ¡Miau! (Michi ronronea frente al Hostal Blanco y vigila el Obelisco).', options: [] }
      ]
    },
    {
      id: 'caballo_campesino',
      name: 'Relámpago (Caballo de Paso)',
      role: 'Caballo campesino del sur',
      gender: 'M',
      isAnimal: true,
      animalType: 'horse',
      worldId: 'rolda_centro',
      sectorCode: 'D4',
      x: 2495,
      y: 3110,
      behavior: 'animal_roam',
      roaming: true,
      speed: 20,
      dialogues: [
        { id: 'horse_1', conditions: {}, text: '🐎 ¡Hiiiiii! (Relámpago pasta tranquilo cerca de la Granja Agroecológica).', options: [] }
      ]
    },
    {
      id: 'vaca_lola_1',
      name: 'Lola (Vaca Lechera)',
      role: 'Vaca de potrero',
      gender: 'F',
      isAnimal: true,
      animalType: 'cow',
      worldId: 'rolda_centro',
      sectorCode: 'A4',
      x: 840,
      y: 3200,
      behavior: 'animal_roam',
      roaming: true,
      speed: 14,
      dialogues: [
        { id: 'cow_1', conditions: {}, text: '🐄 ¡Muuu! (Lola disfruta el pasto verde de los potreros del Valle).', options: [] }
      ]
    },
    {
      id: 'paloma_1',
      name: 'Paloma del Samán',
      role: 'Ave de plaza',
      gender: 'F',
      isAnimal: true,
      animalType: 'bird',
      worldId: 'rolda_centro',
      sectorCode: 'B2',
      x: 1420,
      y: 1440,
      behavior: 'bird_peck',
      roaming: true,
      speed: 18,
      dialogues: [
        { id: 'bird_1', conditions: {}, text: '🕊️ ¡Currucucú! (Las aves anidan en las ramas altas del gran Samán).', options: [] }
      ]
    }
  ];
}

export function createNpcRegistry() {
  return createTownNpcRegistry();
}

export function createFullNpcDatabase() {
  return {
    townNpcs: createTownNpcRegistry(),
    paragliders: createAllParagliderProfiles()
  };
}

export const createInitialNpcs = createTownNpcRegistry;
