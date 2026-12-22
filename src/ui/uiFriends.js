import { CONFIG } from '../core/config.js';
import { FriendsService, sanitizeSearchQuery } from '../core/friendsService.js';
import { sanitizeAvatarUrl } from '../core/storage.js';
import { generateTankSvg } from './uiPreviews.js';

export class FriendsController {
  constructor(uiMgr) {
    this.ui = uiMgr;
    this.service = new FriendsService(uiMgr.storage);

    this.menuBtn = document.getElementById('main-menu-friends-btn');
    this.menuBadgeEl = document.getElementById('main-menu-friends-badge');

    this.modal = document.getElementById('friends-modal');
    this.closeBtn = document.getElementById('close-friends-modal-btn');
    this.refreshBtn = document.getElementById('friends-refresh-btn');
    this.tabButtons = Array.from(document.querySelectorAll('#friends-header-tabs .falo-shop-tab'));

    this.tabListCountEl = document.getElementById('friends-tab-list-count');
    this.tabRequestsCountEl = document.getElementById('friends-tab-requests-count');

    this.guestGateEl = document.getElementById('friends-guest-gate');
    this.loginBtn = document.getElementById('friends-login-btn');
    this.statusBannerEl = document.getElementById('friends-status-banner');

    this.panelFriends = document.getElementById('friends-panel-friends');
    this.panelRequests = document.getElementById('friends-panel-requests');
    this.panelSearch = document.getElementById('friends-panel-search');

    this.friendsListContainer = document.getElementById('friends-list-container');
    this.friendsListEmpty = document.getElementById('friends-list-empty');
    this.emptyGoSearchBtn = document.getElementById('friends-empty-go-search-btn');

    this.incomingCountEl = document.getElementById('friends-incoming-count');
    this.incomingContainer = document.getElementById('friends-incoming-container');
    this.incomingEmpty = document.getElementById('friends-incoming-empty');

    this.outgoingCountEl = document.getElementById('friends-outgoing-count');
    this.outgoingContainer = document.getElementById('friends-outgoing-container');
    this.outgoingEmpty = document.getElementById('friends-outgoing-empty');

    this.searchForm = document.getElementById('friends-search-form');
    this.searchInput = document.getElementById('friends-search-input');
    this.searchSubmitBtn = document.getElementById('friends-search-submit-btn');
    this.searchHintEl = document.getElementById('friends-search-hint');
    this.searchResultsContainer = document.getElementById('friends-search-results');
    this.searchEmptyEl = document.getElementById('friends-search-empty');

    this.isOpen = false;
    this.activeTab = 'friends';
    this.isLoading = false;
    this.isSearching = false;
    this.hasSearched = false;
    this.lastSearchQuery = '';

    this.friends = [];
    this.incoming = [];
    this.outgoing = [];
    this.searchResults = [];
    this.busyUserIds = new Set();
    this.pendingRemoveConfirmUserId = null;
    this._removeConfirmTimer = null;
    this._realtimeDebounceTimer = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.menuBtn?.addEventListener('click', () => {
      this.open(this.incoming.length > 0 ? 'requests' : 'friends');
    });

    this.closeBtn?.addEventListener('click', () => this.close());

    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });

    this.refreshBtn?.addEventListener('click', () => {
      this.refreshOverview({ showLoading: true, rerunSearch: this.activeTab === 'search' && Boolean(this.lastSearchQuery) });
    });

    this.loginBtn?.addEventListener('click', () => {
      this.close();
      this.ui?.showAuthModal?.();
    });

    this.emptyGoSearchBtn?.addEventListener('click', () => {
      this.switchTab('search');
      this.searchInput?.focus();
    });

    this.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.dataset.friendsTab || 'friends';
        this.switchTab(nextTab);
      });
    });

    this.searchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.runSearch(this.searchInput?.value || '');
    });
  }

  onAuthChanged() {
    const isSignedIn = Boolean(this.ui?.storage?.currentUser);
    if (!isSignedIn) {
      this.service.stopRealtime();
      this.friends = [];
      this.incoming = [];
      this.outgoing = [];
      this.searchResults = [];
      this.hasSearched = false;
      this.lastSearchQuery = '';
      this._updateBadges();
      if (this.isOpen) {
        this._renderAll();
      }
      return;
    }

    this.service.startRealtime(() => {
      if (this._realtimeDebounceTimer) clearTimeout(this._realtimeDebounceTimer);
      this._realtimeDebounceTimer = setTimeout(() => {
        this.refreshOverview({ showLoading: false, rerunSearch: this.isOpen && this.activeTab === 'search' && Boolean(this.lastSearchQuery) });
      }, 280);
    });

    this.refreshOverview({ showLoading: false, rerunSearch: false });
  }

  open(initialTab = 'friends') {
    if (!this.modal) return;
    this.isOpen = true;
    this.pendingRemoveConfirmUserId = null;
    this.switchTab(initialTab, { skipFocus: true });
    this.ui?.openModal?.(this.modal);
    this._renderAll();
    if (this.ui?.storage?.currentUser) {
      this.refreshOverview({ showLoading: true, rerunSearch: false });
    }
  }

  close() {
    if (!this.modal) return;
    this.isOpen = false;
    this.pendingRemoveConfirmUserId = null;
    if (this._removeConfirmTimer) {
      clearTimeout(this._removeConfirmTimer);
      this._removeConfirmTimer = null;
    }
    this.ui?.closeModal?.(this.modal);
  }

  switchTab(tab, { skipFocus = false } = {}) {
    const valid = (tab === 'requests' || tab === 'search') ? tab : 'friends';
    this.activeTab = valid;
    this.tabButtons.forEach((btn) => {
      const active = btn.dataset.friendsTab === valid;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    this._syncPanelVisibility();
    if (valid === 'search' && !skipFocus && this.ui?.storage?.currentUser) {
      setTimeout(() => this.searchInput?.focus(), 40);
    }
  }

  _syncPanelVisibility() {
    const isSignedIn = Boolean(this.ui?.storage?.currentUser);
    this.guestGateEl?.classList.toggle('hidden', isSignedIn);
    this.refreshBtn?.classList.toggle('hidden', !isSignedIn);

    this.panelFriends?.classList.toggle('hidden', !isSignedIn || this.activeTab !== 'friends');
    this.panelRequests?.classList.toggle('hidden', !isSignedIn || this.activeTab !== 'requests');
    this.panelSearch?.classList.toggle('hidden', !isSignedIn || this.activeTab !== 'search');
  }

  _setBanner(message = '', { isError = false } = {}) {
    if (!this.statusBannerEl) return;
    if (!message) {
      this.statusBannerEl.textContent = '';
      this.statusBannerEl.classList.add('hidden');
      this.statusBannerEl.classList.remove('is-error');
      return;
    }
    this.statusBannerEl.textContent = message;
    this.statusBannerEl.classList.toggle('is-error', Boolean(isError));
    this.statusBannerEl.classList.remove('hidden');
  }

  _updateBadges() {
    const friendCount = this.friends.length;
    const incomingCount = this.incoming.length;

    if (this.tabListCountEl) {
      this.tabListCountEl.textContent = String(friendCount);
    }
    if (this.tabRequestsCountEl) {
      this.tabRequestsCountEl.textContent = String(incomingCount);
      this.tabRequestsCountEl.classList.toggle('has-alert', incomingCount > 0);
    }
    if (this.incomingCountEl) {
      this.incomingCountEl.textContent = String(incomingCount);
    }
    if (this.outgoingCountEl) {
      this.outgoingCountEl.textContent = String(this.outgoing.length);
    }
    if (this.menuBadgeEl) {
      if (incomingCount > 0) {
        this.menuBadgeEl.textContent = incomingCount > 99 ? '99+' : String(incomingCount);
        this.menuBadgeEl.classList.remove('hidden');
      } else {
        this.menuBadgeEl.textContent = '0';
        this.menuBadgeEl.classList.add('hidden');
      }
    }
    this.menuBtn?.classList.toggle('has-requests', incomingCount > 0);
  }

  getRelationForUser(userId) {
    if (!userId) return { relation: 'none', friendshipId: null };
    const f = this.friends.find(x => x.userId === userId);
    if (f) return { relation: 'friend', friendshipId: f.friendshipId };
    const inc = this.incoming.find(x => x.userId === userId);
    if (inc) return { relation: 'incoming', friendshipId: inc.friendshipId };
    const out = this.outgoing.find(x => x.userId === userId);
    if (out) return { relation: 'outgoing', friendshipId: out.friendshipId };
    return { relation: 'none', friendshipId: null };
  }

  _syncSearchRelationsFromOverview() {
    if (!Array.isArray(this.searchResults) || this.searchResults.length === 0) return;
    for (let i = 0; i < this.searchResults.length; i++) {
      const card = this.searchResults[i];
      const rel = this.getRelationForUser(card.userId);
      card.relation = rel.relation;
      card.friendshipId = rel.friendshipId;
    }
  }

  async refreshOverview({ showLoading = false, rerunSearch = false } = {}) {
    if (!this.ui?.storage?.currentUser) {
      this._renderAll();
      return;
    }
    if (showLoading) {
      this.isLoading = true;
      if (this.refreshBtn) {
        this.refreshBtn.disabled = true;
        this.refreshBtn.textContent = 'LOADING...';
      }
    }

    const res = await this.service.getOverview();

    this.isLoading = false;
    if (this.refreshBtn) {
      this.refreshBtn.disabled = false;
      this.refreshBtn.textContent = 'REFRESH';
    }

    if (!res.ok) {
      if (!res.needsAuth && this.isOpen) {
        this._setBanner(res.error || 'Could not load friends.', { isError: !res.setupRequired });
      }
      this._updateBadges();
      if (this.isOpen) this._renderAll();
      return;
    }

    this._setBanner('');
    this.friends = res.friends;
    this.incoming = res.incoming;
    this.outgoing = res.outgoing;
    this._syncSearchRelationsFromOverview();
    this._updateBadges();

    if (rerunSearch && this.lastSearchQuery) {
      await this.runSearch(this.lastSearchQuery);
    } else if (this.isOpen) {
      this._renderAll();
    }

    this.ui?.profile?.refreshInspectFriendActions?.();
  }

  async runSearch(rawQuery) {
    if (!this.ui?.storage?.currentUser) return;
    const cleaned = sanitizeSearchQuery(rawQuery);
    this.lastSearchQuery = cleaned;

    if (!cleaned) {
      this.hasSearched = false;
      this.searchResults = [];
      this._setBanner('');
      this._renderSearchPanel();
      return;
    }

    this.isSearching = true;
    if (this.searchSubmitBtn) {
      this.searchSubmitBtn.disabled = true;
      this.searchSubmitBtn.textContent = 'SEARCHING...';
    }

    const res = await this.service.searchPlayers(cleaned);

    this.isSearching = false;
    if (this.searchSubmitBtn) {
      this.searchSubmitBtn.disabled = false;
      this.searchSubmitBtn.textContent = 'SEARCH';
    }

    if (!res.ok) {
      this.hasSearched = false;
      this.searchResults = [];
      this._setBanner(res.error || 'Search failed.', { isError: !res.setupRequired });
      this._renderSearchPanel();
      return;
    }

    this._setBanner('');
    this.hasSearched = true;
    this.searchResults = res.results;
    this._syncSearchRelationsFromOverview();
    this._renderSearchPanel();
  }

  async sendFriendRequest(card) {
    if (!card?.userId || this.busyUserIds.has(card.userId)) return false;
    this.busyUserIds.add(card.userId);
    this._renderAll();

    const res = await this.service.sendRequest(card.userId);
    this.busyUserIds.delete(card.userId);

    if (!res.ok) {
      this._setBanner(res.error || 'Could not send friend request.', { isError: true });
      this.ui?.showToast?.(res.error || 'REQUEST FAILED');
      this._renderAll();
      return false;
    }

    if (res.status === 'accepted') {
      this.ui?.showToast?.(`NOW FRIENDS WITH ${(card.username || 'PLAYER').toUpperCase()}`);
    } else if (res.status === 'already_friends') {
      this.ui?.showToast?.('ALREADY FRIENDS');
    } else if (res.status === 'already_pending') {
      this.ui?.showToast?.('REQUEST ALREADY SENT');
    } else {
      this.ui?.showToast?.(`FRIEND REQUEST SENT TO ${(card.username || 'PLAYER').toUpperCase()}`);
    }

    await this.refreshOverview({ showLoading: false, rerunSearch: false });
    return true;
  }

  async respondFriendRequest(card, action) {
    if (!card?.friendshipId || !card?.userId || this.busyUserIds.has(card.userId)) return false;
    this.busyUserIds.add(card.userId);
    this._renderAll();

    const res = await this.service.respondRequest(card.friendshipId, action);
    this.busyUserIds.delete(card.userId);

    if (!res.ok) {
      this._setBanner(res.error || 'Could not update request.', { isError: true });
      this.ui?.showToast?.(res.error || 'UPDATE FAILED');
      this._renderAll();
      return false;
    }

    if (action === 'accept') {
      this.ui?.showToast?.(`ACCEPTED ${(card.username || 'PLAYER').toUpperCase()}`);
    } else if (action === 'cancel') {
      this.ui?.showToast?.('FRIEND REQUEST CANCELED');
    } else {
      this.ui?.showToast?.('FRIEND REQUEST DECLINED');
    }

    await this.refreshOverview({ showLoading: false, rerunSearch: false });
    return true;
  }

  async removeFriend(card) {
    if (!card?.userId || this.busyUserIds.has(card.userId)) return false;
    this.busyUserIds.add(card.userId);
    this.pendingRemoveConfirmUserId = null;
    this._renderAll();

    const res = await this.service.removeFriend(card.userId);
    this.busyUserIds.delete(card.userId);

    if (!res.ok) {
      this._setBanner(res.error || 'Could not remove friend.', { isError: true });
      this.ui?.showToast?.(res.error || 'REMOVE FAILED');
      this._renderAll();
      return false;
    }

    this.ui?.showToast?.(`REMOVED ${(card.username || 'PLAYER').toUpperCase()}`);
    await this.refreshOverview({ showLoading: false, rerunSearch: false });
    return true;
  }

  _inspectCardProfile(card) {
    if (!card) return;
    const roleLabel = card.relation === 'friend'
      ? 'Friend'
      : (card.relation === 'incoming' ? 'Incoming Request' : (card.relation === 'outgoing' ? 'Pending Request' : 'Registered Pilot'));

    this.ui?.inspectPlayerProfile?.({
      userId: card.userId,
      friendshipId: card.friendshipId,
      relation: card.relation,
      username: card.username,
      bio: card.bio,
      accountId: card.accountId,
      avatarUrl: card.avatarUrl,
      showcaseChassis: card.showcaseChassis,
      activeColor: card.activeColor,
      customColorConfig: card.customColorConfig,
      fillColor: card.fillColor,
      strokeColor: card.strokeColor,
      stats: card.stats,
      isGuest: false,
      roleLabel
    }, { isSelf: false });
  }

  _buildAvatarEl(card) {
    const wrap = document.createElement('span');
    wrap.className = 'friend-row-avatar';
    const url = sanitizeAvatarUrl(card.avatarUrl);
    if (url) {
      const img = document.createElement('img');
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        wrap.innerHTML = generateTankSvg(card.showcaseChassis || 'basic', card.fillColor || '#00b2e1', card.strokeColor || '#0083a8', 34);
      });
      img.src = url;
      wrap.appendChild(img);
    } else {
      wrap.innerHTML = generateTankSvg(card.showcaseChassis || 'basic', card.fillColor || '#00b2e1', card.strokeColor || '#0083a8', 34);
    }
    return wrap;
  }

  _createPlayerRow(card, context) {
    const row = document.createElement('div');
    row.className = 'friend-row-card';

    const identityBtn = document.createElement('button');
    identityBtn.type = 'button';
    identityBtn.className = 'friend-row-identity';
    identityBtn.title = 'View Player Profile';
    identityBtn.addEventListener('click', () => this._inspectCardProfile(card));

    identityBtn.appendChild(this._buildAvatarEl(card));

    const textWrap = document.createElement('span');
    textWrap.className = 'friend-row-text';

    const nameEl = document.createElement('span');
    nameEl.className = 'friend-row-name';
    nameEl.textContent = card.username || 'No Username Set';

    const metaEl = document.createElement('span');
    metaEl.className = 'friend-row-meta';
    const chassisName = CONFIG.CHASSIS?.[card.showcaseChassis]?.name || 'Basic Tank';
    const idLabel = card.accountId ? `ID ${card.accountId}` : 'Registered Pilot';
    const waveLabel = `Wave ${card.stats?.maxWave || 1}`;
    metaEl.textContent = `${idLabel} · ${chassisName} · ${waveLabel}`;

    textWrap.appendChild(nameEl);
    textWrap.appendChild(metaEl);
    identityBtn.appendChild(textWrap);
    row.appendChild(identityBtn);

    const actions = document.createElement('div');
    actions.className = 'friend-row-actions';

    const isBusy = this.busyUserIds.has(card.userId);

    const profileBtn = document.createElement('button');
    profileBtn.type = 'button';
    profileBtn.className = 'profile-btn secondary';
    profileBtn.textContent = 'PROFILE';
    profileBtn.addEventListener('click', () => this._inspectCardProfile(card));
    actions.appendChild(profileBtn);

    const effectiveRelation = context === 'incoming'
      ? 'incoming'
      : (context === 'outgoing' ? 'outgoing' : (context === 'friend' ? 'friend' : card.relation));

    if (effectiveRelation === 'friend') {
      const isConfirming = this.pendingRemoveConfirmUserId === card.userId;
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'profile-btn danger';
      removeBtn.disabled = isBusy;
      removeBtn.textContent = isBusy ? '...' : (isConfirming ? 'CONFIRM REMOVE' : 'REMOVE');
      removeBtn.addEventListener('click', () => {
        if (this.pendingRemoveConfirmUserId === card.userId) {
          this.removeFriend(card);
        } else {
          this.pendingRemoveConfirmUserId = card.userId;
          if (this._removeConfirmTimer) clearTimeout(this._removeConfirmTimer);
          this._removeConfirmTimer = setTimeout(() => {
            if (this.pendingRemoveConfirmUserId === card.userId) {
              this.pendingRemoveConfirmUserId = null;
              this._renderAll();
            }
          }, 4000);
          this._renderAll();
        }
      });
      actions.appendChild(removeBtn);
    } else if (effectiveRelation === 'incoming') {
      const acceptBtn = document.createElement('button');
      acceptBtn.type = 'button';
      acceptBtn.className = 'profile-btn success';
      acceptBtn.disabled = isBusy;
      acceptBtn.textContent = isBusy ? '...' : 'ACCEPT';
      acceptBtn.addEventListener('click', () => this.respondFriendRequest(card, 'accept'));

      const declineBtn = document.createElement('button');
      declineBtn.type = 'button';
      declineBtn.className = 'profile-btn danger';
      declineBtn.disabled = isBusy;
      declineBtn.textContent = 'DECLINE';
      declineBtn.addEventListener('click', () => this.respondFriendRequest(card, 'decline'));

      actions.appendChild(acceptBtn);
      actions.appendChild(declineBtn);
    } else if (effectiveRelation === 'outgoing') {
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'profile-btn secondary';
      cancelBtn.disabled = isBusy;
      cancelBtn.textContent = isBusy ? '...' : 'CANCEL REQUEST';
      cancelBtn.addEventListener('click', () => this.respondFriendRequest(card, 'cancel'));
      actions.appendChild(cancelBtn);
    } else {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'profile-btn primary';
      addBtn.disabled = isBusy;
      addBtn.textContent = isBusy ? 'SENDING...' : 'ADD FRIEND';
      addBtn.addEventListener('click', () => this.sendFriendRequest(card));
      actions.appendChild(addBtn);
    }

    row.appendChild(actions);
    return row;
  }

  _renderFriendsPanel() {
    if (!this.friendsListContainer) return;
    this.friendsListContainer.innerHTML = '';
    for (let i = 0; i < this.friends.length; i++) {
      this.friendsListContainer.appendChild(this._createPlayerRow(this.friends[i], 'friend'));
    }
    this.friendsListEmpty?.classList.toggle('hidden', this.friends.length > 0 || this.isLoading);
  }

  _renderRequestsPanel() {
    if (this.incomingContainer) {
      this.incomingContainer.innerHTML = '';
      for (let i = 0; i < this.incoming.length; i++) {
        this.incomingContainer.appendChild(this._createPlayerRow(this.incoming[i], 'incoming'));
      }
      this.incomingEmpty?.classList.toggle('hidden', this.incoming.length > 0);
    }

    if (this.outgoingContainer) {
      this.outgoingContainer.innerHTML = '';
      for (let i = 0; i < this.outgoing.length; i++) {
        this.outgoingContainer.appendChild(this._createPlayerRow(this.outgoing[i], 'outgoing'));
      }
      this.outgoingEmpty?.classList.toggle('hidden', this.outgoing.length > 0);
    }
  }

  _renderSearchPanel() {
    if (!this.searchResultsContainer) return;
    this.searchResultsContainer.innerHTML = '';
    for (let i = 0; i < this.searchResults.length; i++) {
      this.searchResultsContainer.appendChild(this._createPlayerRow(this.searchResults[i], 'search'));
    }
    this.searchHintEl?.classList.toggle('hidden', this.hasSearched && this.searchResults.length > 0);
    this.searchEmptyEl?.classList.toggle('hidden', !this.hasSearched || this.searchResults.length > 0 || this.isSearching);
  }

  _renderAll() {
    this._syncPanelVisibility();
    this._updateBadges();
    if (!this.ui?.storage?.currentUser) {
      this._setBanner('');
      return;
    }
    this._renderFriendsPanel();
    this._renderRequestsPanel();
    this._renderSearchPanel();
  }
}
