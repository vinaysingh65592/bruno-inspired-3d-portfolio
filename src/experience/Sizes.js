export class Sizes {
  constructor() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.listeners = new Set();

    this._handleResize = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      for (const cb of this.listeners) cb(this);
    };

    window.addEventListener('resize', this._handleResize);
  }

  onResize(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  dispose() {
    window.removeEventListener('resize', this._handleResize);
    this.listeners.clear();
  }
}
