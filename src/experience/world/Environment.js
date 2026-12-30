import * as THREE from 'three';

/**
 * Builds the sunlit miniature diorama terrain, floating tabletop cliff edge,
 * rolling pastel hills, painted curving roads, directional ground signage,
 * stylized trees, fences, boulders, flowers, and drifting puffy clouds.
 */
export class Environment {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;
    this.clouds = [];
    this.swayTrees = [];

    this._buildIslandBase();
    this._buildRoadsAndSignage();
    this._buildPerimeterHills();
    this._buildFences();
    this._buildTreesAndDetails();
    this._buildClouds();
  }

  _buildIslandBase() {
    const m = this.materials;

    // Main sunlit meadow surface
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(144, 144), m.ground);
    ground.rotation.x = -Math.PI * 0.5;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Subtle handcrafted diorama slab lip framing the outer world boundary
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(146, 5.5, 146), m.hillClay);
    skirt.position.y = -2.76;
    this.scene.add(skirt);
  }

  _addRoadStrip(x, z, width, length, rotY = 0, stripe = true) {
    const m = this.materials;
    const group = new THREE.Group();
    group.position.set(x, 0.015, z);
    group.rotation.y = rotY;

    const border = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.7, length + 0.7), m.roadBorder);
    border.rotation.x = -Math.PI * 0.5;
    border.receiveShadow = true;
    group.add(border);

    const surface = new THREE.Mesh(new THREE.PlaneGeometry(width, length), m.road);
    surface.rotation.x = -Math.PI * 0.5;
    surface.position.y = 0.008;
    surface.receiveShadow = true;
    group.add(surface);

    if (stripe && length > 5) {
      const count = Math.floor(length / 3.4);
      for (let i = 0; i < count; i++) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.4), m.roadStripe);
        dash.rotation.x = -Math.PI * 0.5;
        dash.position.set(0, 0.016, -length / 2 + 1.7 + i * 3.4);
        dash.receiveShadow = true;
        group.add(dash);
      }
    }

    this.scene.add(group);
  }

  _addRoundPlaza(x, z, radius) {
    const m = this.materials;
    const border = new THREE.Mesh(new THREE.CircleGeometry(radius + 0.45, 36), m.roadBorder);
    border.rotation.x = -Math.PI * 0.5;
    border.position.set(x, 0.014, z);
    border.receiveShadow = true;
    this.scene.add(border);

    const inner = new THREE.Mesh(new THREE.CircleGeometry(radius, 36), m.road);
    inner.rotation.x = -Math.PI * 0.5;
    inner.position.set(x, 0.022, z);
    inner.receiveShadow = true;
    this.scene.add(inner);
  }

  _addGroundSign(text, x, z, w, h, rotY = 0, opts = {}) {
    const mat = this.materials.createSignDecalMaterial(text, opts);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.rotation.z = rotY;
    mesh.position.set(x, 0.045, z);
    this.scene.add(mesh);
  }

  _buildRoadsAndSignage() {
    // Central Starting Plaza
    this._addRoundPlaza(0, 14, 11.5);

    // North Projects Avenue
    this._addRoadStrip(0, -10, 7.6, 38, 0, true);
    // North Turnaround Plaza at Sunlit Toon monument
    this._addRoundPlaza(0, -29, 8.8);

    // South road to Contact Garden
    this._addRoadStrip(0, 29, 6.8, 18, 0, true);
    this._addRoundPlaza(0, 38, 7.8);

    // West road to About & Tech Stack overlook
    this._addRoadStrip(-19, 12, 6.4, 24, Math.PI * 0.5, true);
    this._addRoundPlaza(-32, 12, 9.2);

    // East road to Playground & Stunt Arena
    this._addRoadStrip(18, 12, 6.4, 22, Math.PI * 0.5, true);
    this._addRoundPlaza(30, 12, 7.2);

    // East spur down to Soccer & up to Bowling Alley
    this._addRoadStrip(30, -1, 6.2, 20, 0, false);

    // Painted ground arrows & wayfinding labels directly on the diorama floor
    this._addGroundSign('▲ PROJECTS', 0, 2.5, 6.2, 1.9, 0, { pill: true });
    this._addGroundSign('◄ ABOUT', -12.8, 12, 5.2, 1.65, 0, { pill: true, color: '#395a8a', border: 'rgba(92,128,188,0.55)' });
    this._addGroundSign('PLAYGROUND ►', 12.6, 12, 6.6, 1.65, 0, { pill: true, color: '#9c6216', border: 'rgba(233,169,58,0.65)' });
    this._addGroundSign('▼ CONTACT', 0, 27.6, 5.6, 1.65, 0, { pill: true, color: '#a84729' });

    // Subtle welcome tagline painted on plaza
    this._addGroundSign('GAMES · SHADERS · ENGINES', 0, 16.5, 11.2, 2.1, 0, {
      color: '#9b6743',
      fontSize: 40,
      width: 640,
      height: 120,
    });

    // Subtle driving hint painted near spawn
    this._addGroundSign('WASD / ARROWS TO DRIVE', 0, 24.4, 7.2, 1.25, 0, {
      color: 'rgba(116,74,48,0.65)',
      fontSize: 34,
      width: 560,
      height: 100,
    });
  }

  _buildPerimeterHills() {
    const m = this.materials;
    const hillSpecs = [
      // North backdrop
      { x: -34, z: -56, rx: 18, ry: 11, rz: 14, mat: m.hillGreen },
      { x: -12, z: -58, rx: 22, ry: 15, rz: 15, mat: m.hillClay },
      { x: 18, z: -57, rx: 20, ry: 13, rz: 14, mat: m.hillGreen },
      { x: 42, z: -54, rx: 17, ry: 10, rz: 14, mat: m.hillClay },
      // West hills
      { x: -58, z: -32, rx: 14, ry: 12, rz: 20, mat: m.hillClay },
      { x: -60, z: 2, rx: 15, ry: 10, rz: 18, mat: m.hillGreen },
      { x: -58, z: 34, rx: 15, ry: 13, rz: 19, mat: m.hillClay },
      // East hills
      { x: 58, z: -26, rx: 14, ry: 11, rz: 19, mat: m.hillGreen },
      { x: 60, z: 6, rx: 13, ry: 9, rz: 17, mat: m.hillClay },
      { x: 58, z: 38, rx: 16, ry: 11, rz: 18, mat: m.hillGreen },
      // South subtle low mounds
      { x: -36, z: 58, rx: 18, ry: 8, rz: 12, mat: m.hillGreen },
      { x: 36, z: 58, rx: 18, ry: 8, rz: 12, mat: m.hillClay },
    ];

    const geo = new THREE.SphereGeometry(1, 20, 14);
    for (const h of hillSpecs) {
      const mesh = new THREE.Mesh(geo, h.mat);
      mesh.position.set(h.x, -h.ry * 0.18, h.z);
      mesh.scale.set(h.rx, h.ry, h.rz);
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    }
  }

  _buildFences() {
    const m = this.materials;
    const addFenceRun = (x, z, count, stepX, stepZ, rotY) => {
      const group = new THREE.Group();
      for (let i = 0; i < count; i++) {
        const px = x + i * stepX;
        const pz = z + i * stepZ;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.95, 0.26), m.woodDark);
        post.position.set(px, 0.475, pz);
        post.castShadow = true;
        post.receiveShadow = true;
        group.add(post);

        if (i < count - 1) {
          const span = Math.hypot(stepX, stepZ);
          [0.35, 0.72].forEach((ry) => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(span, 0.11, 0.09), m.wood);
            rail.position.set(px + stepX / 2, ry, pz + stepZ / 2);
            rail.rotation.y = rotY;
            rail.castShadow = true;
            group.add(rail);
          });
        }
      }
      this.scene.add(group);
    };

    // Scenic low wooden fences guiding around North-West & North-East meadow edges
    addFenceRun(-46, -42, 6, 3.2, 0, 0);
    addFenceRun(28, -42, 6, 3.2, 0, 0);
    addFenceRun(-48, 28, 5, 0, 3.2, Math.PI * 0.5);
    addFenceRun(48, -14, 5, 0, 3.2, Math.PI * 0.5);
  }

  _createStylizedTree(type, scale = 1) {
    const m = this.materials;
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 1.8 * scale, 7),
      m.woodDark
    );
    trunk.position.y = 0.9 * scale;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    if (type === 'pine') {
      const mat = Math.random() > 0.3 ? m.foliageGreen : m.foliageWarm;
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry((1.45 - i * 0.32) * scale, (1.85 - i * 0.2) * scale, 7),
          mat
        );
        cone.position.y = (1.95 + i * 1.05) * scale;
        cone.rotation.y = i * 0.55;
        cone.castShadow = true;
        cone.receiveShadow = true;
        group.add(cone);
      }
    } else {
      const mat = type === 'autumn' ? m.foliageAutumn : m.foliageWarm;
      const main = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * scale, 1), mat);
      main.position.y = 2.65 * scale;
      main.castShadow = true;
      main.receiveShadow = true;
      group.add(main);

      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * scale, 1), mat);
      puff.position.set(0.65 * scale, 2.25 * scale, 0.4 * scale);
      puff.castShadow = true;
      group.add(puff);
    }

    return group;
  }

  _buildTreesAndDetails() {
    const m = this.materials;

    // Carefully placed scenic groves keeping driving lanes, billboards & ramps wide open
    const treeSpots = [
      // Around Start & South
      [-18, 25, 'round', 1.15], [-24, 34, 'pine', 1.2], [-15, 42, 'autumn', 1.1],
      [16, 40, 'round', 1.05], [26, 42, 'pine', 1.3], [44, 36, 'autumn', 1.15],
      // West About perimeter
      [-45, 22, 'pine', 1.25], [-46, 8, 'autumn', 1.18], [-44, -6, 'round', 1.1],
      [-40, -24, 'pine', 1.3], [-32, -34, 'round', 1.2], [-22, -40, 'autumn', 1.05],
      // North behind Sunlit Toon monument
      [-14, -44, 'pine', 1.25], [-5, -47, 'round', 1.35], [12, -45, 'pine', 1.2],
      [22, -42, 'autumn', 1.15],
      // East Playground perimeter
      [44, -18, 'pine', 1.28], [46, -4, 'round', 1.15], [47, 10, 'pine', 1.1],
      [46, 28, 'round', 1.0],
      // Cozy clusters between Projects Avenue and outer meadows
      [-26, -2, 'round', 1.0], [-28, -16, 'pine', 1.08],
      [26, -28, 'pine', 1.12], [28, -36, 'round', 1.05],
      [-16, 2, 'autumn', 0.85], [16, 2, 'round', 0.82],
    ];

    for (const [x, z, type, scale] of treeSpots) {
      const tree = this._createStylizedTree(type, scale);
      tree.position.set(x, 0, z);
      tree.rotation.y = Math.random() * Math.PI * 2;
      this.scene.add(tree);
      this.swayTrees.push({ obj: tree, phase: Math.random() * Math.PI * 2 });
    }

    // Scattered warm boulders & flower tufts
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const flowerColors = ['#ff8c69', '#ffd166', '#fff4e3', '#a0c4ff'];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const dist = 42 + (i % 3) * 4.5;
      const rock = new THREE.Mesh(rockGeo, m.rock);
      const s = 0.7 + (i % 4) * 0.35;
      rock.position.set(Math.cos(ang) * dist, s * 0.35, Math.sin(ang) * dist);
      rock.scale.set(s * 1.3, s * 0.85, s);
      rock.rotation.set(i * 0.5, i * 1.1, 0);
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.scene.add(rock);
    }

    // Bright little pastel flower tufts framing the roads
    const blossomGeo = new THREE.SphereGeometry(0.18, 6, 5);
    for (let i = 0; i < 42; i++) {
      const x = (Math.random() - 0.5) * 76;
      const z = (Math.random() - 0.5) * 74;
      // Avoid road strips & soccer pitch
      if (Math.abs(x) < 6.5 && z > -35 && z < 44) continue;
      if (x > 16 && x < 44 && z > 12 && z < 32) continue;
      if (Math.abs(z - 12) < 5 && x > -38 && x < 34) continue;

      const tuft = new THREE.Group();
      for (let b = 0; b < 3; b++) {
        const flower = new THREE.Mesh(
          blossomGeo,
          new THREE.MeshBasicMaterial({ color: flowerColors[(i + b) % flowerColors.length] })
        );
        flower.position.set((Math.random() - 0.5) * 0.55, 0.14, (Math.random() - 0.5) * 0.55);
        tuft.add(flower);
      }
      tuft.position.set(x, 0, z);
      this.scene.add(tuft);
    }

    // Welcome wooden archway framing the entrance to Projects Avenue
    const arch = new THREE.Group();
    arch.position.set(0, 0, 5.2);
    [-4.3, 4.3].forEach((x) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.2, 0.55), m.woodDark);
      post.position.set(x, 2.6, 0);
      post.castShadow = true;
      post.receiveShadow = true;
      arch.add(post);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), m.terracotta);
      foot.position.set(x, 0.325, 0);
      foot.castShadow = true;
      arch.add(foot);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.72, 0.65), m.wood);
    beam.position.set(0, 5.05, 0);
    beam.castShadow = true;
    arch.add(beam);

    // Colorful bunting flags across the welcome arch
    const flagColors = ['#e05f3d', '#ffd166', '#6ba368', '#5c80bc', '#f2a65a'];
    for (let i = 0; i < 9; i++) {
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.58, 3),
        new THREE.MeshStandardMaterial({ color: flagColors[i % flagColors.length], roughness: 0.65 })
      );
      flag.rotation.z = Math.PI;
      flag.position.set(-3.2 + i * 0.8, 4.46 - Math.sin((i / 8) * Math.PI) * 0.32, 0.08);
      arch.add(flag);
    }
    this.scene.add(arch);
  }

  _buildClouds() {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#fff9ee',
      roughness: 0.95,
      metalness: 0.0,
    });
    const geo = new THREE.SphereGeometry(1, 12, 9);

    for (let i = 0; i < 12; i++) {
      const group = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(geo, cloudMat);
        const s = 1.9 + (p === 1 ? 1.15 : 0) + Math.random() * 0.5;
        puff.scale.set(s * 1.3, s * 0.72, s);
        puff.position.set((p - puffs / 2) * 2.2, (p % 2) * 0.6, (Math.random() - 0.5) * 0.8);
        group.add(puff);
      }
      group.position.set(
        (Math.random() - 0.5) * 120,
        22 + Math.random() * 14,
        (Math.random() - 0.5) * 110
      );
      this.scene.add(group);
      this.clouds.push({ group, speed: 0.65 + Math.random() * 0.85 });
    }
  }

  update(dt, elapsed) {
    for (const c of this.clouds) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 75) c.group.position.x = -75;
    }
    // Ultra-subtle breeze sway on trees
    for (const t of this.swayTrees) {
      t.obj.rotation.z = Math.sin(elapsed * 0.9 + t.phase) * 0.018;
    }
  }
}
