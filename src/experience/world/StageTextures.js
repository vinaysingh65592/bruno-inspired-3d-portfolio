import * as THREE from 'three';

/**
 * Generates high-contrast, cozy Bruno-Simon-style textures for every physical
 * 3D wooden showcase stage:
 * - Planked wooden header with crisp hand-lettered uppercase title
 * - Colored ribbon URL / subtitle banner straddling the screen seam
 * - Rich illustrated dark-framed central display screens (high contrast & super readable)
 * - Right-side hanging thumbnail cards with ribbon labels
 * - Left-side wooden A-frame chalkboard legend (NEXT / PREV / Scroll / OPEN / EXIT)
 */

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 8) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  let line = '';
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      count++;
      if (count >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function toMaterial(canvas, emissiveBase = 0.25) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: tex,
    emissiveIntensity: emissiveBase,
    roughness: 0.48,
    metalness: 0.02,
  });
}

/** Planked wooden header displaying bold uppercase slide title */
export function createHeaderTexture(title, plankColor = '#c85848') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = plankColor;
  ctx.fillRect(0, 0, 1024, 200);

  // Subtle vertical wood plank seams like the reference showcase
  for (let x = 0; x < 1024; x += 68) {
    ctx.fillStyle = x % 136 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, 0, 68, 200);
    ctx.fillStyle = 'rgba(40,12,10,0.28)';
    ctx.fillRect(x, 0, 3, 200);
  }

  // Slight wood border groove
  ctx.strokeStyle = 'rgba(255,236,220,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 16, 988, 168);

  const upper = String(title || '').toUpperCase();
  const fs = upper.length > 22 ? 64 : upper.length > 15 ? 80 : 96;
  ctx.font = `700 ${fs}px "Fredoka", "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(30,10,12,0.45)';
  ctx.fillText(upper, 514, 104);
  ctx.fillStyle = '#fff3e8';
  ctx.fillText(upper, 512, 100);

  return toMaterial(canvas, 0.14);
}

/** Floating ribbon strip (URL, email/phone, period, CGPA) straddling the screen top */
export function createRibbonTexture(text, bgColor = '#7c3aed') {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  roundRect(ctx, 4, 4, 952, 76, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const label = String(text || '').toUpperCase().slice(0, 56);
  const fs = label.length > 42 ? 25 : label.length > 30 ? 30 : 34;
  ctx.fillStyle = '#fff9f2';
  ctx.font = `700 ${fs}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 480, 44);

  return toMaterial(canvas, 0.34);
}

/** Cute A-frame wooden chalkboard menu matching the reference screenshot */
export function createChalkboardMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1b1424';
  ctx.fillRect(0, 0, 360, 480);

  // Subtle dusty chalk smudge
  const grad = ctx.createRadialGradient(180, 200, 20, 180, 240, 260);
  grad.addColorStop(0, 'rgba(216,120,255,0.09)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 360, 480);

  ctx.strokeStyle = 'rgba(232,121,249,0.55)';
  ctx.lineWidth = 5;
  roundRect(ctx, 18, 18, 324, 444, 18);
  ctx.stroke();

  const rows = [
    ['NEXT', '→'],
    ['PREV', '←'],
    ['SCROLL', '↕'],
    ['OPEN', '↵'],
    ['EXIT', 'ESC'],
  ];

  rows.forEach(([lbl, key], i) => {
    const y = 92 + i * 74;
    ctx.fillStyle = '#e879f9';
    ctx.font = '700 38px "Fredoka", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, 44, y);

    ctx.strokeStyle = '#f0abfc';
    ctx.lineWidth = 3.5;
    roundRect(ctx, 224, y - 24, 92, 48, 10);
    ctx.stroke();

    ctx.fillStyle = '#fae8ff';
    ctx.font = `700 ${key.length > 2 ? 22 : 30}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(key, 270, y + 1);
  });

  return toMaterial(canvas, 0.45);
}

/** Framed mini thumbnail card + bottom label ribbon on the right-side chain rack */
export function createThumbnailMaterial(slide, isActive) {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');

  // Rich miniature art scene background
  drawMiniArtwork(ctx, 360, 200, slide.art || 'code', slide.accent || '#7c3aed');

  if (isActive) {
    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 350, 190);
  }

  return toMaterial(canvas, isActive ? 0.52 : 0.25);
}

export function createThumbLabelMaterial(label, bg = '#c85848') {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 68;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  roundRect(ctx, 4, 4, 312, 60, 10);
  ctx.fill();
  ctx.fillStyle = '#fff9f2';
  ctx.font = '700 26px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(label || '').toUpperCase().slice(0, 18), 160, 35);
  return toMaterial(canvas, 0.22);
}

/** High-contrast stylized artwork painted inside thumbnails & screen headers */
function drawMiniArtwork(ctx, w, h, art, accent) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#0f0c22');
  g.addColorStop(0.55, '#1d1333');
  g.addColorStop(1, '#2b1838');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Twinkling stars
  ctx.fillStyle = 'rgba(255,250,240,0.45)';
  for (let i = 0; i < 34; i++) {
    ctx.fillRect((i * 73) % w, (i * 41) % h, 2, 2);
  }

  ctx.save();
  if (art === 'warehouse') {
    // Stylized stacked isometric warehouse tile racks glow
    for (let i = 0; i < 5; i++) {
      const bx = w * 0.14 + i * (w * 0.16);
      const bh = h * (0.28 + (i % 3) * 0.14);
      ctx.fillStyle = i % 2 === 0 ? accent : '#f59e0b';
      ctx.globalAlpha = 0.72;
      roundRect(ctx, bx, h - bh - h * 0.08, w * 0.12, bh, 6);
      ctx.fill();
    }
  } else if (art === 'security') {
    // Glowing radar rings & GPS beacon
    const cx = w * 0.5;
    const cy = h * 0.52;
    [0.16, 0.28, 0.42].forEach((rf, idx) => {
      ctx.strokeStyle = idx === 0 ? '#60a5fa' : accent;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.7 - idx * 0.18;
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(w, h) * rf, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(cx, cy, h * 0.08, 0, Math.PI * 2); ctx.fill();
  } else if (art === 'cloud') {
    // Luminous ringed planet / cloud legend halo
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = h * 0.09;
    ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.54, w * 0.36, h * 0.14, -0.14, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0d0919';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.52, h * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (art === 'skills') {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = ['#e0633e', '#e6a532', '#4d8b55', '#3b82b8', '#7a52a8', '#2b8a88'][(r * 3 + c) % 6];
        ctx.globalAlpha = 0.85;
        roundRect(ctx, w * 0.18 + c * w * 0.22, h * 0.18 + r * h * 0.22, w * 0.18, h * 0.17, 6);
        ctx.fill();
      }
    }
  } else if (art === 'edu') {
    // Glowing golden mortarboard silhouette
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.22);
    ctx.lineTo(w * 0.8, h * 0.44);
    ctx.lineTo(w * 0.5, h * 0.66);
    ctx.lineTo(w * 0.2, h * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(w * 0.35, h * 0.56, w * 0.3, h * 0.22);
  } else if (art === 'contact') {
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.85;
    roundRect(ctx, w * 0.2, h * 0.26, w * 0.6, h * 0.48, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.28);
    ctx.lineTo(w * 0.5, h * 0.54);
    ctx.lineTo(w * 0.8, h * 0.28);
    ctx.stroke();
  } else {
    // Cosmic glowing wave ribbons (reference Black Hole / Attractors energy!)
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.48);
    grad.addColorStop(0, '#ffd8a8');
    grad.addColorStop(0.28, accent);
    grad.addColorStop(1, 'rgba(15,12,34,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.56, w * 0.38, h * 0.14, -0.08, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

/**
 * Main dark-cinema display screen inside the wooden showcase frame.
 * Crisp glowing typography + subtle ambient artwork band so every slide reads effortlessly.
 */
export function createSlideScreenMaterial(slide) {
  const w = 1024;
  const viewH = 620;
  // Build tall scrollable offscreen canvas if content exceeds a single screen!
  const estBullets = (slide.highlights || []).length;
  const estRows = (slide.rows || []).length;
  const estItems = (slide.items || []).length;
  let h = viewH;
  if (slide.kind === 'contactList' && estRows > 5) h = 110 + estRows * 92;
  else if (slide.kind === 'genericGrid' && estItems > 6) h = 120 + Math.ceil(estItems / 3) * 200;
  else if (slide.kind === 'skillsGrid' && (slide.skills || []).length > 9) h = 120 + Math.ceil(slide.skills.length / 3) * 162;
  else if (!slide.kind && (estBullets > 4 || (slide.body || '').length > 260)) h = Math.max(viewH, 420 + estBullets * 92 + Math.ceil((slide.body || '').length / 55) * 40);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const accent = slide.accent || '#a855f7';

  // Rich cosmic dark stage backdrop (exact readability contrast from reference screenshot!)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0f0b1e');
  bg.addColorStop(0.65, '#19112b');
  bg.addColorStop(1, '#241432');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative glowing halo top-right corner
  const glow = ctx.createRadialGradient(w * 0.85, viewH * 0.18, 20, w * 0.85, viewH * 0.18, 360);
  glow.addColorStop(0, `${accent}55`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Faint star speckles
  ctx.fillStyle = 'rgba(255,248,236,0.3)';
  for (let i = 0; i < 65; i++) {
    ctx.fillRect((i * 137) % w, (i * 89) % h, 2, 2);
  }

  // Wrap material with GPU repeat/offset when content overflows vertically
  const finalizeScrollable = () => {
    const mat = toMaterial(canvas, 0.45);
    if (h > viewH) {
      mat.map.wrapT = THREE.ClampToEdgeWrapping;
      mat.map.repeat.set(1, viewH / h);
      mat.map.offset.set(0, 1 - viewH / h);
      mat.userData.scrollable = true;
      // Subtle scroll track hint along right edge
      ctx.fillStyle = 'rgba(216,180,254,0.22)';
      roundRect(ctx, w - 20, 20, 8, h - 40, 4);
      ctx.fill();
      mat.map.needsUpdate = true;
    }
    return mat;
  };

  if (slide.kind === 'genericGrid') {
    const items = slide.items || [];
    ctx.fillStyle = '#ffe5b8';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(slide.badge || `GRID LAYOUT  •  ${items.length} ITEMS`, 46, 36);

    const cols = items.length <= 2 ? 2 : items.length <= 4 ? 2 : 3;
    const rows = Math.max(1, Math.ceil(items.length / cols));
    const gx = 20;
    const gy = 18;
    const cw = (w - 92 - gx * (cols - 1)) / cols;
    const ch = Math.min(220, (h - 122 - gy * (rows - 1)) / rows);

    items.slice(0, 9).forEach((it, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = 46 + c * (cw + gx);
      const y = 88 + r * (ch + gy);
      const col = it.accent || accent;

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, x, y, cw, ch, 16);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#fff8ee';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `700 ${cols === 3 ? 25 : 30}px "Fredoka", sans-serif`;
      ctx.fillText(String(it.title || '').slice(0, cols === 3 ? 16 : 24), x + 16, y + 18);

      ctx.fillStyle = '#d4c5ec';
      ctx.font = `600 ${cols === 3 ? 15 : 18}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(String(it.subtitle || '').slice(0, cols === 3 ? 26 : 36), x + 16, y + (cols === 3 ? 54 : 62));

      if (it.body && ch >= 115) {
        ctx.fillStyle = '#b9acd4';
        ctx.font = `500 ${cols === 3 ? 14 : 17}px "Plus Jakarta Sans", sans-serif`;
        wrapText(ctx, it.body, x + 16, y + (cols === 3 ? 82 : 94), cw - 32, cols === 3 ? 20 : 24, 3);
      }
    });
    return finalizeScrollable();
  }

  if (slide.kind === 'skillsGrid') {
    ctx.fillStyle = '#ffe5b8';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`ALL ${slide.skills.length} SKILLS  •  SEQUENTIAL ROAD SIGNS 01–0${slide.skills.length}`, 46, 38);

    const cols = 3;
    const rows = Math.max(1, Math.ceil(slide.skills.length / cols));
    const gx = 18;
    const gy = 16;
    const cw = (w - 92 - gx * (cols - 1)) / cols;
    const ch = Math.min(150, (h - 122 - gy * (rows - 1)) / rows);

    slide.skills.forEach((sk, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = 46 + c * (cw + gx);
      const y = 92 + r * (ch + gy);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, x, y, cw, ch, 16);
      ctx.fill();
      ctx.strokeStyle = sk.color || accent;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = sk.color || accent;
      roundRect(ctx, x + 14, y + 14, 48, 28, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.fillText(String(i + 1).padStart(2, '0'), x + 38, y + 28);

      ctx.fillStyle = '#d4c5ec';
      ctx.textAlign = 'right';
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sk.level || 'Core', x + cw - 14, y + 28);

      ctx.fillStyle = '#fff8ee';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '700 30px "Fredoka", sans-serif';
      ctx.fillText(sk.name, x + 14, y + 54);

      ctx.fillStyle = '#b9acd4';
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText((sk.note || sk.category || '').slice(0, 31), x + 14, y + 96);
    });
    return finalizeScrollable();
  }

  if (slide.kind === 'stats') {
    const items = slide.stats || [];
    const gap = 24;
    const tw = (w - 92 - gap) / 2;
    const th = 190;
    items.slice(0, 4).forEach((s, i) => {
      const r = Math.floor(i / 2);
      const c = i % 2;
      const x = 46 + c * (tw + gap);
      const y = 94 + r * (th + gap);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, x, y, tw, th, 22);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#ffd580';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 66px "Fredoka", sans-serif';
      ctx.fillText(s.value, x + tw / 2, y + 78);

      ctx.fillStyle = '#e7ddf7';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(s.label, x + tw / 2, y + 140);
    });
    return toMaterial(canvas, 0.45);
  }

  if (slide.kind === 'contactForm') {
    const labelColor = '#d8b4fe';
    const boxFill = 'rgba(255,255,255,0.08)';
    const boxBorder = 'rgba(236,72,153,0.65)';

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const drawField = (lbl, y, fh, placeholder) => {
      ctx.fillStyle = labelColor;
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(lbl, 96, y);
      ctx.fillStyle = boxFill;
      roundRect(ctx, 96, y + 34, w - 192, fh, 16);
      ctx.fill();
      ctx.strokeStyle = boxBorder;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = 'rgba(241,235,252,0.45)';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(placeholder, 120, y + 52);
    };

    drawField('NAME', 62, 66, 'Your name');
    drawField('EMAIL', 184, 66, 'you@example.com');
    drawField('MESSAGE', 306, 150, 'Write your message...');

    // Send button silhouette
    ctx.fillStyle = '#db2777';
    roundRect(ctx, 96, 514, 300, 62, 31);
    ctx.fill();
    ctx.fillStyle = '#fffaf2';
    ctx.font = '700 26px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEND MESSAGE →', 246, 546);

    return toMaterial(canvas, 0.45);
  }

  if (slide.kind === 'contactList') {
    let y = 84;
    (slide.rows || []).forEach(([lbl, val, col]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 48, y, w - 96, 76, 18);
      ctx.fill();
      ctx.fillStyle = col;
      roundRect(ctx, 48, y, 186, 76, 18);
      ctx.fill();
      ctx.fillStyle = '#fffaf2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(lbl, 141, y + 39);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff8ee';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(String(val || '').slice(0, 48), 258, y + 39);
      y += 92;
    });
    return finalizeScrollable();
  }

  // Standard rich showcase slide (Objective / Bio / Project / Experience / Education / Single Contact)
  let y = 66;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (slide.badge) {
    ctx.fillStyle = accent;
    roundRect(ctx, 48, y, Math.min(w - 96, ctx.measureText(slide.badge).width + 320), 48, 24);
    ctx.fill();
    ctx.fillStyle = '#fffaf2';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(slide.badge.toUpperCase(), 70, y + 25);
    y += 74;
    ctx.textBaseline = 'top';
  }

  if (slide.body) {
    ctx.fillStyle = '#f5effd';
    ctx.font = '500 29px "Plus Jakarta Sans", sans-serif';
    y = wrapText(ctx, slide.body, 48, y, w - 96, 44, 4) + 18;
  }

  if (slide.tags?.length) {
    let px = 48;
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    slide.tags.slice(0, 6).forEach((t) => {
      const tw = ctx.measureText(t).width + 30;
      if (px + tw > w - 48) return;
      ctx.fillStyle = `${accent}33`;
      roundRect(ctx, px, y, tw, 42, 21);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ffe9be';
      ctx.fillText(t, px + 15, y + 22);
      px += tw + 12;
    });
    y += 66;
    ctx.textBaseline = 'top';
  }

  if (slide.highlights?.length) {
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    slide.highlights.forEach((hl) => {
      if (y > h - 92) return;
      ctx.fillStyle = accent;
      ctx.fillRect(48, y + 6, 8, 26);
      ctx.fillStyle = '#e8def5';
      y = wrapText(ctx, hl, 70, y, w - 118, 33, 3) + 12;
    });
  }

  if (slide.footer) {
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    roundRect(ctx, 48, h - 78, w - 96, 52, 16);
    ctx.fill();
    ctx.fillStyle = '#ffe5b8';
    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(slide.footer.slice(0, 62), w / 2, h - 52);
  }

  return finalizeScrollable();
}
