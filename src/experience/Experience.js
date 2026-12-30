import * as THREE from 'three';
import { loadPortfolioData } from '../config/storage.js';
import { Sizes } from './Sizes.js';
import { Time } from './Time.js';
import { Camera } from './Camera.js';
import { Renderer } from './Renderer.js';
import { Input } from './Input.js';
import { AudioEngine } from './Audio.js';
import { Physics } from './Physics.js';
import { createMaterials } from './world/Materials.js';
import { Lighting } from './world/Lighting.js';
import { BuggyVisual } from './world/Buggy.js';
import { TrackWorld } from './world/TrackWorld.js';
import { Particles } from './world/Particles.js';
import { HUD } from '../ui/HUD.js';

export class Experience {
  constructor(canvas, uiRoot) {
    this.data = loadPortfolioData();
    this.canvas = canvas;
    this.scene = new THREE.Scene();

    this.sizes = new Sizes();
    this.time = new Time();
    this.camera = new Camera(this.sizes);
    this.renderer = new Renderer(canvas, this.sizes, this.scene, this.camera);
    this.input = new Input();
    this.audio = new AudioEngine();

    this.materials = createMaterials();
    this.lighting = new Lighting(
      this.scene,
      this.renderer,
      this.data.trackSettings.defaultTheme || 'day'
    );
    this.particles = new Particles(this.scene);

    this.physics = new Physics((strength, body, pos) => {
      const norm = Math.min(strength / 9.5, 1.35);
      this.audio.playImpact(norm);
      if (strength > 5.0) this.camera.addShake(norm * 0.22);

      // Burst wood splinters when hitting destructible crates firmly
      if (strength > 4.2 && body) {
        const hitBox = this.physics.destructibleBoxes.find((d) => d.body === body);
        if (hitBox) {
          this.particles.burst(pos, 16, true);
        }
      }
    });

    this.buggy = new BuggyVisual(this.scene, this.materials);
    this.world = new TrackWorld(this.scene, this.materials, this.physics, this.data);

    // Position buggy at Start Plaza facing straight down the circuit toward Skills Arena
    const startSt = this.world.stations.find((s) => s.id === 'start');
    if (startSt) {
      this.physics.teleport(startSt.spawnX, startSt.spawnZ, startSt.spawnRotY);
    }

    this.activeStageId = null;
    this.started = false;
    this.hornPulse = 0;
    this.dustTimer = 0;
    this.skidTimer = 0;
    this.activeStation = null;
    this.dismissedStationId = null;
    this.stopHoldTimer = 0;

    this.hud = new HUD(
      uiRoot,
      this.data,
      {
        curve: this.world.curve,
        stations: this.world.stations,
        skillBillboards: this.world.skillBillboards,
      },
      {
        onStart: () => {
          this.started = true;
          this.camera.introDone = true;
          this.audio.unlock();
          this.audio.playHorn();
          this.hornPulse = 1;
        },
        onGoStation: (stationId) => {
          const st = this.world.stations.find((s) => s.id === stationId);
          if (!st) return;
          this.started = true;
          this.camera.introDone = true;
          this.audio.unlock();
          this.physics.teleport(st.spawnX, st.spawnZ, st.spawnRotY);
          this._focusStage(st.id);
        },
        onTeleport: (x, z) => {
          this.started = true;
          this.camera.introDone = true;
          this.audio.unlock();
          this._exitStage();
          this.physics.teleport(x, z, 0);
          this.audio.playReset();
        },
        onToggleTheme: () => {
          const next = this.lighting.isNight() ? 'day' : 'night';
          this.lighting.setMode(next);
          this.hud.setNightMode(next === 'night');
          this.hud.showToast(next === 'night' ? 'Night Mode — Headlights ON' : 'Day Mode');
        },
        onCycleCamera: () => {
          this._exitStage();
          const mode = this.camera.cycleMode();
          this.hud.setCameraLabel(mode);
          this.hud.showToast(`Camera: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`);
        },
        onToggleSound: () => {
          this.audio.unlock();
          const enabled = this.audio.toggle();
          this.hud.setSoundLabel(enabled);
        },
        onReset: (toStart = false) => {
          this.audio.unlock();
          this._exitStage();
          if (toStart && startSt) {
            this.physics.teleport(startSt.spawnX, startSt.spawnZ, startSt.spawnRotY);
            this.hud.showToast('Back at Start Plaza');
          } else {
            this.physics.uprightInPlace();
          }
          this.audio.playReset();
        },
        onInteract: () => {
          if (this.activeStation) this._focusStage(this.activeStation.id);
        },
        onStagePrev: () => this._stepStage(-1),
        onStageNext: () => this._stepStage(1),
        onStageOpenLink: () => this._openActiveSlideLink(),
        onGetResume: () => this._openResume(),
        onStageExit: () => this._exitStage(),
        onHorn: () => {
          this.audio.unlock();
          this.audio.playHorn();
          this.hornPulse = 1;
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
      }
    );

    this.hud.setCameraLabel(this.camera.mode);
    this._bindShortcuts();
    this._bindStageInteractions();

    this.sizes.onResize(() => {
      this.camera.resize();
      this.renderer.resize();
    });

    // Reload live if /admin updates localStorage in another tab
    this._onStorage = (e) => {
      if (e.key && e.key.includes('vinay_circuit_portfolio')) {
        window.location.reload();
      }
    };
    window.addEventListener('storage', this._onStorage);

    this._raf = null;
    this._loop = () => {
      this.time.tick();
      this._raf = requestAnimationFrame(this._loop);
    };
    this.time.onTick((dt, elapsed) => this._update(dt, elapsed));
    this._loop();
  }

  _focusStage(stationId) {
    const stage = this.world.stages.get(stationId);
    const st = this.world.stations.find((s) => s.id === stationId);
    if (!stage || !st) return;

    this.activeStageId = stationId;
    this.input.setBlocked(true);
    const pose = stage.getCameraFocusPose();
    this.camera.setFocus(pose.position, pose.target);
    this.audio.playArrivalChime();
    this.hud.setStageBar(st, stage);
  }

  _exitStage() {
    if (!this.activeStageId) return;
    this.dismissedStationId = this.activeStageId;
    this.activeStageId = null;
    this.input.setBlocked(false);
    this.camera.setFocus(null, null);
    this.hud.setStageBar(null, null);
  }

  _openResume() {
    const { intro, profile, skills, projects, experience, honors = [], education } = this.data;
    if (profile.resumeUrl) {
      window.open(profile.resumeUrl, '_blank', 'noreferrer');
      return;
    }
    // Generate a crisp printable HTML resume straight from live portfolio data (zero broken 404s!)
    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(profile.name)} — Resume</title>
<style>body{font-family:system-ui,sans-serif;max-width:780px;margin:32px auto;padding:0 20px;color:#1e1916;line-height:1.5}
h1{margin:0;font-size:28px}h2{border-bottom:2px solid #d9633a;padding-bottom:4px;margin-top:22px;font-size:16px;text-transform:uppercase;letter-spacing:.05em}
.meta{color:#5a4a42;font-size:14px;margin:4px 0 14px}.chip{display:inline-block;background:#f4ece2;padding:3px 9px;border-radius:99px;margin:3px;font-size:12px;font-weight:600}
ul{margin:6px 0 10px 18px}.item{margin-bottom:12px}.print{margin-top:18px;padding:9px 18px;background:#d9633a;color:#fff;border:0;border-radius:99px;cursor:pointer;font-weight:700}
@media print{.print{display:none}}</style></head><body>
<h1>${esc(profile.name)}</h1>
<div class="meta">Phone: ${esc(profile.phone)} · Email: ${esc(profile.email)} · ${esc(profile.location)} · ${esc(profile.linkedin)}</div>
<h2>Career Objective</h2><p>${esc(intro.careerObjective)}</p>
<h2>Skills</h2><div>${skills.map((s) => `<span class="chip">${esc(s.name)}</span>`).join('')}</div>
<h2>Education</h2>${education.map((e) => `<div class="item"><strong>${esc(e.degree)}</strong> — ${esc(e.institution)} (${esc(e.period)}) · <strong>${esc(e.score)}</strong></div>`).join('')}
<h2>Projects</h2>${projects.map((p) => `<div class="item"><strong>${esc(p.title)}${p.category ? ` — ${esc(p.category)}` : ''}</strong><br/><em>Tech Stack: ${esc(p.tech?.join(', '))}</em><p>${esc(p.description)}</p><ul>${(p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('')}</ul></div>`).join('')}
<h2>Training</h2>${experience.map((e) => `<div class="item"><strong>${esc(e.title)}</strong> — ${esc(e.org)} (${esc(e.period)})<p>${esc(e.description)}</p><ul>${(e.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('')}</ul></div>`).join('')}
${honors.length ? `<h2>Certifications & Achievements</h2>${honors.map((h) => `<div class="item"><strong>${esc(h.title)}</strong> (${esc(h.type)}) — ${esc(h.org)} (${esc(h.period)})<p>${esc(h.description)}</p></div>`).join('')}` : ''}
<button class="print" onclick="window.print()">Print / Save as PDF</button></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    this.hud.showToast('Opened printable resume!');
  }

  _stepStage(dir) {
    if (!this.activeStageId) return;
    const stage = this.world.stages.get(this.activeStageId);
    const st = this.world.stations.find((s) => s.id === this.activeStageId);
    if (!stage || !st) return;
    if (stage.stepSlide(dir)) {
      this.audio.playSlideClick();
      this.hud.setStageBar(st, stage);
    }
  }

  async _openActiveSlideLink() {
    if (!this.activeStageId) return;
    const stage = this.world.stages.get(this.activeStageId);
    const slide = stage?.getActiveSlide();
    if (!slide) return;
    if (slide.copyText) {
      try {
        await navigator.clipboard.writeText(slide.copyText);
        this.hud.showToast(`Copied ${slide.copyText}`);
      } catch {
        this.hud.showToast(slide.copyText);
      }
    }
    if (slide.url) {
      window.open(slide.url, slide.url.startsWith('mailto:') || slide.url.startsWith('tel:') ? '_self' : '_blank', 'noreferrer');
    }
  }

  _bindStageInteractions() {
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let wheelCooldown = 0;

    this._onPointerDown = (e) => { downX = e.clientX; downY = e.clientY; };

    this._onPointerMove = (e) => {
      if (!this.started) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera.instance);
      const hits = this.raycaster.intersectObjects(this.world.raycastTargets, false);
      this.canvas.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    };

    this._onPointerUp = (e) => {
      if (!this.started) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera.instance);
      const hits = this.raycaster.intersectObjects(this.world.raycastTargets, false);
      const hit = hits[0]?.object?.userData;
      if (!hit) return;

      this.audio.unlock();
      if (this.activeStageId && hit.stationId === this.activeStageId) {
        const stage = this.world.stages.get(this.activeStageId);
        const st = this.world.stations.find((s) => s.id === this.activeStageId);
        if (hit.action === 'prev') this._stepStage(-1);
        else if (hit.action === 'next') this._stepStage(1);
        else if (hit.action === 'slide' && stage && st) {
          stage.applySlide(hit.index, true);
          this.audio.playSlideClick();
          this.hud.setStageBar(st, stage);
        } else if (hit.action === 'exit') this._exitStage();
        else if (hit.action === 'screen') this._openActiveSlideLink();
      } else if (hit.stationId) {
        this._focusStage(hit.stationId);
      }
    };

    this._onWheel = (e) => {
      if (!this.activeStageId) return;
      e.preventDefault();
      const stage = this.world.stages.get(this.activeStageId);
      // Scroll vertically inside overflow slides first; otherwise switch slides smoothly!
      if (stage?.scrollSlide(e.deltaY)) return;
      const now = performance.now();
      if (now < wheelCooldown) return;
      wheelCooldown = now + 220;
      this._stepStage(e.deltaY > 0 ? 1 : -1);
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
  }

  _bindShortcuts() {
    this.input.onAction('driveKey', () => {
      if (!this.started) {
        this.started = true;
        this.camera.introDone = true;
        this.hud.dismissWelcome();
        this.audio.unlock();
      }
    });

    this.input.onAction('interact', () => {
      if (!this.started) {
        this.started = true;
        this.camera.introDone = true;
        this.hud.dismissWelcome();
        this.audio.unlock();
        return;
      }
      if (this.activeStageId) {
        this._openActiveSlideLink();
      } else if (this.activeStation) {
        this.audio.unlock();
        this._focusStage(this.activeStation.id);
      }
    });

    this.input.onAction('escape', () => {
      if (this.activeStageId) this._exitStage();
    });

    this.input.onAction('reset', (shift) => {
      this.audio.unlock();
      this._exitStage();
      const startSt = this.world.stations.find((s) => s.id === 'start');
      if (shift && startSt) {
        this.physics.teleport(startSt.spawnX, startSt.spawnZ, startSt.spawnRotY);
        this.hud.showToast('Respawned at Start Plaza');
      } else {
        this.physics.uprightInPlace();
      }
      this.audio.playReset();
    });

    this.input.onAction('camera', () => {
      this._exitStage();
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

    this.input.onAction('theme', () => {
      const next = this.lighting.isNight() ? 'day' : 'night';
      this.lighting.setMode(next);
      this.hud.setNightMode(next === 'night');
      this.hud.showToast(next === 'night' ? 'Night Mode — Headlights ON' : 'Day Mode');
    });

    this.input.onAction('slideNext', () => this._stepStage(1));
    this.input.onAction('slidePrev', () => this._stepStage(-1));
  }

  _update(dt, elapsed) {
    const state = this.input.getState();
    this.physics.applyControls(state, dt);
    const wheelTransforms = this.physics.step(dt);

    const cp = this.physics.chassisBody.position;
    const cq = this.physics.chassisBody.quaternion;
    const cv = this.physics.chassisBody.velocity;
    const { speed, forwardSign } = this.physics.getSpeedAndSign();

    if (this.hornPulse > 0) this.hornPulse = Math.max(0, this.hornPulse - dt * 2.2);

    const buggyPos = new THREE.Vector3(cp.x, cp.y, cp.z);
    const buggyQuat = new THREE.Quaternion(cq.x, cq.y, cq.z, cq.w);

    const nightFactor = this.lighting.update(dt, buggyPos);

    this.buggy.sync(
      cp,
      cq,
      wheelTransforms,
      { ...state, speed, forwardSign, isBoosting: this.physics.isBoosting },
      elapsed,
      nightFactor,
      this.hornPulse
    );

    // Dust puffs & handbrake drift skids
    this.dustTimer += dt;
    this.skidTimer += dt;
    if (speed > 2.2 && this.dustTimer > (this.physics.isBoosting ? 0.032 : 0.065)) {
      this.dustTimer = 0;
      const rearL = wheelTransforms[2]?.position;
      const rearR = wheelTransforms[3]?.position;
      const col = this.physics.isBoosting ? '#ffd285' : '#f1dfc2';
      if (rearL && rearL.y < 0.72) this.particles.spawnDust(rearL.x, rearL.y - 0.16, rearL.z, col, this.physics.isBoosting ? 0.95 : 0.68);
      if (rearR && rearR.y < 0.72) this.particles.spawnDust(rearR.x, rearR.y - 0.16, rearR.z, col, this.physics.isBoosting ? 0.95 : 0.68);
    }

    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(buggyQuat);
    const yaw = Math.atan2(-fwd.x, -fwd.z);

    if (state.brake && speed > 4.2 && this.skidTimer > 0.04) {
      this.skidTimer = 0;
      const rearL = wheelTransforms[2]?.position;
      const rearR = wheelTransforms[3]?.position;
      if (rearL && rearL.y < 0.72) this.particles.spawnSkid(rearL.x, rearL.z, yaw);
      if (rearR && rearR.y < 0.72) this.particles.spawnSkid(rearR.x, rearR.z, yaw);
    }

    this.particles.update(dt, elapsed);

    const nearestStation = this.world.update(dt, elapsed, buggyPos, nightFactor, (type, payload) => {
      if (type === 'skill') {
        this.audio.playSkillChime(payload.index);
        this.hud.showToast(`Skill ${payload.index + 1}/${this.data.skills.length}: ${payload.skill.name}`);
      } else if (type === 'boostRing') {
        this.physics.boostPulse(13.5);
        this.audio.playArrivalChime();
        this.particles.burst(payload, 24, false);
        this.hud.showToast('Jump Boost!');
      }
    });

    // Clear dismissed cooldown once player leaves that station's ring
    if (!nearestStation || nearestStation.id !== this.dismissedStationId) {
      if (!nearestStation) this.dismissedStationId = null;
    }

    // Smoothly zoom right onto the station's physical 3D wooden stage when stopping inside its ring
    if (
      this.started &&
      nearestStation &&
      !this.activeStageId &&
      this.data.trackSettings.autoOpenDrawer &&
      nearestStation.id !== this.dismissedStationId &&
      speed < 2.4
    ) {
      this.stopHoldTimer += dt;
      if (this.stopHoldTimer > 0.45) {
        this.stopHoldTimer = 0;
        this._focusStage(nearestStation.id);
      }
    } else {
      this.stopHoldTimer = 0;
    }

    this.activeStation = nearestStation;
    this.hud.updatePrompt(this.activeStageId ? null : nearestStation);
    this.hud.updateTelemetry(speed, this.physics.nitro, this.world.discoveredSkills.size);
    this.hud.renderMinimap(buggyPos, yaw, this.world.discoveredSkills, this.lighting.isNight());

    if (this.started) {
      this.audio.updateEngine(speed, state.throttle, this.physics.isBoosting);
    }

    this.camera.update(dt, buggyPos, buggyQuat, cv, speed, this.physics.isBoosting, elapsed);
    this.renderer.render();
  }

  dispose() {
    if (this._raf) cancelAnimationFrame(this._raf);
    window.removeEventListener('storage', this._onStorage);
    if (this._onPointerDown) this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    if (this._onPointerMove) this.canvas.removeEventListener('pointermove', this._onPointerMove);
    if (this._onPointerUp) this.canvas.removeEventListener('pointerup', this._onPointerUp);
    if (this._onWheel) this.canvas.removeEventListener('wheel', this._onWheel);
    this.sizes.dispose();
    this.input.dispose();
    this.audio.dispose();
    this.renderer.dispose();
  }
}
