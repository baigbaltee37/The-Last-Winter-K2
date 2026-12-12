// ============================================================================
// NUTECH CAMPUS COMPANION — INTERACTIVE PORTAL APPLICATION CONTROLLER
// Handles preloader, 3D Hero HUD dock, interactive Student Dashboard,
// Lost & Found directory & modals, Scholarship discovery, Societies,
// scroll-reveal animations, pointer 3D tilt, and magnetic button feel.
// ============================================================================

import {
  SAMPLE_LOST_FOUND,
  SAMPLE_SCHOLARSHIPS,
  SAMPLE_SOCIETIES,
  SAMPLE_ANNOUNCEMENTS,
  INITIAL_ACTIVITIES,
  TEAM_MEMBERS,
} from './data.js';
import { initHero3DScene } from './scene3d.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mutable in-memory prototype state (clearly sample demo state)
const state = {
  items: SAMPLE_LOST_FOUND.map((item) => ({ ...item })),
  scholarships: SAMPLE_SCHOLARSHIPS.map((sch) => ({ ...sch, documents: [...sch.documents] })),
  societies: SAMPLE_SOCIETIES.map((soc) => ({ ...soc, activities: [...soc.activities] })),
  announcements: SAMPLE_ANNOUNCEMENTS.map((ann) => ({ ...ann })),
  activities: INITIAL_ACTIVITIES.map((act) => ({ ...act })),
  dashTab: 'overview',
  lfFilter: { search: '', type: 'All', category: 'All' },
  scholFilter: { search: '', category: 'All' },
  dockCollapsed: false,
  autoOrbit: !prefersReducedMotion,
};

const CATEGORY_IMAGES = {
  Electronics: '/images/campus-ieee.jpg',
  'ID Cards': '/images/campus-library.jpg',
  Books: '/images/campus-library.jpg',
  Accessories: '/images/nutech-campus.jpg',
};

let sceneApi = null;
let toastTimer = null;
let lastFocusedEl = null;

// Safe HTML escaping for all dynamic strings
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  requestAnimationFrame(() => {
    toastEl.classList.add('is-visible');
  });
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('is-visible');
    window.setTimeout(() => {
      toastEl.hidden = true;
    }, 260);
  }, 3200);
}

// ============================================================================
// PRELOADER & HERO REVEAL
// ============================================================================
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const fill = document.getElementById('preloader-fill');

  if (!preloader || !fill) {
    document.body.classList.add('is-ready');
    return;
  }

  if (prefersReducedMotion) {
    fill.style.width = '100%';
    preloader.classList.add('is-done');
    document.body.classList.add('is-ready');
    return;
  }

  requestAnimationFrame(() => {
    fill.style.width = '68%';
  });

  window.setTimeout(() => {
    fill.style.width = '100%';
  }, 180);

  window.setTimeout(() => {
    preloader.classList.add('is-done');
    document.body.classList.add('is-ready');
  }, 460);
}

// ============================================================================
// MODAL SYSTEM (Accessible Dialog with Escape & Backdrop Close)
// ============================================================================
function openModal({ kicker, title, html }) {
  const backdrop = document.getElementById('modal-backdrop');
  const kickerEl = document.getElementById('modal-kicker');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (!backdrop || !kickerEl || !titleEl || !bodyEl) return;

  lastFocusedEl = document.activeElement;
  kickerEl.textContent = kicker || 'Details';
  titleEl.textContent = title || 'NUTECH Campus Companion';
  bodyEl.innerHTML = html;

  backdrop.hidden = false;
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    const firstInput = bodyEl.querySelector('input, select, textarea, button');
    if (firstInput) firstInput.focus();
  });
}

function closeModal() {
  const backdrop = document.getElementById('modal-backdrop');
  if (!backdrop || backdrop.hidden) return;

  backdrop.classList.remove('is-open');
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  window.setTimeout(() => {
    backdrop.hidden = true;
    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) bodyEl.innerHTML = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }, 220);
}

function initModalEvents() {
  const backdrop = document.getElementById('modal-backdrop');
  const closeBtn = document.getElementById('modal-close-btn');

  closeBtn?.addEventListener('click', closeModal);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// ============================================================================
// 3D HERO HUD CONTROLS & CTA WIRING
// ============================================================================
function initHeroControls() {
  const mountEl = document.getElementById('hero-3d-mount');
  const fallbackEl = document.getElementById('hero-3d-fallback');
  sceneApi = initHero3DScene(mountEl, fallbackEl);

  const dockButtons = document.querySelectorAll('.dock-btn[data-preset]');
  dockButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset');
      dockButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      sceneApi?.focusPreset(preset);
    });
  });

  const autoOrbitBtn = document.getElementById('auto-orbit-btn');
  if (autoOrbitBtn) {
    const syncOrbitButton = () => {
      autoOrbitBtn.textContent = state.autoOrbit ? 'Auto Orbit: On' : 'Auto Orbit: Off';
      autoOrbitBtn.classList.toggle('active', state.autoOrbit);
      autoOrbitBtn.setAttribute('aria-pressed', String(state.autoOrbit));
    };
    syncOrbitButton();
    autoOrbitBtn.addEventListener('click', () => {
      state.autoOrbit = !state.autoOrbit;
      sceneApi?.setAutoOrbit(state.autoOrbit);
      syncOrbitButton();
    });
  }

  const dockToggleBtn = document.getElementById('dock-toggle-btn');
  const dockToggleLabel = document.getElementById('dock-toggle-label');
  const sceneDock = document.getElementById('scene-dock');
  dockToggleBtn?.addEventListener('click', () => {
    state.dockCollapsed = !state.dockCollapsed;
    sceneDock?.classList.toggle('is-collapsed', state.dockCollapsed);
    dockToggleBtn.setAttribute('aria-expanded', String(!state.dockCollapsed));
    if (dockToggleLabel) {
      dockToggleLabel.textContent = state.dockCollapsed ? 'Show 3D Controls' : 'Hide 3D Controls';
    }
  });

  document.getElementById('hero-explore-btn')?.addEventListener('click', () => {
    sceneApi?.focusPreset('campus');
  });

  document.getElementById('hero-start-btn')?.addEventListener('click', openQuickStartModal);
  document.getElementById('nav-report-btn')?.addEventListener('click', () => openReportItemModal('Lost'));
  document.getElementById('kpi-quick-report')?.addEventListener('click', () => openReportItemModal('Lost'));
  document.getElementById('dash-add-sample-btn')?.addEventListener('click', () => openReportItemModal('Found'));
  document.getElementById('open-lost-modal-btn')?.addEventListener('click', () => openReportItemModal('Lost'));
  document.getElementById('open-found-modal-btn')?.addEventListener('click', () => openReportItemModal('Found'));
}

function openQuickStartModal() {
  openModal({
    kicker: 'Prototype Guide · NUTECH Islamabad',
    title: 'Choose a Campus Module',
    html: `
      <p style="margin:0;color:var(--text-soft);">
        Explore the three core modules built for NUTECH students. All entries shown are interactive prototype sample records stored in your current browser session.
      </p>
      <div class="compact-list">
        <button type="button" class="compact-row" data-quick-action="report-lost" style="text-align:left;cursor:pointer;">
          <div class="compact-meta">Module 01 · Lost &amp; Found</div>
          <div class="compact-title">Report a Lost or Found Belonging &rarr;</div>
          <p class="compact-sub">Publish an item notice directly to the campus board and live dashboard counters.</p>
        </button>
        <button type="button" class="compact-row" data-quick-action="go-scholarships" style="text-align:left;cursor:pointer;">
          <div class="compact-meta">Module 02 · Scholarships</div>
          <div class="compact-title">Inspect NUTECH, HEC &amp; PEEF Guides &rarr;</div>
          <p class="compact-sub">Compare eligibility criteria, required documents, and sample aid cycles.</p>
        </button>
        <button type="button" class="compact-row" data-quick-action="go-societies" style="text-align:left;cursor:pointer;">
          <div class="compact-meta">Module 03 · Societies</div>
          <div class="compact-title">Join IEEE, Sports, Media or Literary Society &rarr;</div>
          <p class="compact-sub">Review weekly meeting schedules and submit an interest inquiry.</p>
        </button>
      </div>
    `,
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl?.querySelector('[data-quick-action="report-lost"]')?.addEventListener('click', () => {
    openReportItemModal('Lost');
  });
  bodyEl?.querySelector('[data-quick-action="go-scholarships"]')?.addEventListener('click', () => {
    closeModal();
    document.getElementById('scholarships')?.scrollIntoView({ behavior: 'smooth' });
  });
  bodyEl?.querySelector('[data-quick-action="go-societies"]')?.addEventListener('click', () => {
    closeModal();
    document.getElementById('societies')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// ============================================================================
// STUDENT DASHBOARD RENDERING & TABS
// ============================================================================
function updateDashboardKpis() {
  const lostCount = state.items.filter((i) => i.type === 'Lost').length;
  const foundCount = state.items.filter((i) => i.type === 'Found').length;
  const totalMembers = state.societies.reduce((sum, s) => sum + s.membersCount, 0);

  const lfTotalEl = document.getElementById('kpi-lf-total');
  const lfSubEl = document.getElementById('kpi-lf-sub');
  const scholTotalEl = document.getElementById('kpi-schol-total');
  const socTotalEl = document.getElementById('kpi-soc-total');
  const socMembersEl = document.getElementById('kpi-soc-members');

  if (lfTotalEl) lfTotalEl.textContent = String(state.items.length);
  if (lfSubEl) lfSubEl.textContent = `${lostCount} Lost · ${foundCount} Found (Sample)`;
  if (scholTotalEl) scholTotalEl.textContent = String(state.scholarships.length);
  if (socTotalEl) socTotalEl.textContent = String(state.societies.length);
  if (socMembersEl) socMembersEl.textContent = `${totalMembers} interested members (Sample)`;
}

function renderDashboardContent() {
  updateDashboardKpis();

  const lfPreviewEl = document.getElementById('dash-lf-preview');
  if (lfPreviewEl) {
    lfPreviewEl.innerHTML = state.items
      .slice(0, 3)
      .map(
        (item) => `
          <button type="button" class="compact-row" data-inspect-item="${escapeHtml(item.id)}" style="text-align:left;cursor:pointer;width:100%;">
            <div class="compact-meta">${escapeHtml(item.type)} &middot; ${escapeHtml(item.category)}${item.resolved ? ' &middot; Resolved' : ''}</div>
            <div class="compact-title">${escapeHtml(item.itemName)}</div>
            <p class="compact-sub">${escapeHtml(item.location)}</p>
          </button>
        `
      )
      .join('');

    lfPreviewEl.querySelectorAll('[data-inspect-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.items.find((x) => x.id === btn.getAttribute('data-inspect-item'));
        if (found) openItemDetailModal(found);
      });
    });
  }

  const scholPreviewEl = document.getElementById('dash-schol-preview');
  if (scholPreviewEl) {
    scholPreviewEl.innerHTML = state.scholarships
      .slice(0, 3)
      .map(
        (sch) => `
          <button type="button" class="compact-row" data-inspect-schol="${escapeHtml(sch.id)}" style="text-align:left;cursor:pointer;width:100%;">
            <div class="compact-meta">${escapeHtml(sch.category)} &middot; ${escapeHtml(sch.coverage)}</div>
            <div class="compact-title">${escapeHtml(sch.title)}</div>
            <p class="compact-sub">${escapeHtml(sch.deadline)}</p>
          </button>
        `
      )
      .join('');

    scholPreviewEl.querySelectorAll('[data-inspect-schol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.scholarships.find((x) => x.id === btn.getAttribute('data-inspect-schol'));
        if (found) openScholarshipModal(found);
      });
    });
  }

  const actHtml = (list) =>
    list
      .map(
        (act) => `
          <div class="compact-row">
            <div class="compact-meta">${escapeHtml(act.category)} &middot; ${escapeHtml(act.time)}</div>
            <p class="compact-sub" style="color:var(--text-soft);">${escapeHtml(act.text)}</p>
          </div>
        `
      )
      .join('');

  const actPreviewEl = document.getElementById('dash-activity-preview');
  const actFullEl = document.getElementById('dash-activities-full');
  if (actPreviewEl) actPreviewEl.innerHTML = actHtml(state.activities.slice(0, 3));
  if (actFullEl) actFullEl.innerHTML = actHtml(state.activities);

  const annFullEl = document.getElementById('dash-announcements-full');
  if (annFullEl) {
    annFullEl.innerHTML = state.announcements
      .map(
        (ann) => `
          <article class="compact-row" style="padding:18px;">
            <div class="compact-meta">${escapeHtml(ann.tag)} &middot; ${escapeHtml(ann.date)}</div>
            <h4 class="compact-title" style="font-size:16px;margin-bottom:6px;">${escapeHtml(ann.title)}</h4>
            <p class="compact-sub">${escapeHtml(ann.detail)}</p>
          </article>
        `
      )
      .join('');
  }
}

function setDashTab(tabName) {
  state.dashTab = tabName;
  const tabs = document.querySelectorAll('.seg-tab[data-dash-tab]');
  tabs.forEach((tab) => {
    const isActive = tab.getAttribute('data-dash-tab') === tabName;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  const panels = {
    overview: document.getElementById('dash-panel-overview'),
    activities: document.getElementById('dash-panel-activities'),
    announcements: document.getElementById('dash-panel-announcements'),
  };

  Object.entries(panels).forEach(([key, panel]) => {
    if (!panel) return;
    panel.hidden = key !== tabName;
  });
}

function initDashboardTabs() {
  document.querySelectorAll('.seg-tab[data-dash-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      setDashTab(tab.getAttribute('data-dash-tab') || 'overview');
    });
  });

  document.querySelectorAll('[data-dash-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setDashTab(btn.getAttribute('data-dash-jump') || 'announcements');
    });
  });
}

// ============================================================================
// LOST & FOUND MODULE
// ============================================================================
function renderLostFoundGrid() {
  const grid = document.getElementById('lf-grid');
  if (!grid) return;

  const q = state.lfFilter.search.trim().toLowerCase();
  const filtered = state.items.filter((item) => {
    const matchType = state.lfFilter.type === 'All' || item.type === state.lfFilter.type;
    const matchCat = state.lfFilter.category === 'All' || item.category === state.lfFilter.category;
    const matchSearch =
      !q ||
      item.itemName.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchType && matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3 style="margin-bottom:6px;">No matching items found</h3>
        <p class="muted-meta" style="margin-bottom:16px;">Try clearing your search term or switching the type/category filter.</p>
        <button id="lf-reset-filters-btn" class="btn btn-glass btn-sm" type="button">Reset Filters</button>
      </div>
    `;
    document.getElementById('lf-reset-filters-btn')?.addEventListener('click', () => {
      state.lfFilter = { search: '', type: 'All', category: 'All' };
      const searchInput = document.getElementById('lf-search');
      if (searchInput) searchInput.value = '';
      syncFilterGroup('#lf-type-tabs .seg-tab', 'data-lf-type', 'All');
      syncFilterGroup('#lf-cat-tabs .seg-tab', 'data-lf-cat', 'All');
      renderLostFoundGrid();
    });
    return;
  }

  grid.innerHTML = filtered
    .map(
      (item) => `
        <article class="glass-card item-card tilt-card" data-item-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="Inspect ${escapeHtml(item.itemName)}">
          <div class="item-media">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.itemName)}" loading="lazy" referrerpolicy="no-referrer">
            <div class="item-media-scrim"></div>
          </div>
          <div class="item-body">
            <span class="unboxed-meta ${item.resolved ? 'status-resolved' : ''}">
              ${escapeHtml(item.type)} &middot; ${escapeHtml(item.category)}${item.resolved ? ' &middot; Claimed / Resolved (Demo)' : ''}
            </span>
            <h3 class="item-title">${escapeHtml(item.itemName)}</h3>
            <p class="item-desc">${escapeHtml(item.description)}</p>
            <div class="item-footer">
              <span>${escapeHtml(item.location)}</span>
              <span class="text-action">Inspect &rarr;</span>
            </div>
          </div>
        </article>
      `
    )
    .join('');

  grid.querySelectorAll('.item-card').forEach((card) => {
    const open = () => {
      const item = state.items.find((i) => i.id === card.getAttribute('data-item-id'));
      if (item) openItemDetailModal(item);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  bindTiltCards(grid);
}

function openItemDetailModal(item) {
  openModal({
    kicker: `${item.type} Report · ${item.category} · Sample Record`,
    title: item.itemName,
    html: `
      <img class="modal-hero-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.itemName)}" referrerpolicy="no-referrer">
      <div class="schol-specs">
        <div><strong>Status:</strong> ${item.resolved ? 'Claimed / Resolved (Demo)' : `${escapeHtml(item.type)} — Open Notice`}</div>
        <div><strong>Location:</strong> ${escapeHtml(item.location)}</div>
        <div><strong>Date Logged:</strong> ${escapeHtml(item.date)}</div>
        <div><strong>Reported By:</strong> ${escapeHtml(item.studentName)}</div>
        <div><strong>Contact:</strong> ${escapeHtml(item.contact)}</div>
      </div>
      <p style="margin:0;color:var(--text-soft);">${escapeHtml(item.description)}</p>
      <div class="card-actions-row">
        <button id="toggle-item-resolved-btn" class="btn btn-primary btn-sm" type="button">
          ${item.resolved ? 'Reopen Notice (Demo)' : 'Mark Claimed / Resolved (Demo)'}
        </button>
        <button id="modal-dismiss-btn" class="btn btn-glass btn-sm" type="button">Close</button>
      </div>
    `,
  });

  document.getElementById('toggle-item-resolved-btn')?.addEventListener('click', () => {
    item.resolved = !item.resolved;
    state.activities.unshift({
      id: `ACT-${Date.now()}`,
      category: 'Lost & Found',
      text: `${item.itemName} marked as ${item.resolved ? 'Claimed / Resolved' : 'Open'} (Prototype Demo).`,
      time: 'Just now',
    });
    renderLostFoundGrid();
    renderDashboardContent();
    closeModal();
    showToast(item.resolved ? 'Item marked resolved in demo state.' : 'Item notice reopened in demo state.');
  });

  document.getElementById('modal-dismiss-btn')?.addEventListener('click', closeModal);
}

function openReportItemModal(defaultType = 'Lost') {
  openModal({
    kicker: 'Lost & Found Submission · Prototype Demo',
    title: defaultType === 'Found' ? 'Report Found Item' : 'Report Lost Item',
    html: `
      <form id="lf-report-form" class="form-grid">
        <div class="form-group">
          <label class="form-label" for="lf-type">Report Type</label>
          <select id="lf-type" class="form-control" required>
            <option value="Lost" ${defaultType === 'Lost' ? 'selected' : ''}>Lost Item</option>
            <option value="Found" ${defaultType === 'Found' ? 'selected' : ''}>Found Item</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="lf-category">Category</label>
          <select id="lf-category" class="form-control" required>
            <option value="Electronics">Electronics</option>
            <option value="ID Cards">ID Cards</option>
            <option value="Books">Books</option>
            <option value="Accessories">Accessories</option>
          </select>
        </div>
        <div class="form-group full">
          <label class="form-label" for="lf-name">Item Name</label>
          <input id="lf-name" class="form-control" type="text" required maxlength="90" placeholder="e.g., Scientific Calculator, Student ID Card">
        </div>
        <div class="form-group">
          <label class="form-label" for="lf-location">Campus Location</label>
          <input id="lf-location" class="form-control" type="text" required maxlength="80" placeholder="e.g., Academic Block B · Lab 2">
        </div>
        <div class="form-group">
          <label class="form-label" for="lf-student">Your Name</label>
          <input id="lf-student" class="form-control" type="text" required maxlength="60" placeholder="e.g., Ali Raza">
        </div>
        <div class="form-group full">
          <label class="form-label" for="lf-contact">Campus Contact / Desk Note</label>
          <input id="lf-contact" class="form-control" type="text" required maxlength="90" placeholder="e.g., Student Affairs Desk or email">
        </div>
        <div class="form-group full">
          <label class="form-label" for="lf-desc">Item Description</label>
          <textarea id="lf-desc" class="form-control" required maxlength="260" placeholder="Color, distinguishing stickers, pouch, or exact pickup note..."></textarea>
        </div>
        <div class="form-group full card-actions-row" style="padding-top:4px;">
          <span class="muted-meta">Saved in local session demo only</span>
          <button class="btn btn-primary btn-sm" type="submit">Publish Notice</button>
        </div>
      </form>
    `,
  });

  document.getElementById('lf-report-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('lf-type')?.value || 'Lost';
    const category = document.getElementById('lf-category')?.value || 'Electronics';
    const itemName = document.getElementById('lf-name')?.value.trim();
    const location = document.getElementById('lf-location')?.value.trim();
    const studentName = document.getElementById('lf-student')?.value.trim();
    const contact = document.getElementById('lf-contact')?.value.trim();
    const description = document.getElementById('lf-desc')?.value.trim();

    if (!itemName || !location || !studentName || !contact || !description) return;

    const today = new Date().toISOString().slice(0, 10);
    const newItem = {
      id: `LF-${Date.now().toString().slice(-4)}`,
      type,
      itemName,
      category,
      location,
      date: today,
      studentName,
      contact,
      description,
      image: CATEGORY_IMAGES[category] || '/images/hero-campus.jpg',
      resolved: false,
    };

    state.items.unshift(newItem);
    state.activities.unshift({
      id: `ACT-${Date.now()}`,
      category: 'Lost & Found',
      text: `${studentName} submitted a ${type} report for "${itemName}" at ${location}.`,
      time: 'Just now',
    });

    renderLostFoundGrid();
    renderDashboardContent();
    closeModal();
    showToast(`${type} item notice published to Lost & Found.`);
  });
}

function syncFilterGroup(selector, attrName, activeValue) {
  document.querySelectorAll(selector).forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute(attrName) === activeValue);
  });
}

function initLostFoundFilters() {
  const searchEl = document.getElementById('lf-search');
  searchEl?.addEventListener('input', (e) => {
    state.lfFilter.search = e.target.value || '';
    renderLostFoundGrid();
  });

  document.querySelectorAll('#lf-type-tabs .seg-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-lf-type') || 'All';
      state.lfFilter.type = val;
      syncFilterGroup('#lf-type-tabs .seg-tab', 'data-lf-type', val);
      renderLostFoundGrid();
    });
  });

  document.querySelectorAll('#lf-cat-tabs .seg-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-lf-cat') || 'All';
      state.lfFilter.category = val;
      syncFilterGroup('#lf-cat-tabs .seg-tab', 'data-lf-cat', val);
      renderLostFoundGrid();
    });
  });
}

// ============================================================================
// SCHOLARSHIP DISCOVERY MODULE
// ============================================================================
function renderScholarshipsGrid() {
  const grid = document.getElementById('schol-grid');
  if (!grid) return;

  const q = state.scholFilter.search.trim().toLowerCase();
  const filtered = state.scholarships.filter((sch) => {
    const matchCat = state.scholFilter.category === 'All' || sch.category === state.scholFilter.category;
    const matchSearch =
      !q ||
      sch.title.toLowerCase().includes(q) ||
      sch.provider.toLowerCase().includes(q) ||
      sch.shortDesc.toLowerCase().includes(q) ||
      sch.coverage.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3 style="margin-bottom:6px;">No matching scholarship guides</h3>
        <p class="muted-meta" style="margin-bottom:16px;">Try another keyword or reset the scholarship category filter.</p>
        <button id="schol-reset-btn" class="btn btn-glass btn-sm" type="button">Show All Programs</button>
      </div>
    `;
    document.getElementById('schol-reset-btn')?.addEventListener('click', () => {
      state.scholFilter = { search: '', category: 'All' };
      const input = document.getElementById('schol-search');
      if (input) input.value = '';
      syncFilterGroup('#schol-cat-tabs .seg-tab', 'data-schol-cat', 'All');
      renderScholarshipsGrid();
    });
    return;
  }

  grid.innerHTML = filtered
    .map(
      (sch) => `
        <article class="glass-card schol-card tilt-card">
          <span class="unboxed-meta">${escapeHtml(sch.category)} &middot; ${escapeHtml(sch.coverage)}</span>
          <h3 style="margin:0;font-size:20px;">${escapeHtml(sch.title)}</h3>
          <p style="margin:0;color:var(--text-muted);font-size:14.5px;">${escapeHtml(sch.shortDesc)}</p>
          <div class="schol-specs">
            <div><strong>Provider:</strong> ${escapeHtml(sch.provider)}</div>
            <div><strong>Cycle Note:</strong> ${escapeHtml(sch.deadline)}</div>
          </div>
          <div class="card-actions-row">
            <span class="muted-meta">${sch.documents.length} required document items</span>
            <button class="btn btn-primary btn-sm" type="button" data-schol-detail="${escapeHtml(sch.id)}">
              View Details
            </button>
          </div>
        </article>
      `
    )
    .join('');

  grid.querySelectorAll('[data-schol-detail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sch = state.scholarships.find((s) => s.id === btn.getAttribute('data-schol-detail'));
      if (sch) openScholarshipModal(sch);
    });
  });

  bindTiltCards(grid);
}

function openScholarshipModal(sch) {
  const docsHtml = sch.documents.map((doc) => `<li>${escapeHtml(doc)}</li>`).join('');
  openModal({
    kicker: `${sch.category} · Sample Prototype Guide`,
    title: sch.title,
    html: `
      <div class="schol-specs">
        <div><strong>Provider:</strong> ${escapeHtml(sch.provider)}</div>
        <div><strong>Coverage:</strong> ${escapeHtml(sch.coverage)}</div>
        <div><strong>Cycle Note:</strong> ${escapeHtml(sch.deadline)}</div>
      </div>
      <div>
        <strong style="color:var(--text-white);display:block;margin-bottom:4px;">Eligibility Summary</strong>
        <p style="margin:0;color:var(--text-soft);">${escapeHtml(sch.eligibility)}</p>
      </div>
      <div>
        <strong style="color:var(--text-white);display:block;margin-bottom:6px;">Checklist of Typical Documents</strong>
        <ul class="society-list" style="color:var(--text-soft);">${docsHtml}</ul>
      </div>
      <div>
        <strong style="color:var(--text-white);display:block;margin-bottom:4px;">How to Apply</strong>
        <p style="margin:0;color:var(--text-soft);">${escapeHtml(sch.applicationSteps)}</p>
      </div>
      <p class="muted-meta" style="margin:0;">
        Prototype notice: Always verify live circulars and deadlines on official NUTECH &amp; HEC channels.
      </p>
    `,
  });
}

function initScholarshipFilters() {
  const searchEl = document.getElementById('schol-search');
  searchEl?.addEventListener('input', (e) => {
    state.scholFilter.search = e.target.value || '';
    renderScholarshipsGrid();
  });

  document.querySelectorAll('#schol-cat-tabs .seg-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-schol-cat') || 'All';
      state.scholFilter.category = val;
      syncFilterGroup('#schol-cat-tabs .seg-tab', 'data-schol-cat', val);
      renderScholarshipsGrid();
    });
  });
}

// ============================================================================
// UNIVERSITY SOCIETIES DIRECTORY
// ============================================================================
function renderSocietiesGrid() {
  const grid = document.getElementById('societies-grid');
  if (!grid) return;

  grid.innerHTML = state.societies
    .map(
      (soc) => `
        <article class="glass-card society-card tilt-card">
          <div class="society-media">
            <img src="${escapeHtml(soc.image)}" alt="${escapeHtml(soc.name)}" loading="lazy" referrerpolicy="no-referrer">
            <div class="society-media-overlay">
              <span class="society-tagline">${escapeHtml(soc.tagline)}</span>
              <span class="society-count">${soc.membersCount} members (Sample)</span>
            </div>
          </div>
          <div class="society-body">
            <h3 style="margin:0;font-size:21px;">${escapeHtml(soc.name)}</h3>
            <p style="margin:0;color:var(--text-muted);font-size:14.5px;">${escapeHtml(soc.description)}</p>
            <ul class="society-list">
              ${soc.activities.map((act) => `<li>${escapeHtml(act)}</li>`).join('')}
            </ul>
            <div class="card-actions-row">
              <button class="btn btn-glass btn-sm" type="button" data-soc-detail="${escapeHtml(soc.id)}">Details</button>
              <button class="btn btn-primary btn-sm" type="button" data-soc-join="${escapeHtml(soc.id)}">Join Interest</button>
            </div>
          </div>
        </article>
      `
    )
    .join('');

  grid.querySelectorAll('[data-soc-detail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const soc = state.societies.find((s) => s.id === btn.getAttribute('data-soc-detail'));
      if (soc) openSocietyDetailModal(soc);
    });
  });

  grid.querySelectorAll('[data-soc-join]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const soc = state.societies.find((s) => s.id === btn.getAttribute('data-soc-join'));
      if (soc) openJoinSocietyModal(soc);
    });
  });

  bindTiltCards(grid);
}

function openSocietyDetailModal(soc) {
  openModal({
    kicker: `Student Society · ${soc.tagline}`,
    title: soc.name,
    html: `
      <img class="modal-hero-img" src="${escapeHtml(soc.image)}" alt="${escapeHtml(soc.name)}" referrerpolicy="no-referrer">
      <div class="schol-specs">
        <div><strong>Weekly Schedule:</strong> ${escapeHtml(soc.meetingSchedule)}</div>
        <div><strong>Interested Members:</strong> ${soc.membersCount} (Sample Counter)</div>
      </div>
      <p style="margin:0;color:var(--text-soft);">${escapeHtml(soc.description)}</p>
      <div>
        <strong style="color:var(--text-white);display:block;margin-bottom:6px;">Key Activities</strong>
        <ul class="society-list" style="color:var(--text-soft);">
          ${soc.activities.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
        </ul>
      </div>
      <p style="margin:0;color:var(--accent-ice);font-size:13.5px;"><strong>Student Benefit:</strong> ${escapeHtml(soc.benefit)}</p>
      <div class="card-actions-row">
        <button id="soc-modal-join-btn" class="btn btn-primary btn-sm" type="button">Register Interest</button>
        <button id="soc-modal-close-btn" class="btn btn-glass btn-sm" type="button">Close</button>
      </div>
    `,
  });

  document.getElementById('soc-modal-join-btn')?.addEventListener('click', () => openJoinSocietyModal(soc));
  document.getElementById('soc-modal-close-btn')?.addEventListener('click', closeModal);
}

function openJoinSocietyModal(soc) {
  openModal({
    kicker: `${soc.name} · Interest Registration (Demo)`,
    title: `Join ${soc.name}`,
    html: `
      <form id="soc-join-form" class="form-grid">
        <div class="form-group full">
          <label class="form-label" for="soc-student-name">Student Full Name</label>
          <input id="soc-student-name" class="form-control" type="text" required maxlength="60" placeholder="e.g., Muhammad Hanzala">
        </div>
        <div class="form-group">
          <label class="form-label" for="soc-dept">Department / Semester</label>
          <input id="soc-dept" class="form-control" type="text" required maxlength="60" placeholder="BS Data Science · 1st Sem">
        </div>
        <div class="form-group">
          <label class="form-label" for="soc-email">Student Email</label>
          <input id="soc-email" class="form-control" type="email" required maxlength="90" placeholder="name@student.nutech.edu.pk">
        </div>
        <div class="form-group full">
          <label class="form-label" for="soc-note">Preferred Activity or Skill</label>
          <textarea id="soc-note" class="form-control" maxlength="220" placeholder="Tell coordinators what workshops, sports, or creative roles interest you..."></textarea>
        </div>
        <div class="form-group full card-actions-row" style="padding-top:4px;">
          <span class="muted-meta">Prototype demo registration only</span>
          <button class="btn btn-primary btn-sm" type="submit">Submit Interest</button>
        </div>
      </form>
    `,
  });

  document.getElementById('soc-join-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const studentName = document.getElementById('soc-student-name')?.value.trim();
    const dept = document.getElementById('soc-dept')?.value.trim();
    if (!studentName || !dept) return;

    soc.membersCount += 1;
    state.activities.unshift({
      id: `ACT-${Date.now()}`,
      category: 'Societies',
      text: `${studentName} (${dept}) registered interest in ${soc.name}.`,
      time: 'Just now',
    });

    renderSocietiesGrid();
    renderDashboardContent();
    closeModal();
    showToast(`Interest logged for ${soc.name}!`);
  });
}

// ============================================================================
// PROJECT TEAM GRID
// ============================================================================
function renderTeamGrid() {
  const grid = document.getElementById('team-grid');
  if (!grid) return;

  grid.innerHTML = TEAM_MEMBERS.map(
    (member) => `
      <article class="glass-card team-card tilt-card">
        <div class="team-avatar" aria-hidden="true">${escapeHtml(member.initials)}</div>
        <div>
          <h3 class="team-name">${escapeHtml(member.name)}</h3>
          <p class="team-role">${escapeHtml(member.role)}</p>
        </div>
      </article>
    `
  ).join('');

  bindTiltCards(grid);
}

// ============================================================================
// SCROLL PROGRESS, STICKY HEADER, NAV HIGHLIGHT, REVEAL & PARALLAX
// ============================================================================
function initNavigationAndScrollEffects() {
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const navLinksWrap = document.getElementById('nav-links');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const glowRight = document.querySelector('.glow-right');
  const glowLeft = document.querySelector('.glow-left');

  mobileBtn?.addEventListener('click', () => {
    const isOpen = navLinksWrap?.classList.toggle('is-open');
    mobileBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinksWrap?.classList.remove('is-open');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  document.getElementById('back-to-top-btn')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  const trackedSections = navLinks
    .map((l) => document.getElementById(l.getAttribute('data-section') || ''))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }

    if (!prefersReducedMotion) {
      if (glowRight) glowRight.style.transform = `translate3d(0, ${y * 0.04}px, 0)`;
      if (glowLeft) glowLeft.style.transform = `translate3d(0, ${-y * 0.03}px, 0)`;
    }

    const offset = y + 140;
    let activeId = 'hero';
    for (const sec of trackedSections) {
      if (sec.offsetTop <= offset) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === activeId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll-triggered reveal animations
  const revealNodes = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }
}

// ============================================================================
// SUBTLE POINTER 3D TILT & MAGNETIC BUTTON MICRO-INTERACTIONS
// ============================================================================
function bindTiltCards(root = document) {
  if (prefersReducedMotion) return;
  const cards = root.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    if (card.dataset.tiltBound === '1') return;
    card.dataset.tiltBound = '1';

    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-py * 4.5).toFixed(2);
      const ry = (px * 4.5).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

function initMagneticButtons() {
  if (prefersReducedMotion) return;
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = btn.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

// ============================================================================
// BOOTSTRAP APPLICATION
// ============================================================================
function bootstrap() {
  initPreloader();
  initModalEvents();
  initHeroControls();
  initDashboardTabs();
  initLostFoundFilters();
  initScholarshipFilters();
  renderDashboardContent();
  renderLostFoundGrid();
  renderScholarshipsGrid();
  renderSocietiesGrid();
  renderTeamGrid();
  initNavigationAndScrollEffects();
  bindTiltCards(document);
  initMagneticButtons();

  window.addEventListener('beforeunload', () => {
    sceneApi?.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
