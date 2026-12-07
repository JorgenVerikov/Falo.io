import { ACHIEVEMENTS_CONFIG, getAchievementProgress, getAchievementCounts } from '../config/achievements.config.js';

const FILTER_ORDER = ['all', 'unlocked', 'locked'];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class AchievementsController {
  constructor(ui) {
    this.ui = ui;
    this.modal = document.getElementById('achievements-modal');
    this.windowEl = this.modal?.querySelector('.falo-achievements-window') || null;
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.scrollArea = document.getElementById('achievements-scroll-area');
    this.unifiedPlane = document.getElementById('achievements-unified-plane');
    this.filterTabsWrap = document.getElementById('achievements-filter-tabs');
    this.countAmountEl = document.getElementById('achievements-count-display');
    this.summaryStrip = document.getElementById('achievements-summary-strip');
    this.listEl = document.getElementById('achievements-list');
    this.menuCountEl = document.getElementById('main-menu-achievements-count');
    this.menuBtn = document.getElementById('main-menu-achievements-btn');
    this.toastStack = document.getElementById('achievement-toast-stack');

    this.filter = 'all';
    this.isOpen = false;
    this.rafId = null;
    this.lastTime = performance.now();
    this.swayTime = 0;

    this.targetNx = 0;
    this.targetNy = 0;
    this.curNx = 0;
    this.curNy = 0;

    this.activeToastIds = new Set();

    this.bindEvents();
    this.updateMenuButtonBadge();
  }

  bindEvents() {
    if (this.filterTabsWrap) {
      this.filterTabsWrap.querySelectorAll('[data-ach-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextFilter = btn.getAttribute('data-ach-filter') || 'all';
          this.setFilter(nextFilter);
        });
      });
    }

    if (this.modal) {
      this.modal.addEventListener('pointermove', (e) => {
        if (!this.isOpen) return;
        const rect = this.modal.getBoundingClientRect();
        const w = rect.width || window.innerWidth || 1;
        const h = rect.height || window.innerHeight || 1;
        this.targetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / w - 0.5) * 2));
        this.targetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / h - 0.5) * 2));
      }, { passive: true });

      this.modal.addEventListener('mouseleave', () => {
        this.targetNx = 0;
        this.targetNy = 0;
      });
    }
  }

  setFilter(nextFilter) {
    if (!FILTER_ORDER.includes(nextFilter)) return;
    this.filter = nextFilter;

    if (this.filterTabsWrap) {
      this.filterTabsWrap.querySelectorAll('[data-ach-filter]').forEach((btn) => {
        const isActive = btn.getAttribute('data-ach-filter') === nextFilter;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    this.render();
  }

  open() {
    this.render();
    this.ui.openModal(this.modal);
    this.isOpen = true;
    this.lastTime = performance.now();
    this.startLoop();
  }

  close() {
    this.isOpen = false;
    this.stopLoop();
    if (!this.ui.isGameActive()) {
      this.ui.mainMenu?.onShow({ randomize: false });
    }
    this.ui.closeModal(this.modal);
  }

  startLoop() {
    if (this.rafId) return;
    const tick = (now) => {
      if (!this.isOpen) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.updateMotion(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.targetNx = 0;
    this.targetNy = 0;
    this.curNx = 0;
    this.curNy = 0;
    if (this.headerLeft) this.headerLeft.style.transform = '';
    if (this.headerRight) this.headerRight.style.transform = '';
    if (this.unifiedPlane) this.unifiedPlane.style.transform = '';
  }

  updateMotion(dt) {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    const isNarrow = window.innerWidth <= 820;
    if (reducedMotion || isNarrow) {
      if (this.headerLeft && this.headerLeft.style.transform) this.headerLeft.style.transform = '';
      if (this.headerRight && this.headerRight.style.transform) this.headerRight.style.transform = '';
      if (this.unifiedPlane && this.unifiedPlane.style.transform) this.unifiedPlane.style.transform = '';
      return;
    }

    const lerp = 1 - Math.exp(-10 * dt);
    this.curNx += (this.targetNx - this.curNx) * lerp;
    this.curNy += (this.targetNy - this.curNy) * lerp;
    this.swayTime += dt;

    const swayNx = Math.sin(this.swayTime * 0.62) * 0.14;
    const swayNy = Math.cos(this.swayTime * 0.48) * 0.11;
    const effNx = this.curNx + swayNx;
    const effNy = this.curNy + swayNy;

    if (this.headerLeft) {
      this.headerLeft.style.transform = `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
    }
    if (this.headerRight) {
      this.headerRight.style.transform = `translate3d(${(-effNx * 5).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
    }
    if (this.unifiedPlane) {
      const tx = -effNx * 5;
      const ty = -effNy * 4;
      const ry = 2.4 + effNx * 1.4;
      const rx = -effNy * 1.1;
      this.unifiedPlane.style.transform = `perspective(1050px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
    }
  }

  updateMenuButtonBadge() {
    const saveData = this.ui?.storage?.data || {};
    const { unlockedCount, totalCount } = getAchievementCounts(saveData);
    if (this.menuCountEl) {
      this.menuCountEl.textContent = `${unlockedCount}/${totalCount}`;
    }
    if (this.menuBtn) {
      this.menuBtn.setAttribute('aria-label', `Achievements (${unlockedCount} of ${totalCount} unlocked)`);
    }
  }

  render() {
    const saveData = this.ui?.storage?.data || {};
    const stats = saveData.achievementStats || {};
    const enemiesDestroyed = Math.max(0, Math.floor(Number(stats.enemiesDestroyed) || 0));
    const shapesDestroyed = Math.max(0, Math.floor(Number(stats.shapesDestroyed) || 0));
    const squaresDestroyed = Math.max(0, Math.floor(Number(stats.squaresDestroyed) || 0));
    const totalThings = enemiesDestroyed + shapesDestroyed;

    const { unlockedCount, totalCount } = getAchievementCounts(saveData);
    if (this.countAmountEl) {
      this.countAmountEl.textContent = `${unlockedCount} / ${totalCount}`;
    }
    this.updateMenuButtonBadge();

    if (this.summaryStrip) {
      this.summaryStrip.innerHTML = `
        <div class="ach-summary-stat">
          <span class="ach-summary-label">ENEMIES DESTROYED</span>
          <strong class="ach-summary-value">${enemiesDestroyed.toLocaleString()}</strong>
        </div>
        <div class="ach-summary-stat">
          <span class="ach-summary-label">SHAPES DESTROYED</span>
          <strong class="ach-summary-value">${shapesDestroyed.toLocaleString()}</strong>
        </div>
        <div class="ach-summary-stat">
          <span class="ach-summary-label">SQUARES DESTROYED</span>
          <strong class="ach-summary-value">${squaresDestroyed.toLocaleString()}</strong>
        </div>
        <div class="ach-summary-stat">
          <span class="ach-summary-label">TOTAL THINGS</span>
          <strong class="ach-summary-value">${totalThings.toLocaleString()}</strong>
        </div>
      `;
    }

    if (!this.listEl) return;

    const items = ACHIEVEMENTS_CONFIG.filter((ach) => {
      const progress = getAchievementProgress(ach, saveData);
      if (this.filter === 'unlocked') return progress.unlocked;
      if (this.filter === 'locked') return !progress.unlocked;
      return true;
    });

    if (items.length === 0) {
      const emptyMessage = this.filter === 'unlocked'
        ? 'No achievements unlocked yet. Destroy enemies or shapes in the arena to earn your first badge.'
        : 'All achievements are unlocked.';
      this.listEl.innerHTML = `<div class="ach-empty-state">${escapeHtml(emptyMessage)}</div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    items.forEach((ach) => {
      const progress = getAchievementProgress(ach, saveData);
      const row = document.createElement('article');
      row.className = `ach-row-card falo-card falo-shop-tilt-card ${progress.unlocked ? 'is-unlocked' : 'is-locked'}`;
      row.setAttribute('data-achievement-id', ach.id);

      const statusText = progress.unlocked ? 'UNLOCKED' : 'LOCKED';
      const pctStr = `${progress.pct}%`;

      row.innerHTML = `
        <div class="ach-row-index">${ach.order}</div>
        <div class="ach-row-details">
          <div class="ach-row-title-line">
            <h3 class="ach-row-title">${escapeHtml(ach.title)}</h3>
            <span class="ach-row-status ${progress.unlocked ? 'is-unlocked' : 'is-locked'}">${statusText}</span>
          </div>
          <p class="ach-row-desc">${escapeHtml(ach.description)}</p>
          <div class="ach-row-progress-row">
            <div class="ach-progress-track" aria-hidden="true">
              <div class="ach-progress-fill" style="width: ${pctStr}; background: ${escapeHtml(ach.badgeColor)};"></div>
            </div>
            <span class="ach-progress-numbers">${progress.current.toLocaleString()} / ${progress.target.toLocaleString()}</span>
          </div>
        </div>
        <div class="ach-row-badge-col">
          <div class="ach-badge-pill ${progress.unlocked ? 'is-unlocked' : 'is-locked'}" style="--ach-badge-bg: ${escapeHtml(ach.badgeColor)}; --ach-badge-border: ${escapeHtml(ach.badgeBorder)};">
            <span class="ach-badge-title">${escapeHtml(ach.title)}</span>
            <span class="ach-badge-desc">${escapeHtml(ach.description)}</span>
          </div>
        </div>
      `;

      fragment.appendChild(row);
    });

    this.listEl.innerHTML = '';
    this.listEl.appendChild(fragment);
  }

  showUnlockNotifications(unlockedList = []) {
    if (!Array.isArray(unlockedList) || unlockedList.length === 0) return;
    if (!this.toastStack) {
      this.toastStack = document.getElementById('achievement-toast-stack');
    }
    if (!this.toastStack) return;

    unlockedList.forEach((ach) => {
      if (!ach || !ach.id || this.activeToastIds.has(ach.id)) return;
      this.activeToastIds.add(ach.id);

      while (this.toastStack.children.length >= 4) {
        const oldest = this.toastStack.firstElementChild;
        if (!oldest) break;
        const oldId = oldest.getAttribute('data-ach-toast-id');
        if (oldId) this.activeToastIds.delete(oldId);
        oldest.remove();
      }

      const card = document.createElement('div');
      card.className = 'achievement-toast-card';
      card.setAttribute('data-ach-toast-id', ach.id);
      card.innerHTML = `
        <div class="achievement-toast-kicker">ACHIEVEMENT UNLOCKED</div>
        <div class="ach-badge-pill is-unlocked is-toast-badge" style="--ach-badge-bg: ${escapeHtml(ach.badgeColor)}; --ach-badge-border: ${escapeHtml(ach.badgeBorder)};">
          <span class="ach-badge-title">${escapeHtml(ach.title)}</span>
          <span class="ach-badge-desc">${escapeHtml(ach.description)}</span>
        </div>
      `;

      this.toastStack.appendChild(card);

      requestAnimationFrame(() => {
        card.classList.add('is-visible');
      });

      setTimeout(() => {
        card.classList.remove('is-visible');
        card.classList.add('is-leaving');
        setTimeout(() => {
          this.activeToastIds.delete(ach.id);
          card.remove();
        }, 320);
      }, 4200);
    });
  }
}
