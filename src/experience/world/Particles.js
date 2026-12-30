import * as THREE from 'three';

/**
 * Lightweight pooled particle system for buggy dust puffs, boost sparks,
 * rubber skid marks, celebratory confetti bursts, and floating sunlit pollen.
 */
export class Particles {
  constructor(scene) {
    this.scene = scene;
    this.puffs = [];
    this.confetti = [];
    this.skids = [];
    this.skidIndex = 0;

    // 1. Dust & boost puff pool
    const puffGeo = new THREE.DodecahedronGeometry(0.28, 0);
    for (let i = 0; i < 64; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#f5e6ca',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(puffGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.puffs.push({
        mesh,
        mat,
        life: 0,
        maxLife: 1,
        vel: new THREE.Vector3(),
        startScale: 1,
      });
    }
    this.puffCursor = 0;

    // 2. Confetti celebration pool
    const confGeo = new THREE.BoxGeometry(0.22, 0.04, 0.34);
    const confPalette = ['#e05f3d', '#f2a65a', '#ffd166', '#6ba368', '#5c80bc', '#fff4e3'];
    for (let i = 0; i < 80; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: confPalette[i % confPalette.length],
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(confGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.confetti.push({
        mesh,
        life: 0,
        maxLife: 1,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
      });
    }

    // 3. Soft tire skid decals pool
    const skidGeo = new THREE.PlaneGeometry(0.38, 0.72);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      color: '#5a4636',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    for (let i = 0; i < 110; i++) {
      const mesh = new THREE.Mesh(skidGeo, skidMat);
      mesh.visible = false;
      mesh.position.y = 0.028;
      this.scene.add(mesh);
      this.skids.push(mesh);
    }

    // 4. Floating sunlit pollen / golden dust motes
    const moteCount = 140;
    const positions = new Float32Array(moteCount * 3);
    this.moteSeeds = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 96;
      positions[i * 3 + 1] = 1.2 + Math.random() * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 96;
      this.moteSeeds[i] = Math.random() * Math.PI * 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#fff6d6',
      size: 0.26,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.motes = new THREE.Points(moteGeo, moteMat);
    this.scene.add(this.motes);
  }

  spawnDust(x, y, z, color = '#f2e0c2', scale = 0.85, vx = 0, vy = 1.1, vz = 0) {
    const p = this.puffs[this.puffCursor];
    this.puffCursor = (this.puffCursor + 1) % this.puffs.length;
    p.mesh.visible = true;
    p.mesh.position.set(x, y, z);
    p.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    p.mat.color.set(color);
    p.mat.opacity = 0.72;
    p.startScale = scale;
    p.mesh.scale.setScalar(scale);
    p.life = 0;
    p.maxLife = 0.42 + Math.random() * 0.28;
    p.vel.set(vx + (Math.random() - 0.5) * 1.2, vy + Math.random() * 0.8, vz + (Math.random() - 0.5) * 1.2);
  }

  spawnSkid(x, z, rotY) {
    const s = this.skids[this.skidIndex];
    this.skidIndex = (this.skidIndex + 1) % this.skids.length;
    s.visible = true;
    s.position.set(x, 0.032, z);
    s.rotation.y = rotY;
  }

  burstConfetti(origin, count = 48) {
    let spawned = 0;
    for (let i = 0; i < this.confetti.length && spawned < count; i++) {
      const c = this.confetti[i];
      if (c.life > 0) continue;
      c.mesh.visible = true;
      c.mesh.position.set(origin.x, origin.y + 1.2, origin.z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 8;
      c.vel.set(Math.cos(ang) * spd, 8 + Math.random() * 8, Math.sin(ang) * spd);
      c.rotVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
      c.life = 0.001;
      c.maxLife = 1.9 + Math.random() * 1.1;
      spawned++;
    }
  }

  update(dt, elapsed) {
    // Dust & boost puffs
    for (const p of this.puffs) {
      if (!p.mesh.visible) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.mesh.visible = false;
        continue;
      }
      const k = p.life / p.maxLife;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(0.95);
      p.mesh.scale.setScalar(p.startScale * (1 + k * 1.45));
      p.mat.opacity = 0.72 * (1 - k);
    }

    // Confetti physics
    for (const c of this.confetti) {
      if (!c.mesh.visible) continue;
      c.life += dt;
      if (c.life >= c.maxLife) {
        c.mesh.visible = false;
        continue;
      }
      c.vel.y -= 15.5 * dt;
      c.mesh.position.addScaledVector(c.vel, dt);
      if (c.mesh.position.y < 0.06) {
        c.mesh.position.y = 0.06;
        c.vel.y *= -0.35;
        c.vel.x *= 0.72;
        c.vel.z *= 0.72;
      }
      c.mesh.rotation.x += c.rotVel.x * dt;
      c.mesh.rotation.y += c.rotVel.y * dt;
      c.mesh.rotation.z += c.rotVel.z * dt;
    }

    // Drift golden pollen gently
    const pos = this.motes.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const seed = this.moteSeeds[i];
      pos.array[i * 3 + 1] += Math.sin(elapsed * 0.7 + seed) * dt * 0.35;
      pos.array[i * 3] += Math.cos(elapsed * 0.3 + seed) * dt * 0.25;
    }
    pos.needsUpdate = true;
  }
}
