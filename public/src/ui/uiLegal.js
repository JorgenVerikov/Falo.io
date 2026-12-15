import {
  LEGAL_VERSION,
  LEGAL_EFFECTIVE_DATE,
  LEGAL_CONTACT_EMAIL,
  LEGAL_DOCUMENTS,
  readStoredLegalConsent,
  writeStoredLegalConsent
} from '../config/legal.config.js';

export class LegalController {
  constructor(ui) {
    this.ui = ui;
    this.modal = document.getElementById('legal-modal');
    this.windowEl = this.modal?.querySelector('.falo-legal-window') || null;
    this.bodyEl = this.modal?.querySelector('.falo-legal-body') || null;
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.tabTosBtn = document.getElementById('tab-legal-tos-btn');
    this.tabEulaBtn = document.getElementById('tab-legal-eula-btn');
    this.closeBtn = document.getElementById('close-legal-btn');
    this.scrollArea = document.getElementById('legal-scroll-area');
    this.unifiedPlane = document.getElementById('legal-unified-plane');
    this.docTitleEl = document.getElementById('legal-doc-title');
    this.docSubtitleEl = document.getElementById('legal-doc-subtitle');
    this.docSectionsEl = document.getElementById('legal-doc-sections');
    this.metaChipEl = document.getElementById('legal-meta-chip');
    this.consentBannerEl = document.getElementById('legal-consent-banner');
    this.statusTextEl = document.getElementById('legal-footer-status');
    this.footerActionsEl = this.modal?.querySelector('.legal-footer-actions') || null;
    this.acceptBtn = document.getElementById('legal-accept-btn');
    this.acceptBtnLabel = document.getElementById('legal-accept-btn-label');
    this.declineBtn = document.getElementById('legal-decline-btn');
    this.declineBtnLabel = document.getElementById('legal-decline-btn-label');

    this.activeDoc = 'tos';
    this.isOpen = false;
    this.gateMode = false;
    this.pendingContinue = null;

    this.rafId = null;
    this.lastTime = performance.now();
    this.swayTime = 0;
    this.targetNx = 0;
    this.targetNy = 0;
    this.curNx = 0;
    this.curNy = 0;

    this.bindEvents();
    this.syncConsentUI();
  }

  bindEvents() {
    this.tabTosBtn?.addEventListener('click', () => this.switchDoc('tos'));
    this.tabEulaBtn?.addEventListener('click', () => this.switchDoc('eula'));

    this.closeBtn?.addEventListener('click', () => {
      if (this.gateMode) {
        this.decline();
      } else {
        this.close();
      }
    });

    this.declineBtn?.addEventListener('click', () => {
      if (this.gateMode) {
        this.decline();
      } else {
        this.close();
      }
    });

    this.acceptBtn?.addEventListener('click', () => this.accept());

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

    if (this.scrollArea) {
      this.scrollArea.addEventListener('scroll', () => {
        if (!this.isOpen) return;
        this.syncScrollPivot();
      }, { passive: true });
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
    if (this.statusTextEl) this.statusTextEl.style.transform = '';
    if (this.footerActionsEl) this.footerActionsEl.style.transform = '';
    if (this.bodyEl) this.bodyEl.style.backgroundPosition = '';
    if (this.unifiedPlane) {
      this.unifiedPlane.style.transform = '';
      this.unifiedPlane.style.transformOrigin = '';
    }
  }

  syncScrollPivot() {
    if (!this.scrollArea || !this.unifiedPlane) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    if (reducedMotion || window.innerWidth <= 820) {
      if (this.unifiedPlane.style.transformOrigin) this.unifiedPlane.style.transformOrigin = '';
      return;
    }
    const centerY = Math.round(this.scrollArea.scrollTop + (this.scrollArea.clientHeight || 400) * 0.5);
    const nextOrigin = `50% ${centerY}px`;
    if (this.unifiedPlane.style.transformOrigin !== nextOrigin) {
      this.unifiedPlane.style.transformOrigin = nextOrigin;
    }
  }

  updateMotion(dt) {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    const isNarrow = window.innerWidth <= 820;
    if (reducedMotion || isNarrow) {
      if (this.headerLeft && this.headerLeft.style.transform) this.headerLeft.style.transform = '';
      if (this.headerRight && this.headerRight.style.transform) this.headerRight.style.transform = '';
      if (this.statusTextEl && this.statusTextEl.style.transform) this.statusTextEl.style.transform = '';
      if (this.footerActionsEl && this.footerActionsEl.style.transform) this.footerActionsEl.style.transform = '';
      if (this.bodyEl && this.bodyEl.style.backgroundPosition) this.bodyEl.style.backgroundPosition = '';
      if (this.unifiedPlane) {
        if (this.unifiedPlane.style.transform) this.unifiedPlane.style.transform = '';
        if (this.unifiedPlane.style.transformOrigin) this.unifiedPlane.style.transformOrigin = '';
      }
      return;
    }

    this.syncScrollPivot();

    const lerp = 1 - Math.exp(-10 * dt);
    this.curNx += (this.targetNx - this.curNx) * lerp;
    this.curNy += (this.targetNy - this.curNy) * lerp;
    this.swayTime += dt;

    const swayNx = Math.sin(this.swayTime * 0.62) * 0.14;
    const swayNy = Math.cos(this.swayTime * 0.48) * 0.11;
    const effNx = this.curNx + swayNx;
    const effNy = this.curNy + swayNy;

    if (this.bodyEl) {
      this.bodyEl.style.backgroundPosition = `${(-effNx * 14).toFixed(1)}px ${(-effNy * 11).toFixed(1)}px`;
    }
    if (this.headerLeft) {
      this.headerLeft.style.transform = `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
    }
    if (this.headerRight) {
      this.headerRight.style.transform = `translate3d(${(-effNx * 5).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
    }
    if (this.statusTextEl) {
      this.statusTextEl.style.transform = `translate3d(${(-effNx * 3.5).toFixed(2)}px, ${(-effNy * 2).toFixed(2)}px, 0)`;
    }
    if (this.footerActionsEl) {
      this.footerActionsEl.style.transform = `translate3d(${(-effNx * 4.5).toFixed(2)}px, ${(-effNy * 2.5).toFixed(2)}px, 0)`;
    }
    if (this.unifiedPlane) {
      const tx = -effNx * 5;
      const ty = -effNy * 4;
      const ry = effNx * 1.4;
      const rx = -effNy * 1.1;
      this.unifiedPlane.style.transform = `perspective(1050px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
    }
  }

  getConsentRecord() {
    const profileConsent = this.ui?.storage?.data?.legalConsent;
    if (profileConsent && profileConsent.version === LEGAL_VERSION && profileConsent.acceptedAt) {
      return profileConsent;
    }
    return readStoredLegalConsent();
  }

  hasAcceptedCurrent() {
    const rec = this.getConsentRecord();
    return Boolean(rec && rec.version === LEGAL_VERSION && rec.acceptedAt);
  }

  formatAcceptedDate(isoStr) {
    if (!isoStr) return '';
    try {
      const date = new Date(isoStr);
      if (Number.isNaN(date.getTime())) return '';
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return '';
    }
  }

  recordAcceptance() {
    const nowIso = new Date().toISOString();
    const record = writeStoredLegalConsent(nowIso);
    if (this.ui?.storage?.setLegalConsent) {
      this.ui.storage.setLegalConsent(record);
    }
    this.syncConsentUI();
    return record;
  }

  syncConsentUI() {
    const accepted = this.hasAcceptedCurrent();
    const record = this.getConsentRecord();
    const formattedDate = record?.acceptedAt ? this.formatAcceptedDate(record.acceptedAt) : '';

    if (this.metaChipEl) {
      this.metaChipEl.textContent = `VER ${LEGAL_VERSION} · ${LEGAL_EFFECTIVE_DATE.toUpperCase()}`;
    }

    if (this.statusTextEl) {
      if (accepted) {
        this.statusTextEl.textContent = formattedDate
          ? `Accepted (v${LEGAL_VERSION}) on ${formattedDate}`
          : `Accepted (v${LEGAL_VERSION})`;
        this.statusTextEl.classList.add('is-accepted');
      } else {
        this.statusTextEl.textContent = `Effective ${LEGAL_EFFECTIVE_DATE} · Review required before arena play`;
        this.statusTextEl.classList.remove('is-accepted');
      }
    }

    if (this.consentBannerEl) {
      this.consentBannerEl.classList.toggle('hidden', !this.gateMode);
    }

    if (this.acceptBtn) {
      const targetLabel = this.acceptBtnLabel || this.acceptBtn;
      if (this.gateMode) {
        targetLabel.textContent = 'I AGREE & CONTINUE';
        this.acceptBtn.classList.remove('hidden');
      } else if (!accepted) {
        targetLabel.textContent = 'I AGREE & ACCEPT';
        this.acceptBtn.classList.remove('hidden');
      } else {
        this.acceptBtn.classList.add('hidden');
      }
    }

    if (this.declineBtn) {
      const targetLabel = this.declineBtnLabel || this.declineBtn;
      targetLabel.textContent = this.gateMode ? 'DECLINE' : 'CLOSE';
    }

    const authCheckbox = document.getElementById('auth-legal-checkbox');
    if (authCheckbox && accepted && !authCheckbox.checked) {
      authCheckbox.checked = true;
    }

    const settingsBadge = document.getElementById('settings-legal-status-badge');
    const settingsDesc = document.getElementById('settings-legal-status-desc');
    if (settingsBadge) {
      settingsBadge.textContent = accepted ? `ACCEPTED · v${LEGAL_VERSION}` : 'PENDING ACCEPTANCE';
      settingsBadge.classList.toggle('is-accepted', accepted);
    }
    if (settingsDesc) {
      settingsDesc.textContent = accepted
        ? `You accepted the Terms of Service and EULA (version ${LEGAL_VERSION})${formattedDate ? ` on ${formattedDate}` : ''}. Contact: ${LEGAL_CONTACT_EMAIL}`
        : `Effective ${LEGAL_EFFECTIVE_DATE}. Please review and accept the Terms of Service and End User License Agreement.`;
    }
  }

  switchDoc(docKey) {
    const safeKey = LEGAL_DOCUMENTS[docKey] ? docKey : 'tos';
    this.activeDoc = safeKey;
    this.tabTosBtn?.classList.toggle('active', safeKey === 'tos');
    this.tabEulaBtn?.classList.toggle('active', safeKey === 'eula');
    this.tabTosBtn?.setAttribute('aria-pressed', safeKey === 'tos' ? 'true' : 'false');
    this.tabEulaBtn?.setAttribute('aria-pressed', safeKey === 'eula' ? 'true' : 'false');
    this.renderDoc();
    if (this.scrollArea) {
      this.scrollArea.scrollTop = 0;
      this.syncScrollPivot();
    }
  }

  renderDoc() {
    const doc = LEGAL_DOCUMENTS[this.activeDoc] || LEGAL_DOCUMENTS.tos;
    if (this.docTitleEl) this.docTitleEl.textContent = doc.title;
    if (this.docSubtitleEl) {
      this.docSubtitleEl.textContent = `${doc.subtitle} Effective ${LEGAL_EFFECTIVE_DATE}.`;
    }
    if (!this.docSectionsEl) return;

    this.docSectionsEl.innerHTML = '';
    for (let i = 0; i < doc.sections.length; i++) {
      const sec = doc.sections[i];
      const card = document.createElement('section');
      card.className = 'legal-section-card';

      const heading = document.createElement('h3');
      heading.className = 'legal-section-heading';
      heading.textContent = sec.heading;
      card.appendChild(heading);

      for (let j = 0; j < sec.paragraphs.length; j++) {
        const p = document.createElement('p');
        p.className = 'legal-section-paragraph';
        p.textContent = sec.paragraphs[j];
        card.appendChild(p);
      }

      this.docSectionsEl.appendChild(card);
    }
  }

  open(docKey = 'tos', { gateMode = false, onAccept = null } = {}) {
    this.gateMode = Boolean(gateMode);
    this.pendingContinue = typeof onAccept === 'function' ? onAccept : null;
    this.switchDoc(docKey);
    this.syncConsentUI();
    this.isOpen = true;
    this.lastTime = performance.now();
    this.ui?.openModal(this.modal);
    this.syncScrollPivot();
    this.startLoop();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.gateMode = false;
    this.pendingContinue = null;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (!this.ui?.isGameActive?.()) {
      this.ui?.mainMenu?.onShow();
    }
    this.ui?.closeModal(this.modal, () => {
      this.stopLoop();
    });
  }

  accept() {
    const nextAction = this.pendingContinue;
    const wasGate = this.gateMode;
    this.recordAcceptance();
    this.isOpen = false;
    this.gateMode = false;
    this.pendingContinue = null;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (!wasGate && !this.ui?.isGameActive?.()) {
      this.ui?.mainMenu?.onShow();
    }
    this.ui?.closeModal(this.modal, () => {
      this.stopLoop();
      if (typeof nextAction === 'function') {
        nextAction();
      }
    });
    if (!wasGate) {
      this.ui?.showToast('TERMS OF SERVICE & EULA ACCEPTED');
    }
  }

  decline() {
    const wasGate = this.gateMode;
    this.close();
    if (wasGate) {
      this.ui?.showToast('PLEASE ACCEPT THE TERMS OF SERVICE AND EULA TO PLAY.');
    }
  }

  requireConsent(onAccept, docKey = 'tos') {
    if (this.hasAcceptedCurrent()) {
      if (typeof onAccept === 'function') onAccept();
      return true;
    }
    this.open(docKey, { gateMode: true, onAccept });
    return false;
  }
}
