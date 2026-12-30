import * as THREE from 'three';
import {
  createContactBoardMaterial,
  createEducationBoardMaterial,
  createExperienceBoardMaterial,
  createIntroBoardMaterial,
  createMiniPlaqueMaterial,
  createProfileBoardMaterial,
  createProjectBoardMaterial,
  createSkillsGridBoardMaterial,
} from './BoardTextures.js';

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
  ' ': ['00', '00', '00', '00', '00'],
};

/**
 * Continuous 3D circuit world displaying EVERY resume section directly in 3D:
 * - Start Plaza: Objective + Contact hero board, Profile Summary + Stats board, knockable VINAY letters
 * - Skills Road & Arena: 9 sequential roadside skill billboards + full 3x3 Skills Grid wall
 * - Projects Showcase: dedicated illuminated 3D billboard per project (Tile Warehouse, Student Security System)
 * - Experience & Honors: dedicated 3D billboard per milestone (Softpro India, Samsung Camp, Google Cloud Legend)
 * - Education Plaza: dedicated 3D billboard per degree (B.Tech DDU Gorakhpur, Diploma Govt Polytechnic)
 * - Contact Hub: giant 3D contact card + 4 glowing contact link signpost pillars
 */
export class TrackWorld {
  constructor(scene, materials, physics, data) {
    this.scene = scene;
    this.materials = materials;
    this.physics = physics;
    this.data = data;

    this.stations = [];
    this.skillBillboards = [];
    this.emissiveSigns = [];
    this.clickableMeshes = [];
    this.lampMats = [];
    this.lampLights = [];
    this.beacons = [];
    this.clouds = [];
    this.swayTrees = [];
    this.animatedProps = [];
    this.boostRings = [];
    this.discoveredSkills = new Set();

    this.curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0, 36),
        new THREE.Vector3(24, 0, 36),
        new THREE.Vector3(44, 0, 26),
        new THREE.Vector3(48, 0, 4),
        new THREE.Vector3(46, 0, -14),
        new THREE.Vector3(38, 0, -32),
        new THREE.Vector3(20, 0, -36),
        new THREE.Vector3(0, 0, -36),
        new THREE.Vector3(-22, 0, -36),
        new THREE.Vector3(-42, 0, -28),
        new THREE.Vector3(-48, 0, -6),
        new THREE.Vector3(-46, 0, 18),
        new THREE.Vector3(-28, 0, 32),
        new THREE.Vector3(-12, 0, 36),
      ],
      true,
      'catmullrom',
      0.45
    );

    this.roadWidth = 9.4;

    this._buildGround();
    this._buildCircuitRibbon();
    this._buildStations();
    this._buildResume3DGalleries();
    this._buildSkillBillboards();
    this._buildHurdles();
    this._buildInfieldLetters();
    this._buildStreetlamps();
    this._buildDecor();
  }

  getStationFrame(t) {
    const pos = this.curve.getPointAt(((t % 1) + 1) % 1);
    const tan = this.curve.getTangentAt(((t % 1) + 1) % 1).normalize();
    const out = new THREE.Vector3(tan.z, 0, -tan.x).normalize();
    const rotY = Math.atan2(-tan.x, -tan.z);
    return { pos, tan, out, rotY };
  }

  /** Reusable sunlit/night-lit freestanding 3D billboard monument */
  _placeInfoBoard({ x, z, lookAt, width, height, frontMat, accent = '#e0633e', stationId, iconType = null }) {
    const m = this.materials;
    const board = new THREE.Group();
    board.position.set(x, 0, z);
    board.lookAt(lookAt.x, 0, lookAt.z);

    // Ground plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.56, 1.8), m.cream);
    plinth.position.y = 0.28;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    board.add(plinth);

    // Twin dark-wood support posts
    const postOffset = width * 0.42;
    const postH = height + 1.55;
    [-postOffset, postOffset].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, postH, 0.28), m.woodDark);
      post.position.set(px, postH / 2 + 0.2, -0.26);
      post.castShadow = true;
      board.add(post);
    });

    // Subtle colored backing frame
    const frameMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.55, metalness: 0.05 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.26, height + 0.26, 0.24), frameMat);
    frame.position.set(0, height / 2 + 1.15, -0.14);
    frame.castShadow = true;
    frame.receiveShadow = true;
    board.add(frame);

    // High-res illuminated display face
    this.emissiveSigns.push(frontMat);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), frontMat);
    face.position.set(0, height / 2 + 1.15, 0.0);
    face.frustumCulled = false;
    face.userData.stationId = stationId;
    board.add(face);
    this.clickableMeshes.push(face);

    // Solid frame collision only along the plinth base
    this.physics.addStaticBox({
      halfExtents: { x: width * 0.5 + 0.15, y: 1.8, z: 0.85 },
      position: { x, y: 1.8, z },
      rotationY: board.rotation.y,
    });

    if (iconType) {
      const icon = this._buildStationIcon(iconType, accent);
      icon.position.set(0, height + 2.05, -0.12);
      board.add(icon);
      this.animatedProps.push({ obj: icon, baseY: height + 2.05, speed: 0.72 });
    }

    board.frustumCulled = false;
    this.scene.add(board);
    return board;
  }

  _buildGround() {
    const m = this.materials;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), m.ground);
    ground.rotation.x = -Math.PI * 0.5;
    ground.receiveShadow = true;
    ground.frustumCulled = false;
    this.scene.add(ground);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(282, 6, 282), m.hillClay);
    skirt.position.y = -3.01;
    skirt.frustumCulled = false;
    this.scene.add(skirt);

    // Central stunt highway connecting South Plaza <-> North straightaway
    const bypassBorder = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 70), m.roadBorder);
    bypassBorder.rotation.x = -Math.PI * 0.5;
    bypassBorder.position.set(0, 0.018, 0);
    bypassBorder.frustumCulled = false;
    this.scene.add(bypassBorder);

    const bypass = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 69), m.road);
    bypass.rotation.x = -Math.PI * 0.5;
    bypass.position.set(0, 0.026, 0);
    bypass.receiveShadow = true;
    bypass.frustumCulled = false;
    this.scene.add(bypass);
  }

  _buildCircuitRibbon() {
    const m = this.materials;
    const segments = 160;
    const halfW = this.roadWidth * 0.5;

    const buildRibbon = (widthHalf, y, mat) => {
      const positions = [];
      const uvs = [];
      const indices = [];
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const p = this.curve.getPointAt(t);
        const tan = this.curve.getTangentAt(t).normalize();
        const right = new THREE.Vector3(tan.z, 0, -tan.x).normalize();

        const leftPt = p.clone().addScaledVector(right, -widthHalf);
        const rightPt = p.clone().addScaledVector(right, widthHalf);
        positions.push(leftPt.x, y, leftPt.z, rightPt.x, y, rightPt.z);
        uvs.push(t, 0, t, 1);

        if (i < segments) {
          const base = i * 2;
          indices.push(base, base + 2, base + 1);
          indices.push(base + 1, base + 2, base + 3);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
    };

    buildRibbon(halfW + 0.65, 0.016, m.roadBorder);
    buildRibbon(halfW, 0.025, m.road);

    const dashGeo = new THREE.PlaneGeometry(0.28, 2.2);
    dashGeo.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < 68; i++) {
      const f = this.getStationFrame(i / 68);
      const dash = new THREE.Mesh(dashGeo, m.roadStripe);
      dash.position.set(f.pos.x, 0.042, f.pos.z);
      dash.rotation.y = f.rotY;
      dash.frustumCulled = false;
      this.scene.add(dash);
    }

    const curbGeo = new THREE.BoxGeometry(0.55, 0.22, 1.5);
    for (let i = 0; i < 64; i++) {
      const f = this.getStationFrame(i / 64);
      const side = i % 2 === 0 ? 1 : -1;
      const pos = f.pos.clone().addScaledVector(f.out, side * (halfW + 0.85));
      const curb = new THREE.Mesh(curbGeo, i % 4 < 2 ? m.terracotta : m.cream);
      curb.position.set(pos.x, 0.11, pos.z);
      curb.rotation.y = f.rotY;
      curb.receiveShadow = true;
      this.scene.add(curb);
    }
  }

  _buildStations() {
    const settings = this.data.trackSettings;
    const showBeacons = settings.showBeacons !== false;

    for (const st of settings.stations) {
      const f = this.getStationFrame(st.t);
      const group = new THREE.Group();
      group.position.set(f.pos.x, 0.055, f.pos.z);

      const ringMat = new THREE.MeshBasicMaterial({
        color: st.color,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(4.0, 4.6, 40), ringMat);
      ring.rotation.x = -Math.PI * 0.5;
      ring.frustumCulled = false;
      group.add(ring);

      const discMat = new THREE.MeshBasicMaterial({
        color: st.color,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(3.98, 40), discMat);
      disc.rotation.x = -Math.PI * 0.5;
      disc.frustumCulled = false;
      group.add(disc);

      const beaconMat = new THREE.MeshBasicMaterial({
        color: st.color,
        transparent: true,
        opacity: showBeacons ? 0.09 : 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 28, 20, 1, true), beaconMat);
      beacon.position.y = 14;
      beacon.frustumCulled = false;
      beacon.visible = showBeacons;
      group.add(beacon);
      this.beacons.push({ mesh: beacon, mat: beaconMat, baseOn: showBeacons });

      this.scene.add(group);

      this.stations.push({
        ...st,
        x: f.pos.x,
        z: f.pos.z,
        spawnX: f.pos.x,
        spawnZ: f.pos.z,
        spawnRotY: f.rotY,
        frame: f,
        radius: 4.5,
        ring,
        disc,
        pulse: 0,
      });
    }
  }

  /**
   * Builds full, high-resolution, illuminated 3D billboards for EVERY piece of
   * resume information across all 6 stops — readable right inside the 3D scene!
   */
  _buildResume3DGalleries() {
    const { intro, profile, skills, projects, experience, education } = this.data;

    // 1. START PLAZA — Career Objective & Profile Summary boards facing South (+Z) right inside the plaza apron!
    this._placeInfoBoard({
      x: 10.6,
      z: 26.8,
      lookAt: { x: 10.6, z: 42 },
      width: 8.0,
      height: 4.35,
      frontMat: createIntroBoardMaterial(intro, profile),
      accent: '#e0633e',
      stationId: 'start',
      iconType: 'start',
    });
    this._placeInfoBoard({
      x: -10.6,
      z: 26.8,
      lookAt: { x: -10.6, z: 42 },
      width: 7.4,
      height: 3.9,
      frontMat: createProfileBoardMaterial(profile),
      accent: '#3d7ea6',
      stationId: 'start',
    });

    // 2. SKILLS ARENA — Giant 3D Skills Grid Monument Wall on outer East shoulder
    const skillsSt = this.stations.find((s) => s.id === 'skills');
    if (skillsSt) {
      const f = skillsSt.frame;
      const p = f.pos.clone().addScaledVector(f.out, 11.2);
      this._placeInfoBoard({
        x: p.x,
        z: p.z,
        lookAt: f.pos,
        width: 8.8,
        height: 5.3,
        frontMat: createSkillsGridBoardMaterial(skills),
        accent: skillsSt.color,
        stationId: 'skills',
        iconType: 'skills',
      });
    }

    // 3. PROJECTS SHOWCASE — Dedicated full 3D billboard for EACH project (outer North side, facing South +Z!)
    const projSt = this.stations.find((s) => s.id === 'projects');
    if (projSt && projects.length) {
      const f = projSt.frame;
      const spacing = 8.4;
      const center = f.pos.clone().addScaledVector(f.out, 11.4);
      projects.forEach((proj, i) => {
        const offset = (i - (projects.length - 1) / 2) * spacing;
        const bp = center.clone().addScaledVector(f.tan, offset);
        const look = f.pos.clone().addScaledVector(f.tan, offset);
        this._placeInfoBoard({
          x: bp.x,
          z: bp.z,
          lookAt: look,
          width: 7.5,
          height: 4.55,
          frontMat: createProjectBoardMaterial(proj, i, projects.length),
          accent: proj.accent || projSt.color,
          stationId: 'projects',
          iconType: i === 0 ? 'projects' : null,
        });
      });
    }

    // 4. EXPERIENCE & HONORS — Dedicated full 3D billboard for EACH milestone (outer North-West side, facing South!)
    const expSt = this.stations.find((s) => s.id === 'experience');
    if (expSt && experience.length) {
      const f = expSt.frame;
      const spacing = 7.6;
      const center = f.pos.clone().addScaledVector(f.out, 11.4);
      experience.forEach((item, i) => {
        const offset = (i - (experience.length - 1) / 2) * spacing;
        const bp = center.clone().addScaledVector(f.tan, offset);
        const look = f.pos.clone().addScaledVector(f.tan, offset);
        this._placeInfoBoard({
          x: bp.x,
          z: bp.z,
          lookAt: look,
          width: 6.9,
          height: 3.8,
          frontMat: createExperienceBoardMaterial(item, i, experience.length),
          accent: item.accent || expSt.color,
          stationId: 'experience',
          iconType: i === Math.floor(experience.length / 2) ? 'experience' : null,
        });
      });
    }

    // 5. EDUCATION PLAZA — Dedicated full 3D billboard for EACH degree (outer West side, facing East!)
    const eduSt = this.stations.find((s) => s.id === 'education');
    if (eduSt && education.length) {
      const f = eduSt.frame;
      const spacing = 8.0;
      const center = f.pos.clone().addScaledVector(f.out, 11.4);
      education.forEach((edu, i) => {
        const offset = (i - (education.length - 1) / 2) * spacing;
        const bp = center.clone().addScaledVector(f.tan, offset);
        const look = f.pos.clone().addScaledVector(f.tan, offset);
        this._placeInfoBoard({
          x: bp.x,
          z: bp.z,
          lookAt: look,
          width: 7.2,
          height: 3.8,
          frontMat: createEducationBoardMaterial(edu, i, education.length),
          accent: edu.accent || eduSt.color,
          stationId: 'education',
          iconType: i === 0 ? 'education' : null,
        });
      });
    }

    // 6. CONTACT HUB — Full 3D Contact Board facing South (+Z) inside SW apron + 4 glowing contact link pillars!
    const contactSt = this.stations.find((s) => s.id === 'contact');
    if (contactSt) {
      this._placeInfoBoard({
        x: -26.5,
        z: 21.5,
        lookAt: { x: -26.5, z: 38 },
        width: 7.8,
        height: 4.4,
        frontMat: createContactBoardMaterial(profile),
        accent: contactSt.color,
        stationId: 'contact',
        iconType: 'contact',
      });

      // 4 freestanding glowing 3D contact link pillars flanking the board
      const pillars = [
        { label: 'Phone', value: profile.phone, color: '#4d8b55', x: -34.2, z: 24.5 },
        { label: 'Email', value: profile.email, color: '#d96b43', x: -34.2, z: 21.0 },
        { label: 'LinkedIn', value: 'Connect Profile', color: '#2867b2', x: -18.8, z: 24.5 },
        { label: 'GitHub', value: 'vinaysingh65592', color: '#394354', x: -18.8, z: 21.0 },
      ];
      for (const pl of pillars) {
        const g = new THREE.Group();
        g.position.set(pl.x, 0, pl.z);
        g.lookAt(pl.x, 0, pl.z + 12);

        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.5, 8), this.materials.woodDark);
        post.position.y = 1.25;
        post.castShadow = true;
        g.add(post);

        const plaqueMat = createMiniPlaqueMaterial(pl.label, pl.value, pl.color);
        this.emissiveSigns.push(plaqueMat);
        const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.98, 0.16), [
          this.materials.cream, this.materials.cream, this.materials.cream,
          this.materials.cream, plaqueMat, this.materials.cream,
        ]);
        plaque.position.y = 2.05;
        plaque.castShadow = true;
        plaque.userData.stationId = 'contact';
        g.add(plaque);
        this.clickableMeshes.push(plaque);

        const orbMat = new THREE.MeshStandardMaterial({
          color: pl.color,
          emissive: pl.color,
          emissiveIntensity: 0.7,
          roughness: 0.2,
        });
        this.lampMats.push(orbMat);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), orbMat);
        orb.position.y = 2.8;
        g.add(orb);

        this.scene.add(g);
      }
    }
  }

  _buildStationIcon(id, color) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.16 });
    const cream = this.materials.cream;

    if (id === 'start') {
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 4), mat);
      flag.castShadow = true;
      group.add(flag);
    } else if (id === 'skills') {
      const geo = new THREE.BoxGeometry(0.45, 0.45, 0.45);
      [[-0.32, -0.18, 0], [0.32, -0.18, 0], [0, 0.32, 0]].forEach(([x, y, z]) => {
        const b = new THREE.Mesh(geo, mat);
        b.position.set(x, y, z);
        b.castShadow = true;
        group.add(b);
      });
    } else if (id === 'projects') {
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.13, 36, 8), mat);
      knot.castShadow = true;
      group.add(knot);
    } else if (id === 'experience') {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.28, 0.65, 12), mat);
      cup.position.y = 0.2;
      cup.castShadow = true;
      group.add(cup);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.24, 0.6), cream);
      base.position.y = -0.3;
      group.add(base);
    } else if (id === 'education') {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.13, 1.05), mat);
      cap.position.y = 0.18;
      cap.rotation.y = Math.PI * 0.25;
      cap.castShadow = true;
      group.add(cap);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.36, 8), cream);
      head.position.y = -0.05;
      group.add(head);
    } else {
      const env = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.66, 0.22), cream);
      env.castShadow = true;
      group.add(env);
      const seal = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat);
      seal.position.z = 0.15;
      group.add(seal);
    }
    return group;
  }

  _buildSkillBillboards() {
    const m = this.materials;
    const skills = this.data.skills || [];
    if (!skills.length) return;

    const startT = 0.042;
    const endT = 0.205;
    const count = skills.length;

    for (let i = 0; i < count; i++) {
      const skill = skills[i];
      const t = count === 1 ? (startT + endT) * 0.5 : startT + (i / (count - 1)) * (endT - startT);
      const f = this.getStationFrame(t);
      const side = i % 2 === 0 ? 1 : -1;
      const dist = this.roadWidth * 0.5 + 2.45;
      const pos = f.pos.clone().addScaledVector(f.out, side * dist);

      const board = new THREE.Group();
      board.position.set(pos.x, 0, pos.z);
      const lookTarget = f.pos.clone().addScaledVector(f.tan, -5.5);
      board.lookAt(lookTarget.x, 0, lookTarget.z);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.35, 0.24), m.woodDark);
      post.position.y = 1.175;
      post.castShadow = true;
      board.add(post);

      const mat = m.createSkillBillboardMaterial(skill, i + 1);
      this.emissiveSigns.push(mat);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.18), [
        m.cream, m.cream, m.cream, m.cream, mat, m.cream,
      ]);
      panel.position.y = 2.65;
      panel.castShadow = true;
      panel.userData.stationId = 'skills';
      board.add(panel);
      this.clickableMeshes.push(panel);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: skill.color || '#e0633e',
        emissive: skill.color || '#e0633e',
        emissiveIntensity: 0.4,
        roughness: 0.3,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), bulbMat);
      bulb.position.y = 3.85;
      board.add(bulb);

      this.scene.add(board);

      this.physics.addStaticBox({
        halfExtents: { x: 0.26, y: 1.2, z: 0.26 },
        position: { x: pos.x, y: 1.2, z: pos.z },
      });

      this.skillBillboards.push({ index: i, skill, x: f.pos.x, z: f.pos.z, bulbMat });
    }
  }

  _buildHurdles() {
    const m = this.materials;
    const density = this.data.trackSettings.hurdleDensity || 'normal';
    const mult = density === 'low' ? 0.55 : density === 'high' ? 1.5 : 1.0;

    const bumpTs = density === 'low' ? [0.33, 0.66] : [0.29, 0.49, 0.66, 0.83];
    for (const t of bumpTs) {
      const f = this.getStationFrame(t);
      const bump = new THREE.Mesh(new THREE.BoxGeometry(this.roadWidth * 0.86, 0.24, 0.9), m.bump);
      bump.position.set(f.pos.x, 0.06, f.pos.z);
      bump.rotation.y = f.rotY;
      bump.receiveShadow = true;
      bump.castShadow = true;
      this.scene.add(bump);

      this.physics.addSpeedBump({
        position: { x: f.pos.x, y: 0, z: f.pos.z },
        width: this.roadWidth * 0.86,
        length: 0.9,
        height: 0.24,
        rotationY: f.rotY,
      });
    }

    const gateTs = density === 'low' ? [0.51] : density === 'high' ? [0.32, 0.51, 0.82] : [0.32, 0.82];
    for (const t of gateTs) {
      const f = this.getStationFrame(t);
      [-3.9, 3.9].forEach((sideOffset) => {
        const p = f.pos.clone().addScaledVector(f.out, sideOffset);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 0.45), m.metalDark);
        post.position.set(p.x, 0.725, p.z);
        post.rotation.y = f.rotY;
        post.castShadow = true;
        this.scene.add(post);

        this.physics.addStaticBox({
          halfExtents: { x: 0.22, y: 0.72, z: 0.22 },
          position: { x: p.x, y: 0.72, z: p.z },
          rotationY: f.rotY,
        });
      });

      const beam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.34, 0.24), m.barrier);
      beam.position.set(f.pos.x, 0.88, f.pos.z);
      beam.rotation.y = f.rotY;
      beam.castShadow = true;
      this.scene.add(beam);

      this.physics.addDynamicBox(beam, {
        halfExtents: { x: 3.4, y: 0.17, z: 0.12 },
        position: { x: f.pos.x, y: 0.88, z: f.pos.z },
        rotationY: f.rotY,
        mass: 0.75,
        sleep: true,
      });
    }

    const addRamp = (x, z, width, length, angleRad, rotY) => {
      const thickness = 1.1;
      const absAngle = Math.abs(angleRad);
      const centerY = Math.sin(absAngle) * (length * 0.5) - Math.cos(absAngle) * (thickness * 0.5) - 0.05;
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

    addRamp(0, -1, 5.2, 6.6, -0.32, Math.PI);
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.22, 10, 28),
      new THREE.MeshStandardMaterial({ color: '#ffd166', emissive: '#ff9f1c', emissiveIntensity: 0.75 })
    );
    hoop.position.set(0, 2.5, -7.2);
    this.scene.add(hoop);
    this.boostRings.push({ mesh: hoop, pos: new THREE.Vector3(0, 2.5, -7.2), cooldown: 0 });

    if (density !== 'low') {
      addRamp(18, 10, 4.8, 6.2, -0.3, -Math.PI * 0.5);
    }

    const coneBaseGeo = new THREE.BoxGeometry(0.66, 0.1, 0.66);
    const coneTopGeo = new THREE.ConeGeometry(0.28, 0.78, 8);
    const coneMat = new THREE.MeshStandardMaterial({ color: '#ff6f42', roughness: 0.55 });
    const coneCount = Math.round(12 * mult);

    for (let i = 0; i < coneCount; i++) {
      const t = 0.28 + ((i * 0.055) % 0.58);
      const f = this.getStationFrame(t);
      const offset = (i % 2 === 0 ? 1 : -1) * (2.6 + (i % 3) * 0.55);
      const pos = f.pos.clone().addScaledVector(f.out, offset);

      const cone = new THREE.Group();
      const base = new THREE.Mesh(coneBaseGeo, m.rubber);
      base.position.y = -0.35;
      cone.add(base);
      const top = new THREE.Mesh(coneTopGeo, coneMat);
      top.position.y = 0.04;
      top.castShadow = true;
      cone.add(top);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.14, 8), m.cream);
      band.position.y = 0.05;
      cone.add(band);

      cone.position.set(pos.x, 0.4, pos.z);
      this.scene.add(cone);
      this.physics.addDynamicCylinder(cone, {
        radius: 0.28,
        height: 0.82,
        position: { x: pos.x, y: 0.4, z: pos.z },
        mass: 0.45,
      });
    }

    const crateGeo = new THREE.BoxGeometry(1.06, 1.06, 1.06);
    const crateTs = density === 'low' ? [0.36, 0.69] : density === 'high' ? [0.27, 0.36, 0.46, 0.62, 0.69, 0.86] : [0.36, 0.46, 0.69, 0.86];
    for (const t of crateTs) {
      const f = this.getStationFrame(t);
      const basePos = f.pos.clone().addScaledVector(f.out, -2.5);
      [0, 1].forEach((stack) => {
        const c = new THREE.Mesh(crateGeo, m.crate);
        const y = 0.53 + stack * 1.08;
        c.position.set(basePos.x, y, basePos.z);
        c.castShadow = true;
        c.receiveShadow = true;
        this.scene.add(c);
        this.physics.addDynamicBox(c, {
          halfExtents: { x: 0.53, y: 0.53, z: 0.53 },
          position: { x: basePos.x, y, z: basePos.z },
          mass: 1.0,
          sleep: true,
          destructible: true,
        });
      });
    }
  }

  _buildInfieldLetters() {
    const m = this.materials;
    const text = (this.data.intro?.plazaText || 'VINAY').toUpperCase().slice(0, 10);
    const cell = 0.36;
    const depth = 0.72;
    const gap = 0.55;
    const chars = [...text];
    const widths = chars.map((ch) => (GLYPHS[ch] || GLYPHS[' '])[0].length * cell);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);

    let cursorX = -totalW / 2;
    const cubeGeo = new THREE.BoxGeometry(cell * 0.98, cell * 0.98, depth);

    chars.forEach((ch, idx) => {
      const g = GLYPHS[ch] || GLYPHS[' '];
      const w = widths[idx];
      const h = 5 * cell;
      if (ch !== ' ') {
        const group = new THREE.Group();
        const mat = idx % 2 === 0 ? m.terracotta : m.cream;
        for (let r = 0; r < g.length; r++) {
          for (let c = 0; c < g[r].length; c++) {
            if (g[r][c] !== '1') continue;
            const cube = new THREE.Mesh(cubeGeo, mat);
            cube.position.set(
              c * cell - w / 2 + cell / 2,
              (g.length - 1 - r) * cell - h / 2 + cell / 2,
              0
            );
            cube.castShadow = true;
            group.add(cube);
          }
        }
        const cx = cursorX + w / 2;
        const cy = h / 2 + 0.02;
        const cz = 15.5;
        group.position.set(cx, cy, cz);
        this.scene.add(group);
        this.physics.addDynamicBox(group, {
          halfExtents: { x: w / 2, y: h / 2, z: depth / 2 },
          position: { x: cx, y: cy, z: cz },
          mass: 2.0,
          sleep: true,
        });
      }
      cursorX += w + gap;
    });
  }

  _buildStreetlamps() {
    const m = this.materials;
    const count = 14;
    for (let i = 0; i < count; i++) {
      const f = this.getStationFrame(i / count + 0.018);
      const pos = f.pos.clone().addScaledVector(f.out, this.roadWidth * 0.5 + 3.6);
      const lamp = new THREE.Group();
      lamp.position.set(pos.x, 0, pos.z);
      lamp.rotation.y = f.rotY;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8), m.metalDark);
      pole.position.y = 2.6;
      pole.castShadow = true;
      lamp.add(pole);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: '#fff4d4',
        emissive: '#ffc966',
        emissiveIntensity: 0.25,
        roughness: 0.2,
      });
      this.lampMats.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), bulbMat);
      bulb.position.set(-0.4, 5.05, 0);
      lamp.add(bulb);

      this.scene.add(lamp);

      if (i % 3 === 0) {
        const pl = new THREE.PointLight('#ffd07a', 0, 26, 1.4);
        pl.position.set(pos.x, 4.9, pos.z);
        this.scene.add(pl);
        this.lampLights.push(pl);
      }
    }
  }

  _buildDecor() {
    const m = this.materials;

    // Rolling perimeter hills pushed comfortably behind the outer 3D galleries
    const hillGeo = new THREE.SphereGeometry(1, 20, 14);
    const hills = [
      [-76, -68, 30, 17, 22, m.hillGreen], [-18, -78, 38, 22, 22, m.hillClay],
      [38, -76, 34, 19, 22, m.hillGreen], [86, -46, 26, 16, 30, m.hillClay],
      [90, 12, 26, 15, 34, m.hillGreen], [76, 62, 30, 16, 22, m.hillClay],
      [-88, 10, 26, 17, 34, m.hillClay], [-76, 62, 30, 16, 22, m.hillGreen],
      [0, 78, 46, 12, 18, m.hillGreen],
    ];
    for (const [x, z, rx, ry, rz, mat] of hills) {
      const h = new THREE.Mesh(hillGeo, mat);
      h.position.set(x, -ry * 0.2, z);
      h.scale.set(rx, ry, rz);
      h.receiveShadow = true;
      h.frustumCulled = false;
      this.scene.add(h);
    }

    const makeTree = (type, s) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 1.8 * s, 7), m.woodDark);
      trunk.position.y = 0.9 * s;
      trunk.castShadow = true;
      g.add(trunk);
      if (type === 'pine') {
        const mat = Math.random() > 0.35 ? m.foliageGreen : m.foliageWarm;
        for (let k = 0; k < 3; k++) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry((1.45 - k * 0.3) * s, 1.8 * s, 7), mat);
          cone.position.y = (1.95 + k * 1.05) * s;
          cone.castShadow = true;
          g.add(cone);
        }
      } else {
        const mat = type === 'autumn' ? m.foliageAutumn : m.foliageWarm;
        const main = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * s, 1), mat);
        main.position.y = 2.65 * s;
        main.castShadow = true;
        g.add(main);
      }
      return g;
    };

    // Scenic trees placed clear of every 3D billboard & road corridor
    const treeCoords = [
      [-14, 0, 'pine', 1.15], [-20, -14, 'round', 1.08], [16, -14, 'pine', 1.12],
      [25, -2, 'round', 1.08], [30, 12, 'autumn', 1.0], [-30, 4, 'round', 1.0],
      [-70, -34, 'pine', 1.35], [-72, 22, 'autumn', 1.3], [-60, 48, 'round', 1.25],
      [70, -32, 'pine', 1.38], [72, 22, 'autumn', 1.25], [60, 48, 'round', 1.28],
      [-38, -60, 'pine', 1.35], [40, -60, 'round', 1.25], [0, -64, 'autumn', 1.35],
      [-26, 54, 'pine', 1.28], [26, 54, 'round', 1.28],
    ];
    for (const [x, z, type, s] of treeCoords) {
      const tree = makeTree(type, s);
      tree.position.set(x, 0, z);
      this.scene.add(tree);
      this.swayTrees.push({ obj: tree, phase: Math.random() * Math.PI * 2 });
    }

    const cloudMat = new THREE.MeshStandardMaterial({ color: '#fff9ef', roughness: 0.96 });
    const puffGeo = new THREE.SphereGeometry(1, 12, 9);
    for (let i = 0; i < 14; i++) {
      const c = new THREE.Group();
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        const s = 2.4 + (p === 1 ? 1.4 : 0);
        puff.scale.set(s * 1.35, s * 0.72, s);
        puff.position.set((p - 1) * 2.6, p === 1 ? 0.8 : 0, 0);
        c.add(puff);
      }
      c.position.set((Math.random() - 0.5) * 200, 30 + Math.random() * 14, (Math.random() - 0.5) * 160);
      c.frustumCulled = false;
      this.scene.add(c);
      this.clouds.push({ group: c, speed: 0.7 + Math.random() * 0.9 });
    }
  }

  update(dt, elapsed, buggyPos, nightFactor, onEvent) {
    for (const a of this.animatedProps) {
      a.obj.rotation.y += dt * a.speed;
      a.obj.position.y = a.baseY + Math.sin(elapsed * 2 + a.baseY) * 0.18;
    }

    // Crisp illuminated boards in Night Mode without blowing out dark text
    const signGlow = 0.08 + nightFactor * 0.64;
    for (const mat of this.emissiveSigns) mat.emissiveIntensity = signGlow;

    const lampGlow = 0.22 + nightFactor * 3.1;
    for (const mat of this.lampMats) mat.emissiveIntensity = lampGlow;
    for (const pl of this.lampLights) pl.intensity = nightFactor * 30;

    for (const b of this.beacons) {
      if (!b.baseOn) continue;
      b.mat.opacity = 0.08 + nightFactor * 0.2;
    }

    for (const c of this.clouds) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 115) c.group.position.x = -115;
    }
    for (const t of this.swayTrees) {
      t.obj.rotation.z = Math.sin(elapsed * 0.85 + t.phase) * 0.016;
    }

    for (const r of this.boostRings) {
      if (r.cooldown > 0) r.cooldown -= dt;
      r.mesh.rotation.z += dt * 1.1;
      if (r.cooldown <= 0 && r.pos.distanceTo(buggyPos) < 2.8) {
        r.cooldown = 2.0;
        onEvent?.('boostRing', r.pos);
      }
    }

    for (const sb of this.skillBillboards) {
      if (this.discoveredSkills.has(sb.index)) continue;
      if (Math.hypot(buggyPos.x - sb.x, buggyPos.z - sb.z) < 6.8) {
        this.discoveredSkills.add(sb.index);
        sb.bulbMat.emissiveIntensity = 2.8;
        sb.bulbMat.color.set('#6ee7b7');
        sb.bulbMat.emissive.set('#34d399');
        onEvent?.('skill', sb);
      }
    }

    let nearestStation = null;
    let bestDist = Infinity;
    for (const s of this.stations) {
      const dist = Math.hypot(buggyPos.x - s.x, buggyPos.z - s.z);
      const inside = dist < s.radius;
      s.pulse = THREE.MathUtils.lerp(s.pulse, inside ? 1 : 0, 1 - Math.exp(-8 * dt));
      s.ring.scale.setScalar(1 + Math.sin(elapsed * 3.5) * 0.025 + s.pulse * 0.06);
      s.disc.material.opacity = 0.14 + nightFactor * 0.1 + s.pulse * 0.28;
      if (inside && dist < bestDist) {
        bestDist = dist;
        nearestStation = s;
      }
    }

    return nearestStation;
  }
}
