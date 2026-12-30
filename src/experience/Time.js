export class Time {
  constructor() {
    this.start = performance.now();
    this.current = this.start;
    this.elapsed = 0;
    this.delta = 1 / 60;
    this.listeners = new Set();
  }

  onTick(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  tick() {
    const now = performance.now();
    const rawDelta = (now - this.current) / 1000;
    this.current = now;
    // Clamp delta to avoid tunneling when tab is backgrounded
    this.delta = Math.min(Math.max(rawDelta, 0.001), 0.05);
    this.elapsed = (now - this.start) / 1000;

    for (const cb of this.listeners) {
      cb(this.delta, this.elapsed);
    }
  }
}
