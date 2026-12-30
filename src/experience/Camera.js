import * as THREE from 'three';

export class Camera {
  constructor(sizes) {
    this.sizes = sizes;
    this.modes = ['diorama', 'chase', 'overview'];
    this.modeIndex = 0;

    this.instance = new THREE.PerspectiveCamera(
      40,
      this.sizes.width / this.sizes.height,
      0.5,
      260
    );

    this.currentPos = new THREE.Vector3(6, 17, 41);
    this.currentTarget = new THREE.Vector3(0, 1.5, 16);
    this.instance.position.copy(this.currentPos);
    this.instance.lookAt(this.currentTarget);

    this.focusOverride = null;
    this.shakeAmount = 0;
    this.introProgress = 0;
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
    this.shakeAmount = Math.min(this.shakeAmount + amount, 0.7);
  }

  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;
    this.instance.updateProjectionMatrix();
  }

  update(dt, buggyPos, buggyQuat, buggyVel, speed, boosting, elapsed) {
    // Project focus zoom-in overrides follow camera smoothly
    if (this.focusOverride) {
      this._desiredPos.copy(this.focusOverride.position);
      this._desiredTarget.copy(this.focusOverride.target);
    } else if (!this.introDone) {
      // Gentle elevated showcase drift before the user hits Drive In
      const sway = Math.sin(elapsed * 0.35) * 3.5;
      this._desiredPos.set(buggyPos.x + 8 + sway, buggyPos.y + 13.5, buggyPos.z + 18.5);
      this._desiredTarget.set(buggyPos.x, buggyPos.y + 1.2, buggyPos.z - 9);
    } else {
      const mode = this.mode;
      this._velVec.set(buggyVel.x, 0, buggyVel.z);
      const speedNorm = Math.min(speed / 22, 1);

      if (mode === 'diorama') {
        // Iconic elevated sunlit 3/4 view — North stays up, East stays right
        const zoomOut = speedNorm * 4.5 + (boosting ? 2.4 : 0);
        const leadX = THREE.MathUtils.clamp(this._velVec.x * 0.28, -4.5, 4.5);
        const leadZ = THREE.MathUtils.clamp(this._velVec.z * 0.28, -4.5, 4.5);

        this._desiredTarget.set(
          buggyPos.x + leadX * 0.7,
          buggyPos.y + 0.9,
          buggyPos.z + leadZ * 0.7 - 1.2
        );
        this._desiredPos.set(
          buggyPos.x + 4.5 + leadX * 0.4,
          buggyPos.y + 14.5 + zoomOut * 0.65,
          buggyPos.z + 20.5 + zoomOut
        );
      } else if (mode === 'chase') {
        // Dynamic lower behind-the-buggy camera using local -Z forward
        this._forwardVec.set(0, 0, -1).applyQuaternion(buggyQuat);
        this._forwardVec.y = 0;
        if (this._forwardVec.lengthSq() > 0.001) this._forwardVec.normalize();

        const dist = 10.5 + speedNorm * 2.5 + (boosting ? 1.5 : 0);
        this._desiredTarget.set(
          buggyPos.x + this._forwardVec.x * 3.5,
          buggyPos.y + 1.6,
          buggyPos.z + this._forwardVec.z * 3.5
        );
        this._desiredPos.set(
          buggyPos.x - this._forwardVec.x * dist,
          buggyPos.y + 5.8 + speedNorm * 1.2,
          buggyPos.z - this._forwardVec.z * dist
        );
      } else {
        // Overview bird's-eye angle for admiring the full diorama
        this._desiredTarget.set(buggyPos.x * 0.45, 0.5, buggyPos.z * 0.45 - 2);
        this._desiredPos.set(buggyPos.x * 0.45 + 10, 42, buggyPos.z * 0.45 + 36);
      }
    }

    // Smooth exponential damping (frame-rate independent)
    const smooth = this.focusOverride ? 4.2 : this.introDone ? 5.2 : 2.2;
    const t = 1 - Math.exp(-smooth * dt);
    this.currentPos.lerp(this._desiredPos, t);
    this.currentTarget.lerp(this._desiredTarget, t);

    // Subtle impact screen shake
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

    // Slight dynamic FOV punch while boosting
    const targetFov = this.focusOverride ? 36 : boosting && speed > 4 ? 46 : 40;
    if (Math.abs(this.instance.fov - targetFov) > 0.05) {
      this.instance.fov = THREE.MathUtils.lerp(this.instance.fov, targetFov, 1 - Math.exp(-5 * dt));
      this.instance.updateProjectionMatrix();
    }
  }
}
