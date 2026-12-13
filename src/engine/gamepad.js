/**
 * ROLDA RPG2D — Gestor de Control Externo (Web Gamepad API) + Remapeo Personalizable
 * Compatible con controles USB y Bluetooth (Xbox, PlayStation, Switch Pro, SNES USB, Android/iOS).
 */

const STORAGE_KEY = 'rolda_gamepad_config_v1';

export const DEFAULT_GAMEPAD_MAP = {
  jump: 0,      // A / Cruz
  grab: 2,      // X / Cuadrado
  action: 3,    // Y / Triángulo
  turbo: 1,     // B / Círculo (o R1/RB)
  interact: 0,  // A / Cruz (en modo explorador)
  phone: 9,     // Start / Options
  exit: 8       // Select / Back
};

export const GAMEPAD_ACTION_LABELS = {
  interact: 'Hablar / Entrar / Limpiar (Explorador)',
  jump: 'Saltar / Confirmar (Minijuegos)',
  grab: 'Agarrar / Soltar Camilla o Caja',
  action: 'Acción Especial (Neutralizar chispa)',
  turbo: 'Correr / Turbo',
  phone: 'Abrir / Cerrar Celular Android',
  exit: 'Salir de Minijuego'
};

class GamepadManager {
  constructor() {
    this.map = this._loadMap();
    this.deadzone = 0.22;
    this.prevButtons = [];
    this.connectedName = null;
    this.listeningAction = null;
    this.onRemapCaptured = null;

    window.addEventListener('gamepadconnected', (e) => {
      this.connectedName = e.gamepad?.id || 'Control Externo';
    });
    window.addEventListener('gamepaddisconnected', () => {
      this.connectedName = null;
    });
  }

  _loadMap() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_GAMEPAD_MAP, ...parsed };
      }
    } catch {}
    return { ...DEFAULT_GAMEPAD_MAP };
  }

  saveMap() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.map));
    } catch {}
  }

  resetDefaults() {
    this.map = { ...DEFAULT_GAMEPAD_MAP };
    this.saveMap();
  }

  startRemap(actionKey, callback) {
    this.listeningAction = actionKey;
    this.onRemapCaptured = callback;
  }

  cancelRemap() {
    this.listeningAction = null;
    this.onRemapCaptured = null;
  }

  getActiveGamepad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (const p of pads) {
      if (p && p.connected) {
        this.connectedName = p.id;
        return p;
      }
    }
    return null;
  }

  /**
   * Lee el estado actual del control externo en cada frame.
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

    if (!pad) return out;

    const btns = pad.buttons.map((b) => Boolean(b?.pressed));

    // Si el usuario está remapeando un botón en Ajustes, capturar el primer botón recién presionado
    if (this.listeningAction) {
      for (let i = 0; i < btns.length; i++) {
        if (btns[i] && !this.prevButtons[i]) {
          const act = this.listeningAction;
          this.map[act] = i;
          this.saveMap();
          const cb = this.onRemapCaptured;
          this.listeningAction = null;
          this.onRemapCaptured = null;
          this.prevButtons = btns;
          if (cb) cb(act, i);
          return out;
        }
      }
      this.prevButtons = btns;
      return out;
    }

    // Ejes analógicos + D-Pad estándar (12=Arriba, 13=Abajo, 14=Izquierda, 15=Derecha)
    let ax = pad.axes[0] || 0;
    let ay = pad.axes[1] || 0;
    if (Math.abs(ax) < this.deadzone) ax = 0;
    if (Math.abs(ay) < this.deadzone) ay = 0;

    if (btns[14]) ax = -1;
    if (btns[15]) ax = 1;
    if (btns[12]) ay = -1;
    if (btns[13]) ay = 1;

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
    return out;
  }
}

export const gamepadManager = new GamepadManager();
