/**
 * UI Engine: Core HUD, Menus, Authentication, Edge Hover Triggers & Panel Orchestration
 */
import { CONFIG, computeStrokeColor, resolveThemeFillAndStroke, getCustomColorInput } from '../core/config.js';
import { normalizeRefreshRate, normalizeMusicVolume, normalizeSfxVolume } from '../core/storage.js';
import { getAccountLevelUnlockSummary } from '../core/accountLevel.js';
import { isStorageUserAdmin, isStorageUserOwner } from '../core/adminWhitelist.js';
import { signInEmail, signUpEmail, signInWithGoogle, signOut, onAuthStateChange } from '../core/auth.js';
import {
  drawTankPreview,
  drawPreviewPolygon,
  generateTankSvg,
  generateShapeSvg,
  generateEnemySvg,
  generateCrewSvg
} from './uiPreviews.js';
import {
  ensureShopController,
  sortShopItems,
  switchShopTab,
  renderShopContent,
  renderTanksShop,
  createTankCard,
  renderCrewShop,
  createCrewCard,
  renderColorsShop,
  createColorCard
} from './uiShop.js';
import {
  ensureSettingsController,
  initSettingsUI,
  syncSettingsView,
  switchSettingsTab
} from './uiSettings.js';
import {
  initAdminMenuUI,
  showAdminPassModal,
  hideAdminPassModal,
  populateAdminUserDataForm,
  renderAdminChassisPills,
  setupAdminDataActions
} from './uiAdmin.js';
import { EvolutionTreeController } from './uiEvolutionTree.js';
import { AllyEvolutionController } from './uiAllyEvolution.js';
import { MainMenuController } from './uiMainMenu.js';
import { EnemyGlossaryController } from './uiGlossary.js';
import { AchievementsController } from './uiAchievements.js';
import { DailyRewardsController } from './uiDailyRewards.js';
import { PlayerProfileController, renderMainMenuProfileMiniTank } from './uiProfile.js';
import { FriendsController } from './uiFriends.js';
import { LegalController } from './uiLegal.js';
import { ensureTankLoreLoaded } from '../core/config.js';

export class UIManager {
  constructor(storageMgr, canvasMgr, onStartRun, onRestart, onChassisSelect, onReturnToMenu) {
    this.storage = storageMgr;
    this.canvasMgr = canvasMgr;
    this.onStartRun = onStartRun;
    this.onRestart = onRestart;
    this.onChassisSelect = onChassisSelect;
    this.onReturnToMenu = onReturnToMenu;

    this.activeShopTab = 'tanks';
    this.evolutionPanelVisible = true;
    this.openedShopFromGameOver = false;

    this.previewSpinAngle = 0;
    this.previewCanvases = [];
    this.playerFillColor = '#00b2e1';
    this.playerStrokeColor = '#0083a8';
    this.currentUiScale = 1.0;

    this.hasEvolutionsAvailable = false;
    this.currentPendingMilestone = null;
    this.onEvolutionSelectCallback = null;
    this.onIgnoreEvolutionCallback = null;
    this.statPointsAvailable = 0;
    this.statPanelPinned = false;
    this.mouseInEvolutionZone = false;
    this.mouseInStatZone = false;
    this.isDeploying = false;
    this.deployTimeout = null;
    this._aresVignetteMode = 'none';
    this._bossFightDarkness = false;
    this._activeScreenVignetteMode = 'none';

    this.initElements();
    this.initAuthUI();
    this.setupEdgeHoverTriggers();
    this.setupDebugLogTerminal();
    this.tankEditor = null;
    this._tankEditorPromise = null;
    this.applySettings();

    window.addEventListener('resize', () => this.applyResponsiveUiScale());
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this.applyResponsiveUiScale(), 100);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.applyResponsiveUiScale());
    }
    window.addEventListener('falo:devicemodechange', () => this.applyResponsiveUiScale());
  }

  initElements() {
    this.uiContainer = document.getElementById('ui-container');
    this.mainMenuModal = document.getElementById('main-menu-overlay');
    this.toastEl = document.getElementById('toast-banner');
    this.bossAlertEl = document.getElementById('boss-alert-banner');
    this.bossAlertPrimary = document.getElementById('boss-alert-primary');
    this.bossAlertSecondary = document.getElementById('boss-alert-secondary');
    this.aresVignetteEl = document.getElementById('ares-speech-vignette');
    this.aresSubtitleEl = document.getElementById('ares-subtitle-overlay');
    this.aresSubtitleSpeakerEl = document.getElementById('ares-subtitle-speaker');
    this.aresSubtitleTextEl = document.getElementById('ares-subtitle-text');
    this.aresSubtitleSkipBtn = document.getElementById('ares-subtitle-skip-btn');
    this._subtitleSkipHandler = null;
    this.aresSubtitleSkipBtn?.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    this.aresSubtitleSkipBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._subtitleSkipHandler?.();
    });
    this.waveSkipBtn = document.getElementById('wave-skip-btn');
    this._waveSkipHandler = null;
    this.waveSkipBtn?.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    this.waveSkipBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._waveSkipHandler?.();
    });

    this.levelDisplay = document.getElementById('player-level-display');
    this.xpFill = document.getElementById('xp-bar-fill');
    this.scoreText = document.getElementById('score-bar-text');
    this.scoreFill = document.getElementById('score-bar-fill');
    this.topScoreDisplay = document.getElementById('score-display');
    this.statPointBadge = document.getElementById('stat-point-badge');

    this.statPanel = document.getElementById('stat-upgrade-panel');
    this.statList = document.getElementById('stat-upgrade-list');
    this.statCornerTab = document.getElementById('stat-corner-tab');
    this.statCornerBadge = document.getElementById('stat-corner-badge');
    this.faloPanel = document.getElementById('falo-upgrade-panel');

    this.gameOverModal = document.getElementById('game-over-modal');
    this.gameOverTitleEl = document.getElementById('game-over-title');
    this.gameOverSubtitleEl = document.getElementById('game-over-subtitle');
    this.gameOverRestartBtn = document.getElementById('restart-btn');
    this.gameOverMenuBtn = document.getElementById('game-over-menu-btn');
    this.finalScoreEl = document.getElementById('final-score');
    this.finalWaveEl = document.getElementById('final-wave');
    this.coinsEarnedEl = document.getElementById('coins-earned');

    this.armoryModal = document.getElementById('armory-modal');
    this.tankEditorModal = document.getElementById('tank-editor-modal');
    this.armoryTankEditorBtn = document.getElementById('armory-tank-editor-btn');
    this.armoryTankEditorLockBadge = document.getElementById('armory-tank-editor-lock-badge');
    this.enemyGlossaryModal = document.getElementById('enemy-glossary-modal');
    this.achievementsModal = document.getElementById('achievements-modal');
    this.dailyRewardsModal = document.getElementById('daily-rewards-modal');
    this.legalModal = document.getElementById('legal-modal');
    this.profileModal = document.getElementById('player-profile-modal');
    this.friendsModal = document.getElementById('friends-modal');
    this.evolutionTreeModal = document.getElementById('evolution-tree-modal');
    this.allyEvolutionModal = document.getElementById('ally-evolution-modal');
    this.settingsModal = document.getElementById('settings-modal');
    this.adminModal = document.getElementById('admin-panel-modal');
    this.adminPassModal = document.getElementById('admin-pass-modal');
    this.adminUserDataModal = document.getElementById('admin-user-data-modal');

    this.playerNameInput = document.getElementById('player-name-input');
    this.mainMenuLevelBarBtn = document.getElementById('main-menu-level-bar');
    this.mainMenuLevelNumEl = document.getElementById('main-menu-level-num');
    this.mainMenuLevelXpEl = document.getElementById('main-menu-level-xp');
    this.mainMenuLevelFillEl = document.getElementById('main-menu-level-fill');
    this.armoryLevelDisplayEl = document.getElementById('armory-level-display');
    this.accountLevelUpPopupEl = document.getElementById('account-levelup-popup');
    this.accountLevelUpPrevEl = document.getElementById('account-levelup-prev');
    this.accountLevelUpNextEl = document.getElementById('account-levelup-next');
    this.accountLevelUpUnlockEl = document.getElementById('account-levelup-unlock');
    this._accountLevelUpTimeout = null;
    this._accountLevelUpStartLevel = null;
    this.mainMenuActionsEl = document.getElementById('main-menu-actions');
    this.primaryActionsLayer = document.getElementById('main-menu-primary-actions');
    this.deployActionsLayer = document.getElementById('main-menu-deploy-actions');
    this.singleActionsLayer = document.getElementById('main-menu-single-actions');

    this.shopFilter = 'all';
    this.shopTankTierFilter = 'all';
    this.shopSort = 'featured';

    this.bindEvents();
    this.initAdminMenuUI();
    this.evolutionTree = new EvolutionTreeController(this);
    this.allyEvolution = new AllyEvolutionController(this);
    this.enemyGlossary = new EnemyGlossaryController(this);
    this.achievements = new AchievementsController(this);
    this.dailyRewards = new DailyRewardsController(this);
    this.legal = new LegalController(this);
    this.profile = new PlayerProfileController(this);
    this.friends = new FriendsController(this);
    this.mainMenu = new MainMenuController(this);
    this.updateAchievementsButtonCount();
    this.syncProfileDisplays();
  }

  initAuthUI() {
    this.authModal = document.getElementById('auth-modal');
    this.authEmailInput = document.getElementById('auth-email-input');
    this.authPassInput = document.getElementById('auth-password-input');
    this.authErrorMsg = document.getElementById('auth-error-msg');
    this.authStatusLabel = document.getElementById('auth-status-label');
    this.authProfileNameEl = document.getElementById('auth-profile-name');
    this.menuProfileTankIcon = document.getElementById('menu-profile-tank-icon');
    this.menuProfileBtn = document.getElementById('main-menu-profile-btn');
    this.authOpenBtn = document.getElementById('auth-modal-open-btn');

    this.authTargetNx = 0;
    this.authTargetNy = 0;
    this.authCurNx = 0;
    this.authCurNy = 0;
    this.authRafId = null;

    if (this.authModal) {
      this.authModal.addEventListener('pointermove', (e) => {
        if (!this.authModal.classList.contains('active')) return;
        const rect = this.authModal.getBoundingClientRect();
        const w = rect.width || window.innerWidth || 1;
        const h = rect.height || window.innerHeight || 1;
        this.authTargetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / w - 0.5) * 2));
        this.authTargetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / h - 0.5) * 2));
      }, { passive: true });

      this.authModal.addEventListener('mouseleave', () => {
        this.authTargetNx = 0;
        this.authTargetNy = 0;
      });
    }

    this.menuProfileBtn?.addEventListener('click', () => this.showProfile());
    this.authOpenBtn?.addEventListener('click', () => this.showAuthModal());
    document.getElementById('close-auth-modal-btn')?.addEventListener('click', () => this.hideAuthModal());
    document.getElementById('auth-open-tos-btn')?.addEventListener('click', () => this.showLegal('tos'));
    document.getElementById('auth-open-eula-btn')?.addEventListener('click', () => this.showLegal('eula'));
    document.getElementById('auth-signin-btn')?.addEventListener('click', async () => this.handleEmailAuth(false));
    document.getElementById('auth-signup-btn')?.addEventListener('click', async () => this.handleEmailAuth(true));

    const googleBtn = document.getElementById('auth-google-btn');
    googleBtn?.addEventListener('click', async () => {
      if (googleBtn.disabled) return;
      const legalCheckbox = document.getElementById('auth-legal-checkbox');
      if (legalCheckbox && !legalCheckbox.checked) {
        this.showAuthError('Please agree to the Terms of Service and EULA before continuing.');
        legalCheckbox.focus();
        return;
      }
      googleBtn.disabled = true;
      try {
        this.authErrorMsg?.classList.add('hidden');
        const result = await signInWithGoogle();
        const signedInUser = result?.user || result?.session?.user || null;
        const email = signedInUser?.email || null;
        if (signedInUser) {
          if (this.storage.currentUser?.id !== signedInUser.id) {
            await this.storage.loadSaveData(signedInUser);
          }
          this.updateAuthStatusDisplay(email);
          if (legalCheckbox?.checked) {
            this.legal?.recordAcceptance();
          }
          if (!this.storage.onDataChanged) {
            this.refreshAllUIFromStorage();
          }
          const displayLabel = email ? email.split('@')[0].toUpperCase() : 'PILOT';
          this.showToast(`WELCOME, ${displayLabel}!`);
          this.hideAuthModal();
          setTimeout(() => this.checkAndShowDailyRewardsPopup(), 420);
        }
      } catch (err) {
        if (err?.message && !err.message.toLowerCase().includes('cancelled')) {
          this.showAuthError(err.message);
        }
      } finally {
        googleBtn.disabled = false;
      }
    });

    this.updateAuthStatusDisplay(this.storage.currentUser?.email || null);

    onAuthStateChange((event, session) => {
      console.log(`[AUTH EVENT] ${event}`);
      const sessionUser = session?.user || null;

      // Defer async work off Supabase's internal auth lock callback to prevent deadlocks
      setTimeout(async () => {
        const currentUserId = this.storage.currentUser?.id || null;

        if (sessionUser) {
          if (session?.access_token) {
            this.storage.updateRealtimeAuth?.(session.access_token);
          }
          if (event === 'TOKEN_REFRESHED' || currentUserId === sessionUser.id) {
            this.updateAuthStatusDisplay(sessionUser.email);
            return;
          }
          await this.storage.loadSaveData(sessionUser);
          this.updateAuthStatusDisplay(sessionUser.email);
          if (!this.storage.onDataChanged) {
            this.refreshAllUIFromStorage();
          }
          if (event === 'SIGNED_IN') {
            if (this.authModal?.classList.contains('active')) {
              this.hideAuthModal();
            }
            setTimeout(() => this.checkAndShowDailyRewardsPopup(), 440);
          }
        } else {
          this.updateAuthStatusDisplay(null);
          if (!currentUserId && event !== 'SIGNED_OUT') {
            return;
          }
          await this.storage.handleLogout();
          this.updateAuthStatusDisplay(null);
          if (!this.storage.onDataChanged) {
            this.refreshAllUIFromStorage();
          }
        }
      }, 0);
    });
  }

  startAuthLoop() {
    if (this.authRafId) return;
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (!this.authModal || !this.authModal.classList.contains('active')) {
        this.authRafId = null;
        return;
      }

      const lerp = 1 - Math.exp(-12 * dt);
      this.authCurNx += (this.authTargetNx - this.authCurNx) * lerp;
      this.authCurNy += (this.authTargetNy - this.authCurNy) * lerp;

      const modalBox = this.authModal.querySelector('.modal-box');
      if (modalBox) {
        const rx = -this.authCurNy * 7;
        const ry = this.authCurNx * 9;
        const tx = this.authCurNx * 10;
        const ty = this.authCurNy * 10;
        modalBox.style.transform = `perspective(900px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
      }

      this.authRafId = requestAnimationFrame(loop);
    };
    this.authRafId = requestAnimationFrame(loop);
  }

  stopAuthLoop() {
    if (this.authRafId) {
      cancelAnimationFrame(this.authRafId);
      this.authRafId = null;
    }
    this.authTargetNx = 0;
    this.authTargetNy = 0;
    this.authCurNx = 0;
    this.authCurNy = 0;
    const modalBox = this.authModal?.querySelector('.modal-box');
    if (modalBox) {
      modalBox.style.transform = '';
    }
  }

  showAuthModal() {
    this.authErrorMsg.classList.add('hidden');
    const legalCheckbox = document.getElementById('auth-legal-checkbox');
    if (legalCheckbox) {
      legalCheckbox.checked = Boolean(this.legal?.hasAcceptedCurrent());
    }
    this.openModal(this.authModal);
    this.startAuthLoop();
  }

  hideAuthModal() {
    this.closeModal(this.authModal, () => {
      this.stopAuthLoop();
    });
  }

  showAuthError(msg) {
    this.authErrorMsg.textContent = msg;
    this.authErrorMsg.classList.remove('hidden');
  }

  async handleEmailAuth(isSignUp) {
    const email = this.authEmailInput.value.trim();
    const password = this.authPassInput.value;
    const legalCheckbox = document.getElementById('auth-legal-checkbox');

    if (!email || !password) {
      this.showAuthError('Please enter both email and password.');
      return;
    }

    if (isSignUp && legalCheckbox && !legalCheckbox.checked) {
      this.showAuthError('Please agree to the Terms of Service and EULA before creating an account.');
      legalCheckbox.focus();
      return;
    }

    try {
      this.authErrorMsg.classList.add('hidden');
      if (isSignUp) {
        await signUpEmail(email, password);
        if (legalCheckbox?.checked) {
          this.legal?.recordAcceptance();
        }
        this.showToast('SIGN UP SUCCESS! PLEASE CHECK YOUR INBOX IF VERIFICATION IS ACTIVE.');
      } else {
        await signInEmail(email, password);
        if (legalCheckbox?.checked) {
          this.legal?.recordAcceptance();
        }
        this.showToast(`WELCOME BACK, ${email.split('@')[0].toUpperCase()}!`);
      }
      this.hideAuthModal();
      if (!isSignUp) {
        setTimeout(() => this.checkAndShowDailyRewardsPopup(), 460);
      }
    } catch (err) {
      this.showAuthError(err.message || 'Authentication failed.');
    }
  }

  async performLogout() {
    try {
      await signOut();
      await this.storage.handleLogout();
      this.refreshAllUIFromStorage();
      this.showToast('LOGGED OUT. RESTORED GUEST PROFILE.');
    } catch (err) {
      this.showToast(`LOGOUT ERROR: ${err.message}`);
    }
  }

  syncProfileDisplays() {
    const data = this.storage?.data || {};
    const playerName = data.playerName || 'Player';
    if (this.playerNameInput && document.activeElement !== this.playerNameInput) {
      this.playerNameInput.value = playerName;
    }
    const hudPlayerName = document.getElementById('player-name-display');
    if (hudPlayerName) {
      hudPlayerName.textContent = playerName;
    }
    const userEmail = this.storage?.currentUser?.email || null;
    this.updateAuthStatusDisplay(userEmail);
    this.syncAccountLevelUI();
    syncSettingsView(this);
    this.profile?.refreshIfOpen?.();
    this.coopLobbyUI?.refreshPilotHeader?.();
  }

  syncAccountLevelUI() {
    const state = this.storage?.getAccountLevelState?.();
    if (!state) return;
    if (this.mainMenuLevelNumEl) {
      this.mainMenuLevelNumEl.textContent = String(state.level);
    }
    if (this.mainMenuLevelFillEl) {
      this.mainMenuLevelFillEl.style.width = `${Math.max(0, Math.min(100, state.progress * 100)).toFixed(1)}%`;
    }
    if (this.mainMenuLevelXpEl) {
      this.mainMenuLevelXpEl.textContent = state.isMaxLevel
        ? 'MAX LEVEL'
        : `${state.currentXp.toLocaleString()} / ${state.nextLevelXp.toLocaleString()} XP`;
    }
    if (this.armoryLevelDisplayEl) {
      this.armoryLevelDisplayEl.textContent = String(state.level);
    }
    this.syncTankEditorUnlockUI();
  }

  syncTankEditorUnlockUI() {
    const btn = this.armoryTankEditorBtn || document.getElementById('armory-tank-editor-btn');
    if (!btn) return;
    const reqLevel = this.storage?.getTankEditorRequiredLevel?.() || 100;
    const accountLevel = this.storage?.getAccountLevel?.() || 1;
    const unlocked = Boolean(this.storage?.isTankEditorUnlocked?.());
    btn.classList.toggle('is-locked', !unlocked);
    btn.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    btn.title = unlocked
      ? 'Open Tank Editor'
      : `Reach Account Level ${reqLevel} to unlock Tank Editor (Current: Lv ${accountLevel})`;
    const badge = this.armoryTankEditorLockBadge || document.getElementById('armory-tank-editor-lock-badge');
    if (badge) {
      badge.textContent = `LVL ${reqLevel}`;
    }
  }

  updateAuthStatusDisplay(userEmail) {
    const profileUsername = this.storage?.getProfileUsername?.() || 'Set Username';
    const accountId = this.storage?.getFormattedAccountId?.() || null;

    if (this.authProfileNameEl) {
      this.authProfileNameEl.textContent = profileUsername;
    }
    if (this.menuProfileTankIcon) {
      renderMainMenuProfileMiniTank(this.menuProfileTankIcon, this.storage);
    }

    if (userEmail) {
      if (this.authStatusLabel) {
        this.authStatusLabel.textContent = accountId
          ? `ID ${accountId} · Profile`
          : 'Profile · Synced';
      }
      this.authOpenBtn?.classList.add('hidden');
    } else {
      if (this.authStatusLabel) {
        this.authStatusLabel.textContent = 'Guest · Profile';
      }
      this.authOpenBtn?.classList.remove('hidden');
    }

    const nextAuthUid = this.storage?.currentUser?.id || null;
    if (this._lastFriendsAuthUid !== nextAuthUid) {
      this._lastFriendsAuthUid = nextAuthUid;
      this.friends?.onAuthChanged?.();
    }
  }

  refreshAllUIFromStorage() {
    this.applySettings();
    if (this.playerNameInput) {
      this.playerNameInput.value = this.storage.data.playerName || 'Player';
    }
    const hudPlayerName = document.getElementById('player-name-display');
    if (hudPlayerName) {
      hudPlayerName.textContent = this.storage.data.playerName || 'Tank';
    }
    const coinsEl = document.getElementById('armory-coins-display');
    if (coinsEl) {
      coinsEl.textContent = (this.storage.data.coins || 0).toLocaleString();
    }
    this.syncAccountLevelUI();
    if (this.armoryModal && !this.armoryModal.classList.contains('hidden')) {
      this.renderShopContent();
    }
    if (this.allyEvolution?.isOpen?.()) {
      this.allyEvolution.refreshIfOpen();
    }
    this.updateAchievementsButtonCount();
    if (this.achievementsModal && !this.achievementsModal.classList.contains('hidden')) {
      this.achievements?.render();
    }
    this.dailyRewards?.updateMenuButtonState();
    if (this.dailyRewardsModal && !this.dailyRewardsModal.classList.contains('hidden')) {
      this.dailyRewards?.render();
    }
    if (this.enemyGlossaryModal && !this.enemyGlossaryModal.classList.contains('hidden')) {
      this.enemyGlossary?.render?.({ animatePreview: false });
    }
    this.profile?.refreshIfOpen?.();
    this.coopLobbyUI?.refreshPilotHeader?.();
    const userEmail = this.storage.currentUser ? this.storage.currentUser.email : null;
    this.updateAuthStatusDisplay(userEmail);
    const isInMainMenu = Boolean(this.mainMenuModal && !this.mainMenuModal.classList.contains('hidden'));
    if (isInMainMenu && !this.isGameActive() && this.onChassisSelect && this.storage.data.activeChassis) {
      this.onChassisSelect(this.storage.data.activeChassis);
    }
    if (this.onColorChangeCallback) {
      this.onColorChangeCallback();
    }
    if (this.onCoopProfileSync) {
      this.onCoopProfileSync();
    }
    this.legal?.syncConsentUI();
    if (isInMainMenu) {
      this.mainMenu?.onShow({ randomize: false });
    }
  }

  setupEdgeHoverTriggers() {
    window.addEventListener('mousemove', (e) => {
      if (document.body.classList.contains('is-mobile')) return;
      const scale = this.currentUiScale || 1.0;
      const x = e.clientX;
      const y = e.clientY;

      if (!this.hasEvolutionsAvailable) {
        this.mouseInEvolutionZone = false;
      } else if (this.faloPanel && !this.faloPanel.classList.contains('hidden')) {
        const rect = this.faloPanel.getBoundingClientRect();
        this.mouseInEvolutionZone = (x <= rect.right + 10 * scale && y <= rect.bottom + 10 * scale);
      } else {
        this.mouseInEvolutionZone = (x <= 140 * scale && y <= 140 * scale);
      }

      const hasPoints = this.statPointsAvailable > 0;
      const isPanelOpen = this.statPanel && !this.statPanel.classList.contains('hidden');

      if (hasPoints) {
        this.mouseInStatZone = true;
      } else if (isPanelOpen) {
        const rect = this.statPanel.getBoundingClientRect();
        this.mouseInStatZone = (
          x >= 0 &&
          x <= rect.right + 6 * scale &&
          y >= rect.top - 6 * scale &&
          y <= window.innerHeight
        );
        if (!this.mouseInStatZone) {
          this.statPanelPinned = false;
        }
      } else {
        let inCornerTab = false;
        if (this.statCornerTab && !this.statCornerTab.classList.contains('hidden')) {
          const tabRect = this.statCornerTab.getBoundingClientRect();
          inCornerTab = (
            x >= tabRect.left - 2 * scale &&
            x <= tabRect.right + 2 * scale &&
            y >= tabRect.top - 2 * scale &&
            y <= tabRect.bottom + 2 * scale
          );
        }
        const inCornerZone = (x <= 36 * scale && y >= window.innerHeight - (36 * scale));
        const inEdgeZone = (x <= 18 * scale && y >= window.innerHeight - (190 * scale));
        this.mouseInStatZone = inCornerTab || inCornerZone || inEdgeZone;
      }

      this.updatePanelVisibilities();
    });

    document.addEventListener('mouseleave', () => {
      this.mouseInEvolutionZone = false;
      if (this.statPointsAvailable === 0) {
        this.mouseInStatZone = false;
      }
      this.updatePanelVisibilities();
    });
  }

  setupDebugLogTerminal() {
    this.logConsole = document.getElementById('debug-log-console');

    const origLog = console.log;
    const origWarn = console.warn;
    const origErr = console.error;

    const appendLog = (msg, clr = '#a0a0c0') => {
      if (!this.logConsole) return;
      while (this.logConsole.children.length >= 30) {
        this.logConsole.removeChild(this.logConsole.firstChild);
      }
      const line = document.createElement('div');
      line.style.color = clr;
      line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
      this.logConsole.appendChild(line);
      if (!this.adminModal || !this.adminModal.classList.contains('hidden')) {
        this.logConsole.scrollTop = this.logConsole.scrollHeight;
      }
    };

    console.log = (...args) => { origLog(...args); appendLog(args.join(' ')); };
    console.warn = (...args) => { origWarn(...args); appendLog(args.join(' '), '#c2942c'); };
    console.error = (...args) => { origErr(...args); appendLog(args.join(' '), '#b83b43'); };

    console.log('[SYSTEM] Engine initialized cleanly');
  }

  bindEvents() {
    if (this.statCornerTab) {
      this.statCornerTab.addEventListener('mouseenter', () => {
        this.mouseInStatZone = true;
        this.updatePanelVisibilities();
      });
      this.statCornerTab.addEventListener('click', () => {
        this.mouseInStatZone = true;
        this.updatePanelVisibilities();
      });
    }

    if (this.statPanel) {
      this.statPanel.addEventListener('mouseleave', () => {
        this.mouseInStatZone = false;
        this.updatePanelVisibilities();
      });
    }

    document.getElementById('start-game-btn')?.addEventListener('click', () => {
      if (this.isDeploying) return;
      this.setMenuSubmenu('deploy');
    });

    document.getElementById('deploy-back-btn')?.addEventListener('click', () => {
      this.setMenuSubmenu('primary');
    });

    document.getElementById('deploy-single-btn')?.addEventListener('click', () => {
      if (this.isDeploying) return;
      this.setMenuSubmenu('single');
    });

    document.getElementById('deploy-single-back-btn')?.addEventListener('click', () => {
      this.setMenuSubmenu('deploy');
    });

    const launchSingleMode = (mode) => {
      if (this.isDeploying) return;
      const proceed = () => {
        if (this.isDeploying) return;
        if (this.onBeforeDeploy) this.onBeforeDeploy();
        this.hideMainMenuAnimated();
        if (this.onStartRun) this.onStartRun(mode);
      };
      if (this.legal) {
        this.legal.requireConsent(proceed, 'tos');
      } else {
        proceed();
      }
    };

    document.getElementById('deploy-story-btn')?.addEventListener('click', () => launchSingleMode('story'));
    document.getElementById('deploy-endless-btn')?.addEventListener('click', () => launchSingleMode('endless'));

    document.getElementById('deploy-coop-btn')?.addEventListener('click', () => {
      if (this.isDeploying) return;
      const proceed = () => {
        if (this.isDeploying) return;
        if (this.onOpenCoopLobby) this.onOpenCoopLobby();
      };
      if (this.legal) {
        this.legal.requireConsent(proceed, 'tos');
      } else {
        proceed();
      }
    });

    document.getElementById('main-menu-armory-btn').addEventListener('click', () => {
      this.openedShopFromGameOver = false;
      this.showArmory();
    });

    document.getElementById('adm-open-tank-editor-btn')?.addEventListener('click', () => {
      if (!this.isCurrentUserAdmin()) {
        this.showToast('ACCESS DENIED: ADMIN ACCOUNT REQUIRED');
        return;
      }
      this.openTankEditor(null, { bypassLock: true });
    });

    document.getElementById('main-menu-settings-btn').addEventListener('click', () => this.showSettings());
    document.getElementById('main-menu-glossary-btn')?.addEventListener('click', () => this.showEnemyGlossary());
    document.getElementById('close-enemy-glossary-btn')?.addEventListener('click', () => this.hideEnemyGlossary());
    document.getElementById('main-menu-achievements-btn')?.addEventListener('click', () => this.showAchievements());
    document.getElementById('close-achievements-btn')?.addEventListener('click', () => this.hideAchievements());
    document.getElementById('main-menu-tos-btn')?.addEventListener('click', () => this.showLegal('tos'));
    document.getElementById('main-menu-eula-btn')?.addEventListener('click', () => this.showLegal('eula'));

    document.getElementById('restart-btn').addEventListener('click', () => {
      this.hideGameOver();
      if (this.onRestart) this.onRestart();
    });

    document.getElementById('open-armory-btn').addEventListener('click', () => {
      this.hideGameOver();
      this.openedShopFromGameOver = true;
      if (this.onReturnToMenu) this.onReturnToMenu('armory');
      else {
        this.showMainMenu({ animateEntrance: false });
        this.showArmory();
      }
    });

    this.gameOverMenuBtn?.addEventListener('click', () => {
      this.hideGameOver();
      if (this.onReturnToMenu) this.onReturnToMenu('menu');
      else this.showMainMenu({ animateEntrance: true });
    });

    document.getElementById('close-armory-btn').addEventListener('click', () => {
      this.hideArmory();
      if (this.onReturnToMenu) this.onReturnToMenu('menu');
      else this.showMainMenu({ animateEntrance: false });
    });

    document.getElementById('tab-tanks-btn').addEventListener('click', () => {
      switchShopTab(this, 'tanks');
    });

    document.getElementById('tab-crew-btn').addEventListener('click', () => {
      switchShopTab(this, 'crew');
    });

    document.getElementById('tab-colors-btn').addEventListener('click', () => {
      switchShopTab(this, 'colors');
    });

    this.armoryTankEditorBtn?.addEventListener('click', () => {
      this.openTankEditor(null, { bypassLock: false });
    });

    document.getElementById('close-settings-btn').addEventListener('click', () => this.hideSettings());
    initSettingsUI(this);

    if (this.playerNameInput) {
      this.playerNameInput.addEventListener('input', (e) => {
        this.storage.setPlayerName(e.target.value);
        this.syncProfileDisplays();
      });
      this.playerNameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const isSingleMenu = this.mainMenuActionsEl?.classList.contains('is-single-submenu');
          const isDeployMenu = this.mainMenuActionsEl?.classList.contains('is-deploy-submenu');
          if (isSingleMenu) {
            document.getElementById('deploy-story-btn')?.click();
          } else if (isDeployMenu) {
            document.getElementById('deploy-single-btn')?.click();
          } else {
            document.getElementById('start-game-btn')?.click();
          }
        }
      });
    }

    this.mainMenuLevelBarBtn?.addEventListener('click', () => {
      this.showProfile?.();
    });

    document.getElementById('theme-select')?.addEventListener('change', (e) => {
      this.storage.saveSettings(e.target.value, parseFloat(document.getElementById('ui-scale-select')?.value || 1.0));
      this.applySettings();
    });

    document.getElementById('ui-scale-select')?.addEventListener('change', (e) => {
      this.storage.saveSettings(document.getElementById('theme-select')?.value || 'light', parseFloat(e.target.value));
      this.applySettings();
    });

    document.getElementById('refresh-rate-select')?.addEventListener('change', (e) => {
      this.storage.saveSettings(
        document.getElementById('theme-select')?.value || 'light',
        parseFloat(document.getElementById('ui-scale-select')?.value || 1.0),
        parseInt(e.target.value, 10)
      );
      this.applySettings();
    });

    document.getElementById('shadows-select')?.addEventListener('change', (e) => {
      this.storage.saveSettings(
        document.getElementById('theme-select')?.value || 'light',
        parseFloat(document.getElementById('ui-scale-select')?.value || 1.0),
        normalizeRefreshRate(document.getElementById('refresh-rate-select')?.value || 240),
        e.target.value === 'true'
      );
      this.applySettings();
    });

    document.getElementById('bloom-select')?.addEventListener('change', (e) => {
      this.storage.saveBloomSettings(e.target.value === 'true');
      this.applySettings();
    });

    document.getElementById('auto-skip-wave-select')?.addEventListener('change', (e) => {
      this.storage.saveAutoSkipWaveSettings(e.target.value === 'true');
      this.applySettings();
    });

    document.getElementById('music-volume-select')?.addEventListener('change', (e) => {
      this.storage.saveMusicSettings(parseFloat(e.target.value));
      this.applySettings();
    });

    document.getElementById('sfx-volume-select')?.addEventListener('change', (e) => {
      this.storage.saveSfxSettings(parseFloat(e.target.value));
      this.applySettings();
    });

    document.getElementById('close-admin-btn').addEventListener('click', () => this.hideAdminPanel());

    document.getElementById('falo-ignore-btn').addEventListener('click', () => {
      this.hasEvolutionsAvailable = false;
      this.evolutionPanelVisible = false;
      this.updatePanelVisibilities();
      if (this.onIgnoreEvolutionCallback) this.onIgnoreEvolutionCallback();
    });

    [
      this.statPanel,
      this.statCornerTab,
      this.faloPanel,
      document.getElementById('ally-squad-hud'),
      document.getElementById('ally-squad-corner-tab'),
      document.getElementById('spectator-hud-banner')
    ].forEach(panel => {
      if (!panel) return;
      panel.addEventListener('mousedown', (e) => {
        e.stopPropagation();
      });
    });
  }

  getEffectiveUiScale(userScale = 1.0) {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    const isMobile = document.body.classList.contains('is-mobile');
    if (!isMobile && w > 900 && h > 540) return userScale;
    const fitFactor = Math.max(0.58, Math.min(0.95, Math.min(w / 780, h / 520)));
    return Math.round(userScale * fitFactor * 100) / 100;
  }

  applyResponsiveUiScale() {
    const userScale = parseFloat(this.storage.data.settings?.uiScale) || 1.0;
    const effectiveScale = this.getEffectiveUiScale(userScale);
    this.currentUiScale = effectiveScale;
    document.documentElement.style.setProperty('--ui-scale', effectiveScale);
    this.syncCoopChatHistoryOffset();
  }

  applySettings() {
    const s = this.storage.data.settings;
    const theme = s.theme || 'light';
    const scale = parseFloat(s.uiScale) || 1.0;
    const refreshRate = normalizeRefreshRate(s.refreshRate || 240);
    const shadowsEnabled = (typeof s.shadows === 'boolean') ? s.shadows : true;
    const bloomEnabled = (typeof s.bloom === 'boolean') ? s.bloom : true;
    const autoSkipWaveEnabled = Boolean(s.autoSkipWave);
    this.userUiScale = scale;

    this.canvasMgr.setTheme(theme);
    this.canvasMgr.setShadowsEnabled(shadowsEnabled);
    this.canvasMgr.setBloomEnabled(bloomEnabled);
    this.applyResponsiveUiScale();

    if (this.playerNameInput) {
      this.playerNameInput.value = this.storage.data.playerName || 'Player';
    }

    if (theme === 'light') document.body.classList.add('theme-light');
    else document.body.classList.remove('theme-light');

    syncSettingsView(this);

    const scaleBadge = document.getElementById('current-scale-badge');
    if (scaleBadge) {
      scaleBadge.textContent = `${Math.round(scale * 100)}% (${scale === 1.0 ? 'Default' : scale < 1.0 ? 'Compact' : 'Large'})`;
    }

    document.querySelectorAll('.scale-chip-btn[data-scale]').forEach(chip => {
      const chipVal = parseFloat(chip.getAttribute('data-scale'));
      chip.classList.toggle('active', Math.abs(chipVal - scale) < 0.05);
    });

    const refreshBadge = document.getElementById('current-refresh-badge');
    if (refreshBadge) {
      const suffix = refreshRate === 60 ? 'Standard' : (refreshRate >= 240 ? 'Max' : 'High');
      refreshBadge.textContent = `${refreshRate}Hz (${suffix})`;
    }

    document.querySelectorAll('.refresh-chip-btn').forEach(chip => {
      const chipHz = parseInt(chip.getAttribute('data-refresh'), 10);
      chip.classList.toggle('active', chipHz === refreshRate);
    });

    const shadowsBadge = document.getElementById('current-shadows-badge');
    if (shadowsBadge) {
      shadowsBadge.textContent = shadowsEnabled ? 'ON (Enabled)' : 'OFF (Disabled)';
    }

    document.querySelectorAll('.shadows-chip-btn').forEach(chip => {
      const chipShadows = chip.getAttribute('data-shadows') === 'true';
      chip.classList.toggle('active', chipShadows === shadowsEnabled);
    });

    const bloomBadge = document.getElementById('current-bloom-badge');
    if (bloomBadge) {
      bloomBadge.textContent = bloomEnabled ? 'ON (Enabled)' : 'OFF (Disabled)';
    }

    document.querySelectorAll('.bloom-chip-btn').forEach(chip => {
      const chipBloom = chip.getAttribute('data-bloom') === 'true';
      chip.classList.toggle('active', chipBloom === bloomEnabled);
    });

    const autoSkipBadge = document.getElementById('current-auto-skip-wave-badge');
    if (autoSkipBadge) {
      autoSkipBadge.textContent = autoSkipWaveEnabled ? 'ON (After 30s)' : 'OFF (Manual)';
    }

    document.querySelectorAll('.auto-skip-wave-chip-btn').forEach(chip => {
      const chipAutoSkip = chip.getAttribute('data-auto-skip-wave') === 'true';
      chip.classList.toggle('active', chipAutoSkip === autoSkipWaveEnabled);
    });

    const musicVolume = normalizeMusicVolume(s.musicVolume);
    const musicBadge = document.getElementById('current-music-badge');
    if (musicBadge) {
      musicBadge.textContent = musicVolume <= 0 ? '0% (Muted)' : `${Math.round(musicVolume * 100)}%`;
    }

    document.querySelectorAll('.music-chip-btn').forEach(chip => {
      const chipVol = normalizeMusicVolume(chip.getAttribute('data-music-vol'));
      chip.classList.toggle('active', Math.abs(chipVol - musicVolume) < 0.01);
    });

    const sfxVolume = normalizeSfxVolume(s.sfxVolume);
    const sfxBadge = document.getElementById('current-sfx-badge');
    if (sfxBadge) {
      sfxBadge.textContent = sfxVolume <= 0 ? '0% (Muted)' : `${Math.round(sfxVolume * 100)}%`;
    }

    document.querySelectorAll('.sfx-chip-btn').forEach(chip => {
      const chipVol = normalizeSfxVolume(chip.getAttribute('data-sfx-vol'));
      chip.classList.toggle('active', Math.abs(chipVol - sfxVolume) < 0.01);
    });

    const themeSelect = document.getElementById('theme-select');
    if (themeSelect) themeSelect.value = theme;

    const scaleSelect = document.getElementById('ui-scale-select');
    if (scaleSelect) {
      let matched = false;
      for (let i = 0; i < scaleSelect.options.length; i++) {
        if (Math.abs(parseFloat(scaleSelect.options[i].value) - scale) < 0.05) {
          scaleSelect.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (!matched) scaleSelect.value = scale.toFixed(1);
    }

    const refreshSelect = document.getElementById('refresh-rate-select');
    if (refreshSelect) {
      refreshSelect.value = String(refreshRate);
    }

    const shadowsSelect = document.getElementById('shadows-select');
    if (shadowsSelect) {
      shadowsSelect.value = shadowsEnabled ? 'true' : 'false';
    }

    const bloomSelect = document.getElementById('bloom-select');
    if (bloomSelect) {
      bloomSelect.value = bloomEnabled ? 'true' : 'false';
    }

    const autoSkipSelect = document.getElementById('auto-skip-wave-select');
    if (autoSkipSelect) {
      autoSkipSelect.value = autoSkipWaveEnabled ? 'true' : 'false';
    }

    const musicSelect = document.getElementById('music-volume-select');
    if (musicSelect) {
      musicSelect.value = String(musicVolume);
    }

    const sfxSelect = document.getElementById('sfx-volume-select');
    if (sfxSelect) {
      sfxSelect.value = String(sfxVolume);
    }

    if (typeof this.onSettingsApplied === 'function') {
      this.onSettingsApplied(s);
    }
    window.dispatchEvent(new CustomEvent('falo:settingsapplied', { detail: s }));
  }

  toggleEvolutionPanel() {
    if (!this.hasEvolutionsAvailable) return;
    this.evolutionPanelVisible = !this.evolutionPanelVisible;
    this.updatePanelVisibilities();
  }

  toggleStatPanel() {
    this.statPanelPinned = !this.statPanelPinned;
    this.updatePanelVisibilities();
  }

  updatePanelVisibilities() {
    if (this.hasEvolutionsAvailable && (this.mouseInEvolutionZone || this.evolutionPanelVisible)) {
      this.faloPanel.classList.remove('hidden');
    } else {
      this.faloPanel.classList.add('hidden');
    }

    const hasPoints = this.statPointsAvailable > 0;
    const shouldShowStatPanel = hasPoints || Boolean(this.mouseInStatZone || this.statPanelPinned);

    this.statPanel.classList.toggle('hidden', !shouldShowStatPanel);
    if (this.statCornerTab) {
      this.statCornerTab.classList.add('hidden');
    }

    if (hasPoints) {
      this.statPointBadge.classList.remove('hidden');
      this.statPointBadge.textContent = `x${this.statPointsAvailable}`;
    } else {
      this.statPointBadge.classList.add('hidden');
    }

    this.syncCoopChatHistoryOffset();
  }

  syncCoopChatHistoryOffset() {
    const chatHistory = document.getElementById('coop-chat-history');
    if (!chatHistory) return;
    const scale = this.currentUiScale || 1.0;
    const isStatPanelVisible = Boolean(this.statPanel && !this.statPanel.classList.contains('hidden'));
    if (!isStatPanelVisible) {
      chatHistory.style.setProperty('--chat-lift-y', '0px');
      chatHistory.classList.remove('is-lifted');
      return;
    }

    const panelHeight = this.statPanel.offsetHeight || Math.round(212 * scale);
    const hasBadge = Boolean(
      this.statPointsAvailable > 0 &&
      this.statPointBadge &&
      !this.statPointBadge.classList.contains('hidden')
    );
    const extraClearance = hasBadge ? Math.round(38 * scale) : Math.round(14 * scale);
    const liftPx = Math.round(panelHeight + extraClearance);
    chatHistory.style.setProperty('--chat-lift-y', `${liftPx}px`);
    chatHistory.classList.add('is-lifted');
  }

  showInGameHUD() {
    if (this.uiContainer) this.uiContainer.classList.remove('hidden');
    this.syncCoopChatHistoryOffset();
  }

  hideInGameHUD() {
    if (this.uiContainer) {
      this.uiContainer.classList.add('hidden');
      this.uiContainer.classList.remove('has-active-boss', 'has-downed-banner');
      this.uiContainer.style.removeProperty('--boss-hud-count');
    }
    document.body?.classList.remove('has-active-boss', 'has-downed-banner');
    document.body?.style.removeProperty('--boss-hud-count');
    if (this.faloPanel) this.faloPanel.classList.add('hidden');
    if (this.statPanel) this.statPanel.classList.add('hidden');
    if (this.statCornerTab) this.statCornerTab.classList.add('hidden');
    const chatHistory = document.getElementById('coop-chat-history');
    if (chatHistory) {
      chatHistory.classList.add('hidden');
      chatHistory.classList.remove('is-open', 'is-lifted');
      chatHistory.style.setProperty('--chat-lift-y', '0px');
    }
    const squadHud = document.getElementById('ally-squad-hud');
    if (squadHud) squadHud.classList.add('hidden');
    const squadCornerTab = document.getElementById('ally-squad-corner-tab');
    if (squadCornerTab) squadCornerTab.classList.add('hidden');
    const downedBanner = document.getElementById('downed-status-banner');
    if (downedBanner) downedBanner.classList.add('hidden');
    const spectatorBanner = document.getElementById('spectator-hud-banner');
    if (spectatorBanner) spectatorBanner.classList.add('hidden');
    const bossHud = document.getElementById('boss-hud-banner');
    if (bossHud) bossHud.classList.add('hidden');
    if (this.uiContainer) {
      this.uiContainer.classList.remove('has-downed-banner', 'has-active-boss');
      this.uiContainer.style.removeProperty('--boss-hud-count');
    }
    document.body?.classList.remove('has-downed-banner', 'has-active-boss');
    document.body?.style.removeProperty('--boss-hud-count');
    const pingRow = document.getElementById('ping-hud-row');
    if (pingRow) pingRow.classList.add('hidden');
    if (this.bossAlertEl) this.bossAlertEl.classList.add('hidden');
    clearTimeout(this.bossAlertTimeout);
    this.hideAccountLevelUpPopup();
    this._bossFightDarkness = false;
    this._aresVignetteMode = 'none';
    this._syncScreenVignette();
    if (this.allyEvolution?.isOpen()) this.allyEvolution.close();
    this.setAresSubtitle('');
  }

  setMenuSubmenu(stage = 'primary') {
    const mode = stage === 'single' ? 'single' : (stage === 'deploy' ? 'deploy' : 'primary');
    if (this.mainMenuActionsEl) {
      this.mainMenuActionsEl.classList.toggle('is-deploy-submenu', mode === 'deploy');
      this.mainMenuActionsEl.classList.toggle('is-single-submenu', mode === 'single');
    }
    if (this.primaryActionsLayer) {
      this.primaryActionsLayer.setAttribute('aria-hidden', mode === 'primary' ? 'false' : 'true');
    }
    if (this.deployActionsLayer) {
      this.deployActionsLayer.setAttribute('aria-hidden', mode === 'deploy' ? 'false' : 'true');
    }
    if (this.singleActionsLayer) {
      this.singleActionsLayer.setAttribute('aria-hidden', mode === 'single' ? 'false' : 'true');
    }
  }

  setDeploySubmenuOpen(open) {
    this.setMenuSubmenu(open ? 'deploy' : 'primary');
  }

  showMainMenu({ animateEntrance = false } = {}) {
    this.hideInGameHUD();
    this.hideGameOver();
    this.syncAccountLevelUI();
    this.setDeploySubmenuOpen(false);
    if (this.adminModal) {
      this.adminModal.classList.remove('active');
      this.adminModal.classList.add('hidden');
      this.adminModal.classList.remove('ingame-popup-mode');
      const titleEl = document.getElementById('admin-panel-title') || this.adminModal?.querySelector('.falo-shop-logo');
      if (titleEl) titleEl.textContent = 'ADMIN';
    }
    if (this.evolutionTreeModal) {
      this.evolutionTreeModal.classList.remove('active', 'ingame-translucent');
      this.evolutionTreeModal.classList.add('hidden');
    }
    if (this.allyEvolutionModal) {
      this.allyEvolutionModal.classList.remove('active', 'ingame-translucent');
      this.allyEvolutionModal.classList.add('hidden');
    }
    clearTimeout(this.deployTimeout);
    this.isDeploying = false;
    this.mainMenuModal.classList.remove('is-deploying', 'is-entering');

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    if (animateEntrance && !reducedMotion) {
      this.mainMenuModal.classList.add('is-entering');
      this.mainMenuModal.classList.remove('hidden');
      void this.mainMenuModal.offsetWidth;
      this.mainMenu?.onShow();
      requestAnimationFrame(() => {
        this.mainMenuModal.classList.remove('is-entering');
      });
    } else {
      this.mainMenuModal.classList.remove('hidden');
      this.mainMenu?.onShow();
    }
  }

  hideMainMenu() {
    clearTimeout(this.deployTimeout);
    this.isDeploying = false;
    this.setDeploySubmenuOpen(false);
    this.mainMenuModal.classList.remove('is-deploying', 'is-entering');
    this.mainMenuModal.classList.add('hidden');
  }

  hideMainMenuAnimated() {
    if (!this.mainMenuModal || this.mainMenuModal.classList.contains('hidden')) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    if (reducedMotion) {
      this.hideMainMenu();
      return;
    }

    clearTimeout(this.deployTimeout);
    this.isDeploying = true;
    this.mainMenuModal.classList.add('is-deploying');
    this.deployTimeout = setTimeout(() => {
      this.mainMenuModal.classList.remove('is-deploying');
      this.mainMenuModal.classList.add('hidden');
      this.isDeploying = false;
    }, 480);
  }

  openModal(modal) {
    if (!modal) return;
    modal.classList.remove('hidden');
    void modal.offsetWidth;
    modal.classList.add('active');
  }

  closeModal(modal, callback, delay = 380) {
    if (!modal) return;
    modal.classList.remove('active');
    setTimeout(() => {
      if (!modal.classList.contains('active')) {
        modal.classList.add('hidden');
        if (callback) callback();
      }
    }, delay);
  }

  showSettings(initialTab = null) {
    this.applySettings();
    this.openModal(this.settingsModal);
    const controller = ensureSettingsController(this);
    controller.setOpen(true);
    if (initialTab) {
      switchSettingsTab(this, initialTab);
    }
    requestAnimationFrame(() => controller.resizeCanvas());
  }

  openSettingsToTab(tab) {
    this.showSettings(tab);
  }

  hideSettings() {
    if (!this.isGameActive()) {
      this.mainMenu?.onShow();
    }
    this.closeModal(this.settingsModal);
    this.settingsController?.setOpen(false);
  }

  showProfile() {
    this.profileModal = document.getElementById('player-profile-modal');
    this.profile?.openSelf();
  }

  inspectPlayerProfile(member, opts = {}) {
    this.profileModal = document.getElementById('player-profile-modal');
    this.profile?.openInspect(member, opts);
  }

  hideProfile() {
    this.profile?.close();
  }

  isGameActive() {
    if (typeof this.getIsGameActive === 'function') return this.getIsGameActive();
    return !this.mainMenuModal || this.mainMenuModal.classList.contains('hidden');
  }

  isCurrentUserAdmin() {
    return isStorageUserAdmin(this.storage);
  }

  isCurrentUserOwner() {
    return isStorageUserOwner(this.storage);
  }

  syncAdminAccessUI() {
    const isAdmin = this.isCurrentUserAdmin();
    const isOwner = this.isCurrentUserOwner();

    const settingsAdminBtn = document.getElementById('settings-open-admin-btn');
    if (settingsAdminBtn) {
      settingsAdminBtn.classList.toggle('hidden', !isAdmin);
    }

    const hiddenWrap = document.querySelector('.hidden-admin-trigger-wrap');
    if (hiddenWrap) {
      hiddenWrap.classList.toggle('hidden', !isAdmin);
    }

    const accessTabBtn = document.getElementById('tab-adm-access-btn');
    const accessPane = document.getElementById('adm-tab-pane-access');
    if (accessTabBtn) {
      accessTabBtn.classList.toggle('hidden', !isOwner);
    }
    if (!isOwner && accessPane && !accessPane.classList.contains('hidden')) {
      this.switchAdminTab('userdata');
    }

    const grantFromSupabaseBtn = document.getElementById('adm-sb-grant-admin-btn');
    if (grantFromSupabaseBtn) {
      grantFromSupabaseBtn.classList.toggle('hidden', !isOwner);
    }

    if (!isAdmin && this.adminModal && !this.adminModal.classList.contains('hidden')) {
      this.hideAdminPanel();
    }
    if (!isAdmin && this.adminPassModal && !this.adminPassModal.classList.contains('hidden')) {
      this.hideAdminPassModal();
    }
  }

  async toggleAdminPanel(initialTab, { silent = false } = {}) {
    if (!this.adminModal.classList.contains('active') && this.adminModal.classList.contains('hidden')) {
      if (!this.isCurrentUserAdmin()) {
        if (this.storage?.currentUser) {
          await this.storage.refreshAdminAccess?.();
        }
        if (!this.isCurrentUserAdmin()) {
          if (!silent) this.showToast('ACCESS DENIED: AUTHORIZED ADMIN ACCOUNT REQUIRED');
          return;
        }
      }
      const isIngame = this.isGameActive();
      this.showAdminPanel(initialTab || (isIngame ? 'battle' : 'userdata'));
    } else {
      this.hideAdminPanel();
    }
  }

  showAdminPanel(tab) {
    if (!this.isCurrentUserAdmin()) {
      this.syncAdminAccessUI();
      this.showToast('ACCESS DENIED: AUTHORIZED ADMIN ACCOUNT REQUIRED');
      return;
    }

    const isIngame = this.isGameActive();
    const isOwner = this.isCurrentUserOwner();
    const adminModal = this.adminModal;
    const titleEl = document.getElementById('admin-panel-title') || adminModal?.querySelector('.falo-shop-logo');

    if (isIngame) {
      if (adminModal) adminModal.classList.add('ingame-popup-mode');
      if (titleEl) titleEl.textContent = 'ADMIN PANEL';
    } else {
      if (adminModal) adminModal.classList.remove('ingame-popup-mode');
      if (titleEl) titleEl.textContent = isOwner ? 'ADMIN · OWNER' : 'ADMIN';
    }

    const battleTabBtn = document.getElementById('tab-adm-battle-btn');
    const battlePane = document.getElementById('adm-tab-pane-battle');
    if (battleTabBtn) battleTabBtn.classList.toggle('hidden', !isIngame);

    const accessTabBtn = document.getElementById('tab-adm-access-btn');
    const accessPane = document.getElementById('adm-tab-pane-access');
    if (accessTabBtn) accessTabBtn.classList.toggle('hidden', !isOwner);
    if (!isOwner && accessPane) accessPane.classList.add('hidden');

    let targetTab = tab;
    if (isIngame) {
      targetTab = 'battle';
    } else if (!targetTab || targetTab === 'battle' || (targetTab === 'access' && !isOwner)) {
      targetTab = 'userdata';
    }

    if (!isIngame && battlePane) battlePane.classList.add('hidden');
    if (!isIngame) this.populateAdminUserDataForm();

    this.syncAdminAccessUI();
    this.onAdminPanelOpened?.();
    this.updateAllAdminPreviews();
    this.switchAdminTab(targetTab);
    this.openModal(this.adminModal);
  }

  hideAdminPanel() {
    this.closeModal(this.adminModal, () => {
      if (this.adminModal && !this.isGameActive()) {
        this.adminModal.classList.remove('ingame-popup-mode');
        const titleEl = document.getElementById('admin-panel-title') || this.adminModal?.querySelector('.falo-shop-logo');
        if (titleEl) titleEl.textContent = 'ADMIN';
      }
    });
  }

  switchAdminTab(tabKey) {
    const isIngame = this.isGameActive();
    const isOwner = this.isCurrentUserOwner();
    let targetKey = tabKey;
    if (isIngame) targetKey = 'battle';
    else if (targetKey === 'battle') targetKey = 'userdata';
    else if (targetKey === 'access' && !isOwner) targetKey = 'userdata';

    const tabs = [
      { key: 'userdata', btnId: 'tab-adm-userdata-btn', paneId: 'adm-tab-pane-userdata' },
      { key: 'crew', btnId: 'tab-adm-crew-btn', paneId: 'adm-tab-pane-crew' },
      { key: 'battle', btnId: 'tab-adm-battle-btn', paneId: 'adm-tab-pane-battle' },
      { key: 'telemetry', btnId: 'tab-adm-telemetry-btn', paneId: 'adm-tab-pane-telemetry' },
      { key: 'supabase', btnId: 'tab-adm-supabase-btn', paneId: 'adm-tab-pane-supabase' },
      { key: 'access', btnId: 'tab-adm-access-btn', paneId: 'adm-tab-pane-access' }
    ];

    tabs.forEach(t => {
      const btn = document.getElementById(t.btnId);
      const pane = document.getElementById(t.paneId);
      const isActive = t.key === targetKey;
      if (btn) btn.classList.toggle('active', isActive);
      if (pane) pane.classList.toggle('hidden', !isActive);
    });
  }

  showToast(message, durationMs = 2800) {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this.toastTimeout);
    const ms = Math.max(400, Number(durationMs) || 2800);
    this.toastTimeout = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, ms);
  }

  showBossNotification(primaryText, secondaryText = '') {
    if (!this.bossAlertEl || !this.bossAlertPrimary) return;
    this.bossAlertPrimary.textContent = primaryText || '';
    if (this.bossAlertSecondary) {
      if (secondaryText) {
        this.bossAlertSecondary.textContent = secondaryText;
        this.bossAlertSecondary.classList.remove('hidden');
      } else {
        this.bossAlertSecondary.textContent = '';
        this.bossAlertSecondary.classList.add('hidden');
      }
    }
    this.bossAlertEl.classList.remove('hidden');
    clearTimeout(this.bossAlertTimeout);
    this.bossAlertTimeout = setTimeout(() => {
      this.bossAlertEl.classList.add('hidden');
    }, 4200);
  }

  showAccountLevelUpPopup(oldLevel, newLevel) {
    if (!this.accountLevelUpPopupEl) return;
    const prevNum = Math.max(1, Math.floor(Number(oldLevel) || 1));
    const nextNum = Math.max(prevNum + 1, Math.floor(Number(newLevel) || prevNum + 1));

    const popup = this.accountLevelUpPopupEl;
    const isCurrentlyVisible = !popup.classList.contains('hidden');
    const isExiting = popup.classList.contains('is-exiting');
    const displayFrom = (isCurrentlyVisible && this._accountLevelUpStartLevel != null)
      ? Math.min(this._accountLevelUpStartLevel, prevNum)
      : prevNum;
    this._accountLevelUpStartLevel = displayFrom;

    if (this.accountLevelUpPrevEl) {
      this.accountLevelUpPrevEl.textContent = `LVL ${displayFrom}`;
    }
    if (this.accountLevelUpNextEl) {
      this.accountLevelUpNextEl.textContent = `LVL ${nextNum}`;
    }
    if (this.accountLevelUpUnlockEl) {
      const unlockSummary = getAccountLevelUnlockSummary(displayFrom, nextNum);
      if (unlockSummary) {
        this.accountLevelUpUnlockEl.textContent = unlockSummary;
        this.accountLevelUpUnlockEl.classList.remove('hidden');
      } else {
        this.accountLevelUpUnlockEl.textContent = '';
        this.accountLevelUpUnlockEl.classList.add('hidden');
      }
    }

    const bossHud = document.getElementById('boss-hud-banner');
    const hasBoss = Boolean(
      this.uiContainer?.classList.contains('has-active-boss') ||
      (bossHud && !bossHud.classList.contains('hidden'))
    );
    popup.classList.toggle('has-boss-offset', hasBoss);

    if (isCurrentlyVisible && !isExiting) {
      popup.classList.remove('is-popping', 'is-updating');
      popup.classList.add('is-visible');
      void popup.offsetWidth;
      popup.classList.add('is-updating');
    } else {
      popup.classList.remove('hidden', 'is-exiting', 'is-updating', 'is-popping');
      popup.classList.add('is-visible');
      void popup.offsetWidth;
      popup.classList.add('is-popping');
    }

    clearTimeout(this._accountLevelUpTimeout);
    this._accountLevelUpTimeout = setTimeout(() => {
      if (!this.accountLevelUpPopupEl) return;
      this.accountLevelUpPopupEl.classList.remove('is-popping', 'is-updating');
      this.accountLevelUpPopupEl.classList.add('is-visible');
      void this.accountLevelUpPopupEl.offsetWidth;
      this.accountLevelUpPopupEl.classList.add('is-exiting');
      this._accountLevelUpTimeout = setTimeout(() => {
        this.hideAccountLevelUpPopup();
      }, 570);
    }, 3400);
  }

  hideAccountLevelUpPopup() {
    clearTimeout(this._accountLevelUpTimeout);
    this._accountLevelUpTimeout = null;
    this._accountLevelUpStartLevel = null;
    if (this.accountLevelUpPopupEl) {
      this.accountLevelUpPopupEl.classList.add('hidden');
      this.accountLevelUpPopupEl.classList.remove('is-visible', 'is-popping', 'is-updating', 'is-exiting', 'has-boss-offset');
    }
  }

  setAresSpeechVignette(mode = 'none') {
    const safeMode = (mode === 'strong' || mode === 'soft' || mode === 'mirage') ? mode : 'none';
    if (this._aresVignetteMode === safeMode) return;
    this._aresVignetteMode = safeMode;
    this._syncScreenVignette();
  }

  setBossFightDarkness(activeOrMode = false) {
    const next = activeOrMode === 'mirage'
      ? 'mirage'
      : ((activeOrMode === 'boss' || activeOrMode === true) ? 'boss' : 'none');
    if (this._bossFightDarkness === next) return;
    this._bossFightDarkness = next;
    this._syncScreenVignette();
  }

  _syncScreenVignette() {
    if (!this.aresVignetteEl) return;
    const bossMode = this._bossFightDarkness === 'mirage'
      ? 'mirage'
      : ((this._bossFightDarkness === 'boss' || this._bossFightDarkness === true) ? 'boss' : 'none');
    const effectiveMode = (this._aresVignetteMode === 'strong' || this._aresVignetteMode === 'soft' || this._aresVignetteMode === 'mirage')
      ? this._aresVignetteMode
      : bossMode;

    if (effectiveMode === this._activeScreenVignetteMode) return;
    const wasHidden = this._activeScreenVignetteMode === 'none' || !this._activeScreenVignetteMode;
    this._activeScreenVignetteMode = effectiveMode;

    this.aresVignetteEl.classList.remove('is-strong', 'is-soft', 'is-boss', 'is-mirage');
    if (effectiveMode !== 'none') {
      if (wasHidden) {
        this.aresVignetteEl.classList.remove('hidden');
        void this.aresVignetteEl.offsetWidth;
      } else {
        this.aresVignetteEl.classList.remove('hidden');
      }
      if (effectiveMode === 'strong') {
        this.aresVignetteEl.classList.add('is-strong');
      } else if (effectiveMode === 'soft') {
        this.aresVignetteEl.classList.add('is-soft');
      } else if (effectiveMode === 'mirage') {
        this.aresVignetteEl.classList.add('is-mirage');
      } else if (effectiveMode === 'boss') {
        this.aresVignetteEl.classList.add('is-boss');
      }
    } else {
      this.aresVignetteEl.classList.add('hidden');
    }
  }

  setAresSubtitleSpeaker(speaker = 'SOVEREIGN', mode = 'boss') {
    if (this.aresSubtitleEl) {
      this.aresSubtitleEl.classList.toggle('is-overwatch', mode === 'overwatch');
    }
    if (!this.aresSubtitleSpeakerEl) return;
    this.aresSubtitleSpeakerEl.textContent = speaker || (mode === 'overwatch' ? 'OVERWATCH' : 'SOVEREIGN');
  }

  setSubtitleSkipAction(onSkip = null, visible = false) {
    this._subtitleSkipHandler = typeof onSkip === 'function' ? onSkip : null;
    if (this.aresSubtitleSkipBtn) {
      this.aresSubtitleSkipBtn.classList.toggle('hidden', !visible || !this._subtitleSkipHandler);
    }
  }

  setWaveSkipAction(onSkip = null) {
    this._waveSkipHandler = typeof onSkip === 'function' ? onSkip : null;
  }

  setAresSubtitle(text = '', speaker = null, mode = null) {
    if (mode && this.aresSubtitleEl) {
      this.aresSubtitleEl.classList.toggle('is-overwatch', mode === 'overwatch');
    }
    if (speaker) {
      this.setAresSubtitleSpeaker(speaker, mode || (this.aresSubtitleEl?.classList.contains('is-overwatch') ? 'overwatch' : 'boss'));
    }
    if (!this.aresSubtitleEl || !this.aresSubtitleTextEl) return;
    if (text) {
      this.aresSubtitleTextEl.textContent = text;
      this.aresSubtitleEl.classList.remove('hidden');
    } else {
      this.aresSubtitleEl.classList.add('hidden');
    }
  }

  updatePreviewSpin(dt, playerFillColor, playerStrokeColor) {
    if (playerFillColor) this.playerFillColor = playerFillColor;
    if (playerStrokeColor) this.playerStrokeColor = playerStrokeColor;
    if (!this.faloPanel || this.faloPanel.classList.contains('hidden')) return;
    this.previewSpinAngle += dt * 0.9;
    this._previewSpinAccum = (this._previewSpinAccum || 0) + dt;
    if (this._previewSpinAccum >= 0.033) {
      this._previewSpinAccum = 0;
      this.renderPreviewCanvases();
    }
  }

  renderFaloUpgradeUI(availableChassisKeys, onEvolve, onIgnore) {
    this.onEvolutionSelectCallback = onEvolve;
    this.onIgnoreEvolutionCallback = onIgnore;

    const grid = document.getElementById('upgrade-grid');
    if (!grid) return;

    if (!availableChassisKeys || availableChassisKeys.length === 0) {
      grid.innerHTML = '';
      this.previewCanvases = [];
      this._renderedFaloSig = '';
      this.hasEvolutionsAvailable = false;
      this.evolutionPanelVisible = false;
      this.updatePanelVisibilities();
      return;
    }

    const nextFaloSig = availableChassisKeys
      .map(key => `${key}:${this.storage.data.unlockedChassis.includes(key) ? 1 : 0}`)
      .join('|');
    if (this._renderedFaloSig === nextFaloSig && grid.children.length > 0) {
      if (!this.hasEvolutionsAvailable) {
        this.evolutionPanelVisible = true;
      }
      this.hasEvolutionsAvailable = true;
      this.updatePanelVisibilities();
      return;
    }
    this._renderedFaloSig = nextFaloSig;

    grid.innerHTML = '';
    this.previewCanvases = [];

    const headerEl = this.faloPanel?.querySelector('.falo-panel-header');
    if (headerEl) headerEl.textContent = 'Upgrades';

    availableChassisKeys.forEach(key => {
      const chassis = CONFIG.CHASSIS[key];
      if (!chassis) return;
      const isShopUnlocked = this.storage.data.unlockedChassis.includes(key);

      const card = document.createElement('div');
      card.className = `falo-card ${isShopUnlocked ? '' : 'locked-shop'}`;
      card.setAttribute('data-chassis', key);

      const lockBadge = isShopUnlocked ? '' : `<span class="card-badge shop">SHOP LOCK</span>`;
      card.innerHTML = `
        ${lockBadge}
        <canvas class="falo-card-canvas" width="110" height="110"></canvas>
        <div class="falo-card-name">${chassis.name}</div>
      `;

      const canvas = card.querySelector('canvas');
      if (canvas) {
        this.previewCanvases.push({ canvas, ctx: canvas.getContext('2d'), chassisKey: key });
      }

      card.addEventListener('click', () => {
        if (!this.storage.data.unlockedChassis.includes(key)) {
          this.showToast(`BUY ${chassis.name.toUpperCase()} IN THE SHOP FIRST TO EVOLVE!`);
        } else {
          this.hasEvolutionsAvailable = false;
          this.evolutionPanelVisible = false;
          this.updatePanelVisibilities();
          if (this.onEvolutionSelectCallback) this.onEvolutionSelectCallback(key);
        }
      });

      grid.appendChild(card);
    });

    const isMobile = document.body.classList.contains('is-mobile');
    const count = availableChassisKeys.length;
    let rows;
    if (isMobile) {
      if ((window.innerHeight || 0) <= 520) {
        rows = count <= 4 ? 1 : 2;
      } else {
        rows = count <= 3 ? 1 : (count <= 6 ? 2 : 3);
      }
    } else {
      rows = count >= 5 ? 3 : (count === 4 ? 2 : Math.min(3, count));
    }
    grid.style.gridTemplateRows = `repeat(${rows}, calc(94px * var(--ui-scale)))`;

    this.hasEvolutionsAvailable = true;
    this.evolutionPanelVisible = true;
    this.updatePanelVisibilities();
    this.renderPreviewCanvases();
  }

  renderPreviewCanvases() {
    if (!this.previewCanvases || this.previewCanvases.length === 0) return;
    this.previewCanvases.forEach(item => {
      this.drawTankPreview(item.ctx, item.chassisKey, this.previewSpinAngle);
    });
  }

  drawTankPreview(ctx, chassisKey, spinAngle) {
    drawTankPreview(ctx, chassisKey, spinAngle, this.playerFillColor || '#00b2e1', this.playerStrokeColor || '#0083a8');
  }

  drawPreviewPolygon(ctx, x, y, radius, sides, angle, fillColor, strokeColor, strokeWidth = 3) {
    drawPreviewPolygon(ctx, x, y, radius, sides, angle, fillColor, strokeColor, strokeWidth);
  }

  computeStrokeColor(hex) {
    return computeStrokeColor(hex);
  }

  generateTankSvg(chassisKey, color = '#00b2e1', stroke = null, size = 110) {
    return generateTankSvg(chassisKey, color, stroke, size);
  }

  generateShapeSvg(shapeKey, size = 72) {
    return generateShapeSvg(shapeKey, size);
  }

  generateEnemySvg(enemyKey, size = 72) {
    return generateEnemySvg(enemyKey, size);
  }

  generateCrewSvg(crewKey, size = 110) {
    return generateCrewSvg(crewKey, size);
  }

  updateXPBar(level, xp, xpToNext, statPoints, activeChassis = this.activeChassis || 'basic') {
    this.activeChassis = activeChassis;
    const isMax = (level >= CONFIG.PLAYER.maxLevel);
    const chassisName = CONFIG.CHASSIS[activeChassis]?.name || 'Basic Tank';
    this.levelDisplay.textContent = isMax
      ? `Lvl ${level} ${chassisName} (MAX)`
      : `Lvl ${level} ${chassisName}`;
    const pct = isMax ? 100 : Math.min(100, (xp / Math.max(1, xpToNext)) * 100);
    this.xpFill.style.width = `${pct}%`;
    this.statPointsAvailable = statPoints;
    this.updatePanelVisibilities();
  }

  renderStatUpgrades(stats, statPoints, onUpgrade, activeChassis = 'basic') {
    this.onStatUpgradeCallback = onUpgrade;
    this.statPointsAvailable = statPoints;

    const smasherCfg = CONFIG.PLAYER.smasherRules;
    const chassisCfg = CONFIG.CHASSIS[activeChassis] || {};
    const statRules = chassisCfg.statRules || null;
    const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (activeChassis === 'smasher');
    const maxCap = statRules?.maxStatLevel
      ? statRules.maxStatLevel
      : ((activeChassis === 'smasher') ? smasherCfg.maxStatLevel : CONFIG.PLAYER.maxStatLevel);
    const maxStatCaps = statRules?.maxStatCaps || null;
    const labelOverrides = chassisCfg.statLabelOverrides || {};
    let statDefs = CONFIG.PLAYER.statDefinitions;
    if (blockBullets) {
      statDefs = statDefs.filter(s => smasherCfg.allowedStats.includes(s.key));
    }
    if (maxStatCaps) {
      statDefs = statDefs.filter(s => {
        const cap = maxStatCaps[s.key];
        return cap === undefined ? true : cap > 0;
      });
    }

    const defSignature = statDefs.map(s => `${s.key}:${maxStatCaps?.[s.key] ?? maxCap}`).join('|');
    if (this._renderedStatSignature !== defSignature || !this._statRowViews) {
      this.statList.innerHTML = '';
      this._statRowViews = new Map();
      this._renderedStatSignature = defSignature;

      statDefs.forEach(s => {
        const pill = document.createElement('div');
        pill.className = 'stat-bar-pill';
        pill.setAttribute('data-stat-key', s.key);
        if (s.description) pill.title = s.description;

        const barMain = document.createElement('div');
        barMain.className = 'stat-bar-main';

        const fillEl = document.createElement('div');
        fillEl.className = 'stat-bar-fill-level';

        const contentEl = document.createElement('div');
        contentEl.className = 'stat-bar-content';

        const labelEl = document.createElement('span');
        labelEl.className = 'stat-bar-label';

        const hotkeyEl = document.createElement('span');
        hotkeyEl.className = 'stat-bar-hotkey';

        contentEl.appendChild(labelEl);
        contentEl.appendChild(hotkeyEl);
        barMain.appendChild(fillEl);
        barMain.appendChild(contentEl);

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'stat-btn-plus';
        const plusSymbol = document.createElement('span');
        plusSymbol.className = 'stat-plus-symbol';
        plusSymbol.textContent = '+';
        plusBtn.appendChild(plusSymbol);

        plusBtn.addEventListener('mousedown', (e) => {
          e.stopPropagation();
        });
        plusBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          plusBtn.blur();
          if (!plusBtn.disabled && this.onStatUpgradeCallback) {
            this.onStatUpgradeCallback(s.key);
          }
        });

        pill.appendChild(barMain);
        pill.appendChild(plusBtn);
        this.statList.appendChild(pill);

        this._statRowViews.set(s.key, {
          pill,
          fillEl,
          labelEl,
          hotkeyEl,
          plusBtn
        });
      });
    }

    statDefs.forEach(s => {
      const view = this._statRowViews.get(s.key);
      if (!view) return;
      const statCap = (maxStatCaps && typeof maxStatCaps[s.key] === 'number')
        ? maxStatCaps[s.key]
        : maxCap;
      const level = stats[s.key] || 0;
      const fillWidthPct = statCap > 0 ? Math.min(100, (level / statCap) * 100) : 0;
      const canUpgrade = statPoints > 0 && level < statCap;
      const label = labelOverrides[s.key] || s.label || s.name.replace(/\[\d+\]\s*/, '');
      const hotkey = s.keyNum || '1';
      const fillBg = s.gradient || s.color;

      if (s.description) view.pill.title = s.description;
      view.fillEl.style.width = `${fillWidthPct}%`;
      view.fillEl.style.background = fillBg;
      view.labelEl.textContent = label;
      view.hotkeyEl.textContent = `[${hotkey}]`;

      view.plusBtn.style.display = statPoints > 0 ? '' : 'none';
      view.plusBtn.style.background = fillBg;
      view.plusBtn.style.opacity = canUpgrade ? '' : '0.35';
      view.plusBtn.style.cursor = canUpgrade ? 'pointer' : 'default';
      view.plusBtn.disabled = !canUpgrade;
    });

    this.updatePanelVisibilities();
  }

  showGameOver(score, wave, coinsEarned, opts = null) {
    this.hideInGameHUD();
    const isVictory = Boolean(opts && opts.isVictory);
    const isCoop = Boolean(opts && opts.isCoop) || opts?.gameMode === 'coop';
    const gameMode = opts?.gameMode || 'story';
    const finalWaveCap = opts?.finalWave || 90;

    if (this.gameOverTitleEl) {
      this.gameOverTitleEl.textContent = isVictory ? '31ST STAND COMPLETE' : 'VEHICLE DESTROYED';
      this.gameOverTitleEl.classList.toggle('victory', isVictory);
      this.gameOverTitleEl.classList.toggle('alert', !isVictory);
    }
    if (this.gameOverSubtitleEl) {
      if (isVictory) {
        this.gameOverSubtitleEl.textContent = `Wave ${finalWaveCap} cleared. Relief forces have broken through the ring.`;
        this.gameOverSubtitleEl.classList.remove('hidden');
      } else if (gameMode === 'endless') {
        this.gameOverSubtitleEl.textContent = isCoop ? 'Co-op · Endless Mode' : 'Endless Mode';
        this.gameOverSubtitleEl.classList.remove('hidden');
      } else if (gameMode === 'story') {
        this.gameOverSubtitleEl.textContent = isCoop ? 'Co-op · Story Mode · 31st Last Stand' : 'Story Mode · 31st Last Stand';
        this.gameOverSubtitleEl.classList.remove('hidden');
      } else {
        this.gameOverSubtitleEl.textContent = '';
        this.gameOverSubtitleEl.classList.add('hidden');
      }
    }
    if (this.gameOverRestartBtn && !isCoop) {
      this.gameOverRestartBtn.textContent = isVictory ? 'PLAY AGAIN' : 'REDEPLOY';
    }
    if (this.finalScoreEl) this.finalScoreEl.textContent = (score || 0).toLocaleString();
    if (this.finalWaveEl) {
      this.finalWaveEl.textContent = `${wave || 1}`;
    }
    if (this.coinsEarnedEl) {
      this.coinsEarnedEl.innerHTML = `<span class="chip-coin-icon" style="display: inline-block; vertical-align: middle; margin-right: 4px;"></span>+${(coinsEarned || 0).toLocaleString()} COINS`;
    }
    this.openModal(this.gameOverModal);
  }

  hideGameOver() {
    this.closeModal(this.gameOverModal);
  }

  showArmory(initialTab = null) {
    this.syncTankEditorUnlockUI();
    this.openModal(this.armoryModal);
    const controller = ensureShopController(this);
    if (initialTab) {
      switchShopTab(this, initialTab);
    } else {
      this.renderShopContent();
    }
    controller.setOpen(true);
    ensureTankLoreLoaded().then(() => {
      const cur = controller?.currentItem;
      if (cur && cur.kind === 'tank' && !cur.isCustomTank && this.armoryModal && !this.armoryModal.classList.contains('hidden')) {
        controller.setPreviewItem(cur, { animate: false });
      }
    });
    requestAnimationFrame(() => controller.resizeCanvas());
  }

  openArmoryToTab(tab) {
    this.showArmory(tab);
  }

  getActiveColorTheme() {
    const activeColorKey = this.storage?.data?.activeColor || 'default';
    const customColorInput = getCustomColorInput(this.storage?.data || {});
    const { fillColor, strokeColor } = resolveThemeFillAndStroke(
      activeColorKey,
      activeColorKey === 'custom' ? customColorInput : '#00b2e1',
      '#00b2e1',
      '#0083a8'
    );
    const bodyHex = typeof fillColor === 'string'
      ? fillColor
      : (Array.isArray(fillColor?.colors) && fillColor.colors[0] ? fillColor.colors[0] : '#00b2e1');
    const bodyCss = (fillColor && typeof fillColor === 'object' && fillColor.isGradient && Array.isArray(fillColor.colors) && fillColor.colors.length >= 2)
      ? `linear-gradient(135deg, ${fillColor.colors.join(', ')})`
      : bodyHex;
    const strokeHex = typeof strokeColor === 'string' ? strokeColor : computeStrokeColor(bodyHex);
    return {
      body: fillColor,
      fillColor,
      stroke: strokeHex,
      strokeColor: strokeHex,
      bodyHex,
      bodyCss
    };
  }

  ensureTankEditorLoaded() {
    if (this.tankEditor) return Promise.resolve(this.tankEditor);
    if (this._tankEditorPromise) return this._tankEditorPromise;
    this._tankEditorPromise = import('./uiTankEditor.js')
      .then(({ TankEditorController }) => {
        if (!this.tankEditor) {
          this.tankEditor = new TankEditorController(this);
        }
        return this.tankEditor;
      })
      .catch((err) => {
        this._tankEditorPromise = null;
        console.error('[UI] Failed to load Tank Editor:', err);
        this.showToast('COULD NOT LOAD TANK EDITOR — TRY AGAIN');
        return null;
      });
    return this._tankEditorPromise;
  }

  openTankEditor(target = null, { bypassLock = false } = {}) {
    if (!bypassLock && !this.storage?.isTankEditorUnlocked?.()) {
      const reqLevel = this.storage?.getTankEditorRequiredLevel?.() || 100;
      const accountLevel = this.storage?.getAccountLevel?.() || 1;
      const btn = this.armoryTankEditorBtn || document.getElementById('armory-tank-editor-btn');
      if (btn) {
        btn.classList.remove('is-lock-shake');
        void btn.offsetWidth;
        btn.classList.add('is-lock-shake');
      }
      this.showToast(`REACH ACCOUNT LEVEL ${reqLevel} TO UNLOCK TANK EDITOR (CURRENT: LVL ${accountLevel})`);
      return;
    }
    if (this.adminModal && !this.adminModal.classList.contains('hidden')) {
      this.hideAdminPanel();
    }
    if (this.armoryModal && !this.armoryModal.classList.contains('hidden')) {
      this.hideArmory();
    }
    if (this.tankEditor) {
      this.tankEditor.open(target);
      return;
    }
    this.showToast('LOADING TANK EDITOR...');
    this.ensureTankEditorLoaded().then((editor) => {
      if (editor) editor.open(target);
    });
  }

  onCustomTanksUpdated() {
    this.storage?.syncCustomTanksRegistry?.();
    if (this.armoryModal && !this.armoryModal.classList.contains('hidden') && this.activeShopTab === 'tanks') {
      this.renderShopContent();
    }
    if (this.mainMenuCtrl && typeof this.mainMenuCtrl.syncActiveTank === 'function') {
      this.mainMenuCtrl.syncActiveTank();
    }
    if (typeof this.onCustomTanksChanged === 'function') {
      this.onCustomTanksChanged();
    }
  }

  hideArmory() {
    this.closeModal(this.armoryModal);
    this.shopController?.setOpen(false);
    this.syncProfileDisplays();
  }

  hideEvolutionTree() {
    if (this.evolutionTree) this.evolutionTree.close();
  }

  showEnemyGlossary() {
    this.enemyGlossaryModal = document.getElementById('enemy-glossary-modal');
    this.enemyGlossary?.open();
  }

  hideEnemyGlossary() {
    this.enemyGlossary?.close();
  }

  showAchievements() {
    this.achievementsModal = document.getElementById('achievements-modal');
    this.achievements?.open();
  }

  hideAchievements() {
    this.achievements?.close();
  }

  hideDailyRewards() {
    this.dailyRewards?.close();
  }

  checkAndShowDailyRewardsPopup(opts = {}) {
    return Boolean(this.dailyRewards?.maybeAutoOpen?.(opts));
  }

  showLegal(docKey = 'tos', opts = {}) {
    this.legalModal = document.getElementById('legal-modal');
    this.legal?.open(docKey, opts);
  }

  hideLegal() {
    this.legal?.close();
  }

  showAchievementUnlocks(unlockedList) {
    this.achievements?.showUnlockNotifications(unlockedList);
  }

  updateAchievementsButtonCount() {
    this.achievements?.updateMenuButtonBadge();
  }

  toggleEvolutionTree(inGame = false) {
    if (this.evolutionTree) this.evolutionTree.toggle(inGame);
  }

  hideAllyEvolution() {
    if (this.allyEvolution) this.allyEvolution.close();
  }

  toggleAllyEvolution(inGame = true) {
    if (this.allyEvolution) this.allyEvolution.toggle(inGame);
  }

  refreshAllyEvolutionIfOpen() {
    if (this.allyEvolution) this.allyEvolution.refreshIfOpen();
  }

  openSquadPresetPicker(slotIndex = 0) {
    if (this.allyEvolution) this.allyEvolution.openForPreset(slotIndex);
  }

  notifySquadPresetChanged() {
    if (this.onColorChangeCallback) {
      this.onColorChangeCallback();
    }
  }

  renderShopContent() {
    renderShopContent(this);
  }

  sortShopItems(items) {
    sortShopItems(items, this.shopSort);
  }

  renderTanksShop(container) {
    renderTanksShop(this, container);
  }

  createTankCard(tank, coins, unlocked, playerPaintColor, playerPaintStroke) {
    return createTankCard(this, tank, coins, unlocked, playerPaintColor, playerPaintStroke);
  }

  renderCrewShop(container) {
    renderCrewShop(this, container);
  }

  createCrewCard(crew, coins, levels) {
    return createCrewCard(this, crew, coins, levels);
  }

  renderColorsShop(container) {
    renderColorsShop(this, container);
  }

  createColorCard(theme, coins, unlockedColors, activeColor, isFeatured = false) {
    return createColorCard(this, theme, coins, unlockedColors, activeColor, isFeatured);
  }

  _triggerAdminPreviewPop(cube) {
    if (!cube) return;
    cube.classList.remove('is-popping');
    void cube.offsetWidth;
    cube.classList.add('is-popping');
  }

  updateAdminTankPreview(chassisKey, fillOverride = null, strokeOverride = null) {
    const cube = document.getElementById('adm-tank-preview-cube');
    const key = chassisKey || document.getElementById('adm-chassis-select')?.value || 'basic';

    if (!cube) return;
    const activeColorKey = this.storage?.data?.activeColor || 'default';
    const { fillColor: defaultColor, strokeColor: defaultStroke } = resolveThemeFillAndStroke(
      activeColorKey,
      getCustomColorInput(this.storage?.data),
      '#00b2e1',
      '#0083a8'
    );
    const color = fillOverride || defaultColor;
    const stroke = strokeOverride || (fillOverride ? computeStrokeColor(fillOverride) : defaultStroke);
    cube.innerHTML = generateTankSvg(key, color, stroke, 72);
    this._triggerAdminPreviewPop(cube);
  }

  updateAdminAllyPreview(chassisKey, fillOverride = null, strokeOverride = null) {
    const cube = document.getElementById('adm-ally-tank-preview-cube');
    const key = chassisKey || document.getElementById('adm-ally-chassis-select')?.value || 'basic';

    if (!cube) return;
    const activeColorKey = this.storage?.data?.activeColor || 'default';
    const { fillColor: defaultColor, strokeColor: defaultStroke } = resolveThemeFillAndStroke(
      activeColorKey,
      getCustomColorInput(this.storage?.data),
      '#00b2e1',
      '#0083a8'
    );
    const color = fillOverride || defaultColor;
    const stroke = strokeOverride || (fillOverride ? computeStrokeColor(fillOverride) : defaultStroke);
    cube.innerHTML = generateTankSvg(key, color, stroke, 72);
    this._triggerAdminPreviewPop(cube);
  }

  updateAdminShapePreview(shapeKey) {
    const cube = document.getElementById('adm-shape-preview-cube');
    if (!cube) return;
    const key = shapeKey || document.getElementById('adm-shape-select')?.value || 'egg';
    const mutation = document.getElementById('adm-shape-mutation')?.value || '';
    const crasher = Boolean(document.getElementById('adm-shape-crasher')?.checked);
    cube.innerHTML = generateShapeSvg(key, 72, { mutation: mutation || null, crasher });
    this._triggerAdminPreviewPop(cube);
  }

  updateAdminEnemyPreview(enemyKey) {
    const cube = document.getElementById('adm-enemy-preview-cube');
    if (!cube) return;
    const key = enemyKey || document.getElementById('adm-enemy-select')?.value || 'chaser';
    cube.innerHTML = generateEnemySvg(key, 72);
    this._triggerAdminPreviewPop(cube);
  }

  updateAllAdminPreviews() {
    if (this.refreshAdminPlayerControls) {
      this.refreshAdminPlayerControls();
    } else {
      this.updateAdminTankPreview();
    }
    if (this.refreshAdminAllyControls) {
      this.refreshAdminAllyControls();
    } else {
      this.updateAdminAllyPreview();
    }
    this.updateAdminShapePreview();
    this.updateAdminEnemyPreview();
    const waveInput = document.getElementById('adm-wave-input');
    if (waveInput && this.getCurrentWave) {
      waveInput.value = this.getCurrentWave();
    }
  }

  initAdminMenuUI() {
    initAdminMenuUI(this);
  }

  showAdminPassModal() {
    showAdminPassModal(this);
  }

  hideAdminPassModal() {
    hideAdminPassModal(this);
  }

  hideAdminUserDataModal() {
    this.hideAdminPanel();
  }

  populateAdminUserDataForm() {
    populateAdminUserDataForm(this);
  }

  renderAdminChassisPills() {
    renderAdminChassisPills(this);
  }

  setupAdminDataActions() {
    setupAdminDataActions(this);
  }
}
