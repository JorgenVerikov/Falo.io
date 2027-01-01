import { CONFIG, computeStrokeColor, resolveThemeFillAndStroke, getCustomColorInput, resolveCssFill } from '../core/config.js';
import { generateTankSvg } from './uiPreviews.js';
import { enhanceCustomSelect } from './uiShop.js';

export class CoopLobbyUI {
  constructor(uiMgr, coopClient) {
    this.ui = uiMgr;
    this.client = coopClient;
    this.modal = document.getElementById('coop-lobby-modal');
    this.statusEl = document.getElementById('coop-lobby-status');
    this.connPill = document.getElementById('coop-conn-pill');
    this.connLabel = document.getElementById('coop-conn-label');
    this.pilotBadgeBtn = document.getElementById('coop-pilot-badge-btn');
    this.pilotNameEl = document.getElementById('coop-pilot-name');
    this.pilotSwatchEl = document.getElementById('coop-pilot-swatch');

    this.body = document.getElementById('coop-lobby-body');
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.catalogPane = document.getElementById('coop-catalog-pane');
    this.unifiedPlane = document.getElementById('coop-unified-plane');

    this.browserView = document.getElementById('coop-browser-view');
    this.stagingView = document.getElementById('coop-staging-view');
    this.createPane = document.getElementById('coop-create-pane');
    this.stagingControlsPane = document.getElementById('coop-staging-controls-pane');

    this.previewPane = document.getElementById('coop-preview-pane');
    this.previewBackdrop = document.getElementById('coop-preview-backdrop');
    this.slantedScrollbar = document.getElementById('coop-slanted-scrollbar');
    this.slantedThumb = document.getElementById('coop-slanted-thumb');
    this.dragScrollState = null;

    this.roomsListEl = document.getElementById('coop-rooms-list');
    this.joinCodeInput = document.getElementById('coop-join-code-input');
    this.joinCodeBtn = document.getElementById('coop-join-code-btn');
    this.refreshRoomsBtn = document.getElementById('coop-refresh-rooms-btn');

    this.roomNameInput = document.getElementById('coop-room-name-input');
    this.roomModeSelect = document.getElementById('coop-room-mode-select');
    this.roomCapSelect = document.getElementById('coop-room-capacity-select');
    this.roomVisSelect = document.getElementById('coop-room-visibility-select');
    this.roomAiToggle = document.getElementById('coop-room-ai-toggle');
    this.createRoomBtn = document.getElementById('coop-create-room-btn');

    this.stagingTitleEl = document.getElementById('coop-staging-title');
    this.stagingMetaEl = document.getElementById('coop-staging-meta');
    this.stagingCodeEl = document.getElementById('coop-staging-code');
    this.copyCodeBtn = document.getElementById('coop-copy-code-btn');
    this.stagingCountEl = document.getElementById('coop-staging-count');
    this.stagingMembersEl = document.getElementById('coop-staging-members');
    this.stagingRoleNoteEl = document.getElementById('coop-staging-role-note');
    this.hostSettingsBox = document.getElementById('coop-host-settings-box');
    this.stagingAiToggle = document.getElementById('coop-staging-ai-toggle');
    this.stagingModeSelect = document.getElementById('coop-staging-mode-select');
    this.stagingVisSelect = document.getElementById('coop-staging-visibility-select');
    this.readyBtn = document.getElementById('coop-ready-btn');
    this.launchBtn = document.getElementById('coop-launch-btn');
    this.leaveRoomBtn = document.getElementById('coop-leave-room-btn');
    this.closeBtn = document.getElementById('close-coop-lobby-btn');

    this.rooms = [];
    this.currentRoom = null;
    this.selfId = null;

    this.isOpen = false;
    this.rafId = null;
    this.lastTime = performance.now();
    this.swayTime = 0;
    this.targetNx = 0;
    this.targetNy = 0;
    this.curNx = 0;
    this.curNy = 0;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;

    this.customRoomModeSelect = enhanceCustomSelect(this.roomModeSelect);
    this.customRoomCapSelect = enhanceCustomSelect(this.roomCapSelect);
    this.customRoomVisSelect = enhanceCustomSelect(this.roomVisSelect);
    this.customStagingModeSelect = enhanceCustomSelect(this.stagingModeSelect);
    this.customStagingVisSelect = enhanceCustomSelect(this.stagingVisSelect);

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close(true));
    this.pilotBadgeBtn?.addEventListener('click', () => {
      this.ui?.showProfile?.();
    });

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

    if (this.catalogPane) {
      this.catalogPane.addEventListener('scroll', () => {
        this.syncScrollPivot();
        this.syncSlantedScrollbar();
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
          this.syncScrollPivot();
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
        this.syncScrollPivot();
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
        this.syncSlantGeometry();
        this.syncScrollPivot();
        this.syncSlantedScrollbar();
      }
    });

    this.refreshRoomsBtn?.addEventListener('click', () => {
      this.clearStatus();
      if (!this.client?.connected) {
        this.connectToServer();
        return;
      }
      this.client?.requestRooms();
    });

    this.joinCodeBtn?.addEventListener('click', () => {
      const code = (this.joinCodeInput?.value || '').trim().toUpperCase();
      if (!code) {
        this.setStatus('Enter a room code to join.', true);
        return;
      }
      this.clearStatus();
      this.client?.joinRoom(code, this.getLocalProfile());
    });

    this.joinCodeInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.joinCodeBtn?.click();
      }
    });

    this.createRoomBtn?.addEventListener('click', () => {
      this.clearStatus();
      const localProfile = this.getLocalProfile();
      const name = (this.roomNameInput?.value || '').trim() || `${localProfile.profileUsername || 'Pilot'}'s Room`;
      const maxPlayers = parseInt(this.roomCapSelect?.value || '4', 10) || 4;
      const gameMode = this.roomModeSelect?.value === 'endless' ? 'endless' : 'story';
      const visibility = this.roomVisSelect?.value === 'private' ? 'private' : 'public';
      const allowAI = Boolean(this.roomAiToggle?.checked);
      this.client?.createRoom({
        name,
        maxPlayers,
        gameMode,
        visibility,
        allowAI,
        profile: this.getLocalProfile()
      });
    });

    this.copyCodeBtn?.addEventListener('click', async () => {
      const code = this.currentRoom?.code || '';
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        this.setStatus(`Copied room code ${code}.`, false);
      } catch {
        this.setStatus(`Room code: ${code}`, false);
      }
    });

    this.stagingAiToggle?.addEventListener('change', () => {
      if (!this._isSelfHost()) return;
      this.client?.updateRoomSettings({ allowAI: Boolean(this.stagingAiToggle.checked) });
    });

    this.stagingModeSelect?.addEventListener('change', () => {
      if (!this._isSelfHost()) return;
      const gameMode = this.stagingModeSelect.value === 'endless' ? 'endless' : 'story';
      this.client?.updateRoomSettings({ gameMode });
    });

    this.stagingVisSelect?.addEventListener('change', () => {
      if (!this._isSelfHost()) return;
      this.client?.updateRoomSettings({ visibility: this.stagingVisSelect.value });
    });

    this.readyBtn?.addEventListener('click', () => {
      if (!this.currentRoom || this._isSelfHost()) return;
      const me = this.currentRoom.members.find(m => m.id === this.selfId);
      const nextReady = !Boolean(me?.ready);
      this.client?.setReady(nextReady);
    });

    this.launchBtn?.addEventListener('click', () => {
      if (!this._isSelfHost()) return;
      this.clearStatus();
      this.client?.updateProfile(this.getLocalProfile());
      this.client?.startMatch();
    });

    this.leaveRoomBtn?.addEventListener('click', () => {
      this.clearStatus();
      this.client?.leaveRoom();
      this.currentRoom = null;
      this.renderView();
    });
  }

  getLocalProfile() {
    const storage = this.ui?.storage;
    const data = storage?.data || {};
    const activeColor = data.activeColor || 'default';
    const customColor = data.customColor || '#00b2e1';
    const customColorInput = getCustomColorInput(data);
    const { fillColor, strokeColor } = resolveThemeFillAndStroke(activeColor, customColorInput, '#00b2e1', '#0083a8');
    const unlocked = Array.isArray(data.unlockedChassis) ? [...data.unlockedChassis] : ['basic'];
    const activeChassis = (data.activeChassis && CONFIG.CHASSIS?.[data.activeChassis]) ? data.activeChassis : 'basic';
    const preferredShowcase = data.profileShowcaseChassis && unlocked.includes(data.profileShowcaseChassis)
      ? data.profileShowcaseChassis
      : activeChassis;
    const showcaseChassis = CONFIG.CHASSIS?.[preferredShowcase] ? preferredShowcase : 'basic';
    const levelState = storage?.getAccountLevelState?.() || null;
    const accountLevel = Math.max(1, Math.min(999, Math.floor(Number(levelState?.level ?? storage?.getAccountLevel?.() ?? 1) || 1)));
    const accountXp = Math.max(0, Math.floor(Number(levelState?.totalXp ?? data.accountXp ?? 0) || 0));
    const profileStats = storage?.getProfileStats?.() || null;
    return {
      playerName: data.playerName || 'Pilot',
      profileUsername: storage?.getProfileUsername?.() || '',
      playerBio: typeof data.playerBio === 'string' ? data.playerBio : '',
      accountId: storage?.getFormattedAccountId?.() || null,
      accountLevel,
      accountXp,
      avatarUrl: storage?.getAvatarUrl?.() || null,
      showcaseChassis,
      activeChassis,
      stats: profileStats ? { ...profileStats, accountLevel, accountXp } : null,
      isGuest: !Boolean(storage?.currentUser),
      activeColor,
      customColor,
      customColorConfig: (customColorInput && typeof customColorInput === 'object') ? customColorInput : null,
      fillColor,
      strokeColor,
      unlockedChassis: unlocked,
      crewLevels: { ...(data.crewLevels || {}) },
      squadEvoSlots: Array.isArray(data.squadEvoSlots) ? data.squadEvoSlots.slice(0, 3) : [null, null, null],
      hiredAllies: Array.isArray(data.hiredAllies)
        ? data.hiredAllies.map((a, idx) => ({
            ...a,
            enabled: a?.enabled !== false,
            evolutionOrder: a?.evolutionOrder ?? data.squadEvoSlots?.[idx] ?? null
          }))
        : []
    };
  }

  _isSelfHost() {
    return Boolean(this.currentRoom && this.selfId && this.currentRoom.hostId === this.selfId);
  }

  refreshPilotHeader() {
    const profile = this.getLocalProfile();
    this.client?.setLocalProfile?.(profile);
    const displayName = profile.profileUsername || profile.playerName || 'Set Username';
    if (this.pilotNameEl) this.pilotNameEl.textContent = displayName;
    if (this.pilotSwatchEl) {
      this.pilotSwatchEl.style.background = resolveCssFill(profile.fillColor);
      this.pilotSwatchEl.style.borderColor = profile.strokeColor;
    }
    if (this.roomNameInput && !this.roomNameInput.value.trim()) {
      this.roomNameInput.placeholder = `${profile.profileUsername || profile.playerName || 'Pilot'}'s Squad`;
    }
    if (this.isOpen && this.currentRoom) {
      this.renderStagingRoom();
    }
  }

  update(dt) {
    if (!this.isOpen) return;

    this.swayTime += dt;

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
      if (this.unifiedPlane) {
        if (isCompact) {
          this.unifiedPlane.style.transformOrigin = '';
          this.unifiedPlane.style.transform = '';
        } else {
          this.unifiedPlane.style.transform =
            `perspective(960px) translate3d(${(-effNx * 5).toFixed(2)}px, ${(-effNy * 4).toFixed(2)}px, 0) rotateY(${(6 + effNx * 1.8).toFixed(2)}deg) rotateX(${(-effNy * 1.4).toFixed(2)}deg)`;
        }
      }
      const infoTransform = isCompact
        ? ''
        : `perspective(920px) translate3d(${(-effNx * 6).toFixed(2)}px, ${(-effNy * 4.5).toFixed(2)}px, 0) rotateY(${(-5 + effNx * 1.8).toFixed(2)}deg) rotateX(${(1 - effNy * 1.4).toFixed(2)}deg)`;
      if (this.createPane) this.createPane.style.transform = infoTransform;
      if (this.stagingControlsPane) this.stagingControlsPane.style.transform = infoTransform;

      const bgTarget = this.previewBackdrop || this.previewPane;
      if (bgTarget) {
        const bgX = -effNx * 16;
        const bgY = -effNy * 14;
        bgTarget.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px, ${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
      }
    }
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTime = performance.now();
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
    if (this.headerLeft) this.headerLeft.style.transform = '';
    if (this.headerRight) this.headerRight.style.transform = '';
    if (this.unifiedPlane) {
      this.unifiedPlane.style.transform = '';
      this.unifiedPlane.style.transformOrigin = '';
    }
    if (this.createPane) this.createPane.style.transform = '';
    if (this.stagingControlsPane) this.stagingControlsPane.style.transform = '';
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
    if (!this.catalogPane || !this.unifiedPlane) return;
    if (window.innerWidth <= 820) {
      this.unifiedPlane.style.transformOrigin = '';
      return;
    }
    const centerY = Math.round(this.catalogPane.scrollTop + (this.catalogPane.clientHeight || 400) * 0.5);
    this.unifiedPlane.style.transformOrigin = `50% ${centerY}px`;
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

  connectToServer() {
    if (!this.client) return;
    this.setConnectionState('connecting');
    const isRender = /\.onrender\.com/i.test(this.client.getWsUrl());
    let wakeHintTimer = null;
    if (isRender && !this.client.connected) {
      wakeHintTimer = setTimeout(() => {
        if (this.isOpen && !this.client?.connected) {
          this.setStatus('Waking Co-op server (may take up to 30-50s on free tier)...', false);
        }
      }, 2200);
    }

    this.client.connect().then(() => {
      if (wakeHintTimer) clearTimeout(wakeHintTimer);
      if (!this.isOpen) return;
      this.clearStatus();
      this.setConnectionState('online');
      this.client?.requestRooms();
      if (this.currentRoom || this.client?.room) {
        this.client?.updateProfile(this.getLocalProfile());
      }
    }).catch(() => {
      if (wakeHintTimer) clearTimeout(wakeHintTimer);
      if (!this.isOpen) return;
      this.setConnectionState('offline');
      this.setStatus('Unable to reach Co-op server.', true);
    });
  }

  open() {
    this.refreshPilotHeader();
    this.clearStatus();
    this.targetNx = 0;
    this.targetNy = 0;
    this.lastTime = performance.now();
    this.isOpen = true;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    this.ui.openModal(this.modal);
    this.syncSlantGeometry();
    this.syncScrollPivot();
    this.syncSlantedScrollbar();
    requestAnimationFrame(() => {
      if (!this.isOpen) return;
      this.syncSlantGeometry();
      this.syncScrollPivot();
      this.syncSlantedScrollbar();
    });
    this.startLoop();

    this.connectToServer();
    if (this.client?.connected && (this.currentRoom || this.client?.room)) {
      this.client.updateProfile(this.getLocalProfile());
    }
    this.renderView();
    this.ui?.storage?.refreshCloudSaveIfClean?.();
  }

  close(leaveIfInStaging = false) {
    if (leaveIfInStaging && this.currentRoom && this.currentRoom.state === 'staging') {
      this.client?.leaveRoom();
      this.currentRoom = null;
    }
    this.customRoomModeSelect?._setOpen?.(false);
    this.customRoomCapSelect?._setOpen?.(false);
    this.customRoomVisSelect?._setOpen?.(false);
    this.customStagingModeSelect?._setOpen?.(false);
    this.customStagingVisSelect?._setOpen?.(false);
    this.isOpen = false;
    this.stopLoop();
    if (!this.ui?.isGameActive?.()) {
      this.ui?.mainMenu?.onShow();
    }
    this.ui.closeModal(this.modal);
  }

  setConnectionState(state) {
    if (!this.connPill) return;
    this.connPill.classList.remove('is-online', 'is-offline', 'is-connecting');
    const targetTextEl = this.connLabel || this.connPill;
    if (state === 'online') {
      this.connPill.classList.add('is-online');
      targetTextEl.textContent = 'ONLINE';
    } else if (state === 'offline') {
      this.connPill.classList.add('is-offline');
      targetTextEl.textContent = 'DISCONNECTED';
    } else {
      this.connPill.classList.add('is-connecting');
      targetTextEl.textContent = 'CONNECTING';
    }
  }

  setStatus(message, isError = false) {
    if (!this.statusEl) return;
    if (!message) {
      this.clearStatus();
      return;
    }
    this.statusEl.textContent = message;
    this.statusEl.classList.toggle('is-error', Boolean(isError));
    this.statusEl.classList.remove('hidden');
  }

  clearStatus() {
    if (!this.statusEl) return;
    this.statusEl.textContent = '';
    this.statusEl.classList.add('hidden');
    this.statusEl.classList.remove('is-error');
  }

  setSelfId(selfId) {
    this.selfId = selfId;
  }

  setRooms(rooms) {
    this.rooms = Array.isArray(rooms) ? rooms : [];
    if (!this.currentRoom) {
      this.renderRoomsList();
    }
  }

  setCurrentRoom(room) {
    this.currentRoom = room || null;
    this.renderView();
  }

  renderView() {
    const inStaging = Boolean(this.currentRoom);
    this.customRoomModeSelect?._setOpen?.(false);
    this.customRoomCapSelect?._setOpen?.(false);
    this.customRoomVisSelect?._setOpen?.(false);
    this.customStagingModeSelect?._setOpen?.(false);
    this.customStagingVisSelect?._setOpen?.(false);
    if (this.browserView) this.browserView.classList.toggle('hidden', inStaging);
    if (this.stagingView) this.stagingView.classList.toggle('hidden', !inStaging);
    if (this.createPane) this.createPane.classList.toggle('hidden', inStaging);
    if (this.stagingControlsPane) this.stagingControlsPane.classList.toggle('hidden', !inStaging);

    if (inStaging) {
      this.renderStagingRoom();
    } else {
      this.renderRoomsList();
    }
    this.syncScrollPivot();
    this.syncSlantedScrollbar();
  }

  renderRoomsList() {
    if (!this.roomsListEl) return;
    this.roomsListEl.innerHTML = '';

    if (!this.rooms || this.rooms.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'coop-empty-state';
      empty.textContent = 'No public rooms open yet. Create a room or enter a private code.';
      this.roomsListEl.appendChild(empty);
      this.syncScrollPivot();
      this.syncSlantedScrollbar();
      return;
    }

    for (let i = 0; i < this.rooms.length; i++) {
      const r = this.rooms[i];
      const card = document.createElement('div');
      card.className = 'falo-card falo-shop-tilt-card coop-room-card';

      const visual = document.createElement('div');
      visual.className = 'coop-room-visual';
      const fillColor = r.hostFillColor || '#00b2e1';
      const strokeColor = r.hostStrokeColor || computeStrokeColor(fillColor);
      visual.innerHTML = generateTankSvg('basic', fillColor, strokeColor, 52);

      const main = document.createElement('div');
      main.className = 'coop-room-main';

      const titleRow = document.createElement('div');
      titleRow.className = 'coop-room-title-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'coop-room-name';
      nameEl.textContent = r.name || 'Squad Room';
      titleRow.appendChild(nameEl);

      const stateText = document.createElement('span');
      stateText.className = `coop-room-state-text ${r.state === 'playing' ? 'is-playing' : ''}`;
      stateText.textContent = r.status || (r.state === 'playing' ? `Wave ${r.wave || 1}` : 'Waiting');
      titleRow.appendChild(stateText);

      const meta = document.createElement('div');
      meta.className = 'coop-room-meta';
      const modeLabel = r.gameMode === 'endless' ? 'Endless' : 'Story';
      meta.textContent = `Host: ${r.hostName || 'Host'} · ${modeLabel} · Code: ${r.code} · ${r.allowAI ? 'AI On' : 'AI Off'}`;

      main.appendChild(titleRow);
      main.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'coop-room-actions';

      const slots = document.createElement('span');
      slots.className = 'coop-room-slots';
      slots.textContent = `${r.playerCount} / ${r.maxPlayers}`;
      actions.appendChild(slots);

      const joinBtn = document.createElement('button');
      joinBtn.type = 'button';
      joinBtn.className = 'falo-card-action-btn coop-room-join-btn';
      const isFull = r.playerCount >= r.maxPlayers;
      joinBtn.textContent = isFull ? 'FULL' : (r.state === 'playing' ? 'SPECTATE / JOIN' : 'JOIN');
      joinBtn.disabled = isFull;
      joinBtn.addEventListener('click', () => {
        this.clearStatus();
        this.client?.joinRoom(r.code, this.getLocalProfile());
      });
      actions.appendChild(joinBtn);

      card.appendChild(visual);
      card.appendChild(main);
      card.appendChild(actions);
      this.roomsListEl.appendChild(card);
    }
    this.syncScrollPivot();
    this.syncSlantedScrollbar();
  }

  renderStagingRoom() {
    const room = this.currentRoom;
    if (!room) return;
    const isHost = this._isSelfHost();
    const members = Array.isArray(room.members) ? room.members : [];
    const roomMode = room.gameMode === 'endless' ? 'endless' : 'story';

    if (this.stagingTitleEl) this.stagingTitleEl.textContent = room.name || 'Squad Room';
    if (this.stagingMetaEl) {
      const modeLabel = roomMode === 'endless' ? 'ENDLESS MODE' : 'STORY MODE';
      const visLabel = room.visibility === 'private' ? 'PRIVATE' : 'PUBLIC';
      const aiLabel = room.allowAI ? 'AI SQUADMATES ON' : 'AI SQUADMATES OFF';
      this.stagingMetaEl.textContent = `${modeLabel} · ${visLabel} · MAX ${room.maxPlayers} · ${aiLabel}`;
    }
    if (this.stagingCodeEl) this.stagingCodeEl.textContent = room.code || '-----';
    if (this.stagingCountEl) this.stagingCountEl.textContent = `${members.length} / ${room.maxPlayers} PLAYERS`;

    if (this.stagingAiToggle) this.stagingAiToggle.checked = Boolean(room.allowAI);
    if (this.stagingModeSelect) {
      this.stagingModeSelect.value = roomMode;
      this.stagingModeSelect.disabled = !isHost;
    }
    if (this.customStagingModeSelect && this.stagingModeSelect) {
      this.customStagingModeSelect.value = this.stagingModeSelect.value;
      this.customStagingModeSelect.disabled = !isHost;
    }
    if (this.stagingVisSelect) {
      this.stagingVisSelect.value = room.visibility === 'private' ? 'private' : 'public';
      this.stagingVisSelect.disabled = !isHost;
    }
    if (this.customStagingVisSelect && this.stagingVisSelect) {
      this.customStagingVisSelect.value = this.stagingVisSelect.value;
      this.customStagingVisSelect.disabled = !isHost;
    }
    if (this.hostSettingsBox) this.hostSettingsBox.classList.toggle('is-disabled', !isHost);
    if (this.stagingAiToggle) this.stagingAiToggle.disabled = !isHost;

    if (this.stagingRoleNoteEl) {
      this.stagingRoleNoteEl.textContent = isHost
        ? 'You are the room host. Adjust settings or deploy the squad when ready.'
        : 'Toggle your ready state while waiting for the host to launch.';
    }

    if (this.readyBtn) {
      this.readyBtn.classList.toggle('hidden', isHost);
      const me = members.find(m => m.id === this.selfId);
      const isReady = Boolean(me?.ready);
      this.readyBtn.textContent = isReady ? 'CANCEL READY' : 'MARK READY';
      this.readyBtn.classList.toggle('primary', !isReady);
      this.readyBtn.classList.toggle('secondary', isReady);
    }

    if (this.launchBtn) {
      this.launchBtn.classList.toggle('hidden', !isHost);
      const allReady = members.every(m => m.isHost || m.ready);
      this.launchBtn.textContent = allReady ? 'DEPLOY SQUAD' : 'DEPLOY SQUAD NOW';
    }

    if (this.stagingMembersEl) {
      this.stagingMembersEl.innerHTML = '';
      const localProfile = this.getLocalProfile();
      for (let i = 0; i < members.length; i++) {
        const rawMember = members[i];
        const isSelfMember = rawMember.id === this.selfId || (Boolean(this.client?.clientId) && rawMember.id === this.client.clientId);
        const m = isSelfMember
          ? {
              ...rawMember,
              name: localProfile.playerName || rawMember.name,
              username: localProfile.profileUsername || rawMember.username || '',
              bio: localProfile.playerBio ?? rawMember.bio ?? '',
              accountId: localProfile.accountId || rawMember.accountId || null,
              accountLevel: Math.max(
                Number(localProfile.accountLevel || 1),
                Number(rawMember.accountLevel ?? rawMember.stats?.accountLevel ?? 1)
              ),
              accountXp: Math.max(
                Number(localProfile.accountXp || 0),
                Number(rawMember.accountXp ?? rawMember.stats?.accountXp ?? 0)
              ),
              avatarUrl: localProfile.avatarUrl || rawMember.avatarUrl || null,
              showcaseChassis: localProfile.showcaseChassis || rawMember.showcaseChassis || 'basic',
              activeChassis: localProfile.activeChassis || rawMember.activeChassis || 'basic',
              activeColor: localProfile.activeColor || rawMember.activeColor || 'default',
              customColorConfig: localProfile.customColorConfig ?? rawMember.customColorConfig ?? null,
              fillColor: localProfile.fillColor || rawMember.fillColor || '#00b2e1',
              strokeColor: localProfile.strokeColor || rawMember.strokeColor,
              isGuest: localProfile.isGuest,
              stats: localProfile.stats
                ? { ...(rawMember.stats || {}), ...localProfile.stats }
                : (rawMember.stats || null)
            }
          : rawMember;
        const row = document.createElement('div');
        row.className = `falo-card falo-shop-tilt-card coop-member-row is-inspectable${isSelfMember ? ' is-equipped' : ''}`;
        row.setAttribute('role', 'button');
        row.setAttribute('tabindex', '0');
        const rawName = typeof m.name === 'string' ? m.name.trim() : '';
        const rawUsername = typeof m.username === 'string' ? m.username.trim().replace(/^@+/, '') : '';
        const displayName = rawName || rawUsername || 'Pilot';
        row.setAttribute('aria-label', `Inspect profile of ${rawUsername ? `${displayName} (@${rawUsername})` : displayName}`);

        const openMemberProfile = () => {
          this.ui?.inspectPlayerProfile?.(m, { isSelf: isSelfMember });
        };
        row.addEventListener('click', openMemberProfile);
        row.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openMemberProfile();
          }
        });

        const left = document.createElement('div');
        left.className = 'coop-member-left';

        const visual = document.createElement('div');
        visual.className = 'coop-member-visual';
        const fill = m.fillColor || '#00b2e1';
        const stroke = m.strokeColor || computeStrokeColor(fill);
        const showcaseKey = (m.showcaseChassis && CONFIG.CHASSIS?.[m.showcaseChassis])
          ? m.showcaseChassis
          : ((m.activeChassis && CONFIG.CHASSIS?.[m.activeChassis]) ? m.activeChassis : 'basic');
        visual.innerHTML = generateTankSvg(showcaseKey, fill, stroke, 52);
        left.appendChild(visual);

        const info = document.createElement('div');
        info.className = 'coop-member-info';

        const nameRow = document.createElement('div');
        nameRow.className = 'coop-member-name-row';

        const nameEl = document.createElement('span');
        nameEl.className = 'coop-member-name';
        nameEl.textContent = displayName;
        nameRow.appendChild(nameEl);

        if (rawUsername) {
          const handleEl = document.createElement('span');
          handleEl.className = 'coop-member-handle';
          handleEl.textContent = `@${rawUsername}`;
          nameRow.appendChild(handleEl);
        }

        const memberLevel = Math.max(1, Math.min(999, Math.floor(Number(m.accountLevel ?? m.stats?.accountLevel ?? 1) || 1)));
        const levelEl = document.createElement('span');
        levelEl.className = 'coop-member-level';
        levelEl.textContent = `LVL ${memberLevel}`;
        nameRow.appendChild(levelEl);

        info.appendChild(nameRow);

        const subEl = document.createElement('span');
        subEl.className = 'coop-member-sub';
        const rolePart = m.isHost ? 'Squad Host' : 'Squad Member';
        const idPart = m.accountId ? `ID ${m.accountId}` : (m.isGuest === false ? 'Registered' : 'Guest');
        subEl.textContent = `${rolePart} · ${idPart} · View Profile`;
        info.appendChild(subEl);

        left.appendChild(info);

        const statusWrap = document.createElement('div');
        statusWrap.className = 'coop-member-status';

        const statusLabel = document.createElement('span');
        statusLabel.className = `coop-member-state-label ${m.isHost ? 'is-host' : (m.ready ? 'is-ready' : '')}`;
        statusLabel.textContent = m.isHost ? 'HOST' : (m.ready ? 'READY' : 'STANDBY');
        statusWrap.appendChild(statusLabel);

        row.appendChild(left);
        row.appendChild(statusWrap);
        this.stagingMembersEl.appendChild(row);
      }
    }
  }
}
