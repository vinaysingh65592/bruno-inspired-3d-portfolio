import * as THREE from 'three';
import { PORTFOLIO } from '../../config/portfolio.js';

/** Crisp 5x5 chunky toy-block bitmap glyphs (no external font files needed) */
const GLYPHS = {
  A: ['01110', '10001', '11111', '10001', '10001'],
  B: ['11110', '10001', '11110', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  F: ['11111', '10000', '11110', '10000', '10000'],
  G: ['01111', '10000', '10111', '10001', '01110'],
  H: ['10001', '10001', '11111', '10001', '10001'],
  I: ['111', '010', '010', '010', '111'],
  J: ['00111', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '11100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '11110', '10000', '10000'],
  Q: ['01110', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '11110', '10010', '10001'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10101', '11011', '10001'],
  X: ['10001', '01010', '00100', '01010', '10001'],
  Y: ['10001', '01010', '00100', '00100', '00100'],
  Z: ['11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10011', '10101', '11001', '01110'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['01110', '10001', '00110', '01000', '11111'],
  '3': ['11110', '00001', '01110', '00001', '11110'],
  '4': ['10010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '11110'],
  '6': ['01110', '10000', '11110', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '00100'],
  '8': ['01110', '10001', '01110', '10001', '01110'],
  '9': ['01110', '10001', '01111', '00001', '01110'],
  '.': ['00', '00', '00', '00', '10'],
  '-': ['000', '000', '111', '000', '000'],
  ' ': ['00', '00', '00', '00', '00'],
};

/**
 * Builds every interactive landmark in the sunlit diorama:
 * - Knockable 3D name letters on the Start Plaza
 * - 5 Projects Avenue GLSL shader billboards + unique animated 3D centerpieces
 * - West About & Tech Stack wooden overlook + knockable skill cubes
 * - East Playground: stunt ramps, bowling alley, soccer pitch + goal, boost hoops, cones & crates
 * - South Contact Pavilion with painted signpost links & mailbox
 */
export class Zones {
  constructor(scene, materials, physics) {
    this.scene = scene;
    this.materials = materials;
    this.physics = physics;

    this.shaderMaterials = [];
    this.animatedProps = [];
    this.triggerZones = [];
    this.boostRings = [];
    this.bowlingPins = [];
    this.soccerBall = null;
    this.goalCooldown = 0;
    this.strikeAnnounced = false;
    this.activePadMesh = null;

    this._buildPlazaLetters();
    this._buildProjectsAvenue();
    this._buildAboutOverlook();
    this._buildPlayground();
    this._buildContactGarden();
    this._buildBoostRings();
  }

  _addTriggerPad({ id, type, x, z, radius = 3.2, color = '#e07a5f', title, subtitle, cta, project }) {
    const group = new THREE.Group();
    group.position.set(x, 0.04, z);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.34, radius, 32),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI * 0.5;
    group.add(ring);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius - 0.35, 32),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI * 0.5;
    group.add(disc);

    this.scene.add(group);
    this.triggerZones.push({
      id,
      type,
      x,
      z,
      radius,
      title,
      subtitle,
      cta,
      project,
      group,
      ring,
      disc,
      pulse: 0,
    });
  }

  _buildPlazaLetters() {
    const m = this.materials;
    const text = (PORTFOLIO.owner.plazaText || 'KAI SATO').toUpperCase();
    const cell = 0.27;
    const depth = 0.56;
    const gap = 0.42;

    const chars = [...text];
    const widths = chars.map((ch) => {
      const g = GLYPHS[ch] || GLYPHS[' '];
      return g[0].length * cell;
    });
    const totalWidth = widths.reduce((sum, w) => sum + w, 0) + gap * (chars.length - 1);

    let cursorX = -totalWidth / 2;
    const cubeGeo = new THREE.BoxGeometry(cell * 0.98, cell * 0.98, depth);

    chars.forEach((ch, idx) => {
      const glyph = GLYPHS[ch] || GLYPHS[' '];
      const w = widths[idx];
      const h = 5 * cell;

      if (ch !== ' ') {
        const group = new THREE.Group();
        const isTerracotta = idx % 2 === 0;
        const mat = isTerracotta ? m.terracotta : m.cream;

        for (let r = 0; r < glyph.length; r++) {
          const row = glyph[r];
          for (let c = 0; c < row.length; c++) {
            if (row[c] !== '1') continue;
            const cube = new THREE.Mesh(cubeGeo, mat);
            cube.position.set(
              c * cell - w / 2 + cell / 2,
              (glyph.length - 1 - r) * cell - h / 2 + cell / 2,
              0
            );
            cube.castShadow = true;
            cube.receiveShadow = true;
            group.add(cube);
          }
        }

        const cx = cursorX + w / 2;
        const cy = h / 2 + 0.02;
        const cz = 11.4;
        group.position.set(cx, cy, cz);
        this.scene.add(group);

        this.physics.addDynamicBox(group, {
          halfExtents: { x: w / 2, y: h / 2, z: depth / 2 },
          position: { x: cx, y: cy, z: cz },
          mass: 2.2,
          sleep: true,
        });
      }

      cursorX += w + gap;
    });
  }

  _buildProjectsAvenue() {
    const m = this.materials;

    for (const p of PORTFOLIO.projects) {
      const station = new THREE.Group();
      station.position.set(p.position.x, 0, p.position.z);
      station.rotation.y = p.rotationY;

      // Stepped sunlit plinth base
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.55, 3.2), m.cream);
      plinth.position.set(0, 0.275, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      station.add(plinth);

      // Wooden frame posts holding the billboard screen
      [-2.5, 2.5].forEach((px) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.4, 0.38), m.woodDark);
        post.position.set(px, 2.4, -0.45);
        post.castShadow = true;
        station.add(post);
      });

      // Outer terracotta monitor bezel
      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 3.5, 0.42),
        new THREE.MeshStandardMaterial({ color: p.accent, roughness: 0.55, metalness: 0.05 })
      );
      bezel.position.set(0, 3.2, -0.35);
      bezel.rotation.x = -0.14;
      bezel.castShadow = true;
      bezel.receiveShadow = true;
      station.add(bezel);

      // Live custom GLSL shader preview screen!
      const shaderMat = m.createShaderScreenMaterial(p.shaderMode, p.accent);
      this.shaderMaterials.push(shaderMat);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.9), shaderMat);
      screen.position.set(0, 3.2, -0.12);
      screen.rotation.x = -0.14;
      station.add(screen);

      // Crisp title plaque mounted below screen
      const plaqueMat = m.createLabelMaterial(p.title, p.subtitle, p.accent);
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.15, 0.18), [
        m.cream, m.cream, m.cream, m.cream, plaqueMat, m.cream,
      ]);
      plaque.position.set(0, 1.05, 0.65);
      plaque.rotation.x = -0.38;
      plaque.castShadow = true;
      station.add(plaque);

      // Unique animated 3D centerpiece prop crowning each station
      const topper = this._buildProjectCenterpiece(p.shaderMode, p.accent);
      topper.position.set(0, 5.85, -0.2);
      station.add(topper);
      this.animatedProps.push({ obj: topper, mode: p.shaderMode, baseY: 5.85 });

      this.scene.add(station);

      // Static collider behind the plinth so the buggy gently bumps the pedestal instead of clipping through
      this.physics.addStaticBox({
        halfExtents: { x: 3.1, y: 2.2, z: 1.45 },
        position: { x: p.position.x, y: 2.2, z: p.position.z },
        rotationY: p.rotationY,
      });

      // Glowing interactive trigger pad facing out into the avenue
      const padOffset = new THREE.Vector3(0, 0, 4.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.rotationY);
      this._addTriggerPad({
        id: p.id,
        type: 'project',
        x: p.position.x + padOffset.x,
        z: p.position.z + padOffset.z,
        radius: 3.25,
        color: p.accent,
        title: p.title,
        subtitle: p.subtitle,
        cta: 'Inspect (E)',
        project: p,
      });
    }
  }

  _buildProjectCenterpiece(mode, accentHex) {
    const group = new THREE.Group();
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      roughness: 0.28,
      metalness: 0.18,
    });
    const creamMat = this.materials.cream;

    if (mode === 0) {
      // PrismRay: spinning SDF-style torus knot + orbiting spheres
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.55, 0.19, 48, 8), accentMat);
      knot.castShadow = true;
      group.add(knot);
      for (let i = 0; i < 3; i++) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), creamMat);
        const a = (i / 3) * Math.PI * 2;
        orb.position.set(Math.cos(a) * 1.15, Math.sin(a) * 0.4, Math.sin(a) * 1.15);
        group.add(orb);
      }
    } else if (mode === 1) {
      // TerraVoxel: miniature stacked voxel island cube cluster
      const blocks = [
        [0, 0, 0, '#6ba368'], [0.42, 0, 0, '#82ba78'], [-0.42, 0, 0, '#5d915c'],
        [0, 0, 0.42, '#78b070'], [0, 0, -0.42, '#4f9bb8'], [0, -0.42, 0, '#c78c5d'],
        [0.42, 0.42, 0, '#df8a54'], [-0.42, 0.42, 0.42, '#6ba368'],
      ];
      const geo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
      for (const [x, y, z, col] of blocks) {
        const b = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 }));
        b.position.set(x, y, z);
        b.castShadow = true;
        group.add(b);
      }
    } else if (mode === 2) {
      // RigidBox: orbiting coupled physics cubes
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.1), this.materials.metalDark);
      group.add(beam);
      [-0.78, 0, 0.78].forEach((x, idx) => {
        const c = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.42, 0.42),
          idx === 1 ? accentMat : creamMat
        );
        c.position.set(x, -0.35 + (idx === 1 ? 0.65 : 0), 0);
        c.castShadow = true;
        group.add(c);
      });
    } else if (mode === 3) {
      // FlowGPU: swirling particle vortex
      const count = 160;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 6;
        const r = 0.25 + (i / count) * 0.95;
        pos[i * 3] = Math.cos(t) * r;
        pos[i * 3 + 1] = ((i / count) - 0.5) * 1.1;
        pos[i * 3 + 2] = Math.sin(t) * r;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ color: '#ffd166', size: 0.16, transparent: true, opacity: 0.92 })
      );
      group.add(pts);
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), accentMat);
      group.add(core);
    } else {
      // Sunlit Toon: charming miniature spinning windmill
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 1.3, 6), creamMat);
      tower.position.y = -0.15;
      tower.castShadow = true;
      group.add(tower);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.45, 6), accentMat);
      roof.position.y = 0.72;
      group.add(roof);
      const sails = new THREE.Group();
      sails.position.set(0, 0.2, 0.45);
      for (let i = 0; i < 4; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.06), this.materials.terracotta);
        blade.rotation.z = (i * Math.PI) / 2;
        blade.position.set(
          Math.sin((i * Math.PI) / 2) * -0.52,
          Math.cos((i * Math.PI) / 2) * 0.52,
          0
        );
        sails.add(blade);
      }
      sails.name = 'sails';
      group.add(sails);
    }

    return group;
  }

  _buildAboutOverlook() {
    const m = this.materials;
    const base = { x: -32, z: 12 };

    // Low wooden overlook circle
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.22, 32), m.wood);
    deck.position.set(base.x, 0.02, base.z);
    deck.receiveShadow = true;
    this.scene.add(deck);

    // Stylized mini studio monument / desk at the back edge
    const desk = new THREE.Group();
    desk.position.set(base.x - 4.2, 0, base.z - 2.6);
    desk.rotation.y = 0.55;

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 1.8), m.woodDark);
    deskTop.position.set(0, 1.35, 0);
    deskTop.castShadow = true;
    desk.add(deskTop);

    [-1.4, 1.4].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.3, 1.4), m.cream);
      leg.position.set(lx, 0.65, 0);
      leg.castShadow = true;
      desk.add(leg);
    });

    const monitor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 0.18), m.metalDark);
    monitor.position.set(0, 2.35, -0.35);
    monitor.castShadow = true;
    desk.add(monitor);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.96, 1.12),
      m.createLabelMaterial(PORTFOLIO.owner.name, 'Graphics · Engines · Shaders', '#5c80bc')
    );
    screen.position.set(0, 2.35, -0.25);
    desk.add(screen);

    const trophy = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: '#ffd166', roughness: 0.25, metalness: 0.45 })
    );
    trophy.position.set(0, 3.85, -0.2);
    trophy.castShadow = true;
    desk.add(trophy);
    this.animatedProps.push({ obj: trophy, mode: 99, baseY: 3.85 });

    this.scene.add(desk);

    this.physics.addStaticBox({
      halfExtents: { x: 1.85, y: 1.4, z: 0.95 },
      position: { x: desk.position.x, y: 1.4, z: desk.position.z },
      rotationY: desk.rotation.y,
    });

    // Stackable knockable painted wood skill cubes (4-3-1 pyramid!)
    const skills = PORTFOLIO.skills;
    const size = 1.12;
    const geo = new THREE.BoxGeometry(size, size, size);
    const layers = [
      { row: 0, count: 4, startX: base.x - 1.8 },
      { row: 1, count: 3, startX: base.x - 1.2 },
      { row: 2, count: 1, startX: base.x },
    ];
    let sIdx = 0;
    for (const l of layers) {
      for (let c = 0; c < l.count; c++) {
        const sk = skills[sIdx % skills.length];
        sIdx++;
        const face = m.createBlockFaceMaterial(sk.name, sk.color);
        const mesh = new THREE.Mesh(geo, face);
        const x = l.startX + c * (size + 0.08);
        const y = 0.14 + size / 2 + l.row * (size + 0.01);
        const z = base.z + 2.8;
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.scene.add(mesh);

        this.physics.addDynamicBox(mesh, {
          halfExtents: { x: size / 2, y: size / 2, z: size / 2 },
          position: { x, y, z },
          mass: 1.4,
          sleep: true,
        });
      }
    }

    // About interactive floor pad
    this._addTriggerPad({
      id: 'about',
      type: 'about',
      x: base.x + 2.8,
      z: base.z - 1.8,
      radius: 3.1,
      color: '#5c80bc',
      title: 'About & Skills',
      subtitle: `${PORTFOLIO.owner.name} · ${PORTFOLIO.owner.role}`,
      cta: 'Read Bio (E)',
    });
  }

  _buildPlayground() {
    const m = this.materials;

    // 1. Snag-free wooden jump ramps (bottom dipped smoothly below y = 0!)
    const addRamp = (x, z, width, length, angleRad, rotY) => {
      const thickness = 1.1;
      const absAngle = Math.abs(angleRad);
      // Align the low top edge cleanly at y = -0.05 so wheels transition onto the ramp with zero lip snag
      const centerY =
        Math.sin(absAngle) * (length * 0.5) -
        Math.cos(absAngle) * (thickness * 0.5) -
        0.05;

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, thickness, length),
        [m.woodDark, m.woodDark, m.checker, m.woodDark, m.wood, m.wood]
      );
      mesh.position.set(x, centerY, z);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(angleRad, rotY, 0, 'YXZ'));
      mesh.quaternion.copy(q);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      this.physics.addRamp({
        halfExtents: { x: width / 2, y: thickness / 2, z: length / 2 },
        position: { x, y: centerY, z },
        quaternion: { x: q.x, y: q.y, z: q.z, w: q.w },
      });
    };

    // Main East Playground launch ramp (facing East +X)
    addRamp(20.5, 6.5, 5.2, 6.4, -0.32, Math.PI * 0.5);
    // Secondary North-East stunt ramp (launching North-West)
    addRamp(22, -16, 4.8, 6.2, -0.34, -0.55);
    // West meadow playful jump ramp (launching North into boost ring)
    addRamp(-24, -12, 4.8, 6.0, -0.3, Math.PI);

    // 2. Bowling Alley at (30, -4)
    const alley = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 13.5), m.wood);
    alley.rotation.x = -Math.PI * 0.5;
    alley.position.set(30, 0.03, -4);
    alley.receiveShadow = true;
    this.scene.add(alley);

    const pinGeoTop = new THREE.SphereGeometry(0.24, 10, 8);
    const pinGeoBody = new THREE.CylinderGeometry(0.18, 0.28, 1.05, 10);
    const stripeGeo = new THREE.CylinderGeometry(0.2, 0.21, 0.16, 10);
    const pinCoords = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col <= row; col++) {
        pinCoords.push([
          30 + (col - row * 0.5) * 0.92,
          -6.5 - row * 0.85,
        ]);
      }
    }

    for (const [px, pz] of pinCoords) {
      const pin = new THREE.Group();
      const body = new THREE.Mesh(pinGeoBody, m.cream);
      body.castShadow = true;
      pin.add(body);
      const stripe = new THREE.Mesh(stripeGeo, m.terracotta);
      stripe.position.y = 0.24;
      pin.add(stripe);
      const head = new THREE.Mesh(pinGeoTop, m.cream);
      head.position.y = 0.58;
      head.castShadow = true;
      pin.add(head);

      pin.position.set(px, 0.58, pz);
      this.scene.add(pin);

      const dyn = this.physics.addDynamicCylinder(pin, {
        radius: 0.24,
        height: 1.16,
        position: { x: px, y: 0.58, z: pz },
        mass: 0.9,
      });
      this.bowlingPins.push({
        mesh: pin,
        body: dyn.body,
        home: { x: px, y: 0.58, z: pz },
      });
    }

    // Reset Pins floor pad
    this._addTriggerPad({
      id: 'reset-pins',
      type: 'resetPins',
      x: 36,
      z: 1.5,
      radius: 2.3,
      color: '#6ba368',
      title: 'Bowling Alley',
      subtitle: 'Reset all 10 pins',
      cta: 'Reset Pins (E)',
    });

    // 3. Miniature Soccer Pitch + Goal Net + Giant Bouncy Ball!
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(21, 13), m.pitch);
    pitch.rotation.x = -Math.PI * 0.5;
    pitch.position.set(30.5, 0.028, 22);
    pitch.receiveShadow = true;
    this.scene.add(pitch);

    // Goal frame on East end (x = 41)
    const goal = new THREE.Group();
    goal.position.set(41, 0, 22);
    const postGeo = new THREE.CylinderGeometry(0.14, 0.14, 3.4, 8);
    [-3.1, 3.1].forEach((gz) => {
      const post = new THREE.Mesh(postGeo, m.cream);
      post.position.set(0, 1.7, gz);
      post.castShadow = true;
      goal.add(post);
    });
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 6.4, 8), m.cream);
    crossbar.rotation.x = Math.PI * 0.5;
    crossbar.position.set(0, 3.4, 0);
    crossbar.castShadow = true;
    goal.add(crossbar);

    const netMat = new THREE.MeshBasicMaterial({
      color: '#fff8ee',
      transparent: true,
      opacity: 0.36,
      wireframe: true,
      side: THREE.DoubleSide,
    });
    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.4, 8, 5), netMat);
    backNet.position.set(1.6, 1.7, 0);
    backNet.rotation.y = Math.PI * 0.5;
    goal.add(backNet);
    this.scene.add(goal);

    // Solid backstop collider behind goal net so ball gets caught inside!
    this.physics.addStaticBox({
      halfExtents: { x: 0.2, y: 1.8, z: 3.3 },
      position: { x: 42.8, y: 1.8, z: 22 },
    });

    // Giant bouncy soccer ball
    const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(1.08, 22, 16), m.ball);
    ballMesh.position.set(30.5, 1.3, 22);
    ballMesh.castShadow = true;
    ballMesh.receiveShadow = true;
    this.scene.add(ballMesh);

    const ballDyn = this.physics.addDynamicSphere(ballMesh, {
      radius: 1.08,
      position: { x: 30.5, y: 1.3, z: 22 },
      mass: 2.2,
    });
    this.soccerBall = {
      mesh: ballMesh,
      body: ballDyn.body,
      home: { x: 30.5, y: 1.5, z: 22 },
    };

    // 4. Playful wooden crates & bright traffic cones
    const crateStacks = [
      [16.5, 19], [16.5, 20.1], [17.6, 19], [-18, -14], [-18, -12.9], [-9, 21.5],
    ];
    const crateGeo = new THREE.BoxGeometry(1.02, 1.02, 1.02);
    for (const [cx, cz] of crateStacks) {
      const c1 = new THREE.Mesh(crateGeo, m.crate);
      c1.position.set(cx, 0.51, cz);
      c1.castShadow = true;
      c1.receiveShadow = true;
      this.scene.add(c1);
      this.physics.addDynamicBox(c1, {
        halfExtents: { x: 0.51, y: 0.51, z: 0.51 },
        position: { x: cx, y: 0.51, z: cz },
        mass: 1.1,
        sleep: true,
      });
    }
    // Second-story bonus crate
    [
      [16.5, 1.55, 19.5], [-18, 1.55, -13.45],
    ].forEach(([cx, cy, cz]) => {
      const c = new THREE.Mesh(crateGeo, m.crate);
      c.position.set(cx, cy, cz);
      c.castShadow = true;
      this.scene.add(c);
      this.physics.addDynamicBox(c, {
        halfExtents: { x: 0.51, y: 0.51, z: 0.51 },
        position: { x: cx, y: cy, z: cz },
        mass: 0.9,
        sleep: true,
      });
    });

    // Traffic cones marking curves & ramp takeoff
    const coneCoords = [
      [17, 3.2], [17, 9.8], [6, -2], [-6, -2], [6, -22], [-6, -22], [27, 4], [33, 4],
    ];
    const coneBaseGeo = new THREE.BoxGeometry(0.68, 0.1, 0.68);
    const coneTopGeo = new THREE.ConeGeometry(0.28, 0.78, 8);
    const coneMat = new THREE.MeshStandardMaterial({ color: '#ff7043', roughness: 0.55 });
    for (const [cx, cz] of coneCoords) {
      const cone = new THREE.Group();
      const base = new THREE.Mesh(coneBaseGeo, m.rubber);
      base.position.y = -0.35;
      cone.add(base);
      const top = new THREE.Mesh(coneTopGeo, coneMat);
      top.position.y = 0.04;
      top.castShadow = true;
      cone.add(top);
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.19, 0.14, 8),
        m.cream
      );
      band.position.y = 0.05;
      cone.add(band);

      cone.position.set(cx, 0.4, cz);
      this.scene.add(cone);
      this.physics.addDynamicCylinder(cone, {
        radius: 0.28,
        height: 0.82,
        position: { x: cx, y: 0.4, z: cz },
        mass: 0.45,
      });
    }
  }

  _buildContactGarden() {
    const m = this.materials;
    const cx = 0;
    const cz = 38;

    // Cozy terracotta pergola pavilion
    const pavilion = new THREE.Group();
    pavilion.position.set(cx, 0, cz + 2.5);
    [-4.2, 4.2].forEach((px) => {
      [-2.0, 2.0].forEach((pz) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.0, 0.5), m.cream);
        col.position.set(px, 2.0, pz);
        col.castShadow = true;
        pavilion.add(col);
      });
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.32, 5.2), m.terracotta);
    canopy.position.set(0, 4.15, 0);
    canopy.castShadow = true;
    pavilion.add(canopy);

    // Warm paper lantern spheres tucked under the roof
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#fff4cf',
      emissive: '#ffb84d',
      emissiveIntensity: 1.4,
    });
    [-2.4, 0, 2.4].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lanternMat);
      lamp.position.set(lx, 3.65, 1.4);
      pavilion.add(lamp);
    });
    this.scene.add(pavilion);

    // Chunky terracotta mailbox & wooden social signpost
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.4, 8), m.woodDark);
    post.position.set(-4.5, 1.7, cz - 1.2);
    post.castShadow = true;
    this.scene.add(post);

    PORTFOLIO.socials.slice(0, 4).forEach((s, idx) => {
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.44, 0.14),
        new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.65 })
      );
      plank.position.set(-4.5 + (idx % 2 === 0 ? 0.55 : -0.55), 3.0 - idx * 0.56, cz - 1.2);
      plank.rotation.y = (idx % 2 === 0 ? 0.18 : -0.22);
      plank.castShadow = true;
      this.scene.add(plank);
    });

    // Cute mailbox
    const mbPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), m.woodDark);
    mbPost.position.set(4.5, 0.6, cz - 1.2);
    this.scene.add(mbPost);
    const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.58, 1.05), m.terracotta);
    mbBox.position.set(4.5, 1.42, cz - 1.2);
    mbBox.castShadow = true;
    this.scene.add(mbBox);

    // Interactive Contact pad
    this._addTriggerPad({
      id: 'contact',
      type: 'contact',
      x: cx,
      z: cz - 1.2,
      radius: 3.3,
      color: '#d96b43',
      title: 'Contact & Socials',
      subtitle: PORTFOLIO.owner.email,
      cta: 'Say Hello (E)',
    });
  }

  _buildBoostRings() {
    const specs = [
      { x: 25.5, y: 2.3, z: 6.5, rotY: Math.PI * 0.5 },
      { x: 0, y: 1.9, z: -16, rotY: 0 },
      { x: -24, y: 2.3, z: -17.5, rotY: 0 },
      { x: 0, y: 1.9, z: 29, rotY: 0 },
    ];
    const geo = new THREE.TorusGeometry(2.1, 0.2, 10, 28);
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffd166',
      emissive: '#ff9f1c',
      emissiveIntensity: 0.75,
      roughness: 0.25,
    });
    for (const s of specs) {
      const ring = new THREE.Mesh(geo, mat);
      ring.position.set(s.x, s.y, s.z);
      ring.rotation.y = s.rotY;
      this.scene.add(ring);
      this.boostRings.push({
        mesh: ring,
        pos: new THREE.Vector3(s.x, s.y, s.z),
        cooldown: 0,
      });
    }
  }

  resetBowlingPins() {
    for (const p of this.bowlingPins) {
      p.body.position.set(p.home.x, p.home.y, p.home.z);
      p.body.quaternion.set(0, 0, 0, 1);
      p.body.velocity.set(0, 0, 0);
      p.body.angularVelocity.set(0, 0, 0);
      p.body.updateAABB();
      p.body.sleep();
    }
    this.strikeAnnounced = false;
  }

  resetSoccerBall() {
    if (!this.soccerBall) return;
    const b = this.soccerBall;
    b.body.position.set(b.home.x, b.home.y, b.home.z);
    b.body.velocity.set(0, 0, 0);
    b.body.angularVelocity.set(0, 0, 0);
    b.body.updateAABB();
  }

  update(dt, elapsed, buggyPos, onEvent) {
    // 1. Update animated GLSL project screens
    for (const sm of this.shaderMaterials) {
      sm.uniforms.uTime.value = elapsed;
    }

    // 2. Rotate & bob project centerpiece props
    for (const prop of this.animatedProps) {
      if (prop.mode === 4) {
        prop.obj.rotation.y = Math.sin(elapsed * 0.4) * 0.22;
        const sails = prop.obj.getObjectByName('sails');
        if (sails) sails.rotation.z -= dt * 1.9;
      } else {
        prop.obj.rotation.y += dt * (prop.mode === 3 ? 0.9 : 0.65);
      }
      prop.obj.position.y = prop.baseY + Math.sin(elapsed * 1.8 + prop.mode) * 0.2;
    }

    // 3. Check glowing floor trigger zones
    let nearest = null;
    let bestDist = Infinity;
    for (const z of this.triggerZones) {
      const dx = buggyPos.x - z.x;
      const dz = buggyPos.z - z.z;
      const dist = Math.hypot(dx, dz);
      const inside = dist < z.radius;
      z.pulse = THREE.MathUtils.lerp(z.pulse, inside ? 1 : 0, 1 - Math.exp(-8 * dt));
      z.ring.scale.setScalar(1 + Math.sin(elapsed * 3.5) * 0.035 + z.pulse * 0.08);
      z.disc.material.opacity = 0.14 + z.pulse * 0.28;
      if (inside && dist < bestDist) {
        bestDist = dist;
        nearest = z;
      }
    }

    // 4. Boost ring hoops detection
    for (const r of this.boostRings) {
      if (r.cooldown > 0) r.cooldown -= dt;
      r.mesh.rotation.z += dt * 1.1;
      if (r.cooldown <= 0 && r.pos.distanceTo(buggyPos) < 2.55) {
        r.cooldown = 2.0;
        onEvent?.('boostRing', r.pos);
      }
    }

    // 5. Soccer goal detection!
    if (this.goalCooldown > 0) {
      this.goalCooldown -= dt;
      if (this.goalCooldown <= 0) this.resetSoccerBall();
    } else if (this.soccerBall) {
      const bp = this.soccerBall.body.position;
      if (bp.x > 40.7 && bp.x < 43.2 && Math.abs(bp.z - 22) < 3.1 && bp.y < 3.6) {
        this.goalCooldown = 2.0;
        onEvent?.('goal', new THREE.Vector3(bp.x, bp.y, bp.z));
      }
    }

    // 6. Bowling strike check (8+ knocked pins)
    if (!this.strikeAnnounced && this.bowlingPins.length > 0) {
      let knocked = 0;
      const up = new THREE.Vector3();
      for (const p of this.bowlingPins) {
        up.set(0, 1, 0).applyQuaternion(p.mesh.quaternion);
        if (up.y < 0.65 || p.mesh.position.y < 0.35) knocked++;
      }
      if (knocked >= 8) {
        this.strikeAnnounced = true;
        onEvent?.('strike', new THREE.Vector3(30, 1.2, -7));
      }
    }

    return nearest;
  }
}
