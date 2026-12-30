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

      <aside class="station-drawer hidden" id="station-drawer" aria-label="Station details">
        <button class="drawer-close" id="drawer-close" type="button" aria-label="Close drawer">×</button>
        <div id="drawer-content"></div>
      </aside>
    `;

    this.welcomeOverlay = this.root.querySelector('#welcome-overlay');
    this.speedEl = this.root.querySelector('#hud-speed');
    this.nitroEl = this.root.querySelector('#hud-nitro');
    this.skillsEl = this.root.querySelector('#hud-skills');
    this.toastEl = this.root.querySelector('#toast');
    this.promptEl = this.root.querySelector('#zone-prompt');
    this.promptTitle = this.root.querySelector('#prompt-title');
    this.promptSub = this.root.querySelector('#prompt-sub');
    this.drawer = this.root.querySelector('#station-drawer');
    this.drawerContent = this.root.querySelector('#drawer-content');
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
    this.root.querySelector('#drawer-close').addEventListener('click', () => this.closeDrawer());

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
    if (!station || this.isDrawerOpen()) {
      this.promptEl.classList.add('hidden');
      return;
    }
    this.promptTitle.textContent = `0${station.number} · ${station.label}`;
    this.promptSub.textContent = 'Parked in zone — press E or stop to open';
    this.promptEl.classList.remove('hidden');
  }

  showToast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove('visible'), 2500);
  }

  isDrawerOpen() {
    return !this.drawer.classList.contains('hidden');
  }

  openStationDrawer(station) {
    if (!station) return;
    this.activeDrawerStation = station;
    this.slideIndex = 0;
    this._renderDrawerBody();
    this.drawer.classList.remove('hidden');
    this.promptEl.classList.add('hidden');
    this.cb.onDrawerToggle?.(true, station);
  }

  stepSlide(dir) {
    if (!this.activeDrawerStation) return;
    const list = this._getSlideList(this.activeDrawerStation.id);
    if (!list.length) return;
    this.slideIndex = (this.slideIndex + dir + list.length) % list.length;
    this._renderDrawerBody();
  }

  closeDrawer() {
    const prev = this.activeDrawerStation;
    this.drawer.classList.add('hidden');
    this.activeDrawerStation = null;
    this.cb.onDrawerToggle?.(false, prev);
  }

  _getSlideList(stationId) {
    if (stationId === 'projects') return this.data.projects || [];
    if (stationId === 'experience') return this.data.experience || [];
    if (stationId === 'education') return this.data.education || [];
    return [];
  }

  _renderDrawerBody() {
    const st = this.activeDrawerStation;
    if (!st) return;
    const { intro, profile, skills } = this.data;

    let inner = `
      <div class="drawer-eyebrow" style="color:${escapeHtml(st.color)}">STOP 0${st.number} OF 06</div>
      <h2 class="drawer-title">${escapeHtml(st.label)}</h2>
    `;

    if (st.id === 'start') {
      inner += `
        <p class="drawer-subtitle">${escapeHtml(profile.role)} · ${escapeHtml(profile.location)}</p>
        <blockquote class="objective-box" style="text-align:left">${escapeHtml(intro.careerObjective)}</blockquote>
        <div class="stat-grid">
          ${(profile.stats || [])
            .map(
              (s) => `<div class="stat-card"><div class="val">${escapeHtml(s.value)}</div><div class="lbl">${escapeHtml(s.label)}</div></div>`
            )
            .join('')}
        </div>
        <p class="drawer-copy">${escapeHtml(profile.summary)}</p>
        <div class="contact-list">
          <a class="contact-card" href="tel:${escapeHtml(profile.phone)}"><strong>Phone</strong><span>${escapeHtml(profile.phone)}</span></a>
          <a class="contact-card" href="mailto:${escapeHtml(profile.email)}"><strong>Email</strong><span>${escapeHtml(profile.email)}</span></a>
          <a class="contact-card" href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noreferrer"><strong>LinkedIn</strong><span>Open Profile ↗</span></a>
        </div>
      `;
    } else if (st.id === 'skills') {
      // Clean scannable GRID layout (not a slideshow)
      inner += `
        <p class="drawer-subtitle">${skills.length} sequential roadside billboards leading into this arena.</p>
        <div class="skills-arena-grid">
          ${skills
            .map(
              (sk, i) => `
            <div class="skill-grid-card" style="border-top-color:${escapeHtml(sk.color)}">
              <div class="skill-grid-head">
                <span class="skill-seq" style="background:${escapeHtml(sk.color)}">${String(i + 1).padStart(2, '0')}</span>
                <span class="skill-level">${escapeHtml(sk.level || 'Core')}</span>
              </div>
              <strong>${escapeHtml(sk.name)}</strong>
              <span class="skill-cat">${escapeHtml(sk.category)}</span>
              <p>${escapeHtml(sk.note)}</p>
            </div>`
            )
            .join('')}
        </div>
      `;
    } else if (st.id === 'projects') {
      const list = this.data.projects || [];
      if (!list.length) {
        inner += `<p class="drawer-copy">No projects added yet.</p>`;
      } else {
        const p = list[this.slideIndex % list.length];
        inner += `
          <div class="slideshow-bar">
            <span class="slide-counter">Slide ${this.slideIndex + 1} / ${list.length}</span>
            <div class="slide-btns">
              <button class="pill-btn" id="slide-prev" type="button">← Previous</button>
              <button class="pill-btn" id="slide-next" type="button">Next →</button>
            </div>
          </div>
          <div class="slide-panel" style="border-left-color:${escapeHtml(p.accent || st.color)}">
            <div class="slide-meta">${escapeHtml(p.category)} · ${escapeHtml(p.period)}</div>
            <h3 class="slide-heading">${escapeHtml(p.title)}</h3>
            <p class="drawer-copy">${escapeHtml(p.description)}</p>
            <div class="tag-row">
              ${(p.tech || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
            </div>
            <ul class="highlight-list">
              ${(p.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
            <div class="drawer-links">
              ${p.repoUrl ? `<a class="btn-secondary" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noreferrer">GitHub Repo ↗</a>` : ''}
              ${p.demoUrl ? `<a class="btn-secondary" href="${escapeHtml(p.demoUrl)}" target="_blank" rel="noreferrer">Live / Demo ↗</a>` : ''}
            </div>
          </div>
        `;
      }
    } else if (st.id === 'experience') {
      const list = this.data.experience || [];
      if (!list.length) {
        inner += `<p class="drawer-copy">No experience entries added yet.</p>`;
      } else {
        const item = list[this.slideIndex % list.length];
        inner += `
          <div class="slideshow-bar">
            <span class="slide-counter">Slide ${this.slideIndex + 1} / ${list.length}</span>
            <div class="slide-btns">
              <button class="pill-btn" id="slide-prev" type="button">← Previous</button>
              <button class="pill-btn" id="slide-next" type="button">Next →</button>
            </div>
          </div>
          <div class="slide-panel" style="border-left-color:${escapeHtml(item.accent || st.color)}">
            <div class="slide-meta">${escapeHtml(item.type)} · ${escapeHtml(item.period)}</div>
            <h3 class="slide-heading">${escapeHtml(item.title)}</h3>
            <div class="slide-org">${escapeHtml(item.org)}</div>
            <p class="drawer-copy">${escapeHtml(item.description)}</p>
            <ul class="highlight-list">
              ${(item.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          </div>
        `;
      }
    } else if (st.id === 'education') {
      const list = this.data.education || [];
      if (!list.length) {
        inner += `<p class="drawer-copy">No education entries added yet.</p>`;
      } else {
        const edu = list[this.slideIndex % list.length];
        inner += `
          <div class="slideshow-bar">
            <span class="slide-counter">Slide ${this.slideIndex + 1} / ${list.length}</span>
            <div class="slide-btns">
              <button class="pill-btn" id="slide-prev" type="button">← Previous</button>
              <button class="pill-btn" id="slide-next" type="button">Next →</button>
            </div>
          </div>
          <div class="slide-panel" style="border-left-color:${escapeHtml(edu.accent || st.color)}">
            <div class="slide-meta">${escapeHtml(edu.period)} · Score: <strong>${escapeHtml(edu.score)}</strong></div>
            <h3 class="slide-heading">${escapeHtml(edu.degree)}</h3>
            <div class="slide-org">${escapeHtml(edu.institution)}</div>
            <ul class="highlight-list">
              ${(edu.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          </div>
        `;
      }
    } else if (st.id === 'contact') {
      inner += `
        <p class="drawer-subtitle">${escapeHtml(profile.availability)}</p>
        <div class="contact-list">
          <div class="contact-card">
            <strong>Email</strong>
            <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a>
            <button class="mini-copy" data-copy="${escapeHtml(profile.email)}" type="button">Copy</button>
          </div>
          <div class="contact-card">
            <strong>Phone</strong>
            <a href="tel:${escapeHtml(profile.phone)}">${escapeHtml(profile.phone)}</a>
            <button class="mini-copy" data-copy="${escapeHtml(profile.phone)}" type="button">Copy</button>
          </div>
          <div class="contact-card">
            <strong>Location</strong>
            <span>${escapeHtml(profile.location)}</span>
          </div>
          <div class="contact-card">
            <strong>LinkedIn</strong>
            <a href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noreferrer">${escapeHtml(profile.linkedin)}</a>
          </div>
          ${profile.github ? `<div class="contact-card"><strong>GitHub</strong><a href="${escapeHtml(profile.github)}" target="_blank" rel="noreferrer">${escapeHtml(profile.github)}</a></div>` : ''}
        </div>
      `;
    }

    this.drawerContent.innerHTML = inner;

    this.drawerContent.querySelector('#slide-prev')?.addEventListener('click', () => this.stepSlide(-1));
    this.drawerContent.querySelector('#slide-next')?.addEventListener('click', () => this.stepSlide(1));
    this.drawerContent.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          this.showToast(`Copied ${btn.dataset.copy}`);
        } catch {
          this.showToast(btn.dataset.copy);
        }
      });
    });
  }

  renderMinimap(buggyPos, buggyYaw, discoveredSkills, isNight) {
    this.minimap.render(buggyPos, buggyYaw, discoveredSkills, isNight);
  }
}
