import { DEFAULT_PASSCODE } from '../config/defaultData.js';
import {
  escapeHtml,
  exportPortfolioJson,
  hashPasscode,
  isAdminUnlocked,
  loadPortfolioData,
  resetPortfolioData,
  savePortfolioData,
  setAdminUnlocked,
  verifyPasscode,
} from '../config/storage.js';

const MESSAGES_KEY = 'vinay_circuit_messages_v1';

const SLIDE_DATA_OPTIONS = [
  { id: 'intro', label: 'Career Objective (Intro)' },
  { id: 'profile', label: 'Profile Summary' },
  { id: 'stats', label: 'Key Stats (At a Glance)' },
  { id: 'skills', label: 'Skills Data — All' },
  { id: 'skills:Programming Language', label: 'Skills — Programming Languages' },
  { id: 'skills:Web Technology', label: 'Skills — Web Technologies' },
  { id: 'skills:Database,Core Concept', label: 'Skills — Database & Core' },
  { id: 'projects', label: 'Projects Data' },
  { id: 'experience', label: 'Training / Experience Data' },
  { id: 'education', label: 'Education Data' },
  { id: 'honors', label: 'Certs & Achievements Data' },
  { id: 'contact:details', label: 'Contact Details' },
  { id: 'contact:form', label: 'Contact Query Form' },
  { id: 'custom', label: 'Custom Slide Content' },
];

const SLIDE_LAYOUT_OPTIONS = [
  { id: 'full', label: 'Full Slide' },
  { id: 'grid', label: 'Grid Slide' },
  { id: 'list', label: 'List Slide' },
];

/**
 * Hub-first exclusive /admin CMS protected by a passcode gate.
 * Click any hub name in the sidebar to customize its label, color, layout mode,
 * elements per slide, max slides, Get Resume button toggle, cross-hub slide sources,
 * inline slide editor, and Delete Info button — all persisted in localStorage.
 */
export class AdminPanel {
  constructor(root) {
    this.root = root;
    this.data = loadPortfolioData();
    this.unlocked = isAdminUnlocked();
    // Default selected menu = first hub ('hub:0')
    this.activeView = 'hub:0';
    this.statusMsg = '';

    const canvas = document.querySelector('#webgl');
    if (canvas) canvas.style.display = 'none';
    document.body.classList.add('admin-mode');
    document.title = 'Admin CMS — Vinay Singh 3D Portfolio';

    this.render();
  }

  _flash(msg, kind = 'ok') {
    this.statusMsg = msg;
    const el = this.root.querySelector('#admin-status');
    if (el) {
      el.textContent = msg;
      el.className = `admin-status visible ${kind}`;
      clearTimeout(this._flashTimer);
      this._flashTimer = setTimeout(() => el.classList.remove('visible'), 2800);
    }
  }

  _persist(msg = 'Saved — live 3D portfolio updated!') {
    savePortfolioData(this.data);
    this._flash(msg, 'ok');
  }

  _getSources(st) {
    if (Array.isArray(st.contentSources)) return st.contentSources;
    const fallback = st.contentType || st.id;
    return fallback && fallback !== 'none' ? [fallback] : [];
  }

  render() {
    if (!this.unlocked) {
      this._renderGate();
      return;
    }
    this._renderDashboard();
  }

  _renderGate() {
    this.root.innerHTML = `
      <div class="admin-gate">
        <form class="admin-gate-card" id="admin-login-form">
          <div class="admin-eyebrow">EXCLUSIVE ROUTE · /ADMIN</div>
          <h1>Portfolio CMS Login</h1>
          <p>Enter your passcode to click and control every 3D hub, cross-hub slides, layout rules, resume link, and contact queries.</p>
          <input type="password" id="admin-pass-input" placeholder="Enter passcode" autocomplete="current-password" required />
          <button type="submit" class="admin-btn primary">Unlock Admin Panel</button>
          <div class="admin-gate-error" id="admin-gate-error"></div>
          <a href="/" class="admin-back-link">← Back to 3D Portfolio</a>
          <div class="admin-hint">Default passcode: <code>${DEFAULT_PASSCODE}</code> (change inside Security & Backup).</div>
        </form>
      </div>
    `;

    this.root.querySelector('#admin-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = this.root.querySelector('#admin-pass-input').value;
      const err = this.root.querySelector('#admin-gate-error');
      if (await verifyPasscode(val, this.data)) {
        this.unlocked = true;
        setAdminUnlocked(true);
        this.render();
      } else {
        err.textContent = 'Incorrect passcode. Please try again.';
      }
    });
  }

  _renderSidebarItems() {
    const stations = this.data.trackSettings.stations || [];
    const msgsCount = this._loadMessages().length;
    return `
      <div class="sidebar-group-label">3D HUBS (CLICK TO CONTROL)</div>
      ${stations
        .map(
          (st, i) => `
        <button type="button" class="admin-tab hub-tab ${this.activeView === `hub:${i}` ? 'active' : ''}" data-view="hub:${i}">
          <span class="hub-dot" style="background:${escapeHtml(st.color)}">${st.number}</span>
          <span>${escapeHtml(st.label)}</span>
        </button>`
        )
        .join('')}
      <div class="sidebar-group-label" style="margin-top:12px">GLOBAL SETTINGS</div>
      <button type="button" class="admin-tab ${this.activeView === 'track' ? 'active' : ''}" data-view="track">Track & Lighting</button>
      <button type="button" class="admin-tab ${this.activeView === 'inbox' ? 'active' : ''}" data-view="inbox">Queries Inbox (${msgsCount})</button>
      <button type="button" class="admin-tab ${this.activeView === 'security' ? 'active' : ''}" data-view="security">Security & Backup</button>
    `;
  }

  _renderDashboard() {
    this.root.innerHTML = `
      <div class="admin-shell">
        <header class="admin-header">
          <div>
            <div class="admin-eyebrow">HUB-FIRST CMS · /ADMIN</div>
            <h1>${escapeHtml(this.data.profile.name)} — Control Panel</h1>
          </div>
          <div class="admin-header-actions">
            <span class="admin-status" id="admin-status">${escapeHtml(this.statusMsg)}</span>
            <a href="/" class="admin-btn ghost">View 3D Portfolio ↗</a>
            <button class="admin-btn ghost" id="admin-lock-btn" type="button">Lock</button>
          </div>
        </header>

        <div class="admin-layout">
          <nav class="admin-tabs" id="admin-sidebar" aria-label="Hubs and global settings">
            ${this._renderSidebarItems()}
          </nav>
          <main class="admin-main" id="admin-main"></main>
        </div>
      </div>
    `;

    this.root.querySelector('#admin-lock-btn').addEventListener('click', () => {
      this.unlocked = false;
      setAdminUnlocked(false);
      this.render();
    });

    this._bindSidebar();
    this._renderMainView();
  }

  _bindSidebar() {
    this.root.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeView = btn.dataset.view;
        this.root.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b === btn));
        this._renderMainView();
      });
    });
  }

  _refreshSidebar() {
    const sb = this.root.querySelector('#admin-sidebar');
    if (sb) {
      sb.innerHTML = this._renderSidebarItems();
      this._bindSidebar();
    }
  }

  _renderMainView() {
    const main = this.root.querySelector('#admin-main');
    if (this.activeView.startsWith('hub:')) {
      const idx = Number(this.activeView.split(':')[1]);
      this._renderHubView(main, idx);
    } else if (this.activeView === 'track') {
      this._renderTrackView(main);
    } else if (this.activeView === 'inbox') {
      this._renderInboxView(main);
    } else {
      this._renderSecurityView(main);
    }
  }

  _ensureSlidePlan(st) {
    if (!Array.isArray(st.slidePlan)) {
      const legacy = this._getSources(st);
      st.slidePlan = legacy.map((src, i) => ({
        id: `sp-${st.id}-${i}`,
        title: st.label,
        shortLabel: st.shortLabel || st.label,
        source: src,
        layout: st.layoutMode === 'grid' ? 'grid' : st.layoutMode === 'list' ? 'list' : 'full',
      }));
    }
    return st.slidePlan;
  }

  _dataEditorKey(source) {
    if (source === 'skills' || source.startsWith('skills:')) return 'skills';
    if (source === 'contact:details' || source === 'contact:form' || source === 'contact' || source === 'profile' || source === 'stats') return 'profile';
    return source;
  }

  /** Dedicated separate control menu for a single clicked hub -> per-slide builder (Grid/List/Full + Data dropdown!) */
  _renderHubView(main, hubIdx) {
    const st = this.data.trackSettings.stations[hubIdx];
    if (!st) return;
    const plan = this._ensureSlidePlan(st);
    const activeDataKeys = [...new Set(plan.filter((sp) => sp.enabled !== false && sp.source && sp.source !== 'none').map((sp) => this._dataEditorKey(sp.source)))];

    main.innerHTML = `
      <div class="admin-section-head">
        <div>
          <div class="admin-eyebrow">HUB 0${st.number} CONTROL MENU</div>
          <h2>${escapeHtml(st.label)}</h2>
          <p class="admin-desc">Configure each slide inside this hub independently — choose <strong>Grid Slide</strong>, <strong>List Slide</strong>, or <strong>Full Slide</strong>, and pick which data each slide shows.</p>
        </div>
        <button type="button" class="admin-btn danger-btn" id="hub-delete-info">Clear All Slides</button>
      </div>

      <form id="hub-settings-form" class="admin-item" style="margin-bottom:18px">
        <div class="admin-row three">
          <label>Hub Name <input name="label" value="${escapeHtml(st.label)}" /></label>
          <label>Top Chip Label <input name="shortLabel" value="${escapeHtml(st.shortLabel || st.label)}" /></label>
          <label>Accent / Ring Color <input type="color" name="color" value="${escapeHtml(st.color)}" /></label>
        </div>
        <div class="admin-row">
          <label>Max Slides on Hub (1–16)
            <input type="number" name="maxSlides" min="1" max="16" value="${Number(st.maxSlides) || 10}" />
          </label>
          <label>Default Items per Grid/List Page
            <input type="number" name="itemsPerSlide" min="1" max="12" value="${Number(st.itemsPerSlide) || 10}" />
          </label>
        </div>
        <label class="inline-check" style="margin-top:4px">
          <input type="checkbox" name="showResumeButton" ${st.showResumeButton ? 'checked' : ''} />
          Show <strong>Get Resume</strong> button on this hub
        </label>
        <button type="submit" class="admin-btn primary" style="margin-top:6px">Save Hub Settings</button>
      </form>

      <div class="admin-section-head" style="margin-top:6px">
        <div>
          <h3 style="margin:0;font-family:'Fredoka',sans-serif;font-size:19px">Slides on ${escapeHtml(st.label)} (${plan.length})</h3>
          <p class="admin-desc" style="margin-bottom:0">Each row controls one slide slot: pick its <strong>Slide Type</strong> (Full / Grid / List) and <strong>Data Source</strong>.</p>
        </div>
        <button type="button" class="admin-btn" id="hub-add-slide">+ Add Slide</button>
      </div>

      <div class="admin-list" id="hub-slide-list" style="margin-bottom:22px">
        ${
          plan.length
            ? plan
                .map(
                  (sp, si) => `
          <div class="admin-item" data-slide-idx="${si}">
            <div class="admin-item-head">
              <strong>Slide ${si + 1}${sp.title ? ` — ${escapeHtml(sp.title)}` : ''}</strong>
              <div class="admin-item-tools">
                <button type="button" class="tool-btn" data-sp-move="${si}:-1" ${si === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="tool-btn" data-sp-move="${si}:1" ${si === plan.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="tool-btn danger" data-sp-del="${si}">Delete</button>
              </div>
            </div>
            <div class="admin-row">
              <label>Slide Type
                <select data-sp-field="layout" data-sp-idx="${si}">
                  ${SLIDE_LAYOUT_OPTIONS.map((opt) => `<option value="${opt.id}" ${(sp.layout || 'full') === opt.id ? 'selected' : ''}>${opt.label}</option>`).join('')}
                </select>
              </label>
              <label>Data to Show
                <select data-sp-field="source" data-sp-idx="${si}">
                  ${SLIDE_DATA_OPTIONS.map((opt) => `<option value="${opt.id}" ${sp.source === opt.id ? 'selected' : ''}>${opt.label}</option>`).join('')}
                </select>
              </label>
            </div>
            <div class="admin-row">
              <label>Slide Title <input data-sp-field="title" data-sp-idx="${si}" value="${escapeHtml(sp.title || '')}" placeholder="Header title on 3D frame" /></label>
              <label>Thumbnail Ribbon Label <input data-sp-field="shortLabel" data-sp-idx="${si}" value="${escapeHtml(sp.shortLabel || '')}" placeholder="Short label" /></label>
            </div>
          </div>`
                )
                .join('')
            : `<p class="admin-desc">No slides yet. Click <strong>+ Add Slide</strong> to assign data and layout to this hub.</p>`
        }
      </div>

      <div id="hub-content-editors"></div>
    `;

    main.querySelector('#hub-delete-info').addEventListener('click', () => {
      st.slidePlan = [];
      st.contentSources = [];
      st.contentType = 'none';
      this._persist(`Cleared all slides from ${st.label}!`);
      this._renderHubView(main, hubIdx);
    });

    main.querySelector('#hub-add-slide').addEventListener('click', () => {
      st.slidePlan.push({
        id: `sp-${Date.now()}`,
        title: 'NEW SLIDE',
        shortLabel: 'NEW',
        source: 'education',
        layout: 'full',
      });
      this._persist(`Added slide to ${st.label}!`);
      this._renderHubView(main, hubIdx);
    });

    main.querySelector('#hub-settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      st.label = String(fd.get('label') || st.label).trim();
      st.shortLabel = String(fd.get('shortLabel') || st.label).trim();
      st.color = String(fd.get('color') || st.color).trim();
      st.itemsPerSlide = Math.max(1, Math.min(12, Number(fd.get('itemsPerSlide')) || 10));
      st.maxSlides = Math.max(1, Math.min(16, Number(fd.get('maxSlides')) || 10));
      st.showResumeButton = fd.get('showResumeButton') === 'on';
      this._persist(`Saved ${st.label} settings!`);
      this._refreshSidebar();
    });

    main.querySelectorAll('[data-sp-field]').forEach((el) => {
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const si = Number(el.dataset.spIdx);
        const field = el.dataset.spField;
        st.slidePlan[si][field] = el.value;
        if (field === 'source') {
          const match = SLIDE_DATA_OPTIONS.find((o) => o.id === el.value);
          if (match && !st.slidePlan[si].title) st.slidePlan[si].title = match.label.toUpperCase();
          this._persist(`Updated Slide ${si + 1} data source!`);
          this._renderHubView(main, hubIdx);
        } else if (field === 'layout') {
          this._persist(`Updated Slide ${si + 1} layout to ${el.value}!`);
        } else {
          savePortfolioData(this.data);
          this._flash(`Updated Slide ${si + 1}!`);
        }
      });
    });

    main.querySelectorAll('[data-sp-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [si, dir] = btn.dataset.spMove.split(':').map(Number);
        const target = si + dir;
        if (target < 0 || target >= st.slidePlan.length) return;
        [st.slidePlan[si], st.slidePlan[target]] = [st.slidePlan[target], st.slidePlan[si]];
        this._persist('Reordered hub slides!');
        this._renderHubView(main, hubIdx);
      });
    });

    main.querySelectorAll('[data-sp-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const si = Number(btn.dataset.spDel);
        st.slidePlan.splice(si, 1);
        this._persist(`Removed Slide ${si + 1}!`);
        this._renderHubView(main, hubIdx);
      });
    });

    // Render inline editable content forms for every data source currently referenced on this hub
    const editorsEl = main.querySelector('#hub-content-editors');
    if (!activeDataKeys.length) {
      editorsEl.innerHTML = '';
      return;
    }

    for (const src of activeDataKeys) {
      const box = document.createElement('section');
      box.className = 'inline-editor-block';
      editorsEl.appendChild(box);
      if (src === 'intro') this._mountIntroEditor(box);
      else if (src === 'profile') this._mountProfileEditor(box);
      else if (src === 'skills') this._mountSkillsEditor(box);
      else if (src === 'projects') this._mountProjectsEditor(box);
      else if (src === 'experience') this._mountExperienceEditor(box);
      else if (src === 'honors') this._mountHonorsEditor(box);
      else if (src === 'education') this._mountEducationEditor(box);
      else if (src === 'custom') this._mountCustomSlidesEditor(box, st);
    }
  }

  _mountIntroEditor(el) {
    const i = this.data.intro;
    el.innerHTML = `
      <h3>Edit: Objective &amp; Intro</h3>
      <form class="admin-form">
        <div class="admin-row">
          <label>Top Badge <input name="badge" value="${escapeHtml(i.badge)}" /></label>
          <label>Headline <input name="headline" value="${escapeHtml(i.headline)}" /></label>
        </div>
        <label>Subheadline <input name="subheadline" value="${escapeHtml(i.subheadline)}" /></label>
        <label>Career Objective <textarea name="careerObjective" rows="4">${escapeHtml(i.careerObjective)}</textarea></label>
        <div class="admin-row">
          <label>Start Button Label <input name="ctaLabel" value="${escapeHtml(i.ctaLabel)}" /></label>
          <label>3D Knockable Letters <input name="plazaText" maxlength="10" value="${escapeHtml(i.plazaText)}" /></label>
        </div>
        <button type="submit" class="admin-btn primary">Save Objective &amp; Intro</button>
      </form>
    `;
    el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      this.data.intro = {
        badge: String(fd.get('badge') || '').trim(),
        headline: String(fd.get('headline') || '').trim(),
        subheadline: String(fd.get('subheadline') || '').trim(),
        careerObjective: String(fd.get('careerObjective') || '').trim(),
        ctaLabel: String(fd.get('ctaLabel') || 'Start Driving').trim(),
        plazaText: String(fd.get('plazaText') || 'VINAY').trim().toUpperCase(),
      };
      this._persist('Objective & Intro saved!');
    });
  }

  _mountProfileEditor(el) {
    const p = this.data.profile;
    el.innerHTML = `
      <h3>Edit: Profile, Contact Info &amp; Resume Link</h3>
      <form class="admin-form">
        <div class="admin-row">
          <label>Full Name <input name="name" value="${escapeHtml(p.name)}" /></label>
          <label>Role <input name="role" value="${escapeHtml(p.role)}" /></label>
        </div>
        <div class="admin-row">
          <label>Location <input name="location" value="${escapeHtml(p.location)}" /></label>
          <label>Availability <input name="availability" value="${escapeHtml(p.availability)}" /></label>
        </div>
        <label>Summary <textarea name="summary" rows="3">${escapeHtml(p.summary)}</textarea></label>
        <div class="admin-row">
          <label>Email <input type="email" name="email" value="${escapeHtml(p.email)}" /></label>
          <label>Phone <input name="phone" value="${escapeHtml(p.phone)}" /></label>
        </div>
        <div class="admin-row">
          <label>LinkedIn URL <input name="linkedin" value="${escapeHtml(p.linkedin)}" /></label>
          <label>GitHub URL <input name="github" value="${escapeHtml(p.github)}" /></label>
        </div>
        <label>Resume PDF URL (leave blank to auto-generate printable PDF from portfolio data!)
          <input name="resumeUrl" placeholder="https://.../Vinay_Singh_Resume.pdf" value="${escapeHtml(p.resumeUrl || '')}" />
        </label>
        <button type="submit" class="admin-btn primary">Save Profile &amp; Contact</button>
      </form>
    `;
    el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Object.assign(this.data.profile, {
        name: String(fd.get('name') || '').trim(),
        role: String(fd.get('role') || '').trim(),
        location: String(fd.get('location') || '').trim(),
        availability: String(fd.get('availability') || '').trim(),
        summary: String(fd.get('summary') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        linkedin: String(fd.get('linkedin') || '').trim(),
        github: String(fd.get('github') || '').trim(),
        resumeUrl: String(fd.get('resumeUrl') || '').trim(),
      });
      this._persist('Profile, Contact & Resume saved!');
    });
  }

  _mountArrayEditor(el, title, list, fields, makeNew, labelOf) {
    const draw = () => {
      el.innerHTML = `
        <div class="admin-section-head" style="margin-bottom:10px">
          <h3>Edit: ${title} (${list.length})</h3>
          <button type="button" class="admin-btn primary" data-add>+ Add Item</button>
        </div>
        <div class="admin-list">
          ${list
            .map(
              (item, i) => `
            <div class="admin-item" data-idx="${i}">
              <div class="admin-item-head">
                <strong>#${i + 1} · ${escapeHtml(labelOf(item))}</strong>
                <div class="admin-item-tools">
                  <button type="button" class="tool-btn" data-mv="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="tool-btn" data-mv="1" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
                  <button type="button" class="tool-btn danger" data-del="${i}">Delete</button>
                </div>
              </div>
              <div class="admin-row">
                ${fields
                  .map((f) => {
                    const val = f.type === 'csv'
                      ? (item[f.key] || []).join(', ')
                      : f.type === 'lines'
                        ? (item[f.key] || []).join('\n')
                        : item[f.key] || '';
                    if (f.type === 'textarea' || f.type === 'lines') {
                      return `<label style="grid-column:1 / -1">${f.label}<textarea data-k="${f.key}" data-t="${f.type}" rows="2">${escapeHtml(val)}</textarea></label>`;
                    }
                    return `<label>${f.label}<input type="${f.type === 'color' ? 'color' : 'text'}" data-k="${f.key}" data-t="${f.type}" value="${escapeHtml(val)}" /></label>`;
                  })
                  .join('')}
              </div>
            </div>`
            )
            .join('')}
        </div>
        <button type="button" class="admin-btn primary" data-save style="margin-top:12px">Save ${title}</button>
      `;

      const sync = () => {
        el.querySelectorAll('.admin-item').forEach((card, i) => {
          card.querySelectorAll('[data-k]').forEach((inp) => {
            const k = inp.dataset.k;
            const t = inp.dataset.t;
            if (t === 'csv') list[i][k] = inp.value.split(',').map((s) => s.trim()).filter(Boolean);
            else if (t === 'lines') list[i][k] = inp.value.split('\n').map((s) => s.trim()).filter(Boolean);
            else list[i][k] = inp.value.trim();
          });
        });
      };

      el.querySelector('[data-add]').addEventListener('click', () => { sync(); list.push(makeNew()); this._persist(`${title} item added!`); draw(); });
      el.querySelectorAll('[data-mv]').forEach((b) => b.addEventListener('click', () => {
        sync();
        const i = Number(b.closest('.admin-item').dataset.idx);
        const t = i + Number(b.dataset.mv);
        if (t < 0 || t >= list.length) return;
        [list[i], list[t]] = [list[t], list[i]];
        this._persist(`Reordered ${title}!`);
        draw();
      }));
      el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
        sync(); list.splice(Number(b.dataset.del), 1); this._persist(`Deleted from ${title}!`); draw();
      }));
      el.querySelector('[data-save]').addEventListener('click', () => { sync(); this._persist(`Saved ${title}!`); });
    };
    draw();
  }

  _mountSkillsEditor(el) {
    this._mountArrayEditor(
      el,
      'Skills',
      this.data.skills,
      [
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'category', label: 'Category', type: 'text' },
        { key: 'level', label: 'Level', type: 'text' },
        { key: 'color', label: 'Color', type: 'color' },
        { key: 'note', label: 'Short Note', type: 'textarea' },
      ],
      () => ({ id: `sk-${Date.now()}`, name: 'New Skill', category: 'Tech', level: 'Core', color: '#4d8b55', note: '' }),
      (x) => x.name
    );
  }

  _mountProjectsEditor(el) {
    this._mountArrayEditor(
      el,
      'Project Slides',
      this.data.projects,
      [
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'category', label: 'Category', type: 'text' },
        { key: 'period', label: 'Period', type: 'text' },
        { key: 'accent', label: 'Accent', type: 'color' },
        { key: 'tech', label: 'Tech Stack (comma separated)', type: 'csv' },
        { key: 'repoUrl', label: 'GitHub Repo URL', type: 'text' },
        { key: 'demoUrl', label: 'Demo URL', type: 'text' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'highlights', label: 'Highlights (one per line)', type: 'lines' },
      ],
      () => ({ id: `proj-${Date.now()}`, title: 'New Project', category: 'Web App', period: '2026', accent: '#3b82b8', tech: [], description: '', highlights: [], demoUrl: '', repoUrl: '' }),
      (x) => x.title
    );
  }

  _mountExperienceEditor(el) {
    this._mountArrayEditor(
      el,
      'Training Slides',
      this.data.experience,
      [
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'org', label: 'Organization', type: 'text' },
        { key: 'period', label: 'Period', type: 'text' },
        { key: 'type', label: 'Type', type: 'text' },
        { key: 'accent', label: 'Accent', type: 'color' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'highlights', label: 'Highlights (one per line)', type: 'lines' },
      ],
      () => ({ id: `train-${Date.now()}`, title: 'New Training', org: '', period: '2026', type: 'Training', accent: '#d9912b', description: '', highlights: [] }),
      (x) => x.title
    );
  }

  _mountHonorsEditor(el) {
    if (!Array.isArray(this.data.honors)) this.data.honors = [];
    this._mountArrayEditor(
      el,
      'Certifications & Achievements',
      this.data.honors,
      [
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'org', label: 'Issuer / Organization', type: 'text' },
        { key: 'period', label: 'Period / Year', type: 'text' },
        { key: 'type', label: 'Category (Certification / Achievement)', type: 'text' },
        { key: 'accent', label: 'Accent', type: 'color' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'highlights', label: 'Highlights (one per line)', type: 'lines' },
      ],
      () => ({ id: `honor-${Date.now()}`, title: 'New Honor', org: '', period: '2026', type: 'Achievement', accent: '#10a37f', description: '', highlights: [] }),
      (x) => x.title
    );
  }

  _mountEducationEditor(el) {
    this._mountArrayEditor(
      el,
      'Education Slides',
      this.data.education,
      [
        { key: 'degree', label: 'Degree', type: 'text' },
        { key: 'institution', label: 'Institution', type: 'text' },
        { key: 'period', label: 'Period', type: 'text' },
        { key: 'score', label: 'Score / CGPA', type: 'text' },
        { key: 'accent', label: 'Accent', type: 'color' },
        { key: 'highlights', label: 'Highlights (one per line)', type: 'lines' },
      ],
      () => ({ id: `edu-${Date.now()}`, degree: 'New Program', institution: '', period: '', score: '', accent: '#6b63b5', highlights: [] }),
      (x) => x.degree
    );
  }

  _mountCustomSlidesEditor(el, st) {
    if (!Array.isArray(st.customSlides)) st.customSlides = [];
    this._mountArrayEditor(
      el,
      `Custom Slides (${st.label})`,
      st.customSlides,
      [
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'ribbon', label: 'Ribbon Text', type: 'text' },
        { key: 'badge', label: 'Badge', type: 'text' },
        { key: 'url', label: 'Link URL (optional)', type: 'text' },
        { key: 'accent', label: 'Accent', type: 'color' },
        { key: 'body', label: 'Body Text', type: 'textarea' },
        { key: 'highlights', label: 'Bullets (one per line)', type: 'lines' },
      ],
      () => ({ title: 'New Custom Slide', ribbon: '', badge: 'Custom', body: '', highlights: [], url: '', accent: st.color || '#7c3aed' }),
      (x) => x.title
    );
  }

  _renderTrackView(main) {
    const ts = this.data.trackSettings;
    main.innerHTML = `
      <h2>Global Track &amp; Lighting</h2>
      <p class="admin-desc">Controls default lighting, hurdle density, sky beacons, and auto-opening stages.</p>
      <form id="global-track-form" class="admin-form">
        <div class="admin-row">
          <label>Default Lighting
            <select name="defaultTheme">
              <option value="day" ${ts.defaultTheme === 'day' ? 'selected' : ''}>Day Mode</option>
              <option value="night" ${ts.defaultTheme === 'night' ? 'selected' : ''}>Night Mode</option>
            </select>
          </label>
          <label>Hurdle Density
            <select name="hurdleDensity">
              <option value="low" ${ts.hurdleDensity === 'low' ? 'selected' : ''}>Low</option>
              <option value="normal" ${ts.hurdleDensity === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="high" ${ts.hurdleDensity === 'high' ? 'selected' : ''}>High</option>
            </select>
          </label>
        </div>
        <div class="admin-checks" style="flex-direction:row;gap:20px;justify-content:flex-start">
          <label class="inline-check"><input type="checkbox" name="showBeacons" ${ts.showBeacons !== false ? 'checked' : ''} /> Station Sky Beacons</label>
          <label class="inline-check"><input type="checkbox" name="autoOpenDrawer" ${ts.autoOpenDrawer !== false ? 'checked' : ''} /> Auto-focus stage on stop</label>
        </div>
        <button type="submit" class="admin-btn primary">Save Track Settings</button>
      </form>
    `;
    main.querySelector('#global-track-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      ts.defaultTheme = fd.get('defaultTheme');
      ts.hurdleDensity = fd.get('hurdleDensity');
      ts.showBeacons = fd.get('showBeacons') === 'on';
      ts.autoOpenDrawer = fd.get('autoOpenDrawer') === 'on';
      this._persist('Global track settings saved!');
    });
  }

  _loadMessages() {
    try {
      return JSON.parse(window.localStorage.getItem(MESSAGES_KEY) || '[]');
    } catch {
      return [];
    }
  }

  _renderInboxView(main) {
    const msgs = this._loadMessages();
    main.innerHTML = `
      <div class="admin-section-head">
        <div>
          <h2>Queries Inbox (${msgs.length})</h2>
          <p class="admin-desc">Messages submitted via the Contact Hub's Send a Query form (stored in this browser's localStorage).</p>
        </div>
        ${msgs.length ? `<button type="button" class="admin-btn danger-btn" id="clear-msgs">Clear All</button>` : ''}
      </div>
      ${
        msgs.length
          ? `<div class="admin-list">${msgs
              .map(
                (m, i) => `
              <div class="admin-item">
                <div class="admin-item-head">
                  <strong>${escapeHtml(m.name)} · ${escapeHtml(m.email)}</strong>
                  <button type="button" class="tool-btn danger" data-del-msg="${i}">Delete</button>
                </div>
                <p style="font-size:13.5px;line-height:1.5">${escapeHtml(m.message)}</p>
                <span style="font-size:11px;color:#7c685e">${escapeHtml(m.sentAt || '')}</span>
              </div>`
              )
              .join('')}</div>`
          : `<p class="admin-desc">No queries submitted yet.</p>`
      }
    `;
    main.querySelector('#clear-msgs')?.addEventListener('click', () => {
      window.localStorage.removeItem(MESSAGES_KEY);
      this._flash('Cleared all queries.');
      this._refreshSidebar();
      this._renderInboxView(main);
    });
    main.querySelectorAll('[data-del-msg]').forEach((b) =>
      b.addEventListener('click', () => {
        msgs.splice(Number(b.dataset.delMsg), 1);
        window.localStorage.setItem(MESSAGES_KEY, JSON.stringify(msgs));
        this._flash('Query deleted.');
        this._refreshSidebar();
        this._renderInboxView(main);
      })
    );
  }

  _renderSecurityView(main) {
    main.innerHTML = `
      <h2>Security &amp; Backup</h2>
      <p class="admin-desc">Change passcode (salted SHA-256 hash), export/import JSON backup, or reset all edits to defaults.</p>
      <form id="form-pass" class="admin-form">
        <div class="admin-row">
          <label>New Passcode <input type="password" name="nextPass" minlength="4" required /></label>
          <label>Confirm Passcode <input type="password" name="confirmPass" minlength="4" required /></label>
        </div>
        <button type="submit" class="admin-btn primary">Update Passcode</button>
      </form>
      <div class="admin-divider"></div>
      <div class="admin-actions-row">
        <button type="button" class="admin-btn ghost" id="btn-export">Download JSON Backup</button>
        <label class="admin-btn ghost" style="cursor:pointer">
          Import JSON <input type="file" id="input-import" accept="application/json" style="display:none" />
        </label>
        <button type="button" class="admin-btn danger-btn" id="btn-reset-all">Reset All to Defaults</button>
      </div>
    `;

    main.querySelector('#form-pass').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (fd.get('nextPass') !== fd.get('confirmPass')) return this._flash('Passcodes do not match.', 'err');
      this.data.security = { passcodeHash: await hashPasscode(fd.get('nextPass')), updatedAt: new Date().toISOString() };
      this._persist('Admin passcode updated!');
      e.target.reset();
    });

    main.querySelector('#btn-export').addEventListener('click', () => {
      const blob = new Blob([exportPortfolioJson(this.data)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'vinay-3d-portfolio-backup.json'; a.click();
      URL.revokeObjectURL(url);
      this._flash('JSON backup downloaded.');
    });

    main.querySelector('#input-import').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        savePortfolioData(JSON.parse(await file.text()));
        this.data = loadPortfolioData();
        this._refreshSidebar();
        this._flash('Imported JSON backup!');
      } catch {
        this._flash('Invalid JSON file.', 'err');
      }
    });

    main.querySelector('#btn-reset-all').addEventListener('click', () => {
      if (!window.confirm('Reset all portfolio edits, hubs, slides, and passcode to defaults?')) return;
      this.data = resetPortfolioData();
      this._flash('Reset everything to defaults.');
      this._renderDashboard();
    });
  }
}
