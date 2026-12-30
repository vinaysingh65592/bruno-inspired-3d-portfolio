/**
 * Live 2D circuit minimap displaying the spline track, 6 numbered stations,
 * 9 sequential skill dots, and the buggy's live position & heading.
 */
export class Minimap {
  constructor(canvas, curve, stations, skillBillboards, onTeleport) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.curve = curve;
    this.stations = stations;
    this.skillBillboards = skillBillboards;
    this.onTeleport = onTeleport;
    this.worldHalfX = 64;
    this.worldHalfZ = 52;

    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const wx = (nx - 0.5) * 2 * this.worldHalfX;
      const wz = (ny - 0.5) * 2 * this.worldHalfZ;
      this.onTeleport?.(wx, wz);
    });
  }

  _toPx(x, z, w, h) {
    return [
      ((x / this.worldHalfX) * 0.5 + 0.5) * w,
      ((z / this.worldHalfZ) * 0.5 + 0.5) * h,
    ];
  }

  render(buggyPos, buggyYaw, discoveredSkills, isNight) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = isNight ? '#1b2742' : '#96b779';
    ctx.fillRect(0, 0, w, h);

    // Circuit loop path
    ctx.strokeStyle = isNight ? '#44557a' : '#e6d3b2';
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const pt = this.curve.getPointAt(i / 64);
      const [px, py] = this._toPx(pt.x, pt.z, w, h);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Central bypass strip
    ctx.lineWidth = 5;
    const [bx1, by1] = this._toPx(0, -34, w, h);
    const [bx2, by2] = this._toPx(0, 34, w, h);
    ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();

    // 9 skill billboard dots
    for (const sb of this.skillBillboards) {
      const [sx, sy] = this._toPx(sb.x, sb.z, w, h);
      ctx.fillStyle = discoveredSkills.has(sb.index) ? '#34d399' : '#ffd166';
      ctx.beginPath(); ctx.arc(sx, sy, 2.7, 0, Math.PI * 2); ctx.fill();
    }

    // 6 station pins
    for (const st of this.stations) {
      const [px, py] = this._toPx(st.x, st.z, w, h);
      ctx.fillStyle = st.color;
      ctx.beginPath(); ctx.arc(px, py, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Buggy chevron
    const [bx, by] = this._toPx(buggyPos.x, buggyPos.z, w, h);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-buggyYaw);
    ctx.fillStyle = '#e04f32';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
