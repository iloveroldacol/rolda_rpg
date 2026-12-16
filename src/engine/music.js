/**
 * ROLDA RPG2D — Motor Musical Colombiano Multi-Instrumento por Temporada
 * Cada temporada alterna arreglos claramente distinguibles en compás, instrumentación y timbre:
 *  - Temporada Baja ('calm'):
 *      1) Bambuco Andino 6/8 sincopado (estilo "Soy Colombiano") — tiple, guitarra y bandola/flauta
 *      2) Pasillo Andino 3/4 ("La Gata Golosa" — Dominio Público, Fulgencio García 1912)
 *  - Temporada Estudiantil ('school'):
 *      1) Vallenato Clásico Paseo (estilo "La Gota Fría") — acordeón en terceras, caja vallenata y guacharaca
 *  - Temporada Decembrina ('december'):
 *      1) Cumbia Navideña 1 (estilo "Adonay") — clarinete/metales, tambora, llamador y campanitas
 *      2) Cumbia Navideña 2 / Parranda (estilo "Coqueta") — ritmo fiestero, punteo brillante y güiro
 *  - Temporada Media ('august') y Alta Turismo ('paragliding'):
 *      1) Cumbia Tradicional Sabanera (estilo "Los Sabanales") — acordeón/gaita sabanera, tambora y llamador
 *      2) Salsa Caleña / Tropical — piano montuno, bajo tumbao, clave 2-3 y campana salsera
 *
 * Compatible también con pistas reales opcionales en assets/audio/<temporada>.mp3.
 */

const F = {
  E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, 'F#3': 185.0, G3: 196.0, 'G#3': 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, 'C#4': 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, 'F#4': 369.99, G4: 392.0, 'G#4': 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, 'C#5': 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, 'F#5': 739.99, G5: 783.99, 'G#5': 830.61, A5: 880.0
};

const TRACKS = {
  // 1. BAMBUCO 6/8 SINCOPADO (estilo "Soy Colombiano") — compás 6/8 marcado, tiple y bandola
  bambuco: {
    label: 'Bambuco Andino 6/8 (Estilo Soy Colombiano)',
    bpm: 168,
    stepDiv: 2, // corcheas en 6/8 (6 pasos por compás)
    length: 24,
    instrument: 'bandola',
    groove: 'bambuco68',
    melody: [
      null, 'E4', 'A4', 'C5', 'B4', 'A4',
      'G#4', null, 'B4', 'E5', 'D5', 'B4',
      'C5', null, 'A4', 'C5', 'E5', 'D5',
      'B4', 'G#4', 'E4', 'A4', null, null
    ],
    harmony: [
      null, 'C4', 'E4', 'A4', 'G#4', 'E4',
      'E4', null, 'G#4', 'B4', 'B4', 'G#4',
      'A4', null, 'E4', 'A4', 'C5', 'B4',
      'G#4', 'E4', 'B3', 'E4', null, null
    ],
    chords: [
      ['A3', 'C4', 'E4'], null, ['A3', 'C4', 'E4'], null, ['A3', 'C4', 'E4'], ['A3', 'C4', 'E4'],
      ['E3', 'G#3', 'B3'], null, ['E3', 'G#3', 'B3'], null, ['E3', 'G#3', 'B3'], ['E3', 'G#3', 'B3'],
      ['D3', 'F3', 'A3'], null, ['D3', 'F3', 'A3'], null, ['A3', 'C4', 'E4'], null,
      ['E3', 'G#3', 'B3'], null, ['E3', 'G#3', 'B3'], ['A3', 'C4', 'E4'], null, null
    ],
    bass: [
      null, null, 'A2', null, 'E2', null,
      null, null, 'E2', null, 'B2', null,
      null, null, 'D3', null, 'A2', null,
      null, null, 'E2', 'A2', null, null
    ]
  },

  // 2. PASILLO 3/4 ("La Gata Golosa", Dominio Público — alegre vals andino en 3/4)
  pasillo: {
    label: 'Pasillo Andino 3/4 (La Gata Golosa)',
    bpm: 176,
    stepDiv: 2, // 6 corcheas por compás de 3/4
    length: 24,
    instrument: 'tiple_lead',
    groove: 'pasillo34',
    melody: [
      'E5', 'D5', 'C5', 'B4', 'A4', 'G#4',
      'A4', null, 'C5', 'E5', null, 'C5',
      'D5', 'C5', 'B4', 'A4', 'G#4', 'F#4',
      'E4', null, 'G#4', 'B4', 'E5', null
    ],
    harmony: [
      'C5', 'B4', 'A4', 'G#4', 'E4', 'E4',
      'E4', null, 'A4', 'C5', null, 'A4',
      'B4', 'A4', 'G#4', 'F#4', 'E4', 'D4',
      'B3', null, 'E4', 'G#4', 'B4', null
    ],
    chords: [
      null, null, ['A3', 'C4', 'E4'], null, ['A3', 'C4', 'E4'], null,
      null, null, ['A3', 'C4', 'E4'], null, ['A3', 'C4', 'E4'], null,
      null, null, ['D3', 'F3', 'A3'], null, ['E3', 'G#3', 'B3'], null,
      null, null, ['E3', 'G#3', 'B3'], null, ['E3', 'G#3', 'B3'], null
    ],
    bass: [
      'A2', null, null, null, 'E2', null,
      'A2', null, null, null, 'E2', null,
      'D3', null, null, null, 'E2', null,
      'E2', null, null, null, 'B2', null
    ]
  },

  // 3. VALLENATO CLÁSICO PASEO (estilo "La Gota Fría" — acordeón en terceras + caja + guacharaca)
  vallenato: {
    label: 'Vallenato Clásico Paseo (Estilo La Gota Fría)',
    bpm: 118,
    stepDiv: 4, // semicorcheas para fraseo vivo de acordeón y guacharaca
    length: 32,
    instrument: 'accordion',
    groove: 'vallenato',
    melody: [
      'G4', null, 'C5', null, 'E5', 'E5', 'D5', null,
      'C5', null, 'E5', null, 'G5', null, 'E5', null,
      'F5', null, 'D5', null, 'B4', 'B4', 'D5', null,
      'G5', null, 'F5', 'E5', 'D5', null, 'C5', null
    ],
    harmony: [
      'E4', null, 'G4', null, 'C5', 'C5', 'B4', null,
      'G4', null, 'C5', null, 'E5', null, 'C5', null,
      'D5', null, 'B4', null, 'G4', 'G4', 'B4', null,
      'E5', null, 'D5', 'C5', 'B4', null, 'G4', null
    ],
    chords: [],
    bass: [
      'C3', null, null, 'G2', null, null, 'C3', null,
      'C3', null, null, 'G2', null, null, 'E2', null,
      'G2', null, null, 'D3', null, null, 'G2', null,
      'G2', null, null, 'B2', null, null, 'C3', null
    ]
  },

  // 4. CUMBIA NAVIDEÑA 1 (estilo "Adonay" — clarinete/metales + tambora + llamador + campanitas)
  cumbia_nav1: {
    label: 'Cumbia Navideña 1 (Estilo Adonay)',
    bpm: 106,
    stepDiv: 4,
    length: 32,
    instrument: 'clarinet',
    groove: 'cumbia_navidad',
    melody: [
      'G4', null, 'C5', null, 'E5', null, 'G5', 'E5',
      'F5', null, 'D5', null, 'B4', null, null, null,
      'G4', null, 'B4', null, 'D5', null, 'F5', 'D5',
      'E5', null, 'C5', null, 'G4', null, null, null
    ],
    harmony: [
      'E4', null, 'G4', null, 'C5', null, 'E5', 'C5',
      'D5', null, 'B4', null, 'G4', null, null, null,
      'D4', null, 'G4', null, 'B4', null, 'D5', 'B4',
      'C5', null, 'G4', null, 'E4', null, null, null
    ],
    chords: [],
    bass: [
      'C3', null, null, null, 'E3', null, 'G2', null,
      'G2', null, null, null, 'B2', null, 'D3', null,
      'G2', null, null, null, 'D3', null, 'G2', null,
      'C3', null, null, null, 'G2', null, 'C3', null
    ]
  },

  // 5. CUMBIA NAVIDEÑA 2 / PARRANDA (estilo "Coqueta" — fiestera rápida con punteo y güiro)
  cumbia_nav2: {
    label: 'Cumbia Navideña 2 / Parranda (Estilo Coqueta)',
    bpm: 128,
    stepDiv: 4,
    length: 32,
    instrument: 'brass_festive',
    groove: 'cumbia_parranda',
    melody: [
      'A4', 'C5', 'E5', null, 'E5', 'D5', 'C5', null,
      'D5', 'E5', 'F5', null, 'D5', null, null, null,
      'B4', 'D5', 'G5', null, 'G5', 'F5', 'E5', null,
      'D5', 'C5', 'B4', null, 'A4', null, null, null
    ],
    harmony: [
      'E4', 'A4', 'C5', null, 'C5', 'B4', 'A4', null,
      'A4', 'C5', 'D5', null, 'A4', null, null, null,
      'G4', 'B4', 'D5', null, 'D5', 'C5', 'B4', null,
      'B4', 'A4', 'G#4', null, 'E4', null, null, null
    ],
    chords: [],
    bass: [
      'A2', null, null, null, 'E3', null, 'A2', null,
      'D3', null, null, null, 'A2', null, 'D3', null,
      'G2', null, null, null, 'D3', null, 'G2', null,
      'E2', null, null, null, 'G#2', null, 'A2', null
    ]
  },

  // 6. CUMBIA TRADICIONAL SABANERA (estilo "Los Sabanales" — acordeón sabanero cadencioso y tambora)
  cumbia_trad: {
    label: 'Cumbia Tradicional Sabanera (Estilo Los Sabanales)',
    bpm: 100,
    stepDiv: 4,
    length: 32,
    instrument: 'accordion',
    groove: 'cumbia_sabanera',
    melody: [
      null, 'E4', 'A4', null, 'C5', null, 'B4', 'A4',
      'G#4', null, 'B4', null, 'E5', null, null, null,
      null, 'E4', 'G#4', null, 'B4', null, 'D5', 'C5',
      'B4', null, 'G#4', null, 'A4', null, null, null
    ],
    harmony: [
      null, 'C4', 'E4', null, 'A4', null, 'G#4', 'E4',
      'E4', null, 'G#4', null, 'B4', null, null, null,
      null, 'B3', 'E4', null, 'G#4', null, 'B4', 'A4',
      'G#4', null, 'E4', null, 'E4', null, null, null
    ],
    chords: [],
    bass: [
      'A2', null, null, null, 'C3', null, 'E3', null,
      'E2', null, null, null, 'G#2', null, 'B2', null,
      'E2', null, null, null, 'B2', null, 'E3', null,
      'A2', null, null, null, 'E2', null, 'A2', null
    ]
  },

  // 7. SALSA CALEÑA / TROPICAL (piano montuno, bajo tumbao, clave 2-3 y campana salsera)
  salsa: {
    label: 'Salsa Caleña y Tropical Clásica',
    bpm: 144,
    stepDiv: 4,
    length: 32,
    instrument: 'piano_montuno',
    groove: 'salsa',
    melody: [
      'C5', null, 'E5', 'G5', null, 'E5', null, 'A5',
      null, 'G5', null, 'E5', 'F5', null, 'D5', null,
      'B4', null, 'D5', 'F5', null, 'D5', null, 'G5',
      null, 'F5', null, 'D5', 'E5', null, 'C5', null
    ],
    harmony: [],
    chords: [
      ['C4', 'E4', 'G4'], null, null, ['C4', 'E4', 'G4'], null, null, ['A3', 'C4', 'E4'], null,
      null, ['F3', 'A3', 'C4'], null, null, ['F3', 'A3', 'C4'], null, ['G3', 'B3', 'D4'], null,
      ['G3', 'B3', 'D4'], null, null, ['G3', 'B3', 'D4'], null, null, ['G3', 'B3', 'D4'], null,
      null, ['C4', 'E4', 'G4'], null, null, ['C4', 'E4', 'G4'], null, ['G3', 'B3', 'D4'], null
    ],
    bass: [
      null, null, null, 'G2', null, null, 'C3', null,
      null, null, null, 'C3', null, null, 'F2', null,
      null, null, null, 'D3', null, null, 'G2', null,
      null, null, null, 'G2', null, null, 'C3', null
    ]
  }
};

const SEASON_PLAYLISTS = {
  calm: ['bambuco', 'pasillo'],
  school: ['vallenato'],
  december: ['cumbia_nav1', 'cumbia_nav2'],
  august: ['cumbia_trad', 'salsa'],
  paragliding: ['salsa', 'cumbia_trad']
};

class ColombianMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.season = 'calm';
    this.trackIdx = 0;
    this.barsInTrack = 0;
    this.muted = false;
    this.volume = 0.28;
    this.ducked = false;
    this.unlocked = false;
    this.step = 0;
    this.timer = null;
    this.audioEl = null;
    this.usingExternalAudio = false;
    this._playSeq = 0;
    this._pageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    this._externalProbeCache = new Map();

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this._pageHidden = Boolean(document.hidden);
        if (!this.ctx) return;
        if (this._pageHidden) {
          if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
          if (this.audioEl && !this.audioEl.paused) this.audioEl.pause();
        } else if (this.unlocked && !this.muted) {
          if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
          if (this.audioEl && this.usingExternalAudio) this.audioEl.play().catch(() => {});
        }
      });
    }
  }

  getContext() {
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  _getNoiseBuffer() {
    if (!this.ctx) return null;
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === this.ctx.sampleRate) {
      return this.noiseBuffer;
    }
    // Un solo buffer de ruido reutilizable de 0.35s (evita cientos de asignaciones/minuto)
    const sr = this.ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * 0.35));
    const buf = this.ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  unlock() {
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.unlocked) return;
    this.unlocked = true;
    this.startSeasonPlayback(this.season);
  }

  setSeason(season) {
    const next = SEASON_PLAYLISTS[season] ? season : 'calm';
    if (this.season === next && (this.timer || this.usingExternalAudio || this._playSeq > 0)) return;
    this.season = next;
    this.trackIdx = 0;
    this.barsInTrack = 0;
    if (this.unlocked) {
      this.startSeasonPlayback(this.season);
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    this._syncGain();
    if (this.audioEl) this.audioEl.muted = this.muted;
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, Number(v) || 0));
    this._syncGain();
    if (this.audioEl) this.audioEl.volume = this.ducked ? this.volume * 0.2 : this.volume;
  }

  setDucking(ducked) {
    this.ducked = !!ducked;
    this._syncGain();
    if (this.audioEl) this.audioEl.volume = this.ducked ? this.volume * 0.15 : this.volume;
  }

  getActiveTrackKey() {
    const list = SEASON_PLAYLISTS[this.season] || SEASON_PLAYLISTS.calm;
    return list[this.trackIdx % list.length];
  }

  getCurrentGenreLabel() {
    const key = this.getActiveTrackKey();
    return (TRACKS[key] || TRACKS.bambuco).label;
  }

  _syncGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.muted ? 0 : this.ducked ? this.volume * 0.12 : this.volume;
    try {
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    } catch {}
  }

  async _probeExternalAudio(candidate) {
    if (this._externalProbeCache.has(candidate)) {
      return this._externalProbeCache.get(candidate);
    }
    try {
      const probe = await fetch(candidate, { method: 'HEAD' });
      const ok = Boolean(probe && probe.ok);
      this._externalProbeCache.set(candidate, ok);
      return ok;
    } catch {
      this._externalProbeCache.set(candidate, false);
      return false;
    }
  }

  async startSeasonPlayback(season) {
    this.stop();
    const seq = ++this._playSeq;
    const mapped = SEASON_PLAYLISTS[season] ? season : 'calm';
    const trackKey = this.getActiveTrackKey();

    // 1. Si existen grabaciones MP3 propias/licenciadas en assets/audio/<trackKey>.mp3 o <season>.mp3, usarlas
    for (const candidate of [`./assets/audio/${trackKey}.mp3`, `./assets/audio/${mapped}.mp3`]) {
      const ok = await this._probeExternalAudio(candidate);
      if (seq !== this._playSeq) return; // Evita carrera si cambió de temporada o se detuvo
      if (ok) {
        try {
          this.audioEl = new Audio(candidate);
          this.audioEl.loop = true;
          this.audioEl.muted = this.muted;
          this.audioEl.volume = this.ducked ? this.volume * 0.15 : this.volume;
          await this.audioEl.play();
          if (seq !== this._playSeq) {
            this.audioEl.pause();
            this.audioEl = null;
            return;
          }
          this.usingExternalAudio = true;
          return;
        } catch {
          if (this.audioEl) {
            this.audioEl.pause();
            this.audioEl = null;
          }
        }
      }
    }

    if (seq !== this._playSeq) return;
    // 2. Motor procedural colombiano multi-instrumento
    this.usingExternalAudio = false;
    this._launchCurrentTrackLoop();
  }

  _launchCurrentTrackLoop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const trackKey = this.getActiveTrackKey();
    const tr = TRACKS[trackKey] || TRACKS.bambuco;
    const stepMs = Math.max(90, Math.round((60 / tr.bpm / (tr.stepDiv / 2)) * 1000));
    this.step = 0;
    this.barsInTrack = 0;

    this.timer = setInterval(() => {
      // CRÍTICO: No programar nodos de audio si la pestaña está oculta, silenciada o el AudioContext está suspendido.
      // Programar osciladores con AudioContext suspendido acumula miles de nodos en t=0 y congela/cierra el navegador.
      if (!this.ctx || this.muted || this._pageHidden) return;
      if (this.ctx.state !== 'running') {
        return;
      }

      this._playTrackStep(tr, this.step);
      this.step += 1;
      if (this.step >= tr.length) {
        this.step = 0;
        this.barsInTrack += 1;
        // Alternar al segundo género de la temporada cada 4 vueltas (ej. Bambuco <-> Pasillo, Adonay <-> Coqueta, Sabanales <-> Salsa)
        const list = SEASON_PLAYLISTS[this.season] || ['bambuco'];
        if (list.length > 1 && this.barsInTrack >= 4) {
          this.trackIdx = (this.trackIdx + 1) % list.length;
          this._launchCurrentTrackLoop();
        }
      }
    }, stepMs);
  }

  stop() {
    this._playSeq += 1;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.audioEl) { this.audioEl.pause(); this.audioEl = null; }
    this.usingExternalAudio = false;
  }

  _osc(freq, dur, type, vol, filtHz = 1800, detuneCents = 0) {
    if (!this.ctx || !this.masterGain || !freq || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, now);
    if (detuneCents) o.detune.setValueAtTime(detuneCents, now);
    f.type = 'lowpass';
    f.frequency.setValueAtTime(filtHz, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    o.onended = () => {
      try {
        o.disconnect();
        f.disconnect();
        g.disconnect();
      } catch {}
    };
    o.start(now);
    o.stop(now + dur + 0.03);
  }

  _noise(dur, vol, hpHz = 3200, bpHz = null) {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const buf = this._getNoiseBuffer();
    if (!buf) return;
    const now = this.ctx.currentTime;
    const safeDur = Math.max(0.015, Math.min(dur, 0.34));
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = bpHz ? 'bandpass' : 'highpass';
    flt.frequency.setValueAtTime(bpHz || hpHz, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, vol), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + safeDur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.masterGain);
    src.onended = () => {
      try {
        src.disconnect();
        flt.disconnect();
        g.disconnect();
      } catch {}
    };
    src.start(now, 0, safeDur + 0.01);
  }

  _playLeadVoice(instrument, freq, harmFreq) {
    if (instrument === 'accordion') {
      // Acordeón diatónico: dos lengüetas ligeramente desafinadas (+8/-8 cents) en terceras!
      this._osc(freq, 0.26, 'sawtooth', 0.14, 1650, -7);
      this._osc(freq, 0.26, 'sawtooth', 0.12, 1650, +7);
      if (harmFreq) this._osc(harmFreq, 0.24, 'sawtooth', 0.09, 1400, 4);
    } else if (instrument === 'bandola' || instrument === 'tiple_lead') {
      // Cuerda pulsada brillante andina (tiple / bandola) con ataque rápido
      this._osc(freq, 0.2, 'triangle', 0.22, 2600);
      this._osc(freq * 2, 0.08, 'sine', 0.07, 3600);
      if (harmFreq) this._osc(harmFreq, 0.18, 'triangle', 0.13, 2100);
    } else if (instrument === 'clarinet') {
      // Clarinete / Gaita cálida (armónicos impares tipo onda cuadrada suavizada)
      this._osc(freq, 0.3, 'square', 0.11, 1350);
      if (harmFreq) this._osc(harmFreq, 0.28, 'triangle', 0.1, 1200);
    } else if (instrument === 'brass_festive') {
      // Metales fiesteros decembrinos brillantes
      this._osc(freq, 0.22, 'sawtooth', 0.14, 2100);
      if (harmFreq) this._osc(harmFreq, 0.2, 'sawtooth', 0.1, 1800);
    } else if (instrument === 'piano_montuno') {
      // Piano latino brillante + ataque percusivo
      this._osc(freq, 0.16, 'triangle', 0.2, 3200);
      this._osc(freq * 2, 0.07, 'sine', 0.08, 4200);
    }
  }

  _playGroove(groove, idx) {
    if (groove === 'bambuco68') {
      // Compás 6/8 andino: acento tiple en tiempos 2, 4, 5
      const m = idx % 6;
      if (m === 1 || m === 3 || m === 5) this._noise(0.035, 0.055, 3600);
      if (m === 2) this._osc(140, 0.06, 'sine', 0.12, 380);
    } else if (groove === 'pasillo34') {
      // Pasillo 3/4: UM - pa - pa alegre y saltado
      const m = idx % 6;
      if (m === 0) this._osc(115, 0.08, 'sine', 0.16, 320);
      if (m === 2 || m === 4) this._noise(0.03, 0.06, 3800);
    } else if (groove === 'vallenato') {
      // Guacharaca constante "chaca-chaca" + caja vallenata con golpe agudo y seco
      const m = idx % 8;
      this._noise(m % 2 === 0 ? 0.055 : 0.025, m % 2 === 0 ? 0.11 : 0.05, 4800);
      if (m === 0 || m === 3 || m === 6) this._osc(115, 0.07, 'sine', 0.24, 340);
      if (m === 2 || m === 5) this._osc(260, 0.04, 'triangle', 0.14, 900);
    } else if (groove === 'cumbia_sabanera' || groove === 'cumbia_navidad' || groove === 'cumbia_parranda') {
      // Cumbia auténtica: maraca constante + llamador en contratiempo (2, 6) + tambora grave (0, 4)
      const m = idx % 8;
      this._noise(0.04, m % 2 === 0 ? 0.09 : 0.05, 3800);
      if (m === 0 || m === 4) this._osc(84, 0.12, 'sine', 0.28, 250); // Tambora
      if (m === 2 || m === 6) this._osc(195, 0.065, 'triangle', 0.22, 620); // Llamador inconfundible!
      if (groove === 'cumbia_navidad' && m === 0) {
        // Destello de campanitas decembrinas
        this._osc(1760, 0.14, 'sine', 0.06, 5000);
      }
      if (groove === 'cumbia_parranda' && (m === 1 || m === 5)) {
        // Güiro / carranga fiestera extra
        this._noise(0.05, 0.08, 2800, 3400);
      }
    } else if (groove === 'salsa') {
      // Salsa caleña: Clave 2-3 + Campana salsera + Conga tumbao
      const m = idx % 16;
      // Clave 2-3
      if (m === 2 || m === 6 || m === 8 || m === 11 || m === 14) {
        this._osc(1180, 0.032, 'triangle', 0.11, 3200);
      }
      // Campana de bongo (pulsos fuertes)
      if (m === 0 || m === 4 || m === 8 || m === 12) {
        this._osc(690, 0.065, 'square', 0.075, 2200);
      }
      // Conga tumbao
      if (m === 3 || m === 7 || m === 11 || m === 15) {
        this._osc(155, 0.07, 'sine', 0.22, 420);
      }
    }
  }

  _playTrackStep(tr, idx) {
    const mNote = tr.melody[idx % tr.length];
    const hNote = tr.harmony && tr.harmony.length ? tr.harmony[idx % tr.length] : null;
    const chord = tr.chords && tr.chords.length ? tr.chords[idx % tr.length] : null;
    const bNote = tr.bass[idx % tr.length];

    if (mNote && F[mNote]) {
      this._playLeadVoice(tr.instrument, F[mNote], hNote && F[hNote] ? F[hNote] : null);
    }

    if (Array.isArray(chord)) {
      for (const cn of chord) {
        if (F[cn]) this._osc(F[cn], 0.13, 'triangle', 0.065, 1900);
      }
    }

    if (bNote && F[bNote]) {
      this._osc(F[bNote], 0.25, 'sine', 0.34, 480);
    }

    this._playGroove(tr.groove, idx);
  }
}

export const musicEngine = new ColombianMusicEngine();
