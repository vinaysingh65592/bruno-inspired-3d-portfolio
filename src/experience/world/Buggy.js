import * as THREE from 'three';

/**
 * Playful mini off-road buggy with working SpotLight headlights,
 * emissive lenses, ground light pools, dynamic red brake lights,
 * nitro flame, roof rack, fluttering pennant whip flag, and suspension wheels.
 */
export class BuggyVisual {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;

    this.root = new THREE.Group();
    this.chassisGroup = new THREE.Group();
    this.chassisGroup.position.y = 0.08;
    this.root.add(this.chassisGroup);

    this.wheelGroups = [];
    this.brakeLights = [];
    this.headlightMats = [];
    this.headlightPools = [];
    this.spotLights = [];
    this.antennaPivot = null;
    this.boostFlame = null;

    this._buildBody();
    this._buildWheels();

    this.scene.add(this.root);
  }

  _buildBody() {
    const m = this.materials;

    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 3.06), m.metalDark);
    tub.position.set(0, -0.02, 0.02);
    tub.castShadow = true;
    tub.receiveShadow = true;
    this.chassisGroup.add(tub);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.48, 3.0), m.terracotta);
    hull.position.set(0, 0.24, 0.02);
    hull.castShadow = true;
    hull.receiveShadow = true;
    this.chassisGroup.add(hull);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 1.08), m.cream);
    hood.position.set(0, 0.51, -0.84);
    hood.rotation.x = 0.08;
    hood.castShadow = true;
    this.chassisGroup.add(hood);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 1.09), m.terracottaDark);
    stripe.position.set(0, 0.515, -0.84);
    stripe.rotation.x = 0.08;
    this.chassisGroup.add(stripe);

    // Pickup bed
    [-0.78, 0.78].forEach((bx) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 1.15), m.terracotta);
      wall.position.set(bx, 0.61, 0.9);
      wall.castShadow = true;
      this.chassisGroup.add(wall);
    });
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.3, 0.16), m.terracottaDark);
    tailgate.position.set(0, 0.61, 1.44);
    tailgate.castShadow = true;
    this.chassisGroup.add(tailgate);

    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.04), m.woodDark);
    bedFloor.position.set(0, 0.5, 0.88);
    this.chassisGroup.add(bedFloor);

    // Spare tire in bed
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), m.rubber);
    spare.position.set(0, 0.74, 0.94);
    spare.rotation.set(0.48, Math.PI * 0.5, Math.PI * 0.5);
    spare.castShadow = true;
    this.chassisGroup.add(spare);

    const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 10), m.rim);
    spareRim.position.copy(spare.position);
    spareRim.rotation.copy(spare.rotation);
    this.chassisGroup.add(spareRim);

    // Cab & roof
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.66, 1.14), m.terracotta);
    cab.position.set(0, 0.78, -0.02);
    cab.castShadow = true;
    cab.receiveShadow = true;
    this.chassisGroup.add(cab);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.16, 1.2), m.cream);
    roof.position.set(0, 1.15, -0.02);
    roof.castShadow = true;
    this.chassisGroup.add(roof);

    // Roof rack + aux rally lamps
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.07, 0.92), m.metalDark);
    rack.position.set(0, 1.26, 0.02);
    this.chassisGroup.add(rack);

    [-0.38, 0, 0.38].forEach((x) => {
      const mat = new THREE.MeshStandardMaterial({
        color: '#fff6d1',
        emissive: '#ffd573',
        emissiveIntensity: 0.5,
        roughness: 0.2,
      });
      this.headlightMats.push(mat);
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 10), m.metalDark);
      pod.rotation.x = Math.PI * 0.5;
      pod.position.set(x, 1.29, -0.45);
      this.chassisGroup.add(pod);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.075, 10), mat);
      lens.position.set(x, 1.29, -0.505);
      lens.rotation.y = Math.PI;
      this.chassisGroup.add(lens);
    });

    // Tinted windows
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.08), m.glass);
    windshield.position.set(0, 0.84, -0.58);
    windshield.rotation.x = -0.18;
    this.chassisGroup.add(windshield);

    const rearWin = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.36, 0.08), m.glass);
    rearWin.position.set(0, 0.84, 0.55);
    this.chassisGroup.add(rearWin);

    [-0.75, 0.75].forEach((wx) => {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.82), m.glass);
      sideWin.position.set(wx, 0.86, -0.02);
      this.chassisGroup.add(sideWin);
    });

    // Wheel fenders
    const fenderGeo = new THREE.BoxGeometry(0.24, 0.14, 0.84);
    [
      [-0.88, 0.38, -0.98], [0.88, 0.38, -0.98],
      [-0.88, 0.38, 0.98], [0.88, 0.38, 0.98],
    ].forEach(([x, y, z]) => {
      const f = new THREE.Mesh(fenderGeo, m.terracottaDark);
      f.position.set(x, y, z);
      f.castShadow = true;
      this.chassisGroup.add(f);
    });

    // Roll bar
    [-0.6, 0.6].forEach((x) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.88, 8), m.metalDark);
      post.position.set(x, 0.86, 0.65);
      post.rotation.x = 0.35;
      this.chassisGroup.add(post);
    });
    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.26, 8), m.metalDark);
    crossBar.rotation.z = Math.PI * 0.5;
    crossBar.position.set(0, 1.18, 0.52);
    this.chassisGroup.add(crossBar);

    // Front bull bar
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.2, 0.22), m.metalDark);
    frontBumper.position.set(0, 0.12, -1.55);
    frontBumper.castShadow = true;
    this.chassisGroup.add(frontBumper);

    const bullBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.28, 8), m.metalDark);
    bullBar.rotation.z = Math.PI * 0.5;
    bullBar.position.set(0, 0.42, -1.58);
    this.chassisGroup.add(bullBar);

    // Working SpotLight headlights + emissive lenses + soft ground light pools
    const poolGeo = new THREE.CircleGeometry(2.2, 18);
    poolGeo.rotateX(-Math.PI * 0.5);

    [-0.56, 0.56].forEach((x) => {
      const mat = new THREE.MeshStandardMaterial({
        color: '#fff9e0',
        emissive: '#ffe08c',
        emissiveIntensity: 0.7,
        roughness: 0.15,
      });
      this.headlightMats.push(mat);

      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), m.metalDark);
      bezel.rotation.x = Math.PI * 0.5;
      bezel.position.set(x, 0.34, -1.5);
      this.chassisGroup.add(bezel);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), mat);
      lens.position.set(x, 0.34, -1.565);
      lens.rotation.y = Math.PI;
      this.chassisGroup.add(lens);

      const poolMat = new THREE.MeshBasicMaterial({
        color: '#fff1b5',
        transparent: true,
        opacity: 0.08,
        depthWrite: false,
      });
      const pool = new THREE.Mesh(poolGeo, poolMat);
      pool.position.set(x * 1.1, -0.46, -4.6);
      pool.scale.set(0.95, 1, 2.2);
      pool.frustumCulled = false;
      this.chassisGroup.add(pool);
      this.headlightPools.push(pool);

      const spot = new THREE.SpotLight('#fff0be', 0, 26, Math.PI * 0.22, 0.55, 1.35);
      spot.position.set(x, 0.42, -1.55);
      const target = new THREE.Object3D();
      target.position.set(x * 1.35, -0.35, -10.5);
      this.chassisGroup.add(target);
      spot.target = target;
      this.chassisGroup.add(spot);
      this.spotLights.push(spot);
    });

    // Rear bumper + dynamic red brake lights
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.2, 0.22), m.metalDark);
    rearBumper.position.set(0, 0.12, 1.56);
    rearBumper.castShadow = true;
    this.chassisGroup.add(rearBumper);

    [-0.58, 0.58].forEach((x) => {
      const mat = new THREE.MeshStandardMaterial({
        color: '#b83227',
        emissive: '#ff2b2b',
        emissiveIntensity: 0.45,
        roughness: 0.3,
      });
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.08), mat);
      tail.position.set(x, 0.42, 1.54);
      this.chassisGroup.add(tail);
      this.brakeLights.push(mat);
    });

    // Exhaust + nitro boost flame
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.34, 8), m.metalDark);
    exhaust.rotation.x = Math.PI * 0.5;
    exhaust.position.set(-0.48, 0.05, 1.6);
    this.chassisGroup.add(exhaust);

    this.boostFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 1.0, 8),
      new THREE.MeshBasicMaterial({ color: '#ffae34', transparent: true, opacity: 0.92 })
    );
    this.boostFlame.rotation.x = Math.PI * 0.5;
    this.boostFlame.position.set(-0.48, 0.05, 2.12);
    this.boostFlame.visible = false;
    this.chassisGroup.add(this.boostFlame);

    // Flexible whip flag antenna
    this.antennaPivot = new THREE.Group();
    this.antennaPivot.position.set(-0.64, 1.18, 0.56);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 1.18, 6), m.metalDark);
    pole.position.y = 0.59;
    this.antennaPivot.add(pole);

    const flagGeo = new THREE.BufferGeometry();
    flagGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
      0, 0.94, 0,
      0, 1.2, 0,
      0, 1.06, 0.48,
    ]), 3));
    flagGeo.computeVertexNormals();
    const flag = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({ color: '#ffd166', side: THREE.DoubleSide, roughness: 0.55 })
    );
    this.antennaPivot.add(flag);
    this.chassisGroup.add(this.antennaPivot);
  }

  _buildWheels() {
    const m = this.materials;
    const wheelRadius = 0.45;
    const wheelWidth = 0.39;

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

  sync(chassisPos, chassisQuat, wheelTransforms, state, elapsed, nightFactor = 0, hornPulse = 0) {
    this.root.position.set(chassisPos.x, chassisPos.y, chassisPos.z);
    this.root.quaternion.set(chassisQuat.x, chassisQuat.y, chassisQuat.z, chassisQuat.w);

    const squash = hornPulse > 0 ? Math.sin(hornPulse * Math.PI * 6) * hornPulse * 0.08 : 0;
    this.chassisGroup.scale.set(1 + squash, 1 - squash * 0.7, 1 + squash);

    // Dynamic headlights automatically illuminate in Night Mode
    const hlEmissive = 0.65 + nightFactor * 3.1;
    for (const mat of this.headlightMats) mat.emissiveIntensity = hlEmissive;
    for (const pool of this.headlightPools) pool.material.opacity = 0.04 + nightFactor * 0.26;
    for (const spot of this.spotLights) spot.intensity = nightFactor * 22;

    // Dynamic red brake lights glow strongly when braking or reversing
    const braking = state.brake || state.throttle < -0.1;
    for (const mat of this.brakeLights) {
      mat.emissiveIntensity = braking ? 3.8 : 0.3 + nightFactor * 0.85;
    }

    const showBoost = state.isBoosting;
    this.boostFlame.visible = showBoost;
    if (showBoost) {
      this.boostFlame.scale.set(1, 0.8 + Math.random() * 0.55, 1);
      this.boostFlame.material.color.set(Math.random() > 0.4 ? '#ffbe3d' : '#ff6b35');
    }

    if (this.antennaPivot) {
      const targetBend = THREE.MathUtils.clamp(state.speed * 0.032 * (state.forwardSign || 1), -0.65, 0.75);
      this.antennaPivot.rotation.x = THREE.MathUtils.lerp(
        this.antennaPivot.rotation.x,
        targetBend + Math.sin(elapsed * 9) * 0.05,
        0.16
      );
      this.antennaPivot.rotation.z = Math.sin(elapsed * 5.2) * 0.06;
    }

    for (let i = 0; i < this.wheelGroups.length; i++) {
      const wt = wheelTransforms[i];
      if (!wt) continue;
      this.wheelGroups[i].position.set(wt.position.x, wt.position.y, wt.position.z);
      this.wheelGroups[i].quaternion.set(wt.quaternion.x, wt.quaternion.y, wt.quaternion.z, wt.quaternion.w);
    }
  }
}
