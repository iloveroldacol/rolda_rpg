/**
 * ROLDA RPG2D — Minijuego de Cultivos y Nutrición Agrícola (N-P-K)
 *
 * Dos tipos de cultivo alternados con botánica detallada en lienzo:
 *  1. 🍅 CULTIVO DE FRUTO (Tomate del Valle):
 *     Secuencia: N (Crecimiento) → P (Raíz y Floración) → K (Llenado 1) → K (Llenado Final 2x Potasio!)
 *     Máximos seguros: N ≤ 1, P ≤ 1, K ≤ 2.
 *  2. 🌽 CULTIVO DE GRAMÍNEAS (Maíz del Valle):
 *     Secuencia: N (Brote 1) → N (Elongación 2x Doble Nitrógeno!) → P (Raíz y Espiga) → K (Llenado de Grano)
 *     Máximos seguros: N ≤ 2, P ≤ 1, K ≤ 1.
 *
 * Sobredosis (pérdida inmediata con daño visual claro):
 *  - Exceso de NITRÓGENO (N) → Las hojas se tornan AMARILLAS (clorosis) y el cultivo se pierde.
 *  - Exceso de POTASIO (K)   → El cultivo se quema y se pone NEGRO (necrosis) y se pierde.
 */

const CROP_PRESETS = [
  {
    id: 'fruit',
    badge: '🍅 CULTIVO DE FRUTO — Tomate del Valle',
    hint: 'Cultivo de fruto: requiere Nitrógeno, Fósforo y al final AL MENOS 2 DOSIS DE POTASIO (K) para llenar el fruto.',
    sequence: ['N', 'P', 'K', 'K'],
    maxN: 1,
    maxP: 1,
    maxK: 2,
    stageLabels: [
      'Fase 1/4: Crecimiento vegetativo y follaje (requiere N)',
      'Fase 2/4: Raíces profundas y floración amarilla (requiere P)',
      'Fase 3/4: Cuajado e inicio de llenado de frutos (requiere 1ª dosis de K)',
      'Fase 4/4: Llenado final, peso y maduración roja (requiere 2ª dosis de K)'
    ]
  },
  {
    id: 'grain',
    badge: '🌽 CULTIVO DE GRAMÍNEAS — Maíz del Valle',
    hint: 'Cultivo de gramíneas: requiere DOBLE NITRÓGENO (N + N) para tallo vigoroso, luego Fósforo (P) y Potasio (K).',
    sequence: ['N', 'N', 'P', 'K'],
    maxN: 2,
    maxP: 1,
    maxK: 1,
    stageLabels: [
      'Fase 1/4: Brote inicial de la gramínea (requiere 1ª dosis de N)',
      'Fase 2/4: Elongación alta de caña y hojas largas (requiere 2ª dosis de N)',
      'Fase 3/4: Raíces fuertes y espigado dorado (requiere P)',
      'Fase 4/4: Llenado de granos en la mazorca (requiere K)'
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
    this.score = 0;
    this.nApplied = 0;
    this.pApplied = 0;
    this.kApplied = 0;

    // 'healthy' | 'yellow_n' | 'black_k'
    this.damageState = 'healthy';
    this.ended = false;
    this.won = false;
    this.winTimer = 0;

    this.feedback = '';
    this.feedbackColor = '#fef3c7';
    this.feedbackTimer = 0;
    this.particles = [];
    this.plantGrowth = 0.22;
    this.targetPlantGrowth = 0.28;
    this.swayTime = 0;

    this.buttons = [];
    this.overlayButtons = [];
    this.handleClick = this.onClick.bind(this);
    this.handleKeyDown = this.onKeyDown.bind(this);
  }

  pickNextCrop() {
    // Alterna de forma variada entre Fruto y Gramínea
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
    this.score = 0;
    this.nApplied = 0;
    this.pApplied = 0;
    this.kApplied = 0;
    this.damageState = 'healthy';
    this.ended = false;
    this.won = false;
    this.winTimer = 0;
    this.plantGrowth = 0.22;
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

  chooseNutrient(key) {
    if (this.ended || this.stage >= this.crop.sequence.length) return;
    const expected = this.crop.sequence[this.stage];

    // 1. Verificar sobredosis tóxica INMEDIATA de Nitrógeno o Potasio (incluso fuera de turno!)
    if (key === 'N' && this.nApplied >= this.crop.maxN) {
      this.nApplied++;
      this.damageState = 'yellow_n';
      this.ended = true;
      this.won = false;
      this.feedback = '☠️ ¡EXCESO DE NITRÓGENO! Las hojas se pusieron amarillas (clorosis) y perdiste el cultivo.';
      this.feedbackColor = '#fde047';
      this.feedbackTimer = 600;
      this.spawnParticles('OVER_N');
      return;
    }

    if (key === 'K' && this.kApplied >= this.crop.maxK) {
      this.kApplied++;
      this.damageState = 'black_k';
      this.ended = true;
      this.won = false;
      this.feedback = '☠️ ¡EXCESO DE POTASIO! El cultivo se quemó, se puso negro y se perdió.';
      this.feedbackColor = '#f87171';
      this.feedbackTimer = 600;
      this.spawnParticles('OVER_K');
      return;
    }

    // 2. Verificar si coincide con la fase agronómica actual
    if (key === expected) {
      if (key === 'N') this.nApplied++;
      if (key === 'P') this.pApplied++;
      if (key === 'K') this.kApplied++;

      this.hits++;
      this.score += 100;
      this.stage++;
      this.targetPlantGrowth = 0.28 + (this.stage / this.crop.sequence.length) * 0.72;
      this.spawnParticles(key);

      if (this.stage >= this.crop.sequence.length) {
        this.ended = true;
        this.won = true;
        this.winTimer = 115; // ~1.9s para admirar la planta madura
        this.feedback =
          this.crop.id === 'fruit'
            ? '🏆🍅 ¡COSECHA DE FRUTO PERFECTA! Doble Potasio completó el llenado.'
            : '🏆🌽 ¡GRAMÍNEA VIGOROSA! Doble Nitrógeno, Fósforo y Potasio ideales.';
        this.feedbackColor = '#4ade80';
        this.feedbackTimer = 300;
      } else {
        this.feedback = `✅ ¡Dosis de ${key} absorbida! Siguiente: ${this.crop.stageLabels[this.stage]}`;
        this.feedbackColor = '#86efac';
        this.feedbackTimer = 240;
      }
    } else {
      // Si el jugador aplica N o K fuera de turno, igual se acumula en el suelo y acerca la toxicidad!
      if (key === 'N') {
        this.nApplied++;
        if (this.nApplied > this.crop.maxN) {
          this.damageState = 'yellow_n';
          this.ended = true;
          this.won = false;
          this.feedback = '☠️ ¡EXCESO DE NITRÓGENO! Las hojas se tornaron amarillas y el cultivo murió.';
          this.feedbackColor = '#fde047';
          this.feedbackTimer = 600;
          this.spawnParticles('OVER_N');
          return;
        }
      } else if (key === 'K') {
        this.kApplied++;
        if (this.kApplied > this.crop.maxK) {
          this.damageState = 'black_k';
          this.ended = true;
          this.won = false;
          this.feedback = '☠️ ¡EXCESO DE POTASIO! El cultivo se ennegreció por quemadura salina y se perdió.';
          this.feedbackColor = '#f87171';
          this.feedbackTimer = 600;
          this.spawnParticles('OVER_K');
          return;
        }
      }
      this.feedback = `⚠️ ¡Cuidado! En esta fase la planta necesita ${expected} (no ${key}). ¡No te excedas o dañarás el cultivo!`;
      this.feedbackColor = '#fb923c';
      this.feedbackTimer = 220;
    }
  }

  spawnParticles(kind) {
    const color =
      kind === 'OVER_N'
        ? '#facc15'
        : kind === 'OVER_K'
        ? '#111827'
        : kind === 'N'
        ? '#22c55e'
        : kind === 'P'
        ? '#fb923c'
        : '#f43f5e';
    const w = this.canvas.width;
    const h = this.canvas.height;
    for (let i = 0; i < 34; i++) {
      this.particles.push({
        x: w * 0.5 + (Math.random() - 0.5) * 120,
        y: h * 0.52 + (Math.random() - 0.5) * 80,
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
    this.overlayButtons = [];

    // 1. Cielo agrícola del Valle del Cauca + montañas lejanas + sol cálido
    const gradSky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    gradSky.addColorStop(0, this.damageState === 'black_k' ? '#334155' : '#38bdf8');
    gradSky.addColorStop(1, this.damageState === 'yellow_n' ? '#fef08a' : '#dbeafe');
    ctx.fillStyle = gradSky;
    ctx.fillRect(0, 0, w, h * 0.56);

    // Sol
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(w - 92, 165, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.beginPath(); ctx.arc(w - 92, 165, 42, 0, Math.PI * 2); ctx.fill();

    // Colinas verdes del Valle de Roldanillo
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    ctx.quadraticCurveTo(w * 0.24, h * 0.38, w * 0.52, h * 0.52);
    ctx.quadraticCurveTo(w * 0.78, h * 0.36, w, h * 0.54);
    ctx.lineTo(w, h * 0.56);
    ctx.closePath();
    ctx.fill();

    // 2. Corte transversal de suelo agrícola fértil (pasto superficial + tierra orgánica + subsuelo)
    const soilY = h * 0.58;
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, soilY - 6, w, 10);

    const gradSoil = ctx.createLinearGradient(0, soilY, 0, h);
    gradSoil.addColorStop(0, '#6b3e1d');
    gradSoil.addColorStop(0.45, '#4a2810');
    gradSoil.addColorStop(1, '#2b1608');
    ctx.fillStyle = gradSoil;
    ctx.fillRect(0, soilY, w, h - soilY);

    // Textura de terrones y piedritas en la tierra
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 89) % (w - 40)) + 20;
      const ry = soilY + 14 + ((i * 37) % Math.max(40, h * 0.16));
      ctx.beginPath(); ctx.ellipse(rx, ry, 7, 3.5, 0.2, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Dibujar la planta botánica DETALLADA (Raíces subterráneas + Tallo + Hojas con nervaduras + Flores + Frutos/Mazorcas)
    const plantX = w * 0.5;
    const plantY = soilY + 4;
    this.drawDetailedRoots(ctx, plantX, plantY);
    if (this.crop.id === 'fruit') {
      this.drawTomatoFruitPlant(ctx, plantX, plantY);
    } else {
      this.drawCornGrainPlant(ctx, plantX, plantY);
    }

    // Partículas de absorción / toxicidad
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // 4. Panel Superior de Diagnóstico Agronómico (N-P-K + Tipo de Cultivo)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.93)';
    ctx.fillRect(18, 12, w - 36, 114);
    ctx.strokeStyle =
      this.damageState === 'black_k' ? '#ef4444' : this.damageState === 'yellow_n' ? '#facc15' : '#22c55e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(18, 12, w - 36, 114);

    // Botón Salir en esquina superior derecha del panel
    const exitBtn = { action: 'exit', x: w - 98, y: 20, w: 68, h: 26 };
    ctx.fillStyle = '#475569';
    ctx.fillRect(exitBtn.x, exitBtn.y, exitBtn.w, exitBtn.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Salir', exitBtn.x + exitBtn.w / 2, exitBtn.y + 17);
    this.overlayButtons.push(exitBtn);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`🌱 ${this.crop.badge}`, 32, 36);

    // Indicador de dosis aplicadas vs límite máximo
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = this.nApplied > this.crop.maxN ? '#fde047' : '#86efac';
    ctx.fillText(`N: ${this.nApplied}/${this.crop.maxN}`, 32, 58);
    ctx.fillStyle = '#fdba74';
    ctx.fillText(`P: ${this.pApplied}/${this.crop.maxP}`, 132, 58);
    ctx.fillStyle = this.kApplied > this.crop.maxK ? '#f87171' : '#f9a8d4';
    ctx.fillText(`K: ${this.kApplied}/${this.crop.maxK}`, 232, 58);

    // Barra de progreso de 4 fases
    const barX = 338;
    const barY = 47;
    const barW = Math.min(240, w - 460);
    if (barW > 60) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, barY, barW, 12);
      for (let s = 0; s < 4; s++) {
        const sw = (barW - 10) / 4;
        ctx.fillStyle = s < this.hits ? '#22c55e' : '#475569';
        ctx.fillRect(barX + 2 + s * (sw + 2), barY + 2, sw, 8);
      }
    }

    // Instrucción actual de fase o estado
    const stageText = this.ended
      ? this.feedback
      : this.crop.stageLabels[this.stage] || this.crop.hint;
    ctx.fillStyle = this.ended ? this.feedbackColor : '#f8fafc';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(stageText, 32, 86);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11.5px sans-serif';
    ctx.fillText(
      '⚠️ Sobredosis: exceso de N vuelve las hojas AMARILLAS (pierdes) • exceso de K vuelve la planta NEGRA (pierdes)',
      32,
      110
    );

    // Feedback flotante si no ha terminado
    if (!this.ended && this.feedbackTimer > 0) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(28, h - 138, w - 56, 30);
      ctx.fillStyle = this.feedbackColor;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.feedback, w / 2, h - 118);
    }

    // 5. Botones de sacos de fertilizante N, P, K (o overlay de Derrota con Reintentar)
    this.buttons = [];
    const btnW = (w - 96) / 3;
    const btnH = 78;
    const btnY = h - 96;

    const nutrientMeta = [
      { key: 'N', label: '1. [N] NITRÓGENO', color: '#166534', border: '#4ade80', sub: 'Tallo y Follaje (2x Gramíneas)' },
      { key: 'P', label: '2. [P] FÓSFORO', color: '#9a3412', border: '#fb923c', sub: 'Raíces y Floración / Espiga' },
      { key: 'K', label: '3. [K] POTASIO', color: '#9d174d', border: '#f472b6', sub: 'Llenado (2x en Cultivo Fruto)' }
    ];

    for (let i = 0; i < 3; i++) {
      const bx = 32 + i * (btnW + 16);
      const m = nutrientMeta[i];
      ctx.fillStyle = this.ended ? '#1e293b' : m.color;
      ctx.fillRect(bx, btnY, btnW, btnH);
      ctx.strokeStyle = this.ended ? '#475569' : m.border;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, btnY, btnW, btnH);

      this.drawFertilizerBag(ctx, bx + 12, btnY + 13, m.key);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(m.label, bx + 54, btnY + 33);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#f1f5f9';
      ctx.fillText(m.sub, bx + 54, btnY + 54);

      this.buttons.push({ key: m.key, x: bx, y: btnY, w: btnW, h: btnH });
    }

    // Overlay de Derrota por Sobredosis (Amarillo por exceso N / Negro por exceso K)
    if (this.ended && !this.won) {
      const bx = w / 2 - 220;
      const by = h * 0.25;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
      ctx.fillRect(bx, by, 440, 134);
      ctx.strokeStyle = this.damageState === 'yellow_n' ? '#facc15' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, 440, 134);

      ctx.textAlign = 'center';
      ctx.fillStyle = this.damageState === 'yellow_n' ? '#fde047' : '#f87171';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(
        this.damageState === 'yellow_n'
          ? '⚠️ EXCESO DE NITRÓGENO — HOJAS AMARILLAS'
          : '☠️ EXCESO DE POTASIO — CULTIVO QUEMADO (NEGRO)',
        w / 2,
        by + 34
      );
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12.5px sans-serif';
      ctx.fillText('El cultivo sufrió toxicidad nutricional y se perdió.', w / 2, by + 62);

      const retryBtn = { action: 'retry', x: w / 2 - 150, y: by + 80, w: 180, h: 36 };
      const quitBtn = { action: 'exit', x: w / 2 + 46, y: by + 80, w: 104, h: 36 };
      ctx.fillStyle = '#10b981';
      ctx.fillRect(retryBtn.x, retryBtn.y, retryBtn.w, retryBtn.h);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('🔄 Reintentar Cultivo', retryBtn.x + retryBtn.w / 2, retryBtn.y + 23);

      ctx.fillStyle = '#64748b';
      ctx.fillRect(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Salir', quitBtn.x + quitBtn.w / 2, quitBtn.y + 23);

      this.overlayButtons.push(retryBtn, quitBtn);
    }
  }

  getPalette() {
    if (this.damageState === 'black_k') {
      return {
        stem: '#111827',
        stemLight: '#1f2937',
        leaf: '#18181b',
        leafLight: '#27272a',
        vein: '#09090b',
        fruit: '#0f172a',
        fruitHighlight: '#334155',
        corn: '#111827',
        tassel: '#1f2937'
      };
    }
    if (this.damageState === 'yellow_n') {
      return {
        stem: '#a16207',
        stemLight: '#ca8a04',
        leaf: '#eab308',
        leafLight: '#fef08a',
        vein: '#854d0e',
        fruit: '#ca8a04',
        fruitHighlight: '#fef9c3',
        corn: '#a16207',
        tassel: '#ca8a04'
      };
    }
    return {
      stem: '#166534',
      stemLight: '#22c55e',
      leaf: '#15803d',
      leafLight: '#4ade80',
      vein: '#bbf7d0',
      fruit: '#dc2626',
      fruitHighlight: '#fca5a5',
      corn: '#facc15',
      tassel: '#eab308'
    };
  }

  drawDetailedRoots(ctx, x, y) {
    const depth = 22 + this.plantGrowth * 48 + this.pApplied * 22;
    ctx.save();
    ctx.strokeStyle = this.damageState === 'black_k' ? '#18181b' : '#e7d5b5';
    ctx.lineCap = 'round';

    const branches = [
      { dx: 0, dy: depth, w: 4 },
      { dx: -28 - this.pApplied * 16, dy: depth * 0.78, w: 3 },
      { dx: 30 + this.pApplied * 16, dy: depth * 0.82, w: 3 },
      { dx: -52 - this.pApplied * 20, dy: depth * 0.55, w: 2 },
      { dx: 54 + this.pApplied * 20, dy: depth * 0.52, w: 2 }
    ];
    for (const b of branches) {
      ctx.lineWidth = b.w;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + b.dx * 0.45, y + b.dy * 0.45, x + b.dx, y + b.dy);
      ctx.stroke();
      // Raicillas secundarias finas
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

    // Lámina foliada puntiaguda con sombreado de dos tonos
    ctx.fillStyle = pal.leaf;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.3, -wid, len * 0.78, -wid * 0.75, len, 0);
    ctx.bezierCurveTo(len * 0.78, wid * 0.75, len * 0.3, wid, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Mitad iluminada superior
    ctx.fillStyle = pal.leafLight;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.3, -wid, len * 0.78, -wid * 0.75, len, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Borde y nervadura central + nervaduras laterales
    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = pal.vein;
    ctx.lineWidth = 1.3;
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
    const sway = this.damageState === 'healthy' ? Math.sin(this.swayTime) * 4 : 0;
    const droop = this.damageState !== 'healthy' ? 0.28 : 0;
    const stemH = 68 + g * 112;

    // Estaca de madera agrícola de soporte para tomatera
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 12, y - Math.max(85, stemH + 10), 6, Math.max(85, stemH + 10));

    // Tallo principal curvado con grosor orgánico y ramas laterales
    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = 5 + g * 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 10, y - stemH * 0.4, x + 8 + sway * 0.5, y - stemH * 0.72, x + sway, y - stemH);
    ctx.stroke();

    // Ramas laterales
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

      // Follaje compuesto de 3 hojas detalladas con nervaduras en cada rama
      const baseAng = br.side === 1 ? -0.25 + droop : Math.PI + 0.25 - droop;
      this.drawBotanicalLeaf(ctx, ex, ey, 34 * g + 10, 12 * g + 4, baseAng, pal);
      this.drawBotanicalLeaf(ctx, (bx + ex) * 0.52, (by + ey) * 0.52, 26 * g + 8, 9 * g + 3, baseAng - 0.55 * br.side, pal);
      this.drawBotanicalLeaf(ctx, (bx + ex) * 0.58, (by + ey) * 0.58, 26 * g + 8, 9 * g + 3, baseAng + 0.5 * br.side, pal);
    }
    // Brote apical superior
    this.drawBotanicalLeaf(ctx, x + sway, y - stemH, 28 * g + 10, 10 * g + 3, -Math.PI / 2 - 0.35, pal);
    this.drawBotanicalLeaf(ctx, x + sway, y - stemH, 28 * g + 10, 10 * g + 3, -Math.PI / 2 + 0.35, pal);

    // Flores amarillas en estrella (cuando se aplica Fósforo P)
    if (this.pApplied >= 1) {
      const flowerSpots = [
        { fx: x - 36 * g, fy: y - stemH * 0.72 },
        { fx: x + 38 * g, fy: y - stemH * 0.84 },
        { fx: x + sway - 10, fy: y - stemH * 0.94 }
      ];
      for (const fl of flowerSpots) {
        ctx.fillStyle = this.damageState === 'black_k' ? '#1f2937' : '#fde047';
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

    // Frutos de tomate (1ª dosis K = tomates verdes pequeños cuajando; 2ª dosis K = tomates rojos grandes y brillantes!)
    if (this.kApplied >= 1) {
      const ripe = this.kApplied >= 2;
      const r = ripe ? 14 : 8.5;
      const fruitCol =
        this.damageState === 'black_k'
          ? '#0f172a'
          : this.damageState === 'yellow_n'
          ? '#ca8a04'
          : ripe
          ? '#dc2626'
          : '#84cc16';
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
        // Brillo del fruto
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(sp.fx - r * 0.3, sp.fy + 8 - r * 0.3, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
        // Cáliz estrellado verde encima del tomate
        ctx.fillStyle = pal.stem;
        ctx.beginPath();
        ctx.moveTo(sp.fx - 6, sp.fy + 8 - r + 2);
        ctx.lineTo(sp.fx, sp.fy + 8 - r - 4);
        ctx.lineTo(sp.fx + 6, sp.fy + 8 - r + 2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  drawCornGrainPlant(ctx, x, y) {
    const pal = this.getPalette();
    const g = this.plantGrowth;
    const sway = this.damageState === 'healthy' ? Math.sin(this.swayTime) * 5 : 0;
    const droop = this.damageState !== 'healthy' ? 24 : 0;
    const stalkH = 74 + g * 134;

    // Caña alta de Maíz (gramínea) con nudos claramente marcados
    ctx.strokeStyle = pal.stem;
    ctx.lineWidth = 8 + g * 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway * 0.4, y - stalkH * 0.5, x + sway, y - stalkH);
    ctx.stroke();

    // Brillo lateral de la caña + nudos horizontales
    const nodes = 5;
    for (let i = 1; i <= nodes; i++) {
      const f = i / (nodes + 0.5);
      const nx = x + sway * f;
      const ny = y - stalkH * f;
      ctx.fillStyle = pal.stemLight;
      ctx.fillRect(nx - 7, ny - 2, 14, 4);

      // Largas hojas acintadas arqueadas típicas de las gramíneas (alternando izquierda/derecha)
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
      ctx.strokeStyle = pal.vein;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(nx, ny + 3);
      ctx.quadraticCurveTo(nx + side * leafLen * 0.52, ny - 18 + droop * 0.5, nx + side * leafLen * 0.92, ny + 10 + droop);
      ctx.stroke();
      ctx.restore();
    }

    // Espiga plumosa (inflorescencia masculina del maíz tras aplicar Fósforo P)
    if (this.pApplied >= 1) {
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

    // Mazorcas doradas con granos visibles y hojas envolventes (al aplicar Potasio K)
    if (this.kApplied >= 1) {
      const cobs = [
        { cx: x + sway * 0.48 + 14, cy: y - stalkH * 0.48, rot: 0.32 },
        { cx: x + sway * 0.64 - 14, cy: y - stalkH * 0.64, rot: -0.32 }
      ];
      for (const cb of cobs) {
        ctx.save();
        ctx.translate(cb.cx, cb.cy);
        ctx.rotate(cb.rot);
        // Mazorca con granos dorados
        ctx.fillStyle = pal.corn;
        ctx.beginPath(); ctx.ellipse(0, -14, 10, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1;
        for (let gy = -28; gy <= 2; gy += 6) {
          ctx.beginPath(); ctx.moveTo(-8, gy); ctx.lineTo(8, gy); ctx.stroke();
        }
        // Envoltura verde (capacho) abrazando la mazorca
        ctx.fillStyle = pal.leaf;
        ctx.beginPath();
        ctx.moveTo(-11, 8); ctx.quadraticCurveTo(-14, -10, -4, -30); ctx.lineTo(-2, 8); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(11, 8); ctx.quadraticCurveTo(14, -10, 4, -30); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill();
        // Barbas de choclo doradas arriba
        ctx.strokeStyle = this.damageState === 'black_k' ? '#111827' : '#d97706';
        ctx.lineWidth = 1.4;
        for (let s = -4; s <= 4; s += 2) {
          ctx.beginPath(); ctx.moveTo(s, -34); ctx.lineTo(s * 1.8, -44); ctx.stroke();
        }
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
