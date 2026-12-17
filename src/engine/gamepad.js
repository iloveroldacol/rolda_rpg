/**
 * ROLDA RPG2D — Gestor Avanzado de Mandos Externos (USB / Cable y Bluetooth) + Controles Táctiles
 * Compatible con mandos Xbox, PlayStation (DualShock/DualSense), Nintendo Switch Pro,
 * mandos Bluetooth genéricos (Android/iOS/PC) y controles USB retro.
 */

const STORAGE_KEY = 'rolda_gamepad_config_v2';

export const GAMEPAD_PROFILES = {
  xbox: {
    name: 'Xbox / PC (XInput)',
    map: { jump: 0, turbo: 1, grab: 2, action: 3, interact: 0, phone: 9, exit: 8 },
    btnNames: { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'View', 9: 'Menu', 12: '▲', 13: '▼', 14: '◀', 15: '▶' }
  },
  playstation: {
    name: 'PlayStation (DualShock / DualSense)',
    map: { jump: 0, turbo: 1, grab: 2, action: 3, interact: 0, phone: 9, exit: 8 },
    btnNames: { 0: '✕ Cruz', 1: '◯ Círculo', 2: '▢ Cuadrado', 3: '△ Triángulo', 4: 'L1', 5: 'R1', 6: 'L2', 7: 'R2', 8: 'Share', 9: 'Options', 12: '▲', 13: '▼', 14: '◀', 15: '▶' }
  },
  switch: {
    name: 'Nintendo Switch Pro / Joy-Con',
    map: { jump: 1, turbo: 0, grab: 3, action: 2, interact: 1, phone: 9, exit: 8 },
    btnNames: { 0: 'B', 1: 'A', 2: 'Y', 3: 'X', 4: 'L', 5: 'R', 6: 'ZL', 7: 'ZR', 8: '−', 9: '+', 12: '▲', 13: '▼', 14: '◀', 15: '▶' }
  },
  bluetooth: {
    name: 'Bluetooth Genérico (Móvil / HID)',
    map: { jump: 0, turbo: 1, grab: 3, action: 4, interact: 0, phone: 11, exit: 10 },
    btnNames: { 0: 'A (#0)', 1: 'B (#1)', 3: 'X (#3)', 4: 'Y (#4)', 6: 'L1', 7: 'R1', 10: 'Select', 11: 'Start' }
  }
};

export const DEFAULT_GAMEPAD_MAP = { ...GAMEPAD_PROFILES.xbox.map };

export const DEFAULT_CONTROL_PREFS = {
  profile: 'xbox',
  deadzone: 0.22,
  vibration: true,
  autoHideTouch: true,
  touchOpacity: 0.56,
  touchSize: 'md', // 'sm' | 'md' | 'lg'
  touchMode: 'auto' // 'auto' | 'always' | 'hidden'
};

export const GAMEPAD_ACTION_LABELS = {
  interact: 'Hablar / Entrar / Limpiar (Botón A)',
  jump: 'Saltar / Confirmar / Disparar (Botón A)',
  turbo: 'Correr / Turbo (Botón B)',
  grab: 'Agarrar / Soltar objeto (Botón X)',
  action: 'Acción Especial / Ritmo (Botón Y)',
  phone: 'Abrir / Cerrar Celular (Start)',
  exit: 'Salir de Minijuego (Select / Back)'
};

class GamepadManager {
  constructor() {
    const saved = this._loadConfig();
    this.map = { ...DEFAULT_GAMEPAD_MAP, ...(saved.map || {}) };
    this.prefs = { ...DEFAULT_CONTROL_PREFS, ...(saved.prefs || {}) };
    this.deadzone = this.prefs.deadzone;
    this.prevButtons = [];
    this.connectedName = null;
    this.listeningAction = null;
    this.onRemapCaptured = null;
    this.onConnectionChange = null;
    this.lastSnapshot = { connected: false, name: null, pressed: [], axes: [0, 0] };

    window.addEventListener('gamepadconnected', (e) => {
      this.connectedName = e.gamepad?.id || 'Control Externo (USB/BT)';
      this._autoDetectProfile(this.connectedName);
      this.applyTouchStyles();
      if (this.onConnectionChange) this.onConnectionChange(true, this.connectedName);
    });
    window.addEventListener('gamepaddisconnected', () => {
      const still = this.getActiveGamepad();
      this.connectedName = still ? still.id : null;
      this.applyTouchStyles();
      if (this.onConnectionChange) this.onConnectionChange(Boolean(still), this.connectedName);
    });
  }

  _loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('rolda_gamepad_config_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.map) return parsed;
        if (parsed && typeof parsed.jump === 'number') return { map: parsed, prefs: {} };
      }
    } catch {}
    return { map: {}, prefs: {} };
  }

  saveConfig() {
    this.deadzone = this.prefs.deadzone;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ map: this.map, prefs: this.prefs }));
    } catch {}
    this.applyTouchStyles();
  }

  saveMap() {
    this.saveConfig();
  }

  setProfile(profileId) {
    const prof = GAMEPAD_PROFILES[profileId];
    if (!prof) return;
    this.prefs.profile = profileId;
    this.map = { ...prof.map };
    this.saveConfig();
  }

  _autoDetectProfile(idStr = '') {
    const low = String(idStr).toLowerCase();
    // Solo auto-ajusta el nombre si el usuario no ha personalizado perfil
    if (this.prefs.profile === 'xbox') {
      if (low.includes('dualshock') || low.includes('dualsense') || low.includes('wireless controller') || low.includes('054c')) {
        this.prefs.profile = 'playstation';
      } else if (low.includes('pro controller') || low.includes('nintendo') || low.includes('joy-con') || low.includes('057e')) {
        this.prefs.profile = 'switch';
      }
    }
  }

  setPref(key, value) {
    this.prefs[key] = value;
    this.saveConfig();
  }

  resetDefaults() {
    this.map = { ...DEFAULT_GAMEPAD_MAP };
    this.prefs = { ...DEFAULT_CONTROL_PREFS };
    this.saveConfig();
  }

  formatButtonLabel(btnIndex) {
    const prof = GAMEPAD_PROFILES[this.prefs.profile] || GAMEPAD_PROFILES.xbox;
    const friendly = prof.btnNames?.[btnIndex];
    return friendly ? `${friendly} (#${btnIndex})` : `Botón #${btnIndex}`;
  }

  applyTouchStyles() {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const op = Math.max(0.22, Math.min(0.95, Number(this.prefs.touchOpacity) || 0.56));
    root.style.setProperty('--touch-opacity', String(op));
    root.dataset.touchSize = this.prefs.touchSize || 'md';

    const hasPad = Boolean(this.getActiveGamepad());
    const hideTouch =
      this.prefs.touchMode === 'hidden' ||
      (this.prefs.touchMode === 'auto' && this.prefs.autoHideTouch && hasPad);
    document.body.classList.toggle('gamepad-touch-hidden', hideTouch);
    document.body.classList.toggle('gamepad-connected', hasPad);
  }

  startRemap(actionKey, callback) {
    this.listeningAction = actionKey;
    this.onRemapCaptured = callback;
  }

  cancelRemap() {
    this.listeningAction = null;
    this.onRemapCaptured = null;
  }

  getConnectedGamepads() {
    if (!navigator.getGamepads) return [];
    const pads = navigator.getGamepads();
    const list = [];
    for (const p of pads) {
      if (p && p.connected) list.push(p);
    }
    return list;
  }

  getActiveGamepad() {
    const pads = this.getConnectedGamepads();
    if (pads.length > 0) {
      this.connectedName = pads[0].id;
      return pads[0];
    }
    this.connectedName = null;
    return null;
  }

  rumble(durationMs = 110, weak = 0.35, strong = 0.55) {
    if (!this.prefs.vibration) return false;
    const pad = this.getActiveGamepad();
    if (!pad) return false;
    try {
      const act = pad.vibrationActuator || (pad.hapticActuators && pad.hapticActuators[0]);
      if (act && typeof act.playEffect === 'function') {
        act.playEffect('dual-rumble', {
          startDelay: 0,
          duration: durationMs,
          weakMagnitude: weak,
          strongMagnitude: strong
        }).catch(() => {});
        return true;
      }
      if (act && typeof act.pulse === 'function') {
        act.pulse(strong, durationMs).catch(() => {});
        return true;
      }
    } catch {}
    return false;
  }

  getLiveSnapshot() {
    return this.lastSnapshot;
  }

  /**
   * Lee el estado actual del control externo (USB o Bluetooth) en cada frame.
   */
  poll() {
    const pad = this.getActiveGamepad();
    const out = {
      connected: Boolean(pad),
      name: this.connectedName,
      x: 0,
      y: 0,
      turbo: false,
      jumpHeld: false,
      jumpPressed: false,
      grabPressed: false,
      actionPressed: false,
      interactPressed: false,
      phonePressed: false,
      exitPressed: false
    };

    if (!pad) {
      this.lastSnapshot = { connected: false, name: null, pressed: [], axes: [0, 0] };
      return out;
    }

    const btns = pad.buttons.map((b) => Boolean(b?.pressed || (b?.value && b.value > 0.55)));
    const pressedIndices = [];
    for (let i = 0; i < btns.length; i++) {
      if (btns[i]) pressedIndices.push(i);
    }

    // Si el usuario está remapeando un botón en Ajustes, capturar el primer botón recién presionado
    if (this.listeningAction) {
      for (let i = 0; i < btns.length; i++) {
        if (btns[i] && !this.prevButtons[i]) {
          const act = this.listeningAction;
          this.map[act] = i;
          this.saveConfig();
          const cb = this.onRemapCaptured;
          this.listeningAction = null;
          this.onRemapCaptured = null;
          this.prevButtons = btns;
          this.rumble(70, 0.25, 0.35);
          if (cb) cb(act, i);
          return out;
        }
      }
      this.prevButtons = btns;
      this.lastSnapshot = { connected: true, name: pad.id, pressed: pressedIndices, axes: [pad.axes[0] || 0, pad.axes[1] || 0] };
      return out;
    }

    // Ejes analógicos (Stick izquierdo + respaldo stick derecho) + D-Pad estándar (12..15)
    let ax = pad.axes[0] || 0;
    let ay = pad.axes[1] || 0;
    if (Math.abs(ax) < this.deadzone) ax = 0;
    if (Math.abs(ay) < this.deadzone) ay = 0;

    if (btns[14]) ax = -1;
    if (btns[15]) ax = 1;
    if (btns[12]) ay = -1;
    if (btns[13]) ay = 1;

    // Algunos mandos Bluetooth Android mapean el D-Pad al eje 9 (POV hat)
    if (ax === 0 && ay === 0 && pad.axes.length >= 10 && typeof pad.axes[9] === 'number') {
      const hat = pad.axes[9];
      if (hat >= -1.05 && hat <= 1.05) {
        if (Math.abs(hat - -1.0) < 0.15) ay = -1;
        else if (Math.abs(hat - -0.43) < 0.15) ax = 1;
        else if (Math.abs(hat - 0.14) < 0.15) ay = 1;
        else if (Math.abs(hat - 0.71) < 0.15) ax = -1;
      }
    }

    out.x = ax;
    out.y = ay;

    const isHeld = (key) => Boolean(btns[this.map[key]]);
    const isEdge = (key) => Boolean(btns[this.map[key]] && !this.prevButtons[this.map[key]]);

    out.turbo = isHeld('turbo') || Boolean(btns[5]) || Boolean(btns[7]); // B / RB / RT
    out.jumpHeld = isHeld('jump');
    out.jumpPressed = isEdge('jump');
    out.grabPressed = isEdge('grab');
    out.actionPressed = isEdge('action');
    out.interactPressed = isEdge('interact');
    out.phonePressed = isEdge('phone');
    out.exitPressed = isEdge('exit');

    this.prevButtons = btns;
    this.lastSnapshot = { connected: true, name: pad.id, pressed: pressedIndices, axes: [ax, ay] };
    return out;
  }
}

export const gamepadManager = new GamepadManager();
