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

const TABS = [
  { id: 'intro', label: '1. Objective & Intro' },
  { id: 'profile', label: '2. Profile & Contact' },
  { id: 'skills', label: '3. Skill Billboards' },
  { id: 'projects', label: '4. Project Slides' },
  { id: 'experience', label: '5. Experience & Honors' },
  { id: 'education', label: '6. Education Slides' },
  { id: 'track', label: '7. 3D Station & Track' },
  { id: 'security', label: '8. Security' },
];

/**
 * Exclusive /admin CMS route protected by a passcode gate.
 * Provides 8 tabs to edit every section of the 3D portfolio with instant localStorage persistence.
 */
export class AdminPanel {
  constructor(root) {
    this.root = root;
    this.data = loadPortfolioData();
    this.activeTab = 'intro';
    this.unlocked = isAdminUnlocked();
    this.statusMsg = '';
    this.statusKind = 'ok';

    // Hide the 3D canvas cleanly on /admin route
    const canvas = document.querySelector('#webgl');
    if (canvas) canvas.style.display = 'none';
    document.body.classList.add('admin-mode');
    document.title = 'Admin CMS — Vinay Singh 3D Portfolio';

    this.render();
  }

  _flash(msg, kind = 'ok') {
    this.statusMsg = msg;
    this.statusKind = kind;
    const el = this.root.querySelector('#admin-status');
    if (el) {
      el.textContent = msg;
      el.className = `admin-status visible ${kind}`;
      clearTimeout(this._flashTimer);
      this._flashTimer = setTimeout(() => el.classList.remove('visible'), 3000);
    }
  }

  _persist(msg = 'Saved to localStorage — live 3D portfolio updated!') {
    savePortfolioData(this.data);
    this._flash(msg, 'ok');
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
          <p>Enter your admin passcode to edit resume slides, sequential skill billboards, contact details, and 3D circuit settings.</p>
          <input type="password" id="admin-pass-input" placeholder="Enter passcode" autocomplete="current-password" required />
          <button type="submit" class="admin-btn primary">Unlock Admin Panel</button>
          <div class="admin-gate-error" id="admin-gate-error"></div>
          <a href="/" class="admin-back-link">← Back to 3D Portfolio</a>
          <div class="admin-hint">Default passcode: <code>${DEFAULT_PASSCODE}</code> (change it in Security tab).</div>
        </form>
      </div>
    `;

    this.root.querySelector('#admin-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = this.root.querySelector('#admin-pass-input').value;
      const err = this.root.querySelector('#admin-gate-error');
      const ok = await verifyPasscode(input, this.data);
      if (ok) {
        this.unlocked = true;
        setAdminUnlocked(true);
        this.render();
      } else {
        err.textContent = 'Incorrect passcode. Please try again.';
      }
    });
  }

  _renderDashboard() {
    this.root.innerHTML = `
      <div class="admin-shell">
        <header class="admin-header">
          <div>
            <div class="admin-eyebrow">PORTFOLIO CMS · /ADMIN</div>
            <h1>${escapeHtml(this.data.profile.name)} — Control Panel</h1>
          </div>
          <div class="admin-header-actions">
            <span class="admin-status" id="admin-status">${escapeHtml(this.statusMsg)}</span>
            <a href="/" class="admin-btn ghost">View 3D Portfolio ↗</a>
            <button class="admin-btn ghost" id="admin-lock-btn" type="button">Lock</button>
          </div>
        </header>

        <div class="admin-layout">
          <nav class="admin-tabs" aria-label="Admin sections">
            ${TABS.map(
              (t) =>
                `<button type="button" class="admin-tab ${this.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
            ).join('')}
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

    this.root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.tab;
        this.root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b === btn));
        this._renderTabContent();
      });
    });

    this._renderTabContent();
  }

  _renderTabContent() {
    const main = this.root.querySelector('#admin-main');
    switch (this.activeTab) {
      case 'intro': this._renderIntroTab(main); break;
      case 'profile': this._renderProfileTab(main); break;
      case 'skills': this._renderSkillsTab(main); break;
      case 'projects': this._renderProjectsTab(main); break;
      case 'experience': this._renderExperienceTab(main); break;
      case 'education': this._renderEducationTab(main); break;
      case 'track': this._renderTrackTab(main); break;
      case 'security': this._renderSecurityTab(main); break;
      default: break;
    }
  }

  _renderIntroTab(main) {
    const i = this.data.intro;
    main.innerHTML = `
      <h2>Objective & Intro Overlay</h2>
      <p class="admin-desc">Controls the Start Plaza welcome overlay and the knockable 3D letters on the infield.</p>
      <form id="form-intro" class="admin-form">
        <label>Top Badge <input name="badge" value="${escapeHtml(i.badge)}" /></label>
        <label>Headline <input name="headline" value="${escapeHtml(i.headline)}" /></label>
        <label>Subheadline <input name="subheadline" value="${escapeHtml(i.subheadline)}" /></label>
        <label>Career Objective (verbatim on Start Plaza)
          <textarea name="careerObjective" rows="5">${escapeHtml(i.careerObjective)}</textarea>
        </label>
        <div class="admin-row">
          <label>Start Button Label <input name="ctaLabel" value="${escapeHtml(i.ctaLabel)}" /></label>
          <label>3D Knockable Letters (A–Z, max 10) <input name="plazaText" maxlength="10" value="${escapeHtml(i.plazaText)}" /></label>
        </div>
        <button type="submit" class="admin-btn primary">Save Objective & Intro</button>
      </form>
    `;
    main.querySelector('#form-intro').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      this.data.intro = {
        badge: fd.get('badge').trim(),
        headline: fd.get('headline').trim(),
        subheadline: fd.get('subheadline').trim(),
        careerObjective: fd.get('careerObjective').trim(),
        ctaLabel: fd.get('ctaLabel').trim() || 'Start Driving',
        plazaText: fd.get('plazaText').trim().toUpperCase() || 'VINAY',
      };
      this._persist('Objective & Intro saved!');
    });
  }

  _renderProfileTab(main) {
    const p = this.data.profile;
    main.innerHTML = `
      <h2>Profile Summary & Contact Info</h2>
      <p class="admin-desc">Synced automatically to the Start Plaza intro overlay and Contact Hub station.</p>
      <form id="form-profile" class="admin-form">
        <div class="admin-row">
          <label>Full Name <input name="name" value="${escapeHtml(p.name)}" /></label>
          <label>Role / Title <input name="role" value="${escapeHtml(p.role)}" /></label>
        </div>
        <div class="admin-row">
          <label>Location <input name="location" value="${escapeHtml(p.location)}" /></label>
          <label>Availability Banner <input name="availability" value="${escapeHtml(p.availability)}" /></label>
        </div>
        <label>Summary <textarea name="summary" rows="4">${escapeHtml(p.summary)}</textarea></label>
        <div class="admin-row">
          <label>Email <input type="email" name="email" value="${escapeHtml(p.email)}" /></label>
          <label>Phone <input name="phone" value="${escapeHtml(p.phone)}" /></label>
        </div>
        <div class="admin-row">
          <label>LinkedIn URL <input name="linkedin" value="${escapeHtml(p.linkedin)}" /></label>
          <label>GitHub URL <input name="github" value="${escapeHtml(p.github)}" /></label>
        </div>
        <button type="submit" class="admin-btn primary">Save Profile & Contact</button>
      </form>
    `;
    main.querySelector('#form-profile').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      this.data.profile = {
        ...this.data.profile,
        name: fd.get('name').trim(),
        role: fd.get('role').trim(),
        location: fd.get('location').trim(),
        availability: fd.get('availability').trim(),
        summary: fd.get('summary').trim(),
        email: fd.get('email').trim(),
        phone: fd.get('phone').trim(),
        linkedin: fd.get('linkedin').trim(),
        github: fd.get('github').trim(),
      };
      this._persist('Profile & Contact saved!');
    });
  }

  _renderSkillsTab(main) {
    const list = this.data.skills;
    main.innerHTML = `
      <div class="admin-section-head">
        <div>
          <h2>Skill Billboards (${list.length} Sequential Signs)</h2>
          <p class="admin-desc">Reorder, add, or edit the sequential roadside billboards leading into the Skills Arena and the arena grid slide.</p>
        </div>
        <button type="button" class="admin-btn primary" id="add-skill">+ Add Skill</button>
      </div>
      <div class="admin-list" id="skills-list">
        ${list
          .map(
            (s, i) => `
          <div class="admin-item" data-idx="${i}">
            <div class="admin-item-head">
              <strong>#${String(i + 1).padStart(2, '0')} · ${escapeHtml(s.name)}</strong>
              <div class="admin-item-tools">
                <button type="button" class="tool-btn" data-move="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="tool-btn" data-move="1" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="tool-btn danger" data-del="${i}">Delete</button>
              </div>
            </div>
            <div class="admin-row three">
              <label>Name <input data-field="name" value="${escapeHtml(s.name)}" /></label>
              <label>Category <input data-field="category" value="${escapeHtml(s.category)}" /></label>
              <label>Level <input data-field="level" value="${escapeHtml(s.level || '')}" /></label>
            </div>
            <div class="admin-row">
              <label>Short Note <input data-field="note" value="${escapeHtml(s.note || '')}" /></label>
              <label>Accent Color <input type="color" data-field="color" value="${escapeHtml(s.color || '#e0633e')}" /></label>
            </div>
          </div>`
          )
          .join('')}
      </div>
      <button type="button" class="admin-btn primary" id="save-skills" style="margin-top:14px">Save All Skills</button>
    `;

    const syncFromDom = () => {
      main.querySelectorAll('.admin-item').forEach((card, i) => {
        card.querySelectorAll('[data-field]').forEach((el) => {
          list[i][el.dataset.field] = el.value.trim();
        });
      });
    };

    main.querySelector('#add-skill').addEventListener('click', () => {
      syncFromDom();
      list.push({ id: `sk-${Date.now()}`, name: 'New Skill', category: 'Tech', level: 'Core', color: '#4d8b55', note: '' });
      this._persist('Skill added!');
      this._renderSkillsTab(main);
    });

    main.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        const i = Number(btn.closest('.admin-item').dataset.idx);
        const target = i + Number(btn.dataset.move);
        if (target < 0 || target >= list.length) return;
        [list[i], list[target]] = [list[target], list[i]];
        this._persist('Reordered skills!');
        this._renderSkillsTab(main);
      });
    });

    main.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        list.splice(Number(btn.dataset.del), 1);
        this._persist('Skill removed!');
        this._renderSkillsTab(main);
      });
    });

    main.querySelector('#save-skills').addEventListener('click', () => {
      syncFromDom();
      this._persist('Skills saved!');
    });
  }

  _renderProjectsTab(main) {
    const list = this.data.projects;
    main.innerHTML = `
      <div class="admin-section-head">
        <div>
          <h2>Project Slides (${list.length})</h2>
          <p class="admin-desc">Shown inside the Projects Showcase slideshow drawer.</p>
        </div>
        <button type="button" class="admin-btn primary" id="add-proj">+ Add Project</button>
      </div>
      <div class="admin-list">
        ${list
          .map(
            (p, i) => `
          <div class="admin-item" data-idx="${i}">
            <div class="admin-item-head">
              <strong>Slide ${i + 1} · ${escapeHtml(p.title)}</strong>
              <div class="admin-item-tools">
                <button type="button" class="tool-btn" data-move="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="tool-btn" data-move="1" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="tool-btn danger" data-del="${i}">Delete</button>
              </div>
            </div>
            <div class="admin-row three">
              <label>Title <input data-field="title" value="${escapeHtml(p.title)}" /></label>
              <label>Category <input data-field="category" value="${escapeHtml(p.category)}" /></label>
              <label>Year / Period <input data-field="period" value="${escapeHtml(p.period)}" /></label>
            </div>
            <label>Description <textarea data-field="description" rows="2">${escapeHtml(p.description)}</textarea></label>
            <div class="admin-row">
              <label>Tech Stack (comma separated) <input data-field="tech" value="${escapeHtml((p.tech || []).join(', '))}" /></label>
              <label>Accent Color <input type="color" data-field="accent" value="${escapeHtml(p.accent || '#3b82b8')}" /></label>
            </div>
            <label>Highlights (one bullet per line) <textarea data-field="highlights" rows="3">${escapeHtml((p.highlights || []).join('\n'))}</textarea></label>
            <div class="admin-row">
              <label>Live / Demo URL <input data-field="demoUrl" value="${escapeHtml(p.demoUrl || '')}" /></label>
              <label>GitHub Repo URL <input data-field="repoUrl" value="${escapeHtml(p.repoUrl || '')}" /></label>
            </div>
          </div>`
          )
          .join('')}
      </div>
      <button type="button" class="admin-btn primary" id="save-proj" style="margin-top:14px">Save All Project Slides</button>
    `;

    const syncFromDom = () => {
      main.querySelectorAll('.admin-item').forEach((card, i) => {
        card.querySelectorAll('[data-field]').forEach((el) => {
          const k = el.dataset.field;
          if (k === 'tech') list[i].tech = el.value.split(',').map((s) => s.trim()).filter(Boolean);
          else if (k === 'highlights') list[i].highlights = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
          else list[i][k] = el.value.trim();
        });
      });
    };

    main.querySelector('#add-proj').addEventListener('click', () => {
      syncFromDom();
      list.push({
        id: `proj-${Date.now()}`, title: 'New Project', category: 'Full-Stack App', period: '2026',
        accent: '#3b82b8', tech: ['JavaScript'], description: '', highlights: [], demoUrl: '', repoUrl: '',
      });
      this._persist('Project slide added!');
      this._renderProjectsTab(main);
    });
    main.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        const i = Number(btn.closest('.admin-item').dataset.idx);
        const t = i + Number(btn.dataset.move);
        if (t < 0 || t >= list.length) return;
        [list[i], list[t]] = [list[t], list[i]];
        this._persist('Reordered projects!');
        this._renderProjectsTab(main);
      });
    });
    main.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        list.splice(Number(btn.dataset.del), 1);
        this._persist('Project removed!');
        this._renderProjectsTab(main);
      });
    });
    main.querySelector('#save-proj').addEventListener('click', () => { syncFromDom(); this._persist('Projects saved!'); });
  }

  _renderExperienceTab(main) {
    const list = this.data.experience;
    main.innerHTML = `
      <div class="admin-section-head">
        <div>
          <h2>Experience & Honors Slides (${list.length})</h2>
          <p class="admin-desc">Covers internships, camps, and certifications/honors.</p>
        </div>
        <button type="button" class="admin-btn primary" id="add-exp">+ Add Entry</button>
      </div>
      <div class="admin-list">
        ${list
          .map(
            (e, i) => `
          <div class="admin-item" data-idx="${i}">
            <div class="admin-item-head">
              <strong>Slide ${i + 1} · ${escapeHtml(e.title)}</strong>
              <div class="admin-item-tools">
                <button type="button" class="tool-btn" data-move="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="tool-btn" data-move="1" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="tool-btn danger" data-del="${i}">Delete</button>
              </div>
            </div>
            <div class="admin-row three">
              <label>Title <input data-field="title" value="${escapeHtml(e.title)}" /></label>
              <label>Organization <input data-field="org" value="${escapeHtml(e.org)}" /></label>
              <label>Period <input data-field="period" value="${escapeHtml(e.period)}" /></label>
            </div>
            <div class="admin-row">
              <label>Type (Internship / Honor / Camp) <input data-field="type" value="${escapeHtml(e.type)}" /></label>
              <label>Accent Color <input type="color" data-field="accent" value="${escapeHtml(e.accent || '#d9912b')}" /></label>
            </div>
            <label>Description <textarea data-field="description" rows="2">${escapeHtml(e.description)}</textarea></label>
            <label>Highlights (one per line) <textarea data-field="highlights" rows="2">${escapeHtml((e.highlights || []).join('\n'))}</textarea></label>
          </div>`
          )
          .join('')}
      </div>
      <button type="button" class="admin-btn primary" id="save-exp" style="margin-top:14px">Save Experience & Honors</button>
    `;

    const syncFromDom = () => {
      main.querySelectorAll('.admin-item').forEach((card, i) => {
        card.querySelectorAll('[data-field]').forEach((el) => {
          if (el.dataset.field === 'highlights') list[i].highlights = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
          else list[i][el.dataset.field] = el.value.trim();
        });
      });
    };

    main.querySelector('#add-exp').addEventListener('click', () => {
      syncFromDom();
      list.push({ id: `exp-${Date.now()}`, type: 'Honor', period: '2026', title: 'New Milestone', org: '', accent: '#d9912b', description: '', highlights: [] });
      this._persist('Entry added!');
      this._renderExperienceTab(main);
    });
    main.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        const i = Number(btn.closest('.admin-item').dataset.idx);
        const t = i + Number(btn.dataset.move);
        if (t < 0 || t >= list.length) return;
        [list[i], list[t]] = [list[t], list[i]];
        this._persist('Reordered!');
        this._renderExperienceTab(main);
      });
    });
    main.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        list.splice(Number(btn.dataset.del), 1);
        this._persist('Removed!');
        this._renderExperienceTab(main);
      });
    });
    main.querySelector('#save-exp').addEventListener('click', () => { syncFromDom(); this._persist('Experience & Honors saved!'); });
  }

  _renderEducationTab(main) {
    const list = this.data.education;
    main.innerHTML = `
      <div class="admin-section-head">
        <div>
          <h2>Education Slides (${list.length})</h2>
          <p class="admin-desc">Shown in the Education Plaza slideshow drawer.</p>
        </div>
        <button type="button" class="admin-btn primary" id="add-edu">+ Add Education</button>
      </div>
      <div class="admin-list">
        ${list
          .map(
            (e, i) => `
          <div class="admin-item" data-idx="${i}">
            <div class="admin-item-head">
              <strong>Slide ${i + 1} · ${escapeHtml(e.degree)}</strong>
              <div class="admin-item-tools">
                <button type="button" class="tool-btn" data-move="-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="tool-btn" data-move="1" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="tool-btn danger" data-del="${i}">Delete</button>
              </div>
            </div>
            <div class="admin-row">
              <label>Degree / Program <input data-field="degree" value="${escapeHtml(e.degree)}" /></label>
              <label>Institution <input data-field="institution" value="${escapeHtml(e.institution)}" /></label>
            </div>
            <div class="admin-row three">
              <label>Period <input data-field="period" value="${escapeHtml(e.period)}" /></label>
              <label>Score / CGPA <input data-field="score" value="${escapeHtml(e.score)}" /></label>
              <label>Accent Color <input type="color" data-field="accent" value="${escapeHtml(e.accent || '#6b63b5')}" /></label>
            </div>
            <label>Highlights (one per line) <textarea data-field="highlights" rows="2">${escapeHtml((e.highlights || []).join('\n'))}</textarea></label>
          </div>`
          )
          .join('')}
      </div>
      <button type="button" class="admin-btn primary" id="save-edu" style="margin-top:14px">Save Education Slides</button>
    `;

    const syncFromDom = () => {
      main.querySelectorAll('.admin-item').forEach((card, i) => {
        card.querySelectorAll('[data-field]').forEach((el) => {
          if (el.dataset.field === 'highlights') list[i].highlights = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
          else list[i][el.dataset.field] = el.value.trim();
        });
      });
    };

    main.querySelector('#add-edu').addEventListener('click', () => {
      syncFromDom();
      list.push({ id: `edu-${Date.now()}`, degree: 'New Program', institution: '', period: '', score: '', accent: '#6b63b5', highlights: [] });
      this._persist('Education slide added!');
      this._renderEducationTab(main);
    });
    main.querySelectorAll('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        const i = Number(btn.closest('.admin-item').dataset.idx);
        const t = i + Number(btn.dataset.move);
        if (t < 0 || t >= list.length) return;
        [list[i], list[t]] = [list[t], list[i]];
        this._persist('Reordered!');
        this._renderEducationTab(main);
      });
    });
    main.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncFromDom();
        list.splice(Number(btn.dataset.del), 1);
        this._persist('Removed!');
        this._renderEducationTab(main);
      });
    });
    main.querySelector('#save-edu').addEventListener('click', () => { syncFromDom(); this._persist('Education saved!'); });
  }

  _renderTrackTab(main) {
    const ts = this.data.trackSettings;
    main.innerHTML = `
      <h2>3D Station & Track Settings</h2>
      <p class="admin-desc">Customize Day/Night defaults, interactive hurdle density, beacons, and all 6 station labels/colors.</p>
      <form id="form-track" class="admin-form">
        <div class="admin-row three">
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
          <div class="admin-checks">
            <label class="inline-check"><input type="checkbox" name="showBeacons" ${ts.showBeacons !== false ? 'checked' : ''} /> Station Sky Beacons</label>
            <label class="inline-check"><input type="checkbox" name="autoOpenDrawer" ${ts.autoOpenDrawer !== false ? 'checked' : ''} /> Auto-open on stop</label>
          </div>
        </div>
        <h3 style="margin:12px 0 6px;font-size:15px">Hubs / Stations — Labels, Output Data & Clear Controls</h3>
        <div class="admin-list">
          ${ts.stations
            .map(
              (st, i) => {
                const ct = st.contentType || st.id;
                const opts = [
                  ['intro', 'Objective & Intro'],
                  ['profile', 'Profile & Stats'],
                  ['skills', 'Skills Grid'],
                  ['projects', 'Project Slides'],
                  ['experience', 'Experience & Honors'],
                  ['education', 'Education Slides'],
                  ['contact', 'Contact Details + Query Form'],
                  ['custom', 'Custom Slides (Edit Below)'],
                  ['none', 'Empty (No Data Shown)'],
                ];
                const customSlides = Array.isArray(st.customSlides) ? st.customSlides : [];
                return `
            <div class="admin-item compact" data-st="${i}">
              <div class="admin-item-head">
                <strong>#0${st.number} · ${escapeHtml(st.label)}</strong>
                <div class="admin-item-tools">
                  <button type="button" class="tool-btn" data-edit-ct="${escapeHtml(ct)}" ${ct === 'none' || ct === 'profile' || ct === 'custom' ? 'disabled' : ''}>Edit Data →</button>
                  <button type="button" class="tool-btn danger" data-clear-st="${i}" ${ct === 'none' ? 'disabled' : ''}>Delete Info</button>
                </div>
              </div>
              <div class="admin-row">
                <label>Full Label <input data-sfield="label" value="${escapeHtml(st.label)}" /></label>
                <label>Show Data on This Hub
                  <select data-sfield="contentType" data-ct-select="${i}">
                    ${opts.map(([v, l]) => `<option value="${v}" ${ct === v ? 'selected' : ''}>${l}</option>`).join('')}
                  </select>
                </label>
              </div>
              <div class="admin-row">
                <label>HUD Chip Label <input data-sfield="shortLabel" value="${escapeHtml(st.shortLabel || st.label)}" /></label>
                <label>Ring / Beacon Color <input type="color" data-sfield="color" value="${escapeHtml(st.color)}" /></label>
              </div>
              ${
                ct === 'custom'
                  ? `<div style="border-top:1px solid #e0cfba;padding-top:10px;display:flex;flex-direction:column;gap:8px">
                      <div class="admin-item-head">
                        <span style="font-size:12px;font-weight:700;color:#6d28d9">Custom Slides (${customSlides.length})</span>
                        <button type="button" class="tool-btn" data-add-custom="${i}">+ Add Custom Slide</button>
                      </div>
                      ${customSlides
                        .map(
                          (cs, ci) => `
                        <div class="admin-item" style="background:#fff" data-cst="${i}" data-csi="${ci}">
                          <div class="admin-item-head">
                            <span style="font-size:12px;font-weight:700">Slide ${ci + 1}</span>
                            <button type="button" class="tool-btn danger" data-del-custom="${i}:${ci}">Remove</button>
                          </div>
                          <div class="admin-row three">
                            <label>Title <input data-cfield="title" value="${escapeHtml(cs.title || '')}" /></label>
                            <label>Ribbon Text <input data-cfield="ribbon" value="${escapeHtml(cs.ribbon || '')}" /></label>
                            <label>Badge <input data-cfield="badge" value="${escapeHtml(cs.badge || '')}" /></label>
                          </div>
                          <label>Body Text <textarea data-cfield="body" rows="2">${escapeHtml(cs.body || '')}</textarea></label>
                          <label>Bullets (one per line) <textarea data-cfield="highlights" rows="2">${escapeHtml((cs.highlights || []).join('\n'))}</textarea></label>
                          <div class="admin-row">
                            <label>Link URL (optional) <input data-cfield="url" value="${escapeHtml(cs.url || '')}" /></label>
                            <label>Accent Color <input type="color" data-cfield="accent" value="${escapeHtml(cs.accent || st.color || '#7c3aed')}" /></label>
                          </div>
                        </div>`
                        )
                        .join('')}
                    </div>`
                  : ''
              }
            </div>`;
              }
            )
            .join('')}
        </div>
        <button type="submit" class="admin-btn primary">Save Track & Station Settings</button>
      </form>
    `;
    const syncTrackFromDom = () => {
      const form = main.querySelector('#form-track');
      const fd = new FormData(form);
      ts.defaultTheme = fd.get('defaultTheme');
      ts.hurdleDensity = fd.get('hurdleDensity');
      ts.showBeacons = fd.get('showBeacons') === 'on';
      ts.autoOpenDrawer = fd.get('autoOpenDrawer') === 'on';
      main.querySelectorAll('[data-st]').forEach((card, i) => {
        card.querySelectorAll('[data-sfield]').forEach((el) => {
          ts.stations[i][el.dataset.sfield] = el.value.trim();
        });
      });
      main.querySelectorAll('[data-cst]').forEach((card) => {
        const si = Number(card.dataset.cst);
        const ci = Number(card.dataset.csi);
        if (!Array.isArray(ts.stations[si].customSlides)) ts.stations[si].customSlides = [];
        const slide = ts.stations[si].customSlides[ci];
        if (!slide) return;
        card.querySelectorAll('[data-cfield]').forEach((el) => {
          const f = el.dataset.cfield;
          if (f === 'highlights') slide.highlights = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
          else slide[f] = el.value.trim();
        });
      });
    };

    // Re-render inline custom slide editor immediately when switching dropdown to/from Custom
    main.querySelectorAll('[data-ct-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        syncTrackFromDom();
        const si = Number(sel.dataset.ctSelect);
        if (sel.value === 'custom' && !ts.stations[si].customSlides?.length) {
          ts.stations[si].customSlides = [
            { title: ts.stations[si].label, ribbon: '', badge: 'Custom', body: '', highlights: [], url: '', accent: ts.stations[si].color || '#7c3aed' },
          ];
        }
        this._persist(`Updated data type for ${ts.stations[si].label}`);
        this._renderTrackTab(main);
      });
    });

    main.querySelectorAll('[data-add-custom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncTrackFromDom();
        const si = Number(btn.dataset.addCustom);
        if (!Array.isArray(ts.stations[si].customSlides)) ts.stations[si].customSlides = [];
        ts.stations[si].customSlides.push({
          title: 'New Custom Slide', ribbon: '', badge: '', body: '', highlights: [], url: '', accent: ts.stations[si].color || '#7c3aed',
        });
        this._persist('Custom slide added!');
        this._renderTrackTab(main);
      });
    });

    main.querySelectorAll('[data-del-custom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncTrackFromDom();
        const [si, ci] = btn.dataset.delCustom.split(':').map(Number);
        ts.stations[si].customSlides?.splice(ci, 1);
        this._persist('Custom slide removed!');
        this._renderTrackTab(main);
      });
    });

    main.querySelectorAll('[data-clear-st]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncTrackFromDom();
        const idx = Number(btn.dataset.clearSt);
        ts.stations[idx].contentType = 'none';
        this._persist(`Cleared data from ${ts.stations[idx].label}!`);
        this._renderTrackTab(main);
      });
    });

    main.querySelectorAll('[data-edit-ct]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ct = btn.dataset.editCt;
        const tabMap = { intro: 'intro', skills: 'skills', projects: 'projects', experience: 'experience', education: 'education', contact: 'profile' };
        const nextTab = tabMap[ct];
        if (!nextTab) return;
        this.activeTab = nextTab;
        this.root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === nextTab));
        this._renderTabContent();
      });
    });

    main.querySelector('#form-track').addEventListener('submit', (e) => {
      e.preventDefault();
      syncTrackFromDom();
      this._persist('Track & Station settings saved!');
    });
  }

  _renderSecurityTab(main) {
    main.innerHTML = `
      <h2>Security & Reset</h2>
      <p class="admin-desc">Manage the /admin passcode (stored as a salted SHA-256 hash in localStorage), back up JSON, or reset defaults.</p>
      <form id="form-pass" class="admin-form">
        <div class="admin-row">
          <label>New Passcode <input type="password" name="nextPass" minlength="4" placeholder="At least 4 characters" required /></label>
          <label>Confirm Passcode <input type="password" name="confirmPass" minlength="4" required /></label>
        </div>
        <button type="submit" class="admin-btn primary">Update Passcode</button>
      </form>

      <div class="admin-divider"></div>
      <h3>Backup & Restore</h3>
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
      const a = fd.get('nextPass');
      const b = fd.get('confirmPass');
      if (a !== b) {
        this._flash('Passcodes do not match.', 'err');
        return;
      }
      this.data.security = {
        passcodeHash: await hashPasscode(a),
        updatedAt: new Date().toISOString(),
      };
      this._persist('Admin passcode updated!');
      e.target.reset();
    });

    main.querySelector('#btn-export').addEventListener('click', () => {
      const blob = new Blob([exportPortfolioJson(this.data)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vinay-3d-portfolio-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      this._flash('JSON backup downloaded.');
    });

    main.querySelector('#input-import').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        savePortfolioData(parsed);
        this.data = loadPortfolioData();
        this._flash('Imported JSON backup successfully!');
      } catch {
        this._flash('Invalid JSON file.', 'err');
      }
    });

    main.querySelector('#btn-reset-all').addEventListener('click', () => {
      if (!window.confirm('Reset all portfolio edits, skills, slides, and passcode to defaults?')) return;
      this.data = resetPortfolioData();
      this._flash('Reset all settings to defaults.');
      this._renderDashboard();
    });
  }
}
