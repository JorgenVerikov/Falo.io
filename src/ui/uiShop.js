import { CONFIG, computeStrokeColor, getThemeFill, resolveThemeFillAndStroke, getCustomColorInput, getTankRenderParts, getDynamicTankRenderParts, getRotaryBarrelColors, getOuterArmorLayers, ensureTankLoreLoaded, isTankLoreLoaded } from '../core/config.js';
import { getResponsiveCanvasDpr } from '../core/mobileControls.js';
import { generateTankSvg, generateCrewSvg, drawPreviewPolygon, drawPreviewBodyEmblem, drawPreviewOrbitShieldRing, drawPreviewOrbitShieldNodes, drawRotaryDrumSeams, getAllOrbitShields, drawPreviewCustomPart } from './uiPreviews.js';
import {
  createColorGachaTriggerBanner,
  openColorGachaModal,
  closeColorGachaModal
} from './uiGacha.js';
import { drawRealTankChassis, drawOtherworldBlankChassis, drawGustavChassis, drawVickersChassis, drawPanzer3Chassis, drawPz38tChassis, drawBt7Chassis, drawM3StuartChassis, drawCrusaderChassis, drawCromwellChassis, drawChurchillChassis, drawBlackPrinceChassis, drawHaGoChassis, drawChiHaChassis, drawChiNuChassis, drawChiRiChassis, drawShermanChassis, drawT34Chassis, drawKv1Chassis, drawPershingChassis, drawHerrscherChassis, drawT28Chassis, drawIs2Chassis, getCustomChassisModel } from '../core/realTankRenderer.js';
import { getTankRequiredAccountLevel, getSkinRequiredAccountLevel } from '../core/accountLevel.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SEARCH_ICON_SVG = `
  <svg class="falo-shop-search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="7" cy="7" r="4.8" stroke="currentColor" stroke-width="1.8" />
    <path d="M10.7 10.7L14 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
  </svg>
`;

const CHEVRON_DOWN_SVG = `
  <svg class="falo-custom-select-chevron" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2.5 4.25L6 7.75L9.5 4.25" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
`;

const CHECK_ICON_SVG = `
  <svg class="falo-custom-select-check" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2.2 6.2L4.8 8.8L9.8 3.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
`;

let activeCustomSelect = null;
let customSelectGlobalsBound = false;

function closeActiveCustomSelect({ restoreFocus = false } = {}) {
  if (!activeCustomSelect) return;
  const target = activeCustomSelect;
  activeCustomSelect = null;
  target._setOpen(false, { restoreFocus });
}

function bindCustomSelectGlobals() {
  if (customSelectGlobalsBound) return;
  customSelectGlobalsBound = true;

  document.addEventListener('pointerdown', (e) => {
    if (!activeCustomSelect) return;
    if (!activeCustomSelect.contains(e.target)) {
      closeActiveCustomSelect();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeCustomSelect) {
      e.preventDefault();
      e.stopPropagation();
      closeActiveCustomSelect({ restoreFocus: true });
    }
  });

  window.addEventListener('resize', () => {
    if (activeCustomSelect) {
      closeActiveCustomSelect();
    }
  });
}

export function createCustomSelect({
  id = '',
  options = [],
  value = '',
  ariaLabel = 'Sort options',
  onChange = null
} = {}) {
  bindCustomSelectGlobals();

  const normalizedOptions = options.map(opt => ({
    value: String(opt.value),
    label: String(opt.label)
  }));

  let currentValue = normalizedOptions.some(o => o.value === String(value))
    ? String(value)
    : (normalizedOptions[0]?.value ?? '');

  const root = document.createElement('div');
  root.className = 'falo-custom-select';
  if (id) root.id = id;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'falo-custom-select-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  if (ariaLabel) trigger.setAttribute('aria-label', ariaLabel);

  const labelEl = document.createElement('span');
  labelEl.className = 'falo-custom-select-label';
  trigger.appendChild(labelEl);
  trigger.insertAdjacentHTML('beforeend', CHEVRON_DOWN_SVG);

  const menu = document.createElement('div');
  menu.className = 'falo-custom-select-menu';
  menu.setAttribute('role', 'listbox');
  if (ariaLabel) menu.setAttribute('aria-label', ariaLabel);

  const optionEls = [];
  let focusedIdx = Math.max(0, normalizedOptions.findIndex(o => o.value === currentValue));

  const syncSelectionUI = () => {
    const selectedOpt = normalizedOptions.find(o => o.value === currentValue) || normalizedOptions[0];
    labelEl.textContent = selectedOpt ? selectedOpt.label : '';
    optionEls.forEach((optBtn, idx) => {
      const isSelected = optBtn.dataset.value === currentValue;
      optBtn.classList.toggle('is-selected', isSelected);
      optBtn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      optBtn.classList.toggle('is-focused', idx === focusedIdx);
    });
  };

  let isDisabled = false;

  const setOpen = (nextOpen, { restoreFocus = false } = {}) => {
    const isOpen = Boolean(nextOpen) && !isDisabled;
    if (isOpen) {
      if (activeCustomSelect && activeCustomSelect !== root) {
        closeActiveCustomSelect();
      }
      activeCustomSelect = root;
      focusedIdx = Math.max(0, normalizedOptions.findIndex(o => o.value === currentValue));
      syncSelectionUI();

      // Decide drop direction & horizontal alignment based on available container/viewport space
      const triggerRect = trigger.getBoundingClientRect();
      const scrollPane = root.closest('.falo-shop-scroll-area, .falo-shop-preview-pane, .falo-coop-window');
      const paneRect = scrollPane ? scrollPane.getBoundingClientRect() : null;
      const bottomLimit = paneRect ? Math.min(window.innerHeight, paneRect.bottom) : window.innerHeight;
      const topLimit = paneRect ? Math.max(0, paneRect.top) : 0;
      const estMenuH = Math.min(240, normalizedOptions.length * 34 + 16);
      const spaceBelow = bottomLimit - triggerRect.bottom;
      const spaceAbove = triggerRect.top - topLimit;
      root.classList.toggle('is-dropup', spaceBelow < estMenuH && spaceAbove > spaceBelow);

      const leftLimit = paneRect ? Math.max(0, paneRect.left) : 0;
      const spaceLeft = triggerRect.right - leftLimit;
      root.classList.toggle('is-align-left', spaceLeft < 185);
    } else if (activeCustomSelect === root) {
      activeCustomSelect = null;
    }

    root.classList.toggle('is-open', isOpen);
    trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

    const parentSection = root.closest('.falo-shop-section');
    if (parentSection) {
      parentSection.classList.toggle('has-open-dropdown', isOpen);
    }
    const parentScroll = root.closest('.coop-preview-scroll');
    if (parentScroll) {
      parentScroll.classList.toggle('has-open-dropdown', isOpen);
    }
    const parentFormGroup = root.closest('.coop-form-group');
    if (parentFormGroup) {
      parentFormGroup.classList.toggle('has-open-dropdown', isOpen);
    }

    if (!isOpen && restoreFocus) {
      trigger.focus();
    }
  };

  root._setOpen = setOpen;

  const selectValue = (nextVal, { emit = true } = {}) => {
    if (isDisabled) return;
    const strVal = String(nextVal);
    if (!normalizedOptions.some(o => o.value === strVal)) return;
    const changed = currentValue !== strVal;
    currentValue = strVal;
    focusedIdx = Math.max(0, normalizedOptions.findIndex(o => o.value === currentValue));
    syncSelectionUI();
    setOpen(false, { restoreFocus: true });
    if (emit && changed && typeof onChange === 'function') {
      onChange(currentValue);
    }
  };

  normalizedOptions.forEach((opt, idx) => {
    const optBtn = document.createElement('button');
    optBtn.type = 'button';
    optBtn.className = 'falo-custom-select-option';
    optBtn.setAttribute('role', 'option');
    optBtn.dataset.value = opt.value;
    optBtn.innerHTML = `<span class="falo-custom-select-option-text">${escapeHtml(opt.label)}</span>${CHECK_ICON_SVG}`;

    optBtn.addEventListener('pointerenter', () => {
      focusedIdx = idx;
      syncSelectionUI();
    });

    optBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectValue(opt.value, { emit: true });
    });

    optionEls.push(optBtn);
    menu.appendChild(optBtn);
  });

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isDisabled) return;
    const willOpen = !root.classList.contains('is-open');
    setOpen(willOpen);
  });

  trigger.addEventListener('keydown', (e) => {
    if (isDisabled) return;
    const isOpen = root.classList.contains('is-open');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setOpen(true);
      } else {
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        focusedIdx = (focusedIdx + delta + normalizedOptions.length) % normalizedOptions.length;
        syncSelectionUI();
      }
    } else if (e.key === 'Home' && isOpen) {
      e.preventDefault();
      focusedIdx = 0;
      syncSelectionUI();
    } else if (e.key === 'End' && isOpen) {
      e.preventDefault();
      focusedIdx = Math.max(0, normalizedOptions.length - 1);
      syncSelectionUI();
    } else if ((e.key === 'Enter' || e.key === ' ') && isOpen) {
      e.preventDefault();
      const targetOpt = normalizedOptions[focusedIdx];
      if (targetOpt) selectValue(targetOpt.value, { emit: true });
    }
  });

  Object.defineProperty(root, 'value', {
    get() {
      return currentValue;
    },
    set(v) {
      const strVal = String(v);
      if (normalizedOptions.some(o => o.value === strVal)) {
        currentValue = strVal;
        focusedIdx = Math.max(0, normalizedOptions.findIndex(o => o.value === currentValue));
        syncSelectionUI();
      }
    }
  });

  Object.defineProperty(root, 'disabled', {
    get() {
      return isDisabled;
    },
    set(v) {
      isDisabled = Boolean(v);
      trigger.disabled = isDisabled;
      root.classList.toggle('is-disabled', isDisabled);
      if (isDisabled) {
        setOpen(false);
      }
    }
  });

  syncSelectionUI();
  root.appendChild(trigger);
  root.appendChild(menu);
  return root;
}

export function enhanceCustomSelect(selectEl, onChange = null) {
  if (!selectEl) return null;
  const existing = selectEl.nextElementSibling;
  if (existing && existing.classList.contains('falo-custom-select')) {
    existing.remove();
  }

  const options = Array.from(selectEl.options || []).map(opt => ({
    value: opt.value,
    label: opt.textContent?.trim() || opt.value
  }));

  const customSelect = createCustomSelect({
    options,
    value: selectEl.value,
    ariaLabel: selectEl.getAttribute('aria-label') || 'Sort options',
    onChange: (nextVal) => {
      selectEl.value = nextVal;
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      if (typeof onChange === 'function') {
        onChange(nextVal);
      }
    }
  });

  selectEl.classList.add('falo-native-select-hidden');
  selectEl.setAttribute('aria-hidden', 'true');
  selectEl.tabIndex = -1;
  selectEl.insertAdjacentElement('afterend', customSelect);
  return customSelect;
}

export class ShopPreviewController {
  constructor(ui) {
    this.ui = ui;
    this.modal = document.getElementById('armory-modal');
    this.body = document.getElementById('shop-body');
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.catalogPane = document.getElementById('shop-content-grid');
    this.unifiedPlane = document.getElementById('shop-unified-plane');
    this.previewPane = document.getElementById('shop-preview-pane');
    this.previewBackdrop = document.getElementById('shop-preview-backdrop');
    this.slantedScrollbar = document.getElementById('shop-slanted-scrollbar');
    this.slantedThumb = document.getElementById('shop-slanted-thumb');
    this.previewStage = document.getElementById('shop-preview-stage');
    this.previewCanvas = document.getElementById('shop-preview-canvas');
    this.previewEmblem = document.getElementById('shop-preview-emblem');
    this.previewInfo = document.getElementById('shop-preview-info');
    this.previewScroll = document.getElementById('shop-preview-scroll');
    this.previewName = document.getElementById('shop-preview-name');
    this.previewMeta = document.getElementById('shop-preview-meta');
    this.previewDesc = document.getElementById('shop-preview-desc');
    this.previewLineage = document.getElementById('shop-preview-lineage');
    this.previewEditBtn = document.getElementById('shop-preview-edit-btn');
    this.previewBtn = document.getElementById('shop-preview-action-btn');

    this.ctx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;
    this.currentItem = null;
    this.lastRenderedCrewKey = null;

    this.isOpen = false;
    this.rafId = null;
    this.lastTime = performance.now();
    this.swayTime = 0;

    this.targetNx = 0;
    this.targetNy = 0;
    this.curNx = 0;
    this.curNy = 0;
    this.hasPointer = false;
    this.mouseX = window.innerWidth * 0.35;
    this.mouseY = window.innerHeight * 0.5;
    this.tankAngle = 2.35;
    this.spinAngle = 0;

    this.dragScrollState = null;

    this.cssWidth = 360;
    this.cssHeight = 320;
    this.dpr = 1;

    this.virtualGrids = [];
    this.virtualUpdateRafId = null;
    this.virtualMeasureRafId = null;
    this.virtualMeasurePendingForce = false;
    this.openSyncTimer = null;
    this.lastVirtualScrollTop = -1;
    this.lastVirtualClientH = -1;
    this.lastVirtualClientW = -1;
    this.lastVirtualScrollH = -1;

    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    this.bindEvents();
  }

  bindEvents() {
    if (this.modal) {
      this.modal.addEventListener('pointermove', (e) => {
        if (!this.isOpen) return;
        this.hasPointer = true;
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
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

    if (this.previewEditBtn) {
      this.previewEditBtn.addEventListener('click', () => {
        if (this.currentItem && this.currentItem.kind === 'tank' && this.currentItem.isCustomTank && this.ui?.openTankEditor) {
          this.ui.openTankEditor(this.currentItem.key);
        }
      });
    }

    if (this.previewBtn) {
      this.previewBtn.addEventListener('click', () => {
        if (this.currentItem && typeof this.currentItem.onAction === 'function') {
          this.currentItem.onAction();
        }
      });
    }

    if (this.catalogPane) {
      this.catalogPane.addEventListener('scroll', () => {
        this.syncScrollPivot();
        this.syncSlantedScrollbar();
        this.scheduleVirtualGridUpdate();
      }, { passive: true });
    }

    if (this.slantedScrollbar) {
      this.slantedScrollbar.addEventListener('pointerdown', (e) => {
        if (!this.catalogPane) return;
        e.preventDefault();
        e.stopPropagation();

        const isThumb = e.target === this.slantedThumb;
        const trackRect = this.slantedScrollbar.getBoundingClientRect();
        const trackH = Math.max(1, trackRect.height);
        const scrollH = this.catalogPane.scrollHeight;
        const clientH = this.catalogPane.clientHeight;
        const maxScroll = Math.max(0, scrollH - clientH);
        const thumbH = Math.max(36, Math.round((clientH / Math.max(1, scrollH)) * trackH));
        const usableTrack = Math.max(1, trackH - thumbH);

        if (!isThumb) {
          const clickY = e.clientY - trackRect.top - thumbH * 0.5;
          const ratio = Math.max(0, Math.min(1, clickY / usableTrack));
          this.catalogPane.scrollTop = ratio * maxScroll;
          this.syncSlantedScrollbar();
        }

        this.dragScrollState = {
          startY: e.clientY,
          startScrollTop: this.catalogPane.scrollTop,
          maxScroll,
          usableTrack
        };
        this.slantedScrollbar.classList.add('is-dragging');
      });

      window.addEventListener('pointermove', (e) => {
        if (!this.dragScrollState || !this.catalogPane) return;
        const dy = e.clientY - this.dragScrollState.startY;
        const scrollDelta = (dy / this.dragScrollState.usableTrack) * this.dragScrollState.maxScroll;
        this.catalogPane.scrollTop = Math.max(
          0,
          Math.min(this.dragScrollState.maxScroll, this.dragScrollState.startScrollTop + scrollDelta)
        );
        this.syncSlantedScrollbar();
      }, { passive: true });

      const endDrag = () => {
        if (!this.dragScrollState) return;
        this.dragScrollState = null;
        this.slantedScrollbar?.classList.remove('is-dragging');
      };
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
    }

    window.addEventListener('resize', () => {
      if (this.isOpen) {
        this.resizeCanvas();
        this.syncSlantGeometry();
        this.syncScrollPivot();
        this.updateVirtualGrids({ forceMeasure: true });
        this.syncSlantedScrollbar();
      }
    });
  }

  getOffsetTopWithinCatalog(el) {
    if (!el || !this.catalogPane) return null;
    let top = 0;
    let cur = el;
    while (cur && cur !== this.catalogPane && this.catalogPane.contains(cur)) {
      top += cur.offsetTop || 0;
      cur = cur.offsetParent;
    }
    if (cur === this.catalogPane) return top;
    // Hidden or detached element (e.g. display: none ancestor)
    if (!el.offsetParent) return null;
    return el.getBoundingClientRect().top - this.catalogPane.getBoundingClientRect().top + this.catalogPane.scrollTop;
  }

  cancelPendingVirtualRafs() {
    if (this.virtualUpdateRafId !== null) {
      cancelAnimationFrame(this.virtualUpdateRafId);
      this.virtualUpdateRafId = null;
    }
    if (this.virtualMeasureRafId !== null) {
      cancelAnimationFrame(this.virtualMeasureRafId);
      this.virtualMeasureRafId = null;
    }
    this.virtualMeasurePendingForce = false;
  }

  resetVirtualViewportCache() {
    this.lastVirtualScrollTop = -1;
    this.lastVirtualClientH = -1;
    this.lastVirtualClientW = -1;
    this.lastVirtualScrollH = -1;
  }

  scheduleVirtualGridMeasure({ forceMeasure = false } = {}) {
    if (this.virtualGrids.length === 0) return;
    if (forceMeasure) {
      this.virtualMeasurePendingForce = true;
    }
    if (this.virtualMeasureRafId !== null) return;
    this.virtualMeasureRafId = requestAnimationFrame(() => {
      const shouldForce = this.virtualMeasurePendingForce;
      this.virtualMeasureRafId = null;
      this.virtualMeasurePendingForce = false;
      if (!this.isOpen) return;
      this.syncSlantGeometry();
      this.syncScrollPivot();
      this.updateVirtualGrids({ forceMeasure: shouldForce });
      this.syncSlantedScrollbar();
    });
  }

  clearVirtualGrids() {
    this.cancelPendingVirtualRafs();
    this.resetVirtualViewportCache();
    for (let i = 0; i < this.virtualGrids.length; i++) {
      this.virtualGrids[i].cardCache.clear();
    }
    this.virtualGrids.length = 0;
  }

  cullAllVirtualGrids() {
    this.cancelPendingVirtualRafs();
    this.resetVirtualViewportCache();
    for (let i = 0; i < this.virtualGrids.length; i++) {
      const entry = this.virtualGrids[i];
      if (!entry.gridEl) continue;
      entry.gridEl.textContent = '';
      entry.gridEl.style.paddingTop = '0px';
      entry.gridEl.style.paddingBottom = '0px';
      if (entry.totalHeight > 0) {
        entry.gridEl.style.minHeight = `${entry.totalHeight}px`;
      }
      entry.mountedStart = -1;
      entry.mountedEnd = -1;
      entry.isCulledAll = true;
    }
  }

  registerVirtualGrid({ gridEl, items, createCard, syncCardState = null, preferSecondSample = false }) {
    if (!gridEl || !Array.isArray(items) || items.length === 0) return;
    gridEl.style.boxSizing = 'border-box';
    this.virtualGrids.push({
      gridEl,
      items,
      createCard,
      syncCardState,
      preferSecondSample,
      cardCache: new Map(),
      cols: 0,
      rowGap: 14,
      cardHeight: 0,
      totalHeight: 0,
      measured: false,
      mountedStart: -1,
      mountedEnd: -1,
      isCulledAll: false
    });
  }

  scheduleVirtualGridUpdate() {
    if (this.virtualGrids.length === 0 || this.virtualUpdateRafId !== null) return;
    this.virtualUpdateRafId = requestAnimationFrame(() => {
      this.virtualUpdateRafId = null;
      this.updateVirtualGrids({ forceMeasure: false });
    });
  }

  updateVirtualGrids({ forceMeasure = false } = {}) {
    if (!this.catalogPane || !this.catalogPane.isConnected || this.virtualGrids.length === 0) return;
    const clientH = this.catalogPane.clientHeight;
    const clientW = this.catalogPane.clientWidth;
    if (clientH <= 0 || clientW <= 0) return;

    const scrollTop = this.catalogPane.scrollTop;
    this.lastVirtualScrollTop = scrollTop;
    this.lastVirtualClientH = clientH;
    this.lastVirtualClientW = clientW;
    const OVERSCAN_PX = 380;
    const MAX_CARD_CACHE = 48;
    let layoutChanged = false;

    for (let g = 0; g < this.virtualGrids.length; g++) {
      const entry = this.virtualGrids[g];
      const { gridEl, items } = entry;
      if (!gridEl || !gridEl.isConnected || items.length === 0) continue;

      const needsMeasure = forceMeasure || !entry.measured || entry.cols <= 0 || entry.cardHeight <= 0;
      if (needsMeasure) {
        const cs = getComputedStyle(gridEl);
        const rawTracks = (cs.gridTemplateColumns || '').trim();
        const isResolvedPxTracks = /^\d+(?:\.\d+)?px(?:\s+\d+(?:\.\d+)?px)*$/.test(rawTracks);
        const parsedTracks = isResolvedPxTracks
          ? rawTracks.split(/\s+/).map(t => parseFloat(t)).filter(n => Number.isFinite(n) && n > 0)
          : [];
        const colTracks = parsedTracks.length;
        const parsedRowGap = parseFloat(cs.rowGap);
        const parsedColGap = parseFloat(cs.columnGap);
        entry.rowGap = Number.isFinite(parsedRowGap) ? parsedRowGap : 14;
        const colGap = Number.isFinite(parsedColGap) ? parsedColGap : entry.rowGap;

        if (colTracks > 0) {
          entry.cols = colTracks;
        } else {
          const gridW = Math.max(168, gridEl.clientWidth || clientW);
          entry.cols = Math.max(1, Math.floor((gridW + colGap) / (168 + colGap)));
        }

        const sampleIdx = (entry.preferSecondSample && items.length > 1) ? 1 : 0;
        let sampleCard = entry.cardCache.get(sampleIdx);
        if (!sampleCard) {
          sampleCard = entry.createCard(items[sampleIdx], sampleIdx);
          sampleCard.dataset.vIdx = String(sampleIdx);
          entry.cardCache.set(sampleIdx, sampleCard);
        }

        const wasMounted = sampleCard.parentElement === gridEl;
        gridEl.style.gridAutoRows = '';
        if (!wasMounted) {
          gridEl.appendChild(sampleCard);
        }
        const rawMeasuredH = sampleCard.offsetHeight;
        const measuredH = Math.ceil(rawMeasuredH || 204);
        entry.cardHeight = Math.max(120, measuredH);
        entry.measured = gridEl.clientWidth > 0 && rawMeasuredH > 0;
        if (!wasMounted) {
          sampleCard.remove();
        }
        gridEl.style.gridAutoRows = `${entry.cardHeight}px`;
        layoutChanged = true;
      }

      const totalRows = Math.ceil(items.length / entry.cols);
      const rowStride = entry.cardHeight + entry.rowGap;
      const totalHeight = Math.max(0, totalRows * entry.cardHeight + Math.max(0, totalRows - 1) * entry.rowGap);
      if (entry.totalHeight !== totalHeight) {
        entry.totalHeight = totalHeight;
        layoutChanged = true;
      }

      const gridTop = this.getOffsetTopWithinCatalog(gridEl);
      if (gridTop === null) continue;
      const visTop = scrollTop - gridTop - OVERSCAN_PX;
      const visBottom = scrollTop + clientH - gridTop + OVERSCAN_PX;

      if (visBottom < 0 || visTop > totalHeight) {
        if (!entry.isCulledAll || gridEl.childElementCount > 0 || forceMeasure) {
          gridEl.textContent = '';
          gridEl.style.paddingTop = '0px';
          gridEl.style.paddingBottom = '0px';
          gridEl.style.minHeight = `${totalHeight}px`;
          entry.mountedStart = -1;
          entry.mountedEnd = -1;
          entry.isCulledAll = true;
        }
        continue;
      }

      const startRow = Math.max(0, Math.floor(visTop / rowStride));
      const endRow = Math.min(totalRows - 1, Math.ceil(visBottom / rowStride));
      const startIdx = startRow * entry.cols;
      const endIdx = Math.min(items.length - 1, (endRow + 1) * entry.cols - 1);
      const expectedCount = Math.max(0, endIdx - startIdx + 1);

      if (
        !forceMeasure &&
        !entry.isCulledAll &&
        startIdx === entry.mountedStart &&
        endIdx === entry.mountedEnd &&
        gridEl.childElementCount === expectedCount
      ) {
        continue;
      }

      const topPad = startRow * rowStride;
      const bottomPad = Math.max(0, totalRows - 1 - endRow) * rowStride;

      gridEl.style.minHeight = `${totalHeight}px`;
      gridEl.style.paddingTop = `${topPad}px`;
      gridEl.style.paddingBottom = `${bottomPad}px`;
      gridEl.style.gridAutoRows = `${entry.cardHeight}px`;

      // Remove off-screen cards while keeping already-mounted visible cards untouched
      for (const child of Array.from(gridEl.children)) {
        const cIdx = Number(child.dataset.vIdx);
        if (!Number.isInteger(cIdx) || cIdx < startIdx || cIdx > endIdx) {
          child.remove();
        }
      }

      let cursor = gridEl.firstElementChild;
      for (let idx = startIdx; idx <= endIdx; idx++) {
        let card = entry.cardCache.get(idx);
        if (!card) {
          card = entry.createCard(items[idx], idx);
          card.dataset.vIdx = String(idx);
          entry.cardCache.set(idx, card);
        }
        if (entry.syncCardState) {
          entry.syncCardState(card, items[idx]);
        }
        if (cursor === card) {
          cursor = cursor.nextElementSibling;
        } else {
          gridEl.insertBefore(card, cursor);
        }
      }

      // Keep detached card cache bounded to save memory on long lists
      if (entry.cardCache.size > MAX_CARD_CACHE) {
        for (const cachedIdx of entry.cardCache.keys()) {
          if (entry.cardCache.size <= MAX_CARD_CACHE) break;
          if (cachedIdx < startIdx || cachedIdx > endIdx) {
            entry.cardCache.delete(cachedIdx);
          }
        }
      }

      entry.mountedStart = startIdx;
      entry.mountedEnd = endIdx;
      entry.isCulledAll = false;
    }

    this.lastVirtualScrollH = this.catalogPane.scrollHeight;
    if (layoutChanged) {
      this.syncSlantedScrollbar();
    }
  }

  syncSlantGeometry() {
    if (!this.body) return;
    const bodyH = Math.max(200, this.body.clientHeight || window.innerHeight || 720);
    const slantDeg = 3.5;
    const slantPx = +(bodyH * Math.tan((slantDeg * Math.PI) / 180)).toFixed(2);
    this.body.style.setProperty('--shop-slant', `${slantPx}px`);
    this.body.style.setProperty('--shop-slant-deg', `${slantDeg}deg`);
  }

  syncScrollPivot() {
    if (!this.catalogPane) return;
    const plane = this.unifiedPlane || document.getElementById('shop-unified-plane');
    if (!plane) return;
    const centerY = Math.round(this.catalogPane.scrollTop + (this.catalogPane.clientHeight || 400) * 0.5);
    plane.style.transformOrigin = `50% ${centerY}px`;
  }

  syncSlantedScrollbar() {
    if (!this.catalogPane || !this.slantedScrollbar || !this.slantedThumb) return;
    const scrollH = this.catalogPane.scrollHeight;
    const clientH = this.catalogPane.clientHeight;
    if (scrollH <= clientH + 2 || window.innerWidth <= 820) {
      this.slantedScrollbar.classList.add('is-hidden');
      return;
    }

    this.slantedScrollbar.classList.remove('is-hidden');
    const trackH = Math.max(1, this.slantedScrollbar.clientHeight || clientH);
    const thumbH = Math.max(36, Math.round((clientH / scrollH) * trackH));
    const maxScroll = Math.max(1, scrollH - clientH);
    const usableTrack = Math.max(0, trackH - thumbH);
    const thumbTop = Math.round((this.catalogPane.scrollTop / maxScroll) * usableTrack);

    this.slantedThumb.style.height = `${thumbH}px`;
    this.slantedThumb.style.transform = `translateY(${thumbTop}px)`;
  }

  setOpen(open) {
    this.isOpen = Boolean(open);
    if (this.openSyncTimer) {
      clearTimeout(this.openSyncTimer);
      this.openSyncTimer = null;
    }
    if (this.isOpen) {
      this.hasPointer = false;
      this.targetNx = 0;
      this.targetNy = 0;
      this.lastTime = performance.now();
      this.resetVirtualViewportCache();
      this.resizeCanvas();
      this.syncSlantGeometry();
      this.syncScrollPivot();
      this.updateVirtualGrids({ forceMeasure: true });
      this.syncSlantedScrollbar();
      this.scheduleVirtualGridMeasure({ forceMeasure: true });
      this.openSyncTimer = setTimeout(() => {
        this.openSyncTimer = null;
        if (!this.isOpen) return;
        this.syncSlantGeometry();
        this.syncScrollPivot();
        this.updateVirtualGrids({ forceMeasure: true });
        this.syncSlantedScrollbar();
      }, 400);
      this.startLoop();
    } else {
      closeColorGachaModal(this.ui);
      if (this.tabSwitchTimer) {
        clearTimeout(this.tabSwitchTimer);
        this.tabSwitchTimer = null;
      }
      if (this.tabEnterTimer) {
        clearTimeout(this.tabEnterTimer);
        this.tabEnterTimer = null;
      }
      const transitionClasses = [
        'is-tab-leaving-left',
        'is-tab-leaving-right',
        'is-tab-entering-left',
        'is-tab-entering-right',
        'is-switching'
      ];
      [this.catalogPane, this.previewStage, this.previewInfo].forEach(el => {
        el?.classList.remove(...transitionClasses);
      });
      this.cullAllVirtualGrids();
      this.stopLoop();
    }
  }

  resizeCanvas() {
    if (!this.previewCanvas || !this.previewStage) return;
    const canvasRect = this.previewCanvas.getBoundingClientRect();
    const cssW = Math.max(80, Math.round(this.previewCanvas.clientWidth || canvasRect.width || this.previewStage.clientWidth || 320));
    const cssH = Math.max(80, Math.round(this.previewCanvas.clientHeight || canvasRect.height || this.previewStage.clientHeight || 260));
    const dpr = getResponsiveCanvasDpr(cssW, cssH);

    if (
      this.previewCanvas.width !== Math.round(cssW * dpr) ||
      this.previewCanvas.height !== Math.round(cssH * dpr)
    ) {
      this.previewCanvas.width = Math.round(cssW * dpr);
      this.previewCanvas.height = Math.round(cssH * dpr);
    }

    this.cssWidth = cssW;
    this.cssHeight = cssH;
    this.dpr = dpr;
  }

  setPreviewItem(item, { animate = true } = {}) {
    if (!item) return;
    const prevSelKey = this.currentItem?.selectionKey || this.currentItem?.key;
    const nextSelKey = item.selectionKey || item.key;
    const isNewKey = !this.currentItem || prevSelKey !== nextSelKey || this.currentItem.kind !== item.kind;
    this.currentItem = item;
    if (isNewKey && this.previewScroll) {
      this.previewScroll.scrollTop = 0;
    }

    if (this.previewName) this.previewName.textContent = item.name || '';
    if (this.previewMeta) {
      const meta = item.metaText || '';
      this.previewMeta.textContent = meta;
      this.previewMeta.classList.toggle('hidden', !meta);
    }
    if (this.previewDesc) {
      const storyParagraphs = Array.isArray(item.storyParagraphs) ? item.storyParagraphs.filter(Boolean) : null;
      const liveDossier = (item.kind === 'tank' && !item.isCustomTank && item.key)
        ? CONFIG.CHASSIS[item.key]?.dossier
        : null;
      const dossier = liveDossier || item.dossier;
      if (storyParagraphs && storyParagraphs.length > 0) {
        this.previewDesc.textContent = '';
        storyParagraphs.forEach((text) => {
          const block = document.createElement('span');
          block.className = 'tank-dossier-block';
          block.textContent = text;
          this.previewDesc.appendChild(block);
        });
      } else if (dossier && (dossier.creation || dossier.howItWorks || dossier.fieldUse)) {
        this.previewDesc.textContent = '';
        const paragraphs = [
          dossier.creation,
          dossier.howItWorks,
          dossier.fieldUse
        ].filter(Boolean);
        paragraphs.forEach((text) => {
          const block = document.createElement('span');
          block.className = 'tank-dossier-block';
          block.textContent = text;
          this.previewDesc.appendChild(block);
        });
      } else {
        const plainDesc = typeof item.desc === 'string' ? item.desc.trim() : '';
        this.previewDesc.textContent = plainDesc;
        this.previewDesc.classList.toggle('hidden', !plainDesc);
      }
      if ((storyParagraphs && storyParagraphs.length > 0) || (dossier && (dossier.creation || dossier.howItWorks || dossier.fieldUse))) {
        this.previewDesc.classList.remove('hidden');
      }
      if (item.kind === 'tank' && !item.isCustomTank && !isTankLoreLoaded()) {
        const targetSelKey = nextSelKey;
        ensureTankLoreLoaded().then(() => {
          const cur = this.currentItem;
          if (cur && cur.kind === 'tank' && (cur.selectionKey || cur.key) === targetSelKey) {
            this.setPreviewItem(cur, { animate: false });
          }
        });
      }
    }

    if (this.previewLineage) {
      const parents = item.kind === 'tank' && Array.isArray(item.lineage?.parents) ? item.lineage.parents : [];
      const children = item.kind === 'tank' && Array.isArray(item.lineage?.children) ? item.lineage.children : [];
      if (parents.length > 0 || children.length > 0) {
        this.previewLineage.innerHTML = '';
        const buildGroup = (labelText, entries, relation) => {
          if (!entries.length) return;
          const group = document.createElement('div');
          group.className = 'shop-lineage-group';

          const labelEl = document.createElement('div');
          labelEl.className = 'shop-lineage-label';
          labelEl.textContent = labelText;

          const chipsEl = document.createElement('div');
          chipsEl.className = 'shop-lineage-chips';

          entries.forEach(entry => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'shop-lineage-chip';
            chip.title = `${labelText}: ${entry.name}`;
            chip.innerHTML = `
              <span class="shop-lineage-chip-icon" aria-hidden="true">${generateTankSvg(entry.key, item.color, item.stroke, 22)}</span>
              <span class="shop-lineage-chip-name">${escapeHtml(entry.name)}</span>
            `;
            chip.addEventListener('click', () => {
              if (typeof item.onSelectLineage === 'function') {
                item.onSelectLineage(entry.key, relation);
              }
            });
            chipsEl.appendChild(chip);
          });

          group.appendChild(labelEl);
          group.appendChild(chipsEl);
          this.previewLineage.appendChild(group);
        };

        buildGroup('Upgrades from', parents, 'parent');
        buildGroup('Evolves into', children, 'child');
        this.previewLineage.classList.remove('hidden');
      } else {
        this.previewLineage.classList.add('hidden');
        this.previewLineage.innerHTML = '';
      }
    }

    if (this.previewEditBtn) {
      const showCustomEdit = item.kind === 'tank' && Boolean(item.key) && Boolean(item.isCustomTank);
      const editorUnlocked = Boolean(this.ui?.storage?.isTankEditorUnlocked?.());
      this.previewEditBtn.classList.toggle('hidden', !showCustomEdit);
      this.previewEditBtn.classList.toggle('is-locked', showCustomEdit && !editorUnlocked);
      if (showCustomEdit) {
        this.previewEditBtn.textContent = editorUnlocked ? 'EDIT IN EDITOR' : 'EDITOR LOCKED · LVL 100';
      }
    }

    if (this.previewBtn) {
      const hideBtn = Boolean(item.hideActionBtn);
      this.previewBtn.className = `falo-card-action-btn shop-preview-action-btn ${item.btnClass || ''} ${hideBtn ? 'hidden' : ''}`.trim();
      this.previewBtn.innerHTML = hideBtn ? '' : (item.btnHtml || 'BUY');
      this.previewBtn.disabled = hideBtn || Boolean(item.btnDisabled);
    }

    if (item.kind === 'crew') {
      this.previewCanvas?.classList.add('hidden');
      if (this.previewEmblem) {
        this.previewEmblem.classList.remove('hidden');
        if (isNewKey || this.lastRenderedCrewKey !== item.key) {
          this.previewEmblem.innerHTML = generateCrewSvg(item.key, 176);
          this.lastRenderedCrewKey = item.key;
        }
      }
    } else {
      this.previewEmblem?.classList.add('hidden');
      this.previewCanvas?.classList.remove('hidden');
      this.lastRenderedCrewKey = null;
      this.resizeCanvas();
      this.drawPreviewTank();
    }

    if (animate && isNewKey && !this.reducedMotion && this.previewStage) {
      this.previewStage.classList.remove('is-switching');
      void this.previewStage.offsetWidth;
      this.previewStage.classList.add('is-switching');
    }
  }

  computeTankLayout(w, h, chassis) {
    const cx = w * 0.52;
    const cy = h * 0.5;
    const playerR = CONFIG.PLAYER.radius || 25;
    const bodyMult = chassis.radiusMultiplier || 1.0;
    let maxUnitExtent = bodyMult;

    const armorLayers = getOuterArmorLayers(chassis);
    for (let i = 0; i < armorLayers.length; i++) {
      maxUnitExtent = Math.max(maxUnitExtent, bodyMult * (armorLayers[i].radiusMultiplier || 1.4));
    }
    const orbitShields = getAllOrbitShields(chassis);
    for (let i = 0; i < orbitShields.length; i++) {
      const s = orbitShields[i];
      maxUnitExtent = Math.max(maxUnitExtent, bodyMult * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
    }
    if (Array.isArray(chassis.customParts)) {
      for (let i = 0; i < chassis.customParts.length; i++) {
        const p = chassis.customParts[i];
        if (!p) continue;
        const reachUnit = ((Math.hypot(p.offsetX || 0, p.offsetY || 0) + (p.radius || 15)) / playerR) * bodyMult;
        maxUnitExtent = Math.max(maxUnitExtent, reachUnit);
      }
    }

    if (chassis.turrets && chassis.turrets.length > 0) {
      chassis.turrets.forEach(turret => {
        const bxUnit = ((turret.xOffset || 0) / playerR) * bodyMult;
        const mountRUnit = turret.isAutoTurret ? (((turret.mountRadius || 11) / playerR) * bodyMult) : 0;
        const lenUnit = Math.max((((turret.barrelXOffset || 0) + (turret.length || 48)) / playerR) * bodyMult, mountRUnit);
        const yUnit = (Math.abs((turret.yOffset || 0) + (turret.barrelYOffset || 0)) / playerR) * bodyMult;
        const halfWidthUnit = (Math.max(turret.width || 20, turret.frontWidth || turret.width || 20, turret.isAutoTurret ? (turret.mountRadius || 11) * 2 : 0) / (2 * playerR)) * bodyMult;
        const reach = Math.hypot(bxUnit + lenUnit, yUnit + halfWidthUnit);
        maxUnitExtent = Math.max(maxUnitExtent, reach);
      });
    }

    const pad = Math.min(w, h) * 0.1;
    const safeRadius = Math.max(36, Math.min(cx - pad, w - cx - pad, cy - pad, h - cy - pad));
    const maxBase = Math.min(w, h) * 0.25;
    const baseRadius = Math.max(24, Math.min(safeRadius / (maxUnitExtent + 0.14), maxBase));

    return { cx, cy, baseRadius, playerR };
  }

  drawPreviewTank() {
    if (!this.ctx || !this.previewCanvas || !this.currentItem || this.currentItem.kind === 'crew') return;

    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const w = this.cssWidth || 360;
    const h = this.cssHeight || 300;
    const chassisKey = this.currentItem.kind === 'color' ? 'basic' : (this.currentItem.key || 'basic');
    const chassis = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
    const fillColor = this.currentItem.color || '#00b2e1';
    const strokeColor = this.currentItem.stroke || computeStrokeColor(fillColor);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const { cx, cy, baseRadius, playerR } = this.computeTankLayout(w, h, chassis);
    const bodyMult = chassis.radiusMultiplier || 1.0;
    const radius = baseRadius * bodyMult;
    const scale = (baseRadius / playerR) * bodyMult;
    const strokeWidth = Math.max(3.5, Math.round(radius * 0.088));

    ctx.translate(cx, cy);

    const customModel = getCustomChassisModel(chassis);
    if (customModel === 'gustav') {
      const gRadius = Math.min(w, h) * 0.148;
      const sway = Math.sin(this.spinAngle * 1.4) * 0.45;
      drawGustavChassis(ctx, 0, 0, gRadius, this.tankAngle, fillColor, strokeColor, {
        centerVisual: true,
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22,
        leftTurretAngle: this.tankAngle - Math.PI * 0.5 + sway,
        rightTurretAngle: this.tankAngle + Math.PI * 0.5 - sway,
        rearLeftTurretAngle: this.tankAngle - Math.PI * 0.5 + sway,
        rearRightTurretAngle: this.tankAngle + Math.PI * 0.5 - sway,
        strokeWidth: Math.max(1.9, gRadius * 0.068)
      });
      ctx.restore();
      return;
    }

    if (customModel === 'panzer3') {
      const pRadius = Math.min(w, h) * 0.215;
      const hullPreviewAngle = Math.PI * 0.84;
      drawPanzer3Chassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, pRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'sherman') {
      const sRadius = Math.min(w, h) * 0.212;
      const hullPreviewAngle = Math.PI * 0.84;
      drawShermanChassis(ctx, 0, 0, sRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, sRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 't34') {
      const tRadius = Math.min(w, h) * 0.205;
      const hullPreviewAngle = Math.PI * 0.84;
      drawT34Chassis(ctx, 0, 0, tRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, tRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'kv1') {
      const kRadius = Math.min(w, h) * 0.208;
      const hullPreviewAngle = Math.PI * 0.84;
      drawKv1Chassis(ctx, 0, 0, kRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, kRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'pershing') {
      const pRadius = Math.min(w, h) * 0.198;
      const hullPreviewAngle = Math.PI * 0.84;
      drawPershingChassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, pRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'pz38t') {
      const pRadius = Math.min(w, h) * 0.22;
      const hullPreviewAngle = Math.PI * 0.84;
      drawPz38tChassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, pRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'bt7') {
      const bRadius = Math.min(w, h) * 0.215;
      const hullPreviewAngle = Math.PI * 0.84;
      drawBt7Chassis(ctx, 0, 0, bRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, bRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'm3stuart') {
      const sRadius = Math.min(w, h) * 0.22;
      const hullPreviewAngle = Math.PI * 0.84;
      drawM3StuartChassis(ctx, 0, 0, sRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, sRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'crusader') {
      const cRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.84;
      drawCrusaderChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'cromwell') {
      const cRadius = Math.min(w, h) * 0.202;
      const hullPreviewAngle = Math.PI * 0.84;
      drawCromwellChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'churchill') {
      const chRadius = Math.min(w, h) * 0.190;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChurchillChassis(ctx, 0, 0, chRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, chRadius * 0.065),
        trackOffsetL: this.spinAngle * 20,
        trackOffsetR: this.spinAngle * 20
      });
      ctx.restore();
      return;
    }

    if (customModel === 'blackprince') {
      const bpRadius = Math.min(w, h) * 0.176;
      const hullPreviewAngle = Math.PI * 0.84;
      drawBlackPrinceChassis(ctx, 0, 0, bpRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, bpRadius * 0.065),
        trackOffsetL: this.spinAngle * 18,
        trackOffsetR: this.spinAngle * 18
      });
      ctx.restore();
      return;
    }

    if (customModel === 'hago') {
      const hRadius = Math.min(w, h) * 0.222;
      const hullPreviewAngle = Math.PI * 0.84;
      drawHaGoChassis(ctx, 0, 0, hRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, hRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chiha') {
      const cRadius = Math.min(w, h) * 0.198;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChiHaChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chinu') {
      const cRadius = Math.min(w, h) * 0.19;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChiNuChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chiri') {
      const cRadius = Math.min(w, h) * 0.178;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChiRiChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'vickers') {
      const vRadius = Math.min(w, h) * 0.225;
      const hullPreviewAngle = Math.PI * 0.84;
      drawVickersChassis(ctx, 0, 0, vRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, vRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'herrscher') {
      const hRadius = Math.min(w, h) * 0.195;
      const hullPreviewAngle = Math.PI * 0.84;
      drawHerrscherChassis(ctx, 0, 0, hRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, hRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 't28') {
      const tRadius = Math.min(w, h) * 0.175;
      drawT28Chassis(ctx, 0, 0, tRadius, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, tRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'is2') {
      const iRadius = Math.min(w, h) * 0.188;
      const hullPreviewAngle = Math.PI * 0.84;
      drawIs2Chassis(ctx, 0, 0, iRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, iRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (chassis.realTankPhysics && customModel !== 'otherworld_blank') {
      const rtRadius = Math.min(w, h) * 0.215;
      const hullPreviewAngle = Math.PI * 0.84;
      drawRealTankChassis(ctx, 0, 0, rtRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.2, rtRadius * 0.065),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    const effBodyFill = chassis.customBodyColor || fillColor;
    const effBodyStroke = chassis.customBodyColor
      ? (chassis.customBodyStroke || computeStrokeColor(chassis.customBodyColor))
      : strokeColor;
    const shopOrbitShields = getAllOrbitShields(chassis);
    for (let i = 0; i < shopOrbitShields.length; i++) {
      drawPreviewOrbitShieldRing(ctx, radius, shopOrbitShields[i]);
    }

    const armorLayers = getOuterArmorLayers(chassis);
    for (let i = 0; i < armorLayers.length; i++) {
      const layer = armorLayers[i];
      const outerRadius = radius * (layer.radiusMultiplier || 1.55);
      const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
      const layerAngle = (layer.initialAngle || 0) + this.spinAngle * ((layer.spinSpeed ?? 2.2) / 4);
      drawPreviewPolygon(
        ctx, 0, 0, outerRadius,
        layer.sides ?? 6,
        layerAngle,
        layer.color || '#343444',
        layer.stroke || '#20202c',
        strokeWidth,
        innerRadius,
        layer.shape || null
      );
    }

    const customPartsList = Array.isArray(chassis.customParts) ? chassis.customParts : [];
    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) <= 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], scale, this.tankAngle, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: this.spinAngle });
      }
    }

    const drawTurret = (turret, rotaryYOffset = null, rotaryDepth = undefined) => {
      ctx.save();
      ctx.rotate(this.tankAngle + (turret.angleOffset || 0));

      const bx = (turret.xOffset || 0) * scale;
      const bX = ((turret.xOffset || 0) + (turret.barrelXOffset || 0)) * scale;
      const backWidth = turret.width * scale;
      const frontWidth = (turret.frontWidth || turret.width) * scale;
      const halfBack = backWidth / 2;
      const halfFront = frontWidth / 2;
      const tLen = turret.length * scale;
      const baseY = rotaryYOffset !== null ? rotaryYOffset : (turret.yOffset || 0);
      const tY = baseY * scale;
      const bY = (baseY + (turret.barrelYOffset || 0)) * scale;

      const rawFill = turret.sameColorAsBody ? effBodyFill : (turret.fillColor || '#999999');
      const rawStroke = turret.sameColorAsBody ? effBodyStroke : (turret.strokeColor || '#666666');
      const shaded = (rotaryDepth !== undefined)
        ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
        : { fill: rawFill, stroke: rawStroke };
      const tFill = shaded.fill;
      const tStroke = shaded.stroke;
      const tStrokeW = turret.strokeWidth !== undefined ? strokeWidth * 0.9 * (turret.strokeWidth / 3.5) : strokeWidth * 0.9;

      ctx.fillStyle = tFill;
      ctx.strokeStyle = tStroke;
      ctx.lineWidth = tStrokeW;

      if (!turret.isAutoTurret || ((turret.length || 0) > 0 && (turret.width || 0) > 0)) {
        ctx.beginPath();
        if (Array.isArray(turret.vertices) && turret.vertices.length >= 3) {
          for (let i = 0; i < turret.vertices.length; i++) {
            const vx = bX + (turret.vertices[i][0] ?? turret.vertices[i].x ?? 0) * scale;
            const vy = bY + (turret.vertices[i][1] ?? turret.vertices[i].y ?? 0) * scale;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
        } else {
          ctx.moveTo(bX, bY - halfBack);
          ctx.lineTo(bX + tLen, bY - halfFront);
          ctx.lineTo(bX + tLen, bY + halfFront);
          ctx.lineTo(bX, bY + halfBack);
        }
        ctx.closePath();

        ctx.fill();
        if (turret.rotaryDrum && chassis.rotaryBarrel && !Array.isArray(turret.vertices)) {
          drawRotaryDrumSeams(ctx, bX, bY, tLen, halfBack, halfFront, chassis.rotaryBarrel, this.spinAngle * 3.5, tStroke, tStrokeW);
        }
        ctx.lineJoin = turret.lineJoin || 'round';
        ctx.stroke();
      }

      if (turret.isAutoTurret && !turret.hideMount) {
        const mountR = (turret.mountRadius || 11) * scale;
        const mFill = turret.mountSameColorAsBody ? effBodyFill : (turret.mountFillColor || tFill);
        const mStroke = turret.mountSameColorAsBody ? effBodyStroke : (turret.mountStrokeColor || tStroke);
        ctx.beginPath();
        ctx.arc(bx, tY, mountR, 0, Math.PI * 2);
        ctx.fillStyle = mFill;
        ctx.fill();
        ctx.lineWidth = tStrokeW * 0.94;
        ctx.strokeStyle = mStroke;
        ctx.stroke();
      }

      ctx.restore();
    };

    const isBlankOtherworld = customModel === 'otherworld_blank';
    const previewHullAngle = isBlankOtherworld ? (Math.PI * 0.84) : this.tankAngle;
    const previewParts = chassis.rotaryBarrel
      ? getDynamicTankRenderParts(chassis, null, this.spinAngle * 3.5)
      : getTankRenderParts(chassis);
    const overParts = [];
    previewParts.forEach(part => {
      if (part.type === 'body') {
        if (isBlankOtherworld) {
          const rtp = chassis.realTankPhysics || {};
          drawOtherworldBlankChassis(ctx, 0, 0, radius, previewHullAngle, effBodyFill, effBodyStroke, {
            hullLengthScale: rtp.hullLengthScale ?? 1.0,
            hullWidthScale: rtp.hullWidthScale ?? 1.0,
            hideBlankBasePlate: Boolean(rtp.hideBlankBasePlate),
            hideBlankTracks: Boolean(rtp.hideBlankTracks),
            trackOffsetL: this.spinAngle * 24,
            trackOffsetR: this.spinAngle * 24,
            strokeWidth: Math.max(2.0, strokeWidth * 0.85)
          });
        } else {
          const bodySides = chassis.sides || 0;
          const bodyStarRatio = (bodySides === 3) ? 0.28 : ((bodySides === 4) ? 0.36 : 0.45);
          const bodyInnerR = (chassis.bodyIsStar && bodySides >= 3) ? radius * bodyStarRatio : 0;
          drawPreviewPolygon(
            ctx, 0, 0, radius,
            bodySides,
            this.tankAngle + (chassis.bodyAngleOffset || 0),
            effBodyFill,
            effBodyStroke,
            strokeWidth,
            bodyInnerR
          );
          if (chassis.bodyEmblem) {
            drawPreviewBodyEmblem(ctx, 0, 0, radius, this.tankAngle, chassis.bodyEmblem, strokeWidth * 0.9, this.spinAngle);
          }
        }
      } else if ((part.turret?.layer ?? 0) > 0) {
        overParts.push({ kind: 'turret', layer: part.turret.layer ?? 1, part });
      } else {
        drawTurret(part.turret, part.rotaryYOffset ?? null, part.rotaryDepth);
      }
    });

    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) > 0) {
        overParts.push({ kind: 'part', layer: customPartsList[i].layer ?? 1, cp: customPartsList[i] });
      }
    }
    overParts.sort((a, b) => (a.layer - b.layer) || (a.kind === b.kind ? 0 : (a.kind === 'turret' ? -1 : 1)));
    for (let i = 0; i < overParts.length; i++) {
      const item = overParts[i];
      if (item.kind === 'turret') {
        drawTurret(item.part.turret, item.part.rotaryYOffset ?? null, item.part.rotaryDepth);
      } else {
        drawPreviewCustomPart(ctx, item.cp, scale, this.tankAngle, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: this.spinAngle, hullAngle: previewHullAngle });
      }
    }

    for (let i = 0; i < shopOrbitShields.length; i++) {
      const os = shopOrbitShields[i];
      const orbitOffset = this.spinAngle * ((os.spinSpeed ?? 0.65) / 2.2);
      drawPreviewOrbitShieldNodes(ctx, radius, orbitOffset, os, strokeWidth * 0.9);
    }

    ctx.restore();
  }

  update(dt) {
    if (!this.isOpen) return;

    if (this.catalogPane && this.virtualGrids.length > 0) {
      const curScrollTop = this.catalogPane.scrollTop;
      const curClientH = this.catalogPane.clientHeight;
      const curClientW = this.catalogPane.clientWidth;
      if (
        curClientH > 0 &&
        curClientW > 0 &&
        (
          curScrollTop !== this.lastVirtualScrollTop ||
          curClientH !== this.lastVirtualClientH ||
          curClientW !== this.lastVirtualClientW
        )
      ) {
        const widthChanged = this.lastVirtualClientW > 0 && curClientW !== this.lastVirtualClientW;
        this.updateVirtualGrids({ forceMeasure: widthChanged });
        this.syncScrollPivot();
        this.syncSlantedScrollbar();
      }
    }

    this.swayTime += dt;
    this.spinAngle += dt * 0.9;

    const lerp = 1 - Math.exp(-10 * dt);
    this.curNx += (this.targetNx - this.curNx) * lerp;
    this.curNy += (this.targetNy - this.curNy) * lerp;

    const swayCfg = CONFIG.CAMERA?.menuSway || {};

    if (!this.reducedMotion) {
      const swayNx = Math.sin(this.swayTime * (swayCfg.speedX ?? 0.72)) * (swayCfg.amplitudeX ?? 0.28);
      const swayNy = Math.cos(this.swayTime * (swayCfg.speedY ?? 0.56)) * (swayCfg.amplitudeY ?? 0.22);
      const effNx = this.curNx + swayNx;
      const effNy = this.curNy + swayNy;
      const isCompact = window.innerWidth <= 820;
      const plane = this.unifiedPlane || document.getElementById('shop-unified-plane');
      if (this.headerLeft) {
        this.headerLeft.style.transform = isCompact
          ? ''
          : `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
      }
      if (this.headerRight) {
        this.headerRight.style.transform = isCompact
          ? ''
          : `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
      }
      if (plane) {
        plane.style.transform = isCompact
          ? ''
          : `perspective(960px) translate3d(${(-effNx * 5).toFixed(2)}px, ${(-effNy * 4).toFixed(2)}px, 0) rotateY(${(6 + effNx * 1.8).toFixed(2)}deg) rotateX(${(-effNy * 1.4).toFixed(2)}deg)`;
      }
      if (this.previewInfo) {
        this.previewInfo.style.transform = isCompact
          ? ''
          : `perspective(920px) translate3d(${(-effNx * 6).toFixed(2)}px, ${(-effNy * 4.5).toFixed(2)}px, 0) rotateY(${(-5 + effNx * 1.8).toFixed(2)}deg) rotateX(${(1 - effNy * 1.4).toFixed(2)}deg)`;
      }

      if (this.previewStage) {
        const tx = -effNx * 5;
        const ty = effNy * 4 + Math.sin(this.swayTime * (swayCfg.bobSpeed ?? 1.15)) * (swayCfg.bobAmplitude ?? 6.0);
        this.previewStage.style.transform =
          `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      }

      const bgTarget = this.previewBackdrop || this.previewPane;
      if (bgTarget) {
        const bgX = -effNx * 16;
        const bgY = -effNy * 14;
        bgTarget.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px, ${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
      }
    }

    if (this.currentItem && this.currentItem.kind !== 'crew') {
      const canvasW = Math.round(this.previewCanvas?.clientWidth || 0);
      const canvasH = Math.round(this.previewCanvas?.clientHeight || 0);
      if ((canvasW > 0 && canvasW !== this.cssWidth) || (canvasH > 0 && canvasH !== this.cssHeight)) {
        this.resizeCanvas();
      }
      if (this.previewCanvas) {
        const rect = this.previewCanvas.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.52;
        const cy = rect.top + rect.height * 0.5;
        const idleAngle = 2.35 + Math.sin(this.swayTime * (swayCfg.idleAimSpeed ?? 0.75)) * (swayCfg.idleAimAmplitude ?? 0.18);
        const targetAngle = this.hasPointer
          ? Math.atan2(this.mouseY - cy, this.mouseX - cx)
          : idleAngle;
        const diff = Math.atan2(Math.sin(targetAngle - this.tankAngle), Math.cos(targetAngle - this.tankAngle));
        this.tankAngle += diff * (1 - Math.exp(-11 * dt));
      }
      this.drawPreviewTank();
    }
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
      this.update(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

export function ensureShopController(ui) {
  if (!ui.shopController) {
    ui.shopController = new ShopPreviewController(ui);
  }
  return ui.shopController;
}

export function sortShopItems(items, shopSort) {
  if (shopSort === 'price-low') {
    items.sort((a, b) => (a.cost || 0) - (b.cost || 0));
  } else if (shopSort === 'price-high') {
    items.sort((a, b) => (b.cost || 0) - (a.cost || 0));
  } else if (shopSort === 'name') {
    items.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    items.sort((a, b) => {
      if (a.reqLvl !== undefined && b.reqLvl !== undefined && a.reqLvl !== b.reqLvl) {
        return a.reqLvl - b.reqLvl;
      }
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      const rarityRank = { Mythical: 5, Legendary: 4, Epic: 3, Rare: 2, Common: 1 };
      return (rarityRank[b.rarity] || 0) - (rarityRank[a.rarity] || 0);
    });
  }
}

function attachCardDynamicInteractions(ui, card, previewData) {
  const controller = ensureShopController(ui);

  const selectCardForPreview = ({ animate = true } = {}) => {
    const container = document.getElementById('shop-content-grid');
    container?.querySelectorAll('.is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    card.classList.add('is-preview-active');
    if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
    ui.selectedShopItemByTab[ui.activeShopTab] = previewData.selectionKey || previewData.key;
    controller.setPreviewItem(previewData, { animate });
  };

  card.tabIndex = 0;
  card.setAttribute('role', 'button');

  card.addEventListener('click', () => {
    selectCardForPreview({ animate: true });
  });

  card.addEventListener('keydown', (e) => {
    if (e.target && e.target.closest('input, textarea, select, button')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectCardForPreview({ animate: true });
    }
  });

  return selectCardForPreview;
}

const SHOP_TAB_ORDER = ['tanks', 'crew', 'colors'];

export function switchShopTab(ui, nextTab) {
  if (!SHOP_TAB_ORDER.includes(nextTab)) return;
  const controller = ensureShopController(ui);
  const currentTab = ui.activeShopTab;
  if (currentTab === nextTab && !controller.tabSwitchTimer) return;
  closeColorGachaModal(ui);

  const oldIdx = SHOP_TAB_ORDER.indexOf(currentTab);
  const newIdx = SHOP_TAB_ORDER.indexOf(nextTab);
  const dir = newIdx >= oldIdx ? 1 : -1;

  if (controller.tabSwitchTimer) {
    clearTimeout(controller.tabSwitchTimer);
    controller.tabSwitchTimer = null;
  }
  if (controller.tabEnterTimer) {
    clearTimeout(controller.tabEnterTimer);
    controller.tabEnterTimer = null;
  }

  ui.activeShopTab = nextTab;

  const tabMap = {
    tanks: document.getElementById('tab-tanks-btn'),
    crew: document.getElementById('tab-crew-btn'),
    colors: document.getElementById('tab-colors-btn')
  };
  Object.entries(tabMap).forEach(([key, btn]) => {
    btn?.classList.toggle('active', key === nextTab);
  });

  const catalogPane = controller.catalogPane || document.getElementById('shop-content-grid');
  const previewStage = controller.previewStage || document.getElementById('shop-preview-stage');
  const previewInfo = controller.previewInfo || document.getElementById('shop-preview-info');
  const transitionTargets = [catalogPane, previewStage, previewInfo].filter(Boolean);

  const transitionClasses = [
    'is-tab-leaving-left',
    'is-tab-leaving-right',
    'is-tab-entering-left',
    'is-tab-entering-right'
  ];

  transitionTargets.forEach(el => el.classList.remove(...transitionClasses));

  if (controller.reducedMotion || !controller.isOpen || !catalogPane) {
    renderShopContent(ui, { animatePreview: false });
    return;
  }

  const leaveClass = dir > 0 ? 'is-tab-leaving-left' : 'is-tab-leaving-right';
  const enterClass = dir > 0 ? 'is-tab-entering-right' : 'is-tab-entering-left';

  void catalogPane.offsetWidth;
  transitionTargets.forEach(el => el.classList.add(leaveClass));

  controller.tabSwitchTimer = setTimeout(() => {
    controller.tabSwitchTimer = null;
    transitionTargets.forEach(el => el.classList.remove(...transitionClasses));

    catalogPane.scrollTop = 0;
    renderShopContent(ui, { animatePreview: false });
    previewStage?.classList.remove('is-switching');

    void catalogPane.offsetWidth;
    transitionTargets.forEach(el => el.classList.add(enterClass));

    controller.tabEnterTimer = setTimeout(() => {
      controller.tabEnterTimer = null;
      transitionTargets.forEach(el => el.classList.remove(enterClass));
    }, 280);
  }, 95);
}

export function renderShopContent(ui, { animatePreview = false } = {}) {
  closeColorGachaModal(ui);
  const coinsEl = document.getElementById('armory-coins-display');
  if (coinsEl) coinsEl.textContent = (ui.storage.data.coins || 0).toLocaleString();
  const levelEl = document.getElementById('armory-level-display');
  if (levelEl) levelEl.textContent = String(ui.storage?.getAccountLevel?.() || 1);

  const controller = ensureShopController(ui);
  if (controller.tabSwitchTimer) {
    clearTimeout(controller.tabSwitchTimer);
    controller.tabSwitchTimer = null;
  }

  const tabTanksBtn = document.getElementById('tab-tanks-btn');
  const tabCrewBtn = document.getElementById('tab-crew-btn');
  const tabColorsBtn = document.getElementById('tab-colors-btn');
  const shopContainer = document.getElementById('shop-content-grid');
  if (!shopContainer) return;
  controller.clearVirtualGrids();
  shopContainer.innerHTML = '';

  const unifiedPlane = document.createElement('div');
  unifiedPlane.id = 'shop-unified-plane';
  unifiedPlane.className = 'falo-shop-unified-plane';
  shopContainer.appendChild(unifiedPlane);
  controller.unifiedPlane = unifiedPlane;

  [tabTanksBtn, tabCrewBtn, tabColorsBtn].forEach(btn => btn?.classList.remove('active'));

  if (ui.activeShopTab === 'tanks') {
    tabTanksBtn?.classList.add('active');
    renderTanksShop(ui, unifiedPlane, { animatePreview });
  } else if (ui.activeShopTab === 'crew') {
    tabCrewBtn?.classList.add('active');
    renderCrewShop(ui, unifiedPlane, { animatePreview });
  } else if (ui.activeShopTab === 'colors') {
    tabColorsBtn?.classList.add('active');
    renderColorsShop(ui, unifiedPlane, { animatePreview });
  }

  controller.syncSlantGeometry();
  controller.syncScrollPivot();
  controller.updateVirtualGrids({ forceMeasure: true });
  controller.syncSlantedScrollbar();
  controller.scheduleVirtualGridMeasure({ forceMeasure: true });
}

export function getTankTierByPrice(cost = 0) {
  if (cost >= 75000) return 6;
  if (cost >= 28000) return 5;
  if (cost >= 11000) return 4;
  if (cost >= 4500) return 3;
  if (cost >= 1500) return 2;
  return 1;
}

export function renderTanksShop(ui, container, { animatePreview = false } = {}) {
  const coins = ui.storage.data.coins;
  const unlocked = ui.storage.data.unlockedChassis || ['basic'];
  const activeColorKey = ui.storage.data.activeColor || 'default';
  const customColorInput = getCustomColorInput(ui.storage.data);
  const { fillColor: playerPaintColor, strokeColor: playerPaintStroke } = resolveThemeFillAndStroke(
    activeColorKey,
    activeColorKey === 'custom' ? customColorInput : '#ffffff',
    '#ffffff',
    '#737373'
  );

  const rawTanks = [
    { key: 'triplet', name: 'Triplet', cost: CONFIG.CHASSIS.triplet?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.triplet?.reqLevel ?? 45, desc: CONFIG.CHASSIS.triplet?.desc || 'Three parallel front cannons firing a concentrated high-speed bullet stream.' },
    { key: 'pentashot', name: 'Penta Shot', cost: CONFIG.CHASSIS.pentashot?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.pentashot?.reqLevel ?? 45, desc: CONFIG.CHASSIS.pentashot?.desc || 'Five tiered front-arc cannons firing an alternating, wide-angle barrage from center to wing with very high recoil.' },
    { key: 'spreadshot', name: 'Spread Shot', cost: CONFIG.CHASSIS.spreadshot?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.spreadshot?.reqLevel ?? 45, desc: CONFIG.CHASSIS.spreadshot?.desc || 'Eleven-barrel fan firing an alternating wide-angle wave from center to edge with high penetration and near-zero recoil.' },
    { key: 'benthybrid', name: 'Bent Hybrid', cost: CONFIG.CHASSIS.benthybrid?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.benthybrid?.reqLevel ?? 45, desc: CONFIG.CHASSIS.benthybrid?.desc || 'Triple Shot evolution adding a rear spawner that maintains 2 autonomous, uncontrollable drones while keeping all Triple Shot cannon stats intact.' },
    { key: 'autotripleshot', name: 'Auto Triple Shot', cost: CONFIG.CHASSIS.autotripleshot?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autotripleshot?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autotripleshot?.desc || 'Triple Shot crowned with an uncontrolled, free-rotating top Auto Turret that clears shapes and covers flanks while preserving full 3-way front spread firepower.' },
    { key: 'splitshot', name: 'Split Shot', cost: CONFIG.CHASSIS.splitshot?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.splitshot?.reqLevel ?? 45, desc: CONFIG.CHASSIS.splitshot?.desc || 'Triple Shot evolution adding two smaller rapid cannons tucked between the three main angled barrels to fill gaps across the forward spread arc.' },
    { key: 'octotank', name: 'Octo Tank', cost: CONFIG.CHASSIS.octotank?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.octotank?.reqLevel ?? 45, desc: CONFIG.CHASSIS.octotank?.desc || 'Eight equidistant cannons firing alternating 4-way cross volleys with nullified recoil.' },
    { key: 'auto5', name: 'Auto 5', cost: CONFIG.CHASSIS.auto5?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.auto5?.reqLevel ?? 45, desc: CONFIG.CHASSIS.auto5?.desc || 'Five evenly spaced automatic turrets that track targets independently or steer manually.' },
    { key: 'autohexatank', name: 'Auto Hexa Tank', cost: CONFIG.CHASSIS.autohexatank?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autohexatank?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autohexatank?.desc || 'Hexa Tank crowned with an uncontrolled, free-rotating top Auto Turret that reinforces its alternating 6-way crossfire ring with independent target tracking.' },
    { key: 'mingler', name: 'Mingler', cost: CONFIG.CHASSIS.mingler?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.mingler?.reqLevel ?? 45, desc: CONFIG.CHASSIS.mingler?.desc || 'Hexa Tank evolution adding six smaller normal cannons tucked between its six main barrels, cycling alternating three-way volleys around the ring.' },
    { key: 'combo', name: 'Combo', cost: CONFIG.CHASSIS.combo?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.combo?.reqLevel ?? 45, desc: CONFIG.CHASSIS.combo?.desc || 'Hexa Tank and Auto 3 hybrid interleaving three Hexa cannons with three side-mounted Auto 3 turrets every 60 degrees for simultaneous volleys and independent multi-target fire.' },
    { key: 'mega3', name: 'Mega-3', cost: CONFIG.CHASSIS.mega3?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.mega3?.reqLevel ?? 45, desc: CONFIG.CHASSIS.mega3?.desc || 'Three enlarged Auto Turrets closer in caliber to the Basic Tank cannon, dealing higher bullet damage and penetration at reduced bullet speed and reload while rotating over 90 degrees to either side.' },
    { key: 'autoauto3', name: 'Auto Auto 3', cost: CONFIG.CHASSIS.autoauto3?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autoauto3?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autoauto3?.desc || 'Auto 3 crowned with a fourth uncontrolled, free-rotating center top Auto Turret above its three rotating flank auto turrets while maintaining Auto-Spin and higher mobility.' },
    { key: 'banshee', name: 'Banshee', cost: CONFIG.CHASSIS.banshee?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.banshee?.reqLevel ?? 45, desc: CONFIG.CHASSIS.banshee?.desc || 'Three uncontrollable side Auto Turrets interleaved every 60 degrees with three Drone Spawners that deploy up to 6 controllable drones.' },
    { key: 'crowbar', name: 'Crowbar', cost: CONFIG.CHASSIS.crowbar?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.crowbar?.reqLevel ?? 45, desc: CONFIG.CHASSIS.crowbar?.desc || 'Extends a long reinforced arm from a Single trapezoid base mounting three sequential 360-degree Auto Turrets along its length to reach around cover and sweep flanks.' },
    { key: 'pinwheel', name: 'Pinwheel', cost: CONFIG.CHASSIS.pinwheel?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.pinwheel?.reqLevel ?? 45, desc: CONFIG.CHASSIS.pinwheel?.desc || 'Auto 3 and Trap Guard hybrid pairing a forward Basic cannon and rear Trap launcher with two uncontrolled rim-mounted side Auto Turrets that cover both flanks.' },
    { key: 'pixie', name: 'Pixie', cost: CONFIG.CHASSIS.pixie?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.pixie?.reqLevel ?? 45, desc: CONFIG.CHASSIS.pixie?.desc || 'Auto 3 and Cruiser hybrid interleaving three uncontrollable rim-mounted Auto Turrets every 60 degrees with three inverted Swarm Spawners firing rapid short-lived Swarm Drones.' },
    { key: 'tripletwin', name: 'Triple Flank', cost: CONFIG.CHASSIS.tripletwin?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.tripletwin?.reqLevel ?? 45, desc: CONFIG.CHASSIS.tripletwin?.desc || 'Three pairs of twin cannons spaced 120 degrees apart firing alternating left-right volleys simultaneously with nullified recoil.' },
    { key: 'hewndouble', name: 'Hewn Double', cost: CONFIG.CHASSIS.hewndouble?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.hewndouble?.reqLevel ?? 45, desc: CONFIG.CHASSIS.hewndouble?.desc || 'Twin Flank evolution adding two rear cannons angled at ±25 degrees for forward recoil thrust; fires Front Right + Rear Angled Right + Rear Left, alternating with the opposite trio.' },
    { key: 'doubleflanktwin', name: 'Double Flank Twin', cost: CONFIG.CHASSIS.doubleflanktwin?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.doubleflanktwin?.reqLevel ?? 45, desc: CONFIG.CHASSIS.doubleflanktwin?.desc || 'Twin Flank evolution adding opposing side cannons at ±90 degrees to seal lateral blind spots with alternating six-way fire and nullified recoil.' },
    { key: 'autotwinflank', name: 'Auto Twin Flank', cost: CONFIG.CHASSIS.autotwinflank?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autotwinflank?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autotwinflank?.desc || 'Twin Flank armed with a free-rotating top Auto Turret that targets nearby enemies automatically or obeys Override (R).' },
    { key: 'bentdouble', name: 'Bent Double', cost: CONFIG.CHASSIS.bentdouble?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.bentdouble?.reqLevel ?? 45, desc: CONFIG.CHASSIS.bentdouble?.desc || 'Double-ended Triple Shot with three front and three rear cannons angled at ±25 degrees, firing all six simultaneously with nullified recoil.' },
    { key: 'battleship', name: 'Battleship', cost: CONFIG.CHASSIS.battleship?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.battleship?.reqLevel ?? 45, desc: CONFIG.CHASSIS.battleship?.desc || 'Four rapid mini-spawners streaming short-lived drones: half manual and half auto-guided.' },
    { key: 'autooverseer', name: 'Auto Overseer', cost: CONFIG.CHASSIS.autooverseer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autooverseer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autooverseer?.desc || 'Overseer crowned with an uncontrolled, free-rotating top Auto Turret that farms polygons and shoots nearby enemies while keeping full Overseer drone stats and 8-drone capacity.' },
    { key: 'overdrive', name: 'Overdrive', cost: CONFIG.CHASSIS.overdrive?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.overdrive?.reqLevel ?? 45, desc: CONFIG.CHASSIS.overdrive?.desc || 'Overseer chassis bearing a centered Drive square emblem whose 8 controllable drones each mount an uncontrolled Auto Turret firing weak Sentry-like rounds at nearby enemies and shapes.' },
    { key: 'commander', name: 'Commander', cost: CONFIG.CHASSIS.commander?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.commander?.reqLevel ?? 45, desc: CONFIG.CHASSIS.commander?.desc || 'Overseer and Cruiser hybrid alternating three Drone Spawners (up to 6 large drones, spawning simultaneously with slightly slower reload than Overseer) and three rapid Swarm Spawners, all controlled together by your cursor.' },
    { key: 'carrier', name: 'Carrier', cost: CONFIG.CHASSIS.carrier?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.carrier?.reqLevel ?? 45, desc: CONFIG.CHASSIS.carrier?.desc || 'Cruiser evolution adding a center front Swarm Spawner while shifting the outer pair slightly sideways and angling them ±28 degrees forward; fires all three spawners together with slower reload and slightly wider vision.' },
    { key: 'autocruiser', name: 'Auto Cruiser', cost: CONFIG.CHASSIS.autocruiser?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autocruiser?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autocruiser?.desc || 'Cruiser equipped with an uncontrolled, free-rotating top Auto Turret that farms shapes and shoots nearby enemies while keeping full Cruiser Swarm Spawner stats.' },
    { key: 'ranger', name: 'Ranger', cost: CONFIG.CHASSIS.ranger?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.ranger?.reqLevel ?? 45, desc: CONFIG.CHASSIS.ranger?.desc || 'Extended Assassin rifle with a reinforced trapezoid base and the widest field of view.' },
    { key: 'stalker', name: 'Stalker', cost: CONFIG.CHASSIS.stalker?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.stalker?.reqLevel ?? 45, desc: CONFIG.CHASSIS.stalker?.desc || 'Long tapered stealth sniper that fades to invisibility even while moving; firing or taking damage reveals it.' },
    { key: 'autoassassin', name: 'Auto Assassin', cost: CONFIG.CHASSIS.autoassassin?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autoassassin?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autoassassin?.desc || 'Assassin equipped with an uncontrolled, free-rotating top Auto Turret for farming shapes and fending off rammers while keeping full Assassin velocity and wide vision.' },
    { key: 'hitman', name: 'Hitman', cost: CONFIG.CHASSIS.hitman?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.hitman?.reqLevel ?? 45, desc: CONFIG.CHASSIS.hitman?.desc || 'Assassin evolution retaining full Assassin cannon velocity and wide vision while mounting a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.' },
    { key: 'single', name: 'Single', cost: CONFIG.CHASSIS.single?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.single?.reqLevel ?? 45, desc: CONFIG.CHASSIS.single?.desc || 'Basic Tank evolution fitting a reinforced overlapping trapezoid breech collar around a shorter cannon for significantly faster reload and stronger, faster bullets than Basic (requires staying Basic Tank until Level 45).' },
    { key: 'sniper3', name: 'Sniper-3', cost: CONFIG.CHASSIS.sniper3?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.sniper3?.reqLevel ?? 45, desc: CONFIG.CHASSIS.sniper3?.desc || 'Assassin and Auto 3 evolution mounting three elongated Sniper-grade Auto Turrets around a swift spinning hull with extended Assassin vision.' },
    { key: 'enforcer', name: 'Enforcer', cost: CONFIG.CHASSIS.enforcer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.enforcer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.enforcer?.desc || 'Heavy-caliber Assassin evolution sheathing the long rifle inside a wide recoil shroud to fire high-impact, high-penetration precision shells with extended vision.' },
    { key: 'courser', name: 'Courser', cost: CONFIG.CHASSIS.courser?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.courser?.reqLevel ?? 45, desc: CONFIG.CHASSIS.courser?.desc || 'Assassin and Hunter evolution mounting stacked dual-burst sniper barrels above a widened Assassin collar, firing rapid two-round high-velocity bursts with Assassin vision.' },
    { key: 'deadeye', name: 'Deadeye', cost: CONFIG.CHASSIS.deadeye?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.deadeye?.reqLevel ?? 45, desc: CONFIG.CHASSIS.deadeye?.desc || 'Combines Assassin velocity and wide vision with Marksman barrel teeth, trading bullet damage for extreme penetration to pierce dense bullet walls.' },
    { key: 'falcon', name: 'Falcon', cost: CONFIG.CHASSIS.falcon?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.falcon?.reqLevel ?? 45, desc: CONFIG.CHASSIS.falcon?.desc || 'Pairs a shortened Ranger cannon fired with right-click against three overlapping rear Triple-Shot thrusters fired by left-click or Autofire (E), alternating the two outer thrusters before the center barrel with Sniper vision.' },
    { key: 'xhunter', name: 'X-Hunter', cost: CONFIG.CHASSIS.xhunter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.xhunter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.xhunter?.desc || 'Keeps Hunter stacked dual cannons and burst stats beneath an overlapping Assassin-style trapezoid base while extending right-click or Shift camera scoping beyond Predator range.' },
    { key: 'autohunter', name: 'Auto Hunter', cost: CONFIG.CHASSIS.autohunter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autohunter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autohunter?.desc || 'Hunter equipped with an uncontrolled, free-rotating top Auto Turret for farming shapes and watching flanks while retaining Hunter stacked dual-burst cannons.' },
    { key: 'poacher', name: 'Poacher', cost: CONFIG.CHASSIS.poacher?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.poacher?.reqLevel ?? 45, desc: CONFIG.CHASSIS.poacher?.desc || 'Retains Hunter stacked dual cannons and scoping vision while mounting a Hybrid-style rear spawner that maintains 3 autonomous, uncontrollable drones.' },
    { key: 'ordnance', name: 'Ordnance', cost: CONFIG.CHASSIS.ordnance?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.ordnance?.reqLevel ?? 45, desc: CONFIG.CHASSIS.ordnance?.desc || 'Combines Hunter stacked dual cannons with two angled Artillery side cannons; fires the Hunter burst first before the alternating side cannons while retaining Hunter vision and right-click or Shift camera scoping.' },
    { key: 'mortar', name: 'Mortar', cost: CONFIG.CHASSIS.mortar?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.mortar?.reqLevel ?? 45, desc: CONFIG.CHASSIS.mortar?.desc || 'Artillery evolution adding a second, farther-angled pair of rapid-fire side cannons behind the main Pounder cannon for dense bullet coverage.' },
    { key: 'beekeeper', name: 'Beekeeper', cost: CONFIG.CHASSIS.beekeeper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.beekeeper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.beekeeper?.desc || 'Replaces Artillery\'s side cannons with two angled short spawners launching fast, short-lived square Bee drones that automatically home onto nearby targets while retaining the front Pounder cannon.' },
    { key: 'autoartillery', name: 'Auto Artillery', cost: CONFIG.CHASSIS.autoartillery?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autoartillery?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autoartillery?.desc || 'Artillery crowned with an uncontrolled, free-rotating top Auto Turret that covers blind angles and farms shapes while keeping its main Pounder cannon and rapid flanking guns.' },
    { key: 'queller', name: 'Queller', cost: CONFIG.CHASSIS.queller?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.queller?.reqLevel ?? 45, desc: CONFIG.CHASSIS.queller?.desc || 'Destroyer and Artillery evolution pairing Destroyer\'s massive heavy cannon with two angled rapid-fire Artillery side cannons.' },
    { key: 'forger', name: 'Forger', cost: CONFIG.CHASSIS.forger?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.forger?.reqLevel ?? 45, desc: CONFIG.CHASSIS.forger?.desc || 'Builder and Artillery evolution pairing a front Set Trap Block launcher with two angled rapid-fire Artillery side cannons.' },
    { key: 'force', name: 'Force', cost: CONFIG.CHASSIS.force?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.force?.reqLevel ?? 45, desc: CONFIG.CHASSIS.force?.desc || 'Artillery and Hybrid evolution pairing Artillery\'s front Pounder and flanking cannons with a rear spawner maintaining 2 autonomous drones.' },
    { key: 'foctillery', name: 'Foctillery', cost: CONFIG.CHASSIS.foctillery?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.foctillery?.reqLevel ?? 45, desc: CONFIG.CHASSIS.foctillery?.desc || 'Artillery evolution straightening both side cannons parallel to the main Pounder barrel for tighter, focused forward suppression.' },
    { key: 'discharger', name: 'Discharger', cost: CONFIG.CHASSIS.discharger?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.discharger?.reqLevel ?? 45, desc: CONFIG.CHASSIS.discharger?.desc || 'Artillery evolution replacing both angled side cannons with flared Trapper launchers that alternate defensive traps alongside the front Pounder cannon.' },
    { key: 'predator', name: 'Predator', cost: CONFIG.CHASSIS.predator?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.predator?.reqLevel ?? 45, desc: CONFIG.CHASSIS.predator?.desc || 'Triple stacked sniper cannons firing a three-round escalating burst; hold right-click or Shift to lock and focus vision farther out.' },
    { key: 'megahunter', name: 'Mega Hunter', cost: CONFIG.CHASSIS.megahunter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.megahunter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.megahunter?.desc || 'Destroyer and Hunter evolution stacking two massive heavy-bore cannons to unleash a devastating two-shell heavy burst.' },
    { key: 'prober', name: 'Prober', cost: CONFIG.CHASSIS.prober?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.prober?.reqLevel ?? 45, desc: CONFIG.CHASSIS.prober?.desc || 'Rifle and Hunter evolution nesting dual stacked Rifle-grade barrels inside a wide Rifle shroud for brisk two-round high-velocity bursts with Hunter vision.' },
    { key: 'scoper', name: 'Scoper', cost: CONFIG.CHASSIS.scoper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.scoper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.scoper?.desc || 'Hunter evolution replacing the inner firing tube with a non-firing stepped optical scope housing for extended right-click or Shift camera scoping alongside heavy single-shot sniper fire.' },
    { key: 'dual', name: 'Dual', cost: CONFIG.CHASSIS.dual?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.dual?.reqLevel ?? 45, desc: CONFIG.CHASSIS.dual?.desc || 'Twin-arranged pairs of Hunter-style stacked barrels alternating left and right volleys at Hunter fire rate with Sniper vision; each pair fires a smaller high-velocity round followed closely by a full-sized round.' },
    { key: 'musket', name: 'Musket', cost: CONFIG.CHASSIS.musket?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.musket?.reqLevel ?? 45, desc: CONFIG.CHASSIS.musket?.desc || 'Converts Twin cannons into tightly packed, shortened Rifle barrels mounted on a thin wider rim; alternates left and right smaller high-velocity rounds at slightly slower than Basic pace with Sniper vision.' },
    { key: 'crossbow', name: 'Crossbow', cost: CONFIG.CHASSIS.crossbow?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.crossbow?.reqLevel ?? 45, desc: CONFIG.CHASSIS.crossbow?.desc || 'Retains all three Rifle cannons with firing fore-pointing barrels plus four small spreading cannons; fires in a Spreadshot-style wave from the slower Rifle main cannon outward to the sides with Sniper vision.' },
    { key: 'armsman', name: 'Armsman', cost: CONFIG.CHASSIS.armsman?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.armsman?.reqLevel ?? 45, desc: CONFIG.CHASSIS.armsman?.desc || 'Rifle evolution that retains all Rifle cannon stats and Sniper vision while adding a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.' },
    { key: 'autorifle', name: 'Auto Rifle', cost: CONFIG.CHASSIS.autorifle?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autorifle?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autorifle?.desc || 'Rifle equipped with an uncontrolled, free-rotating top Auto Turret for clearing nearby threats while preserving Rifle precision, velocity, and Sniper vision.' },
    { key: 'revolver', name: 'Revolver', cost: CONFIG.CHASSIS.revolver?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.revolver?.reqLevel ?? 45, desc: CONFIG.CHASSIS.revolver?.desc || 'Combines Rifle and Marksman, adding two pairs of Marksman teeth to Rifle\'s wider base barrel while keeping Rifle fire rate, speed, and Sniper vision with high-health, low-damage piercing rounds.' },
    { key: 'nimrod', name: 'Nimrod', cost: CONFIG.CHASSIS.nimrod?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.nimrod?.reqLevel ?? 45, desc: CONFIG.CHASSIS.nimrod?.desc || 'Combines Hunter and Marksman, adding two pairs of Marksman teeth to Hunter\'s larger barrel while keeping Hunter\'s dual burst, bullet speed, Sniper vision, and right-click or Shift camera scoping with low-damage, high-health piercing rounds.' },
    { key: 'fork', name: 'Fork', cost: CONFIG.CHASSIS.fork?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.fork?.reqLevel ?? 45, desc: CONFIG.CHASSIS.fork?.desc || 'Marksman evolution with a longer four-toothed barrel firing higher-damage, slightly lower-health rounds that split into three weaker bullets when destroyed or expired.' },
    { key: 'streamliner', name: 'Streamliner', cost: CONFIG.CHASSIS.streamliner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.streamliner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.streamliner?.desc || 'Five equal-width overlapping barrels firing rapid small bullets in sequence like a continuous stream.' },
    { key: 'cropduster', name: 'Crop Duster', cost: CONFIG.CHASSIS.cropduster?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.cropduster?.reqLevel ?? 45, desc: CONFIG.CHASSIS.cropduster?.desc || 'Minigun evolution that retains all three stacked cannons and Sniper vision while adding a rear spawner that maintains 2 autonomous, uncontrollable drones.' },
    { key: 'autominigun', name: 'Auto Minigun', cost: CONFIG.CHASSIS.autominigun?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autominigun?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autominigun?.desc || 'Minigun crowned with an uncontrolled, free-rotating top Auto Turret that sweeps flanks while keeping three stacked rapid-fire barrels and Sniper vision.' },
    { key: 'bentminigun', name: 'Bent Minigun', cost: CONFIG.CHASSIS.bentminigun?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.bentminigun?.reqLevel ?? 45, desc: CONFIG.CHASSIS.bentminigun?.desc || 'Minigun and Triple Shot evolution pairing a triple-stacked front Minigun with dual-stacked ±25-degree side cannons for sequential high-velocity bursts and Sniper vision.' },
    { key: 'barricade', name: 'Barricade', cost: CONFIG.CHASSIS.barricade?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.barricade?.reqLevel ?? 45, desc: CONFIG.CHASSIS.barricade?.desc || 'Stacks three Trapper launchers in front-to-back sequence to fire a rapid continuous stream of low-drag, long-range traps with lower contact damage.' },
    { key: 'subverter', name: 'Subverter', cost: CONFIG.CHASSIS.subverter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.subverter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.subverter?.desc || 'Destroyer and Minigun evolution stacking three massive Destroyer-bore cannons in front-to-back sequence to fire alternating heavy armor-piercing shells with Sniper vision.' },
    { key: 'zipper', name: 'Zipper', cost: CONFIG.CHASSIS.zipper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.zipper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.zipper?.desc || 'Minigun and Cruiser evolution retaining Minigun\'s three stacked rapid-fire front cannons and Sniper vision while adding two angled front-flanking Swarm Spawners that deploy autonomous Swarm Drones.' },
    { key: 'widget', name: 'Widget', cost: CONFIG.CHASSIS.widget?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.widget?.reqLevel ?? 45, desc: CONFIG.CHASSIS.widget?.desc || 'Minigun and Machine Gun evolution stacking three flared Machine Gun cannons in front-to-back sequence to pour out a rapid scatter stream with Sniper vision.' },
    { key: 'vulture', name: 'Vulture', cost: CONFIG.CHASSIS.vulture?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.vulture?.reqLevel ?? 45, desc: CONFIG.CHASSIS.vulture?.desc || 'Pairs three rapid, short-range stacked front Minigun cannons on a widened Stalker-style base fired with right-click against three rear Falcon thrusters fired by left-click or Autofire (E).' },
    { key: 'overlord', name: 'Overlord', cost: CONFIG.CHASSIS.overlord?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.overlord?.reqLevel ?? 45, desc: CONFIG.CHASSIS.overlord?.desc || 'Four equally spaced spawners deploy up to 12 controllable drones at double the Overseer rate.' },
    { key: 'necromancer', name: 'Necromancer', cost: CONFIG.CHASSIS.necromancer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.necromancer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.necromancer?.desc || 'Underseer evolution adding front and rear spawners on all four square sides with an increased Square Drone limit; spawns one drone at a time in counterclockwise order (right, front, left, back) and clears prior Underseer drones on upgrade.' },
    { key: 'maleficitor', name: 'Maleficitor', cost: CONFIG.CHASSIS.maleficitor?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.maleficitor?.reqLevel ?? 45, desc: CONFIG.CHASSIS.maleficitor?.desc || 'Underseer evolution focusing into a single front spawner with a higher Square Drone limit; both the tank (even while moving, revealing briefly when spawning a drone or taking damage) and its stationary idle drones turn invisible.' },
    { key: 'autounderseer', name: 'Auto-Underseer', cost: CONFIG.CHASSIS.autounderseer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autounderseer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autounderseer?.desc || 'Underseer crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and wards off nearby flankers while keeping twin Square-converting side spawners.' },
    { key: 'underdrive', name: 'Underdrive', cost: CONFIG.CHASSIS.underdrive?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.underdrive?.reqLevel ?? 45, desc: CONFIG.CHASSIS.underdrive?.desc || 'Underseer and Directordrive evolution bearing a centered Drive square emblem whose summoned and infected Square Drones each mount an uncontrolled Sentry Auto Turret.' },
    { key: 'infestor', name: 'Infestor', cost: CONFIG.CHASSIS.infestor?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.infestor?.reqLevel ?? 45, desc: CONFIG.CHASSIS.infestor?.desc || 'Underseer evolution with a circular body and four Battleship-style flared side spawners; converts neutral Eggs into Egg Drones and slowly produces them passively (max Egg Drone capacity scales from 30 to 60 with Reload).' },
    { key: 'pentaseer', name: 'Pentaseer', cost: CONFIG.CHASSIS.pentaseer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.pentaseer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.pentaseer?.desc || 'Underseer evolution with a five-sided Pentagon hull and two front-angled flared spawners; deploys starter Pentagon Drones and converts neutral Pentagons into heavy controllable drones.' },
    { key: 'manager', name: 'Manager', cost: CONFIG.CHASSIS.manager?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.manager?.reqLevel ?? 45, desc: CONFIG.CHASSIS.manager?.desc || 'Director evolution with a slightly longer front spawner, faster reload, Overlord-range vision, and up to 8 controllable drones; fades to invisibility after staying still for 2 seconds without breaking cloak when summoning (requires staying Director until Level 45).' },
    { key: 'foreman', name: 'Foreman', cost: CONFIG.CHASSIS.foreman?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.foreman?.reqLevel ?? 45, desc: CONFIG.CHASSIS.foreman?.desc || 'Honcho evolution adding a second massively enlarged opposing spawner to command up to 5 giant, high-durability super-drones with reduced speed and slower spawn rate.' },
    { key: 'overtrapper', name: 'Overtrapper', cost: CONFIG.CHASSIS.overtrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.overtrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.overtrapper?.desc || 'Front trap launcher paired with two rear spawners maintaining 2 controllable and 2 auto-guided drones.' },
    { key: 'gunnertrapper', name: 'Gunner Trapper', cost: CONFIG.CHASSIS.gunnertrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.gunnertrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.gunnertrapper?.desc || 'Front high-penetration Half Gunner cannons paired with a reinforced rear trap launcher.' },
    { key: 'bulwark', name: 'Bulwark', cost: CONFIG.CHASSIS.bulwark?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.bulwark?.reqLevel ?? 45, desc: CONFIG.CHASSIS.bulwark?.desc || 'Pairs Twin front cannons firing bullets forward at Basic pace with two spaced rear Launchers firing Set Traps backward at Trapper pace; weapons in each pair alternate firing, and the cannons produce stronger recoil than the launchers.' },
    { key: 'conqueror', name: 'Conqueror', cost: CONFIG.CHASSIS.conqueror?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.conqueror?.reqLevel ?? 45, desc: CONFIG.CHASSIS.conqueror?.desc || 'Combines Builder and Destroyer with a front Set Trap launcher matching Builder fire rate and a rear Destroyer cannon firing roughly 25% slower while keeping Destroyer field of view.' },
    { key: 'bushwhacker', name: 'Bushwhacker', cost: CONFIG.CHASSIS.bushwhacker?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.bushwhacker?.reqLevel ?? 45, desc: CONFIG.CHASSIS.bushwhacker?.desc || 'Combines Sniper\'s long front cannon and wide vision with Trap Guard\'s rear Trap launcher, firing Sniper rounds forward while deploying defensive Traps backward (upgrades from Trap Guard or from Sniper at Level 45).' },
    { key: 'railgun', name: 'Railgun', cost: CONFIG.CHASSIS.railgun?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.railgun?.reqLevel ?? 45, desc: CONFIG.CHASSIS.railgun?.desc || 'Sniper evolution mounting a thin high-velocity center barrel framed by dark magnetic side rails over a Nailgun-style sloped base for piercing long-range shots.' },
    { key: 'autogunner', name: 'Auto Gunner', cost: CONFIG.CHASSIS.autogunner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autogunner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autogunner?.desc || 'Gunner armed with an uncontrolled, free-rotating top Auto Turret featuring extended FOV and high-penetration rounds.' },
    { key: 'doublegunner', name: 'Double Gunner', cost: CONFIG.CHASSIS.doublegunner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.doublegunner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.doublegunner?.desc || 'Gunner and Twin Flank hybrid mounting two opposing four-barrel Gunner batteries fore and aft for balanced, zero-recoil suppressing fire.' },
    { key: 'bentgunner', name: 'Bent Gunner', cost: CONFIG.CHASSIS.bentgunner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.bentgunner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.bentgunner?.desc || 'Gunner and Triple Shot evolution mounting six staggered Gunner barrels across the center and angled ±25-degree branches for sweeping high-velocity suppression.' },
    { key: 'auto4', name: 'Auto 4', cost: CONFIG.CHASSIS.auto4?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.auto4?.reqLevel ?? 45, desc: CONFIG.CHASSIS.auto4?.desc || 'Four equidistant twin-barreled Auto Turrets that spin slowly while targeting enemies and shapes ahead of each mount; press R for Override or E for cursor focus.' },
    { key: 'machinegunner', name: 'Machine Gunner', cost: CONFIG.CHASSIS.machinegunner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.machinegunner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.machinegunner?.desc || 'Replaces all Gunner barrels with five staggered Machine Gun cannons firing Gunner-sized bullets in front-near-far sequence with Machine Gun fire rate and wide spread.' },
    { key: 'cyclone', name: 'Cyclone', cost: CONFIG.CHASSIS.cyclone?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.cyclone?.reqLevel ?? 45, desc: CONFIG.CHASSIS.cyclone?.desc || 'Twelve thin Gunner-sized cannons arranged every 30 degrees firing in four alternating 120-degree triplets (front, back, left, right) at Basic fire rate and accuracy with nullified recoil.' },
    { key: 'overgunner', name: 'Overgunner', cost: CONFIG.CHASSIS.overgunner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.overgunner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.overgunner?.desc || 'Mounts front Half Gunner cannons on a rectangular base while two rear spawners deploy 6 controllable drones that orbit, ram targets, follow Autofire (E), or hold position with Override (R).' },
    { key: 'nailgun', name: 'Nailgun', cost: CONFIG.CHASSIS.nailgun?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.nailgun?.reqLevel ?? 45, desc: CONFIG.CHASSIS.nailgun?.desc || 'Four extremely thin rotating cannons on a trapezoidal base; hold fire to spin up the barrels before firing ultra-fast tiny nails with widened vision while turning slower.' },
    { key: 'gatlingminigun', name: 'Minigun', cost: CONFIG.CHASSIS.gatlingminigun?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.gatlingminigun?.reqLevel ?? 45, desc: CONFIG.CHASSIS.gatlingminigun?.desc || 'Gatling Gun evolution with six slightly longer rotating cannons on the same trapezoidal base; hold fire to wind up the bundle before pouring out a tighter, rapid stream while turning slower.' },
    { key: 'gatlingdestroyer', name: 'Gatling Destroyer', cost: CONFIG.CHASSIS.gatlingdestroyer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.gatlingdestroyer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.gatlingdestroyer?.desc || 'Gatling Gun and Destroyer evolution bundling four wide, heavy rotating cannons inside the same trapezoidal base; winds up slowly before cycling punchy shells with stronger recoil and slower turret rotation.' },
    { key: 'gatlingmachine', name: 'Gatling Machine', cost: CONFIG.CHASSIS.gatlingmachine?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.gatlingmachine?.reqLevel ?? 45, desc: CONFIG.CHASSIS.gatlingmachine?.desc || 'Gatling Gun evolution mounting four flared Machine Gun barrels on the same trapezoidal base; winds up to unleash a fast, wide-angle scatter stream while turning slower.' },
    { key: 'gatlingtrapper', name: 'Gatling Trapper', cost: CONFIG.CHASSIS.gatlingtrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.gatlingtrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.gatlingtrapper?.desc || 'Gatling Gun and Trapper evolution pairing four rotating launchers with flared trap nozzles on the same trapezoidal base; winds up before streaming compact traps forward while turning slower.' },
    { key: 'battery', name: 'Battery', cost: CONFIG.CHASSIS.battery?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.battery?.reqLevel ?? 45, desc: CONFIG.CHASSIS.battery?.desc || 'Gunner evolution mounting five staggered parallel miniguns in a chevron array that fire cascading high-velocity streams.' },
    { key: 'buttbuttin', name: 'Buttbuttin', cost: CONFIG.CHASSIS.buttbuttin?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.buttbuttin?.reqLevel ?? 45, desc: CONFIG.CHASSIS.buttbuttin?.desc || 'Pairs Assassin\'s long front rifle and extended field of view with rear Half Gunner cannons for rear suppression and forward recoil boost.' },
    { key: 'blower', name: 'Blower', cost: CONFIG.CHASSIS.blower?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.blower?.reqLevel ?? 45, desc: CONFIG.CHASSIS.blower?.desc || 'Combines Destroyer\'s heavy front cannon with rear Half Gunner cannons for rear cover fire and forward thrust.' },
    { key: 'rimfire', name: 'Rimfire', cost: CONFIG.CHASSIS.rimfire?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.rimfire?.reqLevel ?? 45, desc: CONFIG.CHASSIS.rimfire?.desc || 'Combines an extended-base Half Gunner cannon mount with Gunner\'s outer side barrels for dense four-barrel frontal suppression.' },
    { key: 'volley', name: 'Volley', cost: CONFIG.CHASSIS.volley?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.volley?.reqLevel ?? 45, desc: CONFIG.CHASSIS.volley?.desc || 'Widened four-barrel Gunner evolution firing slightly bigger, heavier-hitting bullets in a steady alternating barrage.' },
    { key: 'corvette', name: 'Corvette', cost: CONFIG.CHASSIS.corvette?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.corvette?.reqLevel ?? 45, desc: CONFIG.CHASSIS.corvette?.desc || 'Gunner and Cruiser evolution combining four compact Gunner cannons with two angled Swarm Spawners bridging the outer side barrels to the inner guns, launching Swarm Drones diagonally outward alongside rapid gunfire.' },
    { key: 'equalizer', name: 'Equalizer', cost: CONFIG.CHASSIS.equalizer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.equalizer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.equalizer?.desc || 'Gunner and Trapper evolution replacing all four Gunner barrels with compact staggered Trapper launchers that ripple dense clusters of mini-traps forward.' },
    { key: 'redistributor', name: 'Redistributor', cost: CONFIG.CHASSIS.redistributor?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.redistributor?.reqLevel ?? 45, desc: CONFIG.CHASSIS.redistributor?.desc || 'Sprayer evolution stacking a third thinner cylindrical barrel underneath the existing two, firing progressively smaller bullets in tighter Streamliner-like focus at a faster combined rate.' },
    { key: 'phoenix', name: 'Phoenix', cost: CONFIG.CHASSIS.phoenix?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.phoenix?.reqLevel ?? 45, desc: CONFIG.CHASSIS.phoenix?.desc || 'Pairs a slightly toned-down front Sprayer cannon fired with right-click against three rear Triple-Shot thrusters fired by left-click or Autofire (E) for agile strafing and dodging.' },
    { key: 'atomizer', name: 'Atomizer', cost: CONFIG.CHASSIS.atomizer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.atomizer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.atomizer?.desc || 'Sprayer evolution converting its inner barrel into a second flared Machine Gun cannon, firing normal and small bullets faster across a volatile wide-angle spray.' },
    { key: 'focal', name: 'Focal', cost: CONFIG.CHASSIS.focal?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.focal?.reqLevel ?? 45, desc: CONFIG.CHASSIS.focal?.desc || 'Sprayer evolution that lengthens and narrows both barrels, tightening spread into a Sprayer-Streamliner hybrid with higher per-hit bullet damage.' },
    { key: 'frother', name: 'Frother', cost: CONFIG.CHASSIS.frother?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.frother?.reqLevel ?? 45, desc: CONFIG.CHASSIS.frother?.desc || 'Sprayer and Machine Trapper evolution mounting a narrower extended inner Trapper launcher inside Machine Trapper\'s wide flared barrel, firing alternating streams of standard and compact forward traps.' },
    { key: 'foamer', name: 'Foamer', cost: CONFIG.CHASSIS.foamer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.foamer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.foamer?.desc || 'Sprayer and Diesel evolution combining Diesel\'s longer, wider high-cadence cone with a widened inner Sprayer barrel to pour out rapid rounds at a higher fire rate with wider spread.' },
    { key: 'shower', name: 'Shower', cost: CONFIG.CHASSIS.shower?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.shower?.reqLevel ?? 45, desc: CONFIG.CHASSIS.shower?.desc || 'Sprayer evolution retaining Sprayer\'s dual-stage rapid front cannons while adding a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.' },
    { key: 'autosprayer', name: 'Auto-Sprayer', cost: CONFIG.CHASSIS.autosprayer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autosprayer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autosprayer?.desc || 'Sprayer crowned with an uncontrolled, free-rotating top Auto Turret for tracking nearby enemies and shapes while maintaining full dual-barrel spray suppression.' },
    { key: 'jalopy', name: 'Jalopy', cost: CONFIG.CHASSIS.jalopy?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.jalopy?.reqLevel ?? 45, desc: CONFIG.CHASSIS.jalopy?.desc || 'Diesel evolution with a scaled-up, wider flared cannon that trades accuracy for an even faster fire rate and heavier rapid rounds across a broad scatter arc.' },
    { key: 'dieseltrapper', name: 'Diesel Trapper', cost: CONFIG.CHASSIS.dieseltrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.dieseltrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.dieseltrapper?.desc || 'Diesel and Machine Trapper evolution scaling the flared trap launcher up onto a wider Diesel barrel to spray larger traps faster across a broader scatter cone.' },
    { key: 'polluter', name: 'Polluter', cost: CONFIG.CHASSIS.polluter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.polluter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.polluter?.desc || 'Diesel evolution keeping Diesel\'s wide, rapid high-spread front cannon while mounting a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.' },
    { key: 'autodiesel', name: 'Auto-Diesel', cost: CONFIG.CHASSIS.autodiesel?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autodiesel?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autodiesel?.desc || 'Diesel crowned with an uncontrolled, free-rotating top Auto Turret for tracking nearby enemies and shapes while sustaining wide-spread frontal fire.' },
    { key: 'megatrapper', name: 'Mega Trapper', cost: CONFIG.CHASSIS.megatrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.megatrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.megatrapper?.desc || 'Enlarged heavy launcher firing massive, highly durable Mega Traps with stronger recoil at a slower rate and shorter lifespan.' },
    { key: 'autotrapper', name: 'Auto Trapper', cost: CONFIG.CHASSIS.autotrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autotrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autotrapper?.desc || 'Standard front trap launcher crowned with an uncontrolled, free-rotating top Auto Turret.' },
    { key: 'autotrapguard', name: 'Auto Trap Guard', cost: CONFIG.CHASSIS.autotrapguard?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autotrapguard?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autotrapguard?.desc || 'Trap Guard crowned with an uncontrolled, free-rotating top Auto Turret while keeping its forward Basic cannon and rear defensive Trap launcher.' },
    { key: 'peashooter', name: 'Peashooter', cost: CONFIG.CHASSIS.peashooter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.peashooter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.peashooter?.desc || 'Trap Guard and Cruiser evolution mounting an inverted Swarm Spawner directly atop the front Basic cannon to stream Swarm Drones forward while firing bullets ahead and dropping defensive traps behind.' },
    { key: 'incarcerator', name: 'Incarcerator', cost: CONFIG.CHASSIS.incarcerator?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.incarcerator?.reqLevel ?? 45, desc: CONFIG.CHASSIS.incarcerator?.desc || 'Trap Guard evolution seating a compact inner cannon inside the rear Trap launcher to fire rear harassing rounds alongside defensive traps while keeping a front Basic cannon.' },
    { key: 'mechguard', name: 'Mech Guard', cost: CONFIG.CHASSIS.mechguard?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.mechguard?.reqLevel ?? 45, desc: CONFIG.CHASSIS.mechguard?.desc || 'Trap Guard evolution upgrading the rear launcher to deploy 3-pointed Mech Traps crowned with autonomous Auto Turrets that track and fire on nearby threats.' },
    { key: 'tritrapguard', name: 'Tri-Trap Guard', cost: CONFIG.CHASSIS.tritrapguard?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.tritrapguard?.reqLevel ?? 45, desc: CONFIG.CHASSIS.tritrapguard?.desc || 'Trap Guard and Tri-Trapper evolution pairing a forward Basic cannon with three Trapper launchers mounted to the left, right, and rear for broad defensive coverage.' },
    { key: 'automachinetrapper', name: 'Auto Machine Trapper', cost: CONFIG.CHASSIS.automachinetrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.automachinetrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.automachinetrapper?.desc || 'Machine Trapper crowned with an uncontrolled, free-rotating top Auto Turret to pick off threats and farm shapes while blanketing approaches in rapid scattered traps.' },
    { key: 'scout', name: 'Scout', cost: CONFIG.CHASSIS.scout?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.scout?.reqLevel ?? 45, desc: CONFIG.CHASSIS.scout?.desc || 'Machine Trapper and Trap Guard evolution pairing a flared front Machine Gun cannon with a rear Machine Trapper launcher to suppress ahead while scattering traps behind.' },
    { key: 'encircler', name: 'Encircler', cost: CONFIG.CHASSIS.encircler?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.encircler?.reqLevel ?? 45, desc: CONFIG.CHASSIS.encircler?.desc || 'Machine Trapper evolution combining Machine Trapper\'s wide flared trap launcher with Sprayer\'s straight inner rapid cannon to alternate scattered traps and light forward rounds.' },
    { key: 'machinemech', name: 'Machine Mech', cost: CONFIG.CHASSIS.machinemech?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.machinemech?.reqLevel ?? 45, desc: CONFIG.CHASSIS.machinemech?.desc || 'Machine Trapper evolution deploying rapid, wide-scattered 3-pointed traps crowned with autonomous Auto Turrets that track and fire on nearby threats.' },
    { key: 'trimachine', name: 'Tri-Machine', cost: CONFIG.CHASSIS.trimachine?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.trimachine?.reqLevel ?? 45, desc: CONFIG.CHASSIS.trimachine?.desc || 'Machine Trapper and Tri-Trapper evolution mounting three flared Machine Trapper launchers every 120 degrees to rapidly blanket all directions in scattered traps with nullified recoil.' },
    { key: 'deviation', name: 'Deviation', cost: CONFIG.CHASSIS.deviation?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.deviation?.reqLevel ?? 45, desc: CONFIG.CHASSIS.deviation?.desc || 'Machine Trapper evolution retaining its wide flared rapid trap launcher in front while mounting a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.' },
    { key: 'hexatrapper', name: 'Hexa Trapper', cost: CONFIG.CHASSIS.hexatrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.hexatrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.hexatrapper?.desc || 'Six trap launchers arranged every 60 degrees firing alternating 120-degree triplets (front then back) with Trapper fire rate and accuracy, crowned by a top Auto Turret that pauses auto-fire under Override (R).' },
    { key: 'twintrapperflank', name: 'Twin Trapper Flank', cost: CONFIG.CHASSIS.twintrapperflank?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.twintrapperflank?.reqLevel ?? 45, desc: CONFIG.CHASSIS.twintrapperflank?.desc || 'Twin Trapper and Twin Flank hybrid deploying four splayed trap launchers in fore and aft pairs to build dual-sided defensive cordons without recoil.' },
    { key: 'waarrk', name: 'Triple Trapper', cost: CONFIG.CHASSIS.waarrk?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.waarrk?.reqLevel ?? 45, desc: CONFIG.CHASSIS.waarrk?.desc || 'Twin Trapper and Triple Shot evolution mounting three splayed front trap launchers to project a wide triple-fan trap barrier simultaneously.' },
    { key: 'hutch', name: 'Hutch', cost: CONFIG.CHASSIS.hutch?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.hutch?.reqLevel ?? 45, desc: CONFIG.CHASSIS.hutch?.desc || 'Twin Trapper and Twin evolution seating twin parallel front cannons inside dual trapper launchers, firing alternating bullets and traps forward.' },
    { key: 'operator', name: 'Operator', cost: CONFIG.CHASSIS.operator?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.operator?.reqLevel ?? 45, desc: CONFIG.CHASSIS.operator?.desc || 'Pen and Mech evolution pairing a protruding Sprayer-style inner cannon with an indented Mech trapper launcher that alternates forward support rounds and 3-pointed traps crowned with autonomous Auto Turrets.' },
    { key: 'interner', name: 'Interner', cost: CONFIG.CHASSIS.interner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.interner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.interner?.desc || 'Pen evolution adding a rear Hybrid-style spawner that maintains 2 autonomous, uncontrollable escort drones while the front Pen alternates traps and light inner-cannon fire.' },
    { key: 'autopen', name: 'Auto-Pen', cost: CONFIG.CHASSIS.autopen?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autopen?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autopen?.desc || 'Pen evolution crowned with an uncontrolled, free-rotating top Auto Turret that clears flankers and shapes while the front Pen alternates traps and light forward rounds.' },
    { key: 'cobbler', name: 'Cobbler', cost: CONFIG.CHASSIS.cobbler?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.cobbler?.reqLevel ?? 45, desc: CONFIG.CHASSIS.cobbler?.desc || 'Mech and Directordrive evolution bearing a centered Drive square emblem and rear Hybrid spawner that maintains 2 autonomous Directordrive-style Auto Turret escort drones while launching 3-pointed traps crowned with autonomous Auto Turrets.' },
    { key: 'automech', name: 'Auto-Mech', cost: CONFIG.CHASSIS.automech?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.automech?.reqLevel ?? 45, desc: CONFIG.CHASSIS.automech?.desc || 'Mech evolution crowned with an uncontrolled, free-rotating top Auto Turret while its indented front launcher deploys 3-pointed traps topped with autonomous Auto Turrets.' },
    { key: 'cog', name: 'Cog', cost: CONFIG.CHASSIS.cog?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.cog?.reqLevel ?? 45, desc: CONFIG.CHASSIS.cog?.desc || 'Twin Trapper evolution deploying alternating 3-pointed traps crowned with autonomous Auto Turrets that track and fire on nearby threats.' },
    { key: 'expeller', name: 'Expeller', cost: CONFIG.CHASSIS.expeller?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.expeller?.reqLevel ?? 45, desc: CONFIG.CHASSIS.expeller?.desc || 'Twin Trapper and Machine Trapper evolution pairing twin splayed Machine Gun flared launchers that alternate rapid, wide-scatter trap streams.' },
    { key: 'coalesce', name: 'Coalesce', cost: CONFIG.CHASSIS.coalesce?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.coalesce?.reqLevel ?? 45, desc: CONFIG.CHASSIS.coalesce?.desc || 'Twin Trapper and Director evolution pairing twin front trap launchers with a rear Hybrid spawner that maintains 2 autonomous drones.' },
    { key: 'autotwintrapper', name: 'Auto Twin Trapper', cost: CONFIG.CHASSIS.autotwintrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autotwintrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autotwintrapper?.desc || 'Twin Trapper crowned with an uncontrolled, free-rotating top Auto Turret for tracking nearby enemies and shapes while deploying dual trap lanes.' },
    { key: 'fortress', name: 'Fortress', cost: CONFIG.CHASSIS.fortress?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.fortress?.reqLevel ?? 45, desc: CONFIG.CHASSIS.fortress?.desc || 'Alternates three Trapper launchers and three inverted Cruiser swarm spawners every 60 degrees, deploying defensive trap walls alongside rapid Swarm Drones.' },
    { key: 'tripen', name: 'Tri-Pen', cost: CONFIG.CHASSIS.tripen?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.tripen?.reqLevel ?? 45, desc: CONFIG.CHASSIS.tripen?.desc || 'Tri-Trapper evolution seating a straight inner cannon inside each of its three 120-degree trap launchers, alternating three-way bullet volleys with dense defensive traps and nullified recoil.' },
    { key: 'trimech', name: 'Tri-Mech', cost: CONFIG.CHASSIS.trimech?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.trimech?.reqLevel ?? 45, desc: CONFIG.CHASSIS.trimech?.desc || 'Tri-Trapper evolution upgrading all three 120-degree launchers to Mech Trappers that deploy 3-pointed traps crowned with autonomous Auto Turrets and nullified recoil.' },
    { key: 'prodigy', name: 'Prodigy', cost: CONFIG.CHASSIS.prodigy?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.prodigy?.reqLevel ?? 45, desc: CONFIG.CHASSIS.prodigy?.desc || 'Tri-Trapper and Underseer hexagonal evolution alternating three Trapper launchers with three Necromancer Square Drone Spawners that deploy starter Square Drones and convert neutral Squares into controllable drones.' },
    { key: 'septatrapper', name: 'Septa-Trapper', cost: CONFIG.CHASSIS.septatrapper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.septatrapper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.septatrapper?.desc || 'Seven evenly spaced trap launchers firing sequentially around the ring by skipping every adjacent launcher, with reduced trap speed, slower individual reload, and halved trap lifespan.' },
    { key: 'architect', name: 'Architect', cost: CONFIG.CHASSIS.architect?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.architect?.reqLevel ?? 45, desc: CONFIG.CHASSIS.architect?.desc || 'Builder, Tri-Trapper, and Auto 3 evolution mounting three smaller rotating Block Launchers on semi-circular bases with Auto Spin; automatically targets and launches 12-second Blocks at enemies and shapes, or switches to manual cursor control via Override (R).' },
    { key: 'constructor', name: 'Constructor', cost: CONFIG.CHASSIS.constructor?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.constructor?.reqLevel ?? 45, desc: CONFIG.CHASSIS.constructor?.desc || 'Destroyer and Builder evolution mounting a massive front Launcher that fires oversized, Destroyer-grade four-pointed Set Traps (Blocks) that anchor to your cursor position.' },
    { key: 'autobuilder', name: 'Auto Builder', cost: CONFIG.CHASSIS.autobuilder?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autobuilder?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autobuilder?.desc || 'Builder crowned with an uncontrolled, free-rotating top Auto Turret while keeping full Builder Block Launcher stats.' },
    { key: 'engineer', name: 'Engineer', cost: CONFIG.CHASSIS.engineer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.engineer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.engineer?.desc || 'Builder evolution with a bisected Factory-style flared Launcher that deploys up to 6 armed Pillbox Set Traps crowned with autonomous Auto Turrets.' },
    { key: 'boomer', name: 'Boomer', cost: CONFIG.CHASSIS.boomer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.boomer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.boomer?.desc || 'Builder evolution with a tapered, Single-style flared Launcher firing concave pentagonal Boomerang traps that fly out, hover near your cursor distance, rebound, and gravitate back to you; hold right-click to lock Launcher direction.' },
    { key: 'assembler', name: 'Assembler', cost: CONFIG.CHASSIS.assembler?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.assembler?.reqLevel ?? 45, desc: CONFIG.CHASSIS.assembler?.desc || 'Builder evolution with a square-badged Launcher firing Set Traps (Assemblents) that merge together on contact up to Level 10, resetting their lifespan while growing in size, health, and body damage.' },
    { key: 'stall', name: 'Stall', cost: CONFIG.CHASSIS.stall?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.stall?.reqLevel ?? 45, desc: CONFIG.CHASSIS.stall?.desc || 'Builder evolution pairing a flared Builder Set Trap nozzle with a protruding inner block barrel to fire a quick stacked two-block burst.' },
    { key: 'fashioner', name: 'Fashioner', cost: CONFIG.CHASSIS.fashioner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.fashioner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.fashioner?.desc || 'Builder evolution pairing a full front Set Trap (Block) launcher with a rear Hybrid-style spawner maintaining 2 autonomous, uncontrollable drones.' },
    { key: 'charger', name: 'Charger', cost: CONFIG.CHASSIS.charger?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.charger?.reqLevel ?? 45, desc: CONFIG.CHASSIS.charger?.desc || 'Builder evolution firing pentagon-core Square Set Traps that burst into a short-range ring of 6 slightly smaller traps whenever they despawn or are destroyed.' },
    { key: 'hybrid', name: 'Hybrid', cost: CONFIG.CHASSIS.hybrid?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.hybrid?.reqLevel ?? 45, desc: CONFIG.CHASSIS.hybrid?.desc || 'Destroyer heavy cannon paired with a rear spawner that maintains 2 autonomous, uncontrollable drones.' },
    { key: 'annihilator', name: 'Annihilator', cost: CONFIG.CHASSIS.annihilator?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.annihilator?.reqLevel ?? 45, desc: CONFIG.CHASSIS.annihilator?.desc || 'Enlarged full-width cannon firing colossal, high-penetration shells with extreme recoil at Destroyer reload.' },
    { key: 'autodestroyer', name: 'Auto-Destroyer', cost: CONFIG.CHASSIS.autodestroyer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autodestroyer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autodestroyer?.desc || 'Destroyer crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby shapes and pressures flankers while keeping full Destroyer heavy-shell power.' },
    { key: 'deathstar', name: 'Death Star', cost: CONFIG.CHASSIS.deathstar?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.deathstar?.reqLevel ?? 45, desc: CONFIG.CHASSIS.deathstar?.desc || 'Pounder and Hexa Tank Tier 4 evolution mounting six full-size Pounder cannons spaced 60 degrees apart in a Hexa Tank ring, firing alternating 3-way heavy salvos in every direction with nullified recoil.' },
    { key: 'hurler', name: 'Hurler', cost: CONFIG.CHASSIS.hurler?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.hurler?.reqLevel ?? 45, desc: CONFIG.CHASSIS.hurler?.desc || 'Destroyer evolution stacking a protruding heavy bore inside a wide Destroyer sleeve to fire a punishing two-shell heavy burst with strong combined recoil.' },
    { key: 'slinker', name: 'Slinker', cost: CONFIG.CHASSIS.slinker?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.slinker?.reqLevel ?? 45, desc: CONFIG.CHASSIS.slinker?.desc || 'Tapered stealth Destroyer that fades to invisibility even while moving like Stalker, revealing itself when loosing a heavy Destroyer shell or taking damage.' },
    { key: 'skimmer', name: 'Skimmer', cost: CONFIG.CHASSIS.skimmer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.skimmer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.skimmer?.desc || 'Deployer launcher firing slower spinning missiles with dual side cannons that create a bullet vortex; hold right-click to reverse spin.' },
    { key: 'rocketeer', name: 'Rocketeer', cost: CONFIG.CHASSIS.rocketeer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.rocketeer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.rocketeer?.desc || 'Modified Launcher firing ultra-high-penetration missiles propelled forward by a rear Machine Gun thruster.' },
    { key: 'glider', name: 'Glider', cost: CONFIG.CHASSIS.glider?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.glider?.reqLevel ?? 45, desc: CONFIG.CHASSIS.glider?.desc || 'Launcher firing slower missiles propelled by two rear side thrusters angled 35 degrees apart.' },
    { key: 'firework', name: 'Firework', cost: CONFIG.CHASSIS.firework?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.firework?.reqLevel ?? 45, desc: CONFIG.CHASSIS.firework?.desc || 'Launcher firing a propelled hexagon missile that detonates into 16 fragments in an all-directional circle on right-click, expiry, or destruction.' },
    { key: 'fieldgun', name: 'Field Gun', cost: CONFIG.CHASSIS.fieldgun?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.fieldgun?.reqLevel ?? 45, desc: CONFIG.CHASSIS.fieldgun?.desc || 'Combines Launcher and Artillery, pairing Launcher\'s propelled missile cannon with two 11.25-degree angled Artillery side cannons that fire alternating rapid support shots.' },
    { key: 'twister', name: 'Twister', cost: CONFIG.CHASSIS.twister?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.twister?.reqLevel ?? 45, desc: CONFIG.CHASSIS.twister?.desc || 'Launcher evolution firing Flank-Guard-style dual-cannon Missiles that spin clockwise to unleash spiraling bullet streams; hold right-click to spin counter-clockwise.' },
    { key: 'beehive', name: 'Beehive', cost: CONFIG.CHASSIS.beehive?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.beehive?.reqLevel ?? 45, desc: CONFIG.CHASSIS.beehive?.desc || 'Launcher evolution firing slow Hives with five equidistant spawners that deploy about 11 fast, square Hive Drones to swarm visible enemies and shapes, with reduced Hive penetration and lower recoil.' },
    { key: 'pitcher', name: 'Pitcher', cost: CONFIG.CHASSIS.pitcher?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.pitcher?.reqLevel ?? 45, desc: CONFIG.CHASSIS.pitcher?.desc || 'Launcher evolution firing propelled Missiles driven by twin parallel rear Twin-style thrusters for quicker acceleration and denser trailing rocket fire.' },
    { key: 'projector', name: 'Projector', cost: CONFIG.CHASSIS.projector?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.projector?.reqLevel ?? 45, desc: CONFIG.CHASSIS.projector?.desc || 'Launcher evolution firing non-spinning Missiles armed with twin opposing front and rear cannons that stream steady axial fire forward and backward along their path.' },
    { key: 'heaver', name: 'Heaver', cost: CONFIG.CHASSIS.heaver?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.heaver?.reqLevel ?? 45, desc: CONFIG.CHASSIS.heaver?.desc || 'Launcher evolution pairing a front propelled-missile cannon with a rear Hybrid-style drone bay that maintains 2 autonomous, uncontrollable escort drones.' },
    { key: 'autolauncher', name: 'Auto-Launcher', cost: CONFIG.CHASSIS.autolauncher?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autolauncher?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autolauncher?.desc || 'Launcher crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby shapes and flankers while firing propelled front missiles.' },
    { key: 'launcherhurler', name: 'Hurler', cost: CONFIG.CHASSIS.launcherhurler?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.launcherhurler?.reqLevel ?? 45, desc: CONFIG.CHASSIS.launcherhurler?.desc || 'Destroyer-scale Launcher with a widened heavy missile sleeve firing oversized, high-penetration propelled warheads with stronger impact and heavier recoil.' },
    { key: 'inception', name: 'Inception', cost: CONFIG.CHASSIS.inception?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.inception?.reqLevel ?? 45, desc: CONFIG.CHASSIS.inception?.desc || 'Launcher evolution firing propelled missiles mounted with an independent 360-degree top Auto Turret that tracks and fires at nearby targets mid-flight.' },
    { key: 'shotgun', name: 'Shotgun', cost: CONFIG.CHASSIS.shotgun?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.shotgun?.reqLevel ?? 45, desc: CONFIG.CHASSIS.shotgun?.desc || 'Collared wide barrel firing a 12-pellet spread blast with strong recoil.' },
    { key: 'triplex', name: 'Triplex', cost: CONFIG.CHASSIS.triplex?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.triplex?.reqLevel ?? 45, desc: CONFIG.CHASSIS.triplex?.desc || 'Combines Triple Shot and Helix with three 45-degree cannons: the front barrel fires standard Basic rounds while the two side Desmos barrels alternate firing sine-wave bullets; right-click (Alt-Fire) flips the wave.' },
    { key: 'quadruplex', name: 'Quadruplex', cost: CONFIG.CHASSIS.quadruplex?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.quadruplex?.reqLevel ?? 45, desc: CONFIG.CHASSIS.quadruplex?.desc || 'Four Desmos cannons spaced 90 degrees apart firing simultaneously at Pounder pace with 3-ammo Ready-Rack and zero recoil, launching sinusoidal bullets in all four cardinal directions; right-click (Alt-Fire) flips the wave.' },
    { key: 'booster', name: 'Booster', cost: CONFIG.CHASSIS.booster?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.booster?.reqLevel ?? 45, desc: CONFIG.CHASSIS.booster?.desc || 'High-speed Tri-Angle upgrade with four rear propulsion barrels arranged in paired clusters for maximum recoil thrust.' },
    { key: 'fighter', name: 'Fighter', cost: CONFIG.CHASSIS.fighter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.fighter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.fighter?.desc || 'Agile Tri-Angle evolution with two flanking side cannons for broadside offense and defense.' },
    { key: 'bomber', name: 'Bomber', cost: CONFIG.CHASSIS.bomber?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.bomber?.reqLevel ?? 45, desc: CONFIG.CHASSIS.bomber?.desc || 'Combines Tri-Angle and Trap Guard by adding a rear Trap launcher between widened ±135-degree thruster cannons, letting you lay defensive traps during high-speed escapes.' },
    { key: 'autotriangle', name: 'Auto Tri-Angle', cost: CONFIG.CHASSIS.autotriangle?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autotriangle?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autotriangle?.desc || 'Tri-Angle crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and chips slower rivals while keeping full Tri-Angle thruster stats.' },
    { key: 'surfer', name: 'Surfer', cost: CONFIG.CHASSIS.surfer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.surfer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.surfer?.desc || 'Tri-Angle evolution mounting two side Swarm Spawners at 90 degrees that continuously deploy autonomous Battleship-sized Swarm Drones to pressure foes while circling.' },
    { key: 'eagle', name: 'Eagle', cost: CONFIG.CHASSIS.eagle?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.eagle?.reqLevel ?? 45, desc: CONFIG.CHASSIS.eagle?.desc || 'Pairs a heavy front Pounder cannon fired with right-click against three high-recoil rear Triple-Shot thrusters fired by left-click or Autofire (E).' },
    { key: 'defect', name: 'Defect', cost: CONFIG.CHASSIS.defect?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.defect?.reqLevel ?? 45, desc: CONFIG.CHASSIS.defect?.desc || 'Pairs Triple Shot\'s three front cannons fired with right-click against three high-recoil rear Triple-Shot thrusters fired by left-click or Autofire (E).' },
    { key: 'cockatiel', name: 'Cockatiel', cost: CONFIG.CHASSIS.cockatiel?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.cockatiel?.reqLevel ?? 45, desc: CONFIG.CHASSIS.cockatiel?.desc || 'Pairs a front Trapper launcher housing a smaller inner cannon fired with right-click against three high-recoil rear thrusters fired by left-click or Autofire (E).' },
    { key: 'integrator', name: 'Integrator', cost: CONFIG.CHASSIS.integrator?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.integrator?.reqLevel ?? 45, desc: CONFIG.CHASSIS.integrator?.desc || 'Tri-Angle evolution mounting a Hybrid-style rear drone spawner between widened ±135-degree thruster cannons, maintaining 2 autonomous, uncontrollable drones while keeping full forward thrust.' },
    { key: 'quadangle', name: 'Quad-Angle', cost: CONFIG.CHASSIS.quadangle?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.quadangle?.reqLevel ?? 45, desc: CONFIG.CHASSIS.quadangle?.desc || 'Tri-Angle and Auto 3 evolution replacing the nose cannon with two rim-mounted front Auto Turrets at ±45 degrees backed by twin rear propulsion thrusters for agile hands-free forward tracking.' },
    { key: 'contestant', name: 'Contestant', cost: CONFIG.CHASSIS.contestant?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.contestant?.reqLevel ?? 45, desc: CONFIG.CHASSIS.contestant?.desc || 'Tri-Angle evolution pairing Tri-Angle\'s front cannon and angled rear thrusters with two flanking Trapper launchers at ±90 degrees to lay side trap lines during high-speed strafes.' },
    { key: 'medic', name: 'Medic', cost: CONFIG.CHASSIS.medic?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.medic?.reqLevel ?? 45, desc: CONFIG.CHASSIS.medic?.desc || 'Healer evolution extending the dual-stage healing cannon for high-velocity, pinpoint repair rounds and wide Sniper vision.' },
    { key: 'ambulance', name: 'Ambulance', cost: CONFIG.CHASSIS.ambulance?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.ambulance?.reqLevel ?? 45, desc: CONFIG.CHASSIS.ambulance?.desc || 'Healer evolution pairing a front dual-stage healing cannon with two rear propulsion thrusters for rapid battlefield triage.' },
    { key: 'paramedic', name: 'Paramedic', cost: CONFIG.CHASSIS.paramedic?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.paramedic?.reqLevel ?? 45, desc: CONFIG.CHASSIS.paramedic?.desc || 'Healer evolution adding two angled dual-stage healing cannons to mend wider friendly formations simultaneously.' },
    { key: 'scientist', name: 'Scientist', cost: CONFIG.CHASSIS.scientist?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.scientist?.reqLevel ?? 45, desc: CONFIG.CHASSIS.scientist?.desc || 'Healer evolution using a Mech-style bisected trap launcher to deploy sturdy traps crowned with autonomous turrets firing healing rounds.' },
    { key: 'nurse', name: 'Nurse', cost: CONFIG.CHASSIS.nurse?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.nurse?.reqLevel ?? 45, desc: CONFIG.CHASSIS.nurse?.desc || 'Healer evolution pairing two side-by-side dual-stage healing cannons in an alternating Twin layout for steady repair shots.' },
    { key: 'trihealer', name: 'Tri-Healer', cost: CONFIG.CHASSIS.trihealer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.trihealer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.trihealer?.desc || 'Healer evolution mounting three dual-stage healing cannons spaced 120 degrees apart to mend surrounding allies from every flank.' },
    { key: 'analyzer', name: 'Analyzer', cost: CONFIG.CHASSIS.analyzer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.analyzer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.analyzer?.desc || 'Healer evolution pairing a wide Pounder barrel with the standard small healing nozzle for oversized, high-endurance healing rounds.' },
    { key: 'psychiatrist', name: 'Psychiatrist', cost: CONFIG.CHASSIS.psychiatrist?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.psychiatrist?.reqLevel ?? 45, desc: CONFIG.CHASSIS.psychiatrist?.desc || 'Healer evolution pairing a flared Machine Gun sleeve with a fitted healing nozzle to spray rapid, wide-spread healing rounds.' },
    { key: 'soother', name: 'Soother', cost: CONFIG.CHASSIS.soother?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.soother?.reqLevel ?? 45, desc: CONFIG.CHASSIS.soother?.desc || 'Healer evolution combining a Director spawner with Directordrive auto-turrets so its 6 drones fire healing rounds at injured allies.' },
    { key: 'renovator', name: 'Renovator', cost: CONFIG.CHASSIS.renovator?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.renovator?.reqLevel ?? 45, desc: CONFIG.CHASSIS.renovator?.desc || 'Healer evolution fitting a Single-style overlapping trapezoid breech collar around the dual-stage healing cannon for quicker reloads.' },
    { key: 'physician', name: 'Physician', cost: CONFIG.CHASSIS.physician?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.physician?.reqLevel ?? 45, desc: CONFIG.CHASSIS.physician?.desc || 'Healer evolution removing cannons in favor of a spinning jagged repair ring that mends injured allies on direct contact.' },
    { key: 'megasmasher', name: 'Mega-Smasher', cost: CONFIG.CHASSIS.megasmasher?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.megasmasher?.reqLevel ?? 45, desc: CONFIG.CHASSIS.megasmasher?.desc || 'Reinforced Smasher with a thickened hexagonal armor shell and modest gains across health regeneration, max health, body damage, and speed.' },
    { key: 'landmine', name: 'Landmine', cost: CONFIG.CHASSIS.landmine?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.landmine?.reqLevel ?? 45, desc: CONFIG.CHASSIS.landmine?.desc || 'Stealth rammer with two counter-rotating hexagonal shells that fades to invisibility after standing still without taking damage for 13 seconds.' },
    { key: 'autosmasher', name: 'Auto Smasher', cost: CONFIG.CHASSIS.autosmasher?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autosmasher?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autosmasher?.desc || 'Smasher mounted with a mouse-steerable Twin Auto Turret, Kinetic Surge Dash, and a 10-point upgrade cap across all 8 stats.' },
    { key: 'spike', name: 'Spike', cost: CONFIG.CHASSIS.spike?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.spike?.reqLevel ?? 45, desc: CONFIG.CHASSIS.spike?.desc || 'Heavy rammer surrounded by 12 fast-spinning spikes dealing amplified body damage to overpower rival rammers.' },
    { key: 'bonker', name: 'Bonker', cost: CONFIG.CHASSIS.bonker?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.bonker?.reqLevel ?? 45, desc: CONFIG.CHASSIS.bonker?.desc || 'Compact Smasher evolution with a slightly smaller hull and tight hexagonal shell for slipping between incoming fire.' },
    { key: 'banger', name: 'Banger', cost: CONFIG.CHASSIS.banger?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.banger?.reqLevel ?? 45, desc: CONFIG.CHASSIS.banger?.desc || 'Oversized Smasher evolution with a slightly larger hull and an eight-point concave armor shell built for heavy collisions.' },
    { key: 'smasherdrifter', name: 'Drifter', cost: CONFIG.CHASSIS.smasherdrifter?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.smasherdrifter?.reqLevel ?? 45, desc: CONFIG.CHASSIS.smasherdrifter?.desc || 'Diamond-shelled Smasher with slower initial acceleration but low drag and high top speed, gliding through turns like a drift car.' },
    { key: 'accelerator', name: 'Accelerator', cost: CONFIG.CHASSIS.accelerator?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.accelerator?.reqLevel ?? 45, desc: CONFIG.CHASSIS.accelerator?.desc || 'Offroad-tire-shelled Smasher tuned for rapid acceleration from a standstill with moderate steady-state top speed.' },
    { key: 'oversmasher', name: 'Oversmasher', cost: CONFIG.CHASSIS.oversmasher?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.oversmasher?.reqLevel ?? 45, desc: CONFIG.CHASSIS.oversmasher?.desc || 'Smasher crowned with a centered Overseer Auto-Spawner turret deploying up to 6 controllable drones alongside Kinetic Surge Dash and a 10-point upgrade cap across all 8 stats.' },
    { key: 'pion', name: 'Pion', cost: CONFIG.CHASSIS.pion?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.pion?.reqLevel ?? 45, desc: CONFIG.CHASSIS.pion?.desc || 'Smasher evolution encircled by a slow clockwise-spinning ring bearing two hexagonal shields with a 1-in-5 chance to parry incoming bullets, with an upgrade cap of 12.' },
    { key: 'autotank', name: 'Auto Tank', cost: CONFIG.CHASSIS.autotank?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autotank?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autotank?.desc || 'Basic Tank fitted with an auxiliary uncontrolled Auto Turret mounted on top for secondary defense (requires staying Basic Tank until Level 45).' },
    { key: 'factory', name: 'Factory', cost: CONFIG.CHASSIS.factory?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.factory?.reqLevel ?? 45, desc: CONFIG.CHASSIS.factory?.desc || 'Circular chassis with a grooved front spawner deploying up to 6 armed Minions.' },
    { key: 'autofactory', name: 'Auto Factory', cost: CONFIG.CHASSIS.autofactory?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autofactory?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autofactory?.desc || 'Factory crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and fends off nearby enemies while keeping full Minion stats and 6-Minion capacity.' },
    { key: 'megaspawner', name: 'Mega Spawner', cost: CONFIG.CHASSIS.megaspawner?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.megaspawner?.reqLevel ?? 45, desc: CONFIG.CHASSIS.megaspawner?.desc || 'Spawner evolution with an enlarged heavy grooved bay deploying up to 4 tougher Minions armed with Pounder cannons firing large, high-impact shells.' },
    { key: 'spawnerdrive', name: 'Spawnerdrive', cost: CONFIG.CHASSIS.spawnerdrive?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.spawnerdrive?.reqLevel ?? 45, desc: CONFIG.CHASSIS.spawnerdrive?.desc || 'Spawner and Directordrive evolution bearing a centered Drive square emblem whose 5 controllable armed Minions each mount an additional uncontrolled Sentry Auto Turret.' },
    { key: 'captain', name: 'Captain', cost: CONFIG.CHASSIS.captain?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.captain?.reqLevel ?? 45, desc: CONFIG.CHASSIS.captain?.desc || 'Overseer and Spawner hybrid mounting two opposing grooved Minion Spawners that deploy and command up to 6 armed Minions from both flanks.' },
    { key: 'productionist', name: 'Productionist', cost: CONFIG.CHASSIS.productionist?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.productionist?.reqLevel ?? 45, desc: CONFIG.CHASSIS.productionist?.desc || 'Cruiser and Spawner hybrid mounting two small side-by-side grooved Minion Spawners on the front that deploy and command up to 8 smaller, agile armed Minions.' },
    { key: 'baltimore', name: 'Baltimore', cost: CONFIG.CHASSIS.baltimore?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.baltimore?.reqLevel ?? 45, desc: CONFIG.CHASSIS.baltimore?.desc || 'Cruiser evolution widening both parallel front Swarm Spawners into heavier chutes that launch larger, tougher, harder-hitting Swarm Drones.' },
    { key: 'hangar', name: 'Hangar', cost: CONFIG.CHASSIS.hangar?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.hangar?.reqLevel ?? 45, desc: CONFIG.CHASSIS.hangar?.desc || 'Spawner and Cruiser hybrid pairing a central grooved Minion Spawner maintaining up to 4 armed Minions with two flanking Swarm Spawners streaming rapid Swarm Drones.' },
    { key: 'laborer', name: 'Laborer', cost: CONFIG.CHASSIS.laborer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.laborer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.laborer?.desc || 'Spawner evolution with a flared stealth-tuned fabrication bay deploying up to 6 armed Minions that hold position when idle and fade to invisibility while stationary.' },
    { key: 'foundry', name: 'Foundry', cost: CONFIG.CHASSIS.foundry?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.foundry?.reqLevel ?? 45, desc: CONFIG.CHASSIS.foundry?.desc || 'Spawner evolution forging up to 6 heavy-plated Minions with increased Drone Health, stronger bullet damage, and higher bullet penetration in exchange for slower spawner and cannon reload.' },
    { key: 'cruiserdrive', name: 'Cruiserdrive', cost: CONFIG.CHASSIS.cruiserdrive?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.cruiserdrive?.reqLevel ?? 45, desc: CONFIG.CHASSIS.cruiserdrive?.desc || 'Cruiser and Directordrive hybrid bearing a centered forward-pointing triangle emblem whose twin front Swarm Spawners stream rapid Swarm Drones topped with miniature autonomous Sentry Auto Turrets.' },
    { key: 'guster', name: 'Guster', cost: CONFIG.CHASSIS.guster?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.guster?.reqLevel ?? 45, desc: CONFIG.CHASSIS.guster?.desc || 'Directordrive evolution replacing its drones\' standard Auto Turrets with twin-chute Overseer Auto Turrets that aim toward nearby targets and launch homing Swarm Drones.' },
    { key: 'brisker', name: 'Brisker', cost: CONFIG.CHASSIS.brisker?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.brisker?.reqLevel ?? 45, desc: CONFIG.CHASSIS.brisker?.desc || 'Doper evolution tuning the center accelerator needle for maximum propulsion, launching up to 6 ultra-fast, low-inertia drones with sharper steering and quicker replenishment.' },
    { key: 'dopeseer', name: 'Dopeseer', cost: CONFIG.CHASSIS.dopeseer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.dopeseer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.dopeseer?.desc || 'Doper and Overseer evolution pairing two opposing needle-fitted spawners to deploy and command up to 8 high-speed controllable drones.' },
    { key: 'mosey', name: 'Mosey', cost: CONFIG.CHASSIS.mosey?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.mosey?.reqLevel ?? 45, desc: CONFIG.CHASSIS.mosey?.desc || 'Doper and Cruiser evolution fitting a tapered accelerator needle down each of its twin parallel front Swarm Spawners to stream much faster Swarm Drones.' },
    { key: 'issuer', name: 'Issuer', cost: CONFIG.CHASSIS.issuer?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.issuer?.reqLevel ?? 45, desc: CONFIG.CHASSIS.issuer?.desc || 'Doper and Spawner evolution fitting Doper\'s center accelerator needle onto a grooved Minion bay to deploy up to 6 faster, more agile armed Minions.' },
    { key: 'junkie', name: 'Junkie', cost: CONFIG.CHASSIS.junkie?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.junkie?.reqLevel ?? 45, desc: CONFIG.CHASSIS.junkie?.desc || 'Doper and Honcho evolution fitting an enlarged accelerator needle down its oversized front bay to launch up to 3 noticeably faster giant super-drones.' },
    { key: 'overdose', name: 'Overdose', cost: CONFIG.CHASSIS.overdose?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.overdose?.reqLevel ?? 45, desc: CONFIG.CHASSIS.overdose?.desc || 'Doper and Underseer evolution mounting two opposing needle-fitted Square spawners on a square hull; deploys up to 4 starter Square Drones and converts neutral Squares into much faster controllable drones.' },
    { key: 'doperdrive', name: 'Doperdrive', cost: CONFIG.CHASSIS.doperdrive?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.doperdrive?.reqLevel ?? 45, desc: CONFIG.CHASSIS.doperdrive?.desc || 'Doper and Directordrive evolution bearing a centered Drive square emblem and needle-fitted spawner whose 6 faster controllable drones each mount an uncontrolled Sentry Auto Turret.' },
    { key: 'autodoper', name: 'Auto-Doper', cost: CONFIG.CHASSIS.autodoper?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.autodoper?.reqLevel ?? 45, desc: CONFIG.CHASSIS.autodoper?.desc || 'Doper crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby shapes and pressures flankers while commanding up to 6 high-speed controllable drones.' },
    { key: 'megatornado', name: 'Mega Tornado', cost: CONFIG.CHASSIS.megatornado?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.megatornado?.reqLevel ?? 45, desc: CONFIG.CHASSIS.megatornado?.desc || 'Tornado Tier 4 evolution bearing a spinning diamond core that maintains two slightly larger, high-impact orbiting satellites.' },
    { key: 'tempest', name: 'Tempest', cost: CONFIG.CHASSIS.tempest?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.tempest?.reqLevel ?? 45, desc: CONFIG.CHASSIS.tempest?.desc || 'Dual-ring Tornado Tier 4 evolution uniting 3 clockwise satellites with 3 opposing counter-clockwise satellites that expand and contract inversely.' },
    { key: 'thunderbolt', name: 'Thunderbolt', cost: CONFIG.CHASSIS.thunderbolt?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.thunderbolt?.reqLevel ?? 45, desc: CONFIG.CHASSIS.thunderbolt?.desc || 'High-RPM Tornado Tier 4 evolution whose 4 satellites orbit faster within a tighter maximum range.' },
    { key: 'typhoon', name: 'Typhoon', cost: CONFIG.CHASSIS.typhoon?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.typhoon?.reqLevel ?? 45, desc: CONFIG.CHASSIS.typhoon?.desc || 'Hurricane Tier 4 evolution featuring a spinning decagon core that deploys 10 fast-orbiting satellites for maximum perimeter saturation.' },
    { key: 'blizzard', name: 'Blizzard', cost: CONFIG.CHASSIS.blizzard?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.blizzard?.reqLevel ?? 45, desc: CONFIG.CHASSIS.blizzard?.desc || 'Dual-ring Hurricane Tier 4 evolution uniting 5 clockwise satellites with 5 opposing counter-clockwise satellites beneath dual spinning pentagons.' },
    { key: 'gustav', name: 'Reinhard', cost: CONFIG.CHASSIS.gustav?.shopCost ?? 75000, reqLvl: CONFIG.CHASSIS.gustav?.reqLevel ?? 75, desc: CONFIG.CHASSIS.gustav?.desc || 'Heavy railway siege artillery evolving from Decimator; fires colossal armor-piercing shells that detonate into HE shrapnel with wide siege vision and right-click/Shift camera scoping.' },
    { key: 'herrscher', name: 'Herrscher', cost: CONFIG.CHASSIS.herrscher?.shopCost ?? 75000, reqLvl: CONFIG.CHASSIS.herrscher?.reqLevel ?? 75, desc: CONFIG.CHASSIS.herrscher?.desc || 'Heavy sloped breakthrough tank evolving from Eisenwolf with a long swept turret, extended single-breech heavy cannon, heat-managed coaxial MG, cupola auto turret, bow auto cannon, and Shift/Scope optics.' },
    { key: 't28', name: 'Ironclad', cost: CONFIG.CHASSIS.t28?.shopCost ?? 75000, reqLvl: CONFIG.CHASSIS.t28?.reqLevel ?? 75, desc: CONFIG.CHASSIS.t28?.desc || 'Turretless quad-track super-heavy casemate evolving from Grizzly; drives its fixed hull cannon directly with W/S throttle and A/D hull steering, pairing thick frontal armor and a long muzzle-braked main cannon with a heat-managed coaxial MG, 360-degree top cupola pintle auto turret, and Shift/Scope optics.' },
    { key: 'is2', name: 'Kuznets', cost: CONFIG.CHASSIS.is2?.shopCost ?? 75000, reqLvl: CONFIG.CHASSIS.is2?.reqLevel ?? 75, desc: CONFIG.CHASSIS.is2?.desc || 'Heavy breakthrough tank evolving from Bronya; pairs sloped cast armor and an elongated rounded turret with a long muzzle-braked single-breech heavy cannon, heat-managed coaxial MG, rear-turret defensive auto MG, 360-degree top cupola pintle auto turret, and Shift/Scope optics.' },
    { key: 'blackprince', name: 'Galahad', cost: CONFIG.CHASSIS.blackprince?.shopCost ?? 75000, reqLvl: CONFIG.CHASSIS.blackprince?.reqLevel ?? 75, desc: CONFIG.CHASSIS.blackprince?.desc || 'A much larger, heavier evolution of the Bulldog built around a widened hull and a broad angular turret. It moves and turns slowly, trading speed for heavy bullet resistance, a long muzzle-braked high-velocity main cannon with extended optics, a coaxial machine gun, and a front bow auto gun.' },
    { key: 'chiri', name: 'Kuro', cost: CONFIG.CHASSIS.chiri?.shopCost ?? 75000, reqLvl: CONFIG.CHASSIS.chiri?.reqLevel ?? 75, desc: CONFIG.CHASSIS.chiri?.desc || 'A long-chassis medium-heavy tank evolved from the Taka with an oversized turret and assisted loading tray. It pairs a steadier, faster-cycling main cannon with a compact bow auto cannon, a full-circle cupola turret, and extended optics.' },
    { key: 'tiger', name: 'Eisenwolf', cost: CONFIG.CHASSIS.tiger?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.tiger?.reqLevel ?? 60, desc: CONFIG.CHASSIS.tiger?.desc || 'Heavy tracked breakthrough tank evolving from Stahlfuchs with independent hull steering, rotating turret, single-breech heavy main cannon, heat-managed coaxial MG, cupola auto turret, bow auto cannon, and extended optics.' },
    { key: 'kv1', name: 'Bronya', cost: CONFIG.CHASSIS.kv1?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.kv1?.reqLevel ?? 60, desc: CONFIG.CHASSIS.kv1?.desc || 'Heavy breakthrough tank evolving from Volk; pairs thick slab-sided armor and an angular welded turret with a sturdy single-breech main cannon, heat-managed coaxial MG, rear-turret ball-mount auto MG, front-left bow hull auto gun, and Shift/Scope optics.' },
    { key: 'pershing', name: 'Grizzly', cost: CONFIG.CHASSIS.pershing?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.pershing?.reqLevel ?? 60, desc: CONFIG.CHASSIS.pershing?.desc || 'Heavy tracked assault tank evolving from Mustang; pairs a sculpted cast turret and long muzzle-braked single-breech main cannon with a heat-managed coaxial MG, 360-degree top roof pintle auto turret, front-right bow hull auto gun, and Shift/Scope optics.' },
    { key: 'churchill', name: 'Bulldog', cost: CONFIG.CHASSIS.churchill?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.churchill?.reqLevel ?? 60, desc: CONFIG.CHASSIS.churchill?.desc || 'A heavy infantry tank built for steady advances across broken ground and fortified lanes. It moves and rotates more slowly than lighter cruisers, trading speed for heavy damage resistance, long horned tracks, a dependable main cannon with extended optics, a coaxial machine gun, and a front bow auto gun.' },
    { key: 'chinu', name: 'Taka', cost: CONFIG.CHASSIS.chinu?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.chinu?.reqLevel ?? 60, desc: CONFIG.CHASSIS.chinu?.desc || 'A sleek, long-barreled medium tank developed from the Shishi to answer heavier armor at a distance. Its wide hexagonal turret carries a brisk, hard-hitting main cannon with extended optics, supported by a bow auto cannon and a full-circle cupola turret.' },
    { key: 'panzer3', name: 'Stahlfuchs', cost: CONFIG.CHASSIS.panzer3?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.panzer3?.reqLevel ?? 45, desc: CONFIG.CHASSIS.panzer3?.desc || 'Tracked medium tank evolving from Luchs; chamfered central turret, rear cupola, spaced front mantlet, long centered main cannon, heat-managed coaxial MG, forward bow hull auto cannon, and extended optics.' },
    { key: 'sherman', name: 'Mustang', cost: CONFIG.CHASSIS.sherman?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.sherman?.reqLevel ?? 45, desc: CONFIG.CHASSIS.sherman?.desc || 'Tracked medium tank evolving from Kestrel; rounded cast turret, fast-cycling single-breech main cannon, heat-managed coaxial MG, forward bow hull auto gun, and extended optics.' },
    { key: 't34', name: 'Volk', cost: CONFIG.CHASSIS.t34?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.t34?.reqLevel ?? 45, desc: CONFIG.CHASSIS.t34?.desc || 'Sloped-armor tracked medium tank evolving from Strela; elongated cast turret, long high-velocity single-breech main cannon, heat-managed coaxial MG, forward bow hull auto gun, and extended optics.' },
    { key: 'cromwell', name: 'Cavalier', cost: CONFIG.CHASSIS.cromwell?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.cromwell?.reqLevel ?? 45, desc: CONFIG.CHASSIS.cromwell?.desc || 'A fast, boxy medium cruiser evolved from the Whippet to carry heavier armor and a stronger main gun without losing speed. It pairs a quick-cycling turret cannon with a steady coaxial machine gun, a bow auto machine gun, and extended optics.' },
    { key: 'chiha', name: 'Shishi', cost: CONFIG.CHASSIS.chiha?.shopCost ?? 11000, reqLvl: CONFIG.CHASSIS.chiha?.reqLevel ?? 45, desc: CONFIG.CHASSIS.chiha?.desc || 'A slender medium tank lengthened from the Itachi line to reach further across open valleys. It carries a long, quick-cycling main cannon with extended optics, backed by automatic machine guns in the front bow and rear turret bustle.' },
    { key: 'tesla', name: 'Tesla Surge', cost: CONFIG.CHASSIS.tesla?.shopCost ?? 75000, reqLvl: CONFIG.CHASSIS.tesla?.reqLevel ?? 75, desc: CONFIG.CHASSIS.tesla?.desc || 'High-energy arc capacitor chassis with pentagonal frame.' },
    { key: 'quadflank', name: 'Quad Flank', cost: CONFIG.CHASSIS.quadflank?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.quadflank?.reqLevel ?? 60, desc: CONFIG.CHASSIS.quadflank?.desc || 'Four pairs of twin cannons spaced 90 degrees apart firing alternating left-right volleys in every cardinal direction with nullified recoil.' },
    { key: 'hewntriple', name: 'Hewn Triple', cost: CONFIG.CHASSIS.hewntriple?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.hewntriple?.reqLevel ?? 60, desc: CONFIG.CHASSIS.hewntriple?.desc || 'Triple Flank and Hewn Double Tier 5 evolution adding four angled thruster cannons tucked at ±75 and ±165 degrees beneath three 120-degree Twin manifolds for forward-surging three-way firepower.' },
    { key: 'triplegunner', name: 'Triple Gunner', cost: CONFIG.CHASSIS.triplegunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.triplegunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.triplegunner?.desc || 'Triple Flank and Double Gunner Tier 5 evolution mounting three radial four-barrel Gunner batteries spaced 120 degrees apart to pour rapid twelve-barrel high-velocity streams in three directions with nullified recoil.' },
    { key: 'skewndouble', name: 'Skewn Double', cost: CONFIG.CHASSIS.skewndouble?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.skewndouble?.reqLevel ?? 60, desc: CONFIG.CHASSIS.skewndouble?.desc || 'Hewn Double Tier 5 evolution doubling the rear-angled thruster bank with a wider outer pair at ±125 degrees alongside the inner ±145 degree pair for intensified forward propulsion surge.' },
    { key: 'autohewndouble', name: 'Auto-Hewn Twin Flank', cost: CONFIG.CHASSIS.autohewndouble?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autohewndouble?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autohewndouble?.desc || 'Hewn Double crowned with a free-rotating top Auto Turret that tracks nearby threats automatically or obeys Override (R), while keeping rear-angled thruster barrels for forward momentum.' },
    { key: 'cleft', name: 'Cleft', cost: CONFIG.CHASSIS.cleft?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.cleft?.reqLevel ?? 60, desc: CONFIG.CHASSIS.cleft?.desc || 'Hewn Double Tier 5 evolution mirroring angled ±40 degree thruster barrels onto the front Twin face alongside the rear ±140 degree pair, neutralizing net recoil into balanced eight-barrel opposing wedges.' },
    { key: 'hewnflankdouble', name: 'Hewn Flank Double', cost: CONFIG.CHASSIS.hewnflankdouble?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.hewnflankdouble?.reqLevel ?? 60, desc: CONFIG.CHASSIS.hewnflankdouble?.desc || 'Hewn Double and Double Flank Twin Tier 5 evolution adding opposing ±90 degree lateral flank cannons to guard both sides while rear-angled thrusters drive forward rushes.' },
    { key: 'hewngunner', name: 'Hewn Gunner', cost: CONFIG.CHASSIS.hewngunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.hewngunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.hewngunner?.desc || 'Hewn Double and Double Gunner Tier 5 evolution pairing opposing fore-and-aft four-barrel Gunner batteries with mirrored two-barrel rear-angled Gunner thruster wings for rapid twelve-barrel bullet streams and forward rush momentum.' },
    { key: 'hewntrapper', name: 'Hewn Trapper', cost: CONFIG.CHASSIS.hewntrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.hewntrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.hewntrapper?.desc || 'Hewn Double and Twin Trapper Flank Tier 5 evolution converting every barrel into flared Trap launchers—pairing splayed front and rear Twin Trappers with two angled rear chutes that push the hull ahead while laying thick six-lane trap barriers.' },
    { key: 'striker', name: 'Striker', cost: CONFIG.CHASSIS.striker?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.striker?.reqLevel ?? 60, desc: CONFIG.CHASSIS.striker?.desc || 'Hewn Double and Bulwark Tier 5 evolution pairing forward Twin cannons with two angled rear thruster barrels and a rear Twin Trapper array to punch ahead while leaving fortified trap lanes behind.' },
    { key: 'megaautotwinflank', name: 'Mega Auto-Twin Flank', cost: CONFIG.CHASSIS.megaautotwinflank?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.megaautotwinflank?.reqLevel ?? 60, desc: CONFIG.CHASSIS.megaautotwinflank?.desc || 'Auto Twin Flank Tier 5 evolution enlarging the free-rotating roof turret to heavy Basic-caliber ordnance for higher damage and penetration alongside opposing alternating Twin Flank barrels.' },
    { key: 'tripleautotwinflank', name: 'Triple Auto-Twin Flank', cost: CONFIG.CHASSIS.tripleautotwinflank?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.tripleautotwinflank?.reqLevel ?? 60, desc: CONFIG.CHASSIS.tripleautotwinflank?.desc || 'Auto Twin Flank Tier 5 evolution replacing the single roof gun with a tight triangular cluster of three free-rotating Auto Turrets to track multiple flankers at once while paired fore-and-aft barrels maintain steady zero-recoil fire.' },
    { key: 'autobenttwinflank', name: 'Auto-Bent Twin Flank', cost: CONFIG.CHASSIS.autobenttwinflank?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autobenttwinflank?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autobenttwinflank?.desc || 'Auto Twin Flank and Bent Double Tier 5 evolution pairing opposing front-and-rear Triple Shot fans with a free-rotating roof Auto Turret for simultaneous six-barrel spreads and automated flank defense.' },
    { key: 'autoflanktwinflank', name: 'Auto-Flank Twin Flank', cost: CONFIG.CHASSIS.autoflanktwinflank?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autoflanktwinflank?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autoflanktwinflank?.desc || 'Auto Twin Flank and Double Flank Twin Tier 5 evolution mounting opposing ±90 degree side cannons alongside fore-and-aft twin pairs and a free-rotating top Auto Turret for complete zero-recoil perimeter coverage.' },
    { key: 'autotwinflankgunner', name: 'Auto-Twin Flank Gunner', cost: CONFIG.CHASSIS.autotwinflankgunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autotwinflankgunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autotwinflankgunner?.desc || 'Auto Twin Flank and Double Gunner Tier 5 evolution topping opposing fore-and-aft four-barrel Gunner batteries with an independent top Auto Turret for dense zero-recoil streams and automatic flank harassment.' },
    { key: 'autotwintrapperflank', name: 'Auto-Twin Trapper Flank', cost: CONFIG.CHASSIS.autotwintrapperflank?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autotwintrapperflank?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autotwintrapperflank?.desc || 'Auto Twin Flank and Twin Trapper Flank Tier 5 evolution pairing fore-and-aft splayed Twin Trapper launchers with a free-rotating roof Auto Turret to seal dual corridors with mines while returning automated fire.' },
    { key: 'bentflankdouble', name: 'Bent Flank Double', cost: CONFIG.CHASSIS.bentflankdouble?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bentflankdouble?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bentflankdouble?.desc || 'Bent Double and Double Flank Twin Tier 5 evolution adding opposing ±90 degree side cannons to fore-and-aft Triple Shot fans for simultaneous eight-barrel crossfire with nullified recoil.' },
    { key: 'bentdoublegunner', name: 'Bent Double Gunner', cost: CONFIG.CHASSIS.bentdoublegunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bentdoublegunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bentdoublegunner?.desc || 'Bent Double and Bent Gunner Tier 5 evolution mounting opposing six-barrel Bent Gunner fans fore and aft to pour twelve staggered high-velocity streams in both directions with nullified recoil.' },
    { key: 'bentdoubletrapper', name: 'Double Triple Trapper', cost: CONFIG.CHASSIS.bentdoubletrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bentdoubletrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bentdoubletrapper?.desc || 'Bent Double and Triple Trapper Tier 5 evolution pairing opposing three-chute splayed trap fans fore and aft to deploy simultaneous six-lane crescent barriers with nullified recoil.' },
    { key: 'pentadouble', name: 'Penta Double', cost: CONFIG.CHASSIS.pentadouble?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.pentadouble?.reqLevel ?? 60, desc: CONFIG.CHASSIS.pentadouble?.desc || 'Bent Double and Penta Shot Tier 5 evolution mounting opposing five-barrel tiered Penta fans front and back to sweep wide alternating curtains in both directions with nullified recoil.' },
    { key: 'doublespreadshot', name: 'Double Spreadshot', cost: CONFIG.CHASSIS.doublespreadshot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublespreadshot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublespreadshot?.desc || 'Bent Double and Spread Shot Tier 5 evolution pairing opposing eleven-barrel staggered fans fore and aft to project twenty-two-barrel alternating waves across nearly every bearing with nullified recoil.' },
    { key: 'splitdouble', name: 'Split Double', cost: CONFIG.CHASSIS.splitdouble?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.splitdouble?.reqLevel ?? 60, desc: CONFIG.CHASSIS.splitdouble?.desc || 'Bent Double and Split Shot Tier 5 evolution mirroring five-barrel Split Shot fans front and back, tucking rapid narrow inner tubes between every main spread barrel with nullified recoil.' },
    { key: 'bentdoubleminigun', name: 'Bent Double Minigun', cost: CONFIG.CHASSIS.bentdoubleminigun?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bentdoubleminigun?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bentdoubleminigun?.desc || 'Bent Double and Bent Minigun Tier 5 evolution mounting opposing fore-and-aft stacked Minigun fans through Sniper optics to pour high-velocity sequential bursts in both directions with nullified recoil.' },
    { key: 'doubleflankgunner', name: 'Double Flank Gunner', cost: CONFIG.CHASSIS.doubleflankgunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doubleflankgunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doubleflankgunner?.desc || 'Double Flank Twin and Double Gunner Tier 5 evolution pairing opposing fore-and-aft four-barrel Gunner batteries with Overgunner-style Half Gunner assemblies on both ±90 degree flanks for twelve-barrel alternating zero-recoil streams.' },
    { key: 'doubleflanktrapper', name: 'Double Flank Trapper', cost: CONFIG.CHASSIS.doubleflanktrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doubleflanktrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doubleflanktrapper?.desc || 'Double Flank Twin and Twin Trapper Flank Tier 5 evolution pairing splayed fore-and-aft Twin Trapper chutes with opposing ±90 degree side trap launchers to weave alternating six-way barriers with nullified recoil.' },
    { key: 'hipwatch', name: 'Hipwatch', cost: CONFIG.CHASSIS.hipwatch?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.hipwatch?.reqLevel ?? 60, desc: CONFIG.CHASSIS.hipwatch?.desc || 'Double Flank Twin Tier 5 evolution replacing both ±90 degree side cannons with rim-mounted Auto Turrets that independently track lateral flankers while opposing Twin pairs maintain steady zero-recoil fire.' },
    { key: 'scuffler', name: 'Scuffler', cost: CONFIG.CHASSIS.scuffler?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.scuffler?.reqLevel ?? 60, desc: CONFIG.CHASSIS.scuffler?.desc || 'Double Flank Twin Tier 5 evolution replacing both ±90 degree side cannons with autonomous Hybrid-style Drone Spawners that deploy up to 4 self-guiding flank drones while fore-and-aft Twin pairs keep zero-recoil fire rolling.' },
    { key: 'doubleequalizer', name: 'Double Equalizer', cost: CONFIG.CHASSIS.doubleequalizer?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doubleequalizer?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doubleequalizer?.desc || 'Double Gunner and Equalizer Tier 5 evolution mounting opposing four-barrel miniature trapper batteries fore and aft to weave rapid eight-lane trap curtains in both directions with nullified recoil.' },
    { key: 'satellite', name: 'Satellite', cost: CONFIG.CHASSIS.satellite?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.satellite?.reqLevel ?? 60, desc: CONFIG.CHASSIS.satellite?.desc || 'Double Gunner and Gunner Trapper Tier 5 evolution mounting opposing flared Trapper chutes front and back with twin Half Gunner cannons built straight through each chute, firing alternating bullets and heavy traps simultaneously with nullified recoil.' },
    { key: 'doublenailgun', name: 'Double Nailgun', cost: CONFIG.CHASSIS.doublenailgun?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublenailgun?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublenailgun?.desc || 'Double Gunner and Nailgun Tier 5 evolution mounting opposing four-barrel rotary Nailgun assemblies fore and aft; hold fire to spin up both drums and launch ultra-fast nail streams in both directions with nullified recoil.' },
    { key: 'doublemachinegunner', name: 'Double Machine Gunner', cost: CONFIG.CHASSIS.doublemachinegunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublemachinegunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublemachinegunner?.desc || 'Double Gunner and Machine Gunner Tier 5 evolution mirroring five-barrel flared rapid-spray batteries front and back to blanket wide dual corridors in dense bullet storms with nullified recoil.' },
    { key: 'overdoublegunner', name: 'Overdouble Gunner', cost: CONFIG.CHASSIS.overdoublegunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.overdoublegunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.overdoublegunner?.desc || 'Double Gunner and Overgunner Tier 5 evolution mounting opposing fore-and-aft Half Gunner assemblies alongside two ±90 degree side Drone Spawners maintaining up to 8 controllable drones with nullified gun recoil.' },
    { key: 'doublebattery', name: 'Double Battery', cost: CONFIG.CHASSIS.doublebattery?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublebattery?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublebattery?.desc || 'Double Gunner and Battery Tier 5 evolution mirroring five-barrel chevron Gunner arrays front and back to cycle cascading ten-barrel high-velocity streams in both directions with nullified recoil.' },
    { key: 'doublerimfire', name: 'Double Rimfire', cost: CONFIG.CHASSIS.doublerimfire?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublerimfire?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublerimfire?.desc || 'Double Gunner and Rimfire Tier 5 evolution mirroring extended-base Half Gunner mounts and outer Gunner barrels front and back for dense eight-barrel bidirectional suppression with nullified recoil.' },
    { key: 'doublevolley', name: 'Double Volley', cost: CONFIG.CHASSIS.doublevolley?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublevolley?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublevolley?.desc || 'Double Gunner and Volley Tier 5 evolution mirroring widened four-barrel heavy Gunner batteries front and back to deliver steadier, larger-caliber alternating barrages in both directions with nullified recoil.' },
    { key: 'doublecorvette', name: 'Double Corvette', cost: CONFIG.CHASSIS.doublecorvette?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublecorvette?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublecorvette?.desc || 'Double Gunner and Corvette Tier 5 evolution mirroring four-barrel Gunner arrays and paired diagonal Swarm Spawners fore and aft to launch bidirectional gunfire and four-way Swarm Drone clouds with nullified recoil.' },
    { key: 'guardrail', name: 'Guardrail', cost: CONFIG.CHASSIS.guardrail?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.guardrail?.reqLevel ?? 60, desc: CONFIG.CHASSIS.guardrail?.desc || 'Twin Trapper Flank and Hutch Tier 5 evolution mirroring dual parallel cannons seated inside twin trapper launchers fore and aft, firing alternating bullets and traps in both directions with nullified recoil.' },
    { key: 'sealer', name: 'Sealer', cost: CONFIG.CHASSIS.sealer?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.sealer?.reqLevel ?? 60, desc: CONFIG.CHASSIS.sealer?.desc || 'Twin Trapper Flank and Cog Tier 5 evolution mirroring splayed Mech-Trapper launchers fore and aft, deploying alternating 3-pointed traps crowned with autonomous Auto Turrets in both directions with nullified recoil.' },
    { key: 'setup', name: 'Setup', cost: CONFIG.CHASSIS.setup?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.setup?.reqLevel ?? 60, desc: CONFIG.CHASSIS.setup?.desc || 'Twin Trapper Flank and Expeller Tier 5 evolution mirroring splayed Machine-Trapper flared launchers fore and aft to pour rapid, wide-scatter trap curtains in both directions with nullified recoil.' },
    { key: 'heptashot', name: 'Hepta Shot', cost: CONFIG.CHASSIS.heptashot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.heptashot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.heptashot?.desc || 'Penta Shot Tier 5 evolution expanding the tiered forward fan to seven cascading cannons across a 90-degree arc for dense alternating bullet curtains.' },
    { key: 'flexedhybrid', name: 'Flexed Hybrid', cost: CONFIG.CHASSIS.flexedhybrid?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.flexedhybrid?.reqLevel ?? 60, desc: CONFIG.CHASSIS.flexedhybrid?.desc || 'Penta Shot and Bent Hybrid Tier 5 evolution keeping Penta Shot\'s five tiered forward cannons while mounting a rear autonomous spawner that maintains 2 self-guiding drones.' },
    { key: 'quintuplet', name: 'Quintuplet', cost: CONFIG.CHASSIS.quintuplet?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.quintuplet?.reqLevel ?? 60, desc: CONFIG.CHASSIS.quintuplet?.desc || 'Penta Shot and Triplet Tier 5 evolution aligning all five stepped barrels straight forward in a Triplet-style manifold for concentrated alternating five-lane fire.' },
    { key: 'crackshot', name: 'Crackshot', cost: CONFIG.CHASSIS.crackshot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.crackshot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.crackshot?.desc || 'Penta Shot and Split Shot Tier 5 evolution tucking four fast narrow Split Shot tubes between Penta Shot\'s five main tiered barrels to seal every gap across the 90-degree spread.' },
    { key: 'autopentashot', name: 'Auto-Penta Shot', cost: CONFIG.CHASSIS.autopentashot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autopentashot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autopentashot?.desc || 'Penta Shot and Auto Triple Shot Tier 5 evolution crowning Penta Shot\'s five tiered cannons with an uncontrolled, free-rotating top Auto Turret for automated flank pressure.' },
    { key: 'flexedgunner', name: 'Flexed Gunner', cost: CONFIG.CHASSIS.flexedgunner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.flexedgunner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.flexedgunner?.desc || 'Penta Shot and Bent Gunner Tier 5 evolution adding one outer angled Gunner barrel to each side of Bent Gunner\'s six-barrel fan for eight staggered high-velocity streams.' },
    { key: 'flexedminigun', name: 'Flexed Minigun', cost: CONFIG.CHASSIS.flexedminigun?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.flexedminigun?.reqLevel ?? 60, desc: CONFIG.CHASSIS.flexedminigun?.desc || 'Penta Shot and Bent Minigun Tier 5 evolution pairing a triple-stacked center Minigun with dual-stacked ±22.5 and ±45 degree cannons for sweeping sequential bursts and Sniper optics.' },
    { key: 'deficiency', name: 'Deficiency', cost: CONFIG.CHASSIS.deficiency?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.deficiency?.reqLevel ?? 60, desc: CONFIG.CHASSIS.deficiency?.desc || 'Penta Shot and Defect Tier 5 evolution pairing Penta Shot\'s five front cannons fired with right-click against three high-recoil rear Triple-Shot thrusters driven by left-click or Autofire (E).' },
    { key: 'pentatrapper', name: 'Penta Trapper', cost: CONFIG.CHASSIS.pentatrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.pentatrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.pentatrapper?.desc || 'Penta Shot and Triple Trapper Tier 5 evolution mounting five tiered splayed trapper chutes across a 90-degree arc to project sweeping five-lane crescent trap curtains.' },
    { key: 'pentuplex', name: 'Pentuplex', cost: CONFIG.CHASSIS.pentuplex?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.pentuplex?.reqLevel ?? 60, desc: CONFIG.CHASSIS.pentuplex?.desc || 'Penta Shot and Triplet Tier 5 evolution pairing Triplet\'s three parallel forward cannons with two unstraightened outer wing barrels angled outward to blend focused forward punch with wide flank coverage.' },
    { key: 'dauber', name: 'Dauber', cost: CONFIG.CHASSIS.dauber?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.dauber?.reqLevel ?? 60, desc: CONFIG.CHASSIS.dauber?.desc || 'Spread Shot Tier 5 evolution expanding the staggered forward fan to fifteen alternating barrels—seven small wing pairs flanking a large central cannon—for near-continuous wide-arc saturation.' },
    { key: 'smearer', name: 'Smearer', cost: CONFIG.CHASSIS.smearer?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.smearer?.reqLevel ?? 60, desc: CONFIG.CHASSIS.smearer?.desc || 'Spread Shot and Bent Hybrid Tier 5 evolution keeping Spread Shot\'s eleven-barrel staggered fan in front while bolting an autonomous Hybrid Drone Spawner onto the stern to maintain 2 self-guiding drones.' },
    { key: 'autospreadshot', name: 'Auto-Spreadshot', cost: CONFIG.CHASSIS.autospreadshot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autospreadshot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autospreadshot?.desc || 'Spread Shot and Auto Triple Shot Tier 5 evolution crowning Spread Shot\'s eleven-barrel staggered fan with an uncontrolled, free-rotating top Auto Turret for independent rear and flank pressure.' },
    { key: 'shredder', name: 'Shredder', cost: CONFIG.CHASSIS.shredder?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.shredder?.reqLevel ?? 60, desc: CONFIG.CHASSIS.shredder?.desc || 'Spread Shot and Bent Minigun Tier 5 evolution stacking Spread Shot\'s eleven-barrel fan into sequential Minigun bursts—triple-stacked in the center and dual-stacked along every wing—backed by Sniper optics.' },
    { key: 'bozo', name: 'Bozo', cost: CONFIG.CHASSIS.bozo?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bozo?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bozo?.desc || 'Spread Shot and Defect Tier 5 evolution pairing Spread Shot\'s eleven front cannons fired with right-click against three high-recoil rear Triple-Shot thrusters driven by left-click or Autofire (E).' },
    { key: 'fungus', name: 'Fungus', cost: CONFIG.CHASSIS.fungus?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.fungus?.reqLevel ?? 60, desc: CONFIG.CHASSIS.fungus?.desc || 'Spread Shot and Triple Trapper Tier 5 evolution rebuilding all eleven Spread Shot barrels into flared Trapper chutes—ten staggered mini-trap wings flanking a full-size central trap launcher.' },
    { key: 'ballista', name: 'Ballista', cost: CONFIG.CHASSIS.ballista?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.ballista?.reqLevel ?? 60, desc: CONFIG.CHASSIS.ballista?.desc || 'Spread Shot and Crossbow Tier 5 evolution pairing Rifle\'s three fore-pointing precision barrels with Spread Shot\'s full ten-barrel spreading fan, firing high-velocity waves from center outward with Sniper optics.' },
    { key: 'overshot', name: 'Overshot', cost: CONFIG.CHASSIS.overshot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.overshot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.overshot?.desc || 'Bent Hybrid Tier 5 evolution pairing Triple Shot\'s three front cannons with two rear-flank autonomous Drone Spawners maintaining up to 4 self-guiding drones.' },
    { key: 'bentsynthesis', name: 'Bent Synthesis', cost: CONFIG.CHASSIS.bentsynthesis?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bentsynthesis?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bentsynthesis?.desc || 'Bent Hybrid Tier 5 evolution replacing the rear drone bay with dual inverted Swarm Spawners that continuously release autonomous Swarm Drones behind Triple Shot\'s three front cannons.' },
    { key: 'hatcher', name: 'Hatcher', cost: CONFIG.CHASSIS.hatcher?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.hatcher?.reqLevel ?? 60, desc: CONFIG.CHASSIS.hatcher?.desc || 'Bent Hybrid Tier 5 evolution replacing the rear drone bay with a grooved Minion Tank Spawner that maintains up to 2 autonomous armed Minion tanks behind Triple Shot\'s three front cannons.' },
    { key: 'benthybriddrive', name: 'Bent Hybriddrive', cost: CONFIG.CHASSIS.benthybriddrive?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.benthybriddrive?.reqLevel ?? 60, desc: CONFIG.CHASSIS.benthybriddrive?.desc || 'Bent Hybrid Tier 5 evolution bearing a centered Drive square emblem so its 2 autonomous rear drones each mount an independent Sentry Auto Turret while retaining full Triple Shot cannons.' },
    { key: 'bentcrossbreed', name: 'Bent Crossbreed', cost: CONFIG.CHASSIS.bentcrossbreed?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bentcrossbreed?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bentcrossbreed?.desc || 'Bent Hybrid Tier 5 evolution replacing the rear drone chute with a massively enlarged Honcho spawner that maintains up to 2 giant, high-durability autonomous super-drones.' },
    { key: 'triprid', name: 'Triprid', cost: CONFIG.CHASSIS.triprid?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.triprid?.reqLevel ?? 60, desc: CONFIG.CHASSIS.triprid?.desc || 'Bent Hybrid and Triplet Tier 5 evolution pairing Triplet\'s three parallel forward cannons with a rear autonomous spawner maintaining 2 self-guiding drones.' },
    { key: 'splithybrid', name: 'Split Hybrid', cost: CONFIG.CHASSIS.splithybrid?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.splithybrid?.reqLevel ?? 60, desc: CONFIG.CHASSIS.splithybrid?.desc || 'Bent Hybrid and Split Shot Tier 5 evolution pairing Split Shot\'s five layered front barrels with a rear autonomous spawner maintaining 2 self-guiding drones.' },
    { key: 'autobenthybrid', name: 'Auto-Bent Hybrid', cost: CONFIG.CHASSIS.autobenthybrid?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autobenthybrid?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autobenthybrid?.desc || 'Bent Hybrid and Auto Triple Shot Tier 5 evolution topping Triple Shot\'s front cannons and rear autonomous Drone Spawner with an uncontrolled, free-rotating roof Auto Turret.' },
    { key: 'spambrid', name: 'Spambrid', cost: CONFIG.CHASSIS.spambrid?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.spambrid?.reqLevel ?? 60, desc: CONFIG.CHASSIS.spambrid?.desc || 'Bent Hybrid and Bent Gunner Tier 5 evolution mounting Bent Gunner\'s six staggered front barrels ahead of a rear autonomous spawner maintaining 2 self-guiding drones.' },
    { key: 'junker', name: 'Junker', cost: CONFIG.CHASSIS.junker?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.junker?.reqLevel ?? 60, desc: CONFIG.CHASSIS.junker?.desc || 'Bent Hybrid and Bent Minigun Tier 5 evolution pairing Bent Minigun\'s stacked sequential burst barrels and Sniper optics with a rear autonomous spawner maintaining 2 self-guiding drones.' },
    { key: 'bentcatcher', name: 'Bent Catcher', cost: CONFIG.CHASSIS.bentcatcher?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bentcatcher?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bentcatcher?.desc || 'Bent Hybrid and Triple Trapper Tier 5 evolution combining Triple Trapper\'s three splayed front chutes with a rear autonomous spawner maintaining 2 self-guiding drones.' },
    { key: 'tripleflanktwin', name: 'Triple Flank Twin', cost: CONFIG.CHASSIS.tripleflanktwin?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.tripleflanktwin?.reqLevel ?? 60, desc: CONFIG.CHASSIS.tripleflanktwin?.desc || 'Hexa Tank and Triple Flank Tier 5 evolution adding three single cannons tucked between three twin pairs, cycling alternating three-way volleys with nullified recoil.' },
    { key: 'canvasser', name: 'Canvasser', cost: CONFIG.CHASSIS.canvasser?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.canvasser?.reqLevel ?? 60, desc: CONFIG.CHASSIS.canvasser?.desc || 'Hexa Tank Tier 5 evolution mounting six equidistant cannon-in-a-cannon assemblies that fire in alternating three-way volleys, launching the smaller inner shot slightly before the heavier outer shot.' },
    { key: 'autobooster', name: 'Auto Booster', cost: CONFIG.CHASSIS.autobooster?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autobooster?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autobooster?.desc || 'Booster crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and pressures nearby targets while retaining full quad-thruster propulsion.' },
    { key: 'interceptor', name: 'Interceptor', cost: CONFIG.CHASSIS.interceptor?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.interceptor?.reqLevel ?? 60, desc: CONFIG.CHASSIS.interceptor?.desc || 'Booster Tier 5 evolution pairing twin alternating front cannons with Booster\'s four rear propulsion thrusters for high-speed pursuit firepower.' },
    { key: 'drifter', name: 'Drifter', cost: CONFIG.CHASSIS.drifter?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.drifter?.reqLevel ?? 60, desc: CONFIG.CHASSIS.drifter?.desc || 'Fighter Tier 5 evolution that replaces the front nose cannon with twin side-mounted broadside cannons paired with dual rear propulsion thrusters.' },
    { key: 'sidewinder', name: 'Sidewinder', cost: CONFIG.CHASSIS.sidewinder?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.sidewinder?.reqLevel ?? 60, desc: CONFIG.CHASSIS.sidewinder?.desc || 'Fighter Tier 5 evolution whose flanking side cannons are replaced by twin heavy Pounder cannons.' },
    { key: 'skyfinder', name: 'Skyfinder', cost: CONFIG.CHASSIS.skyfinder?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.skyfinder?.reqLevel ?? 60, desc: CONFIG.CHASSIS.skyfinder?.desc || 'Fighter Tier 5 evolution replacing both side cannons with autonomous flanking Auto Turrets for tracking targets on strafing passes.' },
    { key: 'foredriver', name: 'Foredriver', cost: CONFIG.CHASSIS.foredriver?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.foredriver?.reqLevel ?? 60, desc: CONFIG.CHASSIS.foredriver?.desc || 'Foreman and Overdrive Tier 5 evolution with two opposing enlarged spawners, Overdrive\'s centered Drive square emblem, and autonomous Sentry Auto Turrets mounted directly atop its 5 colossal super-drones.' },
    { key: 'tyrant', name: 'Tyrant', cost: CONFIG.CHASSIS.tyrant?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.tyrant?.reqLevel ?? 60, desc: CONFIG.CHASSIS.tyrant?.desc || 'Overlord and Overdrive Tier 5 evolution pairing four symmetrical Drone Spawners with a centered Drive square emblem so all 12 controllable drones mount autonomous Sentry Auto Turrets.' },
    { key: 'autooverlord', name: 'Auto Overlord', cost: CONFIG.CHASSIS.autooverlord?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autooverlord?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autooverlord?.desc || 'Overlord crowned with an uncontrolled, free-rotating top Auto Turret that sweeps nearby enemies and shapes while all four spawners maintain 12 controllable drones.' },
    { key: 'overczar', name: 'Overczar', cost: CONFIG.CHASSIS.overczar?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.overczar?.reqLevel ?? 60, desc: CONFIG.CHASSIS.overczar?.desc || 'Overlord Tier 5 evolution expanding the hull ring to six equidistant Drone Spawners that rapidly replenish up to 16 controllable drones.' },
    { key: 'general', name: 'General', cost: CONFIG.CHASSIS.general?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.general?.reqLevel ?? 60, desc: CONFIG.CHASSIS.general?.desc || 'Overlord and Commander Tier 5 evolution combining Overlord\'s four cardinal Drone Spawners (up to 12 heavy drones) with four diagonal Swarm Spawners interleaved between them.' },
    { key: 'spectre', name: 'Spectre', cost: CONFIG.CHASSIS.spectre?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.spectre?.reqLevel ?? 60, desc: CONFIG.CHASSIS.spectre?.desc || 'Overlord and Banshee Tier 5 evolution interleaving five equidistant Drone Spawners (up to 12 controllable drones) with five perimeter Auto Turrets around a slowly spinning hull.' },
    { key: 'headsman', name: 'Headsman', cost: CONFIG.CHASSIS.headsman?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.headsman?.reqLevel ?? 60, desc: CONFIG.CHASSIS.headsman?.desc || 'Overlord and Foreman Tier 5 evolution mounting four massively enlarged cardinal Drone Spawners that rapidly replenish up to 5 colossal, high-durability super-drones.' },
    { key: 'kingpin', name: 'Kingpin', cost: CONFIG.CHASSIS.kingpin?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.kingpin?.reqLevel ?? 60, desc: CONFIG.CHASSIS.kingpin?.desc || 'Overlord and Overtrapper Tier 5 evolution pairing a front Trap launcher with three Overlord Drone Spawners on the sides and rear maintaining up to 9 controllable drones.' },
    { key: 'despot', name: 'Despot', cost: CONFIG.CHASSIS.despot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.despot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.despot?.desc || 'Overlord and Overgunner Tier 5 evolution pairing front Half Gunner cannons with three Overlord Drone Spawners on the sides and rear maintaining up to 9 controllable drones.' },
    { key: 'conveyor', name: 'Conveyor', cost: CONFIG.CHASSIS.conveyor?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.conveyor?.reqLevel ?? 60, desc: CONFIG.CHASSIS.conveyor?.desc || 'Carrier Tier 5 evolution keeping the three-spawner Carrier front layout and adding two outer side-mounted Swarm Spawners angled slightly forward for continuous alternating five-lane streams.' },
    { key: 'warship', name: 'Warship', cost: CONFIG.CHASSIS.warship?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.warship?.reqLevel ?? 60, desc: CONFIG.CHASSIS.warship?.desc || 'Battleship Tier 5 evolution doubling the hull to four paired mini-spawner arrays on every side, streaming eight rapid lanes of half-manual and half-auto-guided Swarm Drones.' },
    { key: 'duo', name: 'Duo', cost: CONFIG.CHASSIS.duo?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.duo?.reqLevel ?? 60, desc: CONFIG.CHASSIS.duo?.desc || 'Single Tier 5 evolution pairing two parallel cannons sharing one wide trapezoid base that fire simultaneously.' },
    { key: 'heat', name: 'Heat', cost: CONFIG.CHASSIS.heat?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.heat?.reqLevel ?? 60, desc: CONFIG.CHASSIS.heat?.desc || 'Gunner Tier 5 evolution mounting four Gunner-arranged pairs of stacked Dual-style burst barrels that fire alternating high-velocity two-round bursts with extended vision.' },
    { key: 'benttriple', name: 'Bent Triple', cost: CONFIG.CHASSIS.benttriple?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.benttriple?.reqLevel ?? 60, desc: CONFIG.CHASSIS.benttriple?.desc || 'Three Triple Shot barrel fans spaced 120 degrees apart firing nine bullets simultaneously with nullified recoil.' },
    { key: 'doubletriplet', name: 'Double Triplet', cost: CONFIG.CHASSIS.doubletriplet?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doubletriplet?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doubletriplet?.desc || 'Dual opposing Triplet assemblies mounted front and back, firing concentrated alternating streams in both directions with nullified recoil.' },
    { key: 'doubledual', name: 'Double Dual', cost: CONFIG.CHASSIS.doubledual?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doubledual?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doubledual?.desc || 'Twin Flank and Dual Tier 5 evolution mounting opposing front and rear pairs of stacked Hunter-style barrels that alternate left and right high-velocity two-round bursts with nullified recoil and Sniper vision.' },
    { key: 'doublemusket', name: 'Double Musket', cost: CONFIG.CHASSIS.doublemusket?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.doublemusket?.reqLevel ?? 60, desc: CONFIG.CHASSIS.doublemusket?.desc || 'Twin Flank and Musket Tier 5 evolution mounting opposing front and rear pairs of tightly packed Rifle barrels on wide rims, alternating high-velocity rounds in both directions with nullified recoil and Sniper vision.' },
    { key: 'overdoubletwin', name: 'Overdouble Twin', cost: CONFIG.CHASSIS.overdoubletwin?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.overdoubletwin?.reqLevel ?? 60, desc: CONFIG.CHASSIS.overdoubletwin?.desc || 'Twin Flank and Overseer Tier 5 evolution pairing opposing front and rear Twin cannons with two side-mounted Drone Spawners maintaining up to 8 controllable drones.' },
    { key: 'threefold', name: 'Threefold', cost: CONFIG.CHASSIS.threefold?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.threefold?.reqLevel ?? 60, desc: CONFIG.CHASSIS.threefold?.desc || 'Triple Shot and Dual Tier 5 evolution replacing all three fanned barrels with stacked Hunter-style burst pairs that fire simultaneous rapid two-round bursts with Sniper vision.' },
    { key: 'flintlock', name: 'Flintlock', cost: CONFIG.CHASSIS.flintlock?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.flintlock?.reqLevel ?? 60, desc: CONFIG.CHASSIS.flintlock?.desc || 'Triple Shot and Musket Tier 5 evolution mounting three fanned Rifle barrels over wide Musket recoil collars, firing simultaneous high-velocity rounds with Sniper vision.' },
    { key: 'condor', name: 'Condor', cost: CONFIG.CHASSIS.condor?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.condor?.reqLevel ?? 60, desc: CONFIG.CHASSIS.condor?.desc || 'Eagle and Surfer Tier 5 evolution pairing a right-click front Pounder cannon and three normal rear propulsion thrusters (left-click or Autofire) with two side Swarm Spawners at 90 degrees.' },
    { key: 'avian', name: 'Avian', cost: CONFIG.CHASSIS.avian?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.avian?.reqLevel ?? 60, desc: CONFIG.CHASSIS.avian?.desc || 'Tri-Angle and Single Tier 5 evolution pairing a collared rapid-cycling Single cannon fired on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).' },
    { key: 'raven', name: 'Raven', cost: CONFIG.CHASSIS.raven?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.raven?.reqLevel ?? 60, desc: CONFIG.CHASSIS.raven?.desc || 'Tri-Angle and Railgun Tier 5 evolution pairing a high-velocity railed accelerator cannon fired on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).' },
    { key: 'shoebill', name: 'Shoebill', cost: CONFIG.CHASSIS.shoebill?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.shoebill?.reqLevel ?? 60, desc: CONFIG.CHASSIS.shoebill?.desc || 'Tri-Angle and Mega Trapper Tier 5 evolution pairing an enlarged front Mega Trap launcher fired on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).' },
    { key: 'autotripleflank', name: 'Auto Triple Flank', cost: CONFIG.CHASSIS.autotripleflank?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autotripleflank?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autotripleflank?.desc || 'Triple Flank crowned with a free-rotating top Auto Turret that tracks nearby threats automatically or obeys Override (R).' },
    { key: 'auto7', name: 'Auto 7', cost: CONFIG.CHASSIS.auto7?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.auto7?.reqLevel ?? 60, desc: CONFIG.CHASSIS.auto7?.desc || 'Seven evenly spaced side-mounted automatic turrets around a continuously spinning hull.' },
    { key: 'megatwintrapper', name: 'Mega Twin Trapper', cost: CONFIG.CHASSIS.megatwintrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.megatwintrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.megatwintrapper?.desc || 'Twin Trapper Tier 5 evolution mounting dual splayed Mega Trapper launchers backed by cosmetic rear stabilizer connectors, firing alternating oversized, high-durability Mega Traps.' },
    { key: 'executor', name: 'Executor', cost: CONFIG.CHASSIS.executor?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.executor?.reqLevel ?? 60, desc: CONFIG.CHASSIS.executor?.desc || 'Bushwhacker and Assassin Tier 5 evolution pairing an Assassin-collared heavy sniper barrel with a reinforced rear trap launcher for fortified long-range ambushes.' },
    { key: 'coilgun', name: 'Coilgun', cost: CONFIG.CHASSIS.coilgun?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.coilgun?.reqLevel ?? 60, desc: CONFIG.CHASSIS.coilgun?.desc || 'Railgun and Assassin Tier 5 evolution extending the accelerator side rails and heavy center barrel above a reinforced trapezoidal base for extreme velocity and piercing power.' },
    { key: 'sharpshooter', name: 'Sharpshooter', cost: CONFIG.CHASSIS.sharpshooter?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.sharpshooter?.reqLevel ?? 60, desc: CONFIG.CHASSIS.sharpshooter?.desc || 'Single and Sniper Tier 5 evolution extending the collared cannon slightly past Single length to fire pinpoint Sniper rounds with faster fire rate, higher penetration, and extended vision.' },
    { key: 'butcher', name: 'Butcher', cost: CONFIG.CHASSIS.butcher?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.butcher?.reqLevel ?? 60, desc: CONFIG.CHASSIS.butcher?.desc || 'Hunter and Bushwhacker Tier 5 evolution pairing Hunter\'s stacked dual burst cannons in front with a reinforced rear Trap launcher for long-range burst fire and defensive caltrops.' },
    { key: 'reverberator', name: 'Reverberator', cost: CONFIG.CHASSIS.reverberator?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.reverberator?.reqLevel ?? 60, desc: CONFIG.CHASSIS.reverberator?.desc || 'Hunter and Railgun Tier 5 evolution pairing narrow twin-stacked accelerator barrels framed by side rails above a sloped base, firing high-speed, high-penetration compact bursts.' },
    { key: 'machgun', name: 'Machgun', cost: CONFIG.CHASSIS.machgun?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.machgun?.reqLevel ?? 60, desc: CONFIG.CHASSIS.machgun?.desc || 'Railgun and Minigun Tier 5 evolution stacking three compact Minigun barrels between Railgun accelerator side rails over a sloped breech base to stream rapid, high-speed, high-penetration compact rounds.' },
    { key: 'ransacker', name: 'Ransacker', cost: CONFIG.CHASSIS.ransacker?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.ransacker?.reqLevel ?? 60, desc: CONFIG.CHASSIS.ransacker?.desc || 'Rifle and Bushwhacker Tier 5 evolution pairing a high-velocity front Rifle cannon with a rear defensive Trap launcher while keeping Sniper vision.' },
    { key: 'thunderclap', name: 'Thunderclap', cost: CONFIG.CHASSIS.thunderclap?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.thunderclap?.reqLevel ?? 60, desc: CONFIG.CHASSIS.thunderclap?.desc || 'Rifle and Railgun Tier 5 evolution flanking the long center barrel with twin pairs of accelerator side rails over a sloped breech base to fire ultra-high-velocity piercing rounds faster than Rifle.' },
    { key: 'blare', name: 'Blare', cost: CONFIG.CHASSIS.blare?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.blare?.reqLevel ?? 60, desc: CONFIG.CHASSIS.blare?.desc || 'Artillery and Shotgun Tier 5 evolution pairing a collared central Shotgun cannon firing a dense multi-pellet spread blast with two flanking angled rapid-fire Artillery cheek cannons.' },
    { key: 'erne', name: 'Erne', cost: CONFIG.CHASSIS.erne?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.erne?.reqLevel ?? 60, desc: CONFIG.CHASSIS.erne?.desc || 'Artillery and Tri-Angle Tier 5 evolution pairing a front Pounder cannon and twin angled rapid-fire cheek guns on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).' },
    { key: 'outrider', name: 'Outrider', cost: CONFIG.CHASSIS.outrider?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.outrider?.reqLevel ?? 60, desc: CONFIG.CHASSIS.outrider?.desc || 'Artillery and Trap Guard Tier 5 evolution pairing a front Pounder main cannon and twin angled rapid-fire cheek guns with a rear defensive Trap launcher.' },
    { key: 'unity', name: 'Unity', cost: CONFIG.CHASSIS.unity?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.unity?.reqLevel ?? 60, desc: CONFIG.CHASSIS.unity?.desc || 'Artillery and Mingler Tier 5 evolution mounting six equidistant Pounder cannons around the hull with six smaller rapid Artillery cannons tucked between them, cycling alternating three-way volleys with nullified recoil.' },
    { key: 'machinemegatrapper', name: 'Machine Mega Trapper', cost: CONFIG.CHASSIS.machinemegatrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.machinemegatrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.machinemegatrapper?.desc || 'Machine Trapper and Mega Trapper Tier 5 evolution scaling the flared spray chute to Mega caliber to scatter massive, highly durable Mega Traps rapidly across a wide cone.' },
    { key: 'gadgetgun', name: 'Gadget Gun', cost: CONFIG.CHASSIS.gadgetgun?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.gadgetgun?.reqLevel ?? 60, desc: CONFIG.CHASSIS.gadgetgun?.desc || 'Machine Gun and Single Tier 5 evolution pairing a Single trapezoid breech collar with a flared Machine Gun muzzle, firing faster, harder-hitting, higher-penetration rapid scatter streams.' },
    { key: 'garrison', name: 'Garrison', cost: CONFIG.CHASSIS.garrison?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.garrison?.reqLevel ?? 60, desc: CONFIG.CHASSIS.garrison?.desc || 'Trap Guard and Mega Trapper Tier 5 evolution pairing a reinforced front Basic cannon with an enlarged rear Mega Trapper launcher firing massive, highly durable Mega Traps.' },
    { key: 'overtrapguard', name: 'Overtrap Guard', cost: CONFIG.CHASSIS.overtrapguard?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.overtrapguard?.reqLevel ?? 60, desc: CONFIG.CHASSIS.overtrapguard?.desc || 'Trap Guard and Overseer Tier 5 evolution pairing a forward Basic cannon and rear Trap launcher with two side-mounted Overseer Drone Spawners maintaining up to 8 controllable drones.' },
    { key: 'custodian', name: 'Custodian', cost: CONFIG.CHASSIS.custodian?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.custodian?.reqLevel ?? 60, desc: CONFIG.CHASSIS.custodian?.desc || 'Trap Guard and Single Tier 5 evolution upgrading the forward barrel into a collared rapid-cycling Single cannon while keeping a reinforced rear Trap launcher.' },
    { key: 'trimegatrapper', name: 'Tri-Mega Trapper', cost: CONFIG.CHASSIS.trimegatrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.trimegatrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.trimegatrapper?.desc || 'Tri-Trapper and Mega Trapper Tier 5 evolution mounting three oversized Mega Trapper launchers spaced 120 degrees apart to project heavy, high-durability Mega Trap walls in every direction with nullified recoil.' },
    { key: 'tripletwintrapper', name: 'Triple Twin Trapper', cost: CONFIG.CHASSIS.tripletwintrapper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.tripletwintrapper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.tripletwintrapper?.desc || 'Triple Flank, Tri-Trapper, and Twin Trapper Tier 5 evolution mounting three splayed Twin Trapper pairs spaced 120 degrees apart to weave alternating six-lane trap barriers with nullified recoil.' },
    { key: 'tension', name: 'Tension', cost: CONFIG.CHASSIS.tension?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.tension?.reqLevel ?? 60, desc: CONFIG.CHASSIS.tension?.desc || 'Flank Guard and Single Tier 5 evolution mounting three collared, rapid-cycling Single cannons spaced 120 degrees apart for balanced omnidirectional firepower with nullified recoil.' },
    { key: 'leader', name: 'Leader', cost: CONFIG.CHASSIS.leader?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.leader?.reqLevel ?? 60, desc: CONFIG.CHASSIS.leader?.desc || 'Manager Tier 5 evolution with an extended front spawner, faster single-bay reload, and up to 12 controllable drones; fades to invisibility after staying still for 2 seconds without breaking cloak when summoning.' },
    { key: 'inspector', name: 'Inspector', cost: CONFIG.CHASSIS.inspector?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.inspector?.reqLevel ?? 60, desc: CONFIG.CHASSIS.inspector?.desc || 'Manager and Overseer Tier 5 evolution pairing two opposing compact stealth spawners with up to 10 controllable drones and faster replenishment; fades to invisibility after staying still for 2 seconds without breaking cloak when summoning.' },
    { key: 'superintendent', name: 'Superintendent', cost: CONFIG.CHASSIS.superintendent?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.superintendent?.reqLevel ?? 60, desc: CONFIG.CHASSIS.superintendent?.desc || 'Manager and Cruiser Tier 5 evolution pairing twin slightly shorter parallel front Swarm Spawners with a 2-second stationary cloak that stays concealed while streaming rapid Swarm Drones.' },
    { key: 'conductor', name: 'Conductor', cost: CONFIG.CHASSIS.conductor?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.conductor?.reqLevel ?? 60, desc: CONFIG.CHASSIS.conductor?.desc || 'Manager and Underseer Tier 5 evolution pairing two opposing stealth Square spawners with a 2-second stationary cloak that stays concealed while converting neutral Squares or passively deploying Square Drones.' },
    { key: 'handler', name: 'Handler', cost: CONFIG.CHASSIS.handler?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.handler?.reqLevel ?? 60, desc: CONFIG.CHASSIS.handler?.desc || 'Manager and Spawner Tier 5 evolution pairing a 2-second stationary cloak with an inward-tapered stealth shroud spawner; stays concealed while deploying up to 6 visible armed Minions.' },
    { key: 'minister', name: 'Minister', cost: CONFIG.CHASSIS.minister?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.minister?.reqLevel ?? 60, desc: CONFIG.CHASSIS.minister?.desc || 'Manager and Honcho Tier 5 evolution pairing a 2-second stationary cloak with a massively enlarged front spawner that stays concealed while deploying up to 4 giant, high-durability super-drones.' },
    { key: 'managerdrive', name: 'Managerdrive', cost: CONFIG.CHASSIS.managerdrive?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.managerdrive?.reqLevel ?? 60, desc: CONFIG.CHASSIS.managerdrive?.desc || 'Manager and Directordrive Tier 5 evolution pairing a 2-second stationary cloak and centered Drive square emblem with a stealth spawner whose 8 controllable drones each mount an uncontrolled Sentry Auto Turret.' },
    { key: 'automanager', name: 'Auto-Manager', cost: CONFIG.CHASSIS.automanager?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.automanager?.reqLevel ?? 60, desc: CONFIG.CHASSIS.automanager?.desc || 'Manager Tier 5 evolution crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby threats while the stealth bay stays cloaked deploying up to 8 controllable drones.' },
    { key: 'controller', name: 'Controller', cost: CONFIG.CHASSIS.controller?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.controller?.reqLevel ?? 60, desc: CONFIG.CHASSIS.controller?.desc || 'Manager and Doper Tier 5 evolution pairing a 2-second stationary cloak with a slightly longer needle-fitted spawner; stays concealed while launching up to 8 high-speed controllable drones.' },
    { key: 'coordinator', name: 'Coordinator', cost: CONFIG.CHASSIS.coordinator?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.coordinator?.reqLevel ?? 60, desc: CONFIG.CHASSIS.coordinator?.desc || 'Director and Single Tier 5 evolution pairing a Single trapezoid breech collar with a flared front drone spawner, launching up to 8 controllable drones with noticeably higher Drone Health and Drone Damage.' },
    { key: 'decimator', name: 'Decimator', cost: CONFIG.CHASSIS.decimator?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.decimator?.reqLevel ?? 60, desc: CONFIG.CHASSIS.decimator?.desc || 'Annihilator Tier 5 evolution mounting an ultra-wide bore supported by a flush beveled rear cradle, firing colossal shells with higher damage, penetration, and extreme recoil.' },
    { key: 'harrier', name: 'Harrier', cost: CONFIG.CHASSIS.harrier?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.harrier?.reqLevel ?? 60, desc: CONFIG.CHASSIS.harrier?.desc || 'Destroyer and Eagle Tier 5 evolution pairing a massive front Destroyer cannon fired with right-click against three high-recoil rear Triple-Shot propulsion thrusters fired by left-click or Autofire (E).' },
    { key: 'toppler', name: 'Toppler', cost: CONFIG.CHASSIS.toppler?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.toppler?.reqLevel ?? 60, desc: CONFIG.CHASSIS.toppler?.desc || 'Subverter Tier 5 evolution nesting three tightly stepped full-width Destroyer barrels to fire a rapid sequential three-shell heavy barrage with thermal heat management and strong recoil.' },
    { key: 'orbitalstrike', name: 'Orbital Strike', cost: CONFIG.CHASSIS.orbitalstrike?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.orbitalstrike?.reqLevel ?? 60, desc: CONFIG.CHASSIS.orbitalstrike?.desc || 'Destroyer and Hexa Tank Tier 5 evolution mounting six full-size Destroyer cannons spaced 60 degrees apart in a Hexa Tank ring, firing alternating 3-way heavy salvos in every direction with nullified recoil.' },
    { key: 'bruiser', name: 'Bruiser', cost: CONFIG.CHASSIS.bruiser?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.bruiser?.reqLevel ?? 60, desc: CONFIG.CHASSIS.bruiser?.desc || 'Single and Pounder Tier 5 evolution pairing a flared Single trapezoid breech collar with a straight Pounder bore for faster reload, brisker shell velocity, and firmer heavy-shell punch.' },
    { key: 'boomstick', name: 'Boomstick', cost: CONFIG.CHASSIS.boomstick?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.boomstick?.reqLevel ?? 60, desc: CONFIG.CHASSIS.boomstick?.desc || 'Destroyer and Single Tier 5 evolution pairing a reinforced Single trapezoid breech collar with an enlarged Destroyer bore for faster reload, brisker shell velocity, and higher heavy-shell damage and penetration.' },
    { key: 'seriemas', name: 'Seriemas', cost: CONFIG.CHASSIS.seriemas?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.seriemas?.reqLevel ?? 60, desc: CONFIG.CHASSIS.seriemas?.desc || 'Launcher and Eagle Tier 5 evolution pairing a front propelled-missile Launcher fired with right-click against three high-recoil rear Triple-Shot propulsion thrusters fired by left-click or Autofire (E).' },
    { key: 'supplant', name: 'Supplant', cost: CONFIG.CHASSIS.supplant?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.supplant?.reqLevel ?? 60, desc: CONFIG.CHASSIS.supplant?.desc || 'Launcher and Minigun Tier 5 evolution nesting three tightly stepped Launcher sleeves to fire a sequential three-missile propelled barrage.' },
    { key: 'pumper', name: 'Pumper', cost: CONFIG.CHASSIS.pumper?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.pumper?.reqLevel ?? 60, desc: CONFIG.CHASSIS.pumper?.desc || 'Shotgun and Launcher Tier 5 evolution pairing a collared Shotgun sleeve and protruding Launcher nozzle that blasts a few pellets and small self-propelled bullets at the same time.' },
    { key: 'pelletshot', name: 'Pellet Shot', cost: CONFIG.CHASSIS.pelletshot?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.pelletshot?.reqLevel ?? 60, desc: CONFIG.CHASSIS.pelletshot?.desc || 'Collared Shotgun with an extra flared inner cannon firing a dense 30-pellet high-speed cluster with extended Sniper vision.' },
    { key: 'dualbarrel', name: 'Dual-Barrel', cost: CONFIG.CHASSIS.dualbarrel?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.dualbarrel?.reqLevel ?? 60, desc: CONFIG.CHASSIS.dualbarrel?.desc || 'Twin-Shotgun hybrid with a shorter collared housing and two independent cannons peeking out, each holding 1 breech-loaded shell of 12 pellets (left-click fires left, right-click fires right).' },
    { key: 'sawedoff', name: 'Sawed Off', cost: CONFIG.CHASSIS.sawedoff?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.sawedoff?.reqLevel ?? 60, desc: CONFIG.CHASSIS.sawedoff?.desc || 'Shotgun and Trapper Tier 5 evolution pairing a collared Shotgun breech with a flared Trapper collar and straight muzzle band to fire a wide 12-trap staggered spread blast from a two-shell Ready-Rack with strong recoil.' },
    { key: 'ruination', name: 'Ruination', cost: CONFIG.CHASSIS.ruination?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.ruination?.reqLevel ?? 60, desc: CONFIG.CHASSIS.ruination?.desc || 'Launcher and Hexa Tank Tier 5 evolution mounting six full-size Launcher assemblies spaced 60 degrees apart in an alternating ring, firing 3-way propelled missile salvos with nullified recoil.' },
    { key: 'blockade', name: 'Blockade', cost: CONFIG.CHASSIS.blockade?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.blockade?.reqLevel ?? 60, desc: CONFIG.CHASSIS.blockade?.desc || 'Builder and Barricade Tier 5 evolution stacking three flared Builder Set Trap launchers front-to-back to fire a rapid continuous stream of clinging concave octagonal blocks.' },
    { key: 'chipmunk', name: 'Chipmunk', cost: CONFIG.CHASSIS.chipmunk?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.chipmunk?.reqLevel ?? 60, desc: CONFIG.CHASSIS.chipmunk?.desc || 'Builder and Tri-Angle Tier 5 evolution pairing a front Builder Set Trap launcher fired with right-click against three high-recoil rear Triple-Shot propulsion thrusters fired by left-click or Autofire (E).' },
    { key: 'sty', name: 'Sty', cost: CONFIG.CHASSIS.sty?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.sty?.reqLevel ?? 60, desc: CONFIG.CHASSIS.sty?.desc || 'Pen and Mega Trapper Tier 5 evolution pairing a massive flared Mega Trapper launcher with a wide protruding inner cannon that alternates heavy defensive traps and punchy forward bullets.' },
    { key: 'technician', name: 'Technician', cost: CONFIG.CHASSIS.technician?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.technician?.reqLevel ?? 60, desc: CONFIG.CHASSIS.technician?.desc || 'Mech and Mega Trapper Tier 5 evolution pairing a wide indented launcher with massive, durable 3-pointed Mega Traps crowned with autonomous Auto Turrets.' },
    { key: 'tricker', name: 'Tricker', cost: CONFIG.CHASSIS.tricker?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.tricker?.reqLevel ?? 60, desc: CONFIG.CHASSIS.tricker?.desc || 'Single Tier 5 evolution fitting a flared trap nozzle onto Single\'s reinforced trapezoid breech collar to launch faster, harder-hitting defensive traps from a braced forward mount.' },
    { key: 'mono', name: 'Mono', cost: CONFIG.CHASSIS.mono?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.mono?.reqLevel ?? 60, desc: CONFIG.CHASSIS.mono?.desc || 'Single Tier 5 evolution extending the trapezoid breech collar into a stepped double base around a longer barrel for noticeably stronger damage, deeper penetration, faster shell speed, and quicker cycling.' },
    { key: 'assistant', name: 'Assistant', cost: CONFIG.CHASSIS.assistant?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.assistant?.reqLevel ?? 60, desc: CONFIG.CHASSIS.assistant?.desc || 'Single Tier 5 evolution pairing a collared rapid-cycling Single cannon in front with a Hybrid-style rear drone spawner that maintains 2 autonomous, uncontrollable escort drones.' },
    { key: 'autosingle', name: 'Auto-Single', cost: CONFIG.CHASSIS.autosingle?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.autosingle?.reqLevel ?? 60, desc: CONFIG.CHASSIS.autosingle?.desc || 'Single Tier 5 evolution crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby threats and farms shapes while keeping a collared rapid-cycling Single cannon.' },
    { key: 'conjurer', name: 'Conjurer', cost: CONFIG.CHASSIS.conjurer?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.conjurer?.reqLevel ?? 60, desc: CONFIG.CHASSIS.conjurer?.desc || 'Necromancer and Cruiser Tier 5 evolution uniting a hexagonal hull with three Square-converting bays and three interleaved Cruiser chutes that stream rapid Swarm Drones.' },
    { key: 'revolutioner', name: 'Revolutioner', cost: CONFIG.CHASSIS.revolutioner?.shopCost ?? 28000, reqLvl: CONFIG.CHASSIS.revolutioner?.reqLevel ?? 60, desc: CONFIG.CHASSIS.revolutioner?.desc || 'Pion Tier 5 evolution with four faster clockwise-spinning hexagonal shields that have a 1-in-5 chance to parry incoming bullets, a mouse-steerable Twin Auto Turret, Kinetic Surge Dash, and a 12-point stat cap.' },
    { key: 'tripleshot', name: 'Triple Shot', cost: CONFIG.CHASSIS.tripleshot?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.tripleshot?.desc || 'Three front-spread cannons covering a focused arc with strong recoil.' },
    { key: 'hexatank', name: 'Hexa Tank', cost: CONFIG.CHASSIS.hexatank?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.hexatank?.desc || 'Six equidistant cannons firing alternating 3-way volleys with nullified recoil.' },
    { key: 'twinflank', name: 'Twin Flank', cost: CONFIG.CHASSIS.twinflank?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.twinflank?.desc || 'Dual front and rear cannons providing balanced coverage with nullified recoil.' },
    { key: 'marksman', name: 'Marksman', cost: CONFIG.CHASSIS.marksman?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.marksman?.reqLevel ?? 30, desc: CONFIG.CHASSIS.marksman?.desc || 'Toothed Sniper cannon trading most of its bullet damage for massive penetration to punch straight through dense bullet walls.' },
    { key: 'rifle', name: 'Rifle', cost: CONFIG.CHASSIS.rifle?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.rifle?.reqLevel ?? 30, desc: CONFIG.CHASSIS.rifle?.desc || 'Narrowed Sniper cannon on a wider base firing smaller, faster, high-penetration rounds at a Basic-like rate with Sniper vision.' },
    { key: 'assassin', name: 'Assassin', cost: CONFIG.CHASSIS.assassin?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.assassin?.desc || 'Extended long-barrel sniper with wider field of view and higher velocity at reduced reload.' },
    { key: 'cruiser', name: 'Cruiser', cost: CONFIG.CHASSIS.cruiser?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.cruiser?.reqLevel ?? 30, desc: CONFIG.CHASSIS.cruiser?.desc || 'Dual forward inverted spawners firing fast, short-lived Swarm Drones on command (lifespan scales with Drone Health) that surge forward along their last directed heading when passive.' },
    { key: 'underseer', name: 'Underseer', cost: CONFIG.CHASSIS.underseer?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.underseer?.reqLevel ?? 30, desc: CONFIG.CHASSIS.underseer?.desc || 'Square chassis with two side spawners that deploys up to 4 starter Square Drones and converts neutral Squares into controllable drones.' },
    { key: 'spawner', name: 'Spawner', cost: CONFIG.CHASSIS.spawner?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.spawner?.reqLevel ?? 30, desc: CONFIG.CHASSIS.spawner?.desc || 'Director evolution replacing its Drone Spawner with a grooved Minion Spawner that deploys up to 4 Basic-like Minions at roughly half the Director spawn rate.' },
    { key: 'honcho', name: 'Honcho', cost: CONFIG.CHASSIS.honcho?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.honcho?.reqLevel ?? 30, desc: CONFIG.CHASSIS.honcho?.desc || 'Director evolution replacing the standard chute with a single massively enlarged front spawner that deploys up to 3 giant, high-durability super-drones with slower speed and spawn rate.' },
    { key: 'directordrive', name: 'Directordrive', cost: CONFIG.CHASSIS.directordrive?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.directordrive?.reqLevel ?? 30, desc: CONFIG.CHASSIS.directordrive?.desc || 'Director evolution bearing a centered Drive square emblem whose 6 controllable drones each mount an uncontrolled Auto Turret firing Sentry-like rounds at nearby threats.' },
    { key: 'doper', name: 'Doper', cost: CONFIG.CHASSIS.doper?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.doper?.reqLevel ?? 30, desc: CONFIG.CHASSIS.doper?.desc || 'Director evolution fitting a tapered center accelerator needle down its front spawner to launch up to 6 noticeably faster controllable drones.' },
    { key: 'overseer', name: 'Overseer', cost: CONFIG.CHASSIS.overseer?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.overseer?.desc || 'Dual side spawners deploy up to 8 controllable drones that attack or repel on command.' },
    { key: 'trapguard', name: 'Trap Guard', cost: CONFIG.CHASSIS.trapguard?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.trapguard?.reqLevel ?? 30, desc: CONFIG.CHASSIS.trapguard?.desc || 'Replaces Flank Guard rear cannons with a rear Trap launcher while keeping a front Basic cannon; both weapons fire at standard Basic and Trapper paces.' },
    { key: 'tritrapper', name: 'Tri-Trapper', cost: CONFIG.CHASSIS.tritrapper?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.tritrapper?.reqLevel ?? 30, desc: CONFIG.CHASSIS.tritrapper?.desc || 'Three 120-degree trap launchers with faster reload and nullified recoil, trading trap lifespan and damage for dense defensive walls.' },
    { key: 'twintrapper', name: 'Twin Trapper', cost: CONFIG.CHASSIS.twintrapper?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.twintrapper?.reqLevel ?? 30, desc: CONFIG.CHASSIS.twintrapper?.desc || 'Twin forward-mounted trap launchers slightly splayed outward like Bulwark\'s rear array, firing alternating streams of traps to build wide frontal walls quickly.' },
    { key: 'machinetrapper', name: 'Machine Trapper', cost: CONFIG.CHASSIS.machinetrapper?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.machinetrapper?.reqLevel ?? 30, desc: CONFIG.CHASSIS.machinetrapper?.desc || 'Flared Machine Gun barrel tipped with a wide Trapper nozzle that sprays a rapid, wide-angle scatter of compact traps to blanket contested approaches.' },
    { key: 'pen', name: 'Pen', cost: CONFIG.CHASSIS.pen?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.pen?.reqLevel ?? 30, desc: CONFIG.CHASSIS.pen?.desc || 'Trapper evolution seating a protruding Sprayer-like cylindrical cannon inside its flared trap launcher, alternating rapid support bullets with defensive traps.' },
    { key: 'mech', name: 'Mech', cost: CONFIG.CHASSIS.mech?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.mech?.reqLevel ?? 30, desc: CONFIG.CHASSIS.mech?.desc || 'Trapper evolution using a bisected launcher with a recessed neck indent to deploy 3-pointed traps crowned with autonomous Auto Turrets that track and fire on nearby threats.' },
    { key: 'hunter', name: 'Hunter', cost: CONFIG.CHASSIS.hunter?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.hunter?.desc || 'Stacked dual-barrel sniper firing a small then large bullet in rapid burst.' },
    { key: 'destroyer', name: 'Destroyer', cost: CONFIG.CHASSIS.destroyer?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.destroyer?.desc || 'Massive heavy cannon firing giant high-damage, high-recoil shells; 2-ammo Ready-Rack.' },
    { key: 'launcher', name: 'Launcher', cost: CONFIG.CHASSIS.launcher?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.launcher?.reqLevel ?? 30, desc: CONFIG.CHASSIS.launcher?.desc || 'Pounder evolution firing propelled Missiles armed with a single rear cannon whose recoil accelerates the missile forward along its path.' },
    { key: 'builder', name: 'Builder', cost: CONFIG.CHASSIS.builder?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.builder?.reqLevel ?? 30, desc: CONFIG.CHASSIS.builder?.desc || 'Pounder and Trapper evolution firing resilient concave octagonal Set Traps (Blocks) that anchor to the fired cursor position; tightly bundled blocks cling briefly before expelling outward.' },
    { key: 'gunner', name: 'Gunner', cost: CONFIG.CHASSIS.gunner?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.gunner?.desc || 'Four frontal miniguns rapidly firing streams of small, fast bullets with low recoil.' },
    { key: 'minigun', name: 'Minigun', cost: CONFIG.CHASSIS.minigun?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.minigun?.reqLevel ?? 30, desc: CONFIG.CHASSIS.minigun?.desc || 'Three equal-width stacked cannons firing in front-to-back sequence with Machine Gun fire-rate, high accuracy, and Sniper vision.' },
    { key: 'sprayer', name: 'Sprayer', cost: CONFIG.CHASSIS.sprayer?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.sprayer?.reqLevel ?? 30, desc: CONFIG.CHASSIS.sprayer?.desc || 'Machine Gun evolution adding an accurate center cylindrical cannon that fires light Gunner rounds on every second main blast.' },
    { key: 'diesel', name: 'Diesel', cost: CONFIG.CHASSIS.diesel?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.diesel?.reqLevel ?? 30, desc: CONFIG.CHASSIS.diesel?.desc || 'Machine Gun evolution with a longer, wider flared cannon firing larger rapid rounds at a faster fire rate with wider spread.' },
    { key: 'gatlinggun', name: 'Gatling Gun', cost: CONFIG.CHASSIS.gatlinggun?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.gatlinggun?.reqLevel ?? 30, desc: CONFIG.CHASSIS.gatlinggun?.desc || 'Machine Gun evolution with four rotating barrels on a trapezoidal base; hold fire to wind up the barrels before unleashing a rapid stream while turning slower.' },
    { key: 'artillery', name: 'Artillery', cost: CONFIG.CHASSIS.artillery?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.artillery?.reqLevel ?? 30, desc: CONFIG.CHASSIS.artillery?.desc || 'Shorter Pounder main cannon flanked by two angled rapid-fire side cannons that alternate shots at roughly twice the main barrel fire rate.' },
    { key: 'pz38t', name: 'Luchs', cost: CONFIG.CHASSIS.pz38t?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.pz38t?.reqLevel ?? 30, desc: CONFIG.CHASSIS.pz38t?.desc || 'Compact riveted tracked tank evolving from Jackal; rounded-front turret with commander cupola, transverse rear muffler, high-velocity main cannon, heat-managed coaxial MG, and forward bow hull auto cannon.' },
    { key: 'bt7', name: 'Strela', cost: CONFIG.CHASSIS.bt7?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.bt7?.reqLevel ?? 30, desc: CONFIG.CHASSIS.bt7?.desc || 'High-speed light tracked glass cannon evolving from Jackal; tapered Christie hull, conical turret mounting a punchy main cannon, heat-managed coaxial MG, and an automatic rear-facing turret MG built for kiting.' },
    { key: 'm3stuart', name: 'Kestrel', cost: CONFIG.CHASSIS.m3stuart?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.m3stuart?.reqLevel ?? 30, desc: CONFIG.CHASSIS.m3stuart?.desc || 'Nimble light tracked flanker evolving from Jackal; riveted boxy hull, quick-turning suspension, rapid-firing main cannon, heat-managed coaxial MG, and an automatic bow hull machine gun.' },
    { key: 'crusader', name: 'Whippet', cost: CONFIG.CHASSIS.crusader?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.crusader?.reqLevel ?? 30, desc: CONFIG.CHASSIS.crusader?.desc || 'A fast cruiser tank from the coastal workshops, built around a low hull and a wide diamond-faceted turret. It carries a long, fast-shooting main cannon paired with a steady coaxial machine gun for close defense on open roads.' },
    { key: 'hago', name: 'Itachi', cost: CONFIG.CHASSIS.hago?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.hago?.reqLevel ?? 30, desc: CONFIG.CHASSIS.hago?.desc || 'A compact tracked scout built for narrow bridges and muddy lanes. It pairs nimble treads and a light turret with a brisk main cannon and two automatic machine guns covering both the bow ahead and the rear flank.' },
    { key: 'helix', name: 'Helix', cost: CONFIG.CHASSIS.helix?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.helix?.reqLevel ?? 30, desc: CONFIG.CHASSIS.helix?.desc || 'Dual Desmos cannons firing opposing sinusoidal bullet streams that weave together in a double-helix pattern with light recoil; right-click (Alt-Fire) flips the wave.' },
    { key: 'triangle', name: 'Tri-Angle', cost: CONFIG.CHASSIS.triangle?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.triangle?.desc || 'Front main cannon paired with two angled rear propulsion thrusters for forward recoil boost.' },
    { key: 'auto3', name: 'Auto 3', cost: CONFIG.CHASSIS.auto3?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.auto3?.desc || 'Three side-mounted automatic turrets that track nearby targets and steer manually on command.' },
    { key: 'healer', name: 'Healer', cost: CONFIG.CHASSIS.healer?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.healer?.reqLevel ?? 30, desc: CONFIG.CHASSIS.healer?.desc || 'Basic evolution with a dual-stage cannon firing non-lethal healing rounds that restore friendly tanks, bullets, drones, and traps with strong recoil.' },
    { key: 'tornado', name: 'Tornado', cost: CONFIG.CHASSIS.tornado?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.tornado?.reqLevel ?? 30, desc: CONFIG.CHASSIS.tornado?.desc || 'Whirlwind Tier 3 evolution with a larger spinning square core deploying 4 larger, heavier orbiting satellites.' },
    { key: 'hurricane', name: 'Hurricane', cost: CONFIG.CHASSIS.hurricane?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.hurricane?.reqLevel ?? 30, desc: CONFIG.CHASSIS.hurricane?.desc || 'Whirlwind Tier 3 evolution with a spinning octagon core deploying 8 slightly smaller orbiting satellites.' },
    { key: 'hexawhirl', name: 'Hexa Whirl', cost: CONFIG.CHASSIS.hexawhirl?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.hexawhirl?.reqLevel ?? 30, desc: CONFIG.CHASSIS.hexawhirl?.desc || 'Whirlwind and Hexa Tank hybrid pairing six equidistant alternating cannons with a spinning center square that maintains 3 orbiting satellites.' },
    { key: 'munition', name: 'Munition', cost: CONFIG.CHASSIS.munition?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.munition?.reqLevel ?? 30, desc: CONFIG.CHASSIS.munition?.desc || 'Whirlwind and Artillery hybrid combining a heavy Pounder cannon flanked by two angled rapid-fire side barrels with 4 orbiting satellites.' },
    { key: 'whirl3', name: 'Whirl-3', cost: CONFIG.CHASSIS.whirl3?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.whirl3?.reqLevel ?? 30, desc: CONFIG.CHASSIS.whirl3?.desc || 'Auto 3 Whirl evolution mounting three side automatic turrets around an auto-spinning hull alongside 4 orbiting satellites.' },
    { key: 'whirlguard', name: 'Whirl Guard', cost: CONFIG.CHASSIS.whirlguard?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.whirlguard?.reqLevel ?? 30, desc: CONFIG.CHASSIS.whirlguard?.desc || 'Whirlwind and Trap Guard hybrid pairing a forward Basic cannon and a rear Trap launcher with 4 orbiting satellites.' },
    { key: 'prophet', name: 'Prophet', cost: CONFIG.CHASSIS.prophet?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.prophet?.reqLevel ?? 30, desc: CONFIG.CHASSIS.prophet?.desc || 'Square Necromancer-Whirlwind hybrid maintaining 4 orbiting Square Satellites alongside controllable Square Drones.' },
    { key: 'vortex', name: 'Vortex', cost: CONFIG.CHASSIS.vortex?.shopCost ?? 4500, reqLvl: CONFIG.CHASSIS.vortex?.reqLevel ?? 30, desc: CONFIG.CHASSIS.vortex?.desc || 'Whirlwind and Launcher hybrid pairing a stepped missile cannon firing thruster-propelled Missiles with 4 orbiting satellites.' },
    { key: 'smasher', name: 'Smasher', cost: CONFIG.CHASSIS.smasher?.shopCost ?? 4500, reqLvl: 30, desc: CONFIG.CHASSIS.smasher?.desc || 'Heavy ramming chassis with spinning hexagonal armor.' },
    { key: 'vickers', name: 'Jackal', cost: CONFIG.CHASSIS.vickers?.shopCost ?? 1500, reqLvl: CONFIG.CHASSIS.vickers?.reqLevel ?? 15, desc: CONFIG.CHASSIS.vickers?.desc || 'A light tracked tank evolving from Basic Tank with a riveted hull, independent hull steering, rotating turret with rear bustle, offset main cannon, and heat-managed coaxial MG.' },
    { key: 'director', name: 'Director', cost: CONFIG.CHASSIS.director?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.director?.desc || 'Single shorter front spawner deploying up to 6 controllable drones with higher durability, slower reload, reduced movement speed, and slightly wider vision.' },
    { key: 'trapper', name: 'Trapper', cost: CONFIG.CHASSIS.trapper?.shopCost ?? 1500, reqLvl: CONFIG.CHASSIS.trapper?.reqLevel ?? 15, desc: CONFIG.CHASSIS.trapper?.desc || 'Launches high-penetration traps that stop in place to form a protective wall; 5-ammo Ready-Rack.' },
    { key: 'sniper', name: 'Sniper', cost: CONFIG.CHASSIS.sniper?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.sniper?.desc || 'High-velocity long barrel cannon with wide vision.' },
    { key: 'machinegun', name: 'Machine Gun', cost: CONFIG.CHASSIS.machinegun?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.machinegun?.desc || 'Rapid spread-cone spray cannon with high fire-rate.' },
    { key: 'pounder', name: 'Pounder', cost: CONFIG.CHASSIS.pounder?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.pounder?.desc || 'Wide heavy cannon firing larger, high-damage, high-penetration shells with reduced bullet speed, stronger recoil, and slower reload.' },
    { key: 'desmos', name: 'Desmos', cost: CONFIG.CHASSIS.desmos?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.desmos?.desc || 'Socketed cannon firing pinpoint bullets along a sinusoidal wave trajectory whose wavelength scales with target distance; right-click (Alt-Fire) flips the wave.' },
    { key: 'whirlwind', name: 'Whirlwind', cost: CONFIG.CHASSIS.whirlwind?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.whirlwind?.desc || 'Circular hull with a spinning center hexagon that deploys 6 orbiting satellites. Hold Left Click to expand their orbit farther out and Right Click to pull them closer.' },
    { key: 'twin', name: 'Twin', cost: CONFIG.CHASSIS.twin?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.twin?.desc || 'Dual-barrel chassis with high cyclic rate-of-fire.' },
    { key: 'flank', name: 'Flank Guard', cost: CONFIG.CHASSIS.flank?.shopCost ?? 1500, reqLvl: 15, desc: CONFIG.CHASSIS.flank?.desc || 'Three evenly spaced cannons firing in a 120-degree triangle for balanced omnidirectional defense.' },
    { key: 'basic', name: 'Basic Tank', cost: CONFIG.CHASSIS.basic?.shopCost ?? 0, reqLvl: 1, desc: CONFIG.CHASSIS.basic?.desc || 'Reliable all-around starter chassis with standard cannon.' }
  ];

  // Auto-register any combined/new chassis added to CONFIG.CHASSIS (e.g. via player.hybrid.config.js)
  const listedKeys = new Set(rawTanks.map(t => t.key));
  for (const [key, cfg] of Object.entries(CONFIG.CHASSIS || {})) {
    if (!cfg || cfg.isCustomTank || listedKeys.has(key)) continue;
    rawTanks.unshift({
      key,
      name: cfg.name || key,
      cost: cfg.shopCost ?? 11000,
      reqLvl: cfg.reqLevel ?? 45,
      desc: typeof cfg.desc === 'string' ? cfg.desc.trim() : ''
    });
    listedKeys.add(key);
  }

  // Append player's Personal Armory custom tanks
  const customTankDocs = ui.storage?.getCustomTanks ? ui.storage.getCustomTanks() : [];
  for (let i = customTankDocs.length - 1; i >= 0; i--) {
    const doc = customTankDocs[i];
    const customKey = CONFIG.CHASSIS[doc.id]?.isCustomTank
      ? doc.id
      : (CONFIG.CHASSIS[`custom_${doc.id}`]?.isCustomTank ? `custom_${doc.id}` : doc.id);
    const cfg = CONFIG.CHASSIS[customKey];
    if (!cfg) continue;
    rawTanks.unshift({
      key: customKey,
      name: cfg.name || doc.name || 'Custom Tank',
      cost: 0,
      reqLvl: cfg.reqLevel || 1,
      desc: typeof cfg.desc === 'string' ? cfg.desc.trim() : (typeof doc.description === 'string' ? doc.description.trim() : ''),
      isCustom: true
    });
  }

  const tanks = rawTanks.map(t => {
    const cfgTier = CONFIG.CHASSIS[t.key]?.tier;
    return {
      ...t,
      tier: t.isCustom
        ? Math.max(1, Math.min(6, (typeof cfgTier === 'number' ? cfgTier + 1 : 1)))
        : (typeof cfgTier === 'number' ? cfgTier + 1 : getTankTierByPrice(t.cost))
    };
  });

  // Build bidirectional parent <-> child graph from CONFIG.CHASSIS.upgradesFrom
  const byKey = new Map(tanks.map(t => [t.key, t]));
  const parentsOf = new Map();
  const childrenOf = new Map();
  tanks.forEach(t => {
    parentsOf.set(t.key, []);
    childrenOf.set(t.key, []);
  });
  tanks.forEach(t => {
    const rawParents = CONFIG.CHASSIS[t.key]?.upgradesFrom;
    if (!Array.isArray(rawParents)) return;
    const validParents = [];
    rawParents.forEach(parentKey => {
      if (byKey.has(parentKey) && !validParents.includes(parentKey)) {
        validParents.push(parentKey);
        childrenOf.get(parentKey).push(t.key);
      }
    });
    parentsOf.set(t.key, validParents);
  });

  const findShortestTrail = (targetKey, preferredTrail = []) => {
    if (!byKey.has(targetKey) || targetKey === 'basic') return ['basic'];

    const existingIdx = preferredTrail.indexOf(targetKey);
    if (existingIdx !== -1) {
      return preferredTrail.slice(0, existingIdx + 1);
    }

    const tailKey = preferredTrail[preferredTrail.length - 1];
    if (tailKey && (childrenOf.get(tailKey) || []).includes(targetKey)) {
      return [...preferredTrail, targetKey];
    }

    const queue = [['basic']];
    const seen = new Set(['basic']);
    while (queue.length > 0) {
      const path = queue.shift();
      const node = path[path.length - 1];
      const nextKeys = childrenOf.get(node) || [];
      for (const nextKey of nextKeys) {
        const nextPath = [...path, nextKey];
        if (nextKey === targetKey) {
          return nextPath;
        }
        if (!seen.has(nextKey)) {
          seen.add(nextKey);
          queue.push(nextPath);
        }
      }
    }

    const fallbackParent = (parentsOf.get(targetKey) || [])[0];
    if (fallbackParent && fallbackParent !== 'basic') {
      return ['basic', fallbackParent, targetKey];
    }
    return ['basic', targetKey];
  };

  const sanitizeTrail = (rawTrail) => {
    if (!Array.isArray(rawTrail) || rawTrail.length === 0 || rawTrail[0] !== 'basic') {
      return ['basic'];
    }
    const clean = ['basic'];
    for (let i = 1; i < rawTrail.length; i++) {
      const prev = clean[clean.length - 1];
      const step = rawTrail[i];
      if (byKey.has(step) && (childrenOf.get(prev) || []).includes(step)) {
        clean.push(step);
      } else {
        break;
      }
    }
    return clean;
  };

  ui.shopTankSearch = ui.shopTankSearch || '';
  const validStatuses = new Set(['all', 'buyable', 'locked', 'owned']);
  ui.shopTankStatus = validStatuses.has(ui.shopTankStatus) ? ui.shopTankStatus : 'all';
  const validTiers = new Set(['all', '1', '2', '3', '4', '5', '6']);
  ui.shopTankTier = validTiers.has(String(ui.shopTankTier || 'all')) ? String(ui.shopTankTier || 'all') : 'all';
  ui.shopTankTrail = sanitizeTrail(ui.shopTankTrail);

  const controlsSection = document.createElement('div');
  controlsSection.className = 'falo-shop-section';
  controlsSection.style.setProperty('--section-idx', '0');
  controlsSection.innerHTML = `
    <div class="falo-section-header">
      <div class="falo-section-title">TANK HANGAR</div>
      <div class="falo-filter-sort-bar">
        <div class="falo-shop-search-wrap">
          ${SEARCH_ICON_SVG}
          <input
            id="falo-tank-search"
            class="falo-shop-search-input"
            type="search"
            placeholder="Search tanks or parents..."
            aria-label="Search tanks"
            autocomplete="off"
            spellcheck="false"
            value="${escapeHtml(ui.shopTankSearch)}"
          />
          <button
            type="button"
            class="falo-shop-search-clear ${ui.shopTankSearch ? '' : 'hidden'}"
            aria-label="Clear tank search"
            title="Clear"
          >✕</button>
        </div>
        <div class="falo-status-filter-bar" role="tablist" aria-label="Tank Ownership Filter">
          <button type="button" role="tab" class="falo-status-filter-btn ${ui.shopTankStatus === 'all' ? 'active' : ''}" data-status="all" aria-selected="${ui.shopTankStatus === 'all'}">
            <span>All</span>
            <span class="falo-status-count" data-count-for="all">0</span>
          </button>
          <button type="button" role="tab" class="falo-status-filter-btn ${ui.shopTankStatus === 'buyable' ? 'active' : ''}" data-status="buyable" aria-selected="${ui.shopTankStatus === 'buyable'}">
            <span>Buyable</span>
            <span class="falo-status-count" data-count-for="buyable">0</span>
          </button>
          <button type="button" role="tab" class="falo-status-filter-btn ${ui.shopTankStatus === 'locked' ? 'active' : ''}" data-status="locked" aria-selected="${ui.shopTankStatus === 'locked'}">
            <span>Locked</span>
            <span class="falo-status-count" data-count-for="locked">0</span>
          </button>
          <button type="button" role="tab" class="falo-status-filter-btn ${ui.shopTankStatus === 'owned' ? 'active' : ''}" data-status="owned" aria-selected="${ui.shopTankStatus === 'owned'}">
            <span>Owned</span>
            <span class="falo-status-count" data-count-for="owned">0</span>
          </button>
        </div>
        <div class="falo-tier-filter-bar falo-tank-tier-filter-bar" role="tablist" aria-label="Tank Tier Filter">
          <button type="button" role="tab" class="falo-tier-filter-btn ${ui.shopTankTier === 'all' ? 'active' : ''}" data-tier="all" aria-selected="${ui.shopTankTier === 'all'}" title="All Tiers">ALL TIERS</button>
          <button type="button" role="tab" class="falo-tier-filter-btn tier-1 ${ui.shopTankTier === '1' ? 'active' : ''}" data-tier="1" aria-selected="${ui.shopTankTier === '1'}" title="Tier 1 Tanks">T1</button>
          <button type="button" role="tab" class="falo-tier-filter-btn tier-2 ${ui.shopTankTier === '2' ? 'active' : ''}" data-tier="2" aria-selected="${ui.shopTankTier === '2'}" title="Tier 2 Tanks">T2</button>
          <button type="button" role="tab" class="falo-tier-filter-btn tier-3 ${ui.shopTankTier === '3' ? 'active' : ''}" data-tier="3" aria-selected="${ui.shopTankTier === '3'}" title="Tier 3 Tanks">T3</button>
          <button type="button" role="tab" class="falo-tier-filter-btn tier-4 ${ui.shopTankTier === '4' ? 'active' : ''}" data-tier="4" aria-selected="${ui.shopTankTier === '4'}" title="Tier 4 Tanks">T4</button>
          <button type="button" role="tab" class="falo-tier-filter-btn tier-5 ${ui.shopTankTier === '5' ? 'active' : ''}" data-tier="5" aria-selected="${ui.shopTankTier === '5'}" title="Tier 5 Tanks">T5</button>
          <button type="button" role="tab" class="falo-tier-filter-btn tier-6 ${ui.shopTankTier === '6' ? 'active' : ''}" data-tier="6" aria-selected="${ui.shopTankTier === '6'}" title="Tier 6 Tanks">T6</button>
        </div>
      </div>
    </div>
  `;

  const sortDropdown = createCustomSelect({
    id: 'falo-shop-sort-select',
    ariaLabel: 'Sort tanks',
    value: ui.shopSort || 'featured',
    options: [
      { value: 'featured', label: 'Default' },
      { value: 'price-low', label: 'Price: Low to High' },
      { value: 'price-high', label: 'Price: High to Low' },
      { value: 'name', label: 'Alphabetical' }
    ],
    onChange: (nextVal) => {
      ui.shopSort = nextVal;
      renderTankResults({ updatePreview: false });
    }
  });
  controlsSection.querySelector('.falo-filter-sort-bar').appendChild(sortDropdown);

  container.appendChild(controlsSection);

  const resultsContainer = document.createElement('div');
  resultsContainer.id = 'falo-tanks-results';
  resultsContainer.className = 'falo-tanks-results';
  container.appendChild(resultsContainer);

  const searchInput = controlsSection.querySelector('#falo-tank-search');
  const clearBtn = controlsSection.querySelector('.falo-shop-search-clear');
  const statusButtons = controlsSection.querySelectorAll('.falo-status-filter-btn');
  const tierButtons = controlsSection.querySelectorAll('.falo-tank-tier-filter-bar .falo-tier-filter-btn');

  const tierMeta = [
    { tier: 1, title: 'TIER 1 TANKS', priceTag: 'FREE' },
    { tier: 2, title: 'TIER 2 TANKS', priceTag: '500 COINS' },
    { tier: 3, title: 'TIER 3 TANKS', priceTag: '1,000 COINS' },
    { tier: 4, title: 'TIER 4 TANKS', priceTag: '1,500 COINS' },
    { tier: 5, title: 'TIER 5 TANKS', priceTag: '2,000 COINS' },
    { tier: 6, title: 'TIER 6 TANKS', priceTag: '2,500 COINS' }
  ];

  const getLineageForTank = (tankKey) => ({
    parents: (parentsOf.get(tankKey) || []).map(k => byKey.get(k)).filter(Boolean),
    children: (childrenOf.get(tankKey) || []).map(k => byKey.get(k)).filter(Boolean)
  });

  const syncFilterControlsUI = () => {
    if (searchInput && searchInput.value !== (ui.shopTankSearch || '')) {
      searchInput.value = ui.shopTankSearch || '';
    }
    clearBtn?.classList.toggle('hidden', !(ui.shopTankSearch || ''));
    statusButtons.forEach(btn => {
      const isMatch = btn.dataset.status === ui.shopTankStatus;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    tierButtons.forEach(btn => {
      const isMatch = btn.dataset.tier === ui.shopTankTier;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
  };

  let renderTankResults = () => {};

  const scrollCatalogTop = () => {
    const controller = ensureShopController(ui);
    if (controller.catalogPane) {
      controller.catalogPane.scrollTop = 0;
      controller.syncScrollPivot();
      controller.syncSlantedScrollbar();
    }
  };

  const drillToTank = (targetKey, { selectKey = targetKey, animate = true } = {}) => {
    if (!byKey.has(targetKey)) return;
    ui.shopTankStatus = 'all';
    ui.shopTankTier = 'all';
    ui.shopTankSearch = '';
    ui.shopTankTrail = sanitizeTrail(findShortestTrail(targetKey, ui.shopTankTrail));
    if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
    ui.selectedShopItemByTab.tanks = selectKey;
    syncFilterControlsUI();
    renderTankResults({ updatePreview: true, animate });
    scrollCatalogTop();
  };

  const handleLineageSelect = (targetKey, relation, fromKey) => {
    if (!byKey.has(targetKey)) return;
    const targetChildren = childrenOf.get(targetKey) || [];
    let nextParentKey = targetKey;

    if (targetChildren.length === 0) {
      const targetParents = parentsOf.get(targetKey) || [];
      if (fromKey && targetParents.includes(fromKey)) {
        nextParentKey = fromKey;
      } else {
        nextParentKey = targetParents[0] || 'basic';
      }
    }

    ui.shopTankStatus = 'all';
    ui.shopTankTier = 'all';
    ui.shopTankSearch = '';
    ui.shopTankTrail = sanitizeTrail(findShortestTrail(nextParentKey, ui.shopTankTrail));
    if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
    ui.selectedShopItemByTab.tanks = targetKey;
    syncFilterControlsUI();
    renderTankResults({ updatePreview: true, animate: true });

    const activeEl = resultsContainer.querySelector('.is-preview-active');
    if (activeEl) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      activeEl.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    } else {
      scrollCatalogTop();
    }
  };

  const buildPreviewPayload = (tank, lineage) => {
    const isUnlocked = unlocked.includes(tank.key);
    const canAfford = coins >= tank.cost;
    const tierNum = tank.tier || getTankTierByPrice(tank.cost);
    const tierLabel = `Tier ${tierNum}`;
    const accountLevel = ui.storage?.getAccountLevel?.() || 1;
    const reqAccountLevel = getTankRequiredAccountLevel(tank.key, tierNum, tank.cost, CONFIG.CHASSIS[tank.key]);
    const isLevelLocked = !isUnlocked && accountLevel < reqAccountLevel;
    const parentSummary = lineage.parents.length > 0
      ? `From ${lineage.parents.map(p => p.name).join(' / ')}`
      : '';
    const levelReqMeta = (!isUnlocked && reqAccountLevel > 1)
      ? `Requires Account Lv ${reqAccountLevel}`
      : '';

    const isCustomTank = Boolean(tank.isCustom || CONFIG.CHASSIS[tank.key]?.isCustomTank || CONFIG.CHASSIS[tank.key]?.isCustom);
    const handleTankAction = () => {
      if (isCustomTank || isUnlocked) return;
      if (isLevelLocked) {
        ui.showToast(`REACH ACCOUNT LEVEL ${reqAccountLevel} TO UNLOCK ${tank.name.toUpperCase()}`);
        return;
      }
      if (canAfford) {
        if (ui.storage.unlockChassis(tank.key, tank.cost, reqAccountLevel)) {
          ui.showToast(`UNLOCKED ${tank.name.toUpperCase()} FOR IN-GAME EVOLUTIONS!`);
          if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
          ui.selectedShopItemByTab.tanks = tank.key;
          renderShopContent(ui);
        }
      } else {
        ui.showToast(`NEED ${(tank.cost - coins).toLocaleString()} MORE COINS`);
      }
    };

    return {
      kind: 'tank',
      key: tank.key,
      name: tank.name,
      metaText: [
        isCustomTank ? 'Personal Armory' : null,
        tierLabel,
        parentSummary,
        `Evolves at Level ${tank.reqLvl || 1}`,
        levelReqMeta
      ].filter(Boolean).join(' · '),
      desc: tank.desc,
      dossier: isCustomTank ? null : (CONFIG.CHASSIS[tank.key]?.dossier || null),
      color: playerPaintColor,
      stroke: playerPaintStroke,
      isCustomTank,
      hideActionBtn: isCustomTank,
      btnClass: isUnlocked ? 'unlocked' : ((isLevelLocked || !canAfford) ? 'disabled' : ''),
      btnHtml: isUnlocked
        ? 'UNLOCKED'
        : isLevelLocked
          ? `LOCKED · LVL ${reqAccountLevel}`
          : (tank.cost === 0 ? 'UNLOCK FREE' : `BUY <span class="falo-coin-icon"></span>${tank.cost.toLocaleString()}`),
      btnDisabled: isUnlocked,
      lineage,
      onSelectLineage: (targetKey, relation) => handleLineageSelect(targetKey, relation, tank.key),
      onAction: isCustomTank ? null : handleTankAction
    };
  };

  renderTankResults = ({ updatePreview = false, animate = false } = {}) => {
    const controller = ensureShopController(ui);
    controller.clearVirtualGrids();
    resultsContainer.innerHTML = '';

    const rawQuery = (ui.shopTankSearch || '').trim();
    const query = rawQuery.toLowerCase();
    const currentStatus = ui.shopTankStatus || 'all';
    const currentTier = ui.shopTankTier || 'all';
    const currentTierNum = currentTier === 'all' ? null : Number(currentTier);
    const savedKey = ui.selectedShopItemByTab?.tanks;

    // Update live counts across status tabs based on current search query and tier filter
    const queryMatchedTanks = tanks.filter(t => {
      if (currentTierNum !== null && t.tier !== currentTierNum) return false;
      if (!query) return true;
      const lineage = getLineageForTank(t.key);
      return (
        t.name.toLowerCase().includes(query) ||
        t.desc.toLowerCase().includes(query) ||
        t.key.toLowerCase().includes(query) ||
        `tier ${t.tier}`.includes(query) ||
        lineage.parents.some(p => p.name.toLowerCase().includes(query))
      );
    });

    const accountLevelForFilter = ui.storage?.getAccountLevel?.() || 1;
    const isTankBuyableNow = (t) => {
      if (coins < t.cost) return false;
      const reqLvl = getTankRequiredAccountLevel(
        t.key,
        t.tier || getTankTierByPrice(t.cost),
        t.cost,
        CONFIG.CHASSIS[t.key]
      );
      return accountLevelForFilter >= reqLvl;
    };
    const statusCounts = {
      all: queryMatchedTanks.length,
      buyable: 0,
      locked: 0,
      owned: 0
    };
    queryMatchedTanks.forEach(t => {
      const isOwned = unlocked.includes(t.key);
      if (isOwned) {
        statusCounts.owned += 1;
      } else {
        statusCounts.locked += 1;
        if (isTankBuyableNow(t)) {
          statusCounts.buyable += 1;
        }
      }
    });
    controlsSection.querySelectorAll('[data-count-for]').forEach(el => {
      const k = el.getAttribute('data-count-for');
      if (k in statusCounts) {
        el.textContent = String(statusCounts[k]);
      }
    });

    let fallbackSelectFn = null;
    let matchedSelectFn = null;

    const buildTankCard = (tank, { showParentHint = false } = {}) => {
      const lineage = getLineageForTank(tank.key);
      const card = createTankCard(ui, tank, coins, unlocked, playerPaintColor, playerPaintStroke, {
        lineage,
        previewData: buildPreviewPayload(tank, lineage),
        showParentHint,
        onDrill: (targetKey) => drillToTank(targetKey, { selectKey: targetKey, animate: true })
      });
      const activeTankKey = ui.selectedShopItemByTab?.tanks;
      if (activeTankKey && tank.key === activeTankKey) {
        card.classList.add('is-preview-active');
      }
      return card;
    };

    const selectTankPreviewDirect = (tank) => ({ animate: anim = true } = {}) => {
      const lineage = getLineageForTank(tank.key);
      const previewData = buildPreviewPayload(tank, lineage);
      if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
      ui.selectedShopItemByTab.tanks = tank.key;
      const shopContainer = document.getElementById('shop-content-grid');
      shopContainer?.querySelectorAll('.is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
      const mountedCard = resultsContainer.querySelector(`[data-tank-key="${tank.key}"]`);
      if (mountedCard) mountedCard.classList.add('is-preview-active');
      controller.setPreviewItem(previewData, { animate: anim });
    };

    const appendTankCard = (gridEl, tank, { showParentHint = false } = {}) => {
      const card = buildTankCard(tank, { showParentHint });
      gridEl.appendChild(card);
      if (!fallbackSelectFn && card._selectForPreview) fallbackSelectFn = card._selectForPreview;
      if (savedKey && tank.key === savedKey && card._selectForPreview) matchedSelectFn = card._selectForPreview;
    };

    const registerVirtualizedTankGrid = (gridEl, list, { showParentHint = false } = {}) => {
      if (list.length === 0) return;
      if (!fallbackSelectFn) {
        fallbackSelectFn = selectTankPreviewDirect(list[0]);
      }
      if (!matchedSelectFn && savedKey) {
        const hit = list.find(t => t.key === savedKey);
        if (hit) matchedSelectFn = selectTankPreviewDirect(hit);
      }
      controller.registerVirtualGrid({
        gridEl,
        items: list,
        preferSecondSample: showParentHint,
        createCard: (tank) => buildTankCard(tank, { showParentHint }),
        syncCardState: (card, tank) => {
          card.classList.toggle('is-preview-active', ui.selectedShopItemByTab?.tanks === tank.key);
        }
      });
    };

    const isFlatMode = Boolean(query) || currentStatus !== 'all' || currentTierNum !== null;

    if (!isFlatMode) {
      // Interactive Evolution Drill-Down Mode
      ui.shopTankTrail = sanitizeTrail(ui.shopTankTrail);
      const trail = ui.shopTankTrail;
      const parentKey = trail[trail.length - 1] || 'basic';
      const parentTank = byKey.get(parentKey) || byKey.get('basic');
      const parentLineage = getLineageForTank(parentTank.key);
      const directChildren = [...parentLineage.children];
      sortShopItems(directChildren, ui.shopSort);

      const drillSection = document.createElement('div');
      drillSection.className = 'falo-shop-section falo-drill-section';
      drillSection.style.setProperty('--section-idx', '1');

      // Breadcrumb navigation
      const breadcrumbNav = document.createElement('nav');
      breadcrumbNav.className = 'falo-evo-breadcrumb';
      breadcrumbNav.setAttribute('aria-label', 'Evolution path');

      if (trail.length > 1) {
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'falo-evo-back-btn';
        backBtn.innerHTML = `<span aria-hidden="true">‹</span><span>Back</span>`;
        backBtn.addEventListener('click', () => {
          const prevTrail = trail.slice(0, -1);
          const prevKey = prevTrail[prevTrail.length - 1] || 'basic';
          ui.shopTankTrail = prevTrail;
          if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
          ui.selectedShopItemByTab.tanks = prevKey;
          renderTankResults({ updatePreview: true, animate: true });
        });
        breadcrumbNav.appendChild(backBtn);
      }

      const crumbList = document.createElement('div');
      crumbList.className = 'falo-evo-crumb-list';
      trail.forEach((crumbKey, idx) => {
        const crumbTank = byKey.get(crumbKey);
        if (!crumbTank) return;
        if (idx > 0) {
          const sep = document.createElement('span');
          sep.className = 'falo-evo-crumb-sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '›';
          crumbList.appendChild(sep);
        }
        const isCurrent = idx === trail.length - 1;
        const crumbBtn = document.createElement('button');
        crumbBtn.type = 'button';
        crumbBtn.className = `falo-evo-crumb-btn ${isCurrent ? 'is-current' : ''}`;
        if (isCurrent) {
          crumbBtn.setAttribute('aria-current', 'step');
        }
        crumbBtn.textContent = crumbTank.name;
        crumbBtn.addEventListener('click', () => {
          ui.shopTankTrail = trail.slice(0, idx + 1);
          if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
          ui.selectedShopItemByTab.tanks = crumbKey;
          renderTankResults({ updatePreview: true, animate: true });
        });
        crumbList.appendChild(crumbBtn);
      });
      breadcrumbNav.appendChild(crumbList);
      drillSection.appendChild(breadcrumbNav);

      // Focused Parent Header Card
      const parentIsOwned = unlocked.includes(parentTank.key);
      const parentCanAfford = coins >= parentTank.cost;
      const parentAccountLevel = ui.storage?.getAccountLevel?.() || 1;
      const parentReqLevel = getTankRequiredAccountLevel(
        parentTank.key,
        parentTank.tier || getTankTierByPrice(parentTank.cost),
        parentTank.cost,
        CONFIG.CHASSIS[parentTank.key]
      );
      const parentIsLevelLocked = !parentIsOwned && parentAccountLevel < parentReqLevel;
      const parentCard = document.createElement('div');
      parentCard.className = 'falo-drill-parent-card';
      if (parentIsOwned) parentCard.classList.add('is-unlocked');
      if (parentIsLevelLocked) parentCard.classList.add('is-level-locked');
      if (savedKey && savedKey === parentTank.key) parentCard.classList.add('is-preview-active');

      const childCountLabel = `${directChildren.length} direct ${directChildren.length === 1 ? 'evolution' : 'evolutions'}`;
      parentCard.innerHTML = `
        <div class="falo-drill-parent-preview">
          ${generateTankSvg(parentTank.key, playerPaintColor, playerPaintStroke, 68)}
        </div>
        <div class="falo-drill-parent-body">
          <div class="falo-drill-parent-top">
            <span class="falo-drill-parent-name">${escapeHtml(parentTank.name)}</span>
            <span class="falo-drill-parent-meta">Tier ${parentTank.tier} · Lv ${parentTank.reqLvl || 1} · ${childCountLabel}</span>
          </div>
          <div class="falo-drill-parent-desc">${escapeHtml(CONFIG.CHASSIS[parentTank.key]?.shortDesc || parentTank.desc)}</div>
        </div>
        <div class="falo-drill-parent-status">
          ${parentIsOwned
            ? `<span class="falo-card-status-label is-unlocked">UNLOCKED</span>`
            : parentIsLevelLocked
              ? `<span class="falo-card-status-label is-level-locked">LVL ${parentReqLevel} REQ</span>`
              : `<span class="falo-card-status-label is-price ${parentCanAfford ? '' : 'is-unaffordable'}">
                  ${parentTank.cost === 0 ? 'FREE' : `<span class="falo-coin-icon"></span>${parentTank.cost.toLocaleString()}`}
                 </span>`
          }
        </div>
      `;

      const parentPreviewData = buildPreviewPayload(parentTank, parentLineage);
      const selectParentFn = attachCardDynamicInteractions(ui, parentCard, parentPreviewData);
      parentCard._selectForPreview = selectParentFn;
      if (!fallbackSelectFn) fallbackSelectFn = selectParentFn;
      if (savedKey && savedKey === parentTank.key) matchedSelectFn = selectParentFn;
      drillSection.appendChild(parentCard);

      // Direct Evolutions Header + Grid
      const childrenHeader = document.createElement('div');
      childrenHeader.className = 'falo-section-header falo-drill-children-header';
      childrenHeader.innerHTML = `
        <div class="falo-section-title-wrap">
          <div class="falo-section-title">DIRECT EVOLUTIONS</div>
          <div class="falo-ends-in-tag">${directChildren.length} ${directChildren.length === 1 ? 'OPTION' : 'OPTIONS'}</div>
        </div>
      `;
      drillSection.appendChild(childrenHeader);

      if (directChildren.length > 0) {
        const grid = document.createElement('div');
        grid.className = 'falo-items-grid';
        directChildren.forEach(childTank => appendTankCard(grid, childTank, { showParentHint: false }));
        drillSection.appendChild(grid);
      } else {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'falo-shop-empty-state';
        emptyEl.textContent = `${parentTank.name} is a final evolution with no further upgrades.`;
        drillSection.appendChild(emptyEl);
      }

      resultsContainer.appendChild(drillSection);
    } else {
      // Filtered Flat Mode (Search or Buyable / Locked / Owned)
      const filteredTanks = queryMatchedTanks.filter(t => {
        const isOwned = unlocked.includes(t.key);
        if (currentStatus === 'owned') return isOwned;
        if (currentStatus === 'locked') return !isOwned;
        if (currentStatus === 'buyable') return !isOwned && isTankBuyableNow(t);
        return true;
      });

      const distinctTiers = new Set(filteredTanks.map(t => t.tier));
      const useTierGroups = ui.shopSort === 'featured' && distinctTiers.size > 1 && filteredTanks.length > 8;

      if (filteredTanks.length === 0) {
        const emptySection = document.createElement('div');
        emptySection.className = 'falo-shop-section';
        emptySection.style.setProperty('--section-idx', '1');
        const emptyEl = document.createElement('div');
        emptyEl.className = 'falo-shop-empty-state';
        const tierPhrase = currentTierNum !== null ? `Tier ${currentTierNum} ` : '';
        if (rawQuery) {
          emptyEl.textContent = currentStatus === 'all'
            ? `No ${tierPhrase}tanks matching "${rawQuery}".`
            : `No ${currentStatus} ${tierPhrase}tanks matching "${rawQuery}".`;
        } else if (currentStatus === 'buyable') {
          emptyEl.textContent = currentTierNum !== null
            ? `No locked Tier ${currentTierNum} tanks match your current Account Level and coins.`
            : 'No locked tanks match your current Account Level and coins.';
        } else if (currentStatus === 'locked') {
          emptyEl.textContent = currentTierNum !== null
            ? `Every Tier ${currentTierNum} tank chassis is already unlocked.`
            : 'Every tank chassis is already unlocked.';
        } else if (currentStatus === 'owned') {
          emptyEl.textContent = currentTierNum !== null
            ? `No Tier ${currentTierNum} tanks are owned yet.`
            : 'No owned tanks found.';
        } else {
          emptyEl.textContent = currentTierNum !== null
            ? `No Tier ${currentTierNum} tanks found.`
            : 'No tanks found.';
        }
        emptySection.appendChild(emptyEl);
        resultsContainer.appendChild(emptySection);
      } else if (useTierGroups) {
        let sectionIdx = 1;
        tierMeta.forEach(meta => {
          const tierTanks = filteredTanks.filter(t => t.tier === meta.tier);
          if (tierTanks.length === 0) return;

          sortShopItems(tierTanks, ui.shopSort);
          const tierSection = document.createElement('div');
          tierSection.className = 'falo-shop-section';
          tierSection.style.setProperty('--section-idx', String(sectionIdx++));
          tierSection.innerHTML = `
            <div class="falo-section-header">
              <div class="falo-section-title-wrap">
                <div class="falo-section-title">${meta.title}</div>
                <div class="falo-ends-in-tag">${tierTanks.length} ${tierTanks.length === 1 ? 'TANK' : 'TANKS'} · ${meta.priceTag}</div>
              </div>
            </div>
          `;
          const grid = document.createElement('div');
          grid.className = 'falo-items-grid';
          tierSection.appendChild(grid);
          resultsContainer.appendChild(tierSection);
          registerVirtualizedTankGrid(grid, tierTanks, { showParentHint: true });
        });
      } else {
        sortShopItems(filteredTanks, ui.shopSort);
        const statusTitleMap = {
          all: rawQuery ? 'SEARCH RESULTS' : 'MATCHING TANKS',
          buyable: 'AFFORDABLE TANKS',
          locked: 'LOCKED TANKS',
          owned: 'OWNED TANKS'
        };
        const matchedTierMeta = currentTierNum !== null
          ? tierMeta.find(m => m.tier === currentTierNum)
          : null;
        let flatTitle = statusTitleMap[currentStatus] || 'MATCHING TANKS';
        let flatTag = `${filteredTanks.length} ${filteredTanks.length === 1 ? 'TANK' : 'TANKS'}`;
        if (matchedTierMeta) {
          if (currentStatus === 'all' && !rawQuery) {
            flatTitle = matchedTierMeta.title;
            flatTag = `${flatTag} · ${matchedTierMeta.priceTag}`;
          } else {
            flatTitle = `TIER ${currentTierNum} · ${flatTitle}`;
          }
        }
        const flatSection = document.createElement('div');
        flatSection.className = 'falo-shop-section';
        flatSection.style.setProperty('--section-idx', '1');
        flatSection.innerHTML = `
          <div class="falo-section-header">
            <div class="falo-section-title-wrap">
              <div class="falo-section-title">${flatTitle}</div>
              <div class="falo-ends-in-tag">${flatTag}</div>
            </div>
          </div>
        `;
        const grid = document.createElement('div');
        grid.className = 'falo-items-grid';
        flatSection.appendChild(grid);
        resultsContainer.appendChild(flatSection);
        registerVirtualizedTankGrid(grid, filteredTanks, { showParentHint: true });
      }
    }

    if (updatePreview) {
      (matchedSelectFn || fallbackSelectFn)?.({ animate });
    }

    controller.updateVirtualGrids({ forceMeasure: true });
    controller.syncSlantedScrollbar();
    controller.scheduleVirtualGridMeasure({ forceMeasure: false });
  };

  searchInput.addEventListener('input', () => {
    ui.shopTankSearch = searchInput.value;
    clearBtn.classList.toggle('hidden', !searchInput.value);
    renderTankResults({ updatePreview: false });
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchInput.value) {
      e.preventDefault();
      e.stopPropagation();
      searchInput.value = '';
      ui.shopTankSearch = '';
      clearBtn.classList.add('hidden');
      renderTankResults({ updatePreview: false });
    }
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    ui.shopTankSearch = '';
    clearBtn.classList.add('hidden');
    renderTankResults({ updatePreview: false });
    searchInput.focus();
  });

  statusButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      ui.shopTankStatus = btn.dataset.status || 'all';
      syncFilterControlsUI();
      scrollCatalogTop();
      renderTankResults({ updatePreview: true, animate: true });
    });
  });

  tierButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextTier = btn.dataset.tier || 'all';
      ui.shopTankTier = (nextTier !== 'all' && ui.shopTankTier === nextTier) ? 'all' : nextTier;
      syncFilterControlsUI();
      scrollCatalogTop();
      renderTankResults({ updatePreview: true, animate: true });
    });
  });

  renderTankResults({ updatePreview: true, animate: animatePreview });
}

export function createTankCard(ui, tank, coins, unlocked, playerPaintColor, playerPaintStroke, options = {}) {
  const card = document.createElement('div');
  card.className = 'falo-card falo-shop-tilt-card';
  card.dataset.tankKey = tank.key;

  const isUnlocked = unlocked.includes(tank.key);
  const canAfford = coins >= tank.cost;
  const tierNum = tank.tier || getTankTierByPrice(tank.cost);
  const accountLevel = ui.storage?.getAccountLevel?.() || 1;
  const reqAccountLevel = getTankRequiredAccountLevel(tank.key, tierNum, tank.cost, CONFIG.CHASSIS[tank.key]);
  const isLevelLocked = !isUnlocked && accountLevel < reqAccountLevel;
  const tierColorMap = {
    1: '#6b7280',
    2: '#3b82f6',
    3: '#a855f7',
    4: '#ca8a04',
    5: '#ef4444',
    6: '#db2777'
  };
  const tierLabel = `Tier ${tierNum}`;
  const tierColor = tierColorMap[tierNum] || '#6b7280';
  const lineage = options.lineage || { parents: [], children: [] };
  const childCount = lineage.children.length;

  if (isUnlocked) {
    card.classList.add('is-unlocked');
  } else if (isLevelLocked) {
    card.classList.add('is-level-locked');
  }

  const parentHintText = (options.showParentHint && lineage.parents.length > 0)
    ? `From ${lineage.parents.map(p => p.name).join(' / ')}`
    : '';

  card.innerHTML = `
    <div class="falo-card-preview-stage">
      ${generateTankSvg(tank.key, playerPaintColor, playerPaintStroke, 100)}
    </div>
    <div class="falo-card-footer">
      <div class="falo-card-details-row">
        <span class="falo-card-title">${escapeHtml(tank.name)}</span>
        <span class="falo-card-rarity-label" style="color: ${tierColor}; font-weight: 900;">${tierLabel}</span>
      </div>
      ${parentHintText ? `<div class="falo-card-parent-hint">${escapeHtml(parentHintText)}</div>` : ''}
      <div class="falo-card-status-row">
        ${isUnlocked
          ? `<span class="falo-card-status-label is-unlocked">UNLOCKED</span>`
          : isLevelLocked
            ? `<span class="falo-card-status-label is-level-locked">LVL ${reqAccountLevel} REQ</span>`
            : `<span class="falo-card-status-label is-price ${canAfford ? '' : 'is-unaffordable'}">
                ${tank.cost === 0 ? 'FREE' : `<span class="falo-coin-icon"></span>${tank.cost.toLocaleString()}`}
               </span>`
        }
        ${childCount > 0 && typeof options.onDrill === 'function'
          ? `<button type="button" class="falo-card-drill-btn" title="Explore ${childCount} ${childCount === 1 ? 'upgrade' : 'upgrades'}">${childCount} ${childCount === 1 ? 'upgrade' : 'upgrades'} ›</button>`
          : ''
        }
      </div>
    </div>
  `;

  const drillBtn = card.querySelector('.falo-card-drill-btn');
  if (drillBtn && typeof options.onDrill === 'function') {
    drillBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      options.onDrill(tank.key);
    });
  }

  if (childCount > 0 && typeof options.onDrill === 'function') {
    card.addEventListener('dblclick', (e) => {
      if (e.target && e.target.closest('button')) return;
      options.onDrill(tank.key);
    });
  }

  const handleTankAction = () => {
    if (isUnlocked) return;
    if (isLevelLocked) {
      ui.showToast(`REACH ACCOUNT LEVEL ${reqAccountLevel} TO UNLOCK ${tank.name.toUpperCase()}`);
      return;
    }
    if (canAfford) {
      if (ui.storage.unlockChassis(tank.key, tank.cost, reqAccountLevel)) {
        ui.showToast(`UNLOCKED ${tank.name.toUpperCase()} FOR IN-GAME EVOLUTIONS!`);
        if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
        ui.selectedShopItemByTab.tanks = tank.key;
        renderShopContent(ui);
      }
    } else {
      ui.showToast(`NEED ${(tank.cost - coins).toLocaleString()} MORE COINS`);
    }
  };

  const previewData = options.previewData || {
    kind: 'tank',
    key: tank.key,
    name: tank.name,
    metaText: [
      `${tierLabel} · Evolves at Level ${tank.reqLvl || 1}`,
      (!isUnlocked && reqAccountLevel > 1) ? `Requires Account Lv ${reqAccountLevel}` : ''
    ].filter(Boolean).join(' · '),
    desc: tank.desc,
    dossier: CONFIG.CHASSIS[tank.key]?.dossier || null,
    color: playerPaintColor,
    stroke: playerPaintStroke,
    btnClass: isUnlocked ? 'unlocked' : ((isLevelLocked || !canAfford) ? 'disabled' : ''),
    btnHtml: isUnlocked
      ? 'UNLOCKED'
      : isLevelLocked
        ? `LOCKED · LVL ${reqAccountLevel}`
        : (tank.cost === 0 ? 'UNLOCK FREE' : `BUY <span class="falo-coin-icon"></span>${tank.cost.toLocaleString()}`),
    btnDisabled: isUnlocked,
    lineage,
    onAction: handleTankAction
  };

  const selectForPreview = attachCardDynamicInteractions(ui, card, previewData);
  card._selectForPreview = selectForPreview;

  return card;
}

export function renderCrewShop(ui, container, { animatePreview = false } = {}) {
  const coins = ui.storage.data.coins;
  const levels = ui.storage.data.crewLevels || {};
  const hiredAllies = Array.isArray(ui.storage.data.hiredAllies) ? ui.storage.data.hiredAllies : [];
  const maxAllies = CONFIG.ALLIES?.maxAllies || 3;
  const slotCosts = CONFIG.ALLIES?.slotCosts || [8000, 20000, 45000];
  const squadEvoSlots = typeof ui.storage.getSquadEvoSlots === 'function'
    ? ui.storage.getSquadEvoSlots()
    : [null, null, null];
  const squadEvoPresets = typeof ui.storage.getSquadEvoPresets === 'function'
    ? ui.storage.getSquadEvoPresets()
    : [];
  const activePresetId = ui.storage.data.activeSquadEvoPresetId || null;
  const activePreset = squadEvoPresets.find(p => p.id === activePresetId) || null;

  const activeColorKey = ui.storage.data.activeColor || 'default';
  const { fillColor: playerPaintColor, strokeColor: playerPaintStroke } = resolveThemeFillAndStroke(
    activeColorKey,
    getCustomColorInput(ui.storage.data),
    '#00b2e1',
    '#0083a8'
  );

  // --- SECTION 0: ALLIED SQUAD (MAX 3) ---
  const squadSection = document.createElement('div');
  squadSection.className = 'falo-shop-section';
  squadSection.style.setProperty('--section-idx', '0');
  const activePresetSuffix = activePreset
    ? ` · PRESET: ${escapeHtml(activePreset.name.toUpperCase())}`
    : '';
  const enabledCount = hiredAllies.filter(a => a && a.enabled !== false).length;
  const hiredCountTag = enabledCount === hiredAllies.length
    ? `${enabledCount} / ${maxAllies} ACTIVE${activePresetSuffix}`
    : `${enabledCount} / ${maxAllies} ACTIVE (${hiredAllies.length} HIRED)${activePresetSuffix}`;
  squadSection.innerHTML = `
    <div class="falo-section-header">
      <div class="falo-section-title-wrap">
        <div class="falo-section-title">ALLIED SQUAD (MAX ${maxAllies})</div>
        <span class="falo-ends-in-tag">${hiredCountTag}</span>
      </div>
      <button type="button" class="falo-squad-presets-open-btn" id="open-squad-evo-presets-btn">EVO PRESETS</button>
    </div>
    <div class="falo-items-grid falo-ally-grid" id="allied-squad-grid"></div>
  `;

  squadSection.querySelector('#open-squad-evo-presets-btn')?.addEventListener('click', () => {
    ui.openSquadPresetPicker?.(0);
  });

  const squadGrid = squadSection.querySelector('#allied-squad-grid');
  const savedKey = ui.selectedShopItemByTab?.crew;
  let fallbackSelectFn = null;
  let matchedSelectFn = null;

  const allyRoster = Array.isArray(CONFIG.ALLIES?.roster) ? CONFIG.ALLIES.roster : [];

  for (let slotIdx = 0; slotIdx < maxAllies; slotIdx++) {
    const hired = hiredAllies[slotIdx] || null;
    const isNextHireSlot = !hired && slotIdx === hiredAllies.length;
    const cost = slotCosts[slotIdx] || 20000;
    const canAfford = coins >= cost;

    const profile = allyRoster[slotIdx] || {
      slot: slotIdx + 1,
      name: CONFIG.ALLIES?.callsigns?.[slotIdx] || `Unit ${slotIdx + 1}`,
      cardDesc: 'An armored squadmate serving with the 31st Gestaldian Armored Team.',
      storyParagraphs: [
        'Assigned to independent patrol duty alongside the 31st Gestaldian Armored Team.'
      ]
    };
    const safeName = escapeHtml(profile.name);
    const safeCardDesc = escapeHtml(profile.cardDesc);
    const prevName = escapeHtml(allyRoster[slotIdx - 1]?.name || `Previous Teammate`);
    const slotOrderKey = squadEvoSlots[slotIdx] || null;
    const slotOrderCfg = slotOrderKey ? CONFIG.CHASSIS?.[slotOrderKey] : null;
    const displayChassisKey = slotOrderCfg ? slotOrderKey : 'basic';
    const safeTargetName = escapeHtml(slotOrderCfg ? slotOrderCfg.name : 'Random (Auto)');

    const isEnabled = Boolean(hired && hired.enabled !== false);
    const card = document.createElement('div');
    card.className = 'falo-card falo-shop-tilt-card falo-ally-card';
    if (hired) {
      card.classList.add('is-unlocked');
      if (!isEnabled) card.classList.add('is-ally-disabled');
    }

    if (hired) {
      const stateColor = isEnabled ? '#059669' : '#d97706';
      const stateText = isEnabled ? 'Active' : 'Disabled';
      const statusLabelClass = isEnabled ? 'is-unlocked' : 'is-disabled';
      const statusLabelText = isEnabled ? 'HIRED' : 'STANDBY';
      const toggleBtnClass = isEnabled ? 'is-active' : 'is-off';
      const toggleBtnLabel = isEnabled ? 'DISABLE' : 'ENABLE';

      card.innerHTML = `
        <div class="falo-card-preview-stage">
          ${generateTankSvg(displayChassisKey, playerPaintColor, playerPaintStroke, 100)}
        </div>
        <div class="falo-card-footer">
          <div class="falo-card-details-row">
            <span class="falo-card-title">${safeName}</span>
            <span class="falo-card-rarity-label" style="color: ${stateColor}; font-weight: 900;">${stateText}</span>
          </div>
          <div class="falo-card-subdesc">${safeCardDesc}</div>
          <div class="falo-ally-evo-line">Evo Target: <strong>${safeTargetName}</strong></div>
          <div class="falo-card-status-row">
            <span class="falo-card-status-label ${statusLabelClass}">${statusLabelText}</span>
            <div class="falo-ally-card-actions">
              <button type="button" class="falo-ally-toggle-btn ${toggleBtnClass}">${toggleBtnLabel}</button>
            </div>
          </div>
        </div>
      `;

      const toggleAction = () => {
        const nextEnabled = ui.storage.toggleAllyEnabled?.(slotIdx);
        if (nextEnabled !== null && nextEnabled !== undefined) {
          ui.showToast(`${nextEnabled ? 'ENABLED' : 'DISABLED'} ${profile.name.toUpperCase()}`);
          ui.notifySquadPresetChanged?.();
          renderShopContent(ui);
        }
      };

      const toggleBtn = card.querySelector('.falo-ally-toggle-btn');
      ['mousedown', 'pointerdown', 'click'].forEach(evt => {
        toggleBtn?.addEventListener(evt, (e) => e.stopPropagation());
      });
      toggleBtn?.addEventListener('click', () => {
        toggleAction();
      });

      const previewData = {
        kind: 'tank',
        key: displayChassisKey,
        selectionKey: `ally_slot_${slotIdx}`,
        name: profile.name,
        metaText: `${isEnabled ? 'ACTIVE IN SQUAD' : 'STANDBY (DISABLED)'} · ${slotOrderCfg
          ? `EVO TARGET: ${slotOrderCfg.name.toUpperCase()}`
          : 'EVO TARGET: RANDOM (AUTO)'}`,
        desc: profile.cardDesc,
        storyParagraphs: profile.storyParagraphs,
        color: playerPaintColor,
        stroke: playerPaintStroke,
        btnClass: isEnabled ? 'unlocked' : 'equip-ready',
        btnHtml: isEnabled ? 'DISABLE SQUADMATE' : 'ENABLE SQUADMATE',
        btnDisabled: false,
        onAction: toggleAction
      };

      const selectForPreview = attachCardDynamicInteractions(ui, card, previewData);
      card._selectForPreview = selectForPreview;
      if (!fallbackSelectFn) fallbackSelectFn = selectForPreview;
      if (savedKey === `ally_slot_${slotIdx}`) matchedSelectFn = selectForPreview;
    } else {
      const hireAction = () => {
        if (!isNextHireSlot) {
          ui.showToast(`RECRUIT ${prevName.toUpperCase()} FIRST`);
          return;
        }
        if (canAfford) {
          if (ui.storage.hireAlly(cost, 'auto')) {
            ui.showToast(`RECRUITED ${profile.name.toUpperCase()}`);
            if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
            ui.selectedShopItemByTab.crew = `ally_slot_${slotIdx}`;
            ui.notifySquadPresetChanged?.();
            renderShopContent(ui);
          }
        } else {
          ui.showToast(`NEED ${(cost - coins).toLocaleString()} MORE COINS`);
        }
      };

      const slotColor = isNextHireSlot ? playerPaintColor : '#64748b';
      const slotStroke = isNextHireSlot ? playerPaintStroke : '#475569';

      card.innerHTML = `
        <div class="falo-card-preview-stage">
          ${generateTankSvg(displayChassisKey, slotColor, slotStroke, 100)}
        </div>
        <div class="falo-card-footer">
          <div class="falo-card-details-row">
            <span class="falo-card-title">${safeName}</span>
            <span class="falo-card-rarity-label" style="color: ${isNextHireSlot ? '#0284c7' : '#64748b'}; font-weight: 900;">${isNextHireSlot ? 'Available' : 'Locked'}</span>
          </div>
          <div class="falo-card-subdesc">${isNextHireSlot ? safeCardDesc : `${safeCardDesc} Requires recruiting ${prevName} first.`}</div>
          <div class="falo-card-status-row">
            ${isNextHireSlot
              ? `<span class="falo-card-status-label is-price ${canAfford ? '' : 'is-unaffordable'}">
                  <span class="falo-coin-icon"></span>${cost.toLocaleString()}
                 </span>`
              : `<span class="falo-card-status-label is-unaffordable">RECRUIT ${prevName.toUpperCase()}</span>`
            }
          </div>
        </div>
      `;

      const previewData = {
        kind: 'tank',
        key: displayChassisKey,
        selectionKey: `ally_slot_${slotIdx}`,
        name: profile.name,
        metaText: slotOrderCfg
          ? `PRESET TARGET: ${slotOrderCfg.name.toUpperCase()}`
          : '',
        desc: profile.cardDesc,
        storyParagraphs: profile.storyParagraphs,
        color: slotColor,
        stroke: slotStroke,
        btnClass: (isNextHireSlot && canAfford) ? '' : 'disabled',
        btnHtml: isNextHireSlot
          ? `HIRE <span class="falo-coin-icon"></span>${cost.toLocaleString()}`
          : `RECRUIT ${prevName.toUpperCase()} FIRST`,
        btnDisabled: !isNextHireSlot,
        onAction: hireAction
      };

      const selectForPreview = attachCardDynamicInteractions(ui, card, previewData);
      card._selectForPreview = selectForPreview;
      if (!fallbackSelectFn) fallbackSelectFn = selectForPreview;
      if (savedKey === `ally_slot_${slotIdx}`) matchedSelectFn = selectForPreview;
    }

    squadGrid.appendChild(card);
  }

  container.appendChild(squadSection);

  // --- SECTION 1: ALL CREW BARRACKS ---
  const baseCrewCost = CONFIG.CREW?.baseUpgradeCost ?? 700;
  const crewList = [
    { key: 'commander', name: 'Commander', baseCost: baseCrewCost, color: '#f59e0b', border: '#d97706', desc: '+10% Bonus XP & Coin earnings per level', getBonus: (lvl) => `+${lvl * 10}% XP & Coins` },
    { key: 'gunner', name: 'Gunner', baseCost: baseCrewCost, color: '#a855f7', border: '#7e22ce', desc: '+5% Velocity, Damage & Penetration per level', getBonus: (lvl) => `+${lvl * 5}% Bullet Stats` },
    { key: 'driver', name: 'Driver', baseCost: baseCrewCost, color: '#3b82f6', border: '#1d4ed8', desc: '+5% Top Movement Speed per level', getBonus: (lvl) => `+${lvl * 5}% Move Speed` },
    { key: 'loader', name: 'Loader', baseCost: baseCrewCost, color: '#10b981', border: '#047857', desc: '-5% Weapon Reload & Cooling Time per level', getBonus: (lvl) => `-${lvl * 5}% Reload & Cool` }
  ];

  const allSection = document.createElement('div');
  allSection.className = 'falo-shop-section';
  allSection.style.setProperty('--section-idx', '1');
  allSection.innerHTML = `
    <div class="falo-section-header">
      <div class="falo-section-title">ALL CREW BARRACKS</div>
      <div class="falo-filter-sort-bar"></div>
    </div>
    <div class="falo-crew-list" id="all-crew-grid"></div>
  `;

  const crewSortValue = ['name', 'price-low', 'price-high'].includes(ui.shopSort) ? ui.shopSort : 'name';
  const crewSortDropdown = createCustomSelect({
    id: 'falo-crew-sort-select',
    ariaLabel: 'Sort crew upgrades',
    value: crewSortValue,
    options: [
      { value: 'name', label: 'Alphabetical' },
      { value: 'price-low', label: 'Cost: Low to High' },
      { value: 'price-high', label: 'Cost: High to Low' }
    ],
    onChange: (nextVal) => {
      ui.shopSort = nextVal;
      renderShopContent(ui);
    }
  });
  allSection.querySelector('.falo-filter-sort-bar').appendChild(crewSortDropdown);

  const allGrid = allSection.querySelector('#all-crew-grid');
  const displayCrew = [...crewList];
  sortShopItems(displayCrew, ui.shopSort);

  displayCrew.forEach(c => {
    const card = createCrewCard(ui, c, coins, levels);
    allGrid.appendChild(card);
    if (!fallbackSelectFn && card._selectForPreview) fallbackSelectFn = card._selectForPreview;
    if (savedKey && c.key === savedKey && card._selectForPreview) matchedSelectFn = card._selectForPreview;
  });
  container.appendChild(allSection);

  (matchedSelectFn || fallbackSelectFn)?.({ animate: animatePreview });
}

export function createCrewCard(ui, crew, coins, levels) {
  const card = document.createElement('div');
  card.className = 'falo-crew-row falo-shop-tilt-card';

  const maxLevel = 10;
  const level = Math.min(maxLevel, Math.max(0, levels[crew.key] || 0));
  const isMax = level >= maxLevel;
  const finalCost = Math.floor(crew.baseCost * Math.pow(CONFIG.CREW?.costMultiplier ?? 1.48, level));
  const canAfford = coins >= finalCost;
  const accentColor = crew.color || '#00b2e1';
  const borderColor = crew.border || '#64748b';

  card.style.borderColor = borderColor;
  card.style.backgroundImage = `
    linear-gradient(to right, ${accentColor}26 1px, transparent 1px),
    linear-gradient(to bottom, ${accentColor}26 1px, transparent 1px)
  `;
  card.style.backgroundSize = '16px 16px';

  let segmentsHtml = '';
  for (let i = 0; i < maxLevel; i++) {
    const filled = i < level;
    segmentsHtml += `<div class="falo-crew-seg ${filled ? 'filled' : ''}" ${filled ? `style="background-color: ${accentColor};"` : ''}></div>`;
  }

  const bonusText = crew.getBonus ? crew.getBonus(level) : `LVL ${level}`;

  const handleCrewAction = () => {
    if (isMax) return;
    if (canAfford) {
      if (ui.storage.upgradeCrew(crew.key, finalCost)) {
        ui.showToast(`UPGRADED ${crew.name.toUpperCase()} TO LEVEL ${level + 1}`);
        if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
        ui.selectedShopItemByTab.crew = crew.key;
        renderShopContent(ui);
      }
    } else {
      ui.showToast(`NEED ${(finalCost - coins).toLocaleString()} MORE COINS`);
    }
  };

  card.innerHTML = `
    <div class="falo-crew-icon-col">
      ${generateCrewSvg(crew.key, 62)}
    </div>
    <div class="falo-crew-info-col">
      <div class="falo-crew-top-row">
        <div class="falo-crew-name-group">
          <span class="falo-crew-name">${crew.name}</span>
          <span class="falo-crew-desc">${crew.desc}</span>
        </div>
        <div class="falo-crew-stats-group">
          <span class="falo-crew-bonus-tag" style="color: ${borderColor};">${bonusText}</span>
          <span class="falo-crew-lvl-tag">${level} / ${maxLevel} UPGRADED</span>
        </div>
      </div>
      <div class="falo-crew-bar-track" title="${level} of ${maxLevel} upgrades">
        ${segmentsHtml}
      </div>
    </div>
    <div class="falo-crew-action-col">
      ${isMax
        ? `<span class="falo-card-status-label is-unlocked">MAX LEVEL</span>`
        : `<span class="falo-card-status-label is-price ${canAfford ? '' : 'is-unaffordable'}">
            <span class="falo-coin-icon"></span>${finalCost.toLocaleString()}
           </span>`
      }
    </div>
  `;

  const previewData = {
    kind: 'crew',
    key: crew.key,
    name: crew.name,
    metaText: `Level ${level} / ${maxLevel} · Current Bonus: ${bonusText}`,
    desc: crew.desc,
    color: accentColor,
    stroke: borderColor,
    btnClass: isMax ? 'equipped' : (canAfford ? '' : 'disabled'),
    btnHtml: isMax
      ? 'MAX LEVEL'
      : `UPGRADE <span class="falo-coin-icon"></span>${finalCost.toLocaleString()}`,
    btnDisabled: isMax,
    onAction: handleCrewAction
  };

  const selectForPreview = attachCardDynamicInteractions(ui, card, previewData);
  card._selectForPreview = selectForPreview;

  return card;
}

function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDailyFeaturedRotation(themes, now = new Date()) {
  const paidThemes = [...themes]
    .filter(t => (t.cost || 0) > 0 && t.rarity !== 'Mythical')
    .sort((a, b) => a.key.localeCompare(b.key));

  if (paidThemes.length === 0) {
    return { items: [], resetLabel: 'REFRESHES DAILY', dayKey: getLocalDayKey(now) };
  }

  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  let seed = ((dayNumber * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Warm up PRNG state
  rand();
  rand();

  const pool = [...paidThemes];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const slots = [
    { discountRate: 0.20, badge: '20% OFF' },
    { discountRate: 0.25, badge: 'HOT DEAL' },
    { discountRate: 0.20, badge: '20% OFF' }
  ];

  const items = pool.slice(0, Math.min(3, pool.length)).map((theme, idx) => ({
    theme,
    deal: slots[idx] || slots[0]
  }));

  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const msLeft = Math.max(0, nextMidnight.getTime() - now.getTime());
  const hrsLeft = Math.floor(msLeft / 3600000);
  const minsLeft = Math.floor((msLeft % 3600000) / 60000);
  const resetLabel = `REFRESHES DAILY · ${String(hrsLeft).padStart(2, '0')}H ${String(minsLeft).padStart(2, '0')}M`;

  return { items, resetLabel, dayKey: getLocalDayKey(now) };
}

export function renderColorsShop(ui, container, { animatePreview = false } = {}) {
  const allCatalogThemes = Object.keys(CONFIG.COLOR_THEMES)
    .filter(key => key !== 'cyan' && key !== 'classic' && Boolean(CONFIG.COLOR_THEMES[key]))
    .map(key => {
      const t = CONFIG.COLOR_THEMES[key];
      const fill = getThemeFill(t);
      return {
        key,
        name: t.name,
        color: fill,
        stroke: t.stroke,
        isGradient: Boolean(t.isGradient),
        gradientColors: t.gradientColors || null,
        gradientStops: t.gradientStops || null,
        cost: t.cost,
        rarity: t.rarity || 'Common',
        desc: t.desc || 'Tank paint coating.'
      };
    });

  // Featured deals never include Mythical skins (spin exclusive)
  const purchasableThemes = allCatalogThemes.filter(t => t.rarity !== 'Mythical');
  const initialUnlockedColors = ui.storage.data.unlockedColors || ['default'];
  const initiallyHasMythical = allCatalogThemes.some(t => t.rarity === 'Mythical' && initialUnlockedColors.includes(t.key));

  if (ui.shopFilter === 'Mythical' && !initiallyHasMythical) {
    ui.shopFilter = 'all';
  }

  const { items: featuredEntries, resetLabel, dayKey } = getDailyFeaturedRotation(purchasableThemes);
  ui._lastFeaturedDayKey = dayKey;

  if (!ui._dailyFeaturedInterval) {
    ui._dailyFeaturedInterval = setInterval(() => {
      if (ui.activeShopTab !== 'colors') return;
      const modal = document.getElementById('armory-modal');
      if (!modal || !modal.classList.contains('active')) return;
      const now = new Date();
      const currentDayKey = getLocalDayKey(now);
      if (ui._lastFeaturedDayKey && ui._lastFeaturedDayKey !== currentDayKey) {
        renderShopContent(ui);
        return;
      }
      const tagEl = document.getElementById('featured-themes-reset-tag');
      if (tagEl) {
        const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const msLeft = Math.max(0, nextMidnight.getTime() - now.getTime());
        const hrsLeft = Math.floor(msLeft / 3600000);
        const minsLeft = Math.floor((msLeft % 3600000) / 60000);
        tagEl.textContent = `REFRESHES DAILY · ${String(hrsLeft).padStart(2, '0')}H ${String(minsLeft).padStart(2, '0')}M`;
      }
    }, 30000);
  }

  const featuredSection = document.createElement('div');
  featuredSection.className = 'falo-shop-section';
  featuredSection.style.setProperty('--section-idx', '0');
  featuredSection.innerHTML = `
    <div class="falo-section-header">
      <div class="falo-section-title-wrap">
        <div class="falo-section-title">FEATURED THEMES</div>
        <div id="featured-themes-reset-tag" class="falo-ends-in-tag">${resetLabel}</div>
      </div>
    </div>
    <div class="falo-featured-grid" id="featured-colors-grid"></div>
  `;

  const savedKey = ui.selectedShopItemByTab?.colors;
  const preferFeatured = ui.selectedColorWasFeatured !== false;
  let fallbackSelectFn = null;
  let matchedSelectFn = null;

  const featGrid = featuredSection.querySelector('#featured-colors-grid');
  const renderFeaturedGrid = () => {
    const liveCoins = ui.storage.data.coins || 0;
    const liveUnlockedColors = ui.storage.data.unlockedColors || ['default'];
    const liveActiveColor = ui.storage.data.activeColor || 'default';
    featGrid.innerHTML = '';
    featuredEntries.forEach(({ theme, deal }) => {
      const card = createColorCard(ui, theme, liveCoins, liveUnlockedColors, liveActiveColor, deal);
      if (ui.selectedShopItemByTab?.colors === theme.key && ui.selectedColorWasFeatured === true) {
        card.classList.add('is-preview-active');
      }
      featGrid.appendChild(card);
      if (!fallbackSelectFn && card._selectForPreview) fallbackSelectFn = card._selectForPreview;
      if (savedKey && theme.key === savedKey && card._selectForPreview) {
        if (preferFeatured || !matchedSelectFn) matchedSelectFn = card._selectForPreview;
      }
    });
  };
  renderFeaturedGrid();
  container.appendChild(featuredSection);

  ui.shopColorSearch = ui.shopColorSearch || '';
  const activeRarityFilter = ui.shopFilter || 'all';
  const allSection = document.createElement('div');
  allSection.className = 'falo-shop-section';
  allSection.style.setProperty('--section-idx', '1');
  allSection.innerHTML = `
    <div class="falo-section-header">
      <div class="falo-section-title">ALL COLOR THEMES</div>
      <div class="falo-filter-sort-bar">
        <div class="falo-shop-search-wrap">
          ${SEARCH_ICON_SVG}
          <input
            id="falo-theme-search"
            class="falo-shop-search-input"
            type="search"
            placeholder="Search colors..."
            aria-label="Search color themes"
            autocomplete="off"
            spellcheck="false"
            value="${escapeHtml(ui.shopColorSearch)}"
          />
          <button
            type="button"
            class="falo-shop-search-clear ${ui.shopColorSearch ? '' : 'hidden'}"
            aria-label="Clear color search"
            title="Clear"
          >✕</button>
        </div>
        <div class="falo-tier-filter-bar falo-rarity-filter-bar" role="group" aria-label="Color Theme Rarity Filter">
          <button class="falo-tier-filter-btn ${activeRarityFilter === 'all' ? 'active' : ''}" data-rarity="all">ALL</button>
          <button class="falo-tier-filter-btn tier-1 ${activeRarityFilter === 'Common' ? 'active' : ''}" data-rarity="Common">COMMON</button>
          <button class="falo-tier-filter-btn tier-2 ${activeRarityFilter === 'Rare' ? 'active' : ''}" data-rarity="Rare">RARE</button>
          <button class="falo-tier-filter-btn tier-3 ${activeRarityFilter === 'Epic' ? 'active' : ''}" data-rarity="Epic">EPIC</button>
          <button class="falo-tier-filter-btn tier-4 ${activeRarityFilter === 'Legendary' ? 'active' : ''}" data-rarity="Legendary">LEGENDARY</button>
          <button class="falo-tier-filter-btn tier-mythical ${activeRarityFilter === 'Mythical' ? 'active' : ''} ${initiallyHasMythical ? '' : 'hidden'}" data-rarity="Mythical">MYTHICAL</button>
        </div>
      </div>
    </div>
    <div id="color-gacha-mount"></div>
    <div class="falo-items-grid" id="all-colors-grid"></div>
  `;

  const allGrid = allSection.querySelector('#all-colors-grid');
  const gachaMount = allSection.querySelector('#color-gacha-mount');
  const mythicalFilterBtn = allSection.querySelector('.falo-rarity-filter-bar [data-rarity="Mythical"]');

  const renderColorResults = ({ updatePreview = false, animate = false } = {}) => {
    const liveCoins = ui.storage.data.coins || 0;
    const liveUnlockedColors = ui.storage.data.unlockedColors || ['default'];
    const liveActiveColor = ui.storage.data.activeColor || 'default';
    const hasUnlockedMythical = allCatalogThemes.some(t => t.rarity === 'Mythical' && liveUnlockedColors.includes(t.key));
    if (mythicalFilterBtn) {
      mythicalFilterBtn.classList.toggle('hidden', !hasUnlockedMythical);
    }
    if (!hasUnlockedMythical && ui.shopFilter === 'Mythical') {
      ui.shopFilter = 'all';
      allSection.querySelectorAll('.falo-rarity-filter-bar .falo-tier-filter-btn').forEach(b => {
        b.classList.toggle('active', (b.dataset.rarity || 'all') === 'all');
      });
    }

    const controller = ensureShopController(ui);
    controller.clearVirtualGrids();
    allGrid.innerHTML = '';
    allGrid.style.paddingTop = '0px';
    allGrid.style.paddingBottom = '0px';
    allGrid.style.minHeight = '';
    allGrid.style.gridAutoRows = '';

    const currentRarityFilter = ui.shopFilter || 'all';
    const rawQuery = (ui.shopColorSearch || '').trim();
    const query = rawQuery.toLowerCase();

    let displayThemes = allCatalogThemes.filter(t => {
      // Mythical skins enter the Color Themes shop only once obtained from spins
      if (t.rarity === 'Mythical' && !liveUnlockedColors.includes(t.key)) {
        return false;
      }
      if (currentRarityFilter !== 'all' && t.rarity !== currentRarityFilter) {
        return false;
      }
      if (!query) return true;
      return (
        t.name.toLowerCase().includes(query) ||
        t.desc.toLowerCase().includes(query) ||
        t.rarity.toLowerCase().includes(query) ||
        t.key.toLowerCase().includes(query)
      );
    });

    sortShopItems(displayThemes, ui.shopSort);

    if (displayThemes.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'falo-shop-empty-state';
      if (rawQuery) {
        emptyEl.textContent = currentRarityFilter === 'all'
          ? `No color themes matching "${rawQuery}".`
          : `No ${currentRarityFilter} color themes matching "${rawQuery}".`;
      } else {
        emptyEl.textContent = `No ${currentRarityFilter} color themes available yet.`;
      }
      allGrid.appendChild(emptyEl);
    } else {
      const buildColorCard = (t) => {
        const card = createColorCard(ui, t, liveCoins, liveUnlockedColors, liveActiveColor, null);
        const curSaved = ui.selectedShopItemByTab?.colors;
        if (curSaved && t.key === curSaved && ui.selectedColorWasFeatured === false) {
          card.classList.add('is-preview-active');
        }
        return card;
      };

      if (!fallbackSelectFn) {
        const firstCard = buildColorCard(displayThemes[0]);
        if (firstCard._selectForPreview) fallbackSelectFn = firstCard._selectForPreview;
      }
      if (savedKey && (!matchedSelectFn || !preferFeatured)) {
        const hitTheme = displayThemes.find(t => t.key === savedKey);
        if (hitTheme) {
          const hitCard = buildColorCard(hitTheme);
          if (hitCard._selectForPreview) matchedSelectFn = hitCard._selectForPreview;
        }
      }

      controller.registerVirtualGrid({
        gridEl: allGrid,
        items: displayThemes,
        createCard: (t) => buildColorCard(t),
        syncCardState: (card, t) => {
          const isMatch = ui.selectedShopItemByTab?.colors === t.key && ui.selectedColorWasFeatured === false;
          card.classList.toggle('is-preview-active', isMatch);
        }
      });
    }

    if (updatePreview) {
      (matchedSelectFn || fallbackSelectFn)?.({ animate });
    }

    controller.updateVirtualGrids({ forceMeasure: true });
    controller.syncSlantedScrollbar();
    controller.scheduleVirtualGridMeasure({ forceMeasure: false });
  };

  if (gachaMount) {
    let gachaBanner = null;
    const handleOpenGachaModal = () => {
      openColorGachaModal(ui, {
        onSpinCompleted: () => {
          gachaBanner?._syncBanner?.();
          renderFeaturedGrid();
          renderColorResults({ updatePreview: false });
        }
      });
    };

    gachaBanner = createColorGachaTriggerBanner(ui, {
      onOpenModal: handleOpenGachaModal
    });
    gachaMount.appendChild(gachaBanner);
  }

  const themeSortDropdown = createCustomSelect({
    id: 'falo-theme-sort-select',
    ariaLabel: 'Sort color themes',
    value: ui.shopSort || 'featured',
    options: [
      { value: 'featured', label: 'Rarity Tier' },
      { value: 'price-low', label: 'Price: Low to High' },
      { value: 'price-high', label: 'Price: High to Low' },
      { value: 'name', label: 'Alphabetical' }
    ],
    onChange: (nextVal) => {
      ui.shopSort = nextVal;
      renderColorResults({ updatePreview: false });
    }
  });
  allSection.querySelector('.falo-filter-sort-bar').appendChild(themeSortDropdown);

  const colorSearchInput = allSection.querySelector('#falo-theme-search');
  const colorClearBtn = allSection.querySelector('.falo-shop-search-clear');

  colorSearchInput.addEventListener('input', () => {
    ui.shopColorSearch = colorSearchInput.value;
    colorClearBtn.classList.toggle('hidden', !colorSearchInput.value);
    renderColorResults({ updatePreview: false });
  });

  colorSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && colorSearchInput.value) {
      e.preventDefault();
      e.stopPropagation();
      colorSearchInput.value = '';
      ui.shopColorSearch = '';
      colorClearBtn.classList.add('hidden');
      renderColorResults({ updatePreview: false });
    }
  });

  colorClearBtn.addEventListener('click', () => {
    colorSearchInput.value = '';
    ui.shopColorSearch = '';
    colorClearBtn.classList.add('hidden');
    renderColorResults({ updatePreview: false });
    colorSearchInput.focus();
  });

  const rarityButtons = allSection.querySelectorAll('.falo-rarity-filter-bar .falo-tier-filter-btn');
  rarityButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      ui.shopFilter = btn.dataset.rarity || 'all';
      rarityButtons.forEach(b => b.classList.toggle('active', b === btn));
      renderColorResults({ updatePreview: false });
    });
  });

  container.appendChild(allSection);
  renderColorResults({ updatePreview: true, animate: animatePreview });
}

export function createColorCard(ui, theme, coins, unlockedColors, activeColor, featuredDeal = null) {
  const card = document.createElement('div');
  card.className = 'falo-card falo-shop-tilt-card';

  const isFeatured = Boolean(featuredDeal);
  let finalCost = theme.cost;
  let oldCost = null;
  let discountBadge = null;

  if (featuredDeal && theme.cost > 0) {
    oldCost = theme.cost;
    finalCost = Math.max(1, Math.round(theme.cost * (1 - featuredDeal.discountRate)));
    discountBadge = featuredDeal.badge;
  }

  const isUnlocked = unlockedColors.includes(theme.key);
  const isActive = activeColor === theme.key;
  const canAfford = coins >= finalCost;
  const accountLevel = ui.storage?.getAccountLevel?.() || 1;
  const reqAccountLevel = getSkinRequiredAccountLevel(theme.key, theme);
  const isLevelLocked = !isUnlocked && accountLevel < reqAccountLevel;

  if (isActive) {
    card.classList.add('is-equipped');
  } else if (isUnlocked) {
    card.classList.add('is-unlocked');
  } else if (isLevelLocked) {
    card.classList.add('is-level-locked');
  }

  const rarityColorMap = {
    Common: '#6b7280',
    Uncommon: '#3b82f6',
    Rare: '#3b82f6',
    Epic: '#a855f7',
    Legendary: '#ca8a04',
    Mythical: '#ec4899'
  };
  const rarityColor = rarityColorMap[theme.rarity] || '#6b7280';

  const handleColorAction = () => {
    if (isUnlocked) {
      if (!isActive) {
        ui.storage.setActiveColor(theme.key);
        if (ui.onColorChangeCallback) ui.onColorChangeCallback();
        ui.showToast(`EQUIPPED ${theme.name.toUpperCase()} PAINT THEME`);
        if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
        ui.selectedShopItemByTab.colors = theme.key;
        ui.selectedColorWasFeatured = isFeatured;
        renderShopContent(ui);
      }
    } else if (isLevelLocked) {
      ui.showToast(`REACH ACCOUNT LEVEL ${reqAccountLevel} TO UNLOCK ${theme.name.toUpperCase()}`);
    } else if (canAfford) {
      if (ui.storage.unlockColor(theme.key, finalCost, reqAccountLevel)) {
        if (ui.onColorChangeCallback) ui.onColorChangeCallback();
        ui.showToast(`UNLOCKED ${theme.name.toUpperCase()} PAINT THEME!`);
        if (!ui.selectedShopItemByTab) ui.selectedShopItemByTab = {};
        ui.selectedShopItemByTab.colors = theme.key;
        ui.selectedColorWasFeatured = isFeatured;
        renderShopContent(ui);
      }
    } else {
      ui.showToast(`NEED ${(finalCost - coins).toLocaleString()} MORE COINS`);
    }
  };

  card.innerHTML = `
    ${discountBadge ? `<div class="falo-card-discount-badge">${discountBadge}</div>` : ''}
    <div class="falo-card-preview-stage">
      ${generateTankSvg('basic', theme.color, theme.stroke, isFeatured ? 110 : 100)}
    </div>
    <div class="falo-card-footer">
      <div class="falo-card-details-row">
        <span class="falo-card-title">${escapeHtml(theme.name)}</span>
        <span class="falo-card-rarity-label" style="color: ${rarityColor}; font-weight: 900;">${escapeHtml(theme.rarity)}</span>
      </div>
      <div class="falo-card-status-row">
        ${isUnlocked
          ? (isActive
              ? `<span class="falo-card-status-label is-equipped">EQUIPPED</span>`
              : `<span class="falo-card-status-label is-unlocked">UNLOCKED</span>`)
          : isLevelLocked
            ? `<span class="falo-card-status-label is-level-locked">LVL ${reqAccountLevel} REQ</span>`
            : `<span class="falo-card-status-label is-price ${canAfford ? '' : 'is-unaffordable'}">
                ${oldCost ? `<span class="falo-old-price"><span class="falo-coin-icon"></span>${oldCost.toLocaleString()}</span>` : ''}
                <span class="falo-coin-icon"></span>${finalCost === 0 ? 'FREE' : finalCost.toLocaleString()}
               </span>`
        }
      </div>
    </div>
  `;

  const previewData = {
    kind: 'color',
    key: theme.key,
    name: theme.name,
    metaText: [
      `${theme.rarity} · Basic Tank Paint Finish`,
      discountBadge || '',
      (!isUnlocked && reqAccountLevel > 1) ? `Requires Account Lv ${reqAccountLevel}` : ''
    ].filter(Boolean).join(' · '),
    desc: theme.desc,
    color: theme.color,
    stroke: theme.stroke,
    isGradient: Boolean(theme.isGradient),
    gradientColors: theme.gradientColors || null,
    gradientStops: theme.gradientStops || null,
    btnClass: isUnlocked ? (isActive ? 'equipped' : 'equip-ready') : ((isLevelLocked || !canAfford) ? 'disabled' : ''),
    btnHtml: isUnlocked
      ? (isActive ? 'EQUIPPED' : 'EQUIP PAINT')
      : isLevelLocked
        ? `LOCKED · LVL ${reqAccountLevel}`
        : `${oldCost ? `<span class="falo-old-price"><span class="falo-coin-icon"></span>${oldCost.toLocaleString()}</span>` : ''}${finalCost === 0 ? 'UNLOCK FREE' : `BUY <span class="falo-coin-icon"></span>${finalCost.toLocaleString()}`}`,
    btnDisabled: isActive,
    onAction: handleColorAction
  };

  const baseSelectForPreview = attachCardDynamicInteractions(ui, card, previewData);
  card._selectForPreview = (opts) => {
    ui.selectedColorWasFeatured = isFeatured;
    baseSelectForPreview(opts);
  };

  return card;
}
