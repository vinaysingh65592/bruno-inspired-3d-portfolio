import * as THREE from 'three';

/**
 * Generates crisp, word-wrapped, Night-Mode-illuminated CanvasTexture materials
 * so every resume section (Objective, Profile, Skills Grid, Projects, Experience,
 * Education, and Contact Hub) is physically readable right inside the 3D world.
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

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines++;
      if (lines >= maxLines) {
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

function finalizeBoardMaterial(canvas, emissiveBase = 0.08) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color('#fffdf8'),
    emissiveMap: tex,
    emissiveIntensity: emissiveBase,
    roughness: 0.56,
    metalness: 0.0,
  });
}

function drawCardFrame(ctx, w, h, accent, eyebrow, title) {
  // Subtle warm paper base
  ctx.fillStyle = '#fff9f0';
  roundRect(ctx, 10, 10, w - 20, h - 20, 34);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.stroke();

  // Top header ribbon bar
  ctx.fillStyle = accent;
  roundRect(ctx, 42, 38, Math.min(w - 84, 340), 46, 23);
  ctx.fill();

  ctx.fillStyle = '#fffaf2';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(eyebrow, 64, 62);

  // Title
  ctx.fillStyle = '#231915';
  ctx.textBaseline = 'top';
  const fs = title.length > 34 ? 42 : title.length > 22 ? 50 : 58;
  ctx.font = `700 ${fs}px "Fredoka", "Segoe UI", sans-serif`;
  ctx.fillText(title, 44, 102);
}

/** 1A. Start Plaza Hero & Career Objective Billboard */
export function createIntroBoardMaterial(intro, profile) {
  const w = 1024;
  const h = 560;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawCardFrame(ctx, w, h, '#e0633e', '01 · CAREER OBJECTIVE', intro.headline || profile.name);

  ctx.fillStyle = '#6c5850';
  ctx.font = '600 26px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(intro.subheadline || profile.role, 44, 174);

  // Objective callout box
  ctx.fillStyle = 'rgba(224, 99, 62, 0.1)';
  roundRect(ctx, 42, 224, w - 84, 210, 22);
  ctx.fill();
  ctx.fillStyle = '#e0633e';
  ctx.fillRect(42, 224, 10, 210);

  ctx.fillStyle = '#2c201b';
  ctx.font = '500 26px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  wrapText(ctx, intro.careerObjective, 72, 248, w - 134, 38, 5);

  // Contact strip along bottom
  ctx.fillStyle = '#241b17';
  roundRect(ctx, 42, 456, w - 84, 64, 18);
  ctx.fill();
  ctx.fillStyle = '#ffe5b8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${profile.phone}   •   ${profile.email}   •   LinkedIn`, w / 2, 489);

  return finalizeBoardMaterial(canvas, 0.1);
}

/** 1B. Start Plaza Profile Summary & Stats Billboard */
export function createProfileBoardMaterial(profile) {
  const w = 1024;
  const h = 540;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawCardFrame(ctx, w, h, '#3d7ea6', '01 · PROFILE SUMMARY', profile.role || profile.name);

  ctx.fillStyle = '#332722';
  ctx.font = '500 27px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  wrapText(ctx, profile.summary, 46, 184, w - 92, 40, 4);

  // 4 stat tiles
  const stats = (profile.stats || []).slice(0, 4);
  const gap = 20;
  const tileW = (w - 88 - gap * (stats.length - 1)) / Math.max(stats.length, 1);
  stats.forEach((s, idx) => {
    const tx = 44 + idx * (tileW + gap);
    ctx.fillStyle = '#f2e6d5';
    roundRect(ctx, tx, 368, tileW, 126, 20);
    ctx.fill();
    ctx.strokeStyle = '#3d7ea6';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#245878';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 38px "Fredoka", sans-serif';
    ctx.fillText(s.value, tx + tileW / 2, 418);

    ctx.fillStyle = '#5d4b43';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(s.label, tx + tileW / 2, 462);
  });

  return finalizeBoardMaterial(canvas, 0.1);
}

/** 2. Skills Arena Full 3x3 Grid Wall */
export function createSkillsGridBoardMaterial(skills) {
  const w = 1024;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawCardFrame(ctx, w, h, '#4d8b55', '02 · SKILLS ARENA GRID', `Technical Stack (${skills.length} Skills)`);

  const cols = 3;
  const rows = Math.max(1, Math.ceil(skills.length / cols));
  const gapX = 18;
  const gapY = 16;
  const startY = 182;
  const availH = h - startY - 40;
  const cardW = (w - 88 - gapX * (cols - 1)) / cols;
  const cardH = Math.min(132, (availH - gapY * (rows - 1)) / rows);

  skills.forEach((sk, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = 44 + c * (cardW + gapX);
    const y = startY + r * (cardH + gapY);

    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x, y, cardW, cardH, 16);
    ctx.fill();
    ctx.fillStyle = sk.color || '#4d8b55';
    roundRect(ctx, x, y, cardW, 12, 6);
    ctx.fill();

    // Seq pill
    roundRect(ctx, x + 14, y + 22, 48, 28, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText(String(i + 1).padStart(2, '0'), x + 38, y + 36);

    ctx.fillStyle = '#6e5c54';
    ctx.textAlign = 'right';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sk.level || 'Core', x + cardW - 14, y + 36);

    ctx.fillStyle = '#241b17';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 28px "Fredoka", sans-serif';
    ctx.fillText(sk.name || '', x + 14, y + 58);

    ctx.fillStyle = '#6c5a52';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText((sk.note || sk.category || '').slice(0, 34), x + 14, y + 96);
  });

  return finalizeBoardMaterial(canvas, 0.1);
}

/** 3. Individual Full Project 3D Billboard */
export function createProjectBoardMaterial(project, idx, total) {
  const w = 1024;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const accent = project.accent || '#3b82b8';

  drawCardFrame(ctx, w, h, accent, `03 · PROJECT ${idx + 1}/${total}`, project.title);

  ctx.fillStyle = accent;
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${project.category || 'Project'}  •  ${project.period || ''}`, 44, 174);

  ctx.fillStyle = '#2e221d';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  let y = wrapText(ctx, project.description, 44, 214, w - 88, 34, 3);

  // Tech pills
  let px = 44;
  y += 12;
  ctx.font = '700 19px "JetBrains Mono", monospace';
  (project.tech || []).slice(0, 6).forEach((t) => {
    const tw = ctx.measureText(t).width + 28;
    if (px + tw > w - 44) return;
    ctx.fillStyle = '#241b17';
    roundRect(ctx, px, y, tw, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#ffe5b8';
    ctx.textBaseline = 'middle';
    ctx.fillText(t, px + 14, y + 20);
    px += tw + 10;
  });

  // Highlights list
  y += 56;
  ctx.textBaseline = 'top';
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  (project.highlights || []).slice(0, 4).forEach((hl) => {
    ctx.fillStyle = accent;
    ctx.fillRect(44, y + 5, 8, 22);
    ctx.fillStyle = '#332621';
    y = wrapText(ctx, hl, 64, y, w - 108, 28, 2) + 6;
  });

  // Footer link hint
  ctx.fillStyle = '#efe3d1';
  roundRect(ctx, 42, h - 72, w - 84, 46, 16);
  ctx.fill();
  ctx.fillStyle = '#5a4940';
  ctx.font = '600 19px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(project.repoUrl || 'Press E at Projects ring to open links', w / 2, h - 49);

  return finalizeBoardMaterial(canvas, 0.1);
}

/** 4. Individual Experience / Honor 3D Billboard */
export function createExperienceBoardMaterial(item, idx, total) {
  const w = 1024;
  const h = 560;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const accent = item.accent || '#d9912b';

  drawCardFrame(ctx, w, h, accent, `04 · ${(item.type || 'EXPERIENCE').toUpperCase()} ${idx + 1}/${total}`, item.title);

  ctx.fillStyle = accent;
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${item.org || ''}   •   ${item.period || ''}`, 44, 178);

  ctx.fillStyle = '#2d211c';
  ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
  let y = wrapText(ctx, item.description, 44, 226, w - 88, 36, 4);

  y += 16;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  (item.highlights || []).slice(0, 3).forEach((hl) => {
    ctx.fillStyle = accent;
    ctx.fillRect(44, y + 6, 8, 22);
    ctx.fillStyle = '#332621';
    y = wrapText(ctx, hl, 64, y, w - 108, 30, 2) + 8;
  });

  return finalizeBoardMaterial(canvas, 0.1);
}

/** 5. Individual Education 3D Billboard */
export function createEducationBoardMaterial(edu, idx, total) {
  const w = 1024;
  const h = 540;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const accent = edu.accent || '#6b63b5';

  drawCardFrame(ctx, w, h, accent, `05 · EDUCATION ${idx + 1}/${total}`, edu.degree);

  // Score badge
  ctx.fillStyle = accent;
  roundRect(ctx, 44, 176, 250, 74, 20);
  ctx.fill();
  ctx.fillStyle = '#fffaf2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 36px "Fredoka", sans-serif';
  ctx.fillText(edu.score || '', 169, 214);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#5c4b43';
  ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, `${edu.institution || ''}  (${edu.period || ''})`, 316, 184, w - 360, 34, 2);

  let y = 286;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  (edu.highlights || []).slice(0, 3).forEach((hl) => {
    ctx.fillStyle = accent;
    ctx.fillRect(44, y + 6, 8, 24);
    ctx.fillStyle = '#2f231e';
    y = wrapText(ctx, hl, 64, y, w - 108, 34, 2) + 12;
  });

  return finalizeBoardMaterial(canvas, 0.1);
}

/** 6. Contact Hub Full 3D Billboard */
export function createContactBoardMaterial(profile) {
  const w = 1024;
  const h = 580;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawCardFrame(ctx, w, h, '#c85a6a', '06 · CONTACT HUB', profile.name);

  ctx.fillStyle = '#6c5850';
  ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.availability || 'Let us connect!', 44, 174);

  const rows = [
    ['EMAIL', profile.email, '#d96b43'],
    ['PHONE', profile.phone, '#4d8b55'],
    ['LOCATION', profile.location, '#3b82b8'],
    ['LINKEDIN', profile.linkedin, '#2867b2'],
    ['GITHUB', profile.github, '#2f3542'],
  ].filter((r) => r[1]);

  let y = 228;
  rows.forEach(([lbl, val, col]) => {
    ctx.fillStyle = '#f3e7d6';
    roundRect(ctx, 44, y, w - 88, 56, 16);
    ctx.fill();

    ctx.fillStyle = col;
    roundRect(ctx, 44, y, 170, 56, 16);
    ctx.fill();

    ctx.fillStyle = '#fffaf2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText(lbl, 129, y + 29);

    ctx.fillStyle = '#241b17';
    ctx.textAlign = 'left';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(val).slice(0, 52), 234, y + 29);
    y += 66;
  });

  return finalizeBoardMaterial(canvas, 0.1);
}

/** Mini 3D signpost plaque for Contact Hub pillars */
export function createMiniPlaqueMaterial(label, value, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff8ec';
  roundRect(ctx, 6, 6, 500, 136, 22);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label.toUpperCase(), 28, 22);

  ctx.fillStyle = '#241b17';
  ctx.font = '700 30px "Fredoka", sans-serif';
  ctx.fillText(String(value || '').slice(0, 28), 28, 66);

  return finalizeBoardMaterial(canvas, 0.1);
}
