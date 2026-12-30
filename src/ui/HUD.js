import { PORTFOLIO } from '../config/portfolio.js';
import { Minimap } from '../experience/world/Minimap.js';

/**
 * Tactile sunlit diorama HUD, welcome overlay, modals (Project / About / Contact / 2D Gallery),
 * toast announcements, mobile touch joystick, and live minimap.
 */
export class HUD {
  constructor(root, callbacks) {
    this.root = root;
    this.cb = callbacks;
    this.visited = new Set();
    this.activeProjectId = null;
    this.activePreviewRaf = null;
    this.toastTimer = null;

    this._renderShell();
    this._bindEvents();
    this.minimap = new Minimap(this.minimapCanvas, (x, z) => {
      this.cb.onTeleport?.(x, z);
    });
  }

  _renderShell() {
    const { owner, zones } = PORTFOLIO;

    this.root.innerHTML = `
      <div class="welcome-overlay" id="welcome-overlay">
        <div class="welcome-card">
          <div class="welcome-badge">Interactive 3D Portfolio</div>
          <h1 class="welcome-title">${owner.name}</h1>
          <p class="welcome-sub">${owner.role} — ${owner.tagline}</p>
          <div class="welcome-actions">
            <button class="btn-primary" id="btn-drive-in">Drive Into World</button>
            <button class="btn-secondary" id="btn-open-gallery-start">Browse 2D Portfolio List</button>
          </div>
          <div class="welcome-keys">
            <span><kbd>WASD</kbd> / <kbd>Arrows</kbd> Drive</span>
            <span><kbd>Shift</kbd> Boost</span>
            <span><kbd>Space</kbd> Drift</span>
            <span><kbd>H</kbd> Horn</span>
            <span><kbd>R</kbd> Reset</span>
          </div>
        </div>
      </div>

      <div class="hud-top">
        <div class="hud-brand">
          <div class="brand-pill">
            <span class="brand-dot"></span>
            <div>
              <div class="brand-name">${owner.name}</div>
              <div class="brand-role">${owner.role}</div>
            </div>
          </div>
          <div class="stats-row">
            <span class="stat-chip">Projects <strong id="hud-visited">0/${PORTFOLIO.projects.length}</strong></span>
            <span class="stat-chip">Speed <strong id="hud-speed">0</strong></span>
            <span class="stat-chip">Goals <strong id="hud-goals">0</strong></span>
          </div>
        </div>

        <nav class="hud-nav" aria-label="World navigation">
          <button class="pill-btn" data-zone="projects">${zones.projects.label}</button>
          <button class="pill-btn" data-zone="about">${zones.about.label}</button>
          <button class="pill-btn" data-zone="playground">${zones.playground.label}</button>
          <button class="pill-btn" data-zone="contact">${zones.contact.label}</button>
          <button class="pill-btn" id="btn-gallery">List View</button>
          <button class="pill-btn" id="btn-camera" title="Cycle camera view (C)">Cam: Diorama</button>
          <button class="pill-btn" id="btn-sound" title="Toggle sound (M)">Sound On</button>
          <button class="pill-btn" id="btn-respawn" title="Reset buggy (R)">Reset</button>
        </nav>
      </div>

      <div class="toast" id="toast"></div>

      <div class="hud-bottom">
        <button class="zone-prompt hidden" id="zone-prompt" type="button">
          <div class="zone-prompt-text">
            <span class="zone-prompt-title" id="prompt-title"></span>
            <span class="zone-prompt-sub" id="prompt-sub"></span>
          </div>
          <span class="zone-prompt-cta" id="prompt-cta">Press E</span>
        </button>

        <div class="controls-bar">
          <span><kbd>WASD</kbd> Drive</span>
          <span><kbd>Shift</kbd> Boost</span>
          <span><kbd>Space</kbd> Brake/Drift</span>
          <span><kbd>E</kbd> Open</span>
          <span><kbd>C</kbd> Camera</span>
          <span><kbd>H</kbd> Horn</span>
          <span><kbd>R</kbd> Reset</span>
        </div>
      </div>

      <div class="minimap-wrap" title="Click anywhere on map to fast-travel">
        <canvas id="minimap-canvas" width="200" height="200"></canvas>
        <span class="minimap-hint">Click to Jump</span>
      </div>

      <div class="touch-controls" id="touch-controls">
        <div class="joystick-pad" id="joystick-pad">
          <div class="joystick-knob" id="joystick-knob"></div>
        </div>
        <div class="touch-actions">
          <button class="touch-btn" id="touch-boost">BOOST</button>
          <button class="touch-btn brake" id="touch-brake">BRAKE</button>
        </div>
      </div>

      <div class="modal-backdrop hidden" id="modal-backdrop">
        <div class="modal-card" id="modal-card" role="dialog" aria-modal="true">
          <button class="modal-close" id="modal-close" aria-label="Close">×</button>
          <div id="modal-content"></div>
        </div>
      </div>
    `;

    this.welcomeOverlay = this.root.querySelector('#welcome-overlay');
    this.speedEl = this.root.querySelector('#hud-speed');
    this.visitedEl = this.root.querySelector('#hud-visited');
    this.goalsEl = this.root.querySelector('#hud-goals');
    this.toastEl = this.root.querySelector('#toast');
    this.promptEl = this.root.querySelector('#zone-prompt');
    this.promptTitle = this.root.querySelector('#prompt-title');
    this.promptSub = this.root.querySelector('#prompt-sub');
    this.promptCta = this.root.querySelector('#prompt-cta');
    this.modalBackdrop = this.root.querySelector('#modal-backdrop');
    this.modalCard = this.root.querySelector('#modal-card');
    this.modalContent = this.root.querySelector('#modal-content');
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

    this.root.querySelector('#btn-open-gallery-start').addEventListener('click', () => {
      this.dismissWelcome();
      this.cb.onStart?.();
      this.openGalleryModal();
    });

    this.root.querySelectorAll('[data-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.dismissWelcome();
        this.cb.onGoZone?.(btn.dataset.zone);
      });
    });

    this.root.querySelector('#btn-gallery').addEventListener('click', () => {
      this.openGalleryModal();
    });

    this.cameraBtn.addEventListener('click', () => {
      this.cb.onCycleCamera?.();
    });

    this.soundBtn.addEventListener('click', () => {
      this.cb.onToggleSound?.();
    });

    this.root.querySelector('#btn-respawn').addEventListener('click', () => {
      this.cb.onReset?.(true);
    });

    this.promptEl.addEventListener('click', () => {
      this.cb.onInteract?.();
    });

    this.root.querySelector('#modal-close').addEventListener('click', () => {
      this.closeModal();
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) this.closeModal();
    });

    this._bindTouchControls();
  }

  _bindTouchControls() {
    const pad = this.root.querySelector('#joystick-pad');
    const knob = this.root.querySelector('#joystick-knob');
    let touchId = null;

    const updateStick = (clientX, clientY) => {
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.cb.onTouchStick?.(true, dx / maxR, dy / maxR);
    };

    pad.addEventListener('pointerdown', (e) => {
      touchId = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== touchId) return;
      updateStick(e.clientX, e.clientY);
    });
    const endStick = (e) => {
      if (e.pointerId !== touchId) return;
      touchId = null;
      knob.style.transform = 'translate(0, 0)';
      this.cb.onTouchStick?.(false, 0, 0);
    };
    pad.addEventListener('pointerup', endStick);
    pad.addEventListener('pointercancel', endStick);

    const boostBtn = this.root.querySelector('#touch-boost');
    boostBtn.addEventListener('pointerdown', () => this.cb.onTouchAction?.('boost', true));
    boostBtn.addEventListener('pointerup', () => this.cb.onTouchAction?.('boost', false));
    boostBtn.addEventListener('pointercancel', () => this.cb.onTouchAction?.('boost', false));

    const brakeBtn = this.root.querySelector('#touch-brake');
    brakeBtn.addEventListener('pointerdown', () => this.cb.onTouchAction?.('brake', true));
    brakeBtn.addEventListener('pointerup', () => this.cb.onTouchAction?.('brake', false));
    brakeBtn.addEventListener('pointercancel', () => this.cb.onTouchAction?.('brake', false));
  }

  dismissWelcome() {
    this.welcomeOverlay.classList.add('hidden');
  }

  updateStats(speed, goals) {
    this.speedEl.textContent = `${Math.round(speed * 3.4)}`;
    this.goalsEl.textContent = `${goals}`;
  }

  setCameraLabel(mode) {
    const label = mode.charAt(0).toUpperCase() + mode.slice(1);
    this.cameraBtn.textContent = `Cam: ${label}`;
  }

  setSoundLabel(enabled) {
    this.soundBtn.textContent = enabled ? 'Sound On' : 'Muted';
  }

  updatePrompt(zoneInfo) {
    if (!zoneInfo) {
      this.promptEl.classList.add('hidden');
      return;
    }
    this.promptTitle.textContent = zoneInfo.title;
    this.promptSub.textContent = zoneInfo.subtitle;
    this.promptCta.textContent = zoneInfo.cta || 'Press E';
    this.promptEl.classList.remove('hidden');
  }

  showToast(text) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 2400);
  }

  isModalOpen() {
    return !this.modalBackdrop.classList.contains('hidden');
  }

  openProjectModal(projectId) {
    const idx = PORTFOLIO.projects.findIndex((p) => p.id === projectId);
    if (idx === -1) return;
    const p = PORTFOLIO.projects[idx];
    this.activeProjectId = projectId;
    this.visited.add(projectId);
    this.visitedEl.textContent = `${this.visited.size}/${PORTFOLIO.projects.length}`;

    this.modalCard.classList.remove('wide');
    this.modalContent.innerHTML = `
      <div class="modal-preview" style="background: ${p.accent}22">
        <canvas id="modal-shader-canvas" width="640" height="220"></canvas>
      </div>
      <div class="modal-eyebrow">${p.year} · ${p.role}</div>
      <h2 class="modal-title">${p.title}</h2>
      <div class="modal-subtitle">${p.subtitle}</div>
      <div class="modal-meta">
        <span class="metric-pill">${p.metrics}</span>
        ${p.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
      </div>
      <div class="modal-body">
        <p>${p.summary}</p>
        <ul class="highlight-list">
          ${p.highlights.map((h) => `<li>${h}</li>`).join('')}
        </ul>
      </div>
      <div class="modal-footer">
        <div class="btn-group">
          <a class="btn-primary" style="font-size:14px;padding:10px 18px;box-shadow:0 4px 0 #9f3e20;text-decoration:none" href="${p.demoUrl}" target="_blank" rel="noreferrer">Live Demo ↗</a>
          <a class="btn-secondary" href="${p.repoUrl}" target="_blank" rel="noreferrer">Source Code</a>
        </div>
        <div class="btn-group">
          <button class="btn-secondary" id="proj-prev">← Prev</button>
          <button class="btn-secondary" id="proj-drive">Drive Here</button>
          <button class="btn-secondary" id="proj-next">Next →</button>
        </div>
      </div>
    `;

    this.modalBackdrop.classList.remove('hidden');
    this.cb.onModalToggle?.(true, p);

    this._startPreviewAnimation(
      this.modalContent.querySelector('#modal-shader-canvas'),
      p.shaderMode,
      p.accent
    );

    this.modalContent.querySelector('#proj-prev').addEventListener('click', () => this.stepProject(-1));
    this.modalContent.querySelector('#proj-next').addEventListener('click', () => this.stepProject(1));
    this.modalContent.querySelector('#proj-drive').addEventListener('click', () => {
      this.closeModal();
      this.cb.onTeleport?.(p.position.x * 0.55, p.position.z + 6);
    });
  }

  stepProject(dir) {
    if (!this.activeProjectId) return;
    const len = PORTFOLIO.projects.length;
    const idx = PORTFOLIO.projects.findIndex((p) => p.id === this.activeProjectId);
    const next = PORTFOLIO.projects[(idx + dir + len) % len];
    this.openProjectModal(next.id);
  }

  openAboutModal() {
    const { owner, skills } = PORTFOLIO;
    this.activeProjectId = null;
    this.modalCard.classList.remove('wide');
    this.modalContent.innerHTML = `
      <div class="modal-eyebrow">${owner.location} · ${owner.availability}</div>
      <h2 class="modal-title">${owner.name}</h2>
      <div class="modal-subtitle">${owner.role}</div>
      <div class="stat-grid">
        ${owner.stats
          .map(
            (s) => `
          <div class="stat-card">
            <div class="val">${s.value}</div>
            <div class="lbl">${s.label}</div>
          </div>`
          )
          .join('')}
      </div>
      <div class="modal-body">
        ${owner.bio.map((para) => `<p>${para}</p>`).join('')}
      </div>
      <div class="modal-eyebrow" style="margin-top:8px">Tech Stack Blocks</div>
      <div class="skills-grid">
        ${skills
          .map((s) => `<span class="skill-chip" style="background:${s.color}">${s.name}</span>`)
          .join('')}
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" id="about-contact">Contact Me</button>
        <button class="btn-primary" style="font-size:14px;padding:10px 20px;box-shadow:0 4px 0 #9f3e20" id="about-close-cta">Keep Driving</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    this.cb.onModalToggle?.(true, null);

    this.modalContent.querySelector('#about-contact').addEventListener('click', () => this.openContactModal());
    this.modalContent.querySelector('#about-close-cta').addEventListener('click', () => this.closeModal());
  }

  openContactModal() {
    const { owner, socials } = PORTFOLIO;
    this.activeProjectId = null;
    this.modalCard.classList.remove('wide');
    this.modalContent.innerHTML = `
      <div class="modal-eyebrow">Say Hello</div>
      <h2 class="modal-title">Let's build something playful</h2>
      <div class="modal-subtitle">${owner.availability} · Based in ${owner.location}</div>
      <div class="social-grid">
        ${socials
          .map(
            (s) => `
          <a class="social-card" href="${s.url}" target="${s.url.startsWith('mailto:') ? '_self' : '_blank'}" rel="noreferrer">
            <strong style="color:${s.color}">${s.label}</strong>
            <span>${s.handle}</span>
          </a>`
          )
          .join('')}
      </div>
      <div class="modal-footer">
        <button class="btn-secondary" id="copy-email">Copy ${owner.email}</button>
        <button class="btn-primary" style="font-size:14px;padding:10px 20px;box-shadow:0 4px 0 #9f3e20" id="contact-close-cta">Back to World</button>
      </div>
      <p class="config-note">Sample links & bio are configured in <code>src/config/portfolio.js</code> — update one file to customize the whole 3D world.</p>
    `;
    this.modalBackdrop.classList.remove('hidden');
    this.cb.onModalToggle?.(true, null);

    this.modalContent.querySelector('#copy-email').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(owner.email);
        this.showToast(`Copied ${owner.email}`);
      } catch {
        this.showToast(owner.email);
      }
    });
    this.modalContent.querySelector('#contact-close-cta').addEventListener('click', () => this.closeModal());
  }

  openGalleryModal() {
    const { owner, projects } = PORTFOLIO;
    this.activeProjectId = null;
    this.modalCard.classList.add('wide');
    this.modalContent.innerHTML = `
      <div class="modal-eyebrow">Quick Index · Accessible 2D View</div>
      <h2 class="modal-title">${owner.name} — Portfolio</h2>
      <div class="modal-subtitle">${owner.role} · Click any card to inspect details or jump directly to it in 3D.</div>
      <div class="gallery-grid">
        ${projects
          .map(
            (p) => `
          <button class="gallery-card" data-open-proj="${p.id}">
            <div class="gallery-bar" style="background:${p.accent}"></div>
            <strong style="font-family:'Fredoka',sans-serif;font-size:19px">${p.title}</strong>
            <span style="font-size:13px;color:var(--ink-soft)">${p.subtitle}</span>
            <span style="font-size:11px;font-family:'JetBrains Mono',monospace;color:var(--terracotta-dark)">${p.metrics}</span>
          </button>`
          )
          .join('')}
      </div>
      <div class="modal-footer" style="margin-top:18px">
        <div class="btn-group">
          <button class="btn-secondary" id="gal-about">About & Skills</button>
          <button class="btn-secondary" id="gal-contact">Contact & Links</button>
        </div>
        <button class="btn-primary" style="font-size:14px;padding:10px 20px;box-shadow:0 4px 0 #9f3e20" id="gal-close">Drive World</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    this.cb.onModalToggle?.(true, null);

    this.modalContent.querySelectorAll('[data-open-proj]').forEach((btn) => {
      btn.addEventListener('click', () => this.openProjectModal(btn.dataset.openProj));
    });
    this.modalContent.querySelector('#gal-about').addEventListener('click', () => this.openAboutModal());
    this.modalContent.querySelector('#gal-contact').addEventListener('click', () => this.openContactModal());
    this.modalContent.querySelector('#gal-close').addEventListener('click', () => this.closeModal());
  }

  closeModal() {
    if (this.activePreviewRaf) {
      cancelAnimationFrame(this.activePreviewRaf);
      this.activePreviewRaf = null;
    }
    this.modalBackdrop.classList.add('hidden');
    this.activeProjectId = null;
    this.cb.onModalToggle?.(false, null);
  }

  _startPreviewAnimation(canvas, mode, accent) {
    if (!canvas) return;
    if (this.activePreviewRaf) cancelAnimationFrame(this.activePreviewRaf);
    const ctx = canvas.getContext('2d');
    const start = performance.now();

    const draw = () => {
      const t = (performance.now() - start) * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#201918';
      ctx.fillRect(0, 0, w, h);

      if (mode === 0) {
        const grad = ctx.createRadialGradient(
          w * (0.5 + Math.sin(t) * 0.2), h * 0.5, 10,
          w * 0.5, h * 0.5, w * 0.55
        );
        grad.addColorStop(0, '#ffd8a8');
        grad.addColorStop(0.3, accent);
        grad.addColorStop(1, '#231719');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = `rgba(255,244,225,${0.18 + i * 0.06})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(w / 2 + Math.cos(t * 0.8 + i) * 70, h / 2, 26 + ((t * 36 + i * 28) % 150), 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (mode === 1) {
        const cols = 16;
        const rows = 6;
        const cw = w / cols;
        const ch = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const v = Math.sin(c * 0.55 + t * 1.4) * Math.cos(r * 0.9 - t) * 0.5 + 0.5;
            ctx.fillStyle = v < 0.3 ? '#4c94b0' : v < 0.72 ? '#78aa63' : '#df8956';
            ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
          }
        }
      } else if (mode === 2) {
        ctx.strokeStyle = 'rgba(130,170,220,0.22)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 32) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += 32) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        for (let i = 0; i < 6; i++) {
          const px = w * 0.5 + Math.sin(t * (1.1 + i * 0.25) + i * 1.4) * 230;
          const py = h - 30 - Math.abs(Math.sin(t * 2.2 + i * 0.8)) * 135;
          ctx.fillStyle = i % 2 === 0 ? accent : '#ffd166';
          ctx.beginPath(); ctx.arc(px, py, 20, 0, Math.PI * 2); ctx.fill();
        }
      } else if (mode === 3) {
        for (let i = 0; i < 42; i++) {
          const ang = t * 0.9 + i * 0.42;
          const rad = 40 + (i % 7) * 24;
          const px = w / 2 + Math.cos(ang) * rad * 1.7;
          const py = h / 2 + Math.sin(ang * 1.3) * rad * 0.45;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(210,130,225,0.72)' : 'rgba(255,190,120,0.65)';
          ctx.beginPath(); ctx.arc(px, py, 6 + (i % 4) * 2, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#6aa9ce');
        g.addColorStop(0.7, '#ffd7a1');
        g.addColorStop(1, '#f4b87e');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fff5d1';
        ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42 + Math.sin(t * 0.7) * 12, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d96b43';
        ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * 0.65 + Math.sin(x * 0.012 + t * 0.3) * 22);
        ctx.lineTo(w, h); ctx.fill();
        ctx.fillStyle = '#7ba15c';
        ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * 0.78 + Math.cos(x * 0.015 - t * 0.25) * 16);
        ctx.lineTo(w, h); ctx.fill();
      }

      this.activePreviewRaf = requestAnimationFrame(draw);
    };
    draw();
  }

  renderMinimap(buggyPos, buggyYaw) {
    this.minimap.render(buggyPos, buggyYaw, this.visited);
  }
}
