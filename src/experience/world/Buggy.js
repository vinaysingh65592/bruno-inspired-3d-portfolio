import * as THREE from 'three';

/**
 * Playful sunlit miniature off-road buggy/truck mesh.
 * Convention: local forward = -Z, local right = +X, local up = +Y.
 */
export class BuggyVisual {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;

    this.root = new THREE.Group();
    this.chassisGroup = new THREE.Group();
    // Offset slightly up relative to physics box center for a clean ride height
    this.chassisGroup.position.y = 0.08;
    this.root.add(this.chassisGroup);

    this.wheelGroups = [];
    this.brakeLights = [];
    this.headlightPools = [];
    this.antennaPivot = null;
    this.boostFlame = null;

    this._buildBody();
    this._buildWheels();

    this.scene.add(this.root);
  }

  _buildBody() {
    const m = this.materials;

    // Lower dark chassis tub
    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.28, 3.0), m.metalDark);
    tub.position.set(0, -0.02, 0.02);
    tub.castShadow = true;
    tub.receiveShadow = true;
    this.chassisGroup.add(tub);

    // Main sculpted terracotta body lower hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.48, 2.95), m.terracotta);
    hull.position.set(0, 0.24, 0.02);
    hull.castShadow = true;
    hull.receiveShadow = true;
    this.chassisGroup.add(hull);

    // Sloped hood scoop
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 1.05), m.cream);
    hood.position.set(0, 0.51, -0.82);
    hood.rotation.x = 0.08;
    hood.castShadow = true;
    this.chassisGroup.add(hood);

    // Racing stripe across hood
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 1.06), m.terracottaDark);
    stripe.position.set(0, 0.515, -0.82);
    stripe.rotation.x = 0.08;
    this.chassisGroup.add(stripe);

    // Pickup bed recess (rear)
    const bedWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 1.15), m.terracotta);
    bedWallLeft.position.set(-0.76, 0.61, 0.88);
    bedWallLeft.castShadow = true;
    this.chassisGroup.add(bedWallLeft);

    const bedWallRight = bedWallLeft.clone();
    bedWallRight.position.x = 0.76;
    this.chassisGroup.add(bedWallRight);

    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.3, 0.16), m.terracottaDark);
    tailgate.position.set(0, 0.61, 1.42);
    tailgate.castShadow = true;
    this.chassisGroup.add(tailgate);

    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 1.04), m.woodDark);
    bedFloor.position.set(0, 0.5, 0.86);
    this.chassisGroup.add(bedFloor);

    // Miniature spare tire resting in pickup bed
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), m.rubber);
    spare.position.set(0, 0.74, 0.92);
    spare.rotation.z = Math.PI * 0.5;
    spare.rotation.y = Math.PI * 0.5;
    spare.rotation.x = 0.48;
    spare.castShadow = true;
    this.chassisGroup.add(spare);

    const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 10), m.rim);
    spareRim.position.copy(spare.position);
    spareRim.rotation.copy(spare.rotation);
    this.chassisGroup.add(spareRim);

    // Cab shell
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.66, 1.12), m.terracotta);
    cab.position.set(0, 0.78, -0.02);
    cab.castShadow = true;
    cab.receiveShadow = true;
    this.chassisGroup.add(cab);

    // Rounded cream roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.16, 1.18), m.cream);
    roof.position.set(0, 1.15, -0.02);
    roof.castShadow = true;
    this.chassisGroup.add(roof);

    // Roof rack bars
    const rackBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.9), m.metalDark);
    rackBar.position.set(0, 1.26, 0.02);
    this.chassisGroup.add(rackBar);

    // Cute miniature wooden surfboard strapped to roof rack
    const board = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 1.15, 4, 10),
      new THREE.MeshStandardMaterial({ color: '#f2b857', roughness: 0.42 })
    );
    board.rotation.x = Math.PI * 0.5;
    board.scale.set(1.15, 1, 0.28);
    board.position.set(0.32, 1.33, 0.02);
    board.castShadow = true;
    this.chassisGroup.add(board);

    // Tinted glass windshield & side windows
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.44, 0.08), m.glass);
    windshield.position.set(0, 0.84, -0.57);
    windshield.rotation.x = -0.18;
    this.chassisGroup.add(windshield);

    const rearWin = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.36, 0.08), m.glass);
    rearWin.position.set(0, 0.84, 0.54);
    this.chassisGroup.add(rearWin);

    const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.8), m.glass);
    sideWinL.position.set(-0.74, 0.86, -0.02);
    this.chassisGroup.add(sideWinL);

    const sideWinR = sideWinL.clone();
    sideWinR.position.x = 0.74;
    this.chassisGroup.add(sideWinR);

    // Flared wheel fenders
    const fenderGeo = new THREE.BoxGeometry(0.24, 0.14, 0.82);
    [
      [-0.86, 0.38, -0.96],
      [0.86, 0.38, -0.96],
      [-0.86, 0.38, 0.96],
      [0.86, 0.38, 0.96],
    ].forEach(([x, y, z]) => {
      const f = new THREE.Mesh(fenderGeo, m.terracottaDark);
      f.position.set(x, y, z);
      f.castShadow = true;
      this.chassisGroup.add(f);
    });

    // Tubular roll bar in pickup bed
    const barGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.88, 8);
    [-0.58, 0.58].forEach((x) => {
      const post = new THREE.Mesh(barGeo, m.metalDark);
      post.position.set(x, 0.86, 0.65);
      post.rotation.x = 0.35;
      this.chassisGroup.add(post);
    });
    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.24, 8), m.metalDark);
    crossBar.rotation.z = Math.PI * 0.5;
    crossBar.position.set(0, 1.18, 0.52);
    this.chassisGroup.add(crossBar);

    // Roof auxiliary rally lamps
    const podMat = new THREE.MeshStandardMaterial({
      color: '#fff6d1',
      emissive: '#ffcf6b',
      emissiveIntensity: 1.0,
      roughness: 0.2,
    });
    [-0.36, 0, 0.36].forEach((x) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 10), m.metalDark);
      pod.rotation.x = Math.PI * 0.5;
      pod.position.set(x, 1.29, -0.44);
      this.chassisGroup.add(pod);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.075, 10), podMat);
      lens.position.set(x, 1.29, -0.495);
      lens.rotation.y = Math.PI;
      this.chassisGroup.add(lens);
    });

    // Front bull bar bumper
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.2, 0.22), m.metalDark);
    frontBumper.position.set(0, 0.12, -1.52);
    frontBumper.castShadow = true;
    this.chassisGroup.add(frontBumper);

    const bullBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 8), m.metalDark);
    bullBar.rotation.z = Math.PI * 0.5;
    bullBar.position.set(0, 0.42, -1.56);
    this.chassisGroup.add(bullBar);

    // Round warm front headlights + soft ground light pools
    const hlMat = new THREE.MeshStandardMaterial({
      color: '#fff9e0',
      emissive: '#ffe08c',
      emissiveIntensity: 1.6,
      roughness: 0.15,
    });
    const poolGeo = new THREE.CircleGeometry(1.45, 18);
    poolGeo.rotateX(-Math.PI * 0.5);
    const poolMat = new THREE.MeshBasicMaterial({
      color: '#fff1b5',
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    });

    [-0.54, 0.54].forEach((x) => {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), m.metalDark);
      bezel.rotation.x = Math.PI * 0.5;
      bezel.position.set(x, 0.34, -1.48);
      this.chassisGroup.add(bezel);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), hlMat);
      lens.position.set(x, 0.34, -1.545);
      lens.rotation.y = Math.PI;
      this.chassisGroup.add(lens);

      const pool = new THREE.Mesh(poolGeo, poolMat);
      pool.position.set(x * 1.15, -0.45, -3.1);
      pool.scale.set(0.85, 1, 1.8);
      this.chassisGroup.add(pool);
      this.headlightPools.push(pool);
    });

    // Rear bumper + brake lights
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.2, 0.22), m.metalDark);
    rearBumper.position.set(0, 0.12, 1.54);
    rearBumper.castShadow = true;
    this.chassisGroup.add(rearBumper);

    [-0.56, 0.56].forEach((x) => {
      const mat = new THREE.MeshStandardMaterial({
        color: '#b83227',
        emissive: '#ff3b30',
        emissiveIntensity: 0.5,
        roughness: 0.3,
      });
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), mat);
      tail.position.set(x, 0.42, 1.52);
      this.chassisGroup.add(tail);
      this.brakeLights.push(mat);
    });

    // Exhaust pipe & dynamic boost flame
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.34, 8), m.metalDark);
    exhaust.rotation.x = Math.PI * 0.5;
    exhaust.position.set(-0.46, 0.05, 1.58);
    this.chassisGroup.add(exhaust);

    this.boostFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.9, 8),
      new THREE.MeshBasicMaterial({
        color: '#ffae34',
        transparent: true,
        opacity: 0.9,
      })
    );
    this.boostFlame.rotation.x = Math.PI * 0.5;
    this.boostFlame.position.set(-0.46, 0.05, 2.08);
    this.boostFlame.visible = false;
    this.chassisGroup.add(this.boostFlame);

    // Cute flexible whip antenna with fluttering cream pennant flag
    this.antennaPivot = new THREE.Group();
    this.antennaPivot.position.set(-0.62, 1.18, 0.56);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 1.15, 6), m.metalDark);
    pole.position.y = 0.575;
    this.antennaPivot.add(pole);

    const flagGeo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      0, 0.92, 0,
      0, 1.18, 0,
      0, 1.04, 0.46,
    ]);
    flagGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    flagGeo.computeVertexNormals();
    const flag = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({ color: '#ffd166', side: THREE.DoubleSide, roughness: 0.6 })
    );
    this.antennaPivot.add(flag);
    this.chassisGroup.add(this.antennaPivot);
  }

  _buildWheels() {
    const m = this.materials;
    const wheelRadius = 0.44;
    const wheelWidth = 0.38;

    for (let i = 0; i < 4; i++) {
      const group = new THREE.Group();

      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 18),
        m.rubber
      );
      tire.rotation.z = Math.PI * 0.5;
      tire.castShadow = true;
      tire.receiveShadow = true;
      group.add(tire);

      // Subtle chunky off-road tread nubs for unmistakable rolling motion
      const nubGeo = new THREE.BoxGeometry(wheelWidth * 0.92, 0.075, 0.14);
      for (let t = 0; t < 10; t++) {
        const ang = (t / 10) * Math.PI * 2;
        const nub = new THREE.Mesh(nubGeo, m.rubber);
        nub.position.set(0, Math.cos(ang) * (wheelRadius - 0.01), Math.sin(ang) * (wheelRadius - 0.01));
        nub.rotation.x = ang;
        group.add(nub);
      }

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius * 0.56, wheelRadius * 0.56, wheelWidth + 0.03, 12),
        m.rim
      );
      rim.rotation.z = Math.PI * 0.5;
      group.add(rim);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius * 0.24, wheelRadius * 0.24, wheelWidth + 0.06, 8),
        m.terracotta
      );
      hub.rotation.z = Math.PI * 0.5;
      group.add(hub);

      this.scene.add(group);
      this.wheelGroups.push(group);
    }
  }

  sync(chassisPos, chassisQuat, wheelTransforms, state, elapsed, hornPulse = 0) {
    this.root.position.set(chassisPos.x, chassisPos.y, chassisPos.z);
    this.root.quaternion.set(chassisQuat.x, chassisQuat.y, chassisQuat.z, chassisQuat.w);

    // Subtle playful squash/stretch on horn honk
    const squash = hornPulse > 0 ? Math.sin(hornPulse * Math.PI * 6) * hornPulse * 0.08 : 0;
    this.chassisGroup.scale.set(1 + squash, 1 - squash * 0.7, 1 + squash);

    // Brake & reverse lights glow brightly when active
    const braking = state.brake || state.throttle < -0.1;
    for (const mat of this.brakeLights) {
      mat.emissiveIntensity = braking ? 3.2 : 0.45;
    }

    // Boost exhaust flame flicker
    const showBoost = state.boost && state.throttle > 0.1;
    this.boostFlame.visible = showBoost;
    if (showBoost) {
      const f = 0.8 + Math.random() * 0.5;
      this.boostFlame.scale.set(1, f, 1);
      this.boostFlame.material.color.set(Math.random() > 0.4 ? '#ffbe3d' : '#ff6b35');
    }

    // Flexible whip antenna bends with speed
    if (this.antennaPivot) {
      const targetBend = THREE.MathUtils.clamp(state.speed * 0.032 * (state.forwardSign || 1), -0.65, 0.75);
      this.antennaPivot.rotation.x = THREE.MathUtils.lerp(
        this.antennaPivot.rotation.x,
        targetBend + Math.sin(elapsed * 9) * 0.05,
        0.16
      );
      this.antennaPivot.rotation.z = Math.sin(elapsed * 5.2) * 0.06;
    }

    // Sync each wheel mesh directly to cannon-es RaycastVehicle world transform
    for (let i = 0; i < this.wheelGroups.length; i++) {
      const wt = wheelTransforms[i];
      if (!wt) continue;
      this.wheelGroups[i].position.set(wt.position.x, wt.position.y, wt.position.z);
      this.wheelGroups[i].quaternion.set(wt.quaternion.x, wt.quaternion.y, wt.quaternion.z, wt.quaternion.w);
    }
  }
}
