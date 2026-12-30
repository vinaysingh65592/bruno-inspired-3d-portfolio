import * as THREE from 'three';
import { ShowcaseStage } from './ShowcaseStage.js';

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
 * Continuous 3D circuit world featuring 6 handcrafted Bruno-Simon-style
 * physical 3D wooden ShowcaseStages (with planked headers, ribbon URL strips,
 * clickable 3D left/right arrows, A-frame chalkboards, hanging thumbnail racks,
 * swaying Newton's cradles, flickering candles & open books), plus 9 sequential
 * roadside skill billboards, interactive hurdles, streetlamps, trees & hills.
 */
export class TrackWorld {
  constructor(scene, materials, physics, data) {
    this.scene = scene;
    this.materials = materials;
    this.physics = physics;
    this.data = data;

    this.stations = [];
    this.stages = new Map();
    this.skillBillboards = [];
    this.emissiveSigns = [];
    this.raycastTargets = [];
    this.lampMats = [];
    this.lampLights = [];
    this.beacons = [];
    this.clouds = [];
    this.swayTrees = [];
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
    this._buildShowcaseStages();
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
        opacity: 0.92,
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

  _buildSlidesForStation(st) {
    const combined = [];

    // Primary path: explicit per-slide plan configured in /admin (Hub -> Slide -> Layout + Data!)
    if (Array.isArray(st.slidePlan)) {
      for (const spec of st.slidePlan) {
        if (!spec || spec.enabled === false || !spec.source || spec.source === 'none') continue;
        combined.push(...this._buildSlidesFromSpec(st, spec));
      }
    } else {
      // Fallback for legacy imported JSON configs without slidePlan
      const sources = Array.isArray(st.contentSources) && st.contentSources.length
        ? st.contentSources
        : [st.contentType || st.id];
      for (const src of sources) {
        if (src === 'none') continue;
        combined.push(...this._buildSlidesFromSpec(st, { source: src, layout: st.layoutMode || 'auto', title: st.label }));
      }
    }

    if (!combined.length) {
      combined.push({
        title: st.label,
        shortLabel: st.shortLabel || st.label,
        ribbon: `HUB 0${st.number}`,
        ribbonColor: st.color || '#7c3aed',
        headerColor: st.color || '#c85848',
        badge: 'Empty Stop',
        body: 'No slides configured for this hub. Open /admin and click this hub name to add slides.',
        accent: st.color || '#7c3aed',
        art: 'cosmic',
      });
    }

    const maxSlides = Math.max(1, Math.min(16, Number(st.maxSlides) || 12));
    return combined.slice(0, maxSlides);
  }

  _chunkItems(list, perSlide) {
    const size = Math.max(1, Math.min(12, Number(perSlide) || 4));
    const out = [];
    for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
    return out;
  }

  _filterSkillsBySpec(source) {
    const skills = this.data.skills || [];
    if (!source.includes(':')) return skills;
    const cats = source.slice(source.indexOf(':') + 1).split(',').map((c) => c.trim().toLowerCase()).filter(Boolean);
    if (!cats.length) return skills;
    return skills.filter((sk) => {
      const cat = String(sk.category || '').toLowerCase();
      return cats.some((want) => cat.includes(want));
    });
  }

  _buildSlidesFromSpec(st, spec) {
    const { intro, profile, projects = [], experience = [], honors = [], education = [] } = this.data;
    const source = String(spec.source || 'none');
    const rawLayout = spec.layout || 'full';
    const layout = rawLayout === 'slides' ? 'full' : rawLayout === 'auto' ? 'full' : rawLayout;
    const perSlide = Math.max(1, Math.min(12, Number(spec.itemsPerSlide || st.itemsPerSlide) || 4));
    const color = spec.accent || st.color || '#7c3aed';
    const specTitle = spec.title?.trim() || '';
    const specShort = spec.shortLabel?.trim() || '';

    const contactRows = [
      ['EMAIL', profile.email, '#d96b43'],
      ['PHONE', profile.phone, '#4d8b55'],
      ['LOCATION', profile.location, '#3b82b8'],
      ['LINKEDIN', profile.linkedin, '#2867b2'],
      ['GITHUB', profile.github, '#394354'],
      ['RESUME', profile.resumeUrl || 'Click Get Resume below ↓', '#7c3aed'],
    ].filter((r) => r[1]);

    // 1. Career Objective / Intro
    if (source === 'intro' || source === 'start') {
      if (layout === 'list') {
        return [{
          title: specTitle || intro.headline || profile.name,
          shortLabel: specShort || 'OBJECTIVE',
          ribbon: `${profile.phone} • ${profile.email}`,
          ribbonColor: color, headerColor: color, kind: 'contactList',
          rows: [
            ['ROLE', profile.role, color],
            ['PHONE', profile.phone, '#4d8b55'],
            ['EMAIL', profile.email, '#d96b43'],
            ['LOCATION', profile.location, '#3b82b8'],
          ].filter((r) => r[1]),
          accent: color, art: 'cosmic',
        }];
      }
      if (layout === 'grid') {
        return [{
          title: specTitle || intro.headline || profile.name,
          shortLabel: specShort || 'OBJECTIVE',
          ribbon: `${profile.phone} • ${profile.email}`,
          ribbonColor: color, headerColor: color, kind: 'genericGrid',
          badge: 'CAREER OBJECTIVE',
          items: [
            { title: 'Objective', subtitle: profile.role, body: intro.careerObjective, accent: color },
            { title: 'Contact', subtitle: profile.location, body: `${profile.phone} · ${profile.email}`, accent: '#4d8b55' },
          ],
          accent: color, art: 'cosmic',
        }];
      }
      return [{
        title: specTitle || intro.headline || profile.name,
        shortLabel: specShort || 'OBJECTIVE',
        ribbon: `${profile.phone} • ${profile.email}`,
        ribbonColor: '#7c3aed', headerColor: '#c85848',
        badge: 'Career Objective',
        body: intro.careerObjective,
        footer: profile.linkedin ? `LINKEDIN: ${profile.linkedin.replace(/^https?:\/\/(www\.)?/, '')}` : '',
        url: profile.linkedin, accent: '#e0633e', art: 'cosmic',
      }];
    }

    // 2. Profile Summary
    if (source === 'profile') {
      if (layout === 'list') {
        return [{
          title: specTitle || 'PROFILE SUMMARY',
          shortLabel: specShort || 'PROFILE',
          ribbon: `${profile.role} • ${profile.location}`,
          ribbonColor: color, headerColor: color, kind: 'contactList',
          rows: [
            ['NAME', profile.name, color],
            ['ROLE', profile.role, '#3b82b8'],
            ['LOCATION', profile.location, '#4d8b55'],
            ['STATUS', profile.availability, '#d9912b'],
          ].filter((r) => r[1]),
          accent: color, art: 'security',
        }];
      }
      if (layout === 'grid') {
        return [{
          title: specTitle || 'PROFILE SUMMARY',
          shortLabel: specShort || 'PROFILE',
          ribbon: `${profile.role} • ${profile.location}`,
          ribbonColor: color, headerColor: color, kind: 'genericGrid',
          badge: 'PROFILE',
          items: [
            { title: profile.name, subtitle: profile.role, body: profile.summary, accent: color },
            { title: 'Availability', subtitle: profile.location, body: profile.availability, accent: '#4d8b55' },
          ],
          accent: color, art: 'security',
        }];
      }
      return [{
        title: specTitle || 'PROFILE SUMMARY',
        shortLabel: specShort || 'PROFILE',
        ribbon: `${profile.role} • ${profile.location}`,
        ribbonColor: '#2563eb', headerColor: '#b84f4f',
        badge: profile.availability, body: profile.summary,
        accent: '#3b82f6', art: 'security',
      }];
    }

    // 3. Key Stats
    if (source === 'stats') {
      const stats = profile.stats || [];
      if (layout === 'list') {
        return [{
          title: specTitle || 'AT A GLANCE',
          shortLabel: specShort || 'KEY STATS',
          ribbon: `${profile.role} • ${profile.location}`,
          ribbonColor: '#7c3aed', headerColor: '#c85848', kind: 'contactList',
          rows: stats.map((s) => [s.label.toUpperCase(), s.value, color]),
          accent: '#f59e0b', art: 'cloud',
        }];
      }
      return [{
        title: specTitle || 'AT A GLANCE',
        shortLabel: specShort || 'KEY STATS',
        ribbon: `${profile.role} • ${profile.location}`,
        ribbonColor: '#7c3aed', headerColor: '#c85848',
        kind: 'stats', stats, accent: '#f59e0b', art: 'cloud',
      }];
    }

    // 4. Skills (all OR filtered category e.g. skills:Programming Language)
    if (source === 'skills' || source.startsWith('skills:')) {
      const filtered = this._filterSkillsBySpec(source);
      const list = filtered.length ? filtered : (this.data.skills || []);
      const groupTitle = specTitle || (source.includes(':') ? source.slice(source.indexOf(':') + 1).replace(/,/g, ' & ') : 'SKILLS ARENA');
      if (layout === 'grid') {
        return this._chunkItems(list, Math.max(perSlide, 10)).map((chunk, ci, all) => ({
          title: all.length > 1 ? `${groupTitle} (${ci + 1})` : groupTitle,
          shortLabel: specShort || (source.includes(':') ? groupTitle.slice(0, 12) : `ALL ${list.length} GRID`),
          ribbon: `${list.length} CORE SKILLS & TECHNOLOGIES`,
          ribbonColor: '#059669', headerColor: '#3a7a47',
          kind: 'skillsGrid', skills: chunk, accent: '#10b981', art: 'skills',
        }));
      }
      if (layout === 'list') {
        return [{
          title: groupTitle,
          shortLabel: specShort || groupTitle.slice(0, 12),
          ribbon: `${list.length} SKILLS`,
          ribbonColor: '#059669', headerColor: '#3a7a47', kind: 'contactList',
          rows: list.map((sk, i) => [String(i + 1).padStart(2, '0'), `${sk.name} — ${sk.category}`, sk.color || '#10b981']),
          accent: '#10b981', art: 'skills',
        }];
      }
      return [{
        title: groupTitle,
        shortLabel: specShort || groupTitle.slice(0, 12),
        ribbon: list.map((s) => s.name).join(' • '),
        ribbonColor: color, headerColor: '#3a7a47',
        badge: source.includes(':') ? 'Skills Group' : `${list.length} Core Skills`,
        body: 'Configured from the Admin Panel — click this hub in /admin to switch between Grid, List, and Full slide views.',
        tags: list.map((s) => s.name),
        highlights: list.map((s) => `${s.name} (${s.level || 'Core'}): ${s.note || s.category}`),
        accent: color, art: 'skills',
      }];
    }

    // 5. Projects
    if (source === 'projects') {
      if (layout === 'grid') {
        return this._chunkItems(projects, perSlide).map((chunk, ci, all) => ({
          title: specTitle || (all.length > 1 ? `PROJECTS (${ci + 1})` : 'PROJECTS'),
          shortLabel: specShort || `GRID ${ci + 1}`,
          ribbon: `${projects.length} PROJECT${projects.length === 1 ? '' : 'S'}`,
          ribbonColor: '#3b82b8', headerColor: color, kind: 'genericGrid',
          badge: `PROJECTS GRID · PAGE ${ci + 1}`,
          items: chunk.map((p) => ({ title: p.title, subtitle: `${p.category} • ${p.period}`, body: p.description, accent: p.accent })),
          accent: color, art: 'warehouse',
        }));
      }
      if (layout === 'list') {
        return this._chunkItems(projects, perSlide).map((chunk, ci) => ({
          title: specTitle || 'PROJECTS',
          shortLabel: specShort || `LIST ${ci + 1}`,
          ribbon: `${projects.length} PROJECT${projects.length === 1 ? '' : 'S'}`,
          ribbonColor: '#3b82b8', headerColor: color, kind: 'contactList',
          rows: chunk.map((p, i) => [String(ci * perSlide + i + 1).padStart(2, '0'), `${p.title} (${p.period})`, p.accent || '#3b82b8']),
          accent: color, art: 'warehouse',
        }));
      }
      return projects.map((p, i) => ({
        title: projects.length === 1 && specTitle ? specTitle : p.title,
        shortLabel: projects.length === 1 && specShort ? specShort : p.title.split(' ').slice(0, 2).join(' '),
        ribbon: (p.repoUrl || p.demoUrl || p.category).replace(/^https?:\/\//, ''),
        ribbonColor: '#7c3aed', headerColor: p.accent || '#c85848',
        badge: `${p.category} • ${p.period}`,
        body: p.description,
        tags: p.tech || [],
        highlights: p.highlights || [],
        footer: (p.repoUrl || p.demoUrl) ? `PRESS ENTER OR CLICK TO OPEN ${p.repoUrl || p.demoUrl}` : `PROJECT ${i + 1} OF ${projects.length}`,
        url: p.repoUrl || p.demoUrl,
        accent: p.accent || '#3b82f6', art: 'warehouse',
      }));
    }

    // 6. Training (experience)
    if (source === 'experience') {
      if (layout === 'grid') {
        return this._chunkItems(experience, perSlide).map((chunk, ci) => ({
          title: specTitle || 'TRAINING',
          shortLabel: specShort || `GRID ${ci + 1}`,
          ribbon: `${experience.length} TRAINING PROGRAMS`,
          ribbonColor: '#d9912b', headerColor: color, kind: 'genericGrid',
          badge: `TRAINING · PAGE ${ci + 1}`,
          items: chunk.map((e) => ({ title: e.title, subtitle: `${e.org} • ${e.period}`, body: e.description, accent: e.accent })),
          accent: color, art: 'cosmic',
        }));
      }
      if (layout === 'list') {
        return this._chunkItems(experience, perSlide).map((chunk, ci) => ({
          title: specTitle || 'TRAINING',
          shortLabel: specShort || `LIST ${ci + 1}`,
          ribbon: `${experience.length} TRAINING PROGRAMS`,
          ribbonColor: '#d9912b', headerColor: color, kind: 'contactList',
          rows: chunk.map((e) => [e.type || 'Training', `${e.title} — ${e.org}`, e.accent || '#d9912b']),
          accent: color, art: 'cosmic',
        }));
      }
      return experience.map((item, i) => ({
        title: item.title,
        shortLabel: (item.org || item.title).split(' ').slice(0, 2).join(' '),
        ribbon: `${item.org} • ${item.period}`,
        ribbonColor: '#7c3aed', headerColor: '#c8643a',
        badge: `${item.type} • ${item.period}`,
        body: item.description,
        highlights: item.highlights || [],
        footer: `TRAINING ${i + 1} OF ${experience.length}`,
        accent: item.accent || '#f59e0b', art: 'cosmic',
      }));
    }

    // 7. Certifications & Achievements (honors)
    if (source === 'honors') {
      if (layout === 'grid') {
        return this._chunkItems(honors, perSlide).map((chunk, ci) => ({
          title: specTitle || 'CERTS & ACHIEVEMENTS',
          shortLabel: specShort || `GRID ${ci + 1}`,
          ribbon: `${honors.length} ITEMS`,
          ribbonColor: '#10a37f', headerColor: color, kind: 'genericGrid',
          badge: `CERTS & ACHIEVEMENTS · PAGE ${ci + 1}`,
          items: chunk.map((h) => ({ title: h.title, subtitle: `${h.type} • ${h.period}`, body: h.description, accent: h.accent })),
          accent: color, art: 'cloud',
        }));
      }
      if (layout === 'list') {
        return this._chunkItems(honors, perSlide).map((chunk, ci) => ({
          title: specTitle || 'CERTS & ACHIEVEMENTS',
          shortLabel: specShort || `LIST ${ci + 1}`,
          ribbon: `${honors.length} ITEMS`,
          ribbonColor: '#10a37f', headerColor: color, kind: 'contactList',
          rows: chunk.map((h) => [h.type || h.period, `${h.title} (${h.period})`, h.accent || '#10a37f']),
          accent: color, art: 'cloud',
        }));
      }
      return honors.map((item, i) => ({
        title: item.title,
        shortLabel: (item.type || item.title).toUpperCase().slice(0, 14),
        ribbon: `${item.type} • ${item.period}`,
        ribbonColor: '#059669', headerColor: '#0f766e',
        badge: `${item.org} • ${item.period}`,
        body: item.description,
        highlights: item.highlights || [],
        footer: `${String(item.type || 'HONOR').toUpperCase()} ${i + 1} OF ${honors.length}`,
        accent: item.accent || '#10b981', art: 'cloud',
      }));
    }

    // 8. Education
    if (source === 'education') {
      if (layout === 'grid') {
        return this._chunkItems(education, perSlide).map((chunk, ci) => ({
          title: specTitle || 'EDUCATION',
          shortLabel: specShort || `GRID ${ci + 1}`,
          ribbon: `${education.length} PROGRAM${education.length === 1 ? '' : 'S'}`,
          ribbonColor: '#6d28d9', headerColor: color, kind: 'genericGrid',
          badge: `EDUCATION · PAGE ${ci + 1}`,
          items: chunk.map((e) => ({ title: e.degree, subtitle: `${e.score} • ${e.period}`, body: e.institution, accent: e.accent })),
          accent: color, art: 'edu',
        }));
      }
      if (layout === 'list') {
        return this._chunkItems(education, perSlide).map((chunk, ci) => ({
          title: specTitle || 'EDUCATION',
          shortLabel: specShort || `LIST ${ci + 1}`,
          ribbon: `${education.length} PROGRAM${education.length === 1 ? '' : 'S'}`,
          ribbonColor: '#6d28d9', headerColor: color, kind: 'contactList',
          rows: chunk.map((e) => [e.score || e.period, `${e.degree} — ${e.institution}`, e.accent || '#6366f1']),
          accent: color, art: 'edu',
        }));
      }
      return education.map((edu, i) => ({
        title: education.length === 1 && specTitle ? specTitle : edu.degree.replace(/^Bachelor of Technology/i, 'B.TECH'),
        shortLabel: education.length === 1 && specShort ? specShort : edu.degree.slice(0, 14).toUpperCase(),
        ribbon: `${edu.score} • ${edu.period}`,
        ribbonColor: '#6d28d9', headerColor: '#4e58a8',
        badge: edu.degree, body: edu.institution,
        tags: [edu.score, edu.period].filter(Boolean),
        highlights: edu.highlights || [],
        footer: `ACADEMIC RECORD ${i + 1} OF ${education.length}`,
        accent: edu.accent || '#6366f1', art: 'edu',
      }));
    }

    // 9. Contact Details / Form
    if (source === 'contact:details') {
      if (layout === 'grid') {
        return [{
          title: specTitle || 'CONTACT DETAILS',
          shortLabel: specShort || 'DETAILS',
          ribbon: `${profile.phone} • ${profile.email}`,
          ribbonColor: '#db2777', headerColor: '#b8465a', kind: 'genericGrid',
          badge: 'CONTACT INFO', isContactResume: true,
          items: contactRows.map(([lbl, val, col]) => ({ title: lbl, subtitle: val, body: '', accent: col })),
          url: `mailto:${profile.email}`, copyText: profile.email, accent: '#ec4899', art: 'contact',
        }];
      }
      return [{
        title: specTitle || 'CONTACT DETAILS',
        shortLabel: specShort || 'DETAILS',
        ribbon: `${profile.phone} • ${profile.email}`,
        ribbonColor: '#db2777', headerColor: '#b8465a', kind: 'contactList',
        isContactResume: true, rows: contactRows,
        url: `mailto:${profile.email}`, copyText: profile.email, accent: '#ec4899', art: 'contact',
      }];
    }

    if (source === 'contact:form') {
      return [{
        title: specTitle || 'SEND A QUERY',
        shortLabel: specShort || 'QUERY FORM',
        ribbon: 'NAME • EMAIL • MESSAGE',
        ribbonColor: '#7c3aed', headerColor: '#b8465a',
        kind: 'contactForm', isContactResume: true, accent: '#ec4899', art: 'contact',
      }];
    }

    if (source === 'contact') {
      return [
        ...this._buildSlidesFromSpec(st, { ...spec, source: 'contact:details', layout: layout === 'grid' ? 'grid' : 'list' }),
        ...this._buildSlidesFromSpec(st, { ...spec, source: 'contact:form', title: 'SEND A QUERY', shortLabel: 'QUERY FORM' }),
      ];
    }

    // 10. Custom slide configured right inside the Hub Slide Builder
    if (source === 'custom') {
      const custom = Array.isArray(st.customSlides) && st.customSlides.length
        ? st.customSlides
        : [{
            title: specTitle || st.label,
            ribbon: `CUSTOM · ${st.label}`,
            badge: 'Custom Slide',
            body: 'Edit this slide inline in /admin.',
            highlights: [],
            url: '',
            accent: color,
          }];
      if (layout === 'grid') {
        return [{
          title: specTitle || st.label, shortLabel: specShort || 'CUSTOM GRID',
          ribbon: `${custom.length} CUSTOM CARDS`, ribbonColor: color, headerColor: color, kind: 'genericGrid',
          badge: 'CUSTOM GRID',
          items: custom.map((c) => ({ title: c.title, subtitle: c.badge, body: c.body, accent: c.accent || color })),
          accent: color, art: 'cosmic',
        }];
      }
      if (layout === 'list') {
        return [{
          title: specTitle || st.label, shortLabel: specShort || 'CUSTOM LIST',
          ribbon: `${custom.length} CUSTOM ITEMS`, ribbonColor: color, headerColor: color, kind: 'contactList',
          rows: custom.map((c, i) => [String(i + 1).padStart(2, '0'), `${c.title} — ${c.body}`, c.accent || color]),
          accent: color, art: 'cosmic',
        }];
      }
      return custom.map((c, i) => ({
        title: c.title || specTitle || st.label,
        shortLabel: (c.title || `SLIDE ${i + 1}`).slice(0, 16),
        ribbon: c.ribbon || st.label, ribbonColor: c.accent || color, headerColor: c.accent || color,
        badge: c.badge || '', body: c.body || '',
        highlights: Array.isArray(c.highlights) ? c.highlights : [],
        footer: c.url ? `PRESS ENTER TO OPEN ${c.url}` : '', url: c.url || '',
        accent: c.accent || color, art: 'cosmic',
      }));
    }

    return [];
  }

  _buildShowcaseStages() {
    for (const st of this.stations) {
      const f = st.frame;
      let pos;
      let lookAt;

      if (st.id === 'start') {
        // Inner plaza apron facing South (+Z), well clear of bypass road & skill billboards
        pos = new THREE.Vector3(12.0, 0, 23.0);
        lookAt = new THREE.Vector3(12.0, 0, 42);
      } else if (st.id === 'contact') {
        // Inner SW apron facing South (+Z), >=24m clear of Honors hub & bypass road
        pos = new THREE.Vector3(-18.5, 0, 21.5);
        lookAt = new THREE.Vector3(-18.5, 0, 40);
      } else {
        // Outer shoulder facing cleanly back into the road & approaching car
        pos = f.pos.clone().addScaledVector(f.out, 11.4);
        lookAt = f.pos.clone();
      }

      const stage = new ShowcaseStage({
        scene: this.scene,
        materials: this.materials,
        station: st,
        slides: this._buildSlidesForStation(st),
        position: pos,
        lookAt,
      });

      this.stages.set(st.id, stage);
      this.raycastTargets.push(...stage.raycastTargets);

      // Solid static collision covering plinth, chalkboard, and side thumbnail rack
      const rotY = stage.root.rotation.y;
      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);
      this.physics.addStaticBox({
        halfExtents: { x: 4.5, y: 1.6, z: 1.6 },
        position: { x: pos.x, y: 1.6, z: pos.z },
        rotationY: rotY,
      });
      this.physics.addStaticBox({
        halfExtents: { x: 1.0, y: 1.4, z: 0.7 },
        position: { x: pos.x + (-7.05 * cosR + 0.95 * sinR), y: 1.4, z: pos.z + (7.05 * sinR + 0.95 * cosR) },
        rotationY: rotY,
      });
      if (stage.thumbMeshes.length) {
        this.physics.addStaticBox({
          halfExtents: { x: 1.15, y: 2.8, z: 0.5 },
          position: { x: pos.x + (7.15 * cosR + 0.55 * sinR), y: 2.8, z: pos.z + (-7.15 * sinR + 0.55 * cosR) },
          rotationY: rotY,
        });
      }
    }
  }

  _buildSkillBillboards() {
    const m = this.materials;
    const skills = this.data.skills || [];
    if (!skills.length) return;

    // Place sequential skill billboards along the outer shoulder of the East approach
    // (t = 0.085 -> 0.212), completely clear of Start Plaza and Skills Arena sightlines!
    const startT = 0.085;
    const endT = 0.212;
    const count = skills.length;

    for (let i = 0; i < count; i++) {
      const skill = skills[i];
      const t = count === 1 ? (startT + endT) * 0.5 : startT + (i / (count - 1)) * (endT - startT);
      const f = this.getStationFrame(t);
      // Alternating shoulders starting after the SE curve (outer = +1 stays completely clear of inner plaza!)
      const dist = this.roadWidth * 0.5 + 2.9;
      const side = i < 2 ? 1 : (i % 2 === 0 ? 1 : -1);
      const pos = f.pos.clone().addScaledVector(f.out, side * dist);

      const board = new THREE.Group();
      board.position.set(pos.x, 0, pos.z);
      const lookTarget = f.pos.clone().addScaledVector(f.tan, -6.5);
      board.lookAt(lookTarget.x, 0, lookTarget.z);

      // Post sits BEHIND the panel face (z = -0.22) so it never cuts across the skill text!
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.0, 0.24), m.woodDark);
      post.position.set(0, 1.5, -0.22);
      post.castShadow = true;
      board.add(post);

      const mat = m.createSkillBillboardMaterial(skill, i + 1);
      this.emissiveSigns.push(mat);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.18), [
        m.cream, m.cream, m.cream, m.cream, mat, m.cream,
      ]);
      panel.position.y = 2.65;
      panel.castShadow = true;
      panel.userData = { action: 'openStation', stationId: 'skills' };
      board.add(panel);
      this.raycastTargets.push(panel);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: skill.color || '#e0633e',
        emissive: skill.color || '#e0633e',
        emissiveIntensity: 0.4,
        roughness: 0.3,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), bulbMat);
      bulb.position.set(0, 3.85, -0.05);
      board.add(bulb);

      this.scene.add(board);

      this.physics.addStaticBox({
        halfExtents: { x: 0.26, y: 1.2, z: 0.26 },
        position: { x: pos.x, y: 1.2, z: pos.z },
      });

      this.skillBillboards.push({ index: i, skill, x: f.pos.x, z: f.pos.z, bx: pos.x, bz: pos.z, bulbMat });
    }
  }

  _buildHurdles() {
    const m = this.materials;
    const density = this.data.trackSettings.hurdleDensity || 'normal';
    const mult = density === 'low' ? 0.55 : density === 'high' ? 1.5 : 1.0;

    const bumpTs = density === 'low' ? [0.325, 0.735] : [0.30, 0.475, 0.605, 0.735];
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

    const gateTs = density === 'low' ? [0.475] : density === 'high' ? [0.35, 0.605, 0.855] : [0.35, 0.855];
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
    const crateTs = density === 'low' ? [0.36, 0.70] : density === 'high' ? [0.275, 0.36, 0.45, 0.585, 0.70, 0.86] : [0.36, 0.45, 0.585, 0.86];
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
        const cz = 14.2;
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

  _isNearAnyStage(x, z, clearance = 12.5) {
    for (const stage of this.stages.values()) {
      const sp = stage.root.position;
      if (Math.hypot(x - sp.x, z - sp.z) < clearance) return true;
      const pose = stage.getCameraFocusPose();
      // Keep the camera sightline corridor completely free of streetlamps and trees!
      const dx = pose.position.x - sp.x;
      const dz = pose.position.z - sp.z;
      const lenSq = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - sp.x) * dx + (z - sp.z) * dz) / lenSq));
      const cx = sp.x + dx * t;
      const cz = sp.z + dz * t;
      if (Math.hypot(x - cx, z - cz) < 8.5) return true;
    }
    return false;
  }

  _buildStreetlamps() {
    const m = this.materials;
    // Skip any streetlamp near any hub footprint or focus camera sightline!
    const count = 12;
    for (let i = 0; i < count; i++) {
      const f = this.getStationFrame(i / count + 0.022);
      const pos = f.pos.clone().addScaledVector(f.out, this.roadWidth * 0.5 + 4.2);
      if (this._isNearAnyStage(pos.x, pos.z, 12.5)) continue;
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

      // Solid pole collider so the buggy bumps streetlamps instead of passing through
      this.physics.addStaticCylinder({
        radius: 0.24,
        height: 4.8,
        position: { x: pos.x, y: 2.4, z: pos.z },
      });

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

    // Scenic low wooden perimeter fence visibly marking the drivable boundary before the mountains
    const addFenceEdge = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const count = Math.max(2, Math.floor(len / 8));
      const ang = Math.atan2(x2 - x1, z2 - z1);
      for (let i = 0; i <= count; i++) {
        const k = i / count;
        const px = x1 + (x2 - x1) * k;
        const pz = z1 + (z2 - z1) * k;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.32), m.woodDark);
        post.position.set(px, 0.525, pz);
        post.castShadow = true;
        this.scene.add(post);
        if (i < count) {
          const segLen = len / count;
          const mx = px + (x2 - x1) / (count * 2);
          const mz = pz + (z2 - z1) / (count * 2);
          [0.38, 0.78].forEach((ry) => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, segLen), m.wood);
            rail.position.set(mx, ry, mz);
            rail.rotation.y = ang;
            rail.castShadow = true;
            this.scene.add(rail);
          });
        }
      }
    };
    addFenceEdge(-67, -54, 67, -54);
    addFenceEdge(-67, 54, 67, 54);
    addFenceEdge(-67, -54, -67, 54);
    addFenceEdge(67, -54, 67, 54);

    // Rolling perimeter hills pushed cleanly OUTSIDE the fenced meadow + solid sphere colliders!
    const hillGeo = new THREE.SphereGeometry(1, 20, 14);
    const hills = [
      [-86, -78, 26, 17, 20, m.hillGreen], [-22, -84, 34, 22, 20, m.hillClay],
      [38, -84, 32, 19, 20, m.hillGreen], [96, -48, 22, 16, 26, m.hillClay],
      [96, 12, 22, 15, 30, m.hillGreen], [86, 72, 26, 16, 20, m.hillClay],
      [-96, 10, 22, 17, 30, m.hillClay], [-86, 72, 26, 16, 20, m.hillGreen],
      [0, 84, 42, 13, 18, m.hillGreen],
    ];
    for (const [x, z, rx, ry, rz, mat] of hills) {
      const h = new THREE.Mesh(hillGeo, mat);
      h.position.set(x, -ry * 0.2, z);
      h.scale.set(rx, ry, rz);
      h.receiveShadow = true;
      h.frustumCulled = false;
      this.scene.add(h);

      this.physics.addStaticSphere({
        radius: Math.min(rx, rz) * 0.92,
        position: { x, y: -ry * 0.2, z },
      });
    }

    const shadowGeo = new THREE.CircleGeometry(1.5, 16);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: '#2e4220',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const makeTree = (type, s) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 1.8 * s, 7), m.woodDark);
      trunk.position.y = 0.9 * s;
      trunk.castShadow = true;
      g.add(trunk);

      const contact = new THREE.Mesh(shadowGeo, shadowMat);
      contact.position.y = 0.035;
      contact.scale.setScalar(s);
      g.add(contact);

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

    const treeCoords = [
      [-11, -3, 'pine', 1.15], [10, -4, 'round', 1.1],
      [-62, -34, 'pine', 1.25], [-62, 22, 'autumn', 1.2], [-56, 46, 'round', 1.2],
      [62, -32, 'pine', 1.25], [62, 22, 'autumn', 1.2], [56, 46, 'round', 1.22],
      [-38, -50, 'pine', 1.22], [40, -50, 'round', 1.2], [0, -50, 'autumn', 1.25],
      [-26, 49, 'pine', 1.2], [26, 49, 'round', 1.2],
    ];
    for (const [x, z, type, s] of treeCoords) {
      if (this._isNearAnyStage(x, z, 11.5)) continue;
      const tree = makeTree(type, s);
      tree.position.set(x, 0, z);
      this.scene.add(tree);
      this.swayTrees.push({ obj: tree, phase: Math.random() * Math.PI * 2 });

      // Solid trunk collider so the buggy hits trees cleanly instead of driving through them!
      this.physics.addStaticCylinder({
        radius: Math.max(0.45, 0.42 * s),
        height: 4.5,
        position: { x, y: 2.25, z },
      });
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
    // Update every physical 3D wooden showcase stage (candle flicker, Newton's cradle, arrow bounce!)
    for (const stage of this.stages.values()) {
      stage.update(dt, elapsed, nightFactor);
    }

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
