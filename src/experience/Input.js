export class Input {
  constructor() {
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      brake: false,
      boost: false,
    };

    this.touch = {
      active: false,
      x: 0,
      y: 0,
      boost: false,
      brake: false,
    };

    this.blocked = false;
    this.actions = new Map();

    this._onKeyDown = (e) => {
      const code = e.code;
      const targetTag = e.target?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select') return;

      if (code === 'Escape') {
        this._emit('escape');
        return;
      }

      if (code === 'KeyM') {
        this._emit('mute');
        return;
      }

      if (code === 'KeyL') {
        this._emit('theme');
        return;
      }

      if (this.blocked) {
        if (code === 'ArrowRight' || code === 'KeyD') this._emit('slideNext');
        if (code === 'ArrowLeft' || code === 'KeyA') this._emit('slidePrev');
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }

      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = true;
          this._emit('driveKey');
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = true;
          this._emit('driveKey');
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = true;
          this._emit('driveKey');
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = true;
          this._emit('driveKey');
          break;
        case 'Space':
          this.keys.brake = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.boost = true;
          break;
        case 'KeyR':
          this._emit('reset', e.shiftKey);
          break;
        case 'KeyE':
        case 'Enter':
          this._emit('interact');
          break;
        case 'KeyC':
          this._emit('camera');
          break;
        case 'KeyH':
          this._emit('horn');
          break;
        default:
          break;
      }
    };

    this._onKeyUp = (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = false;
          break;
        case 'Space':
          this.keys.brake = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.boost = false;
          break;
        default:
          break;
      }
    };

    this._onBlur = () => {
      Object.keys(this.keys).forEach((k) => {
        this.keys[k] = false;
      });
    };

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  onAction(name, cb) {
    if (!this.actions.has(name)) this.actions.set(name, new Set());
    this.actions.get(name).add(cb);
    return () => this.actions.get(name)?.delete(cb);
  }

  _emit(name, payload) {
    const set = this.actions.get(name);
    if (!set) return;
    for (const cb of set) cb(payload);
  }

  setBlocked(isBlocked) {
    this.blocked = isBlocked;
    if (isBlocked) {
      Object.keys(this.keys).forEach((k) => {
        this.keys[k] = false;
      });
    }
  }

  getState() {
    if (this.blocked) {
      return { throttle: 0, steer: 0, brake: false, boost: false };
    }
    let throttle = (this.keys.forward ? 1 : 0) - (this.keys.backward ? 1 : 0);
    let steer = (this.keys.left ? 1 : 0) - (this.keys.right ? 1 : 0);

    if (this.touch.active) {
      throttle = -this.touch.y;
      steer = -this.touch.x;
    }

    return {
      throttle: Math.max(-1, Math.min(1, throttle)),
      steer: Math.max(-1, Math.min(1, steer)),
      brake: this.keys.brake || this.touch.brake,
      boost: this.keys.boost || this.touch.boost,
    };
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
