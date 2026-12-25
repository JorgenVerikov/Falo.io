import {
  CONFIG,
  computeStrokeColor,
  resolveThemeFillAndStroke,
  getCustomColorInput,
  resolveCssFill
} from '../core/config.js';
import { ACHIEVEMENTS_CONFIG } from '../config/achievements.config.js';
import {
  MAX_PLAYER_BIO_LENGTH,
  formatAccountId,
  formatCooldownDuration,
  sanitizeAvatarUrl,
  sanitizePlayerBio
} from '../core/storage.js';
import { drawTankPreview, generateTankSvg } from './uiPreviews.js';
import { getResponsiveCanvasDpr } from '../core/mobileControls.js';
import { getChassisDisplayTier } from '../core/progression.js';
import { isValidUuid } from '../core/friendsService.js';

function formatPlayTime(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  if (sec < 60) return sec > 0 ? `${sec}s` : '0m';
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
}

function getSkinDisplayMeta(activeColor = 'default', customColorConfig = null) {
  if (activeColor === 'custom') {
    const isGrad = Boolean(customColorConfig && customColorConfig.mode === 'gradient');
    return {
      name: isGrad ? 'Custom Gradient' : 'Custom Paint',
      rarity: 'Custom'
    };
  }
  const normalized = (activeColor === 'cyan' || activeColor === 'classic') ? 'default' : activeColor;
  const theme = CONFIG.COLOR_THEMES?.[normalized] || CONFIG.COLOR_THEMES?.default;
  if (!theme) {
    return { name: 'Classic Blue', rarity: 'Standard' };
  }
  const rawRarity = theme.rarity ? String(theme.rarity) : 'Standard';
  const rarity = rawRarity.charAt(0).toUpperCase() + rawRarity.slice(1).toLowerCase();
  return {
    name: theme.name || 'Classic Blue',
    rarity
  };
}

function resolveChassisKey(rawKey, fallback = 'basic') {
  if (typeof rawKey === 'string' && CONFIG.CHASSIS && Object.prototype.hasOwnProperty.call(CONFIG.CHASSIS, rawKey)) {
    return rawKey;
  }
  return (CONFIG.CHASSIS && Object.prototype.hasOwnProperty.call(CONFIG.CHASSIS, fallback)) ? fallback : 'basic';
}

export class PlayerProfileController {
  constructor(uiMgr) {
    this.ui = uiMgr;
    this.modal = document.getElementById('player-profile-modal');
    this.titleEl = document.getElementById('profile-modal-title');
    this.headerLevelEl = document.getElementById('profile-header-level');
    this.idBadgeEl = document.getElementById('profile-header-id');
    this.copyIdBtn = document.getElementById('profile-copy-id-btn');
    this.closeBtn = document.getElementById('close-profile-modal-btn');

    this.avatarImgEl = document.getElementById('profile-avatar-img');
    this.avatarFallbackEl = document.getElementById('profile-avatar-fallback');
    this.tankCanvas = document.getElementById('profile-tank-canvas');
    this.ctx = this.tankCanvas ? this.tankCanvas.getContext('2d') : null;
    this.skinSwatchEl = document.getElementById('profile-skin-swatch');
    this.skinNameEl = document.getElementById('profile-skin-name');
    this.skinMetaEl = document.getElementById('profile-skin-meta');

    this.selfShowcaseTools = document.getElementById('profile-self-showcase-tools');
    this.showcaseChassisSelect = document.getElementById('profile-showcase-chassis-select');
    this.openArmorySkinsBtn = document.getElementById('profile-open-armory-skins-btn');
    this.openAccountSettingsBtn = document.getElementById('profile-open-account-settings-btn');

    this.editSection = document.getElementById('profile-edit-section');
    this.inspectSection = document.getElementById('profile-inspect-section');
    this.usernameInput = document.getElementById('profile-username-input');
    this.usernameCooldownEl = document.getElementById('profile-username-cooldown');
    this.bioInput = document.getElementById('profile-bio-input');
    this.bioCounterEl = document.getElementById('profile-bio-counter');
    this.saveBtn = document.getElementById('profile-save-btn');
    this.saveStatusEl = document.getElementById('profile-save-status');

    this.inspectNameEl = document.getElementById('profile-inspect-name');
    this.inspectMetaEl = document.getElementById('profile-inspect-meta');
    this.inspectBioEl = document.getElementById('profile-inspect-bio');
    this.inspectFriendActionsEl = document.getElementById('profile-inspect-friend-actions');
    this.inspectEditSelfBtn = document.getElementById('profile-inspect-edit-self-btn');
    this._inspectConfirmRemove = false;

    this.levelCardEl = document.getElementById('profile-level-card');
    this.levelTitleEl = document.getElementById('profile-level-title');
    this.levelXpTextEl = document.getElementById('profile-level-xp-text');
    this.levelTrackEl = document.getElementById('profile-level-track');
    this.levelFillEl = document.getElementById('profile-level-fill');

    this.statHighScoreEl = document.getElementById('profile-stat-highscore');
    this.statMaxWaveEl = document.getElementById('profile-stat-maxwave');
    this.statEnemiesEl = document.getElementById('profile-stat-enemies');
    this.statBossesEl = document.getElementById('profile-stat-bosses');
    this.statShapesEl = document.getElementById('profile-stat-shapes');
    this.statPlaytimeEl = document.getElementById('profile-stat-playtime');
    this.statAchievementsEl = document.getElementById('profile-stat-achievements');
    this.statCollectionEl = document.getElementById('profile-stat-collection');

    this.mode = 'self'; // 'self' | 'inspect'
    this.activeTarget = null;
    this.isOpen = false;
    this.rafId = null;
    this.lastFrameTime = performance.now();
    this.spinAngle = -0.35;
    this.pointerActive = false;
    this.pointerX = 0;
    this.pointerY = 0;
    this._onPointerMove = (e) => {
      this.pointerActive = true;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
    };
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    this._saveStatusTimer = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());

    this.avatarImgEl?.addEventListener('error', () => {
      this._showAvatarFallback();
    });

    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });

    this.copyIdBtn?.addEventListener('click', async () => {
      const id = this.activeTarget?.accountId;
      if (!id) return;
      try {
        await navigator.clipboard.writeText(id);
        this.ui?.showToast?.(`COPIED USER ID ${id}`);
      } catch {
        this.ui?.showToast?.(`USER ID: ${id}`);
      }
    });

    this.bioInput?.addEventListener('input', () => {
      this._updateBioCounter();
    });

    this.usernameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this._saveSelfProfile();
      }
    });

    this.saveBtn?.addEventListener('click', () => {
      this._saveSelfProfile();
    });

    this.showcaseChassisSelect?.addEventListener('change', () => {
      if (this.mode !== 'self') return;
      const chosen = resolveChassisKey(this.showcaseChassisSelect.value, 'basic');
      this.ui?.storage?.setProfileShowcaseChassis?.(chosen);
      this.activeTarget = this._buildSelfTarget();
      this._renderShowcaseMeta();
      this.ui?.syncProfileDisplays?.();
      this._notifyCoopProfileUpdated();
      this._drawCanvasFrame();
    });

    this.openArmorySkinsBtn?.addEventListener('click', () => {
      this.close();
      this.ui?.openArmoryToTab?.('colors');
    });

    this.openAccountSettingsBtn?.addEventListener('click', () => {
      this.close();
      if (this.ui?.storage?.currentUser) {
        this.ui?.openSettingsToTab?.('account');
      } else {
        this.ui?.showAuthModal?.();
      }
    });

    this.inspectEditSelfBtn?.addEventListener('click', () => {
      this.openSelf();
    });

    window.addEventListener('resize', () => {
      if (this.isOpen) {
        this._resizeCanvas();
        this._drawCanvasFrame();
      }
    });
  }

  _updateBioCounter() {
    if (!this.bioCounterEl || !this.bioInput) return;
    const len = this.bioInput.value.length;
    this.bioCounterEl.textContent = `${len} / ${MAX_PLAYER_BIO_LENGTH}`;
  }

  _syncUsernameCooldownUI() {
    const info = this.ui?.storage?.getUsernameCooldownInfo?.() || { canChange: true, remainingMs: 0 };
    if (this.usernameInput) {
      this.usernameInput.disabled = !info.canChange;
    }
    if (this.usernameCooldownEl) {
      if (info.canChange) {
        this.usernameCooldownEl.textContent = 'Once every 7 days';
        this.usernameCooldownEl.classList.remove('is-locked');
      } else {
        this.usernameCooldownEl.textContent = `Locked · ${formatCooldownDuration(info.remainingMs)} left`;
        this.usernameCooldownEl.classList.add('is-locked');
      }
    }
  }

  _buildSelfTarget() {
    const storage = this.ui?.storage;
    const data = storage?.data || {};
    const activeColor = data.activeColor || 'default';
    const customColorInput = getCustomColorInput(data);
    const { fillColor, strokeColor } = resolveThemeFillAndStroke(
      activeColor,
      customColorInput,
      '#00b2e1',
      '#0083a8'
    );
    const unlocked = Array.isArray(data.unlockedChassis) && data.unlockedChassis.length > 0
      ? data.unlockedChassis
      : ['basic'];
    const preferredShowcase = data.profileShowcaseChassis && unlocked.includes(data.profileShowcaseChassis)
      ? data.profileShowcaseChassis
      : (data.activeChassis || 'basic');
    const showcaseChassis = resolveChassisKey(preferredShowcase, 'basic');
    const accountId = storage?.getFormattedAccountId?.() || null;
    const accountLevelState = storage?.getAccountLevelState?.() || {
      level: 1,
      currentXp: 0,
      nextLevelXp: 120,
      totalXp: 0,
      progress: 0,
      isMaxLevel: false
    };
    const stats = storage?.getProfileStats?.() || {
      accountLevel: accountLevelState.level,
      accountXp: accountLevelState.totalXp,
      highScore: 0,
      maxWave: 1,
      enemiesDestroyed: 0,
      bossesKilled: 0,
      shapesDestroyed: 0,
      totalPlayTimeSec: 0,
      unlockedChassisCount: unlocked.length,
      unlockedColorsCount: 1,
      unlockedAchievementsCount: 0,
      totalAchievementsCount: ACHIEVEMENTS_CONFIG.length
    };

    return {
      isSelf: true,
      isGuest: !Boolean(storage?.currentUser),
      name: storage?.getProfileUsername?.() || '',
      bio: sanitizePlayerBio(data.playerBio || ''),
      accountId,
      accountLevel: accountLevelState.level,
      accountLevelState,
      avatarUrl: storage?.getAvatarUrl?.() || null,
      roleLabel: storage?.currentUser ? 'Signed-In Account' : 'Guest Profile',
      showcaseChassis,
      activeColor,
      customColorConfig: (customColorInput && typeof customColorInput === 'object') ? customColorInput : null,
      fillColor,
      strokeColor,
      stats
    };
  }

  _buildInspectTarget(member, { isSelf = false } = {}) {
    const safeMember = member && typeof member === 'object' ? member : {};
    const activeColor = safeMember.activeColor || 'default';
    const customCfg = safeMember.customColorConfig || null;
    const fillColor = safeMember.fillColor || '#00b2e1';
    const strokeColor = safeMember.strokeColor || computeStrokeColor(fillColor);
    const showcaseChassis = resolveChassisKey(safeMember.showcaseChassis || 'basic', 'basic');
    const accountId = formatAccountId(safeMember.accountId);
    const isGuest = safeMember.isGuest !== false && !accountId;
    const rawStats = (safeMember.stats && typeof safeMember.stats === 'object') ? safeMember.stats : {};
    const accountLevel = Math.max(1, Math.min(999, Math.floor(Number(safeMember.accountLevel ?? rawStats.accountLevel ?? 1) || 1)));
    const safeUsername = (typeof safeMember.username === 'string' && safeMember.username.trim())
      ? safeMember.username.trim().slice(0, 20)
      : 'No Username Set';

    const safeRoleLabel = (typeof safeMember.roleLabel === 'string' && safeMember.roleLabel.trim())
      ? safeMember.roleLabel.trim().slice(0, 32)
      : (safeMember.isHost ? 'Squad Host' : 'Squad Member');

    return {
      isSelf: Boolean(isSelf),
      isGuest,
      userId: isValidUuid(safeMember.userId) ? safeMember.userId.trim() : null,
      friendshipId: isValidUuid(safeMember.friendshipId) ? safeMember.friendshipId.trim() : null,
      relation: typeof safeMember.relation === 'string' ? safeMember.relation : 'none',
      name: safeUsername,
      bio: sanitizePlayerBio(safeMember.bio || ''),
      accountId,
      accountLevel,
      accountLevelState: isSelf ? (this.ui?.storage?.getAccountLevelState?.() || null) : null,
      avatarUrl: sanitizeAvatarUrl(safeMember.avatarUrl),
      roleLabel: safeRoleLabel,
      showcaseChassis,
      activeColor,
      customColorConfig: customCfg,
      fillColor,
      strokeColor,
      stats: {
        accountLevel,
        highScore: Math.max(0, Math.floor(Number(rawStats.highScore) || 0)),
        maxWave: Math.max(1, Math.floor(Number(rawStats.maxWave) || 1)),
        enemiesDestroyed: Math.max(0, Math.floor(Number(rawStats.enemiesDestroyed) || 0)),
        bossesKilled: Math.max(0, Math.floor(Number(rawStats.bossesKilled) || 0)),
        shapesDestroyed: Math.max(0, Math.floor(Number(rawStats.shapesDestroyed) || 0)),
        totalPlayTimeSec: Math.max(0, Math.floor(Number(rawStats.totalPlayTimeSec) || 0)),
        unlockedChassisCount: Math.max(1, Math.floor(Number(rawStats.unlockedChassisCount) || 1)),
        unlockedColorsCount: Math.max(1, Math.floor(Number(rawStats.unlockedColorsCount) || 1)),
        unlockedAchievementsCount: Math.max(0, Math.floor(Number(rawStats.unlockedAchievementsCount) || 0)),
        totalAchievementsCount: ACHIEVEMENTS_CONFIG.length
      }
    };
  }

  _populateChassisOptions(selectedKey) {
    if (!this.showcaseChassisSelect) return;
    const unlocked = Array.isArray(this.ui?.storage?.data?.unlockedChassis)
      ? this.ui.storage.data.unlockedChassis
      : ['basic'];
    const valid = unlocked
      .filter(k => Boolean(CONFIG.CHASSIS?.[k]))
      .sort((a, b) => {
        const tierA = getChassisDisplayTier(a);
        const tierB = getChassisDisplayTier(b);
        if (tierA !== tierB) return tierA - tierB;
        const nameA = CONFIG.CHASSIS[a]?.name || a;
        const nameB = CONFIG.CHASSIS[b]?.name || b;
        return nameA.localeCompare(nameB);
      });

    this.showcaseChassisSelect.innerHTML = '';
    for (let i = 0; i < valid.length; i++) {
      const key = valid[i];
      const cfg = CONFIG.CHASSIS[key];
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = `${cfg?.name || key} (Tier ${getChassisDisplayTier(key)})`;
      if (key === selectedKey) opt.selected = true;
      this.showcaseChassisSelect.appendChild(opt);
    }
    if (selectedKey && valid.includes(selectedKey)) {
      this.showcaseChassisSelect.value = selectedKey;
    }
  }

  _showAvatarFallback() {
    const target = this.activeTarget;
    if (this.avatarImgEl) {
      this.avatarImgEl.classList.add('hidden');
      this.avatarImgEl.removeAttribute('src');
      delete this.avatarImgEl.dataset.avatarUrl;
    }
    if (this.avatarFallbackEl) {
      const chassisKey = resolveChassisKey(target?.showcaseChassis || 'basic', 'basic');
      const fill = target?.fillColor || '#00b2e1';
      const stroke = target?.strokeColor || '#0083a8';
      this.avatarFallbackEl.innerHTML = generateTankSvg(chassisKey, fill, stroke, 98);
      this.avatarFallbackEl.classList.remove('hidden');
    }
  }

  _renderAvatar() {
    const target = this.activeTarget;
    const url = sanitizeAvatarUrl(target?.avatarUrl);
    if (!url || !this.avatarImgEl) {
      this._showAvatarFallback();
      return;
    }
    if (this.avatarFallbackEl) {
      this.avatarFallbackEl.classList.add('hidden');
    }
    if (this.avatarImgEl.dataset.avatarUrl !== url) {
      this.avatarImgEl.dataset.avatarUrl = url;
      this.avatarImgEl.src = url;
    }
    this.avatarImgEl.classList.remove('hidden');
  }

  _renderShowcaseMeta() {
    const target = this.activeTarget;
    if (!target) return;

    this._renderAvatar();
    const skinMeta = getSkinDisplayMeta(target.activeColor, target.customColorConfig);
    const chassisName = CONFIG.CHASSIS?.[target.showcaseChassis]?.name || 'Basic Tank';

    if (this.skinSwatchEl) {
      this.skinSwatchEl.style.background = resolveCssFill(target.fillColor);
      this.skinSwatchEl.style.borderColor = target.strokeColor;
    }
    if (this.skinNameEl) {
      this.skinNameEl.textContent = skinMeta.name;
    }
    if (this.skinMetaEl) {
      this.skinMetaEl.textContent = `${skinMeta.rarity} Skin · ${chassisName}`;
    }
  }

  _renderStats() {
    const target = this.activeTarget;
    const stats = target?.stats;
    if (!stats) return;
    const level = Math.max(1, Math.floor(Number(target?.accountLevel ?? stats.accountLevel ?? 1) || 1));
    const levelState = target?.accountLevelState || null;
    if (this.levelTitleEl) {
      this.levelTitleEl.textContent = `Account Level ${level}`;
    }
    if (this.levelXpTextEl) {
      if (levelState) {
        this.levelXpTextEl.textContent = levelState.isMaxLevel
          ? 'MAX LEVEL'
          : `${levelState.currentXp.toLocaleString()} / ${levelState.nextLevelXp.toLocaleString()} XP`;
      } else {
        this.levelXpTextEl.textContent = `LVL ${level}`;
      }
    }
    if (this.levelTrackEl) {
      this.levelTrackEl.classList.toggle('hidden', !levelState);
    }
    if (this.levelFillEl && levelState) {
      this.levelFillEl.style.width = `${Math.max(0, Math.min(100, levelState.progress * 100)).toFixed(1)}%`;
    }
    if (this.statHighScoreEl) this.statHighScoreEl.textContent = stats.highScore.toLocaleString();
    if (this.statMaxWaveEl) this.statMaxWaveEl.textContent = `Wave ${stats.maxWave}`;
    if (this.statEnemiesEl) this.statEnemiesEl.textContent = stats.enemiesDestroyed.toLocaleString();
    if (this.statBossesEl) this.statBossesEl.textContent = stats.bossesKilled.toLocaleString();
    if (this.statShapesEl) this.statShapesEl.textContent = stats.shapesDestroyed.toLocaleString();
    if (this.statPlaytimeEl) this.statPlaytimeEl.textContent = formatPlayTime(stats.totalPlayTimeSec);
    if (this.statAchievementsEl) {
      this.statAchievementsEl.textContent = `${stats.unlockedAchievementsCount} / ${stats.totalAchievementsCount}`;
    }
    if (this.statCollectionEl) {
      this.statCollectionEl.textContent = `${stats.unlockedChassisCount} Tanks · ${stats.unlockedColorsCount} Skins`;
    }
  }

  _renderModalContent() {
    const target = this.activeTarget;
    if (!target) return;

    const isSelfMode = this.mode === 'self';
    const level = Math.max(1, Math.floor(Number(target.accountLevel ?? target.stats?.accountLevel ?? 1) || 1));

    if (this.titleEl) {
      this.titleEl.textContent = isSelfMode ? 'PLAYER PROFILE' : 'PILOT PROFILE';
    }
    if (this.headerLevelEl) {
      this.headerLevelEl.textContent = `LVL ${level}`;
    }
    if (this.idBadgeEl) {
      if (target.accountId) {
        this.idBadgeEl.textContent = `ID ${target.accountId}`;
      } else if (target.isGuest) {
        this.idBadgeEl.textContent = 'Guest Profile';
      } else {
        this.idBadgeEl.textContent = 'ID Pending Sync';
      }
    }
    if (this.copyIdBtn) {
      this.copyIdBtn.classList.toggle('hidden', !target.accountId);
    }

    if (this.selfShowcaseTools) {
      this.selfShowcaseTools.classList.toggle('hidden', !isSelfMode);
    }
    if (this.openAccountSettingsBtn) {
      this.openAccountSettingsBtn.textContent = this.ui?.storage?.currentUser
        ? 'Account Settings'
        : 'Log In / Sync';
    }
    if (this.editSection) {
      this.editSection.classList.toggle('hidden', !isSelfMode);
    }
    if (this.inspectSection) {
      this.inspectSection.classList.toggle('hidden', isSelfMode);
    }

    if (isSelfMode) {
      this._populateChassisOptions(target.showcaseChassis);
      if (this.usernameInput) {
        this.usernameInput.value = target.name;
      }
      this._syncUsernameCooldownUI();
      if (this.bioInput) {
        this.bioInput.value = target.bio;
        this._updateBioCounter();
      }
      if (this.saveStatusEl) {
        this.saveStatusEl.textContent = '';
      }
    } else {
      if (this.inspectNameEl) {
        this.inspectNameEl.textContent = target.name || 'No Username Set';
      }
      if (this.inspectMetaEl) {
        const idText = target.accountId
          ? `ID ${target.accountId}`
          : (target.isGuest ? 'Guest' : 'Registered Pilot');
        this.inspectMetaEl.textContent = `${target.roleLabel} · ${idText}`;
      }
      if (this.inspectBioEl) {
        if (target.bio) {
          this.inspectBioEl.textContent = target.bio;
          this.inspectBioEl.classList.remove('is-empty');
        } else {
          this.inspectBioEl.textContent = 'No bio set yet.';
          this.inspectBioEl.classList.add('is-empty');
        }
      }
      if (this.inspectEditSelfBtn) {
        this.inspectEditSelfBtn.classList.toggle('hidden', !target.isSelf);
      }
      this._inspectConfirmRemove = false;
      this.refreshInspectFriendActions();
    }

    this._renderShowcaseMeta();
    this._renderStats();
  }

  refreshInspectFriendActions() {
    if (!this.inspectFriendActionsEl) return;
    this.inspectFriendActionsEl.innerHTML = '';

    const target = this.activeTarget;
    const friendsCtrl = this.ui?.friends;
    const selfUid = this.ui?.storage?.currentUser?.id || null;

    if (
      this.mode !== 'inspect' ||
      !target ||
      target.isSelf ||
      !target.userId ||
      !selfUid ||
      target.userId.toLowerCase() === selfUid.toLowerCase() ||
      !friendsCtrl
    ) {
      this.inspectFriendActionsEl.classList.add('hidden');
      return;
    }

    const liveRel = friendsCtrl.getRelationForUser(target.userId);
    const relation = liveRel.relation !== 'none' ? liveRel.relation : (target.relation || 'none');
    const friendshipId = liveRel.friendshipId || target.friendshipId || null;
    target.relation = relation;
    target.friendshipId = friendshipId;

    const card = {
      userId: target.userId,
      friendshipId,
      username: target.name,
      relation
    };
    const isBusy = friendsCtrl.busyUserIds?.has(target.userId);

    this.inspectFriendActionsEl.classList.remove('hidden');

    if (relation === 'friend') {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'profile-btn danger';
      removeBtn.disabled = Boolean(isBusy);
      removeBtn.textContent = isBusy ? '...' : (this._inspectConfirmRemove ? 'CONFIRM REMOVE' : 'REMOVE FRIEND');
      removeBtn.addEventListener('click', async () => {
        if (!this._inspectConfirmRemove) {
          this._inspectConfirmRemove = true;
          this.refreshInspectFriendActions();
          return;
        }
        this._inspectConfirmRemove = false;
        const ok = await friendsCtrl.removeFriend(card);
        if (ok && this.activeTarget?.userId === target.userId) {
          this.activeTarget.relation = 'none';
          this.activeTarget.friendshipId = null;
          this.refreshInspectFriendActions();
        }
      });
      this.inspectFriendActionsEl.appendChild(removeBtn);
    } else if (relation === 'incoming' && friendshipId) {
      const acceptBtn = document.createElement('button');
      acceptBtn.type = 'button';
      acceptBtn.className = 'profile-btn success';
      acceptBtn.disabled = Boolean(isBusy);
      acceptBtn.textContent = isBusy ? '...' : 'ACCEPT REQUEST';
      acceptBtn.addEventListener('click', async () => {
        const ok = await friendsCtrl.respondFriendRequest(card, 'accept');
        if (ok && this.activeTarget?.userId === target.userId) {
          this.activeTarget.relation = 'friend';
          this.refreshInspectFriendActions();
        }
      });

      const declineBtn = document.createElement('button');
      declineBtn.type = 'button';
      declineBtn.className = 'profile-btn danger';
      declineBtn.disabled = Boolean(isBusy);
      declineBtn.textContent = 'DECLINE';
      declineBtn.addEventListener('click', async () => {
        const ok = await friendsCtrl.respondFriendRequest(card, 'decline');
        if (ok && this.activeTarget?.userId === target.userId) {
          this.activeTarget.relation = 'none';
          this.activeTarget.friendshipId = null;
          this.refreshInspectFriendActions();
        }
      });

      this.inspectFriendActionsEl.appendChild(acceptBtn);
      this.inspectFriendActionsEl.appendChild(declineBtn);
    } else if (relation === 'outgoing' && friendshipId) {
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'profile-btn secondary';
      cancelBtn.disabled = Boolean(isBusy);
      cancelBtn.textContent = isBusy ? '...' : 'CANCEL REQUEST';
      cancelBtn.addEventListener('click', async () => {
        const ok = await friendsCtrl.respondFriendRequest(card, 'cancel');
        if (ok && this.activeTarget?.userId === target.userId) {
          this.activeTarget.relation = 'none';
          this.activeTarget.friendshipId = null;
          this.refreshInspectFriendActions();
        }
      });
      this.inspectFriendActionsEl.appendChild(cancelBtn);
    } else {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'profile-btn primary';
      addBtn.disabled = Boolean(isBusy);
      addBtn.textContent = isBusy ? 'SENDING...' : 'ADD FRIEND';
      addBtn.addEventListener('click', async () => {
        const ok = await friendsCtrl.sendFriendRequest(card);
        if (ok && this.activeTarget?.userId === target.userId) {
          const updated = friendsCtrl.getRelationForUser(target.userId);
          this.activeTarget.relation = updated.relation !== 'none' ? updated.relation : 'outgoing';
          this.activeTarget.friendshipId = updated.friendshipId;
          this.refreshInspectFriendActions();
        }
      });
      this.inspectFriendActionsEl.appendChild(addBtn);
    }
  }

  async _saveSelfProfile() {
    if (this.mode !== 'self' || this._isSavingProfile) return;
    const storage = this.ui?.storage;
    const cdInfo = storage?.getUsernameCooldownInfo?.() || { canChange: true, remainingMs: 0 };
    const rawUsername = (this.usernameInput?.value || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20);
    const currentUsername = storage?.getProfileUsername?.() || '';

    if (cdInfo.canChange && currentUsername && !rawUsername) {
      if (this.saveStatusEl) {
        this.saveStatusEl.textContent = 'Username cannot be empty.';
        this.saveStatusEl.classList.add('is-error');
      }
      this.usernameInput?.focus();
      return;
    }

    const willTryChangeUsername = Boolean(cdInfo.canChange && rawUsername && rawUsername !== currentUsername);

    if (willTryChangeUsername && storage?.checkUsernameAvailability) {
      this._isSavingProfile = true;
      if (this.saveBtn) {
        this.saveBtn.disabled = true;
        this.saveBtn.textContent = 'Checking...';
      }
      let avail = { available: true, checked: false };
      try {
        avail = await storage.checkUsernameAvailability(rawUsername);
      } finally {
        this._isSavingProfile = false;
        if (this.saveBtn) {
          this.saveBtn.disabled = false;
          this.saveBtn.textContent = 'Save Profile';
        }
      }
      if (!avail.available) {
        if (this.saveStatusEl) {
          this.saveStatusEl.textContent = 'That username is already taken.';
          this.saveStatusEl.classList.add('is-error');
        }
        this.ui?.showToast?.('USERNAME ALREADY TAKEN');
        this.usernameInput?.focus();
        return;
      }
    }

    const rawBio = sanitizePlayerBio(this.bioInput?.value || '');
    const selectedChassis = this.showcaseChassisSelect?.value || this.activeTarget?.showcaseChassis || 'basic';

    const result = storage?.updatePlayerProfile?.({
      profileUsername: (cdInfo.canChange && rawUsername) ? rawUsername : undefined,
      playerBio: rawBio,
      profileShowcaseChassis: selectedChassis
    }) || { changed: false, usernameChanged: false, usernameBlocked: false, usernameRemainingMs: 0 };

    let syncTakenConflict = false;
    if (result.usernameChanged && storage?.currentUser && storage?.syncToCloud) {
      this._isSavingProfile = true;
      if (this.saveBtn) {
        this.saveBtn.disabled = true;
        this.saveBtn.textContent = 'Saving...';
      }
      try {
        const syncRes = await storage.syncToCloud(storage.data, { force: true });
        if (syncRes && syncRes.usernameTaken) {
          syncTakenConflict = true;
        }
      } finally {
        this._isSavingProfile = false;
        if (this.saveBtn) {
          this.saveBtn.disabled = false;
          this.saveBtn.textContent = 'Save Profile';
        }
      }
    }

    if (this.usernameInput) {
      this.usernameInput.value = storage?.getProfileUsername?.() || '';
    }
    if (this.bioInput) {
      this.bioInput.value = storage?.data?.playerBio || '';
      this._updateBioCounter();
    }
    this._syncUsernameCooldownUI();

    this.activeTarget = this._buildSelfTarget();
    this._renderShowcaseMeta();
    this.ui?.syncProfileDisplays?.();
    this._notifyCoopProfileUpdated();

    if (this.saveStatusEl) {
      if (syncTakenConflict) {
        this.saveStatusEl.textContent = 'That username was just taken. Choose another.';
        this.saveStatusEl.classList.add('is-error');
      } else if (result.usernameBlocked) {
        this.saveStatusEl.textContent = `Username locked (${formatCooldownDuration(result.usernameRemainingMs)} left). Other changes saved.`;
        this.saveStatusEl.classList.add('is-error');
      } else {
        this.saveStatusEl.textContent = 'Profile saved';
        this.saveStatusEl.classList.remove('is-error');
      }
      if (this._saveStatusTimer) clearTimeout(this._saveStatusTimer);
      this._saveStatusTimer = setTimeout(() => {
        if (this.saveStatusEl) this.saveStatusEl.textContent = '';
      }, 3200);
    }
    if (syncTakenConflict) {
      this.ui?.showToast?.('USERNAME ALREADY TAKEN');
      this.usernameInput?.focus();
    } else {
      this.ui?.showToast?.(result.usernameBlocked ? 'USERNAME ON 7-DAY COOLDOWN' : 'PROFILE SAVED');
    }
  }

  _notifyCoopProfileUpdated() {
    try {
      const coopUI = this.ui?.coopLobbyUI;
      if (coopUI) {
        coopUI.refreshPilotHeader();
        if (coopUI.currentRoom && coopUI.client?.connected) {
          coopUI.client.updateProfile(coopUI.getLocalProfile());
        }
      }
    } catch (_) {}
  }

  _syncEditLockState() {
    const isReadOnly = this.mode !== 'self';
    if (this.bioInput) this.bioInput.disabled = isReadOnly;
    if (this.saveBtn) this.saveBtn.disabled = isReadOnly || Boolean(this._isSavingProfile);
    if (this.showcaseChassisSelect) this.showcaseChassisSelect.disabled = isReadOnly;
    if (isReadOnly && this.usernameInput) {
      this.usernameInput.disabled = true;
    } else if (!isReadOnly) {
      this._syncUsernameCooldownUI();
    }
  }

  openSelf() {
    this.mode = 'self';
    this.activeTarget = this._buildSelfTarget();
    this._syncEditLockState();
    this._openModalCommon();
    this.ui?.storage?.refreshCloudSaveIfClean?.();
  }

  openInspect(member, { isSelf = false } = {}) {
    this.mode = 'inspect';
    this.activeTarget = isSelf ? { ...this._buildSelfTarget(), roleLabel: member?.isHost ? 'Squad Host' : 'Squad Member', isSelf: true } : this._buildInspectTarget(member, { isSelf: false });
    this._syncEditLockState();
    this._openModalCommon();
  }

  refreshIfOpen() {
    if (!this.isOpen) return;
    if (this.mode === 'self') {
      const activeEl = document.activeElement;
      const isEditingText = activeEl === this.usernameInput || activeEl === this.bioInput;
      this.activeTarget = this._buildSelfTarget();
      if (!isEditingText) {
        this._renderModalContent();
      } else {
        this._syncUsernameCooldownUI();
        if (this.idBadgeEl) {
          const id = this.activeTarget.accountId;
          this.idBadgeEl.textContent = id ? `ID ${id}` : (this.activeTarget.isGuest ? 'Guest Profile' : 'ID Pending Sync');
        }
        this.copyIdBtn?.classList.toggle('hidden', !this.activeTarget.accountId);
        this._renderShowcaseMeta();
        this._renderStats();
      }
      this._drawCanvasFrame();
    }
  }

  _openModalCommon() {
    if (!this.modal) return;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    this.isOpen = true;
    this.pointerActive = false;
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this._renderModalContent();
    this._syncEditLockState();
    this.ui?.openModal?.(this.modal);
    this._resizeCanvas();
    this._drawCanvasFrame();
    requestAnimationFrame(() => {
      if (!this.isOpen) return;
      this._resizeCanvas();
      this._drawCanvasFrame();
    });
    this._startLoop();
  }

  close() {
    if (!this.modal) return;
    this.isOpen = false;
    this.pointerActive = false;
    window.removeEventListener('pointermove', this._onPointerMove);
    this._stopLoop();
    this.ui?.closeModal?.(this.modal);
  }

  _resizeCanvas() {
    if (!this.tankCanvas) return;
    const rect = this.tankCanvas.getBoundingClientRect();
    const cssW = Math.max(120, Math.round(this.tankCanvas.clientWidth || rect.width || 156));
    const cssH = Math.max(120, Math.round(this.tankCanvas.clientHeight || rect.height || 156));
    const dpr = getResponsiveCanvasDpr(cssW, cssH);
    const nextW = Math.round(cssW * dpr);
    const nextH = Math.round(cssH * dpr);
    if (this.tankCanvas.width !== nextW || this.tankCanvas.height !== nextH) {
      this.tankCanvas.width = nextW;
      this.tankCanvas.height = nextH;
    }
  }

  _drawCanvasFrame() {
    if (!this.ctx || !this.tankCanvas || !this.activeTarget) return;
    drawTankPreview(
      this.ctx,
      this.activeTarget.showcaseChassis || 'basic',
      this.spinAngle,
      this.activeTarget.fillColor || '#00b2e1',
      this.activeTarget.strokeColor || '#0083a8',
      { fillRatio: 0.78, aimDirect: this.pointerActive }
    );
  }

  _startLoop() {
    if (this.rafId) return;
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      if (!this.isOpen) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;
      if (this.pointerActive && this.tankCanvas) {
        const rect = this.tankCanvas.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = this.pointerX - cx;
        const dy = this.pointerY - cy;
        if (Math.hypot(dx, dy) > 2) {
          const targetAngle = Math.atan2(dy, dx);
          let diff = ((targetAngle - this.spinAngle + Math.PI) % (Math.PI * 2)) - Math.PI;
          if (diff < -Math.PI) diff += Math.PI * 2;
          const follow = 1 - Math.exp(-16 * dt);
          this.spinAngle += diff * follow;
        }
      } else if (!this.reducedMotion) {
        this.spinAngle += dt * 0.55;
      }
      this._drawCanvasFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

export function renderMainMenuProfileMiniTank(containerEl, storage) {
  if (!containerEl || !storage) return;
  const data = storage.data || {};
  const activeColor = data.activeColor || 'default';
  const customColorInput = getCustomColorInput(data);
  const { fillColor, strokeColor } = resolveThemeFillAndStroke(
    activeColor,
    customColorInput,
    '#00b2e1',
    '#0083a8'
  );
  const unlocked = Array.isArray(data.unlockedChassis) ? data.unlockedChassis : ['basic'];
  const preferred = data.profileShowcaseChassis && unlocked.includes(data.profileShowcaseChassis)
    ? data.profileShowcaseChassis
    : (data.activeChassis || 'basic');
  const chassisKey = resolveChassisKey(preferred, 'basic');
  const avatarUrl = sanitizeAvatarUrl(storage.getAvatarUrl?.());

  if (avatarUrl) {
    const existingImg = containerEl.querySelector('img.menu-profile-avatar-img');
    if (existingImg && existingImg.dataset.avatarUrl === avatarUrl && !existingImg.dataset.failed) {
      return;
    }
    containerEl.innerHTML = '';
    const img = document.createElement('img');
    img.className = 'menu-profile-avatar-img';
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.dataset.avatarUrl = avatarUrl;
    img.addEventListener('error', () => {
      img.dataset.failed = '1';
      containerEl.dataset.renderedMode = 'tank';
      containerEl.innerHTML = generateTankSvg(chassisKey, fillColor, strokeColor, 36);
    });
    img.src = avatarUrl;
    containerEl.dataset.renderedMode = 'avatar';
    containerEl.appendChild(img);
    return;
  }

  containerEl.dataset.renderedMode = 'tank';
  containerEl.innerHTML = generateTankSvg(chassisKey, fillColor, strokeColor, 36);
}
