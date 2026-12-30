import { escapeHtml } from '../config/storage.js';
import { Minimap } from '../experience/world/Minimap.js';

/**
 * Responsive HUD, Start Plaza intro overlay, Day/Night styling,
 * proximity prompt, slide-in station drawer (Grid for Skills, Slideshows for
 * Projects / Experience / Education), speedometer + nitro bar, touch controls, and minimap.
 */
export class HUD {
  constructor(root, data, trackRefs, callbacks) {
    this.root = root;
    this.data = data;
    this.cb = callbacks;

    this.activeDrawerStation = null;
    this.slideIndex = 0;
    this.toastTimer = null;

    this._renderShell(trackRefs);
    this._bindEvents();

    this.minimap = new Minimap(
      this.minimapCanvas,
      trackRefs.curve,
      trackRefs.stations,
      trackRefs.skillBillboards,
      (x, z) => this.cb.onTeleport?.(x, z)
    );
  }

  _renderShell() {
    const { intro, profile, trackSettings } = this.data;
    const isNight = trackSettings.defaultTheme === 'night';
    if (isNight) this.root.classList.add('theme-night');

    this.root.innerHTML = `
      <div class="welcome-overlay" id="welcome-overlay">
        <div class="welcome-card">
          <div class="welcome-badge">${escapeHtml(intro.badge)}</div>
          <h1 class="welcome-title">${escapeHtml(intro.headline)}</h1>
          <p class="welcome-sub">${escapeHtml(intro.subheadline)}</p>
          <blockquote class="objective-box">${escapeHtml(intro.careerObjective)}</blockquote>
          <div class="intro-contacts">
            <a href="tel:${escapeHtml(profile.phone)}" class="contact-pill">📞 ${escapeHtml(profile.phone)}</a>
            <a href="mailto:${escapeHtml(profile.email)}" class="contact-pill">✉️ ${escapeHtml(profile.email)}</a>
            <a href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noreferrer" class="contact-pill">in LinkedIn</a>
          </div>
          <div class="welcome-actions">
            <button class="btn-primary" id="btn-drive-in" type="button">${escapeHtml(intro.ctaLabel)}</button>
          </div>
          <div class="welcome-keys">
            <span><kbd>WASD</kbd> / <kbd>Arrows</kbd> Drive</span>
            <span><kbd>Shift</kbd> Nitro</span>
            <span><kbd>Space</kbd> Drift</span>
            <span><kbd>H</kbd> Horn</span>
            <span><kbd>R</kbd> Reset</span>
          </div>
        </div>
      </div>

      <div class="hud-top">
        <div class="hud-left">
          <div class="brand-pill">
            <span class="brand-dot"></span>
            <div>
              <div class="brand-name">${escapeHtml(profile.name)}</div>
              <div class="brand-role">${escapeHtml(profile.role)}</div>
            </div>
          </div>
          <div class="telemetry-row">
            <div class="speedo-pill">
              <strong id="hud-speed">0</strong>
              <span>km/h</span>
              <div class="nitro-track" title="Nitro (Shift)">
                <div class="nitro-fill" id="hud-nitro"></div>
              </div>
            </div>
            <div class="stat-chip">Skills <strong id="hud-skills">0/${this.data.skills.length}</strong></div>
            <button class="pill-btn theme-btn" id="btn-theme" type="button" title="Toggle Day/Night (L)">
              ${isNight ? '☀ Day' : '🌙 Night'}
            </button>
          </div>
        </div>

        <nav class="hud-nav" aria-label="Resume stations">
          ${trackSettings.stations
            .map(
              (st) =>
                `<button class="pill-btn station-chip" data-station="${escapeHtml(st.id)}" type="button">
                  <span class="chip-num" style="background:${escapeHtml(st.color)}">${st.number}</span>
                  ${escapeHtml(st.shortLabel || st.label)}
                </button>`
            )
            .join('')}
          <button class="pill-btn" id="btn-camera" type="button" title="Cycle camera (C)">Cam</button>
          <button class="pill-btn" id="btn-sound" type="button" title="Toggle audio (M)">Sound</button>
          <button class="pill-btn" id="btn-respawn" type="button" title="Reset buggy (R)">Reset</button>
        </nav>
      </div>

      <div class="toast" id="toast"></div>

      <div class="hud-bottom">
        <button class="zone-prompt hidden" id="zone-prompt" type="button">
          <div class="zone-prompt-text">
            <span class="zone-prompt-title" id="prompt-title"></span>
            <span class="zone-prompt-sub" id="prompt-sub"></span>
          </div>
          <span class="zone-prompt-cta">Open (E)</span>
        </button>

        <div class="controls-bar">
          <span><kbd>WASD</kbd> Drive</span>
          <span><kbd>Shift</kbd> Nitro</span>
          <span><kbd>Space</kbd> Handbrake</span>
          <span><kbd>E</kbd> Open Stop</span>
          <span><kbd>L</kbd> Day/Night</span>
          <span><kbd>C</kbd> Camera</span>
          <span><kbd>H</kbd> Horn</span>
          <span><kbd>R</kbd> Reset</span>
        </div>
      </div>

      <div class="minimap-wrap" title="Click anywhere on map to jump">
        <canvas id="minimap-canvas" width="210" height="170"></canvas>
        <span class="minimap-hint">Click Map to Jump</span>
      </div>

      <div class="touch-controls">
        <div class="joystick-pad" id="joystick-pad">
          <div class="joystick-knob" id="joystick-knob"></div>
        </div>
        <div class="touch-actions">
          <button class="touch-btn nitro" id="touch-boost" type="button">NITRO</button>
          <button class="touch-btn brake" id="touch-brake" type="button">BRAKE</button>
          <button class="touch-btn horn" id="touch-horn" type="button">HORN</button>
        </div>
      </div>

      <div class="contact-form-overlay hidden" id="contact-form-overlay" aria-label="Contact Form">
        <form class="contact-form-card" id="contact-form">
          <h3>Contact</h3>
          <label>Name
            <input type="text" name="name" placeholder="Your name" required />
          </label>
          <label>Email
            <input type="email" name="email" placeholder="you@example.com" required />
          </label>
          <label>Message
            <textarea name="message" rows="4" placeholder="Write your message..." required></textarea>
          </label>
          <button type="submit" class="stage-btn accent" style="padding:11px 22px;font-size:14px;width:100%">Send Message</button>
          <div class="contact-form-status" id="contact-form-status"></div>
        </form>
      </div>

      <div class="stage-bar hidden" id="stage-bar" role="toolbar" aria-label="3D Stage Controls">
        <button class="stage-btn" id="stage-prev" type="button">← Prev</button>
        <div class="stage-info">
          <strong id="stage-bar-title"></strong>
          <span id="stage-bar-count"></span>
        </div>
        <button class="stage-btn" id="stage-next" type="button">Next →</button>
        <button class="stage-btn accent hidden" id="stage-resume" type="button">Get Resume ↓</button>
        <button class="stage-btn accent hidden" id="stage-open" type="button">Open ↗</button>
        <button class="stage-btn exit" id="stage-exit" type="button">Exit (ESC)</button>
      </div>
    `;

    this.welcomeOverlay = this.root.querySelector('#welcome-overlay');
    this.speedEl = this.root.querySelector('#hud-speed');
    this.nitroEl = this.root.querySelector('#hud-nitro');
    this.skillsEl = this.root.querySelector('#hud-skills');
    this.toastEl = this.root.querySelector('#toast');
    this.promptEl = this.root.querySelector('#zone-prompt');
    this.promptTitle = this.root.querySelector('#prompt-title');
    this.promptSub = this.root.querySelector('#prompt-sub');
    this.stageBar = this.root.querySelector('#stage-bar');
    this.stageBarTitle = this.root.querySelector('#stage-bar-title');
    this.stageBarCount = this.root.querySelector('#stage-bar-count');
    this.stageOpenBtn = this.root.querySelector('#stage-open');
    this.stageResumeBtn = this.root.querySelector('#stage-resume');
    this.contactFormOverlay = this.root.querySelector('#contact-form-overlay');
    this.contactForm = this.root.querySelector('#contact-form');
    this.contactFormStatus = this.root.querySelector('#contact-form-status');
    this.themeBtn = this.root.querySelector('#btn-theme');
    this.cameraBtn = this.root.querySelector('#btn-camera');
    this.soundBtn = this.root.querySelector('#btn-sound');
    this.minimapCanvas = this.root.querySelector('#minimap-canvas');
  }

  _bindEvents() {
    this.root.querySelector('#btn-drive-in').addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.dismissWelcome();
      this.cb.onStart?.();
    });

    this.root.querySelectorAll('[data-station]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.currentTarget.blur();
        this.dismissWelcome();
        this.cb.onGoStation?.(btn.dataset.station);
      });
    });

    this.themeBtn.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.cb.onToggleTheme?.();
    });

    this.cameraBtn.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.cb.onCycleCamera?.();
    });

    this.soundBtn.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.cb.onToggleSound?.();
    });

    this.root.querySelector('#btn-respawn').addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.cb.onReset?.(true);
    });

    this.promptEl.addEventListener('click', () => this.cb.onInteract?.());
    this.root.querySelector('#stage-prev').addEventListener('click', () => this.cb.onStagePrev?.());
    this.root.querySelector('#stage-next').addEventListener('click', () => this.cb.onStageNext?.());
    this.stageOpenBtn.addEventListener('click', () => this.cb.onStageOpenLink?.());
    this.stageResumeBtn.addEventListener('click', () => this.cb.onGetResume?.());
    this.root.querySelector('#stage-exit').addEventListener('click', () => this.cb.onStageExit?.());

    this.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const entry = {
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        message: String(fd.get('message') || '').trim(),
        sentAt: new Date().toISOString(),
      };
      try {
        const key = 'vinay_circuit_messages_v1';
        const prev = JSON.parse(window.localStorage.getItem(key) || '[]');
        prev.unshift(entry);
        window.localStorage.setItem(key, JSON.stringify(prev));
      } catch {
        // Ignore storage errors
      }
      e.target.reset();
      this.contactFormStatus.textContent = 'Message sent! Thank you for reaching out.';
      this.showToast('Message saved!');
    });

    this._bindTouchControls();
  }

  _bindTouchControls() {
    const pad = this.root.querySelector('#joystick-pad');
    const knob = this.root.querySelector('#joystick-knob');
    let touchId = null;

    const moveStick = (cx0, cy0) => {
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;
      let dx = cx0 - cx;
      let dy = cy0 - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.cb.onTouchStick?.(true, dx / maxR, dy / maxR);
    };

    pad.addEventListener('pointerdown', (e) => {
      touchId = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      moveStick(e.clientX, e.clientY);
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== touchId) return;
      moveStick(e.clientX, e.clientY);
    });
    const end = (e) => {
      if (e.pointerId !== touchId) return;
      touchId = null;
      knob.style.transform = 'translate(0, 0)';
      this.cb.onTouchStick?.(false, 0, 0);
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);

    const bindHold = (id, name) => {
      const el = this.root.querySelector(id);
      el.addEventListener('pointerdown', () => this.cb.onTouchAction?.(name, true));
      el.addEventListener('pointerup', () => this.cb.onTouchAction?.(name, false));
      el.addEventListener('pointercancel', () => this.cb.onTouchAction?.(name, false));
    };
    bindHold('#touch-boost', 'boost');
    bindHold('#touch-brake', 'brake');
    this.root.querySelector('#touch-horn').addEventListener('pointerdown', () => this.cb.onHorn?.());
  }

  dismissWelcome() {
    this.welcomeOverlay.classList.add('hidden');
  }

  setNightMode(isNight) {
    this.root.classList.toggle('theme-night', isNight);
    this.themeBtn.textContent = isNight ? '☀ Day' : '🌙 Night';
  }

  setCameraLabel(mode) {
    this.cameraBtn.textContent = `Cam: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`;
  }

  setSoundLabel(enabled) {
    this.soundBtn.textContent = enabled ? 'Sound On' : 'Muted';
  }

  updateTelemetry(speed, nitro, discoveredCount) {
    this.speedEl.textContent = `${Math.round(speed * 3.6)}`;
    this.nitroEl.style.width = `${Math.round(nitro)}%`;
    this.skillsEl.textContent = `${discoveredCount}/${this.data.skills.length}`;
  }

  updatePrompt(station) {
    if (!station || !this.stageBar.classList.contains('hidden')) {
      this.promptEl.classList.add('hidden');
      return;
    }
    this.promptTitle.textContent = `0${station.number} · ${station.label}`;
    this.promptSub.textContent = 'Parked in zone — press E or stop to focus 3D stage';
    this.promptEl.classList.remove('hidden');
  }

  setStageBar(station, stage) {
    const isFocused = Boolean(station && stage);
    this.root.classList.toggle('stage-focused', isFocused);
    this.stageBar.classList.toggle('hidden', !isFocused);
    if (!isFocused) {
      this.contactFormOverlay.classList.add('hidden');
      this.contactFormStatus.textContent = '';
      return;
    }

    const slide = stage.getActiveSlide();
    const isContactForm = slide?.kind === 'contactForm';
    this.contactFormOverlay.classList.toggle('hidden', !isContactForm);
    this.root.querySelector('#stage-prev').classList.toggle('hidden', stage.slides.length <= 1);
    this.root.querySelector('#stage-next').classList.toggle('hidden', stage.slides.length <= 1);

    this.stageBarTitle.textContent = slide?.title || station.label;
    this.stageBarCount.textContent = stage.slides.length > 1 ? `${stage.activeIndex + 1} / ${stage.slides.length}` : '';
    this.stageResumeBtn.classList.toggle('hidden', !station.showResumeButton);
    this.stageOpenBtn.classList.toggle('hidden', !(slide?.url || slide?.copyText));
    this.stageOpenBtn.textContent = slide?.copyText ? 'Copy / Open ↗' : 'Open Link ↗';
    this.promptEl.classList.add('hidden');
  }

  showToast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove('visible'), 2500);
  }

  renderMinimap(buggyPos, buggyYaw, discoveredSkills, isNight) {
    this.minimap.render(buggyPos, buggyYaw, discoveredSkills, isNight);
  }
}
