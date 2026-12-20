/**
 * FALO SURVIVAL - CS2-STYLE COLOR THEME GACHA MODAL & TRIGGER BANNER
 * Provides:
 * - Compact Armory trigger banner placed at the top of All Color Themes
 * - Centered popup modal (#color-gacha-modal) with CS2 horizontal case roller,
 *   synthesized mechanical ticks, gold Special Item (Mythical) tiles,
 *   duplicate-to-coin conversion display, and post-spin reveal card.
 */

import { COLOR_THEMES, getThemeFill, computeStrokeColor } from '../config/game.config.js';
import {
  GACHA_SPIN_COST,
  GACHA_WINNER_INDEX,
  GACHA_CATEGORY_WEIGHTS,
  getMythicalSkinsList,
  buildGachaReelStrip
} from '../config/gacha.config.js';
import { resolveThemeFillAndStroke } from '../core/config.js';
import { generateTankSvg } from './uiPreviews.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSingleCoinGroup(cx, cy, r, accent, rim, strokeWidth = 3.2) {
  const innerR = Number((r * 0.65).toFixed(2));
  const innerStroke = Number(Math.max(1.4, strokeWidth * 0.5).toFixed(2));
  const dh = Number((r * 0.44).toFixed(2));
  const dw = Number((r * 0.31).toFixed(2));
  const pts = `${cx},${(cy - dh).toFixed(2)} ${(cx + dw).toFixed(2)},${cy} ${cx},${(cy + dh).toFixed(2)} ${(cx - dw).toFixed(2)},${cy}`;
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${accent}" stroke="${rim}" stroke-width="${strokeWidth}" />
      <circle cx="${cx}" cy="${cy}" r="${innerR}" stroke="#fef3c7" stroke-opacity="0.78" stroke-width="${innerStroke}" />
      <polygon points="${pts}" fill="#fef3c7" />
    </g>
  `;
}

function buildGachaCoinSvg(amount = 2000) {
  const tier = amount >= 8000 ? 3 : (amount >= 5000 ? 2 : 1);
  const accent = tier >= 3 ? '#f59e0b' : '#fbbf24';
  const rim = tier >= 3 ? '#b45309' : '#d97706';

  if (tier === 1) {
    return `
      <svg class="gacha-coin-svg" viewBox="0 0 68 64" fill="none" aria-hidden="true">
        ${renderSingleCoinGroup(34, 32, 19, accent, rim, 3.6)}
      </svg>
    `;
  }
  if (tier === 2) {
    return `
      <svg class="gacha-coin-svg" viewBox="0 0 68 64" fill="none" aria-hidden="true">
        ${renderSingleCoinGroup(22, 38, 15, '#f59e0b', '#b45309', 3.2)}
        ${renderSingleCoinGroup(45, 26, 16, accent, rim, 3.4)}
      </svg>
    `;
  }
  return `
    <svg class="gacha-coin-svg" viewBox="0 0 68 64" fill="none" aria-hidden="true">
      ${renderSingleCoinGroup(19, 41, 13.5, '#eab308', '#a16207', 3.0)}
      ${renderSingleCoinGroup(49, 41, 13.5, '#eab308', '#a16207', 3.0)}
      ${renderSingleCoinGroup(34, 21, 15, accent, rim, 3.3)}
    </svg>
  `;
}

function buildMythicalSpecialCrestSvg() {
  return `
    <svg class="gacha-special-crest-svg" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <polygon points="36,6 62,21 62,51 36,66 10,51 10,21" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" stroke-width="3" stroke-linejoin="round" />
      <polygon points="36,15 42.2,27.8 56.2,29.8 46,39.6 48.4,53.6 36,47 23.6,53.6 26,39.6 15.8,29.8 29.8,27.8" fill="#fbbf24" stroke="#92400e" stroke-width="2.4" stroke-linejoin="round" />
    </svg>
  `;
}

function getRarityClass(rarity = 'Common') {
  const norm = String(rarity || 'Common').toLowerCase();
  if (norm === 'mythical') return 'rarity-mythical';
  if (norm === 'legendary') return 'rarity-legendary';
  if (norm === 'epic') return 'rarity-epic';
  if (norm === 'rare') return 'rarity-rare';
  return 'rarity-common';
}

function getEffectiveType(tile) {
  return tile?.displayType || tile?.type || 'coins';
}

function getTileSubtitle(tile) {
  const effectiveType = getEffectiveType(tile);
  if (tile.isMysterySpecial || effectiveType === 'mythical') {
    return 'EXCEEDINGLY RARE';
  }
  if (effectiveType === 'tank') {
    return `TIER ${tile.tier || 2} TANK`;
  }
  if (effectiveType === 'skin') {
    return `${String(tile.rarity || 'Common').toUpperCase()} SKIN`;
  }
  return 'COIN GRANT';
}

function syncCoinDisplays(ui, overrideAmount = null) {
  const value = overrideAmount !== null ? overrideAmount : (ui?.storage?.data?.coins || 0);
  const formatted = Number(value || 0).toLocaleString();
  const armoryCoinsEl = document.getElementById('armory-coins-display');
  const modalCoinsEl = document.getElementById('gacha-modal-coins-display');
  if (armoryCoinsEl) armoryCoinsEl.textContent = formatted;
  if (modalCoinsEl) modalCoinsEl.textContent = formatted;
}

export function cancelActiveColorGachaSpin(ui) {
  const state = ui?._colorGachaState;
  if (!state) return;
  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  state.isSpinning = false;
  syncCoinDisplays(ui);
}

/**
 * Compact banner placed at the top of All Color Themes in the Armory.
 * Opens the dedicated Supply Crate popup modal.
 */
export function createColorGachaTriggerBanner(ui, { onOpenModal } = {}) {
  const banner = document.createElement('div');
  banner.className = 'gacha-trigger-banner';
  banner.id = 'color-gacha-banner';

  const renderBanner = () => {
    const unlockedColors = ui?.storage?.data?.unlockedColors || ['default'];
    const mythicals = getMythicalSkinsList();
    const ownedCount = mythicals.filter(m => unlockedColors.includes(m.key)).length;

    banner.innerHTML = `
      <div class="gacha-banner-left">
        <div class="gacha-title-row">
          <span class="gacha-title">MYTHICAL SUPPLY CRATE</span>
        </div>
        <div class="gacha-banner-desc">
          Spin for Mythical skins, random tanks, Common–Legendary skins, or coins · <strong class="gacha-banner-progress">${ownedCount} / ${mythicals.length} Mythicals Unlocked</strong>
        </div>
      </div>

      <div class="gacha-banner-right">
        <button type="button" id="open-color-gacha-btn" class="gacha-open-btn">
          OPEN CRATE · <span class="falo-coin-icon"></span>${GACHA_SPIN_COST.toLocaleString()}
        </button>
      </div>
    `;

    const openBtn = banner.querySelector('#open-color-gacha-btn');
    openBtn?.addEventListener('click', () => {
      onOpenModal?.();
    });
  };

  renderBanner();
  banner._syncBanner = renderBanner;
  return banner;
}

/**
 * Builds the CS2-style crate UI inside the Gacha popup modal body.
 */
function buildGachaModalContent(ui, { onSpinCompleted } = {}) {
  cancelActiveColorGachaSpin(ui);

  const state = {
    isSpinning: false,
    rafId: null,
    activeReward: null,
    activeFinishFn: null,
    lastReward: ui._lastColorGachaReward || null
  };
  ui._colorGachaState = state;

  const root = document.createElement('div');
  root.className = 'gacha-modal-content';
  root.id = 'color-gacha-panel';

  const getPlayerColors = () => {
    const data = ui?.storage?.data || {};
    const resolved = resolveThemeFillAndStroke(
      data.activeColor || 'default',
      data.customColor || '#00b2e1',
      data.customColorConfig
    );
    return {
      fill: resolved?.fill || '#00b2e1',
      stroke: resolved?.stroke || '#0083a8'
    };
  };

  const renderTileArtHtml = (tile, { revealMythical = false } = {}) => {
    const effectiveType = getEffectiveType(tile);
    if (effectiveType === 'mythical' && (!revealMythical || !tile.key)) {
      return `<div class="gacha-tile-art-inner">${buildMythicalSpecialCrestSvg()}</div>`;
    }
    if ((effectiveType === 'skin' || effectiveType === 'mythical') && tile.key && COLOR_THEMES[tile.key]) {
      const theme = COLOR_THEMES[tile.key];
      const fill = getThemeFill(theme);
      const stroke = theme.stroke || computeStrokeColor(typeof fill === 'string' ? fill : '#00b2e1');
      return `<div class="gacha-tile-art-inner gacha-tile-tank-art">${generateTankSvg('basic', fill, stroke, 78)}</div>`;
    }
    if (effectiveType === 'tank' && tile.key) {
      const { fill, stroke } = getPlayerColors();
      return `<div class="gacha-tile-art-inner gacha-tile-tank-art">${generateTankSvg(tile.key, fill, stroke, 74)}</div>`;
    }
    return `<div class="gacha-tile-art-inner">${buildGachaCoinSvg(tile.amount || 2000)}</div>`;
  };

  const renderReelItemsHtml = (strip) => strip.map((tile, idx) => {
    const effectiveType = getEffectiveType(tile);
    const rClass = getRarityClass(tile.isMysterySpecial ? 'Mythical' : tile.rarity);
    const title = (tile.isMysterySpecial && effectiveType === 'mythical')
      ? '★ MYTHICAL'
      : (tile.name || 'REWARD');
    const sub = getTileSubtitle(tile);
    return `
      <div class="gacha-reel-item ${rClass} ${tile.isMysterySpecial ? 'is-special' : ''}" data-reel-idx="${idx}">
        <div class="gacha-reel-item-art">${renderTileArtHtml(tile, { revealMythical: false })}</div>
        <div class="gacha-reel-item-meta">
          <div class="gacha-reel-item-name">${escapeHtml(title)}</div>
          <div class="gacha-reel-item-sub">${escapeHtml(sub)}</div>
        </div>
        <div class="gacha-reel-rarity-bar"></div>
      </div>
    `;
  }).join('');

  const oddsHtml = GACHA_CATEGORY_WEIGHTS.map((o) => `
    <span class="gacha-odd-item cat-${o.category}">
      <span class="gacha-odd-dot" aria-hidden="true"></span>
      <span class="gacha-odd-label">${escapeHtml(o.label)}</span>
      <strong class="gacha-odd-pct">${escapeHtml(o.oddsText)}</strong>
    </span>
  `).join('');

  root.innerHTML = `
    <div class="gacha-odds-row" aria-label="Crate drop probabilities">${oddsHtml}</div>

    <div class="gacha-reel-stage" id="color-gacha-stage">
      <div class="gacha-reel-vignette-left" aria-hidden="true"></div>
      <div class="gacha-reel-vignette-right" aria-hidden="true"></div>
      <div class="gacha-reel-needle" id="color-gacha-needle" aria-hidden="true">
        <span class="gacha-needle-arrow top"></span>
        <span class="gacha-needle-line"></span>
        <span class="gacha-needle-arrow bottom"></span>
      </div>
      <div class="gacha-reel-viewport" id="color-gacha-viewport">
        <div class="gacha-reel-track" id="color-gacha-track"></div>
      </div>
    </div>

    <div class="gacha-controls-row">
      <div class="gacha-cost-info" id="color-gacha-status-text"></div>
      <div class="gacha-btn-group">
        <button type="button" id="color-gacha-spin-btn" class="gacha-spin-btn">
          SPIN CRATE · <span class="falo-coin-icon"></span>${GACHA_SPIN_COST.toLocaleString()}
        </button>
      </div>
    </div>

    <div id="color-gacha-reveal" class="gacha-reveal-card hidden" aria-live="polite"></div>
  `;

  const viewportEl = root.querySelector('#color-gacha-viewport');
  const trackEl = root.querySelector('#color-gacha-track');
  const needleEl = root.querySelector('#color-gacha-needle');
  const spinBtn = root.querySelector('#color-gacha-spin-btn');
  const statusTextEl = root.querySelector('#color-gacha-status-text');
  const revealEl = root.querySelector('#color-gacha-reveal');

  const syncSpinButtonState = () => {
    const coins = ui?.storage?.data?.coins || 0;
    const canAfford = coins >= GACHA_SPIN_COST;

    if (state.isSpinning) {
      spinBtn.disabled = true;
      spinBtn.classList.add('is-spinning');
      spinBtn.textContent = 'SPINNING...';
      if (statusTextEl) {
        statusTextEl.innerHTML = '<span>ROLLING SUPPLY CRATE...</span>';
      }
      return;
    }

    spinBtn.classList.remove('is-spinning');
    spinBtn.disabled = !canAfford;
    spinBtn.classList.toggle('is-unaffordable', !canAfford);
    spinBtn.innerHTML = `SPIN CRATE · <span class="falo-coin-icon"></span>${GACHA_SPIN_COST.toLocaleString()}`;

    if (statusTextEl) {
      statusTextEl.innerHTML = canAfford
        ? ''
        : `<span class="falo-coin-icon"></span><span class="gacha-need-coins">NEED ${(GACHA_SPIN_COST - coins).toLocaleString()} MORE COINS TO SPIN</span>`;
    }
  };

  const renderRevealCard = (reward) => {
    if (!revealEl) return;
    if (!reward) {
      revealEl.classList.add('hidden');
      revealEl.innerHTML = '';
      return;
    }

    const storageData = ui?.storage?.data || {};
    const effectiveType = getEffectiveType(reward);
    const rClass = getRarityClass(reward.rarity);
    let badgeText = String(reward.rarity || 'Common').toUpperCase();
    let titleText = reward.name || 'REWARD';
    let descText = '';
    let artHtml = buildGachaCoinSvg(reward.amount || 2000);
    let actionHtml = '';

    if (reward.isFallbackCoins && effectiveType === 'mythical' && reward.key && COLOR_THEMES[reward.key]) {
      const theme = COLOR_THEMES[reward.key];
      const fill = getThemeFill(theme);
      const stroke = theme.stroke || computeStrokeColor(typeof fill === 'string' ? fill : '#38bdf8');
      badgeText = '★ DUPLICATE MYTHICAL · CONVERTED TO COINS';
      titleText = `${reward.name} → +${(reward.amount || 0).toLocaleString()} COINS`;
      descText = `You already own ${reward.name} — converted into bonus coins.`;
      artHtml = `<div class="gacha-reveal-tank">${generateTankSvg('basic', fill, stroke, 94)}</div>`;
    } else if (reward.isFallbackCoins && effectiveType === 'skin' && reward.key && COLOR_THEMES[reward.key]) {
      const theme = COLOR_THEMES[reward.key];
      const fill = getThemeFill(theme);
      const stroke = theme.stroke || computeStrokeColor(typeof fill === 'string' ? fill : '#00b2e1');
      badgeText = `DUPLICATE ${String(reward.rarity || 'Common').toUpperCase()} SKIN · CONVERTED TO COINS`;
      titleText = `${reward.name} → +${(reward.amount || 0).toLocaleString()} COINS`;
      descText = `You already own ${reward.name} — converted into bonus coins.`;
      artHtml = `<div class="gacha-reveal-tank">${generateTankSvg('basic', fill, stroke, 92)}</div>`;
    } else if (reward.isFallbackCoins && effectiveType === 'tank' && reward.key) {
      const { fill, stroke } = getPlayerColors();
      badgeText = `DUPLICATE TIER ${reward.tier || 2} TANK · CONVERTED TO COINS`;
      titleText = `${reward.name} → +${(reward.amount || 0).toLocaleString()} COINS`;
      descText = `You already own ${reward.name} — converted into bonus coins.`;
      artHtml = `<div class="gacha-reveal-tank">${generateTankSvg(reward.key, fill, stroke, 92)}</div>`;
    } else if (reward.type === 'mythical' && reward.key && COLOR_THEMES[reward.key]) {
      const theme = COLOR_THEMES[reward.key];
      const fill = getThemeFill(theme);
      const stroke = theme.stroke || computeStrokeColor(typeof fill === 'string' ? fill : '#38bdf8');
      badgeText = '★ MYTHICAL SKIN UNLOCKED';
      titleText = reward.name;
      descText = `${theme.desc || 'Exclusive Mythical tank finish.'} Now available under Mythical in Color Themes.`;
      artHtml = `<div class="gacha-reveal-tank">${generateTankSvg('basic', fill, stroke, 96)}</div>`;
      const isEquipped = storageData.activeColor === reward.key;
      actionHtml = `
        <button type="button" class="gacha-equip-btn ${isEquipped ? 'is-equipped' : ''}" data-gacha-equip-skin="${escapeHtml(reward.key)}" ${isEquipped ? 'disabled' : ''}>
          ${isEquipped ? 'EQUIPPED' : 'EQUIP SKIN'}
        </button>
      `;
    } else if (reward.type === 'skin' && reward.key && COLOR_THEMES[reward.key]) {
      const theme = COLOR_THEMES[reward.key];
      const fill = getThemeFill(theme);
      const stroke = theme.stroke || computeStrokeColor(typeof fill === 'string' ? fill : '#00b2e1');
      badgeText = `${String(reward.rarity || 'Common').toUpperCase()} SKIN UNLOCKED`;
      titleText = reward.name;
      descText = theme.desc || 'Added to your Color Themes.';
      artHtml = `<div class="gacha-reveal-tank">${generateTankSvg('basic', fill, stroke, 92)}</div>`;
      const isEquipped = storageData.activeColor === reward.key;
      actionHtml = `
        <button type="button" class="gacha-equip-btn ${isEquipped ? 'is-equipped' : ''}" data-gacha-equip-skin="${escapeHtml(reward.key)}" ${isEquipped ? 'disabled' : ''}>
          ${isEquipped ? 'EQUIPPED' : 'EQUIP SKIN'}
        </button>
      `;
    } else if (reward.type === 'tank' && reward.key) {
      const { fill, stroke } = getPlayerColors();
      badgeText = `TIER ${reward.tier || 2} TANK UNLOCKED`;
      titleText = reward.name;
      descText = 'Added to your Tanks Armory for in-game evolutions.';
      artHtml = `<div class="gacha-reveal-tank">${generateTankSvg(reward.key, fill, stroke, 92)}</div>`;
      const isEquipped = storageData.activeChassis === reward.key;
      actionHtml = `
        <button type="button" class="gacha-equip-btn ${isEquipped ? 'is-equipped' : ''}" data-gacha-equip-tank="${escapeHtml(reward.key)}" ${isEquipped ? 'disabled' : ''}>
          ${isEquipped ? 'EQUIPPED' : 'EQUIP TANK'}
        </button>
      `;
    } else {
      badgeText = reward.isFallbackCoins ? 'COLLECTION BONUS COINS' : 'COIN REWARD';
      titleText = `+${(reward.amount || 0).toLocaleString()} COINS`;
      descText = reward.isFallbackCoins
        ? `${reward.fallbackReason} — converted into bonus coins.`
        : 'Credited straight to your coin balance.';
      artHtml = buildGachaCoinSvg(reward.amount || 2000);
    }

    revealEl.className = `gacha-reveal-card ${rClass}`;
    revealEl.innerHTML = `
      <div class="gacha-reveal-art">${artHtml}</div>
      <div class="gacha-reveal-copy">
        <div class="gacha-reveal-badge">${escapeHtml(badgeText)}</div>
        <div class="gacha-reveal-title">${escapeHtml(titleText)}</div>
        <div class="gacha-reveal-desc">${escapeHtml(descText)}</div>
      </div>
      ${actionHtml ? `<div class="gacha-reveal-actions">${actionHtml}</div>` : ''}
    `;

    const equipSkinBtn = revealEl.querySelector('[data-gacha-equip-skin]');
    if (equipSkinBtn) {
      equipSkinBtn.addEventListener('click', () => {
        const key = equipSkinBtn.getAttribute('data-gacha-equip-skin');
        if (!key) return;
        if (ui.storage.setActiveColor(key)) {
          ui.onColorChangeCallback?.();
          ui.showToast(`EQUIPPED ${String(reward.name || key).toUpperCase()} PAINT THEME`);
          renderRevealCard(reward);
          onSpinCompleted?.(reward, { equippedOnly: true });
        }
      });
    }

    const equipTankBtn = revealEl.querySelector('[data-gacha-equip-tank]');
    if (equipTankBtn) {
      equipTankBtn.addEventListener('click', () => {
        const key = equipTankBtn.getAttribute('data-gacha-equip-tank');
        if (!key) return;
        if (ui.storage.setActiveChassis(key)) {
          ui.onChassisSelect?.(key);
          ui.showToast(`EQUIPPED ${String(reward.name || key).toUpperCase()}`);
          renderRevealCard(reward);
        }
      });
    }
  };

  const populateIdleStrip = () => {
    const idleStrip = buildGachaReelStrip({
      type: 'coins',
      displayType: 'coins',
      key: null,
      name: '5,500 COINS',
      rarity: 'Rare',
      amount: 5500
    });
    trackEl.innerHTML = renderReelItemsHtml(idleStrip);
    trackEl.style.transform = 'translate3d(-140px, 0, 0)';
  };

  const startSpin = () => {
    if (state.isSpinning) return;
    const result = ui.storage.spinColorGacha();
    if (!result?.ok) {
      const need = Math.max(0, GACHA_SPIN_COST - (ui.storage.data.coins || 0));
      ui.showToast(`NEED ${need.toLocaleString()} MORE COINS TO SPIN`);
      syncSpinButtonState();
      return;
    }

    const { reward, coinsAfterSpend, coinsAfterReward } = result;
    const effectiveType = getEffectiveType(reward);
    state.isSpinning = true;
    state.activeReward = reward;

    syncCoinDisplays(ui, coinsAfterSpend);
    revealEl.classList.add('hidden');
    syncSpinButtonState();

    const strip = buildGachaReelStrip(reward);
    trackEl.innerHTML = renderReelItemsHtml(strip);
    trackEl.style.transform = 'translate3d(0px, 0, 0)';

    const firstTile = trackEl.querySelector('.gacha-reel-item');
    const secondTile = trackEl.querySelectorAll('.gacha-reel-item')[1];
    const tileW = firstTile ? firstTile.getBoundingClientRect().width : 116;
    const stride = (firstTile && secondTile)
      ? Math.max(tileW, secondTile.offsetLeft - firstTile.offsetLeft)
      : (tileW + 8);
    const viewportW = viewportEl ? viewportEl.getBoundingClientRect().width : 640;
    const centerX = viewportW / 2;

    const jitter = (Math.random() - 0.5) * tileW * 0.68;
    const winnerCenterX = GACHA_WINNER_INDEX * stride + tileW / 2 + jitter;
    const targetTranslateX = Math.max(0, winnerCenterX - centerX);
    const startTranslateX = 0;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    const durationMs = reducedMotion ? 260 : 5400;
    const startTime = performance.now();
    let lastCrossedIndex = -1;

    const finalizeSpin = () => {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      state.isSpinning = false;
      state.activeFinishFn = null;

      trackEl.style.transform = `translate3d(${(-targetTranslateX).toFixed(2)}px, 0, 0)`;

      const winnerTileEl = trackEl.querySelector(`[data-reel-idx="${GACHA_WINNER_INDEX}"]`);
      if (winnerTileEl) {
        winnerTileEl.classList.add('is-landed');
        const artSlot = winnerTileEl.querySelector('.gacha-reel-item-art');
        const nameSlot = winnerTileEl.querySelector('.gacha-reel-item-name');
        const subSlot = winnerTileEl.querySelector('.gacha-reel-item-sub');

        if (effectiveType === 'mythical' && reward.key) {
          if (artSlot) artSlot.innerHTML = renderTileArtHtml(reward, { revealMythical: true });
          if (nameSlot) nameSlot.textContent = reward.name;
          if (subSlot) {
            subSlot.textContent = reward.isFallbackCoins
              ? `+${(reward.amount || 0).toLocaleString()} COINS`
              : 'MYTHICAL SKIN';
          }
        } else if (reward.isFallbackCoins && (effectiveType === 'tank' || effectiveType === 'skin')) {
          if (subSlot) {
            subSlot.textContent = `+${(reward.amount || 0).toLocaleString()} COINS`;
          }
        }
      }

      syncCoinDisplays(ui, ui.storage.data.coins ?? coinsAfterReward);

      ui._lastColorGachaReward = reward;
      state.lastReward = reward;

      renderRevealCard(reward);
      syncSpinButtonState();

      if (reward.isFallbackCoins && effectiveType !== 'coins') {
        ui.showToast(`DUPLICATE ${String(reward.name).toUpperCase()} — CONVERTED TO +${(reward.amount || 0).toLocaleString()} COINS`);
      } else if (reward.type === 'mythical') {
        ui.showToast(`MYTHICAL UNLOCKED: ${String(reward.name).toUpperCase()}!`);
      } else if (reward.type === 'tank') {
        ui.showToast(`CRATE UNLOCKED: ${String(reward.name).toUpperCase()} (TIER ${reward.tier})`);
      } else if (reward.type === 'skin') {
        ui.showToast(`CRATE UNLOCKED: ${String(reward.name).toUpperCase()} (${String(reward.rarity).toUpperCase()})`);
      } else {
        ui.showToast(`CRATE REWARD: +${(reward.amount || 0).toLocaleString()} COINS`);
      }

      onSpinCompleted?.(reward, { equippedOnly: false });
    };

    state.activeFinishFn = finalizeSpin;

    const tickFrame = (now) => {
      if (!state.isSpinning) return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 4.35);
      const currentX = startTranslateX + (targetTranslateX - startTranslateX) * eased;
      trackEl.style.transform = `translate3d(${(-currentX).toFixed(2)}px, 0, 0)`;

      const currentIdx = Math.floor((currentX + centerX) / stride);
      if (currentIdx !== lastCrossedIndex && currentIdx >= 0) {
        lastCrossedIndex = currentIdx;
        if (needleEl) {
          needleEl.classList.remove('is-ticking');
          void needleEl.offsetWidth;
          needleEl.classList.add('is-ticking');
        }
      }

      if (t >= 1) {
        finalizeSpin();
      } else {
        state.rafId = requestAnimationFrame(tickFrame);
      }
    };

    state.rafId = requestAnimationFrame(tickFrame);
  };

  spinBtn.addEventListener('click', () => startSpin());

  populateIdleStrip();
  syncSpinButtonState();
  if (state.lastReward) {
    renderRevealCard(state.lastReward);
  }

  return root;
}

export function closeColorGachaModal(ui) {
  const modal = document.getElementById('color-gacha-modal');
  cancelActiveColorGachaSpin(ui);
  if (ui?._gachaModalEscHandler) {
    document.removeEventListener('keydown', ui._gachaModalEscHandler);
    ui._gachaModalEscHandler = null;
  }
  if (!modal || modal.classList.contains('hidden')) return;
  if (typeof ui?.closeModal === 'function') {
    ui.closeModal(modal, null, 240);
  } else {
    modal.classList.remove('active');
    setTimeout(() => {
      if (!modal.classList.contains('active')) {
        modal.classList.add('hidden');
      }
    }, 240);
  }
}

export function openColorGachaModal(ui, { onSpinCompleted } = {}) {
  const modal = document.getElementById('color-gacha-modal');
  const bodyEl = document.getElementById('color-gacha-modal-body');
  const closeBtn = document.getElementById('close-color-gacha-btn');
  if (!modal || !bodyEl) return;

  if (!modal.dataset.gachaBound) {
    modal.dataset.gachaBound = '1';
    closeBtn?.addEventListener('click', () => closeColorGachaModal(ui));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeColorGachaModal(ui);
      }
    });
  }

  if (ui._gachaModalEscHandler) {
    document.removeEventListener('keydown', ui._gachaModalEscHandler);
  }
  ui._gachaModalEscHandler = (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      e.preventDefault();
      e.stopPropagation();
      closeColorGachaModal(ui);
    }
  };
  document.addEventListener('keydown', ui._gachaModalEscHandler);

  syncCoinDisplays(ui);
  bodyEl.innerHTML = '';
  const content = buildGachaModalContent(ui, { onSpinCompleted });
  bodyEl.appendChild(content);

  if (typeof ui?.openModal === 'function') {
    ui.openModal(modal);
  } else {
    modal.classList.remove('hidden');
    void modal.offsetWidth;
    modal.classList.add('active');
  }
}
