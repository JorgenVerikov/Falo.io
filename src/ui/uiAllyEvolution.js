import { CONFIG, serializeFillKey, resolveThemeFillAndStroke, getCustomColorInput } from '../core/config.js';
import { findEvolutionPath, getReachableEvolutions, getChassisDisplayTier } from '../core/progression.js';
import { generateTankPreviewDataUrl } from './uiPreviews.js';
import { CLADES, TREE_ASSIGNMENTS } from './uiEvolutionTree.js';

const CLADE_BY_KEY = new Map();
TREE_ASSIGNMENTS.forEach(([key, clade]) => {
  if (key && clade && !CLADE_BY_KEY.has(key)) {
    CLADE_BY_KEY.set(key, clade);
  }
});

const CLADE_FILTERS = [
  { key: 'all', label: 'All Lineages', accent: '#00b2e1' },
  { key: 'twin', label: CLADES.twin.short, accent: CLADES.twin.bright },
  { key: 'flank', label: CLADES.flank.short, accent: CLADES.flank.bright },
  { key: 'director', label: CLADES.director.short, accent: CLADES.director.bright },
  { key: 'trapper', label: CLADES.trapper.short, accent: CLADES.trapper.bright },
  { key: 'desmos', label: CLADES.desmos.short, accent: CLADES.desmos.bright },
  { key: 'sniper', label: CLADES.sniper.short, accent: CLADES.sniper.bright },
  { key: 'single', label: CLADES.single.short, accent: CLADES.single.bright },
  { key: 'machinegun', label: CLADES.machinegun.short, accent: CLADES.machinegun.bright },
  { key: 'pounder', label: CLADES.pounder.short, accent: CLADES.pounder.bright },
  { key: 'smasher', label: CLADES.smasher.short, accent: CLADES.smasher.bright },
  { key: 'whirlwind', label: CLADES.whirlwind.short, accent: CLADES.whirlwind.bright },
  { key: 'otherworld', label: CLADES.otherworld.short, accent: CLADES.otherworld.bright },
  { key: 'origin', label: CLADES.origin.short, accent: CLADES.origin.bright }
];

const TIER_FILTERS = [
  { key: 'all', label: 'All Tiers', accent: '#00b2e1' },
  { key: '2', label: 'Tier 2 (Lv15)', accent: '#34d399' },
  { key: '3', label: 'Tier 3 (Lv30)', accent: '#60a5fa' },
  { key: '4', label: 'Tier 4 (Lv45)', accent: '#c084fc' },
  { key: '5', label: 'Tier 5 (Lv60)', accent: '#fbbf24' },
  { key: '6', label: 'Tier 6 (Lv75)', accent: '#fb7185' }
];

function getCladeForChassis(key) {
  if (CLADE_BY_KEY.has(key)) return CLADE_BY_KEY.get(key);
  const visited = new Set([key]);
  let cur = key;
  for (let i = 0; i < 8; i++) {
    const cfg = CONFIG.CHASSIS?.[cur];
    const parent = cfg?.upgradesFrom?.[0];
    if (!parent || visited.has(parent)) break;
    if (CLADE_BY_KEY.has(parent) && parent !== 'basic') {
      return CLADE_BY_KEY.get(parent);
    }
    visited.add(parent);
    cur = parent;
  }
  return 'origin';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class AllyEvolutionController {
  constructor(ui) {
    this.ui = ui;
    this.modal = document.getElementById('ally-evolution-modal');
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.closeBtn = document.getElementById('close-ally-evolution-btn');
    this.searchInput = document.getElementById('ally-evo-search-input');
    this.showUnavailableBtn = document.getElementById('ally-evo-show-all-btn');
    this.sidebarEl = document.getElementById('ally-evo-sidebar');
    this.sidebarPlaneEl = document.getElementById('ally-evo-sidebar-plane');
    this.mainEl = document.getElementById('ally-evo-main');
    this.mainScrollEl = document.getElementById('ally-evo-main-scroll');
    this.mainPlaneEl = document.getElementById('ally-evo-main-plane');
    this.allyListEl = document.getElementById('ally-evo-ally-list');
    this.emptyStateEl = document.getElementById('ally-evo-empty-state');
    this.workspaceEl = document.getElementById('ally-evo-workspace');
    this.pathBannerEl = document.getElementById('ally-evo-path-banner');
    this.cladeBarEl = document.getElementById('ally-evo-clade-bar');
    this.tierBarEl = document.getElementById('ally-evo-tier-bar');
    this.gridEl = document.getElementById('ally-evo-grid');

    this.headerLogoEl = this.modal?.querySelector('.falo-shop-logo') || null;
    this.headerHintEl = this.modal?.querySelector('.evo-header-hint') || null;
    this.sidebarTitleEl = this.modal?.querySelector('.ally-evo-sidebar-title') || null;
    this.presetsSectionEl = document.getElementById('ally-evo-presets-section');
    this.presetsCountEl = document.getElementById('ally-evo-presets-count');
    this.presetsResetBtn = document.getElementById('ally-evo-presets-reset-btn');
    this.presetFormEl = document.getElementById('ally-evo-preset-form');
    this.presetInputEl = document.getElementById('ally-evo-preset-input');
    this.presetSaveBtn = document.getElementById('ally-evo-preset-save-btn');
    this.presetListEl = document.getElementById('ally-evo-preset-list');

    this.mode = 'ingame';
    this.selectedAllyId = null;
    this.activeClade = 'all';
    this.activeTier = 'all';
    this.searchQuery = '';
    this.showUnavailable = false;
    this.lastRenderSig = '';
    this._lastPresetListSig = '';
    this._renamingPresetId = null;
    this._catalog = null;

    // Armory-style 3D pointer & idle sway parallax state
    this._motionActive = false;
    this._rafId = null;
    this._lastTime = performance.now();
    this._swayTime = 0;
    this._targetNx = 0;
    this._targetNy = 0;
    this._curNx = 0;
    this._curNy = 0;
    this._reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;

    this.bindEvents();
  }

  _ensureCatalog() {
    if (this._catalog) return this._catalog;
    const keys = Object.keys(CONFIG.CHASSIS || {}).filter(k => k !== 'basic');
    const items = keys.map((key, idx) => {
      const cfg = CONFIG.CHASSIS[key] || {};
      const tier = getChassisDisplayTier(key);
      const reqLevel = cfg.reqLevel || 1;
      const cladeKey = getCladeForChassis(key);
      const cladeMeta = CLADES[cladeKey] || CLADES.origin;
      return {
        key,
        name: cfg.name || key,
        tier,
        reqLevel,
        cladeKey,
        cladeLabel: cladeMeta.short || cladeMeta.label || 'Specials',
        cladeColor: cladeMeta.bright || cladeMeta.color || '#38bdf8',
        description: cfg.shortDesc || cfg.desc || '',
        orderIdx: idx
      };
    });
    items.sort((a, b) => {
      if (a.reqLevel !== b.reqLevel) return a.reqLevel - b.reqLevel;
      if (a.tier !== b.tier) return a.tier - b.tier;
      return a.orderIdx - b.orderIdx;
    });
    this._catalog = items;
    return this._catalog;
  }

  bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());
    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });

    if (this.modal) {
      this.modal.addEventListener('pointermove', (e) => {
        if (!this._motionActive) return;
        const rect = this.modal.getBoundingClientRect();
        const w = rect.width || window.innerWidth || 1;
        const h = rect.height || window.innerHeight || 1;
        this._targetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / w - 0.5) * 2));
        this._targetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / h - 0.5) * 2));
      }, { passive: true });

      this.modal.addEventListener('mouseleave', () => {
        this._targetNx = 0;
        this._targetNy = 0;
      });
    }

    this.sidebarEl?.addEventListener('scroll', () => {
      if (this._motionActive) this._syncScrollPivots();
    }, { passive: true });

    this.mainScrollEl?.addEventListener('scroll', () => {
      if (this._motionActive) this._syncScrollPivots();
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (this._motionActive) this._syncScrollPivots();
    });

    this.searchInput?.addEventListener('input', () => {
      this.searchQuery = (this.searchInput.value || '').trim().toLowerCase();
      this.lastRenderSig = '';
      this.render();
    });

    this.searchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (this.searchInput.value) {
          this.searchInput.value = '';
          this.searchQuery = '';
          this.lastRenderSig = '';
          this.render();
        } else {
          this.searchInput.blur();
          this.close();
        }
      }
    });

    this.showUnavailableBtn?.addEventListener('click', () => {
      this.showUnavailable = !this.showUnavailable;
      this.showUnavailableBtn.setAttribute('aria-pressed', this.showUnavailable ? 'true' : 'false');
      this.showUnavailableBtn.classList.toggle('is-active', this.showUnavailable);
      this.showUnavailableBtn.textContent = this.showUnavailable ? 'ALL BRANCHES: ON' : 'ALL BRANCHES: OFF';
      this.lastRenderSig = '';
      this.render();
    });

    this.allyListEl?.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-ally-id]');
      if (!btn) return;
      const nextId = btn.dataset.allyId;
      if (nextId && nextId !== this.selectedAllyId) {
        this.selectedAllyId = nextId;
        this.lastRenderSig = '';
        this.render();
      }
    });

    this.pathBannerEl?.addEventListener('click', (e) => {
      const resetBtn = e.target.closest?.('[data-action="reset-random"]');
      if (!resetBtn) return;
      if (!this.selectedAllyId) return;
      this._applyEvolutionSelection(this.selectedAllyId, null);
    });

    this.cladeBarEl?.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-clade]');
      if (!btn) return;
      const next = btn.dataset.clade || 'all';
      if (next !== this.activeClade) {
        this.activeClade = next;
        this.lastRenderSig = '';
        this.render();
      }
    });

    this.tierBarEl?.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-tier]');
      if (!btn) return;
      const next = btn.dataset.tier || 'all';
      if (next !== this.activeTier) {
        this.activeTier = next;
        this.lastRenderSig = '';
        this.render();
      }
    });

    this.gridEl?.addEventListener('click', (e) => {
      const card = e.target.closest?.('[data-target-chassis]');
      if (!card || card.disabled || card.classList.contains('is-disabled')) return;
      if (!this.selectedAllyId) return;
      const rawKey = card.dataset.targetChassis;
      const targetKey = rawKey === 'random' ? null : rawKey;
      this._applyEvolutionSelection(this.selectedAllyId, targetKey);
    });

    this.presetInputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (this.presetInputEl.value) {
          this.presetInputEl.value = '';
        } else {
          this.presetInputEl.blur();
        }
      }
    });

    this.presetFormEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      this._handleCreatePreset();
    });

    this.presetsResetBtn?.addEventListener('click', () => {
      this._handleResetAllSlots();
    });

    this.presetListEl?.addEventListener('click', (e) => {
      const actionBtn = e.target.closest?.('[data-preset-action]');
      if (actionBtn) {
        e.stopPropagation();
        const action = actionBtn.dataset.presetAction;
        const presetId = actionBtn.dataset.presetId;
        if (action === 'rename' && presetId) {
          this._renamingPresetId = presetId;
          this.lastRenderSig = '';
          this.render();
          requestAnimationFrame(() => {
            const renameInput = this.presetListEl?.querySelector('.ally-evo-preset-rename-input');
            renameInput?.focus();
            renameInput?.select();
          });
        } else if (action === 'cancel-rename') {
          this._renamingPresetId = null;
          this.lastRenderSig = '';
          this.render();
        } else if (action === 'delete' && presetId) {
          this._handleDeletePreset(presetId);
        }
        return;
      }

      if (e.target.closest?.('.ally-evo-preset-rename-form')) {
        return;
      }

      const card = e.target.closest?.('[data-preset-card-id]');
      if (!card) return;
      const presetId = card.dataset.presetCardId;
      if (presetId) {
        this._handleApplyPreset(presetId);
      }
    });

    this.presetListEl?.addEventListener('submit', (e) => {
      const form = e.target.closest?.('.ally-evo-preset-rename-form');
      if (!form) return;
      e.preventDefault();
      const presetId = form.dataset.presetId;
      const input = form.querySelector('.ally-evo-preset-rename-input');
      const nextName = String(input?.value || '').trim();
      if (!nextName) {
        this.ui.showToast?.('ENTER A PRESET NAME');
        return;
      }
      if (this.ui.storage?.renameSquadEvoPreset?.(presetId, nextName)) {
        this._renamingPresetId = null;
        this.ui.showToast?.(`RENAMED PRESET: ${nextName.toUpperCase()}`);
        this._syncArmoryUnderneath();
        this.lastRenderSig = '';
        this.render();
      }
    });

    this.presetListEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && e.target.closest?.('.ally-evo-preset-rename-input')) {
        e.preventDefault();
        e.stopPropagation();
        this._renamingPresetId = null;
        this.lastRenderSig = '';
        this.render();
      }
    });
  }

  _syncArmoryUnderneath() {
    if (this.ui.armoryModal && !this.ui.armoryModal.classList.contains('hidden')) {
      this.ui.renderShopContent?.();
    }
  }

  _handleCreatePreset() {
    const existing = this.ui.storage?.getSquadEvoPresets?.() || [];
    if (existing.length >= 12) {
      this.ui.showToast?.('MAX 12 PRESETS REACHED');
      return;
    }
    const rawName = this.presetInputEl?.value || '';
    let slotsOverride = null;
    if (this.mode === 'ingame') {
      const ctx = this._getContext();
      const maxSlots = CONFIG.ALLIES?.maxAllies || 3;
      const currentSlots = new Array(maxSlots).fill(null);
      ctx.allies.forEach((ally, idx) => {
        const sIdx = typeof ally.slotIndex === 'number' ? ally.slotIndex : idx;
        if (sIdx >= 0 && sIdx < maxSlots) {
          currentSlots[sIdx] = ally.orderedEvolution || null;
        }
      });
      slotsOverride = currentSlots;
    }
    const created = this.ui.storage?.createSquadEvoPreset?.(rawName, slotsOverride);
    if (created) {
      if (this.presetInputEl) this.presetInputEl.value = '';
      this._renamingPresetId = null;
      this.ui.showToast?.(`SAVED PRESET: ${created.name.toUpperCase()}`);
      this.ui.notifySquadPresetChanged?.();
      this._syncArmoryUnderneath();
      this.lastRenderSig = '';
      this.render();
    }
  }

  _handleApplyPreset(presetId) {
    const presets = this.ui.storage?.getSquadEvoPresets?.() || [];
    const target = presets.find(p => p.id === presetId);
    if (!target) return;
    this._renamingPresetId = null;
    if (!this.ui.storage?.applySquadEvoPreset?.(presetId)) return;

    if (this.mode === 'ingame') {
      const ctx = this._getContext();
      ctx.allies.forEach((ally, idx) => {
        const sIdx = typeof ally.slotIndex === 'number' ? ally.slotIndex : idx;
        const desired = target.slots[sIdx] || null;
        this.ui.onOrderAllyEvolution?.(ally.id, desired);
      });
    }

    this.ui.showToast?.(`APPLIED PRESET: ${target.name.toUpperCase()}`);
    this.ui.notifySquadPresetChanged?.();
    this._syncArmoryUnderneath();
    this.lastRenderSig = '';
    this.render();
  }

  _handleDeletePreset(presetId) {
    const presets = this.ui.storage?.getSquadEvoPresets?.() || [];
    const target = presets.find(p => p.id === presetId);
    if (!target) return;
    if (this._renamingPresetId === presetId) {
      this._renamingPresetId = null;
    }
    if (this.ui.storage?.deleteSquadEvoPreset?.(presetId)) {
      this.ui.showToast?.(`DELETED PRESET: ${target.name.toUpperCase()}`);
      this._syncArmoryUnderneath();
      this.lastRenderSig = '';
      this.render();
    }
  }

  _handleResetAllSlots() {
    if (this.mode === 'preset') {
      if (this.ui.storage?.resetSquadEvoSlots?.()) {
        this.ui.showToast?.('ALL SQUAD SLOTS RESET TO RANDOM');
        this.ui.notifySquadPresetChanged?.();
        this._syncArmoryUnderneath();
      }
    } else {
      const ctx = this._getContext();
      ctx.allies.forEach((ally) => {
        this.ui.onOrderAllyEvolution?.(ally.id, null);
      });
      this.ui.showToast?.('ALL SQUAD ORDERS RESET TO RANDOM');
    }
    this.lastRenderSig = '';
    this.render();
  }

  _applyEvolutionSelection(allyId, targetKey) {
    if (this.mode === 'preset') {
      const slotMatch = /^preset_(\d+)$/.exec(String(allyId || ''));
      const slotIdx = slotMatch ? parseInt(slotMatch[1], 10) : -1;
      if (slotIdx < 0 || slotIdx >= (CONFIG.ALLIES?.maxAllies || 3)) return;
      if (this.ui.storage?.setSquadSlotEvolution?.(slotIdx, targetKey)) {
        const allyName = CONFIG.ALLIES?.roster?.[slotIdx]?.name || `Squadmate ${slotIdx + 1}`;
        const label = targetKey ? (CONFIG.CHASSIS?.[targetKey]?.name || targetKey) : 'Random';
        this.ui.showToast?.(`${allyName.toUpperCase()} PRESET: ${label.toUpperCase()}`);
        this.ui.notifySquadPresetChanged?.();
        if (this.ui.armoryModal && !this.ui.armoryModal.classList.contains('hidden')) {
          this.ui.renderShopContent?.();
        }
      }
    } else {
      this.ui.onOrderAllyEvolution?.(allyId, targetKey);
    }
    this.lastRenderSig = '';
    this.render();
  }

  isOpen() {
    return Boolean(
      this.modal &&
      this.modal.classList.contains('active') &&
      !this.modal.classList.contains('hidden')
    );
  }

  toggle(inGame = true) {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open(inGame);
    }
  }

  _syncHeaderCopy() {
    if (this.mode === 'preset') {
      const activeId = this.ui.storage?.data?.activeSquadEvoPresetId;
      const activePreset = activeId
        ? (this.ui.storage?.getSquadEvoPresets?.() || []).find(p => p.id === activeId)
        : null;
      if (this.headerLogoEl) {
        this.headerLogoEl.textContent = activePreset
          ? `SQUAD PRESET · ${activePreset.name.toUpperCase()}`
          : 'SQUAD EVOLUTION PRESET';
      }
      if (this.headerHintEl) {
        this.headerHintEl.textContent = 'Assign each AI squadmate a target tank before battle · Applied automatically on spawn · ESC to return to Shop';
      }
      if (this.sidebarTitleEl) {
        this.sidebarTitleEl.textContent = 'Squad Slots';
      }
    } else {
      if (this.headerLogoEl) this.headerLogoEl.textContent = 'ALLY EVOLUTION ORDERS';
      if (this.headerHintEl) {
        this.headerHintEl.textContent = "View each AI squadmate's evolution path (default Random) and pick what they should become · M or ESC to close";
      }
      if (this.sidebarTitleEl) this.sidebarTitleEl.textContent = 'AI Squadmates';
    }
  }

  open(inGame = true) {
    if (!this.modal) return;
    this.mode = 'ingame';
    this._renamingPresetId = null;
    this.modal.classList.remove('preset-picker-mode');
    this.modal.classList.toggle('ingame-translucent', Boolean(inGame));
    this._syncHeaderCopy();
    this.activeClade = 'all';
    this.activeTier = 'all';
    this.searchQuery = '';
    this.showUnavailable = false;
    if (this.searchInput) this.searchInput.value = '';
    if (this.presetInputEl) this.presetInputEl.value = '';
    if (this.showUnavailableBtn) {
      this.showUnavailableBtn.setAttribute('aria-pressed', 'false');
      this.showUnavailableBtn.classList.remove('is-active');
      this.showUnavailableBtn.textContent = 'ALL BRANCHES: OFF';
    }
    this.lastRenderSig = '';
    this._lastPresetListSig = '';
    this.ui.openModal(this.modal);
    this.render();
    this._startParallax();
  }

  openForPreset(slotIndex = 0) {
    if (!this.modal) return;
    const maxSlots = CONFIG.ALLIES?.maxAllies || 3;
    const clampedSlot = Math.max(0, Math.min(maxSlots - 1, Math.floor(Number(slotIndex) || 0)));
    this.mode = 'preset';
    this._renamingPresetId = null;
    this.selectedAllyId = `preset_${clampedSlot}`;
    this.modal.classList.remove('ingame-translucent');
    this.modal.classList.add('preset-picker-mode');
    this._syncHeaderCopy();
    this.activeClade = 'all';
    this.activeTier = 'all';
    this.searchQuery = '';
    this.showUnavailable = false;
    if (this.searchInput) this.searchInput.value = '';
    if (this.presetInputEl) this.presetInputEl.value = '';
    if (this.showUnavailableBtn) {
      this.showUnavailableBtn.setAttribute('aria-pressed', 'false');
      this.showUnavailableBtn.classList.remove('is-active');
      this.showUnavailableBtn.textContent = 'ALL BRANCHES: OFF';
    }
    this.lastRenderSig = '';
    this._lastPresetListSig = '';
    this.ui.openModal(this.modal);
    this.render();
    this._startParallax();
  }

  close() {
    if (!this.modal) return;
    if (document.activeElement && this.modal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    this._renamingPresetId = null;
    this._motionActive = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    const wasPreset = this.mode === 'preset';
    this.ui.closeModal(this.modal, () => {
      this._stopParallax();
      this.modal?.classList.remove('ingame-translucent', 'preset-picker-mode');
      this.mode = 'ingame';
      if (wasPreset && this.ui.armoryModal && !this.ui.armoryModal.classList.contains('hidden')) {
        this.ui.renderShopContent?.();
      }
    });
  }

  _startParallax() {
    this._motionActive = true;
    this._targetNx = 0;
    this._targetNy = 0;
    this._lastTime = performance.now();
    this._reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    this._syncScrollPivots();
    if (this._rafId) return;
    const tick = (now) => {
      if (!this._motionActive) {
        this._rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this._updateParallax(dt);
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopParallax() {
    this._motionActive = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._targetNx = 0;
    this._targetNy = 0;
    this._curNx = 0;
    this._curNy = 0;
    this._clearParallaxTransforms();
  }

  _clearParallaxTransforms() {
    if (this.headerLeft) this.headerLeft.style.transform = '';
    if (this.headerRight) this.headerRight.style.transform = '';
    if (this.sidebarPlaneEl) {
      this.sidebarPlaneEl.style.transform = '';
      this.sidebarPlaneEl.style.transformOrigin = '';
    }
    if (this.mainPlaneEl) {
      this.mainPlaneEl.style.transform = '';
      this.mainPlaneEl.style.transformOrigin = '';
    }
    if (this.mainEl) this.mainEl.style.backgroundPosition = '';
  }

  _syncScrollPivots() {
    const isCompact = window.innerWidth <= 860;
    if (this._reducedMotion || isCompact) {
      if (this.sidebarPlaneEl?.style.transformOrigin) this.sidebarPlaneEl.style.transformOrigin = '';
      if (this.mainPlaneEl?.style.transformOrigin) this.mainPlaneEl.style.transformOrigin = '';
      return;
    }
    if (this.sidebarEl && this.sidebarPlaneEl) {
      const cy = Math.round(this.sidebarEl.scrollTop + (this.sidebarEl.clientHeight || 360) * 0.5);
      const origin = `50% ${cy}px`;
      if (this.sidebarPlaneEl.style.transformOrigin !== origin) {
        this.sidebarPlaneEl.style.transformOrigin = origin;
      }
    }
    if (this.mainScrollEl && this.mainPlaneEl) {
      const cy = Math.round(this.mainScrollEl.scrollTop + (this.mainScrollEl.clientHeight || 420) * 0.5);
      const origin = `50% ${cy}px`;
      if (this.mainPlaneEl.style.transformOrigin !== origin) {
        this.mainPlaneEl.style.transformOrigin = origin;
      }
    }
  }

  _updateParallax(dt) {
    const isCompact = window.innerWidth <= 860;
    if (this._reducedMotion || isCompact) {
      this._clearParallaxTransforms();
      return;
    }

    this._syncScrollPivots();
    this._swayTime += dt;

    const lerp = 1 - Math.exp(-10 * dt);
    this._curNx += (this._targetNx - this._curNx) * lerp;
    this._curNy += (this._targetNy - this._curNy) * lerp;

    const swayCfg = CONFIG.CAMERA?.menuSway || {};
    const swayNx = Math.sin(this._swayTime * (swayCfg.speedX ?? 0.72)) * (swayCfg.amplitudeX ?? 0.28);
    const swayNy = Math.cos(this._swayTime * (swayCfg.speedY ?? 0.56)) * (swayCfg.amplitudeY ?? 0.22);
    const effNx = this._curNx + swayNx;
    const effNy = this._curNy + swayNy;

    if (this.headerLeft) {
      this.headerLeft.style.transform = `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
    }
    if (this.headerRight) {
      this.headerRight.style.transform = `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
    }
    if (this.sidebarPlaneEl) {
      this.sidebarPlaneEl.style.transform =
        `perspective(920px) translate3d(${(-effNx * 5).toFixed(2)}px, ${(-effNy * 4).toFixed(2)}px, 0) rotateY(${(6.5 + effNx * 1.9).toFixed(2)}deg) rotateX(${(0.5 - effNy * 1.4).toFixed(2)}deg)`;
    }
    if (this.mainPlaneEl) {
      this.mainPlaneEl.style.transform =
        `perspective(960px) translate3d(${(-effNx * 5.5).toFixed(2)}px, ${(-effNy * 4.2).toFixed(2)}px, 0) rotateY(${(-5.8 + effNx * 1.9).toFixed(2)}deg) rotateX(${(0.6 - effNy * 1.4).toFixed(2)}deg)`;
    }
    if (this.mainEl) {
      const bgX = -effNx * 16;
      const bgY = -effNy * 14;
      this.mainEl.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px, ${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
    }
  }

  refreshIfOpen() {
    if (!this.isOpen()) return;
    this.render();
  }

  _getContext() {
    if (this.mode === 'preset') {
      const data = this.ui.storage?.data || {};
      const unlockedList = Array.isArray(data.unlockedChassis) && data.unlockedChassis.length > 0
        ? data.unlockedChassis
        : ['basic'];
      const unlockedSet = new Set(['basic', ...unlockedList]);
      const slots = this.ui.storage?.getSquadEvoSlots?.() || [null, null, null];
      const hiredAllies = Array.isArray(data.hiredAllies) ? data.hiredAllies : [];
      const roster = Array.isArray(CONFIG.ALLIES?.roster) ? CONFIG.ALLIES.roster : [];
      const maxAllies = CONFIG.ALLIES?.maxAllies || 3;
      const { fillColor, strokeColor } = resolveThemeFillAndStroke(
        data.activeColor || 'default',
        getCustomColorInput(data),
        '#00b2e1',
        '#0083a8'
      );
      const allies = [];
      for (let i = 0; i < maxAllies; i++) {
        const profile = roster[i] || { name: CONFIG.ALLIES?.callsigns?.[i] || `Squadmate ${i + 1}` };
        allies.push({
          id: `preset_${i}`,
          slotIndex: i,
          name: profile.name,
          level: 1,
          activeChassis: 'basic',
          orderedEvolution: slots[i] || null,
          fillColor,
          strokeColor,
          isDead: false,
          isDowned: false,
          respawnAtWave: null,
          isPresetSlot: true,
          isHired: Boolean(hiredAllies[i]),
          isEnabled: Boolean(hiredAllies[i] && hiredAllies[i].enabled !== false)
        });
      }
      return {
        isCoop: false,
        waveNumber: 1,
        allies,
        unlockedSet
      };
    }
    const ctx = this.ui.getAllyEvolutionContext?.() || {};
    const allies = Array.isArray(ctx.allies) ? ctx.allies : [];
    const unlockedList = Array.isArray(ctx.unlockedChassis) && ctx.unlockedChassis.length > 0
      ? ctx.unlockedChassis
      : ['basic'];
    const unlockedSet = new Set(['basic', ...unlockedList]);
    return {
      isCoop: Boolean(ctx.isCoop),
      waveNumber: ctx.waveNumber || 1,
      allies,
      unlockedSet
    };
  }

  _getPresetListSig(ctx) {
    const presets = this.ui.storage?.getSquadEvoPresets?.() || [];
    const activePresetId = this.ui.storage?.data?.activeSquadEvoPresetId || '';
    const hasAnyOrder = ctx.allies.some(a => Boolean(a.orderedEvolution));
    const presetPart = presets.map(p => `${p.id}:${p.name}:${(p.slots || []).join(',')}`).join('|');
    return `${this.mode}|${activePresetId}|${this._renamingPresetId || ''}|${hasAnyOrder ? 1 : 0}|${presetPart}`;
  }

  _buildSignature(ctx) {
    const allyPart = ctx.allies.map((a) => (
      `${a.id}:${a.name}:${a.level}:${a.activeChassis}:${a.orderedEvolution || ''}:${a.isDead ? 1 : 0}:${a.isDowned ? 1 : 0}:${a.respawnAtWave || 0}:${a.isHired ? 1 : 0}:${a.isEnabled ? 1 : 0}:${serializeFillKey(a.fillColor)}`
    )).join('|');
    const unlockedPart = Array.from(ctx.unlockedSet).sort().join(',');
    const presetSig = this._getPresetListSig(ctx);
    return `${this.mode};${presetSig};${this.selectedAllyId || ''};${this.activeClade};${this.activeTier};${this.searchQuery};${this.showUnavailable ? 1 : 0};${ctx.waveNumber};${unlockedPart};${allyPart}`;
  }

  render() {
    if (!this.modal) return;
    const ctx = this._getContext();

    if (ctx.allies.length === 0) {
      this.selectedAllyId = null;
      const emptySig = 'EMPTY';
      if (this.lastRenderSig === emptySig) return;
      this.lastRenderSig = emptySig;
      this.emptyStateEl?.classList.remove('hidden');
      this.workspaceEl?.classList.add('hidden');
      return;
    }

    this.emptyStateEl?.classList.add('hidden');
    this.workspaceEl?.classList.remove('hidden');

    if (!this.selectedAllyId || !ctx.allies.some(a => a.id === this.selectedAllyId)) {
      this.selectedAllyId = ctx.allies[0].id;
    }

    const sig = this._buildSignature(ctx);
    if (sig === this.lastRenderSig) return;
    const forceAll = this.lastRenderSig === '' || this.lastRenderSig === 'EMPTY';
    this.lastRenderSig = sig;

    const selectedAlly = ctx.allies.find(a => a.id === this.selectedAllyId) || ctx.allies[0];
    const unlockedPart = Array.from(ctx.unlockedSet).sort().join(',');
    const selectedColorKey = `${serializeFillKey(selectedAlly.fillColor)}:${selectedAlly.strokeColor || ''}`;

    if (this.mode === 'preset') {
      this._syncHeaderCopy();
    }

    const allyListSig = `${this.mode}|${selectedAlly.id}|` + ctx.allies.map((a) => (
      `${a.id}:${a.name}:${a.level}:${a.activeChassis}:${a.orderedEvolution || ''}:${a.isDead ? 1 : 0}:${a.isDowned ? 1 : 0}:${a.respawnAtWave || 0}:${a.isHired ? 1 : 0}:${a.isEnabled ? 1 : 0}:${serializeFillKey(a.fillColor)}:${a.strokeColor || ''}`
    )).join('|');
    if (forceAll || allyListSig !== this._lastAllyListSig) {
      this._lastAllyListSig = allyListSig;
      this._renderAllyList(ctx.allies, selectedAlly);
    }

    const presetSig = this._getPresetListSig(ctx);
    if (forceAll || presetSig !== this._lastPresetListSig) {
      this._lastPresetListSig = presetSig;
      this._renderPresetsSection(ctx);
    }

    const filterSig = `${this.activeClade}|${this.activeTier}`;
    if (forceAll || filterSig !== this._lastFilterSig) {
      this._lastFilterSig = filterSig;
      this._renderFilterBars();
    }

    const bannerSig = `${selectedAlly.id}|${selectedAlly.name}|${selectedAlly.level}|${selectedAlly.activeChassis}|${selectedAlly.orderedEvolution || ''}|${selectedColorKey}|${unlockedPart}`;
    if (forceAll || bannerSig !== this._lastBannerSig) {
      this._lastBannerSig = bannerSig;
      this._renderPathBanner(selectedAlly, ctx.unlockedSet);
    }

    const gridSig = `${selectedAlly.id}|${selectedAlly.activeChassis}|${selectedAlly.orderedEvolution || ''}|${selectedColorKey}|${this.activeClade}|${this.activeTier}|${this.searchQuery}|${this.showUnavailable ? 1 : 0}|${unlockedPart}`;
    if (forceAll || gridSig !== this._lastGridSig) {
      this._lastGridSig = gridSig;
      this._renderGrid(selectedAlly, ctx.unlockedSet);
    }
  }

  _renderPresetsSection(ctx) {
    if (!this.presetsSectionEl || !this.presetListEl) return;
    const presets = this.ui.storage?.getSquadEvoPresets?.() || [];
    const activePresetId = this.ui.storage?.data?.activeSquadEvoPresetId || null;
    const maxPresets = 12;
    const atCap = presets.length >= maxPresets;
    const hasAnyOrder = ctx.allies.some(a => Boolean(a.orderedEvolution));

    if (this.presetsCountEl) {
      this.presetsCountEl.textContent = `${presets.length} / ${maxPresets}`;
    }
    if (this.presetsResetBtn) {
      this.presetsResetBtn.classList.toggle('hidden', !hasAnyOrder);
    }
    if (this.presetInputEl) {
      this.presetInputEl.disabled = atCap;
    }
    if (this.presetSaveBtn) {
      this.presetSaveBtn.disabled = atCap;
    }

    if (presets.length === 0) {
      this.presetListEl.innerHTML = `
        <div class="ally-evo-preset-empty">
          Set targets for your squad above, then save a preset here for one-click switching.
        </div>
      `;
      return;
    }

    this.presetListEl.innerHTML = presets.map((preset) => {
      const isSelected = preset.id === activePresetId;
      const isRenaming = this._renamingPresetId === preset.id;
      const summary = (preset.slots || [null, null, null])
        .map((key) => (key && CONFIG.CHASSIS?.[key] ? CONFIG.CHASSIS[key].name : 'Random'))
        .join(' · ');

      if (isRenaming) {
        return `
          <div class="ally-evo-preset-card is-renaming ${isSelected ? 'is-selected' : ''}" data-preset-card-id="${escapeHtml(preset.id)}">
            <form class="ally-evo-preset-rename-form" data-preset-id="${escapeHtml(preset.id)}">
              <input type="text" class="ally-evo-preset-rename-input" maxlength="28" value="${escapeHtml(preset.name)}" aria-label="Rename preset" />
              <div class="ally-evo-preset-rename-btns">
                <button type="submit" class="ally-evo-preset-mini-btn is-confirm">OK</button>
                <button type="button" class="ally-evo-preset-mini-btn" data-preset-action="cancel-rename" data-preset-id="${escapeHtml(preset.id)}">✕</button>
              </div>
            </form>
            <div class="ally-evo-preset-summary">${escapeHtml(summary)}</div>
          </div>
        `;
      }

      return `
        <div class="ally-evo-preset-card ${isSelected ? 'is-selected' : ''}" data-preset-card-id="${escapeHtml(preset.id)}" role="button" tabindex="0" aria-pressed="${isSelected ? 'true' : 'false'}">
          <div class="ally-evo-preset-card-top">
            <span class="ally-evo-preset-name" title="${escapeHtml(preset.name)}">${escapeHtml(preset.name)}</span>
            <span class="ally-evo-preset-actions">
              <button type="button" class="ally-evo-preset-mini-btn" data-preset-action="rename" data-preset-id="${escapeHtml(preset.id)}" title="Rename preset">EDIT</button>
              <button type="button" class="ally-evo-preset-mini-btn is-delete" data-preset-action="delete" data-preset-id="${escapeHtml(preset.id)}" title="Delete preset">✕</button>
            </span>
          </div>
          <div class="ally-evo-preset-summary" title="${escapeHtml(summary)}">${escapeHtml(summary)}</div>
        </div>
      `;
    }).join('');
  }

  _renderAllyList(allies, selectedAlly) {
    if (!this.allyListEl) return;
    this.allyListEl.innerHTML = allies.map((a) => {
      const isSelected = a.id === selectedAlly.id;
      const curName = CONFIG.CHASSIS?.[a.activeChassis]?.name || a.activeChassis || 'Basic Tank';
      const orderName = a.orderedEvolution
        ? (CONFIG.CHASSIS?.[a.orderedEvolution]?.name || a.orderedEvolution)
        : 'Random';
      const previewChassis = (a.isPresetSlot && a.orderedEvolution && CONFIG.CHASSIS?.[a.orderedEvolution])
        ? a.orderedEvolution
        : (a.activeChassis || 'basic');
      const statusText = a.isPresetSlot
        ? (a.isHired ? (a.isEnabled ? 'Hired' : 'Disabled') : 'Not Hired')
        : (a.isDead
            ? (a.respawnAtWave ? `Dead · W${a.respawnAtWave}` : 'Dead')
            : (a.isDowned ? 'Downed' : 'Active'));
      const topRightBadge = a.isPresetSlot
        ? `Slot ${(a.slotIndex ?? 0) + 1}`
        : `Lv${a.level}`;
      const subText = a.isPresetSlot
        ? (a.isHired ? (a.isEnabled ? 'Active in Squad' : 'Disabled in Armory') : 'Hire in Armory to deploy')
        : `${curName} · ${statusText}`;
      const thumbUrl = generateTankPreviewDataUrl(previewChassis, a.fillColor || '#00b2e1', a.strokeColor, 48);

      return `
        <button type="button" class="ally-evo-ally-btn ${isSelected ? 'is-selected' : ''} ${a.isDead ? 'is-dead' : ''}" data-ally-id="${escapeHtml(a.id)}">
          <img class="ally-evo-ally-thumb" src="${thumbUrl}" alt="" />
          <span class="ally-evo-ally-meta">
            <span class="ally-evo-ally-top">
              <span class="ally-evo-ally-name">${escapeHtml(a.name)}</span>
              <span class="ally-evo-ally-lvl">${escapeHtml(topRightBadge)}</span>
            </span>
            <span class="ally-evo-ally-sub">${escapeHtml(subText)}</span>
            <span class="ally-evo-ally-order ${a.orderedEvolution ? 'is-ordered' : ''}">Path: ${escapeHtml(orderName)}</span>
          </span>
        </button>
      `;
    }).join('');
  }

  _renderFilterBars() {
    if (this.cladeBarEl) {
      this.cladeBarEl.innerHTML = CLADE_FILTERS.map((f) => {
        const isActive = this.activeClade === f.key;
        return `<button type="button" class="evo-clade-btn ${isActive ? 'is-active' : ''}" data-clade="${f.key}" style="--clade-accent:${f.accent};" role="tab" aria-selected="${isActive ? 'true' : 'false'}">${escapeHtml(f.label)}</button>`;
      }).join('');
    }
    if (this.tierBarEl) {
      this.tierBarEl.innerHTML = TIER_FILTERS.map((f) => {
        const isActive = this.activeTier === f.key;
        return `<button type="button" class="evo-tier-btn ${isActive ? 'is-active' : ''}" data-tier="${f.key}" style="--tier-accent:${f.accent};" role="tab" aria-selected="${isActive ? 'true' : 'false'}">${escapeHtml(f.label)}</button>`;
      }).join('');
    }
  }

  _renderPathBanner(ally, unlockedSet) {
    if (!this.pathBannerEl) return;
    const curCfg = CONFIG.CHASSIS?.[ally.activeChassis] || CONFIG.CHASSIS.basic;
    const curName = curCfg?.name || 'Basic Tank';
    const curThumb = generateTankPreviewDataUrl(ally.activeChassis || 'basic', ally.fillColor || '#00b2e1', ally.strokeColor, 54);
    const orderedKey = ally.orderedEvolution;

    if (!orderedKey || !CONFIG.CHASSIS?.[orderedKey]) {
      this.pathBannerEl.innerHTML = `
        <div class="ally-evo-banner-head">
          <div class="ally-evo-banner-title-group">
            <div class="ally-evo-banner-title">${escapeHtml(ally.name)} · Current Evolution Path</div>
            <div class="ally-evo-banner-sub">Default: Random (Adaptive Auto) · Evolves based on squad balance and unlocked tanks</div>
          </div>
          <div class="ally-evo-banner-status">Mode: Random</div>
        </div>
        <div class="ally-evo-path-chain">
          <div class="ally-evo-step is-current">
            <img class="ally-evo-step-thumb" src="${curThumb}" alt="" />
            <div class="ally-evo-step-info">
              <div class="ally-evo-step-name">${escapeHtml(curName)}</div>
              <div class="ally-evo-step-meta">Current · Lv${ally.level}</div>
            </div>
          </div>
          <span class="ally-evo-step-arrow" aria-hidden="true">→</span>
          <div class="ally-evo-step is-random-next">
            <div class="ally-evo-step-random-mark" aria-hidden="true">?</div>
            <div class="ally-evo-step-info">
              <div class="ally-evo-step-name">Random Evolution</div>
              <div class="ally-evo-step-meta">Next unlocked milestone</div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const targetCfg = CONFIG.CHASSIS[orderedKey];
    const targetName = targetCfg?.name || orderedKey;
    const isReached = ally.activeChassis === orderedKey;
    const path = findEvolutionPath(ally.activeChassis, orderedKey, unlockedSet);

    let statusSummary = '';
    if (isReached) {
      statusSummary = 'Target Reached';
    } else if (path && path.length >= 2) {
      const nextKey = path[1];
      const nextCfg = CONFIG.CHASSIS[nextKey];
      const nextReq = nextCfg?.reqLevel || 1;
      const stepsRemaining = path.length - 1;
      if (ally.activeChassis === 'basic' && nextReq > 15 && ally.level >= 15) {
        statusSummary = `Holding Basic until Lv${nextReq} for ${nextCfg?.name || nextKey}`;
      } else {
        statusSummary = `Next: ${nextCfg?.name || nextKey} at Lv${nextReq} · ${stepsRemaining} ${stepsRemaining === 1 ? 'step' : 'steps'} left`;
      }
    } else {
      statusSummary = 'Target off current branch';
    }

    const chainSteps = path && path.length > 0 ? path : [ally.activeChassis, orderedKey];
    const chainHtml = chainSteps.map((stepKey, idx) => {
      const stepCfg = CONFIG.CHASSIS?.[stepKey] || {};
      const stepName = stepCfg.name || stepKey;
      const stepReq = stepCfg.reqLevel || 1;
      const stepThumb = generateTankPreviewDataUrl(stepKey, ally.fillColor || '#00b2e1', ally.strokeColor, 48);
      const isCurrent = idx === 0;
      const isTarget = stepKey === orderedKey;
      const isNext = !isReached && idx === 1 && Boolean(path);

      let stepRole = `Lv${stepReq}`;
      if (isCurrent && isTarget) stepRole = `Current · Target`;
      else if (isCurrent) stepRole = `Current · Lv${ally.level}`;
      else if (isNext && isTarget) stepRole = `Next · Target (Lv${stepReq})`;
      else if (isNext) stepRole = `Next · Lv${stepReq}`;
      else if (isTarget) stepRole = `Target · Lv${stepReq}`;

      const arrowHtml = idx > 0 ? '<span class="ally-evo-step-arrow" aria-hidden="true">→</span>' : '';
      return `${arrowHtml}
        <div class="ally-evo-step ${isCurrent ? 'is-current' : ''} ${isNext ? 'is-next' : ''} ${isTarget ? 'is-target' : ''}">
          <img class="ally-evo-step-thumb" src="${stepThumb}" alt="" />
          <div class="ally-evo-step-info">
            <div class="ally-evo-step-name">${escapeHtml(stepName)}</div>
            <div class="ally-evo-step-meta">${escapeHtml(stepRole)}</div>
          </div>
        </div>`;
    }).join('');

    this.pathBannerEl.innerHTML = `
      <div class="ally-evo-banner-head">
        <div class="ally-evo-banner-title-group">
          <div class="ally-evo-banner-title">${escapeHtml(ally.name)} · Ordered Focus: ${escapeHtml(targetName)}</div>
          <div class="ally-evo-banner-sub">${escapeHtml(statusSummary)}</div>
        </div>
        <button type="button" class="ally-evo-reset-btn" data-action="reset-random">Reset to Random</button>
      </div>
      <div class="ally-evo-path-chain">${chainHtml}</div>
    `;
  }

  _renderGrid(ally, unlockedSet) {
    if (!this.gridEl) return;
    const catalog = this._ensureCatalog();
    const reachableSet = getReachableEvolutions(ally.activeChassis || 'basic', unlockedSet);
    const showAll = this.showUnavailable || this.searchQuery.length > 0;

    const isRandomActive = !ally.orderedEvolution;
    const randomMatchesSearch = !this.searchQuery ||
      'random default auto adaptive'.includes(this.searchQuery);
    const showRandomCard = this.activeClade === 'all' && this.activeTier === 'all' && randomMatchesSearch;

    const cardsHtml = [];
    if (showRandomCard) {
      cardsHtml.push(`
        <button type="button" class="ally-evo-card ally-evo-random-card ${isRandomActive ? 'is-active' : ''}" data-target-chassis="random" style="--card-accent:#00b2e1;">
          <div class="ally-evo-card-visual ally-evo-random-visual" aria-hidden="true">?</div>
          <div class="ally-evo-card-body">
            <div class="ally-evo-card-top">
              <span class="ally-evo-card-name">Random (Default)</span>
              ${isRandomActive ? '<span class="ally-evo-card-flag">ACTIVE</span>' : ''}
            </div>
            <div class="ally-evo-card-meta">Adaptive Auto · Squad balanced</div>
            <div class="ally-evo-card-route">Auto-picks unlocked upgrades</div>
          </div>
        </button>
      `);
    }

    const filteredItems = [];
    for (let i = 0; i < catalog.length; i++) {
      const item = catalog[i];
      if (this.activeClade !== 'all' && item.cladeKey !== this.activeClade) continue;
      if (this.activeTier !== 'all' && String(item.tier) !== this.activeTier) continue;
      if (this.searchQuery) {
        const hay = `${item.name} ${item.key} ${item.cladeLabel}`.toLowerCase();
        if (!hay.includes(this.searchQuery)) continue;
      }

      const isCurrent = item.key === ally.activeChassis;
      const isUnlocked = unlockedSet.has(item.key);
      const isReachable = isUnlocked && !isCurrent && reachableSet.has(item.key);
      const isOrdered = item.key === ally.orderedEvolution;

      if (!showAll && !isReachable && !isOrdered && !isCurrent) continue;

      filteredItems.push({
        item,
        isCurrent,
        isUnlocked,
        isReachable,
        isOrdered
      });
    }

    // Sort: ordered first, then reachable unlocked, then current, then unavailable
    filteredItems.sort((a, b) => {
      const rank = (x) => (x.isOrdered ? 0 : (x.isReachable ? 1 : (x.isCurrent ? 2 : (x.isUnlocked ? 3 : 4))));
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (a.item.reqLevel !== b.item.reqLevel) return a.item.reqLevel - b.item.reqLevel;
      return a.item.orderIdx - b.item.orderIdx;
    });

    for (let i = 0; i < filteredItems.length; i++) {
      const { item, isCurrent, isUnlocked, isReachable, isOrdered } = filteredItems[i];
      const disabled = !isReachable;
      const thumbUrl = generateTankPreviewDataUrl(item.key, ally.fillColor || '#00b2e1', ally.strokeColor, 64);

      let flagText = '';
      if (isOrdered && isCurrent) flagText = 'REACHED';
      else if (isOrdered) flagText = 'ORDERED';
      else if (isCurrent) flagText = 'CURRENT';
      else if (!isUnlocked) flagText = 'LOCKED';
      else if (!isReachable) flagText = 'OFF BRANCH';

      let routeText = '';
      if (isCurrent) {
        routeText = 'Currently piloted by this ally';
      } else if (!isUnlocked) {
        routeText = 'Unlock in Armory to assign';
      } else if (!isReachable) {
        const curName = CONFIG.CHASSIS?.[ally.activeChassis]?.name || ally.activeChassis;
        routeText = `Off branch from ${curName}`;
      } else {
        const path = findEvolutionPath(ally.activeChassis, item.key, unlockedSet);
        if (path && path.length === 2) {
          routeText = `Direct upgrade at Lv${item.reqLevel}`;
        } else if (path && path.length > 2) {
          const viaNames = path.slice(1, -1).map(k => CONFIG.CHASSIS?.[k]?.name || k).join(' → ');
          routeText = `Via ${viaNames}`;
        } else {
          routeText = `Target at Lv${item.reqLevel}`;
        }
      }

      cardsHtml.push(`
        <button
          type="button"
          class="ally-evo-card ${isOrdered ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}"
          data-target-chassis="${escapeHtml(item.key)}"
          style="--card-accent:${item.cladeColor};"
          ${disabled ? 'disabled aria-disabled="true"' : ''}
        >
          <div class="ally-evo-card-visual">
            <img class="ally-evo-card-img" src="${thumbUrl}" alt="" />
          </div>
          <div class="ally-evo-card-body">
            <div class="ally-evo-card-top">
              <span class="ally-evo-card-name">${escapeHtml(item.name)}</span>
              ${flagText ? `<span class="ally-evo-card-flag">${flagText}</span>` : ''}
            </div>
            <div class="ally-evo-card-meta">Tier ${item.tier} · Lv${item.reqLevel} · ${escapeHtml(item.cladeLabel)}</div>
            <div class="ally-evo-card-route">${escapeHtml(routeText)}</div>
          </div>
        </button>
      `);
    }

    if (!showAll && reachableSet.size <= 1 && cardsHtml.length > 0) {
      const curName = CONFIG.CHASSIS?.[ally.activeChassis]?.name || ally.activeChassis || 'this chassis';
      cardsHtml.push(`
        <div class="ally-evo-grid-note">No further unlocked evolutions branch from ${escapeHtml(curName)}. Toggle ALL BRANCHES above to preview other tanks.</div>
      `);
    }

    if (cardsHtml.length === 0) {
      const msg = !this.showUnavailable && ctxHasOnlyBasic(unlockedSet)
        ? 'Unlock more tanks in the Armory to assign specific evolution paths, or toggle ALL BRANCHES to preview.'
        : 'No tanks match the current filter.';
      this.gridEl.innerHTML = `<div class="ally-evo-grid-empty">${escapeHtml(msg)}</div>`;
      this._syncScrollPivots();
      return;
    }

    this.gridEl.innerHTML = cardsHtml.join('');
    this._syncScrollPivots();
  }
}

function ctxHasOnlyBasic(unlockedSet) {
  return unlockedSet.size <= 1;
}
