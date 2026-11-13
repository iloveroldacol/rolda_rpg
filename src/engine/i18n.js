export const LANGUAGES = [
  { code: 'es', name: 'Español', dir: 'ltr' },
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'pt', name: 'Português', dir: 'ltr' },
  { code: 'qu', name: 'Runasimi (Quechua)', dir: 'ltr' },
  { code: 'fi', name: 'Suomi', dir: 'ltr' },
  { code: 'pl', name: 'Polski', dir: 'ltr' },
  { code: 'gd', name: 'Gàidhlig', dir: 'ltr' },
  { code: 'el', name: 'Ελληνικά', dir: 'ltr' },
  { code: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'ja', name: '日本語', dir: 'ltr' },
  { code: 'ru', name: 'Русский', dir: 'ltr' },
  { code: 'uk', name: 'Українська', dir: 'ltr' },
  { code: 'ro', name: 'Română', dir: 'ltr' },
  { code: 'zh-CN', name: '简体中文', dir: 'ltr' }
];

const DICT = {
  es: {
    appTitle: 'Rolda — Crónicas de Resiliencia',
    credibility: 'Credibilidad',
    season_calm: 'Temporada Baja',
    season_school: 'Temporada Escolar',
    season_august: 'Temporada Media (Agosto)',
    season_december: 'Temporada Decembrina',
    season_paragliding: 'Temp. Parapentismo (Ene–Mar)',
    kpi_resiliencia: 'Resiliencia',
    kpi_economia: 'Economía',
    kpi_sociedad: 'Sociedad',
    kpi_educacion: 'Educación',
    kpi_empleo: 'Empleo',
    kpi_medioAmbiente: 'Ambiente',
    kpi_turismo: 'Turismo',
    btn_phone: '📱 Celular',
    btn_interact: 'Hablar / Entrar',
    btn_quake: '⚡ Simular Terremoto',
    btn_jump: 'Saltar',
    btn_grab: 'Agarrar/Soltar',
    btn_exit_arcade: 'Salir',
    phone_title: 'Celular de Luci',
    tab_social: 'RoldaNet',
    tab_contacts: 'Contactos',
    tab_map: 'Mapa',
    tab_milestones: 'Hitos',
    tab_updates: 'GitHub DLC',
    tab_lang: 'Idioma',
    quake_alert_title: '🚨 ALERTA SÍSMICA EN ROLDA',
    quake_alert_body: 'Un fuerte sismo ha dañado edificios y vías. ¡Los 7 KPIs han caído! Explora Rolda, repara edificios clave y guía a los vecinos.',
    milestone_current: 'Hito Actual',
    milestone_locked: 'Bloqueado',
    milestone_unlocked: 'Desbloqueado',
    building_intacto: 'Intacto',
    building_destruido: 'Destruido',
    building_averiado: 'Averiado',
    building_normalizado: 'Normalizado',
    building_mejorado: 'Mejorado',
    arcade_goal: 'Lleva 2 cajas de suministros al punto verde usando escaleras y saltos.',
    arcade_win: '¡Edificio reparado! Subió su estado.',
    dlc_info: 'Conecta una cuenta gratuita (Supabase/Firebase) para descargar nuevos barrios, NPCs y eventos desde GitHub.',
    no_contacts: 'Aún no has hablado con vecinos. ¡Explora Rolda!',
    treasure_found: '✨ ¡Tesoro oculto encontrado! Cápsula histórica de Rolda (+Resiliencia, +Turismo).'
  },
  en: {
    appTitle: 'Rolda — Chronicles of Resilience',
    credibility: 'Credibility',
    season_calm: 'Calm Morning',
    season_school: 'School Season',
    season_december: 'December Season',
    season_paragliding: 'Paragliding Season (Jan–Mar)',
    kpi_resiliencia: 'Resilience',
    kpi_economia: 'Economy',
    kpi_sociedad: 'Society',
    kpi_educacion: 'Education',
    kpi_empleo: 'Jobs',
    kpi_medioAmbiente: 'Environment',
    kpi_turismo: 'Tourism',
    btn_phone: '📱 Phone',
    btn_interact: 'Talk / Enter',
    btn_quake: '⚡ Trigger Quake',
    btn_jump: 'Jump',
    btn_grab: 'Grab/Drop',
    btn_exit_arcade: 'Exit',
    phone_title: "Luci's Phone",
    tab_social: 'RoldaNet',
    tab_contacts: 'Contacts',
    tab_map: 'Map',
    tab_milestones: 'Milestones',
    tab_updates: 'GitHub DLC',
    tab_lang: 'Language',
    quake_alert_title: '🚨 EARTHQUAKE ALERT IN ROLDA',
    quake_alert_body: 'A strong quake damaged buildings and roads. All 7 KPIs dropped! Explore Rolda, repair key buildings, and advise neighbors.',
    milestone_current: 'Current Milestone',
    milestone_locked: 'Locked',
    milestone_unlocked: 'Unlocked',
    building_intacto: 'Intact',
    building_destruido: 'Destroyed',
    building_averiado: 'Damaged',
    building_normalizado: 'Normalized',
    building_mejorado: 'Upgraded',
    arcade_goal: 'Carry 2 supply crates to the green zone using ladders and jumps.',
    arcade_win: 'Building repaired! Its status improved.',
    dlc_info: 'Sign in with a free account (Supabase/Firebase) to download new districts, NPCs, and events from GitHub.',
    no_contacts: 'You have not met any neighbors yet. Explore Rolda!',
    treasure_found: '✨ Hidden treasure found! Rolda Time Capsule (+Resilience, +Tourism).'
  },
  pt: { appTitle: 'Rolda — Crônicas de Resiliência', btn_phone: '📱 Celular', btn_interact: 'Falar / Entrar', credibility: 'Credibilidade' },
  qu: { appTitle: 'Rolda — Kallpa Willakuy', btn_phone: '📱 Celular', btn_interact: 'Rimay / Yaykuy', credibility: 'Iñiy' },
  fi: { appTitle: 'Rolda — Selviytymisen Tarina', btn_phone: '📱 Puhelin', btn_interact: 'Puhu / Sisään', credibility: 'Uskottavuus' },
  pl: { appTitle: 'Rolda — Kroniki Odporności', btn_phone: '📱 Telefon', btn_interact: 'Rozmawiaj / Wejdź', credibility: 'Wiarygodność' },
  gd: { appTitle: 'Rolda — Eachdraidh Neart', btn_phone: '📱 Fòn', btn_interact: 'Bruidhinn / Steach', credibility: 'Creideas' },
  el: { appTitle: 'Rolda — Χρονικά Ανθεκτικότητας', btn_phone: '📱 Κινητό', btn_interact: 'Μίλα / Είσοδος', credibility: 'Αξιοπιστία' },
  ar: { appTitle: 'رولدا — حكايات الصمود', btn_phone: '📱 الهاتف', btn_interact: 'تحدث / دخول', credibility: 'المصداقية', phone_title: 'هاتف لوسي', tab_social: 'شبكة رولدا', tab_contacts: 'جهات الاتصال', tab_map: 'الخريطة', tab_milestones: 'المراحل', tab_lang: 'اللغة' },
  ja: { appTitle: 'ロルダ — 復興の記録', btn_phone: '📱 スマホ', btn_interact: '話す / 入る', credibility: '信頼度' },
  ru: { appTitle: 'Рольда — Хроники стойкости', btn_phone: '📱 Телефон', btn_interact: 'Говорить / Войти', credibility: 'Авторитет' },
  uk: { appTitle: 'Рольда — Хроніки стійкості', btn_phone: '📱 Телефон', btn_interact: 'Говорити / Увійти', credibility: 'Довіра' },
  ro: { appTitle: 'Rolda — Cronici de Reziliență', btn_phone: '📱 Telefon', btn_interact: 'Vorbește / Intră', credibility: 'Credibilitate' },
  'zh-CN': { appTitle: '罗尔达 — 韧性纪事', btn_phone: '📱 手机', btn_interact: '交谈 / 进入', credibility: '公信力' }
};

let currentLang = 'es';

export function getLang() {
  return currentLang;
}

export function setLang(code) {
  const found = LANGUAGES.find((l) => l.code === code);
  if (!found) return;
  currentLang = found.code;
  document.documentElement.lang = found.code;
  document.documentElement.dir = found.dir;
}

export function t(key) {
  return DICT[currentLang]?.[key] || DICT.es[key] || key;
}
