import { CONFIG, computeStrokeColor } from '../core/config.js';

export class CoopLobbyUI {
  constructor(uiMgr, coopClient) {
    this.ui = uiMgr;
    this.client = coopClient;
    this.modal = document.getElementById('coop-lobby-modal');
    this.statusEl = document.getElementById('coop-lobby-status');
    this.connPill = document.getElementById('coop-conn-pill');
    this.pilotNameEl = document.getElementById('coop-pilot-name');
    this.pilotSwatchEl = document.getElementById('coop-pilot-swatch');

    this.browserView = document.getElementById('coop-browser-view');
    this.stagingView = document.getElementById('coop-staging-view');

    this.roomsListEl = document.getElementById('coop-rooms-list');
    this.joinCodeInput = document.getElementById('coop-join-code-input');
    this.joinCodeBtn = document.getElementById('coop-join-code-btn');
    this.refreshRoomsBtn = document.getElementById('coop-refresh-rooms-btn');

    this.roomNameInput = document.getElementById('coop-room-name-input');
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
    this.stagingVisSelect = document.getElementById('coop-staging-visibility-select');
    this.readyBtn = document.getElementById('coop-ready-btn');
    this.launchBtn = document.getElementById('coop-launch-btn');
    this.leaveRoomBtn = document.getElementById('coop-leave-room-btn');
    this.closeBtn = document.getElementById('close-coop-lobby-btn');

    this.rooms = [];
    this.currentRoom = null;
    this.selfId = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close(true));

    this.refreshRoomsBtn?.addEventListener('click', () => {
      this.clearStatus();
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
      const name = (this.roomNameInput?.value || '').trim() || `${this.getLocalProfile().playerName}'s Room`;
      const maxPlayers = parseInt(this.roomCapSelect?.value || '4', 10) || 4;
      const visibility = this.roomVisSelect?.value === 'private' ? 'private' : 'public';
      const allowAI = Boolean(this.roomAiToggle?.checked);
      this.client?.createRoom({
        name,
        maxPlayers,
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
    const data = this.ui?.storage?.data || {};
    const activeColor = data.activeColor || 'default';
    const customColor = data.customColor || '#00b2e1';
    const theme = CONFIG.COLOR_THEMES?.[activeColor];
    const fillColor = activeColor === 'custom' ? customColor : (theme?.color || '#00b2e1');
    const strokeColor = activeColor === 'custom' ? computeStrokeColor(fillColor) : (theme?.stroke || '#0083a8');
    return {
      playerName: data.playerName || 'Pilot',
      activeColor,
      customColor,
      fillColor,
      strokeColor,
      unlockedChassis: Array.isArray(data.unlockedChassis) ? [...data.unlockedChassis] : ['basic'],
      crewLevels: { ...(data.crewLevels || {}) },
      hiredAllies: Array.isArray(data.hiredAllies) ? data.hiredAllies.map(a => ({ ...a })) : []
    };
  }

  _isSelfHost() {
    return Boolean(this.currentRoom && this.selfId && this.currentRoom.hostId === this.selfId);
  }

  refreshPilotHeader() {
    const profile = this.getLocalProfile();
    if (this.pilotNameEl) this.pilotNameEl.textContent = profile.playerName;
    if (this.pilotSwatchEl) {
      this.pilotSwatchEl.style.backgroundColor = profile.fillColor;
      this.pilotSwatchEl.style.borderColor = profile.strokeColor;
    }
    if (this.roomNameInput && !this.roomNameInput.value.trim()) {
      this.roomNameInput.placeholder = `${profile.playerName}'s Squad`;
    }
  }

  open() {
    this.refreshPilotHeader();
    this.clearStatus();
    this.ui.openModal(this.modal);
    this.client?.connect().then(() => {
      this.setConnectionState('online');
      this.client?.requestRooms();
      if (this.currentRoom) {
        this.client?.updateProfile(this.getLocalProfile());
      }
    }).catch(() => {
      this.setConnectionState('offline');
      this.setStatus('Unable to reach Co-op server.', true);
    });
    this.renderView();
  }

  close(leaveIfInStaging = false) {
    if (leaveIfInStaging && this.currentRoom && this.currentRoom.state === 'staging') {
      this.client?.leaveRoom();
      this.currentRoom = null;
    }
    this.ui.closeModal(this.modal);
  }

  setConnectionState(state) {
    if (!this.connPill) return;
    this.connPill.classList.remove('is-online', 'is-offline', 'is-connecting');
    if (state === 'online') {
      this.connPill.classList.add('is-online');
      this.connPill.textContent = 'ONLINE';
    } else if (state === 'offline') {
      this.connPill.classList.add('is-offline');
      this.connPill.textContent = 'DISCONNECTED';
    } else {
      this.connPill.classList.add('is-connecting');
      this.connPill.textContent = 'CONNECTING';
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
    if (this.browserView) this.browserView.classList.toggle('hidden', inStaging);
    if (this.stagingView) this.stagingView.classList.toggle('hidden', !inStaging);
    if (inStaging) {
      this.renderStagingRoom();
    } else {
      this.renderRoomsList();
    }
  }

  renderRoomsList() {
    if (!this.roomsListEl) return;
    this.roomsListEl.innerHTML = '';

    if (!this.rooms || this.rooms.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'coop-empty-state';
      empty.textContent = 'No public rooms open yet. Create a room or enter a private code.';
      this.roomsListEl.appendChild(empty);
      return;
    }

    for (let i = 0; i < this.rooms.length; i++) {
      const r = this.rooms[i];
      const card = document.createElement('div');
      card.className = 'coop-room-card';

      const main = document.createElement('div');
      main.className = 'coop-room-main';

      const titleRow = document.createElement('div');
      titleRow.className = 'coop-room-title-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'coop-room-name';
      nameEl.textContent = r.name || 'Squad Room';
      titleRow.appendChild(nameEl);

      const statusBadge = document.createElement('span');
      statusBadge.className = `coop-badge ${r.state === 'playing' ? 'is-playing' : 'is-waiting'}`;
      statusBadge.textContent = r.status || (r.state === 'playing' ? `Wave ${r.wave || 1}` : 'Waiting');
      titleRow.appendChild(statusBadge);

      const aiBadge = document.createElement('span');
      aiBadge.className = `coop-badge ${r.allowAI ? 'is-ai-on' : ''}`;
      aiBadge.textContent = r.allowAI ? 'AI ON' : 'AI OFF';
      titleRow.appendChild(aiBadge);

      const meta = document.createElement('div');
      meta.className = 'coop-room-meta';
      meta.textContent = `Host: ${r.hostName || 'Host'} · Code: ${r.code}`;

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
      joinBtn.className = 'modal-btn primary coop-small-btn';
      const isFull = r.playerCount >= r.maxPlayers;
      joinBtn.textContent = isFull ? 'FULL' : (r.state === 'playing' ? 'SPECTATE / JOIN' : 'JOIN');
      joinBtn.disabled = isFull;
      joinBtn.addEventListener('click', () => {
        this.clearStatus();
        this.client?.joinRoom(r.code, this.getLocalProfile());
      });
      actions.appendChild(joinBtn);

      card.appendChild(main);
      card.appendChild(actions);
      this.roomsListEl.appendChild(card);
    }
  }

  renderStagingRoom() {
    const room = this.currentRoom;
    if (!room) return;
    const isHost = this._isSelfHost();
    const members = Array.isArray(room.members) ? room.members : [];

    if (this.stagingTitleEl) this.stagingTitleEl.textContent = room.name || 'Squad Room';
    if (this.stagingMetaEl) {
      const visLabel = room.visibility === 'private' ? 'PRIVATE' : 'PUBLIC';
      const aiLabel = room.allowAI ? 'AI SQUADMATES ON' : 'AI SQUADMATES OFF';
      this.stagingMetaEl.textContent = `${visLabel} · MAX ${room.maxPlayers} · ${aiLabel}`;
    }
    if (this.stagingCodeEl) this.stagingCodeEl.textContent = room.code || '-----';
    if (this.stagingCountEl) this.stagingCountEl.textContent = `${members.length} / ${room.maxPlayers} PLAYERS`;

    if (this.stagingAiToggle) this.stagingAiToggle.checked = Boolean(room.allowAI);
    if (this.stagingVisSelect) this.stagingVisSelect.value = room.visibility === 'private' ? 'private' : 'public';
    if (this.hostSettingsBox) this.hostSettingsBox.classList.toggle('is-disabled', !isHost);
    if (this.stagingAiToggle) this.stagingAiToggle.disabled = !isHost;
    if (this.stagingVisSelect) this.stagingVisSelect.disabled = !isHost;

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
      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        const row = document.createElement('div');
        row.className = 'coop-member-row';

        const left = document.createElement('div');
        left.className = 'coop-member-left';

        const swatch = document.createElement('span');
        swatch.className = 'coop-member-swatch';
        swatch.style.backgroundColor = m.fillColor || '#00b2e1';
        swatch.style.borderColor = m.strokeColor || '#0083a8';
        left.appendChild(swatch);

        const nameEl = document.createElement('span');
        nameEl.className = 'coop-member-name';
        nameEl.textContent = m.id === this.selfId ? `${m.name} (You)` : m.name;
        left.appendChild(nameEl);

        const badges = document.createElement('div');
        badges.className = 'coop-member-badges';
        if (m.isHost) {
          const hostBadge = document.createElement('span');
          hostBadge.className = 'coop-badge is-host';
          hostBadge.textContent = 'HOST';
          badges.appendChild(hostBadge);
        }
        const readyBadge = document.createElement('span');
        readyBadge.className = `coop-badge ${m.isHost || m.ready ? 'is-ready' : ''}`;
        readyBadge.textContent = m.isHost ? 'LEADER' : (m.ready ? 'READY' : 'STANDBY');
        badges.appendChild(readyBadge);

        row.appendChild(left);
        row.appendChild(badges);
        this.stagingMembersEl.appendChild(row);
      }
    }
  }
}
