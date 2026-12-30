import * as THREE from 'three';
import { PORTFOLIO } from '../../config/portfolio.js';

/**
 * Generates warm procedural canvas textures & custom GLSL shader materials
 * for the sunlit miniature diorama — zero external texture downloads required.
 */
export function createMaterials() {
  const { palette } = PORTFOLIO;

  const makeMatte = (color, roughness = 0.85, metalness = 0.02) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  // Ground sunlit meadow with subtle painted diorama grid & warm grass speckle
  const groundTex = (() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = palette.grassBase;
    ctx.fillRect(0, 0, size, size);

    // Soft dappled sunlight speckles
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 1.5 + Math.random() * 5;
      ctx.fillStyle =
        Math.random() > 0.45
          ? 'rgba(182, 206, 128, 0.19)'
          : 'rgba(116, 146, 86, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle crisp tactile grid (nod to Bruno Simon's iconic diorama floor)
    ctx.strokeStyle = 'rgba(255, 245, 219, 0.22)';
    ctx.lineWidth = 2;
    const step = size / 8;
    for (let i = 0; i <= 8; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.anisotropy = 4;
    return tex;
  })();

  // Warm wood grain texture for ramps, decks & signposts
  const woodTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = palette.wood;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 6; i++) {
      const y = (i / 6) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,235,205,0.08)' : 'rgba(92,54,28,0.12)';
      ctx.fillRect(0, y, 256, 256 / 6);
      ctx.fillStyle = 'rgba(80,45,22,0.28)';
      ctx.fillRect(0, y, 256, 2);
    }

    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = 'rgba(86,50,24,0.12)';
      ctx.lineWidth = 1.5;
      const y = Math.random() * 256;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + (Math.random() - 0.5) * 6, 170, y + (Math.random() - 0.5) * 6, 256, y);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  })();

  // Checkered ramp stripe texture
  const checkerTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const cols = 8;
    const rows = 4;
    const cw = canvas.width / cols;
    const ch = canvas.height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? palette.cream : palette.terracotta;
        ctx.fillRect(c * cw, r * ch, cw, ch);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  // Soccer pitch painted chalk texture
  const pitchTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#78a863' : '#6c9c58';
      ctx.fillRect((i * canvas.width) / 8, 0, canvas.width / 8, canvas.height);
    }
    ctx.strokeStyle = 'rgba(255,248,232,0.88)';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 18);
    ctx.lineTo(canvas.width / 2, canvas.height - 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(canvas.width - 88, canvas.height / 2 - 68, 70, 136);
    ctx.strokeRect(18, canvas.height / 2 - 68, 70, 136);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  })();

  // Painted soccer ball texture (pastel coral & cream pentagon feel)
  const ballTex = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = palette.cream;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = palette.terracotta;
    for (let y = 16; y < 128; y += 36) {
      for (let x = ((y / 36) % 2) * 24; x < 256; x += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  // Utility to stamp crisp painted road signage decals onto the ground
  const createSignDecalMaterial = (text, opts = {}) => {
    const width = opts.width || 512;
    const height = opts.height || 160;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    if (opts.pill) {
      ctx.fillStyle = opts.bg || 'rgba(255, 244, 227, 0.85)';
      roundRect(ctx, 12, 16, width - 24, height - 32, height * 0.36);
      ctx.fill();
      ctx.strokeStyle = opts.border || 'rgba(217, 107, 67, 0.55)';
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    ctx.fillStyle = opts.color || '#6a4028';
    ctx.font = `700 ${opts.fontSize || 62}px "Fredoka", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2 + 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  };

  // Utility to create crisp project plaque label textures
  const createLabelMaterial = (title, subtitle, accentColor) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 148;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fff6e8';
    roundRect(ctx, 6, 6, 500, 136, 26);
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.fillRect(28, 30, 12, 88);

    ctx.fillStyle = '#2d2320';
    ctx.font = '700 50px "Fredoka", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, 58, 26);

    ctx.fillStyle = '#6c5a52';
    ctx.font = '600 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillText(subtitle, 58, 88);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.55,
      metalness: 0.0,
    });
  };

  // Animated cube/block texture for skill totems & crates
  const createBlockFaceMaterial = (label, bgColor) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255,248,234,0.45)';
    ctx.lineWidth = 14;
    roundRect(ctx, 18, 18, 220, 220, 26);
    ctx.stroke();

    ctx.fillStyle = '#fff8ee';
    const fontSize = label.length > 6 ? 44 : 58;
    ctx.font = `700 ${fontSize}px "Fredoka", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 130);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.65,
      metalness: 0.02,
    });
  };

  // Crate texture
  const crateMat = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#d39c64';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#996436';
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
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.02 });
  })();

  // Custom GLSL animated project screen shaders (true graphics-dev flair!)
  const createShaderScreenMaterial = (mode, accentHex) => {
    const accent = new THREE.Color(accentHex);
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMode: { value: mode },
        uAccent: { value: accent },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform int uMode;
        uniform vec3 uAccent;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          vec2 uv = vUv * 2.0 - 1.0;
          uv.x *= 1.45;
          vec3 col = vec3(0.14, 0.12, 0.15);

          if (uMode == 0) {
            // SDF Raymarching rings & smooth metaballs
            vec2 c1 = vec2(sin(uTime * 0.9) * 0.55, cos(uTime * 0.7) * 0.35);
            vec2 c2 = vec2(cos(uTime * 0.65) * 0.55, sin(uTime * 1.1) * 0.35);
            float d = min(length(uv - c1), length(uv - c2));
            float smoothBlob = 0.25 / (length(uv - c1) + 0.12) + 0.25 / (length(uv - c2) + 0.12);
            float rings = sin(d * 18.0 - uTime * 3.0) * 0.5 + 0.5;
            col = mix(vec3(0.18, 0.13, 0.16), uAccent * 1.2, smoothstep(1.2, 2.0, smoothBlob));
            col += vec3(1.0, 0.88, 0.7) * pow(rings, 8.0) * 0.28;
            col += smoothstep(0.06, 0.0, abs(smoothBlob - 1.5)) * vec3(1.0, 0.95, 0.88);
          } else if (uMode == 1) {
            // Procedural voxel terrain elevation grid
            vec2 g = vUv * vec2(12.0, 7.0);
            vec2 id = floor(g);
            vec2 f = fract(g);
            float h = sin(id.x * 0.6 + uTime * 1.2) * cos(id.y * 0.8 - uTime * 0.9) * 0.5 + 0.5;
            float border = step(0.08, f.x) * step(0.08, f.y) * step(f.x, 0.92) * step(f.y, 0.92);
            vec3 water = vec3(0.32, 0.64, 0.76);
            vec3 grass = vec3(0.55, 0.76, 0.42);
            vec3 clay = vec3(0.88, 0.56, 0.36);
            vec3 tile = h < 0.32 ? water : (h < 0.72 ? grass : clay);
            col = mix(vec3(0.15, 0.2, 0.16), tile * (0.8 + 0.35 * h), border);
          } else if (uMode == 2) {
            // Physics grid & bouncing spring nodes
            vec2 grid = abs(fract(uv * 3.5) - 0.5);
            float line = smoothstep(0.05, 0.0, min(grid.x, grid.y));
            col = mix(vec3(0.13, 0.18, 0.26), vec3(0.28, 0.45, 0.65), line * 0.6);
            for (int i = 0; i < 4; i++) {
              float fi = float(i);
              vec2 p = vec2(sin(uTime * (1.2 + fi * 0.3) + fi * 1.7) * 0.78, abs(sin(uTime * 2.2 + fi)) * 0.9 - 0.45);
              float ball = smoothstep(0.19, 0.15, length(uv - p));
              vec3 bc = mix(uAccent, vec3(1.0, 0.86, 0.55), fi / 3.0);
              col = mix(col, bc, ball);
            }
          } else if (uMode == 3) {
            // Swirling GPU curl-noise particle streams
            col = vec3(0.12, 0.09, 0.17);
            for (int i = 0; i < 16; i++) {
              float fi = float(i);
              float ang = uTime * (0.7 + fi * 0.04) + fi * 0.7;
              float rad = 0.25 + 0.55 * sin(uTime * 0.5 + fi * 0.9);
              vec2 p = vec2(cos(ang) * rad * 1.35, sin(ang * 1.2) * rad * 0.8);
              float glow = 0.018 / (length(uv - p) + 0.025);
              col += mix(uAccent, vec3(1.0, 0.72, 0.5), fi / 16.0) * glow * 0.22;
            }
          } else {
            // Warm stylized cel-shader sun & layered hills
            vec3 sky = mix(vec3(1.0, 0.82, 0.62), vec3(0.45, 0.72, 0.88), vUv.y);
            vec2 sunPos = vec2(0.0, 0.22 + sin(uTime * 0.5) * 0.08);
            float sun = step(length(uv - sunPos), 0.34);
            sky = mix(sky, vec3(1.0, 0.96, 0.78), sun);
            float h1 = -0.15 + sin(uv.x * 2.4 + uTime * 0.25) * 0.16;
            float h2 = -0.38 + cos(uv.x * 3.1 - uTime * 0.2) * 0.14;
            col = sky;
            if (uv.y < h1) col = vec3(0.84, 0.45, 0.31);
            if (uv.y < h2) col = vec3(0.55, 0.68, 0.42);
            // crisp stepped rim highlight
            col += step(abs(uv.y - h1), 0.02) * vec3(1.0, 0.94, 0.82) * 0.5;
          }

          // Subtle scanline & warm vignette framing
          col *= 0.95 + 0.05 * sin(vUv.y * 160.0);
          float vig = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.45;
          gl_FragColor = vec4(col * vig, 1.0);
        }
      `,
    });
  };

  return {
    ground: new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.95,
      metalness: 0.0,
    }),
    road: makeMatte(palette.road, 0.92, 0.0),
    roadBorder: makeMatte(palette.roadBorder, 0.94, 0.0),
    roadStripe: makeMatte(palette.roadStripe, 0.88, 0.0),
    terracotta: makeMatte(palette.terracotta, 0.76, 0.04),
    terracottaDark: makeMatte(palette.terracottaDark, 0.8, 0.04),
    cream: makeMatte(palette.cream, 0.78, 0.02),
    wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8, metalness: 0.02 }),
    woodDark: makeMatte(palette.woodDark, 0.84, 0.02),
    checker: new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.75, metalness: 0.02 }),
    pitch: new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.9, metalness: 0.0 }),
    ball: new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.48, metalness: 0.04 }),
    crate: crateMat,
    metalDark: new THREE.MeshStandardMaterial({ color: '#393230', roughness: 0.45, metalness: 0.55 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#2b2625', roughness: 0.92, metalness: 0.02 }),
    rim: new THREE.MeshStandardMaterial({ color: '#f5e7ce', roughness: 0.35, metalness: 0.35 }),
    glass: new THREE.MeshStandardMaterial({
      color: '#bfe3f0',
      roughness: 0.14,
      metalness: 0.12,
      transparent: true,
      opacity: 0.72,
    }),
    foliageGreen: makeMatte('#659457', 0.88, 0.0),
    foliageWarm: makeMatte('#84ab5f', 0.88, 0.0),
    foliageAutumn: makeMatte('#df8b47', 0.85, 0.0),
    rock: makeMatte('#c79f7b', 0.92, 0.0),
    hillClay: makeMatte('#dfb48a', 0.94, 0.0),
    hillGreen: makeMatte('#89a96c', 0.95, 0.0),
    createSignDecalMaterial,
    createLabelMaterial,
    createBlockFaceMaterial,
    createShaderScreenMaterial,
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
