import * as THREE from 'three';

/**
 * Procedural canvas textures and Day/Night-aware materials (zero external images).
 */
export function createMaterials() {
  const makeMatte = (color, roughness = 0.85, metalness = 0.02) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  // Ground sunlit meadow texture with crisp tactile diorama grid
  const groundTex = (() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#96b779';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 1.5 + Math.random() * 4.5;
      ctx.fillStyle =
        Math.random() > 0.45 ? 'rgba(182, 208, 130, 0.18)' : 'rgba(110, 140, 82, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255, 245, 222, 0.22)';
    ctx.lineWidth = 2;
    const step = size / 8;
    for (let i = 0; i <= 8; i++) {
      const p = i * step;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(24, 24);
    tex.anisotropy = 4;
    return tex;
  })();

  // Warm road sandstone asphalt texture
  const roadTex = (() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#dfd0b4';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,248,232,0.14)' : 'rgba(120,96,68,0.09)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 3, 3);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 1);
    tex.anisotropy = 4;
    return tex;
  })();

  const woodTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#c18c5d';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6; i++) {
      const y = (i / 6) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,235,205,0.08)' : 'rgba(92,54,28,0.12)';
      ctx.fillRect(0, y, 256, 256 / 6);
      ctx.fillStyle = 'rgba(80,45,22,0.28)';
      ctx.fillRect(0, y, 256, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const checkerTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const cols = 8;
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#fff5e4' : '#d96b43';
        ctx.fillRect((c * 256) / cols, (r * 128) / rows, 256 / cols, 128 / rows);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const barrierTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff6e8';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#d94836';
    for (let x = -64; x < 320; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x + 24, 64);
      ctx.lineTo(x + 48, 0);
      ctx.lineTo(x + 24, 0);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const crateTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#d39c64';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#925c30';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 114, 114);
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(14, 14);
    ctx.lineTo(114, 114);
    ctx.moveTo(114, 14);
    ctx.lineTo(14, 114);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  // Generates a sequential roadside skill billboard texture with bold 01..09 badge
  const createSkillBillboardMaterial = (skill, seqNumber) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fff9f0';
    roundRect(ctx, 8, 8, 496, 240, 28);
    ctx.fill();
    ctx.strokeStyle = skill.color || '#d96b43';
    ctx.lineWidth = 12;
    ctx.stroke();

    // Sequence badge pill
    ctx.fillStyle = skill.color || '#d96b43';
    roundRect(ctx, 30, 30, 108, 72, 20);
    ctx.fill();
    ctx.fillStyle = '#fffaf2';
    ctx.font = '700 42px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(seqNumber).padStart(2, '0'), 84, 67);

    // Category tag
    ctx.fillStyle = '#6c5a52';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText((skill.category || 'SKILL').toUpperCase(), 158, 66);

    // Main skill name
    ctx.fillStyle = '#241b17';
    const name = skill.name || 'Skill';
    const fs = name.length > 13 ? 46 : name.length > 9 ? 58 : 70;
    ctx.font = `700 ${fs}px "Fredoka", sans-serif`;
    ctx.fillText(name, 34, 158);

    // Short note cleanly truncated on word boundary so text never clips mid-word
    ctx.fillStyle = '#5f4f48';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    const rawNote = String(skill.note || '');
    const noteWords = rawNote.split(/\s+/);
    let line1 = '';
    let line2 = '';
    for (const w of noteWords) {
      if ((line1 + ' ' + w).trim().length <= 28 && !line2) line1 = (line1 + ' ' + w).trim();
      else if ((line2 + ' ' + w).trim().length <= 32) line2 = (line2 + ' ' + w).trim();
    }
    ctx.fillText(line1, 34, line2 ? 202 : 214);
    if (line2) ctx.fillText(line2, 34, 228);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    return new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: tex,
      emissiveIntensity: 0.08,
      roughness: 0.55,
      metalness: 0.0,
    });
  };

  // Station monument signboard texture
  const createStationSignMaterial = (station) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 176;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fff8ec';
    roundRect(ctx, 8, 8, 496, 160, 26);
    ctx.fill();
    ctx.strokeStyle = station.color || '#d96b43';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.fillStyle = station.color || '#d96b43';
    roundRect(ctx, 28, 38, 92, 98, 20);
    ctx.fill();
    ctx.fillStyle = '#fffaf2';
    ctx.font = '700 48px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${station.number}`, 74, 88);

    ctx.fillStyle = '#241b17';
    ctx.textAlign = 'left';
    const label = station.label || 'Station';
    const fs = label.length > 18 ? 36 : 46;
    ctx.font = `700 ${fs}px "Fredoka", sans-serif`;
    ctx.fillText(label, 140, 74);

    ctx.fillStyle = '#6c5a52';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PARK IN RING TO OPEN', 140, 124);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    return new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: tex,
      emissiveIntensity: 0.1,
      roughness: 0.5,
      metalness: 0.0,
    });
  };

  return {
    ground: new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.96, metalness: 0.0 }),
    road: new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.92,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    roadBorder: makeMatte('#c2a57a', 0.94, 0.0),
    roadStripe: new THREE.MeshBasicMaterial({
      color: '#fff6e5',
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    terracotta: makeMatte('#d96b43', 0.74, 0.04),
    terracottaDark: makeMatte('#a64526', 0.8, 0.04),
    cream: makeMatte('#fff5e4', 0.78, 0.02),
    wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8, metalness: 0.02 }),
    woodDark: makeMatte('#8a5b36', 0.84, 0.02),
    checker: new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.72, metalness: 0.02 }),
    barrier: new THREE.MeshStandardMaterial({ map: barrierTex, roughness: 0.58, metalness: 0.05 }),
    crate: new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.78, metalness: 0.02 }),
    bump: makeMatte('#f2b632', 0.65, 0.04),
    metalDark: new THREE.MeshStandardMaterial({ color: '#393230', roughness: 0.45, metalness: 0.55 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#2b2625', roughness: 0.92, metalness: 0.02 }),
    rim: new THREE.MeshStandardMaterial({ color: '#f5e7ce', roughness: 0.35, metalness: 0.35 }),
    glass: new THREE.MeshStandardMaterial({
      color: '#bfe3f0',
      roughness: 0.14,
      metalness: 0.14,
      transparent: true,
      opacity: 0.74,
    }),
    foliageGreen: makeMatte('#639256', 0.88, 0.0),
    foliageWarm: makeMatte('#82ab5d', 0.88, 0.0),
    foliageAutumn: makeMatte('#df8b47', 0.85, 0.0),
    hillClay: makeMatte('#dab086', 0.94, 0.0),
    hillGreen: makeMatte('#88a86b', 0.95, 0.0),
    rock: makeMatte('#c29a76', 0.92, 0.0),
    createSkillBillboardMaterial,
    createStationSignMaterial,
  };
}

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
