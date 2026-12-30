import { PORTFOLIO } from '../../config/portfolio.js';

/**
 * Compact live 2D diorama minimap rendered onto a canvas inside the HUD.
 * Clicking a marker or zone teleports the buggy there smoothly.
 */
export class Minimap {
  constructor(canvas, onTeleport) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onTeleport = onTeleport;
    this.worldHalf = 52;

    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const wx = (nx - 0.5) * 2 * this.worldHalf;
      const wz = (ny - 0.5) * 2 * this.worldHalf;
      this.onTeleport?.(wx, wz);
    });
  }

  _toPx(x, z, w, h) {
    return [
      ((x / this.worldHalf) * 0.5 + 0.5) * w,
      ((z / this.worldHalf) * 0.5 + 0.5) * h,
    ];
  }

  render(buggyPos, buggyYaw, visitedProjects) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Warm sunlit grass base
    ctx.fillStyle = '#97b778';
    ctx.fillRect(0, 0, w, h);

    // Roads
    ctx.strokeStyle = '#e8d4b0';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // Main N-S avenue
    let [x1, y1] = this._toPx(0, -30, w, h);
    let [x2, y2] = this._toPx(0, 38, w, h);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    // W-E crossroad
    [x1, y1] = this._toPx(-32, 12, w, h);
    [x2, y2] = this._toPx(30, 12, w, h);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Soccer pitch rectangle
    const [sx, sy] = this._toPx(20, 16, w, h);
    const [sx2, sy2] = this._toPx(41, 28, w, h);
    ctx.fillStyle = '#6d9f59';
    ctx.fillRect(sx, sy, sx2 - sx, sy2 - sy);
    ctx.strokeStyle = 'rgba(255,250,238,0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, sy, sx2 - sx, sy2 - sy);

    // Zone dots (About, Playground, Contact)
    Object.entries(PORTFOLIO.zones).forEach(([key, z]) => {
      if (key === 'start' || key === 'projects') return;
      const [px, py] = this._toPx(z.x, z.z, w, h);
      ctx.fillStyle = z.color;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff8ee';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Project pins (checkered/green ring when visited)
    for (const p of PORTFOLIO.projects) {
      const [px, py] = this._toPx(p.position.x, p.position.z, w, h);
      const done = visitedProjects.has(p.id);
      ctx.fillStyle = done ? '#5bb365' : p.accent;
      ctx.beginPath();
      ctx.arc(px, py, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = done ? '#ffffff' : '#fff5e4';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Buggy directional chevron
    const [bx, by] = this._toPx(buggyPos.x, buggyPos.z, w, h);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-buggyYaw);
    ctx.fillStyle = '#d9482a';
    ctx.strokeStyle = '#fff8ee';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5.2, 5.5);
    ctx.lineTo(0, 2.8);
    ctx.lineTo(-5.2, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
