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

function applyLetterSpacing(ctx, value = '0px') {
  if ('letterSpacing' in ctx) ctx.letterSpacing = value;
}

function fitFont(ctx, text, { startSize, minSize = 18, weight = 700, family = '"Fredoka", sans-serif', maxWidth }) {
  const str = String(text || '');
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(str).width <= maxWidth) return size;
    size -= 2;
  }
  ctx.font = `${weight} ${minSize}px ${family}`;
  return minSize;
}

function getWrappedLines(ctx, text, maxWidth, maxLines = Infinity) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      if (lines.length + 1 >= maxLines) {
        lines.push(`${line.slice(0, -1)}…`);
        return lines;
      }
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawLines(ctx, lines, x, y, lineHeight) {
  for (const line of lines) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function makeScaledCanvas(logicalW, logicalH) {
  const scale = Math.min(1.5, 2048 / Math.max(logicalW, logicalH));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(logicalW * scale);
  canvas.height = Math.round(logicalH * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  return { canvas, ctx };
}

function toMaterial(canvas, emissiveBase = 0.34) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: tex,
    emissiveIntensity: emissiveBase,
    roughness: 0.46,
    metalness: 0.02,
  });
}

/** Planked wooden header displaying bold uppercase slide title */
export function createHeaderTexture(title, plankColor = '#c85848') {
  const { canvas, ctx } = makeScaledCanvas(1024, 200);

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
  ctx.strokeStyle = 'rgba(255,236,220,0.24)';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 14, 992, 172);

  const upper = String(title || '').toUpperCase();
  applyLetterSpacing(ctx, upper.length > 20 ? '1.5px' : '3px');
  fitFont(ctx, upper, {
    startSize: upper.length > 20 ? 94 : upper.length > 14 ? 112 : 128,
    minSize: 56,
    weight: 700,
    family: '"Fredoka", "Segoe UI", sans-serif',
    maxWidth: 948,
  });
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(30,10,12,0.48)';
  ctx.fillText(upper, 515, 106);
  ctx.fillStyle = '#fff5ea';
  ctx.fillText(upper, 512, 101);
  applyLetterSpacing(ctx, '0px');

  return toMaterial(canvas, 0.18);
}

/** Floating ribbon strip (URL, email/phone, period, CGPA) straddling the screen top */
export function createRibbonTexture(text, bgColor = '#7c3aed') {
  const { canvas, ctx } = makeScaledCanvas(960, 96);

  ctx.fillStyle = bgColor;
  roundRect(ctx, 4, 4, 952, 88, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const label = String(text || '').toUpperCase().slice(0, 64);
  applyLetterSpacing(ctx, '1.6px');
  fitFont(ctx, label, {
    startSize: label.length > 42 ? 34 : label.length > 30 ? 40 : 46,
    minSize: 24,
    weight: 700,
    family: '"JetBrains Mono", monospace',
    maxWidth: 904,
  });
  ctx.fillStyle = '#fffaf4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 480, 50);
  applyLetterSpacing(ctx, '0px');

  return toMaterial(canvas, 0.36);
}

/** Cute A-frame wooden chalkboard menu matching the reference screenshot */
export function createChalkboardMaterial() {
  const { canvas, ctx } = makeScaledCanvas(360, 480);

  ctx.fillStyle = '#1b1424';
  ctx.fillRect(0, 0, 360, 480);

  // Subtle dusty chalk smudge
  const grad = ctx.createRadialGradient(180, 200, 20, 180, 240, 260);
  grad.addColorStop(0, 'rgba(216,120,255,0.1)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 360, 480);

  ctx.strokeStyle = 'rgba(232,121,249,0.62)';
  ctx.lineWidth = 5;
  roundRect(ctx, 16, 16, 328, 448, 18);
  ctx.stroke();

  const rows = [
    ['NEXT', '→'],
    ['PREV', '←'],
    ['SCROLL', '↕'],
    ['OPEN', '↵'],
    ['EXIT', 'ESC'],
  ];

  rows.forEach(([lbl, key], i) => {
    const y = 78 + i * 81;
    applyLetterSpacing(ctx, '1.2px');
    ctx.fillStyle = '#f0abfc';
    ctx.font = '700 44px "Fredoka", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, 34, y);

    ctx.strokeStyle = '#f5d0fe';
    ctx.lineWidth = 3.5;
    roundRect(ctx, 224, y - 27, 98, 54, 12);
    ctx.stroke();

    applyLetterSpacing(ctx, '0.5px');
    ctx.fillStyle = '#fdf4ff';
    ctx.font = `700 ${key.length > 2 ? 26 : 36}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(key, 273, y + 1);
  });
  applyLetterSpacing(ctx, '0px');

  return toMaterial(canvas, 0.45);
}

/** Framed mini thumbnail card + bottom label ribbon on the right-side chain rack */
export function createThumbnailMaterial(slide, isActive) {
  const { canvas, ctx } = makeScaledCanvas(360, 200);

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
  const { canvas, ctx } = makeScaledCanvas(320, 76);
  ctx.fillStyle = bg;
  roundRect(ctx, 4, 4, 312, 68, 12);
  ctx.fill();
  const text = String(label || '').toUpperCase().slice(0, 18);
  applyLetterSpacing(ctx, '1px');
  fitFont(ctx, text, {
    startSize: 36,
    minSize: 24,
    weight: 700,
    family: '"Fredoka", sans-serif',
    maxWidth: 292,
  });
  ctx.fillStyle = '#fff9f2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 160, 39);
  applyLetterSpacing(ctx, '0px');
  return toMaterial(canvas, 0.26);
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
 * Two-pass layout guarantees generous font sizes, comfortable line/letter/item spacing,
 * zero clipping, crisp 1.5x texture scaling, and smooth GPU vertical scrolling on tall slides.
 */
export function createSlideScreenMaterial(slide) {
  const w = 1024;
  const viewH = 620;
  const accent = slide.accent || '#a855f7';

  // Offscreen scratch context used solely to measure exact wrapped heights before allocating the final canvas
  const measureCtx = document.createElement('canvas').getContext('2d');

  // Helper to paint cosmic dark backdrop + scrollbar + return Three.js material
  const prepareSurface = (h) => {
    const { canvas, ctx } = makeScaledCanvas(w, h);

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0f0b1e');
    bg.addColorStop(0.65, '#19112b');
    bg.addColorStop(1, '#241432');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle decorative glowing halo top-right corner
    const glow = ctx.createRadialGradient(w * 0.85, viewH * 0.18, 20, w * 0.85, viewH * 0.18, 380);
    glow.addColorStop(0, `${accent}55`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Faint star speckles
    ctx.fillStyle = 'rgba(255,248,236,0.3)';
    for (let i = 0; i < 65; i++) {
      ctx.fillRect((i * 137) % w, (i * 89) % h, 2, 2);
    }

    return { canvas, ctx };
  };

  const finalize = (canvas, ctx, h) => {
    applyLetterSpacing(ctx, '0px');
    const scrollable = h > viewH + 2;
    if (scrollable) {
      // High-visibility subtle scroll track along right edge before uploading texture
      ctx.fillStyle = 'rgba(232,180,255,0.34)';
      roundRect(ctx, w - 20, 22, 10, h - 44, 5);
      ctx.fill();
    }
    const mat = toMaterial(canvas, 0.45);
    if (scrollable) {
      mat.map.wrapT = THREE.ClampToEdgeWrapping;
      mat.map.repeat.set(1, viewH / h);
      mat.map.offset.set(0, 1 - viewH / h);
      mat.userData.scrollable = true;
    }
    return mat;
  };

  if (slide.kind === 'genericGrid') {
    const items = slide.items || [];
    const cols = items.length <= 4 ? 2 : 3;
    const rows = Math.max(1, Math.ceil(items.length / cols));
    const padX = 46;
    const gx = 24;
    const gy = 24;
    const topY = 92;
    const cw = (w - padX * 2 - gx * (cols - 1)) / cols;
    const innerPad = cols === 3 ? 18 : 24;
    const titleFs = cols === 3 ? 32 : 38;
    const titleLh = cols === 3 ? 39 : 47;
    const subFs = cols === 3 ? 21 : 25;
    const subLh = cols === 3 ? 29 : 34;
    const bodyFs = cols === 3 ? 21 : 25;
    const bodyLh = cols === 3 ? 30 : 36;

    const measured = items.map((it) => {
      applyLetterSpacing(measureCtx, '0.6px');
      measureCtx.font = `700 ${titleFs}px "Fredoka", sans-serif`;
      const titleLines = getWrappedLines(measureCtx, it.title || '', cw - innerPad * 2, 2);
      applyLetterSpacing(measureCtx, '0.4px');
      measureCtx.font = `600 ${subFs}px "Plus Jakarta Sans", sans-serif`;
      const subLines = it.subtitle ? getWrappedLines(measureCtx, it.subtitle, cw - innerPad * 2, 2) : [];
      measureCtx.font = `500 ${bodyFs}px "Plus Jakarta Sans", sans-serif`;
      const bodyLines = it.body ? getWrappedLines(measureCtx, it.body, cw - innerPad * 2, 6) : [];
      const cardH =
        innerPad +
        titleLines.length * titleLh +
        (subLines.length ? 10 + subLines.length * subLh : 0) +
        (bodyLines.length ? 12 + bodyLines.length * bodyLh : 0) +
        innerPad;
      return { it, titleLines, subLines, bodyLines, cardH };
    });

    const minCh = rows === 1 ? 300 : 232;
    const ch = Math.max(minCh, ...measured.map((m) => m.cardH));
    const h = Math.max(viewH, topY + rows * ch + (rows - 1) * gy + 36);
    const { canvas, ctx } = prepareSurface(h);

    applyLetterSpacing(ctx, '1.2px');
    ctx.fillStyle = '#ffe5b8';
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(slide.badge || `GRID LAYOUT  •  ${items.length} ITEMS`, padX, 34);

    measured.forEach((m, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = padX + c * (cw + gx);
      const y = topY + r * (ch + gy);
      const col = m.it.accent || accent;

      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      roundRect(ctx, x, y, cw, ch, 18);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.stroke();

      let ty = y + innerPad;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      applyLetterSpacing(ctx, '0.6px');
      ctx.fillStyle = '#fff9f0';
      ctx.font = `700 ${titleFs}px "Fredoka", sans-serif`;
      ty = drawLines(ctx, m.titleLines, x + innerPad, ty, titleLh);

      if (m.subLines.length) {
        ty += 10;
        applyLetterSpacing(ctx, '0.4px');
        ctx.fillStyle = '#e0d3f5';
        ctx.font = `600 ${subFs}px "Plus Jakarta Sans", sans-serif`;
        ty = drawLines(ctx, m.subLines, x + innerPad, ty, subLh);
      }

      if (m.bodyLines.length) {
        ty += 12;
        ctx.fillStyle = '#c8bcdb';
        ctx.font = `500 ${bodyFs}px "Plus Jakarta Sans", sans-serif`;
        drawLines(ctx, m.bodyLines, x + innerPad, ty, bodyLh);
      }
    });

    return finalize(canvas, ctx, h);
  }

  if (slide.kind === 'skillsGrid') {
    const skills = slide.skills || [];
    const cols = 3;
    const rows = Math.max(1, Math.ceil(skills.length / cols));
    const padX = 46;
    const gx = 20;
    const gy = 22;
    const topY = 88;
    const cw = (w - padX * 2 - gx * (cols - 1)) / cols;
    const innerPad = 18;

    const measured = skills.map((sk) => {
      applyLetterSpacing(measureCtx, '0.4px');
      measureCtx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      const noteLines = getWrappedLines(measureCtx, sk.note || sk.category || '', cw - innerPad * 2, 3);
      const cardH = Math.max(222, 122 + noteLines.length * 31 + 20);
      return { sk, noteLines, cardH };
    });

    const ch = Math.max(222, ...measured.map((m) => m.cardH));
    const h = Math.max(viewH, topY + rows * ch + (rows - 1) * gy + 34);
    const { canvas, ctx } = prepareSurface(h);

    const endNum = String(skills.length).padStart(2, '0');
    applyLetterSpacing(ctx, '1.2px');
    ctx.fillStyle = '#ffe5b8';
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`ALL ${skills.length} SKILLS  •  ROAD SIGNS 01–${endNum}`, padX, 34);

    measured.forEach((m, i) => {
      const sk = m.sk;
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = padX + c * (cw + gx);
      const y = topY + r * (ch + gy);

      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      roundRect(ctx, x, y, cw, ch, 18);
      ctx.fill();
      ctx.strokeStyle = sk.color || accent;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = sk.color || accent;
      roundRect(ctx, x + innerPad, y + 16, 62, 38, 12);
      ctx.fill();
      applyLetterSpacing(ctx, '0.8px');
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(String(i + 1).padStart(2, '0'), x + innerPad + 31, y + 36);

      applyLetterSpacing(ctx, '0.5px');
      ctx.fillStyle = '#e0d3f5';
      ctx.textAlign = 'right';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sk.level || 'Core', x + cw - innerPad, y + 36);

      ctx.fillStyle = '#fff9f0';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      applyLetterSpacing(ctx, '0.5px');
      fitFont(ctx, sk.name || '', {
        startSize: 40,
        minSize: 28,
        weight: 700,
        family: '"Fredoka", sans-serif',
        maxWidth: cw - innerPad * 2,
      });
      ctx.fillText(sk.name || '', x + innerPad, y + 68);

      applyLetterSpacing(ctx, '0.4px');
      ctx.fillStyle = '#cfc3e3';
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      drawLines(ctx, m.noteLines, x + innerPad, y + 122, 31);
    });

    return finalize(canvas, ctx, h);
  }

  if (slide.kind === 'stats') {
    const { canvas, ctx } = prepareSurface(viewH);
    const items = slide.stats || [];
    const gap = 28;
    const tw = (w - 96 - gap) / 2;
    const th = 236;
    const startY = Math.max(48, (viewH - (2 * th + gap)) / 2);

    items.slice(0, 4).forEach((s, i) => {
      const r = Math.floor(i / 2);
      const c = i % 2;
      const x = 48 + c * (tw + gap);
      const y = startY + r * (th + gap);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      roundRect(ctx, x, y, tw, th, 22);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.stroke();

      applyLetterSpacing(ctx, '1.2px');
      ctx.fillStyle = '#ffd580';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      fitFont(ctx, s.value, {
        startSize: 82,
        minSize: 52,
        weight: 700,
        family: '"Fredoka", sans-serif',
        maxWidth: tw - 44,
      });
      ctx.fillText(s.value, x + tw / 2, y + 92);

      applyLetterSpacing(ctx, '0.8px');
      ctx.fillStyle = '#f0e8fc';
      fitFont(ctx, s.label, {
        startSize: 34,
        minSize: 24,
        weight: 600,
        family: '"Plus Jakarta Sans", sans-serif',
        maxWidth: tw - 44,
      });
      ctx.fillText(s.label, x + tw / 2, y + 174);
    });
    return finalize(canvas, ctx, viewH);
  }

  if (slide.kind === 'contactForm') {
    const { canvas, ctx } = prepareSurface(viewH);
    const labelColor = '#e2c5ff';
    const boxFill = 'rgba(255,255,255,0.09)';
    const boxBorder = 'rgba(236,72,153,0.7)';

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const drawField = (lbl, y, fh, placeholder) => {
      applyLetterSpacing(ctx, '1.5px');
      ctx.fillStyle = labelColor;
      ctx.font = '700 28px "JetBrains Mono", monospace';
      ctx.fillText(lbl, 76, y);
      ctx.fillStyle = boxFill;
      roundRect(ctx, 76, y + 38, w - 152, fh, 16);
      ctx.fill();
      ctx.strokeStyle = boxBorder;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      applyLetterSpacing(ctx, '0.5px');
      ctx.fillStyle = 'rgba(245,240,255,0.52)';
      ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(placeholder, 102, y + 38 + Math.min(fh / 2, 38));
      ctx.textBaseline = 'top';
    };

    drawField('NAME', 34, 72, 'Your name');
    drawField('EMAIL', 166, 72, 'you@example.com');
    drawField('MESSAGE', 298, 152, 'Write your message...');

    // Send button silhouette
    ctx.fillStyle = '#db2777';
    roundRect(ctx, 76, 514, 344, 72, 36);
    ctx.fill();
    applyLetterSpacing(ctx, '1px');
    ctx.fillStyle = '#fffaf2';
    ctx.font = '700 32px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEND MESSAGE →', 248, 551);

    return finalize(canvas, ctx, viewH);
  }

  if (slide.kind === 'contactList') {
    const rows = slide.rows || [];
    const rowH = 96;
    const rowGap = 20;
    const step = rowH + rowGap;
    const totalRowsH = rows.length ? rows.length * step - rowGap : 0;
    const h = Math.max(viewH, 42 + totalRowsH + 42);
    const { canvas, ctx } = prepareSurface(h);

    let y = rows.length && totalRowsH + 84 < viewH ? (viewH - totalRowsH) / 2 : 42;
    rows.forEach(([lbl, val, col]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      roundRect(ctx, 44, y, w - 88, rowH, 20);
      ctx.fill();
      ctx.fillStyle = col;
      roundRect(ctx, 44, y, 214, rowH, 20);
      ctx.fill();

      applyLetterSpacing(ctx, '1.2px');
      ctx.fillStyle = '#fffaf2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      fitFont(ctx, lbl, {
        startSize: 27,
        minSize: 20,
        weight: 700,
        family: '"JetBrains Mono", monospace',
        maxWidth: 186,
      });
      ctx.fillText(lbl, 151, y + rowH / 2 + 1);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff9f0';
      applyLetterSpacing(ctx, '0.6px');
      const valStr = String(val || '');
      fitFont(ctx, valStr, {
        startSize: 33,
        minSize: 22,
        weight: 600,
        family: '"Plus Jakarta Sans", sans-serif',
        maxWidth: w - 356,
      });
      ctx.fillText(valStr, 282, y + rowH / 2 + 1);
      y += step;
    });
    return finalize(canvas, ctx, h);
  }

  // Standard rich showcase slide (Objective / Bio / Project / Experience / Education / Custom)
  // Pass 1: measure exact height with the big readable typography & generous spacing
  const padX = 48;
  const contentW = w - padX * 2;
  let measureY = 46;
  let badgeText = '';
  let badgeFs = 28;
  let badgeW = 0;

  if (slide.badge) {
    badgeText = String(slide.badge).toUpperCase();
    applyLetterSpacing(measureCtx, '1.4px');
    badgeFs = fitFont(measureCtx, badgeText, {
      startSize: 28,
      minSize: 20,
      weight: 700,
      family: '"JetBrains Mono", monospace',
      maxWidth: contentW - 56,
    });
    badgeW = Math.min(contentW, measureCtx.measureText(badgeText).width + 58);
    measureY += 58 + 30;
  }

  let bodyLines = [];
  const bodyLh = 56;
  if (slide.body) {
    applyLetterSpacing(measureCtx, '0.6px');
    measureCtx.font = '500 37px "Plus Jakarta Sans", sans-serif';
    bodyLines = getWrappedLines(measureCtx, slide.body, contentW);
    measureY += bodyLines.length * bodyLh + 30;
  }

  const tagRows = [];
  if (slide.tags?.length) {
    applyLetterSpacing(measureCtx, '0.7px');
    measureCtx.font = '700 26px "JetBrains Mono", monospace';
    let row = [];
    let rx = 0;
    for (const t of slide.tags) {
      const tw = measureCtx.measureText(t).width + 38;
      if (row.length && rx + tw > contentW) {
        tagRows.push(row);
        row = [];
        rx = 0;
      }
      row.push({ text: t, width: tw });
      rx += tw + 16;
    }
    if (row.length) tagRows.push(row);
    measureY += tagRows.length * (52 + 14) - 14 + 32;
  }

  const hlMeasured = [];
  const hlLh = 46;
  if (slide.highlights?.length) {
    applyLetterSpacing(measureCtx, '0.5px');
    measureCtx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    for (const hl of slide.highlights) {
      const lines = getWrappedLines(measureCtx, hl, contentW - 30);
      hlMeasured.push(lines);
      measureY += lines.length * hlLh + 22;
    }
    measureY += 6;
  }

  if (slide.footer) measureY += 20 + 66 + 34;
  else measureY += 28;

  const h = Math.max(viewH, Math.ceil(measureY));
  const { canvas, ctx } = prepareSurface(h);

  // Pass 2: render with identical metrics
  let y = 46;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (slide.badge) {
    ctx.fillStyle = accent;
    roundRect(ctx, padX, y, badgeW, 58, 29);
    ctx.fill();
    applyLetterSpacing(ctx, '1.4px');
    ctx.fillStyle = '#fffaf2';
    ctx.font = `700 ${badgeFs}px "JetBrains Mono", monospace`;
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, padX + 29, y + 30);
    y += 58 + 30;
    ctx.textBaseline = 'top';
  }

  if (bodyLines.length) {
    applyLetterSpacing(ctx, '0.6px');
    ctx.fillStyle = '#f8f3ff';
    ctx.font = '500 37px "Plus Jakarta Sans", sans-serif';
    y = drawLines(ctx, bodyLines, padX, y, bodyLh) + 30;
  }

  if (tagRows.length) {
    applyLetterSpacing(ctx, '0.7px');
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    for (const row of tagRows) {
      let px = padX;
      for (const tag of row) {
        ctx.fillStyle = `${accent}36`;
        roundRect(ctx, px, y, tag.width, 52, 26);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#ffe9be';
        ctx.fillText(tag.text, px + 19, y + 27);
        px += tag.width + 16;
      }
      y += 52 + 14;
    }
    y += 18;
    ctx.textBaseline = 'top';
  }

  if (hlMeasured.length) {
    applyLetterSpacing(ctx, '0.5px');
    ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    for (const lines of hlMeasured) {
      ctx.fillStyle = accent;
      ctx.fillRect(padX, y + 8, 10, Math.max(30, lines.length * hlLh - 14));
      ctx.fillStyle = '#eee6fb';
      y = drawLines(ctx, lines, padX + 30, y, hlLh) + 22;
    }
  }

  if (slide.footer) {
    const fy = Math.max(h - 94, y + 18);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    roundRect(ctx, padX, fy, contentW, 66, 18);
    ctx.fill();
    applyLetterSpacing(ctx, '0.6px');
    ctx.fillStyle = '#ffe8bd';
    const footText = String(slide.footer || '');
    fitFont(ctx, footText, {
      startSize: 25,
      minSize: 18,
      weight: 600,
      family: '"JetBrains Mono", monospace',
      maxWidth: contentW - 44,
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(footText, w / 2, fy + 34);
  }

  return finalize(canvas, ctx, h);
}
