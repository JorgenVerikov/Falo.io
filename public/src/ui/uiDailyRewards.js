import { COLOR_THEMES, getThemeFill, computeStrokeColor } from '../config/game.config.js';
import {
  getMsUntilLocalMidnight,
  formatResetCountdown,
  pickRandomDailyPreviewTank,
  pickRandomDailyPreviewSkin
} from '../config/dailyRewards.config.js';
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

function renderSingleCoinSvgGroup(cx, cy, r, accent, rim, strokeWidth = 3.4) {
  const innerR = Number((r * 0.65).toFixed(2));
  const innerStroke = Number(Math.max(1.5, strokeWidth * 0.5).toFixed(2));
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

function buildCoinRewardSvg(tier = 1) {
  const accent = tier >= 3 ? '#f59e0b' : '#fbbf24';
  const rim = tier >= 3 ? '#b45309' : '#d97706';
  const count = tier >= 3 ? 3 : (tier === 2 ? 2 : 1);

  if (count === 1) {
    return `
      <svg class="dr-reward-svg" viewBox="0 0 68 64" fill="none" aria-hidden="true">
        ${renderSingleCoinSvgGroup(34, 32, 20, accent, rim, 3.8)}
      </svg>
    `;
  }

  if (count === 2) {
    return `
      <svg class="dr-reward-svg" viewBox="0 0 68 64" fill="none" aria-hidden="true">
        ${renderSingleCoinSvgGroup(22, 38, 15.5, '#f59e0b', '#b45309', 3.3)}
        ${renderSingleCoinSvgGroup(45, 26, 16.5, accent, rim, 3.5)}
      </svg>
    `;
  }

  return `
    <svg class="dr-reward-svg" viewBox="0 0 68 64" fill="none" aria-hidden="true">
      ${renderSingleCoinSvgGroup(19, 41, 14, '#eab308', '#a16207', 3.1)}
      ${renderSingleCoinSvgGroup(49, 41, 14, '#eab308', '#a16207', 3.1)}
      ${renderSingleCoinSvgGroup(34, 21, 15.5, accent, rim, 3.4)}
    </svg>
  `;
}

export class DailyRewardsController {
  constructor(ui) {
    this.ui = ui;
    this.modal = document.getElementById('daily-rewards-modal');
    this.closeBtn = document.getElementById('close-daily-rewards-btn');
    this.claimBtn = document.getElementById('daily-rewards-claim-btn');
    this.gridEl = document.getElementById('daily-rewards-grid');
    this.subtitleEl = document.getElementById('daily-rewards-subtitle');
    this.countdownEl = document.getElementById('daily-rewards-countdown');
    this.coinsEl = document.getElementById('daily-rewards-coins-display');
    this.revealEl = document.getElementById('daily-rewards-reveal');
    this.menuBtn = document.getElementById('main-menu-daily-btn');
    this.menuBadgeEl = document.getElementById('main-menu-daily-badge');

    this.isOpen = false;
    this.countdownTimer = null;
    this.midnightCheckTimer = null;
    this._lastRenderedDateKey = null;
    this._autoShownSessionKey = null;
    this._recentReward = null;
    this._previewTank = null;
    this._previewSkin = null;

    this.bindEvents();
    this.updateMenuButtonState();
    this.startMidnightWatcher();
  }

  rollRandomShowcasePreviews() {
    this._previewTank = pickRandomDailyPreviewTank(Math.random, this._previewTank?.key || null);
    this._previewSkin = pickRandomDailyPreviewSkin(Math.random, this._previewSkin?.key || null);
  }

  ensureShowcasePreviews() {
    if (!this._previewTank) {
      this._previewTank = pickRandomDailyPreviewTank(Math.random);
    }
    if (!this._previewSkin) {
      this._previewSkin = pickRandomDailyPreviewSkin(Math.random);
    }
  }

  bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());
    this.claimBtn?.addEventListener('click', () => this.handleClaim());
    this.menuBtn?.addEventListener('click', () => this.open());

    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });
  }

  startMidnightWatcher() {
    if (this.midnightCheckTimer) return;
    this.midnightCheckTimer = setInterval(() => {
      const status = this.ui?.storage?.getDailyRewardsStatus?.();
      if (!status) return;
      if (this._lastRenderedDateKey && status.todayKey !== this._lastRenderedDateKey) {
        this._recentReward = null;
        this.updateMenuButtonState();
        if (this.isOpen) {
          this.render();
        } else if (!this.ui?.isGameActive?.()) {
          this.maybeAutoOpen();
        }
      } else {
        this.updateMenuButtonState();
      }
    }, 15000);
  }

  startCountdownLoop() {
    if (this.countdownTimer) return;
    this.updateCountdownText();
    this.countdownTimer = setInterval(() => {
      if (!this.isOpen) {
        this.stopCountdownLoop();
        return;
      }
      const status = this.ui?.storage?.getDailyRewardsStatus?.();
      if (status && this._lastRenderedDateKey && status.todayKey !== this._lastRenderedDateKey) {
        this._recentReward = null;
        this.render();
        return;
      }
      this.updateCountdownText();
    }, 1000);
  }

  stopCountdownLoop() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  updateCountdownText() {
    if (!this.countdownEl) return;
    const ms = getMsUntilLocalMidnight(new Date());
    this.countdownEl.textContent = formatResetCountdown(ms);
  }

  updateMenuButtonState() {
    const status = this.ui?.storage?.getDailyRewardsStatus?.();
    if (!status) return;
    if (this.menuBtn) {
      this.menuBtn.classList.toggle('has-claimable', Boolean(status.canClaim));
      const aria = status.canClaim
        ? `Daily Rewards (Day ${status.nextClaimDay} reward ready to claim)`
        : `Daily Rewards (Day ${status.claimedDays} of 7 claimed, resets at 12:00 AM)`;
      this.menuBtn.setAttribute('aria-label', aria);
    }
    if (this.menuBadgeEl) {
      this.menuBadgeEl.textContent = status.canClaim
        ? `DAY ${status.nextClaimDay}`
        : `${status.claimedDays}/7`;
    }
  }

  hasOtherBlockingModalOpen() {
    const u = this.ui;
    if (!u) return false;
    const modals = [
      u.authModal,
      u.legalModal,
      u.armoryModal,
      u.settingsModal,
      u.enemyGlossaryModal,
      u.achievementsModal,
      u.evolutionTreeModal,
      u.allyEvolutionModal,
      u.adminModal,
      u.adminPassModal,
      u.adminUserDataModal,
      u.gameOverModal,
      document.getElementById('coop-lobby-modal')
    ];
    return modals.some((m) => m && !m.classList.contains('hidden'));
  }

  maybeAutoOpen({ force = false } = {}) {
    if (!this.modal || this.isOpen) return false;
    if (this.ui?.isGameActive?.()) return false;
    if (this.hasOtherBlockingModalOpen()) return false;

    const status = this.ui?.storage?.getDailyRewardsStatus?.();
    if (!status || !status.canClaim) {
      this.updateMenuButtonState();
      return false;
    }

    const userKey = this.ui?.storage?.currentUser?.id || 'guest';
    const sessionKey = `${userKey}:${status.todayKey}`;
    if (!force && this._autoShownSessionKey === sessionKey) {
      return false;
    }

    this._autoShownSessionKey = sessionKey;
    this.open();
    return true;
  }

  open() {
    if (!this.modal) return;
    this.rollRandomShowcasePreviews();
    this.render();
    this.ui.openModal(this.modal);
    this.isOpen = true;
    this.startCountdownLoop();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.stopCountdownLoop();
    if (!this.ui.isGameActive()) {
      this.ui.mainMenu?.onShow({ randomize: false });
    }
    this.ui.closeModal(this.modal, null, 360);
  }

  getPlayerColors() {
    const data = this.ui?.storage?.data || {};
    const resolved = resolveThemeFillAndStroke(
      data.activeColor || 'default',
      data.customColor || '#00b2e1',
      data.customColorConfig
    );
    return {
      fill: resolved?.fill || '#00b2e1',
      stroke: resolved?.stroke || '#0083a8'
    };
  }

  renderDayCardArt(day) {
    if (day.type === 'coins') {
      const tier = day.amount >= 2000 ? 3 : (day.amount >= 1000 ? 2 : 1);
      return buildCoinRewardSvg(tier);
    }

    if (day.type === 'tank') {
      this.ensureShowcasePreviews();
      const tankKey = day.claimedDetails?.key || this._previewTank?.key || 'twin';
      const { fill, stroke } = this.getPlayerColors();
      return `<div class="dr-tank-preview-wrap">${generateTankSvg(tankKey, fill, stroke, 108)}</div>`;
    }

    if (day.type === 'skin') {
      this.ensureShowcasePreviews();
      const skinKey = day.claimedDetails?.key || this._previewSkin?.key || 'gestald_blue';
      const theme = COLOR_THEMES[skinKey] || COLOR_THEMES.gestald_blue;
      const fill = getThemeFill(theme);
      const stroke = theme?.stroke || computeStrokeColor(typeof fill === 'string' ? fill : '#00b2e1');
      return `<div class="dr-tank-preview-wrap dr-skin-preview-wrap">${generateTankSvg('basic', fill, stroke, 100)}</div>`;
    }

    return buildCoinRewardSvg(1);
  }

  renderRevealPanel(status) {
    if (!this.revealEl) return;
    const reward = this._recentReward || (status.claimedToday ? status.lastReward : null);
    if (!reward) {
      this.revealEl.classList.add('hidden');
      this.revealEl.innerHTML = '';
      return;
    }

    const storageData = this.ui?.storage?.data || {};
    let artHtml = buildCoinRewardSvg(2);
    let heading = `Day ${reward.day} Claimed`;
    let detailText = '';
    let actionHtml = '';

    if (reward.type === 'coins') {
      artHtml = buildCoinRewardSvg(reward.amount >= 2000 ? 3 : (reward.amount >= 1000 ? 2 : 1));
      heading = `+${(reward.amount || 0).toLocaleString()} Coins Added`;
      detailText = `Day ${reward.day} daily grant credited to your balance.`;
    } else if (reward.type === 'tank') {
      if (reward.key) {
        const { fill, stroke } = this.getPlayerColors();
        artHtml = `<div class="dr-reveal-tank">${generateTankSvg(reward.key, fill, stroke, 84)}</div>`;
        heading = `${reward.name || reward.key} Unlocked`;
        detailText = `Tier ${reward.tier || 2} tank added to your Armory.`;
        const isEquipped = storageData.activeChassis === reward.key;
        actionHtml = `
          <button type="button" class="dr-equip-btn ${isEquipped ? 'is-equipped' : ''}" data-equip-tank="${escapeHtml(reward.key)}" ${isEquipped ? 'disabled' : ''}>
            ${isEquipped ? 'Equipped' : 'Equip Tank'}
          </button>
        `;
      } else {
        artHtml = buildCoinRewardSvg(3);
        heading = `+${(reward.fallbackCoins || reward.amount || 0).toLocaleString()} Coins Added`;
        detailText = 'All Tier 2 to Tier 4 tanks are already unlocked, so you received bonus coins instead.';
      }
    } else if (reward.type === 'skin') {
      if (reward.key && COLOR_THEMES[reward.key]) {
        const theme = COLOR_THEMES[reward.key];
        const fill = getThemeFill(theme);
        const stroke = theme.stroke || computeStrokeColor(fill);
        artHtml = `<div class="dr-reveal-tank">${generateTankSvg('basic', fill, stroke, 84)}</div>`;
        heading = `${reward.name || theme.name} Unlocked`;
        detailText = `${reward.rarity || theme.rarity || 'Common'} skin added to your Color Themes.`;
        const isEquipped = storageData.activeColor === reward.key;
        actionHtml = `
          <button type="button" class="dr-equip-btn ${isEquipped ? 'is-equipped' : ''}" data-equip-skin="${escapeHtml(reward.key)}" ${isEquipped ? 'disabled' : ''}>
            ${isEquipped ? 'Equipped' : 'Equip Skin'}
          </button>
        `;
      } else {
        artHtml = buildCoinRewardSvg(3);
        heading = `+${(reward.fallbackCoins || reward.amount || 0).toLocaleString()} Coins Added`;
        detailText = 'All Common to Epic skins are already unlocked, so you received bonus coins instead.';
      }
    }

    this.revealEl.classList.remove('hidden');
    this.revealEl.innerHTML = `
      <div class="dr-reveal-inner">
        <div class="dr-reveal-art">${artHtml}</div>
        <div class="dr-reveal-copy">
          <div class="dr-reveal-title">${escapeHtml(heading)}</div>
          <div class="dr-reveal-desc">${escapeHtml(detailText)}</div>
        </div>
        ${actionHtml ? `<div class="dr-reveal-actions">${actionHtml}</div>` : ''}
      </div>
    `;

    const equipTankBtn = this.revealEl.querySelector('[data-equip-tank]');
    if (equipTankBtn) {
      equipTankBtn.addEventListener('click', () => {
        const key = equipTankBtn.getAttribute('data-equip-tank');
        if (!key) return;
        if (this.ui?.storage?.setActiveChassis?.(key)) {
          this.ui?.onChassisSelect?.(key);
          this.ui?.refreshAllUIFromStorage?.();
          this.ui?.showToast(`EQUIPPED ${String(reward.name || key).toUpperCase()}`);
          this.render();
        }
      });
    }

    const equipSkinBtn = this.revealEl.querySelector('[data-equip-skin]');
    if (equipSkinBtn) {
      equipSkinBtn.addEventListener('click', () => {
        const key = equipSkinBtn.getAttribute('data-equip-skin');
        if (!key) return;
        if (this.ui?.storage?.setActiveColor?.(key)) {
          this.ui?.onColorChangeCallback?.();
          this.ui?.refreshAllUIFromStorage?.();
          this.ui?.showToast(`EQUIPPED ${String(reward.name || key).toUpperCase()}`);
          this.render();
        }
      });
    }
  }

  render() {
    const storage = this.ui?.storage;
    if (!storage) return;
    const status = storage.getDailyRewardsStatus(new Date());
    this._lastRenderedDateKey = status.todayKey;

    if (this.coinsEl) {
      this.coinsEl.textContent = (storage.data?.coins || 0).toLocaleString();
    }

    if (this.subtitleEl) {
      const cycleText = status.canClaim
        ? `Day ${status.nextClaimDay} of 7 available`
        : (status.claimedDays >= 7
            ? 'Cycle complete · Day 1 starts after reset'
            : `Day ${status.claimedDays} of 7 claimed`);
      this.subtitleEl.textContent = cycleText;
    }

    this.updateCountdownText();
    this.updateMenuButtonState();

    if (this.gridEl) {
      this.gridEl.innerHTML = status.days.map((day) => {
        const isMilestone = day.type === 'tank' || day.type === 'skin';
        const isWide = day.day === 7;
        const statusLabel = day.status === 'claimed'
          ? 'Claimed'
          : (day.status === 'claimable' ? 'Ready' : 'Upcoming');

        let titleText = day.title;
        let subText = day.subtitle;
        if (day.status === 'claimed' && day.claimedDetails) {
          if (day.type === 'tank' && day.claimedDetails.name) {
            titleText = day.claimedDetails.name.toUpperCase();
            subText = `Tier ${day.claimedDetails.tier || 2} Tank`;
          } else if (day.type === 'skin' && day.claimedDetails.name) {
            titleText = day.claimedDetails.name.toUpperCase();
            subText = `${day.claimedDetails.rarity || 'Common'} Skin`;
          } else if (day.claimedDetails.fallbackCoins > 0) {
            titleText = `+${day.claimedDetails.fallbackCoins.toLocaleString()} COINS`;
            subText = 'Collection Complete Bonus';
          }
        }

        const classes = [
          'dr-day-card',
          `is-${day.status}`,
          `type-${day.type}`,
          isMilestone ? 'is-milestone' : '',
          isWide ? 'is-day-seven' : ''
        ].filter(Boolean).join(' ');

        const interactiveAttr = day.status === 'claimable'
          ? 'role="button" tabindex="0" data-claim-day="true" aria-label="Claim Day ' + day.day + ' Reward"'
          : '';

        return `
          <div class="${classes}" ${interactiveAttr}>
            <div class="dr-day-top">
              <span class="dr-day-num">DAY ${day.day}</span>
              <span class="dr-day-state is-${day.status}">${statusLabel}</span>
            </div>
            <div class="dr-day-body">
              <div class="dr-day-art">${this.renderDayCardArt(day)}</div>
              <div class="dr-day-info">
                <div class="dr-day-title">${escapeHtml(titleText)}</div>
                <div class="dr-day-sub">${escapeHtml(subText)}</div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      const claimableCard = this.gridEl.querySelector('[data-claim-day="true"]');
      if (claimableCard) {
        claimableCard.addEventListener('click', () => this.handleClaim());
        claimableCard.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.handleClaim();
          }
        });
      }
    }

    this.renderRevealPanel(status);

    if (this.claimBtn) {
      if (status.canClaim) {
        this.claimBtn.disabled = false;
        this.claimBtn.classList.remove('is-claimed');
        this.claimBtn.textContent = `CLAIM DAY ${status.nextClaimDay} REWARD`;
      } else {
        this.claimBtn.disabled = true;
        this.claimBtn.classList.add('is-claimed');
        this.claimBtn.textContent = 'CLAIMED FOR TODAY';
      }
    }
  }

  handleClaim() {
    const storage = this.ui?.storage;
    if (!storage) return;
    const result = storage.claimDailyReward(new Date());
    if (!result?.claimed) {
      this.render();
      return;
    }

    const reward = result.reward;
    this._recentReward = reward;

    if (reward.type === 'coins') {
      this.ui.showToast(`DAILY REWARD: +${reward.amount.toLocaleString()} COINS`);
    } else if (reward.type === 'tank') {
      if (reward.key) {
        this.ui.showToast(`DAILY REWARD: UNLOCKED ${String(reward.name || reward.key).toUpperCase()} (TIER ${reward.tier})`);
      } else {
        this.ui.showToast(`DAILY REWARD: +${reward.fallbackCoins.toLocaleString()} BONUS COINS`);
      }
    } else if (reward.type === 'skin') {
      if (reward.key) {
        this.ui.showToast(`DAILY REWARD: UNLOCKED ${String(reward.name || reward.key).toUpperCase()} (${String(reward.rarity || '').toUpperCase()})`);
      } else {
        this.ui.showToast(`DAILY REWARD: +${reward.fallbackCoins.toLocaleString()} BONUS COINS`);
      }
    }

    this.ui.refreshAllUIFromStorage?.();
    this.render();
  }
}
