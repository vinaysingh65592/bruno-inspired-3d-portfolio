import * as THREE from 'three';
import {
  createChalkboardMaterial,
  createHeaderTexture,
  createRibbonTexture,
  createSlideScreenMaterial,
  createThumbLabelMaterial,
  createThumbnailMaterial,
} from './StageTextures.js';

/**
 * Handcrafted Bruno-Simon-inspired physical 3D wooden showcase stage:
 * - Planked wooden header displaying active slide title
 * - Colored ribbon banner straddling the screen top (URL / contact / period)
 * - Crisp high-contrast illuminated center screen
 * - Physical clickable 3D LEFT (←) and RIGHT (→) arrow buttons bolted to the frame
 * - Wooden A-frame chalkboard legend (NEXT / PREV / SCROLL / OPEN / EXIT)
 * - Right-side hanging vertical chain rack with stacked clickable thumbnail cards
 * - Cozy foreground workbench with open book, flickering candle, swaying Newton's cradle,
 *   stacked books, ceramic mug/bottles, and a glowing warm lantern lamp post!
 */
export class ShowcaseStage {
  constructor({ scene, materials, station, slides, position, lookAt }) {
    this.scene = scene;
    this.materials = materials;
    this.station = station;
    this.slides = slides.length ? slides : [{ title: station.label, ribbon: '', body: '' }];
    this.activeIndex = 0;

    this.root = new THREE.Group();
    this.root.position.set(position.x, 0, position.z);
    this.root.lookAt(lookAt.x, 0, lookAt.z);

    this.raycastTargets = [];
    this.thumbMeshes = [];
    this.cradleBalls = [];
    this.lampMats = [];
    this.emissiveMats = [];
    this.arrowPulseL = 0;
    this.arrowPulseR = 0;
    this.flipAnim = 0;
    this.candleFlame = null;
    this.candleLight = null;

    this._buildMainFrame();
    if (this.slides.length > 1) this._buildArrows();
    this._buildChalkboard();
    this._buildThumbnailRack();
    this._buildLowApron();
    this._buildLanternPost();

    this.scrollNorm = 0;
    this.isScrollable = false;
    this.applySlide(0, false);

    this.root.frustumCulled = false;
    this.scene.add(this.root);
  }

  _buildMainFrame() {
    const m = this.materials;
    const frameW = 7.6;
    const frameColor = this.station.color || '#c85848';
    const plankMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.72, metalness: 0.04 });

    // Raised wooden plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(frameW + 1.2, 0.45, 2.2), m.woodDark);
    plinth.position.set(0, 0.225, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    this.root.add(plinth);

    // Side structural frame beams (x = ±3.96, spanning 3.76..4.16)
    [-frameW / 2 - 0.16, frameW / 2 + 0.16].forEach((x) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.9, 0.48), plankMat);
      post.position.set(x, 3.65, -0.18);
      post.castShadow = true;
      this.root.add(post);
    });

    // Bottom horizontal sill (top y = 0.74)
    const sill = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.72, 0.36, 0.56), plankMat);
    sill.position.set(0, 0.56, -0.16);
    sill.castShadow = true;
    this.root.add(sill);

    // Backing wall
    const back = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.12, 4.46, 0.22), m.metalDark);
    back.position.set(0, 2.94, -0.24);
    back.castShadow = true;
    this.root.add(back);

    // Top planked header title board (y = 5.77..7.15, clean gap above ribbon!)
    this.headerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(frameW + 0.12, 1.38, 0.28),
      [plankMat, plankMat, plankMat, plankMat, m.cream, plankMat]
    );
    this.headerMesh.position.set(0, 6.46, -0.12);
    this.headerMesh.castShadow = true;
    this.root.add(this.headerMesh);

    // Floating ribbon strip cleanly between header and screen (y = 5.13..5.71, zero overlap!)
    this.ribbonMesh = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.58, 0.14), m.cream);
    this.ribbonMesh.position.set(0, 5.42, 0.06);
    this.ribbonMesh.castShadow = true;
    this.root.add(this.ribbonMesh);

    // Main illuminated display screen (y = 0.76..5.08, 100% unobstructed!)
    this.screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 0.12, 4.32), m.metalDark);
    this.screenMesh.position.set(0, 2.92, -0.08);
    this.screenMesh.frustumCulled = false;
    this.screenMesh.userData = { action: 'screen', stationId: this.station.id };
    this.root.add(this.screenMesh);
    this.raycastTargets.push(this.screenMesh);
  }

  _buildArrows() {
    const arrowMat = new THREE.MeshStandardMaterial({
      color: '#7c3aed',
      emissive: '#6d28d9',
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    this.lampMats.push(arrowMat);

    const makeArrowTex = (char) => {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(0, 0, 160, 128);
      ctx.fillStyle = '#faf5ff';
      ctx.font = '700 84px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(char, 80, 68);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({
        map: tex,
        emissive: '#d8b4fe',
        emissiveMap: tex,
        emissiveIntensity: 0.32,
        roughness: 0.35,
      });
    };

    const leftMat = makeArrowTex('←');
    const rightMat = makeArrowTex('→');
    this.emissiveMats.push(leftMat, rightMat);

    this.leftArrow = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.9, 0.26),
      [arrowMat, arrowMat, arrowMat, arrowMat, leftMat, arrowMat]
    );
    this.leftArrow.position.set(-4.96, 3.25, 0.24);
    this.leftArrow.castShadow = true;
    this.leftArrow.userData = { action: 'prev', stationId: this.station.id };
    this.root.add(this.leftArrow);
    this.raycastTargets.push(this.leftArrow);

    this.rightArrow = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.9, 0.26),
      [arrowMat, arrowMat, arrowMat, arrowMat, rightMat, arrowMat]
    );
    this.rightArrow.position.set(4.96, 3.25, 0.24);
    this.rightArrow.castShadow = true;
    this.rightArrow.userData = { action: 'next', stationId: this.station.id };
    this.root.add(this.rightArrow);
    this.raycastTargets.push(this.rightArrow);
  }

  _buildChalkboard() {
    const g = new THREE.Group();
    g.position.set(-7.05, 0, 0.95);
    g.rotation.y = 0.26;

    const frameMat = new THREE.MeshStandardMaterial({ color: '#c85848', roughness: 0.72 });
    const chalkMat = createChalkboardMaterial();
    this.emissiveMats.push(chalkMat);

    const frontPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 2.45, 0.12),
      [frameMat, frameMat, frameMat, frameMat, chalkMat, frameMat]
    );
    frontPanel.position.set(0, 1.35, 0.26);
    frontPanel.rotation.x = -0.18;
    frontPanel.castShadow = true;
    frontPanel.userData = { action: 'exit', stationId: this.station.id };
    g.add(frontPanel);
    this.raycastTargets.push(frontPanel);

    const backLeg = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.45, 0.12), frameMat);
    backLeg.position.set(0, 1.35, -0.26);
    backLeg.rotation.x = 0.18;
    backLeg.castShadow = true;
    g.add(backLeg);

    this.root.add(g);
  }

  _buildThumbnailRack() {
    const m = this.materials;
    const count = Math.min(this.slides.length, 4);
    if (count <= 1) return;

    const rackX = 7.15;
    const rack = new THREE.Group();
    rack.position.set(rackX, 0, 0.55);
    rack.rotation.y = -0.22;

    // Hanging metallic chains & posts
    [-0.95, 0.95].forEach((cx) => {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.14, 6.2, 0.14), m.metalDark);
      pole.position.set(cx, 3.1, -0.24);
      pole.castShadow = true;
      rack.add(pole);
    });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 0.24), m.metalDark);
    topBar.position.set(0, 6.18, -0.2);
    rack.add(topBar);

    const spacing = 1.34;
    const topY = 5.2;

    for (let i = 0; i < count; i++) {
      const slide = this.slides[i];
      const cardGroup = new THREE.Group();
      cardGroup.position.set(0, topY - i * spacing, 0);

      const frameMat = new THREE.MeshStandardMaterial({ color: slide.accent || '#c85848', roughness: 0.6 });
      const thumbMat = createThumbnailMaterial(slide, i === this.activeIndex);
      this.emissiveMats.push(thumbMat);

      const card = new THREE.Mesh(
        new THREE.BoxGeometry(1.98, 1.04, 0.12),
        [frameMat, frameMat, frameMat, frameMat, thumbMat, frameMat]
      );
      card.castShadow = true;
      card.userData = { action: 'slide', index: i, stationId: this.station.id };
      cardGroup.add(card);
      this.raycastTargets.push(card);

      const labelMat = createThumbLabelMaterial(slide.shortLabel || slide.title, slide.accent || '#c85848');
      this.emissiveMats.push(labelMat);
      const label = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.37, 0.1), [
        frameMat, frameMat, frameMat, frameMat, labelMat, frameMat,
      ]);
      label.position.set(0, -0.56, 0.08);
      cardGroup.add(label);

      rack.add(cardGroup);
      this.thumbMeshes.push({ group: cardGroup, card, index: i, frameMat });
    }

    this.root.add(rack);
  }

  /** Low-profile ground viewing deck replacing the tall foreground table so 100% of the screen is visible */
  _buildLowApron() {
    const m = this.materials;
    const accent = this.station.color || '#7c3aed';
    const apron = new THREE.Group();
    apron.position.set(0, 0, 1.85);

    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.08, 2.2),
      new THREE.MeshStandardMaterial({ color: '#2b1f40', roughness: 0.9 })
    );
    rug.position.y = 0.04;
    rug.receiveShadow = true;
    apron.add(rug);

    const trimMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.55,
      roughness: 0.35,
    });
    this.lampMats.push(trimMat);

    [-1.08, 1.08].forEach((tz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.05, 0.1), trimMat);
      strip.position.set(0, 0.085, tz);
      apron.add(strip);
    });

    [-2.1, -0.7, 0.7, 2.1].forEach((sx) => {
      const stone = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.72), m.cream);
      stone.position.set(sx, 0.075, 0);
      stone.receiveShadow = true;
      apron.add(stone);
    });

    this.root.add(apron);
  }

  _buildLanternPost() {
    const m = this.materials;
    const post = new THREE.Group();
    post.position.set(-7.55, 0, -1.15);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 3.8, 8), m.terracotta);
    pole.position.y = 1.9;
    pole.castShadow = true;
    post.add(pole);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fff4c4',
      emissive: '#ffaa33',
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    this.lampMats.push(bulbMat);
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.62), bulbMat);
    lantern.position.y = 4.15;
    post.add(lantern);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.44, 4), m.metalDark);
    cap.position.y = 4.72;
    cap.rotation.y = Math.PI * 0.25;
    post.add(cap);

    this.root.add(post);
  }

  getActiveSlide() {
    return this.slides[this.activeIndex];
  }

  _replaceEmissiveMat(oldMat, newMat) {
    if (oldMat && oldMat !== this.materials.cream && oldMat !== this.materials.metalDark) {
      const idx = this.emissiveMats.indexOf(oldMat);
      if (idx !== -1) this.emissiveMats.splice(idx, 1);
      oldMat.map?.dispose?.();
      oldMat.dispose?.();
    }
    this.emissiveMats.push(newMat);
    return newMat;
  }

  applySlide(index, animate = true) {
    const len = this.slides.length;
    this.activeIndex = ((index % len) + len) % len;
    const slide = this.slides[this.activeIndex];

    // Swap header plank title
    const hMat = createHeaderTexture(slide.title, slide.headerColor || this.station.color || '#c85848');
    this.headerMesh.material[4] = this._replaceEmissiveMat(this.headerMesh.material[4], hMat);

    // Swap ribbon banner
    const rMat = createRibbonTexture(slide.ribbon || this.station.label, slide.ribbonColor || '#7c3aed');
    this.ribbonMesh.material = this._replaceEmissiveMat(this.ribbonMesh.material, rMat);

    // Swap high-contrast center display screen (supports smooth GPU vertical scrolling!)
    const sMat = createSlideScreenMaterial(slide);
    this.screenMesh.material = this._replaceEmissiveMat(this.screenMesh.material, sMat);
    this.scrollNorm = 0;
    this.isScrollable = Boolean(sMat.userData?.scrollable);
    this._applyScrollOffset();

    // Refresh active highlight on hanging thumbnails
    for (const tm of this.thumbMeshes) {
      const isActive = tm.index === this.activeIndex;
      const thumbMat = createThumbnailMaterial(this.slides[tm.index], isActive);
      tm.card.material[4] = this._replaceEmissiveMat(tm.card.material[4], thumbMat);
      tm.group.position.z = isActive ? 0.34 : 0;
    }

    if (animate) this.flipAnim = 1;
  }

  _applyScrollOffset() {
    const tex = this.screenMesh.material?.map;
    if (!tex || !this.isScrollable) return;
    const ry = tex.repeat.y;
    const offset = (1 - ry) * (1 - this.scrollNorm);
    tex.offset.y = Math.max(0, Math.min(1 - ry, offset));
  }

  /**
   * Scroll inside the current 3D slide when it has overflow content.
   * Returns true if scroll was consumed inside the slide, false if caller should switch slides.
   */
  scrollSlide(deltaY) {
    if (!this.isScrollable) return false;
    const prev = this.scrollNorm;
    const step = deltaY > 0 ? 0.22 : -0.22;
    this.scrollNorm = Math.max(0, Math.min(1, this.scrollNorm + step));
    this._applyScrollOffset();
    return Math.abs(this.scrollNorm - prev) > 0.001;
  }

  stepSlide(dir) {
    if (this.slides.length <= 1) return false;
    if (dir < 0) this.arrowPulseL = 1;
    else this.arrowPulseR = 1;
    this.applySlide(this.activeIndex + dir, true);
    return true;
  }

  /** Returns ideal world-space camera pose framing spaced header, chalkboard, arrows & side rack cleanly */
  getCameraFocusPose() {
    const target = new THREE.Vector3(0.0, 3.35, 0.2);
    const camPos = new THREE.Vector3(0.0, 4.05, 17.8);
    this.root.updateMatrixWorld(true);
    return {
      position: camPos.applyMatrix4(this.root.matrixWorld),
      target: target.applyMatrix4(this.root.matrixWorld),
    };
  }

  update(dt, elapsed, nightFactor) {
    // Gentle flickering candle & swaying Newton's cradle
    if (this.candleFlame) {
      const s = 0.88 + Math.sin(elapsed * 16) * 0.14;
      this.candleFlame.scale.set(1, s, 1);
    }
    if (this.candleLight) {
      this.candleLight.intensity = (1.6 + nightFactor * 3.8) + Math.sin(elapsed * 14) * 0.35;
    }
    if (this.cradleBalls.length === 4) {
      const swing = Math.sin(elapsed * 4.2);
      this.cradleBalls[0].pivot.rotation.z = swing < 0 ? swing * 0.52 : 0;
      this.cradleBalls[3].pivot.rotation.z = swing > 0 ? swing * 0.52 : 0;
    }

    // Spring arrow click feedback (arrows are only built for multi-slide stages)
    if (this.arrowPulseL > 0) this.arrowPulseL = Math.max(0, this.arrowPulseL - dt * 5);
    if (this.arrowPulseR > 0) this.arrowPulseR = Math.max(0, this.arrowPulseR - dt * 5);
    if (this.leftArrow) this.leftArrow.scale.setScalar(1 + this.arrowPulseL * 0.18);
    if (this.rightArrow) this.rightArrow.scale.setScalar(1 + this.arrowPulseR * 0.18);

    // Subtle crisp screen pop when changing slides
    if (this.flipAnim > 0) {
      this.flipAnim = Math.max(0, this.flipAnim - dt * 5.2);
      const pop = 1 - Math.sin(this.flipAnim * Math.PI) * 0.04;
      this.screenMesh.scale.set(pop, pop, 1);
    }

    // Night mode glow balance (bright enough to read clearly in both Day and Night)
    const glow = 0.34 + nightFactor * 0.36;
    for (const mat of this.emissiveMats) mat.emissiveIntensity = glow;
    for (const mat of this.lampMats) mat.emissiveIntensity = 0.7 + nightFactor * 1.8;
  }
}
