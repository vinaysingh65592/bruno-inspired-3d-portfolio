import * as THREE from 'three';

/**
 * Pooled particle effects: dust puffs, nitro sparks, rubber drift skids,
 * wooden box splinter bursts, celebratory confetti, and ambient floating pollen.
 */
export class Particles {
  constructor(scene) {
    this.scene = scene;
    this.puffs = [];
    this.debris = [];
    this.skids = [];
    this.skidIndex = 0;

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
      this.puffs.push({ mesh, mat, life: 0, maxLife: 1, vel: new THREE.Vector3(), startScale: 1 });
    }
    this.puffCursor = 0;

    const debGeo = new THREE.BoxGeometry(0.24, 0.08, 0.3);
    const debColors = ['#d39c64', '#9e6435', '#ffd166', '#e0633e', '#6ba368', '#fff4e3'];
    for (let i = 0; i < 84; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: debColors[i % debColors.length] });
      const mesh = new THREE.Mesh(debGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.debris.push({
        mesh,
        mat,
        life: 0,
        maxLife: 1,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
      });
    }

    const skidGeo = new THREE.PlaneGeometry(0.38, 0.72);
    skidGeo.rotateX(-Math.PI * 0.5);
    const skidMat = new THREE.MeshBasicMaterial({
      color: '#524030',
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    for (let i = 0; i < 120; i++) {
      const mesh = new THREE.Mesh(skidGeo, skidMat);
      mesh.visible = false;
      mesh.position.y = 0.036;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      this.skids.push(mesh);
    }

    const moteCount = 160;
    const pos = new Float32Array(moteCount * 3);
    this.moteSeeds = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 124;
      pos[i * 3 + 1] = 1.2 + Math.random() * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 96;
      this.moteSeeds[i] = Math.random() * Math.PI * 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: '#fff4cf', size: 0.28, transparent: true, opacity: 0.58, depthWrite: false })
    );
    this.motes.frustumCulled = false;
    this.scene.add(this.motes);
  }

  spawnDust(x, y, z, color = '#f1dfc2', scale = 0.75) {
    const p = this.puffs[this.puffCursor];
    this.puffCursor = (this.puffCursor + 1) % this.puffs.length;
    p.mesh.visible = true;
    p.mesh.position.set(x, y, z);
    p.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    p.mat.color.set(color);
    p.mat.opacity = 0.68;
    p.startScale = scale;
    p.mesh.scale.setScalar(scale);
    p.life = 0;
    p.maxLife = 0.4 + Math.random() * 0.24;
    p.vel.set((Math.random() - 0.5) * 1.3, 1.0 + Math.random() * 0.9, (Math.random() - 0.5) * 1.3);
  }

  spawnSkid(x, z, rotY) {
    const s = this.skids[this.skidIndex];
    this.skidIndex = (this.skidIndex + 1) % this.skids.length;
    s.visible = true;
    s.position.set(x, 0.036, z);
    s.rotation.y = rotY;
  }

  burst(origin, count = 20, woodOnly = false) {
    const woodColors = ['#d39c64', '#b07843', '#8c5a30'];
    const partyColors = ['#e0633e', '#f2a65a', '#ffd166', '#6ba368', '#5c80bc', '#fff4e3'];
    let spawned = 0;
    for (let i = 0; i < this.debris.length && spawned < count; i++) {
      const d = this.debris[i];
      if (d.life > 0) continue;
      d.mesh.visible = true;
      d.mesh.position.set(origin.x, Math.max(0.4, origin.y + 0.5), origin.z);
      d.mat.color.set(
        woodOnly
          ? woodColors[spawned % woodColors.length]
          : partyColors[spawned % partyColors.length]
      );
      const a = Math.random() * Math.PI * 2;
      const spd = 3.5 + Math.random() * 7.5;
      d.vel.set(Math.cos(a) * spd, 6 + Math.random() * 7, Math.sin(a) * spd);
      d.rotVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
      d.life = 0.001;
      d.maxLife = 1.2 + Math.random() * 0.9;
      spawned++;
    }
  }

  update(dt, elapsed) {
    for (const p of this.puffs) {
      if (!p.mesh.visible) continue;
      p.life += dt;
      if (p.life >= p.maxLife) { p.mesh.visible = false; continue; }
      const k = p.life / p.maxLife;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(0.95);
      p.mesh.scale.setScalar(p.startScale * (1 + k * 1.4));
      p.mat.opacity = 0.68 * (1 - k);
    }

    for (const d of this.debris) {
      if (!d.mesh.visible) continue;
      d.life += dt;
      if (d.life >= d.maxLife) { d.mesh.visible = false; d.life = 0; continue; }
      d.vel.y -= 16 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      if (d.mesh.position.y < 0.06) {
        d.mesh.position.y = 0.06;
        d.vel.y *= -0.35;
        d.vel.x *= 0.72;
        d.vel.z *= 0.72;
      }
      d.mesh.rotation.x += d.rotVel.x * dt;
      d.mesh.rotation.y += d.rotVel.y * dt;
      d.mesh.rotation.z += d.rotVel.z * dt;
    }

    const pos = this.motes.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const seed = this.moteSeeds[i];
      pos.array[i * 3 + 1] += Math.sin(elapsed * 0.65 + seed) * dt * 0.28;
      pos.array[i * 3] += Math.cos(elapsed * 0.28 + seed) * dt * 0.22;
    }
    pos.needsUpdate = true;
  }
}
