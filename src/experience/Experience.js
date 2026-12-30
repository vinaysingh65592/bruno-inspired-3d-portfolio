import * as THREE from 'three';
import { PORTFOLIO } from '../config/portfolio.js';
import { Sizes } from './Sizes.js';
import { Time } from './Time.js';
import { Camera } from './Camera.js';
import { Renderer } from './Renderer.js';
import { Input } from './Input.js';
import { AudioEngine } from './Audio.js';
import { Physics } from './Physics.js';
import { createMaterials } from './world/Materials.js';
import { Lighting } from './world/Lighting.js';
import { Environment } from './world/Environment.js';
import { BuggyVisual } from './world/Buggy.js';
import { Zones } from './world/Zones.js';
import { Particles } from './world/Particles.js';
import { HUD } from '../ui/HUD.js';

export class Experience {
  constructor(canvas, uiRoot) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();

    this.sizes = new Sizes();
    this.time = new Time();
    this.camera = new Camera(this.sizes);
    this.renderer = new Renderer(canvas, this.sizes, this.scene, this.camera);
    this.input = new Input();
    this.audio = new AudioEngine();

    this.materials = createMaterials();
    this.lighting = new Lighting(this.scene);
    this.environment = new Environment(this.scene, this.materials);
    this.particles = new Particles(this.scene);

    this.physics = new Physics((strength) => {
      const norm = Math.min(strength / 10, 1.3);
      this.audio.playImpact(norm);
      if (strength > 5.5) this.camera.addShake(norm * 0.25);
    });

    this.buggy = new BuggyVisual(this.scene, this.materials);
    this.zones = new Zones(this.scene, this.materials, this.physics);

    this.goals = 0;
    this.dustTimer = 0;
    this.skidTimer = 0;
    this.hornPulse = 0;
    this.activeZone = null;
    this.started = false;

    this.hud = new HUD(uiRoot, {
      onStart: () => {
        this.started = true;
        this.camera.introDone = true;
        this.audio.unlock();
        this.audio.playHorn();
        this.hornPulse = 1;
      },
      onGoZone: (key) => {
        const z = PORTFOLIO.zones[key];
        if (!z) return;
        this.started = true;
        this.camera.introDone = true;
        this.audio.unlock();
        this.physics.teleport(z.x, z.z, z.rotY || 0);
        this.audio.playReset();
        this.hud.showToast(`Arrived at ${z.label}`);
      },
      onTeleport: (x, z) => {
        this.started = true;
        this.camera.introDone = true;
        this.audio.unlock();
        this.physics.teleport(x, z, 0);
        this.audio.playReset();
      },
      onCycleCamera: () => {
        const mode = this.camera.cycleMode();
        this.hud.setCameraLabel(mode);
        this.hud.showToast(`Camera: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`);
      },
      onToggleSound: () => {
        this.audio.unlock();
        const enabled = this.audio.toggle();
        this.hud.setSoundLabel(enabled);
      },
      onReset: (toPlaza = false) => {
        this.audio.unlock();
        if (toPlaza) {
          this.physics.teleport(0, 22, 0);
          this.hud.showToast('Respawned at Plaza');
        } else {
          this.physics.uprightInPlace();
        }
        this.audio.playReset();
      },
      onInteract: () => this._triggerZoneAction(),
      onModalToggle: (isOpen, project) => {
        this.input.setBlocked(isOpen);
        if (isOpen && project) {
          // Glide camera softly toward the selected 3D billboard in the background!
          const p = project.position;
          const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            project.rotationY
          );
          const target = new THREE.Vector3(p.x, 3.0, p.z);
          const camPos = target.clone().addScaledVector(forward, 11).add(new THREE.Vector3(0, 2.2, 0));
          this.camera.setFocus(camPos, target);
        } else if (!isOpen) {
          this.camera.setFocus(null, null);
        }
      },
      onTouchStick: (active, x, y) => {
        if (!this.started) {
          this.started = true;
          this.camera.introDone = true;
          this.hud.dismissWelcome();
        }
        this.audio.unlock();
        this.input.touch.active = active;
        this.input.touch.x = x;
        this.input.touch.y = y;
      },
      onTouchAction: (name, pressed) => {
        this.audio.unlock();
        this.input.touch[name] = pressed;
      },
    });

    this._bindShortcuts();
    this.sizes.onResize(() => {
      this.camera.resize();
      this.renderer.resize();
    });

    this._raf = null;
    this._loop = () => {
      this.time.tick();
      this._raf = requestAnimationFrame(this._loop);
    };
    this.time.onTick((dt, elapsed) => this._update(dt, elapsed));
    this._loop();
  }

  _bindShortcuts() {
    this.input.onAction('interact', () => {
      if (!this.started) {
        this.started = true;
        this.camera.introDone = true;
        this.hud.dismissWelcome();
        this.audio.unlock();
        return;
      }
      this._triggerZoneAction();
    });

    this.input.onAction('escape', () => {
      if (this.hud.isModalOpen()) this.hud.closeModal();
    });

    this.input.onAction('reset', (shift) => {
      this.audio.unlock();
      if (shift) this.physics.teleport(0, 22, 0);
      else this.physics.uprightInPlace();
      this.audio.playReset();
    });

    this.input.onAction('camera', () => {
      const mode = this.camera.cycleMode();
      this.hud.setCameraLabel(mode);
      this.hud.showToast(`Camera: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`);
    });

    this.input.onAction('horn', () => {
      this.audio.unlock();
      this.audio.playHorn();
      this.hornPulse = 1;
    });

    this.input.onAction('mute', () => {
      const enabled = this.audio.toggle();
      this.hud.setSoundLabel(enabled);
    });

    this.input.onAction('modalNext', () => this.hud.stepProject(1));
    this.input.onAction('modalPrev', () => this.hud.stepProject(-1));

    // Clicking or driving right away dismisses the intro card seamlessly
    window.addEventListener('keydown', (e) => {
      if (
        !this.started &&
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          e.code
        )
      ) {
        this.started = true;
        this.camera.introDone = true;
        this.hud.dismissWelcome();
        this.audio.unlock();
      }
    });
  }

  _triggerZoneAction() {
    if (!this.activeZone) return;
    this.audio.unlock();
    const z = this.activeZone;
    if (z.type === 'project') {
      this.audio.playChime(1.0);
      this.hud.openProjectModal(z.project.id);
    } else if (z.type === 'about') {
      this.audio.playChime(1.12);
      this.hud.openAboutModal();
    } else if (z.type === 'contact') {
      this.audio.playChime(0.92);
      this.hud.openContactModal();
    } else if (z.type === 'resetPins') {
      this.zones.resetBowlingPins();
      this.audio.playReset();
      this.hud.showToast('Bowling pins reset!');
    }
  }

  _update(dt, elapsed) {
    const state = this.input.getState();
    this.physics.applyControls(state);
    const wheelTransforms = this.physics.step(dt);

    const cp = this.physics.chassisBody.position;
    const cq = this.physics.chassisBody.quaternion;
    const cv = this.physics.chassisBody.velocity;
    const { speed, forwardSign } = this.physics.getSpeedAndSign();

    if (this.hornPulse > 0) this.hornPulse = Math.max(0, this.hornPulse - dt * 2.2);

    this.buggy.sync(
      cp,
      cq,
      wheelTransforms,
      { ...state, speed, forwardSign },
      elapsed,
      this.hornPulse
    );

    const buggyPos = new THREE.Vector3(cp.x, cp.y, cp.z);
    const buggyQuat = new THREE.Quaternion(cq.x, cq.y, cq.z, cq.w);

    // Emit playful tire dust puffs & drift skid marks
    this.dustTimer += dt;
    this.skidTimer += dt;
    if (speed > 2.2 && this.dustTimer > (state.boost ? 0.035 : 0.068)) {
      this.dustTimer = 0;
      const rearL = wheelTransforms[2]?.position;
      const rearR = wheelTransforms[3]?.position;
      const col = state.boost ? '#ffd285' : '#f1dfc2';
      if (rearL && rearL.y < 0.72) this.particles.spawnDust(rearL.x, rearL.y - 0.16, rearL.z, col, state.boost ? 0.95 : 0.7);
      if (rearR && rearR.y < 0.72) this.particles.spawnDust(rearR.x, rearR.y - 0.16, rearR.z, col, state.boost ? 0.95 : 0.7);
    }

    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(buggyQuat);
    const yaw = Math.atan2(-fwd.x, -fwd.z);

    if (state.brake && speed > 4.5 && this.skidTimer > 0.045) {
      this.skidTimer = 0;
      const rearL = wheelTransforms[2]?.position;
      const rearR = wheelTransforms[3]?.position;
      if (rearL && rearL.y < 0.72) this.particles.spawnSkid(rearL.x, rearL.z, yaw);
      if (rearR && rearR.y < 0.72) this.particles.spawnSkid(rearR.x, rearR.z, yaw);
    }

    // Update world systems
    this.environment.update(dt, elapsed);
    this.particles.update(dt, elapsed);
    this.lighting.update(buggyPos);

    const nearestZone = this.zones.update(dt, elapsed, buggyPos, (eventType, pos) => {
      if (eventType === 'boostRing') {
        this.physics.boostPulse(13.5);
        this.audio.playChime(1.25);
        this.particles.burstConfetti(pos, 18);
        this.hud.showToast('Boost Ring!');
      } else if (eventType === 'goal') {
        this.goals += 1;
        this.audio.playCelebration();
        this.particles.burstConfetti(pos, 56);
        this.hud.showToast(`GOAL! (${this.goals})`);
      } else if (eventType === 'strike') {
        this.audio.playCelebration();
        this.particles.burstConfetti(pos, 48);
        this.hud.showToast('STRIKE! Hit green pad to reset');
      }
    });

    this.activeZone = nearestZone;
    this.hud.updatePrompt(nearestZone);
    this.hud.updateStats(speed, this.goals);
    this.hud.renderMinimap(buggyPos, yaw);

    if (this.started) {
      this.audio.updateEngine(speed, state.throttle, state.boost && state.throttle > 0.1);
    }

    this.camera.update(dt, buggyPos, buggyQuat, cv, speed, state.boost, elapsed);
    this.renderer.render();
  }

  dispose() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this.sizes.dispose();
    this.input.dispose();
    this.audio.dispose();
    this.renderer.dispose();
  }
}
