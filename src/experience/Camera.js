import * as THREE from 'three';

export class Camera {
  constructor(sizes) {
    this.sizes = sizes;
    this.modes = ['diorama', 'chase', 'overview'];
    this.modeIndex = 0;

    // Wide near/far range so nothing ever clips or vanishes when zooming or backing away
    this.instance = new THREE.PerspectiveCamera(
      42,
      this.sizes.width / this.sizes.height,
      0.5,
      1200
    );

    this.currentPos = new THREE.Vector3(0, 16, 56);
    this.currentTarget = new THREE.Vector3(2, 1.5, 34);
    this.instance.position.copy(this.currentPos);
    this.instance.lookAt(this.currentTarget);

    this.focusOverride = null;
    this.shakeAmount = 0;
    this.introDone = false;

    this._desiredPos = new THREE.Vector3();
    this._desiredTarget = new THREE.Vector3();
    this._forwardVec = new THREE.Vector3();
    this._velVec = new THREE.Vector3();
  }

  get mode() {
    return this.modes[this.modeIndex];
  }

  cycleMode() {
    this.modeIndex = (this.modeIndex + 1) % this.modes.length;
    return this.mode;
  }

  setMode(name) {
    const idx = this.modes.indexOf(name);
    if (idx !== -1) this.modeIndex = idx;
  }

  setFocus(position, target) {
    if (!position || !target) {
      this.focusOverride = null;
      return;
    }
    this.focusOverride = {
      position: position.clone(),
      target: target.clone(),
    };
  }

  addShake(amount) {
    this.shakeAmount = Math.min(this.shakeAmount + amount, 0.55);
  }

  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;
    this.instance.updateProjectionMatrix();
  }

  update(dt, buggyPos, buggyQuat, buggyVel, speed, boosting, elapsed) {
    if (this.focusOverride) {
      this._desiredPos.copy(this.focusOverride.position);
      this._desiredTarget.copy(this.focusOverride.target);
    } else if (!this.introDone) {
      // Sweeping elevated diorama vista behind Start Plaza
      const sway = Math.sin(elapsed * 0.28) * 6;
      this._desiredPos.set(buggyPos.x - 10 + sway, buggyPos.y + 18, buggyPos.z + 25);
      this._desiredTarget.set(buggyPos.x + 8, buggyPos.y + 1.5, buggyPos.z - 8);
    } else {
      const mode = this.mode;
      this._velVec.set(buggyVel.x, 0, buggyVel.z);
      const speedNorm = Math.min(speed / 24, 1);

      if (mode === 'diorama') {
        const zoomOut = speedNorm * 5.0 + (boosting ? 2.6 : 0);
        const leadX = THREE.MathUtils.clamp(this._velVec.x * 0.34, -5.5, 5.5);
        const leadZ = THREE.MathUtils.clamp(this._velVec.z * 0.34, -5.5, 5.5);

        this._desiredTarget.set(
          buggyPos.x + leadX * 0.72,
          buggyPos.y + 0.9,
          buggyPos.z + leadZ * 0.72
        );
        this._desiredPos.set(
          buggyPos.x + 3.5 + leadX * 0.35,
          buggyPos.y + 15.5 + zoomOut * 0.7,
          buggyPos.z + 22.5 + zoomOut * 1.15
        );
      } else if (mode === 'chase') {
        this._forwardVec.set(0, 0, -1).applyQuaternion(buggyQuat);
        this._forwardVec.y = 0;
        if (this._forwardVec.lengthSq() > 0.001) this._forwardVec.normalize();

        const dist = 11.2 + speedNorm * 2.8 + (boosting ? 1.8 : 0);
        this._desiredTarget.set(
          buggyPos.x + this._forwardVec.x * 4.0,
          buggyPos.y + 1.6,
          buggyPos.z + this._forwardVec.z * 4.0
        );
        this._desiredPos.set(
          buggyPos.x - this._forwardVec.x * dist,
          buggyPos.y + 5.6 + speedNorm * 1.2,
          buggyPos.z - this._forwardVec.z * dist
        );
      } else {
        // High panoramic circuit view (well inside far = 1200!)
        this._desiredTarget.set(buggyPos.x * 0.25, 0.5, buggyPos.z * 0.25);
        this._desiredPos.set(buggyPos.x * 0.25 + 6, 62, buggyPos.z * 0.25 + 62);
      }
    }

    const smooth = this.focusOverride ? 4.4 : this.introDone ? 5.6 : 2.1;
    const t = 1 - Math.exp(-smooth * dt);
    this.currentPos.lerp(this._desiredPos, t);
    this.currentTarget.lerp(this._desiredTarget, t);

    let sx = 0;
    let sy = 0;
    if (this.shakeAmount > 0.004) {
      sx = (Math.random() - 0.5) * this.shakeAmount;
      sy = (Math.random() - 0.5) * this.shakeAmount;
      this.shakeAmount *= Math.exp(-10 * dt);
    } else {
      this.shakeAmount = 0;
    }

    this.instance.position.set(
      this.currentPos.x + sx,
      this.currentPos.y + sy,
      this.currentPos.z
    );
    this.instance.lookAt(this.currentTarget);

    const targetFov = this.focusOverride ? 38 : boosting && speed > 4 ? 48 : 42;
    if (Math.abs(this.instance.fov - targetFov) > 0.05) {
      this.instance.fov = THREE.MathUtils.lerp(this.instance.fov, targetFov, 1 - Math.exp(-5 * dt));
      this.instance.updateProjectionMatrix();
    }
  }
}
