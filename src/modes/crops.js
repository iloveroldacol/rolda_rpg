/**
 * ROLDA RPG2D — Minijuego Full-Screen de Cultivos y Nutrición Agrícola (N-P-K)
 *
 * El orden agronómico SÍ importa y el jugador elige libremente N, P o K:
 *  1. 🍅 CULTIVO DE FRUTO (Tomate del Valle):
 *     Orden: N (Follaje) → P (Raíz y Floración) → K (Cuajado) → K (Maduración/Llenado)
 *  2. 🌽 CULTIVO DE GRAMÍNEAS (Maíz del Valle):
 *     Orden: N (Brote) → N (Elongación caña) → P (Raíz y Espiga) → K (Llenado de grano)
 *
 * Síntomas visuales REALES en la planta al equivocarse:
 *  - DEFICIENCIA de N (`def_n`): clorosis (amarillamiento pálido en hojas bajas) y tallo débil.
 *  - DEFICIENCIA de P (`def_p`): pigmentación morada/rojiza en hojas y raíces cortas.
 *  - DEFICIENCIA de K (`def_k`): quemadura marrón/seca en los bordes de las hojas.
 *  - EXCESO de N (`excess_n`): follaje quemado en puntas/amarillento y caída (pérdida).
 *  - EXCESO de P (`excess_p`): clorosis intervenal por bloqueo de micronutrientes (pérdida).
 *  - EXCESO de K (`excess_k`): quemadura salina negra / necrosis en hojas y raíces (pérdida).
 */

import { drawNpcCharacter } from '../engine/characters.js';

const CROP_PRESETS = [
  {
    id: 'fruit',
    badge: '🍅 CULTIVO DE FRUTO — Tomate del Valle',
    hint: 'El orden importa: primero impulso vegetativo, luego raíz/floración y al final doble nutrición de fruto.',
    sequence: ['N', 'P', 'K', 'K'],
    maxN: 1,
    maxP: 1,
    maxK: 2,
    stageLabels: [
      'Fase 1/4: Plántula recién brotada — necesita desarrollar tallo verde y follaje vigoroso.',
      'Fase 2/4: Tallo firme — ahora necesita raíces profundas y brotar flores amarillas.',
      'Fase 3/4: Flores abiertas — necesita cuajar e iniciar el llenado de los primeros frutos.',
      'Fase 4/4: Frutos verdes formados — necesita una segunda dosis para madurar rojos y dulces.'
    ]
  },
  {
    id: 'grain',
    badge: '🌽 CULTIVO DE GRAMÍNEAS — Maíz del Valle',
    hint: 'Las gramíneas requieren doble impulso vegetativo inicial, luego raíz/espiga y cierre con llenado de grano.',
    sequence: ['N', 'N', 'P', 'K'],
    maxN: 2,
    maxP: 1,
    maxK: 1,
    stageLabels: [
      'Fase 1/4: Brote temprano — necesita impulso inicial de hojas verdes y vigor.',
      'Fase 2/4: Planta joven — las gramíneas requieren una segunda carga de crecimiento para caña alta.',
      'Fase 3/4: Caña alta formada — ahora necesita enraizamiento fuerte y sacar la espiga.',
      'Fase 4/4: Espiga lista — necesita llenar los granos dorados de la mazorca y resistir.'
    ]
  }
];

let lastCropIndex = -1;

export class CropsGame {
  constructor(canvas, ctx, onComplete) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onComplete = onComplete;

    this.active = false;
    this.crop = CROP_PRESETS[0];
    this.stage = 0;
    this.hits = 0;
    this.mistakes = 0;
    this.maxMistakes = 2;
    this.score = 0;
    this.nApplied = 0;
    this.pApplied = 0;
    this.kApplied = 0;

    // 'healthy' | 'def_n' | 'def_p' | 'def_k' | 'excess_n' | 'excess_p' | 'excess_k'
    this.symptom = 'healthy';
    this.symptomBanner = '';
    this.farmerMood = 'calm'; // 'calm' | 'happy' | 'worried' | 'sad'
    this.ended = false;
    this.won = false;
    this.winTimer = 0;

    this.feedback = '';
    this.feedbackColor = '#fef3c7';
    this.feedbackTimer = 0;
    this.particles = [];
    this.plantGrowth = 0.24;
    this.targetPlantGrowth = 0.28;
    this.swayTime = 0;

    this.buttons = [];
    this.overlayButtons = [];
    this.handleClick = this.onClick.bind(this);
    this.handleKeyDown = this.onKeyDown.bind(this);
  }

  pickNextCrop() {
    if (lastCropIndex === -1) {
      lastCropIndex = Math.random() < 0.5 ? 0 : 1;
    } else {
      lastCropIndex = (lastCropIndex + 1) % CROP_PRESETS.length;
    }
    return CROP_PRESETS[lastCropIndex];
  }

  reset(keepSame = false) {
    if (!keepSame) this.crop = this.pickNextCrop();
    this.stage = 0;
    this.hits = 0;
    this.mistakes = 0;
    this.score = 0;
    this.nApplied = 0;
    this.pApplied = 0;
    this.kApplied = 0;
    this.symptom = 'healthy';
    this.symptomBanner = '';
    this.farmerMood = 'calm';
    this.ended = false;
    this.won = false;
    this.winTimer = 0;
    this.plantGrowth = 0.24;
    this.targetPlantGrowth = 0.28;
    this.particles = [];
    this.feedback = this.crop.hint;
    this.feedbackColor = '#fef08a';
    this.feedbackTimer = 420;
  }

  start() {
    this.active = true;
    this.reset(false);
    window.addEventListener('click', this.handleClick);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  stop() {
    this.active = false;
    window.removeEventListener('click', this.handleClick);
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  onKeyDown(e) {
    if (!this.active) return;
    if (e.key === 'Escape') {
      this.finish(false);
      return;
    }
    if (this.ended) {
      if (!this.won && (e.key === 'r' || e.key === 'R' || e.key === 'Enter' || e.key === ' ')) {
        this.reset(false);
      }
      return;
    }
    if (e.key === '1' || e.key === 'n' || e.key === 'N') this.chooseNutrient('N');
    else if (e.key === '2' || e.key === 'p' || e.key === 'P') this.chooseNutrient('P');
    else if (e.key === '3' || e.key === 'k' || e.key === 'K') this.chooseNutrient('K');
  }

  onClick(e) {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (this.canvas.height / rect.height);

    for (const btn of this.overlayButtons) {
      if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
        if (btn.action === 'retry') this.reset(false);
        else if (btn.action === 'exit') this.finish(false);
        return;
      }
    }

    if (this.ended) return;

    for (const btn of this.buttons) {
      if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
        this.chooseNutrient(btn.key);
        break;
      }
    }
  }

  _triggerFatalExcess(nutrient) {
    this.ended = true;
    this.won = false;
    this.farmerMood = 'sad';
    if (nutrient === 'N') {
      this.symptom = 'excess_n';
      this.symptomBanner = '☠️ EXCESO DE NITRÓGENO (N): Hojas amarillas con puntas quemadas';
      this.feedback = '☠️ ¡EXCESO DE NITRÓGENO! Clorosis severa y quemadura amoniacal: el cultivo se perdió.';
      this.feedbackColor = '#fde047';
      this.spawnParticles('OVER_N');
    } else if (nutrient === 'P') {
      this.symptom = 'excess_p';
      this.symptomBanner = '☠️ EXCESO DE FÓSFORO (P): Clorosis intervenal (bloqueo de hierro/zinc)';
      this.feedback = '☠️ ¡EXCESO DE FÓSFORO! Bloqueó micronutrientes vitales y marchitó el cultivo.';
      this.feedbackColor = '#fdba74';
      this.spawnParticles('OVER_P');
    } else {
      this.symptom = 'excess_k';
      this.symptomBanner = '☠️ EXCESO DE POTASIO (K): Quemadura salina negra (necrosis)';
      this.feedback = '☠️ ¡EXCESO DE POTASIO! Quemadura salina negra en hojas y raíces: el cultivo murió.';
      this.feedbackColor = '#f87171';
      this.spawnParticles('OVER_K');
    }
    this.feedbackTimer = 600;
  }

  chooseNutrient(key) {
    if (this.ended || this.stage >= this.crop.sequence.length) return;
    const expected = this.crop.sequence[this.stage];

    // 1. Verificar si aplicar este elemento excede el máximo seguro -> SÍNTOMA DE EXCESO (fatal)
    if (key === 'N' && this.nApplied >= this.crop.maxN) {
      this.nApplied++;
      this._triggerFatalExcess('N');
      return;
    }
    if (key === 'P' && this.pApplied >= this.crop.maxP) {
      this.pApplied++;
      this._triggerFatalExcess('P');
      return;
    }
    if (key === 'K' && this.kApplied >= this.crop.maxK) {
      this.kApplied++;
      this._triggerFatalExcess('K');
      return;
    }

    // 2. Orden agronómico correcto
    if (key === expected) {
      if (key === 'N') this.nApplied++;
      if (key === 'P') this.pApplied++;
      if (key === 'K') this.kApplied++;

      this.symptom = 'healthy';
      this.symptomBanner = '';
      this.farmerMood = 'happy';
      this.hits++;
      this.score += 100;
      this.stage++;
      this.targetPlantGrowth = 0.28 + (this.stage / this.crop.sequence.length) * 0.72;
      this.spawnParticles(key);

      if (this.stage >= this.crop.sequence.length) {
        this.ended = true;
        this.won = true;
        this.winTimer = 115;
        this.feedback =
          this.crop.id === 'fruit'
            ? '🏆🍅 ¡COSECHA DE TOMATE PERFECTA! Orden N→P→K→K impecable.'
            : '🏆🌽 ¡MAÍZ VIGOROSO DEL VALLE! Orden N→N→P→K impecable.';
        this.feedbackColor = '#4ade80';
        this.feedbackTimer = 300;
      } else {
        this.feedback = `✅ ¡${key} absorbido en el momento justo! La planta luce sana y vigorosa.`;
        this.feedbackColor = '#86efac';
        this.feedbackTimer = 240;
      }
      return;
    }

    // 3. Orden equivocado: se acumula el nutriente erróneo y la planta muestra SÍNTOMA DE DEFICIENCIA del elemento faltante
    if (key === 'N') this.nApplied++;
    if (key === 'P') this.pApplied++;
    if (key === 'K') this.kApplied++;
    this.mistakes++;
    this.farmerMood = 'worried';

    if (expected === 'N') {
      this.symptom = 'def_n';
      this.symptomBanner = '⚠️ DEFICIENCIA DE N: Hojas bajas pálidas/amarillas (clorosis) y tallo débil';
      this.feedback = `⚠️ Aplicaste ${key} fuera de orden: la planta muestra clorosis amarilla por falta de Nitrógeno (N).`;
      this.feedbackColor = '#fde047';
      this.spawnParticles('DEF_N');
    } else if (expected === 'P') {
      this.symptom = 'def_p';
      this.symptomBanner = '⚠️ DEFICIENCIA DE P: Hojas moradas/rojizas y raíces cortas sin flor';
      this.feedback = `⚠️ Aplicaste ${key} antes de tiempo: las hojas se tornan moradas por falta de Fósforo (P).`;
      this.feedbackColor = '#d8b4fe';
      this.spawnParticles('DEF_P');
    } else {
      this.symptom = 'def_k';
      this.symptomBanner = '⚠️ DEFICIENCIA DE K: Bordes quemados/marrones en hojas y fruto débil';
      this.feedback = `⚠️ Aplicaste ${key} fuera de orden: los bordes de las hojas se queman por falta de Potasio (K).`;
      this.feedbackColor = '#fb923c';
      this.spawnParticles('DEF_K');
    }
    this.feedbackTimer = 320;

    // Si comete demasiados errores de orden, el desbalance nutricional malogra el cultivo
    if (this.mistakes > this.maxMistakes) {
      this.ended = true;
      this.won = false;
      this.farmerMood = 'sad';
      this.feedback = `❌ Desbalance nutricional severo (${this.symptomBanner.slice(3)}). Intenta respetando el orden N-P-K.`;
    }
  }

  spawnParticles(kind) {
    const colorMap = {
      OVER_N: '#facc15',
      OVER_P: '#fb923c',
      OVER_K: '#111827',
      DEF_N: '#fef08a',
      DEF_P: '#a855f7',
      DEF_K: '#b45309',
      N: '#22c55e',
      P: '#fb923c',
      K: '#f43f5e'
    };
    const color = colorMap[kind] || '#22c55e';
    const w = this.canvas.width;
    const h = this.canvas.height;
    for (let i = 0; i < 34; i++) {
      this.particles.push({
        x: w * 0.5 + (Math.random() - 0.5) * 130,
        y: h * 0.5 + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 4.2,
        vy: -Math.random() * 4 - 0.8,
        size: kind.startsWith('OVER') ? 7 : 5,
        alpha: 1,
        color
      });
    }
  }

  finish(success) {
    this.stop();
    if (this.onComplete) {
      this.onComplete({
        success,
        hits: this.hits,
        total: this.crop.sequence.length,
        percent: Math.round((this.hits / this.crop.sequence.length) * 100),
        score: this.score
      });
    }
  }

  update() {
    if (!this.active) return;
    this.swayTime += 0.04;
    if (this.plantGrowth < this.targetPlantGrowth) {
      this.plantGrowth = Math.min(this.targetPlantGrowth, this.plantGrowth + 0.014);
    }
    if (this.feedbackTimer > 0) this.feedbackTimer--;

    if (this.ended && this.won) {
      this.winTimer--;
      if (this.winTimer <= 0) {
        this.finish(true);
        return;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.018;
      if (p.alpha <= 0) this.particles.splice(i, 1);
    }
  }

  render() {
    if (!this.active) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const t = performance.now();
    this.overlayButtons = [];

    // 1. Cielo agrícola vivo del Valle del Cauca + nubes + montañas + casa campesina
    const isSevere = this.symptom.startsWith('excess_');
    const gradSky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    gradSky.addColorStop(0, this.symptom === 'excess_k' ? '#334155' : '#0284c7');
    gradSky.addColorStop(1, this.symptom === 'excess_n' || this.symptom === 'def_n' ? '#fef08a' : '#dbeafe');
    ctx.fillStyle = gradSky;
    ctx.fillRect(0, 0, w, h * 0.58);

    // Sol y nubes moviéndose
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(w - 92, 152, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.beginPath(); ctx.arc(w - 92, 152, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 260 + t * 0.014) % (w + 120)) - 60;
      const cy = 140 + (i % 2) * 34;
      ctx.beginPath(); ctx.ellipse(cx, cy, 44, 14, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Colinas verdes del Valle de Roldanillo + finca campesina al fondo
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.58);
    ctx.quadraticCurveTo(w * 0.24, h * 0.38, w * 0.52, h * 0.52);
    ctx.quadraticCurveTo(w * 0.78, h * 0.36, w, h * 0.54);
    ctx.lineTo(w, h * 0.58);
    ctx.closePath();
    ctx.fill();

    // Silueta de finca vallecaucana a la derecha
    const bxF = w * 0.76;
    const byF = h * 0.54;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(bxF, byF - 32, 54, 34);
    ctx.fillStyle = '#b45309';
    ctx.beginPath(); ctx.moveTo(bxF - 8, byF - 32); ctx.lineTo(bxF + 27, byF - 52); ctx.lineTo(bxF + 62, byF - 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bxF + 20, byF - 18, 12, 20);

    // 2. Corte transversal de suelo agrícola fértil
    const soilY = h * 0.59;
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, soilY - 6, w, 10);

    const gradSoil = ctx.createLinearGradient(0, soilY, 0, h);
    gradSoil.addColorStop(0, '#6b3e1d');
    gradSoil.addColorStop(0.45, '#4a2810');
    gradSoil.addColorStop(1, '#2b1608');
    ctx.fillStyle = gradSoil;
    ctx.fillRect(0, soilY, w, h - soilY);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 0; i < 26; i++) {
      const rx = ((i * 89) % (w - 40)) + 20;
      const ry = soilY + 14 + ((i * 37) % Math.max(40, h * 0.16));
      ctx.beginPath(); ctx.ellipse(rx, ry, 7, 3.5, 0.2, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Doña Lucía (campesina agrónoma) junto al cultivo reaccionando en tiempo real
    const farmerX = Math.max(66, w * 0.2);
    const farmerY = soilY - 12;
    drawNpcCharacter(
      ctx,
      { id: 'granjera', name: 'Doña Lucía', shirt: '#15803d', hair: '#3b2416', roaming: false },
      farmerX,
      farmerY,
      this.farmerMood === 'happy' ? t * 0.012 : t * 0.003
    );
    const moodEmoji = this.farmerMood === 'happy' ? '🤩🌱' : this.farmerMood === 'worried' ? '😟⚠️' : this.farmerMood === 'sad' ? '😢🥀' : '👩‍🌾';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(moodEmoji, farmerX, farmerY - 40);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('Doña Lucía', farmerX, farmerY + 26);

    // 4. Planta botánica DETALLADA con síntomas visuales de deficiencia o exceso
    const plantX = w * 0.5;
    const plantY = soilY + 4;
    this.drawDetailedRoots(ctx, plantX, plantY);
    if (this.crop.id === 'fruit') {
      this.drawTomatoFruitPlant(ctx, plantX, plantY);
    } else {
      this.drawCornGrainPlant(ctx, plantX, plantY);
    }

    // Mariposa / abeja polinizadora cuando la planta está sana y floreciendo
    if (this.symptom === 'healthy' && this.pApplied >= 1) {
      const bfX = plantX + Math.cos(t * 0.0025) * 66;
      const bfY = plantY - 120 + Math.sin(t * 0.005) * 24;
      ctx.fillStyle = '#facc15';
      const flap = 3 + Math.abs(Math.sin(t * 0.03)) * 5;
      ctx.beginPath(); ctx.ellipse(bfX - 4, bfY, flap, 4, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(bfX + 4, bfY, flap, 4, 0.3, 0, Math.PI * 2); ctx.fill();
    }

    // Rótulo de diagnóstico botánico junto a la planta si hay síntoma activo
    if (this.symptom !== 'healthy' && this.symptomBanner) {
      const bw = Math.min(w - 40, 440);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.beginPath(); ctx.roundRect(w / 2 - bw / 2, soilY + 14, bw, 30, 8); ctx.fill();
      ctx.strokeStyle = isSevere ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = this.feedbackColor;
      ctx.font = 'bold 11.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.symptomBanner, w / 2, soilY + 33);
    }

    // Partículas
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // 5. Panel Superior de Diagnóstico Agronómico
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fillRect(14, 10, w - 28, 110);
    ctx.strokeStyle = isSevere ? '#ef4444' : this.symptom !== 'healthy' ? '#f59e0b' : '#22c55e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(14, 10, w - 28, 110);

    const exitBtn = { action: 'exit', x: w - 96, y: 18, w: 72, h: 28 };
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.roundRect(exitBtn.x, exitBtn.y, exitBtn.w, exitBtn.h, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✕ Salir', exitBtn.x + exitBtn.w / 2, exitBtn.y + 18);
    this.overlayButtons.push(exitBtn);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`🌱 ${this.crop.badge}`, 28, 33);

    // Dosis aplicadas y errores restantes
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = this.nApplied > this.crop.maxN ? '#fde047' : '#86efac';
    ctx.fillText(`N: ${this.nApplied}/${this.crop.maxN}`, 28, 54);
    ctx.fillStyle = this.pApplied > this.crop.maxP ? '#fdba74' : '#fdba74';
    ctx.fillText(`P: ${this.pApplied}/${this.crop.maxP}`, 120, 54);
    ctx.fillStyle = this.kApplied > this.crop.maxK ? '#f87171' : '#f9a8d4';
    ctx.fillText(`K: ${this.kApplied}/${this.crop.maxK}`, 212, 54);
    ctx.fillStyle = this.mistakes > 0 ? '#fbbf24' : '#cbd5e1';
    ctx.fillText(`Errores orden: ${this.mistakes}/${this.maxMistakes}`, 305, 54);

    // Progreso de 4 fases
    const barX = 480;
    const barW = Math.min(200, w - 590);
    if (barW > 60) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, 44, barW, 12);
      for (let s = 0; s < 4; s++) {
        const sw = (barW - 10) / 4;
        ctx.fillStyle = s < this.hits ? '#22c55e' : '#475569';
        ctx.fillRect(barX + 2 + s * (sw + 2), 46, sw, 8);
      }
    }

    const stageText = this.ended ? this.feedback : this.crop.stageLabels[this.stage] || this.crop.hint;
    ctx.fillStyle = this.ended ? this.feedbackColor : '#f8fafc';
    ctx.font = 'bold 12.5px sans-serif';
    ctx.fillText(stageText, 28, 82);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px sans-serif';
    ctx.fillText(
      '🔬 Elige libremente N, P o K en el orden agronómico correcto: equivocarte provoca síntomas reales de deficiencia o exceso.',
      28,
      104
    );

    if (!this.ended && this.feedbackTimer > 0) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(24, h - 134, w - 48, 28);
      ctx.fillStyle = this.feedbackColor;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.feedback, w / 2, h - 116);
    }

    // 6. Botones de sacos N, P, K (siempre habilitados para elección libre)
    this.buttons = [];
    const btnW = (w - 80) / 3;
    const btnH = 76;
    const btnY = h - 92;

    const nutrientMeta = [
      { key: 'N', label: '1. [N] NITRÓGENO', color: '#166534', border: '#4ade80', sub: 'Tallo verde y follaje' },
      { key: 'P', label: '2. [P] FÓSFORO', color: '#9a3412', border: '#fb923c', sub: 'Raíces y floración / espiga' },
      { key: 'K', label: '3. [K] POTASIO', color: '#9d174d', border: '#f472b6', sub: 'Llenado y calidad del fruto' }
    ];

    for (let i = 0; i < 3; i++) {
      const bx = 24 + i * (btnW + 16);
      const m = nutrientMeta[i];
      ctx.fillStyle = this.ended ? '#1e293b' : m.color;
      ctx.beginPath(); ctx.roundRect(bx, btnY, btnW, btnH, 10); ctx.fill();
      ctx.strokeStyle = this.ended ? '#475569' : m.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      this.drawFertilizerBag(ctx, bx + 12, btnY + 12, m.key);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(m.label, bx + 54, btnY + 32);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#f1f5f9';
      ctx.fillText(m.sub, bx + 54, btnY + 52);

      this.buttons.push({ key: m.key, x: bx, y: btnY, w: btnW, h: btnH });
    }

    // 7. Overlay de Derrota con diagnóstico completo
    if (this.ended && !this.won) {
      const bw = Math.min(480, w - 32);
      const bx = w / 2 - bw / 2;
      const by = h * 0.24;
      ctx.fillStyle = 'rgba(11, 19, 43, 0.93)';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, 144, 14); ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = this.feedbackColor;
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(this.symptomBanner || '⚠️ CULTIVO AFECTADO POR DESBALANCE N-P-K', w / 2, by + 34);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px sans-serif';
      ctx.fillText('Observa los síntomas de la planta y respeta el orden nutricional.', w / 2, by + 64);

      const retryBtn = { action: 'retry', x: w / 2 - 150, y: by + 86, w: 180, h: 38 };
      const quitBtn = { action: 'exit', x: w / 2 + 46, y: by + 86, w: 104, h: 38 };
      ctx.fillStyle = '#10b981';
      ctx.beginPath(); ctx.roundRect(retryBtn.x, retryBtn.y, retryBtn.w, retryBtn.h, 8); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('🔄 Reintentar Cultivo', retryBtn.x + retryBtn.w / 2, retryBtn.y + 24);

      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.roundRect(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h, 8); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Salir', quitBtn.x + quitBtn.w / 2, quitBtn.y + 24);

      this.overlayButtons.push(retryBtn, quitBtn);
    }
  }

  getPalette() {
    switch (this.symptom) {
      case 'excess_k':
        return { stem: '#111827', stemLight: '#1f2937', leaf: '#18181b', leafLight: '#27272a', vein: '#09090b', border: '#000000', fruit: '#0f172a', corn: '#111827', tassel: '#1f2937' };
      case 'excess_n':
        return { stem: '#a16207', stemLight: '#ca8a04', leaf: '#eab308', leafLight: '#fef08a', vein: '#854d0e', border: '#92400e', fruit: '#ca8a04', corn: '#a16207', tassel: '#ca8a04' };
      case 'excess_p':
        return { stem: '#3f6212', stemLight: '#84cc16', leaf: '#d9f99d', leafLight: '#fef9c3', vein: '#14532d', border: '#65a30d', fruit: '#a3e635', corn: '#bef264', tassel: '#ca8a04' };
      case 'def_n':
        return { stem: '#65a30d', stemLight: '#a3e635', leaf: '#d9f99d', leafLight: '#fef08a', vein: '#eab308', border: '#ca8a04', fruit: '#eab308', corn: '#fde047', tassel: '#ca8a04' };
      case 'def_p':
        return { stem: '#581c87', stemLight: '#7e22ce', leaf: '#6b21a8', leafLight: '#a855f7', vein: '#c084fc', border: '#4c1d95', fruit: '#9333ea', corn: '#a855f7', tassel: '#7e22ce' };
      case 'def_k':
        return { stem: '#166534', stemLight: '#22c55e', leaf: '#4d7c0f', leafLight: '#a3e635', vein: '#bbf7d0', border: '#9a3412', fruit: '#ea580c', corn: '#d97706', tassel: '#b45309' };
      default:
        return { stem: '#166534', stemLight: '#22c55e', leaf: '#15803d', leafLight: '#4ade80', vein: '#bbf7d0', border: '#14532d', fruit: '#dc2626', corn: '#facc15', tassel: '#eab308' };
    }
  }

  drawDetailedRoots(ctx, x, y) {
    const stunted = this.symptom === 'def_p' ? 0.48 : 1;
    const depth = (24 + this.plantGrowth * 48 + this.pApplied * 22) * stunted;
    ctx.save();
    ctx.strokeStyle = this.symptom === 'excess_k' ? '#18181b' : this.symptom === 'def_p' ? '#c084fc' : '#e7d5b5';
    ctx.lineCap = 'round';

    const branches = [
      { dx: 0, dy: depth, w: 4 },
      { dx: (-28 - this.pApplied * 16) * stunted, dy: depth * 0.78, w: 3 },
      { dx: (30 + this.pApplied * 16) * stunted, dy: depth * 0.82, w: 3 },
      { dx: (-52 - this.pApplied * 20) * stunted, dy: depth * 0.55, w: 2 },
      { dx: (54 + this.pApplied * 20) * stunted, dy: depth * 0.52, w: 2 }
    ];
    for (const b of branches) {
      ctx.lineWidth = b.w;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + b.dx * 0.45, y + b.dy * 0.45, x + b.dx, y + b.dy);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + b.dx * 0.55, y + b.dy * 0.55);
      ctx.lineTo(x + b.dx * 0.8 + (b.dx >= 0 ? 12 : -12), y + b.dy * 0.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBotanicalLeaf(ctx, x, y, len, wid, angle, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = pal.leaf;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.3, -wid, len * 0.78, -wid * 0.75, len, 0);
    ctx.bezierCurveTo(len * 0.78, wid * 0.75, len * 0.3, wid, 0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.leafLight;
    ctx.globalAlpha = 0.48;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.3, -wid, len * 0.78, -wid * 0.75, len, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Borde quemado grueso si hay deficiencia de K o exceso de N
    ctx.strokeStyle = pal.border || pal.stem;
    ctx.lineWidth = this.symptom === 'def_k' || this.symptom === 'excess_n' ? 2.6 : 1.2;
    ctx.stroke();

    // Puntas quemadas en exceso N o necrosis marginal en deficiencia K
    if (this.symptom === 'def_k' || this.symptom === 'excess_n') {
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.arc(len * 0.9, 0, Math.max(2.5, wid * 0.32), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = pal.vein;
    ctx.lineWidth = this.symptom === 'excess_p' ? 2.0 : 1.3;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(len * 0.9, 0);
    for (let t = 0.25; t <= 0.72; t += 0.22) {
      ctx.moveTo(len * t, 0);
      ctx.lineTo(len * (t + 0.14), -wid * 0.48);
      ctx.moveTo(len * t, 0);
      ctx.lineTo(len * (t + 0.14), wid * 0.48);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawTomatoFruitPlant(ctx, x, y) {
    const pal = this.getPalette();
    const g = this.plantGrowth;
    const isStressed = this.symptom !== 'healthy';
    const sway = !isStressed ? Math.sin(this.swayTime) * 4 : 0;
    const droop = isStressed ? 0.3 : 0;
    const stemH = 68 + g * 112;

    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 12, y - Math.max(85, stemH + 10), 6, Math.max(85, stemH + 10));

    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = 5 + g * 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 10, y - stemH * 0.4, x + 8 + sway * 0.5, y - stemH * 0.72, x + sway, y - stemH);
    ctx.stroke();

    const branches = [
      { frac: 0.35, side: -1, len: 46 * g },
      { frac: 0.48, side: 1, len: 52 * g },
      { frac: 0.66, side: -1, len: 54 * g },
      { frac: 0.78, side: 1, len: 46 * g }
    ];
    for (const br of branches) {
      const bx = x + sway * br.frac;
      const by = y - stemH * br.frac;
      const ex = bx + br.side * br.len;
      const ey = by - 14 * g + droop * 28;
      ctx.strokeStyle = pal.stem;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + ex) / 2, by - 10, ex, ey);
      ctx.stroke();

      const baseAng = br.side === 1 ? -0.25 + droop : Math.PI + 0.25 - droop;
      this.drawBotanicalLeaf(ctx, ex, ey, 34 * g + 10, 12 * g + 4, baseAng, pal);
      this.drawBotanicalLeaf(ctx, (bx + ex) * 0.52, (by + ey) * 0.52, 26 * g + 8, 9 * g + 3, baseAng - 0.55 * br.side, pal);
      this.drawBotanicalLeaf(ctx, (bx + ex) * 0.58, (by + ey) * 0.58, 26 * g + 8, 9 * g + 3, baseAng + 0.5 * br.side, pal);
    }
    this.drawBotanicalLeaf(ctx, x + sway, y - stemH, 28 * g + 10, 10 * g + 3, -Math.PI / 2 - 0.35, pal);
    this.drawBotanicalLeaf(ctx, x + sway, y - stemH, 28 * g + 10, 10 * g + 3, -Math.PI / 2 + 0.35, pal);

    if (this.pApplied >= 1 && this.symptom !== 'def_p') {
      const flowerSpots = [
        { fx: x - 36 * g, fy: y - stemH * 0.72 },
        { fx: x + 38 * g, fy: y - stemH * 0.84 },
        { fx: x + sway - 10, fy: y - stemH * 0.94 }
      ];
      for (const fl of flowerSpots) {
        ctx.fillStyle = this.symptom === 'excess_k' ? '#1f2937' : '#fde047';
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.ellipse(fl.fx + Math.cos(a) * 6, fl.fy + Math.sin(a) * 6, 4.5, 2.2, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ea580c';
        ctx.beginPath(); ctx.arc(fl.fx, fl.fy, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (this.kApplied >= 1 && this.stage >= 3) {
      const ripe = this.kApplied >= 2 && this.stage >= 4;
      const r = ripe ? 14 : 8.5;
      const fruitCol = this.symptom === 'excess_k' ? '#0f172a' : this.symptom === 'excess_n' ? '#ca8a04' : ripe ? '#dc2626' : '#84cc16';
      const spots = [
        { fx: x - 34 * g, fy: y - stemH * 0.44 },
        { fx: x + 40 * g, fy: y - stemH * 0.56 },
        { fx: x - 38 * g, fy: y - stemH * 0.70 },
        { fx: x + 34 * g, fy: y - stemH * 0.82 }
      ];
      for (const sp of spots) {
        ctx.fillStyle = fruitCol;
        ctx.beginPath(); ctx.arc(sp.fx, sp.fy + 8, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(sp.fx - r * 0.3, sp.fy + 8 - r * 0.3, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  drawCornGrainPlant(ctx, x, y) {
    const pal = this.getPalette();
    const g = this.plantGrowth;
    const isStressed = this.symptom !== 'healthy';
    const sway = !isStressed ? Math.sin(this.swayTime) * 5 : 0;
    const droop = isStressed ? 26 : 0;
    const stalkH = 74 + g * 134;

    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = 8 + g * 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway * 0.4, y - stalkH * 0.5, x + sway, y - stalkH);
    ctx.stroke();

    const nodes = 5;
    for (let i = 1; i <= nodes; i++) {
      const f = i / (nodes + 0.5);
      const nx = x + sway * f;
      const ny = y - stalkH * f;
      ctx.fillStyle = pal.stemLight;
      ctx.fillRect(nx - 7, ny - 2, 14, 4);

      const side = i % 2 === 0 ? 1 : -1;
      const leafLen = (58 + (nodes - i) * 7) * (0.45 + g * 0.65);
      ctx.save();
      ctx.fillStyle = pal.leaf;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.quadraticCurveTo(nx + side * leafLen * 0.55, ny - 28 + droop * 0.5, nx + side * leafLen, ny + 14 + droop);
      ctx.quadraticCurveTo(nx + side * leafLen * 0.52, ny - 10 + droop * 0.5, nx, ny + 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.border || pal.stem;
      ctx.lineWidth = this.symptom === 'def_k' ? 2.4 : 1.0;
      ctx.stroke();
      ctx.strokeStyle = pal.vein;
      ctx.lineWidth = this.symptom === 'excess_p' ? 2.0 : 1.2;
      ctx.beginPath();
      ctx.moveTo(nx, ny + 3);
      ctx.quadraticCurveTo(nx + side * leafLen * 0.52, ny - 18 + droop * 0.5, nx + side * leafLen * 0.92, ny + 10 + droop);
      ctx.stroke();
      ctx.restore();
    }

    if (this.pApplied >= 1 && this.stage >= 3) {
      const tx = x + sway;
      const ty = y - stalkH;
      ctx.strokeStyle = pal.tassel;
      ctx.lineWidth = 2.4;
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + b * 9, ty - 18, tx + b * 16, ty - 34 + Math.abs(b) * 5);
        ctx.stroke();
      }
    }

    if (this.kApplied >= 1 && this.stage >= 4) {
      const cobs = [
        { cx: x + sway * 0.48 + 14, cy: y - stalkH * 0.48, rot: 0.32 },
        { cx: x + sway * 0.64 - 14, cy: y - stalkH * 0.64, rot: -0.32 }
      ];
      for (const cb of cobs) {
        ctx.save();
        ctx.translate(cb.cx, cb.cy);
        ctx.rotate(cb.rot);
        ctx.fillStyle = pal.corn;
        ctx.beginPath(); ctx.ellipse(0, -14, 10, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1;
        for (let gy = -28; gy <= 2; gy += 6) {
          ctx.beginPath(); ctx.moveTo(-8, gy); ctx.lineTo(8, gy); ctx.stroke();
        }
        ctx.fillStyle = pal.leaf;
        ctx.beginPath(); ctx.moveTo(-11, 8); ctx.quadraticCurveTo(-14, -10, -4, -30); ctx.lineTo(-2, 8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(11, 8); ctx.quadraticCurveTo(14, -10, 4, -30); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }

  drawFertilizerBag(ctx, x, y, nutrient) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x, y + 8, 32, 40);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y + 8, 32, 40);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 2, y + 6, 36, 4);
    ctx.fillStyle = nutrient === 'N' ? '#15803d' : nutrient === 'P' ? '#c2410c' : '#be185d';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(nutrient, x + 16, y + 34);
  }
}
