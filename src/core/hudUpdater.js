import { CONFIG, getTotalXPForLevel, BREECH_LOADER_CHASSIS_SET, BREECH_LOADER_TURRET_CHASSIS_SET, resolveCssFill, resolveSolidColor, serializeFillKey } from './config.js';
import { WEAPON_TYPE } from '../entities/weapons.js';

function formatRunPlayTime(seconds) {
  const totalSec = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Cached and dirty-checked In-Game HUD Updater.
 * Avoids per-frame document.getElementById lookups and ready-rack DOM recreation at 60fps.
 */
export class HUDUpdater {
  constructor() {
    this.els = null;
    this.prevFps = -1;
    this.prevPingVisible = null;
    this.prevPingStr = '';
    this.prevPingTier = '';
    this.prevScore = -1;
    this.prevPlayTimeStr = '';
    this.prevName = '';
    this.prevLevelStr = '';
    this.prevWaveStatus = '';
    this.prevWaveColor = '';
    this.prevWaveTimer = '';
    this.prevMultiGauge = null;
    this.slotViews = [];
    this.pillHiddenOnce = false;
    this.prevSquadHidden = null;
    this.prevSquadMinimized = null;
    this.prevSquadCornerCount = '';
    this.prevStanceText = '';
    this.prevSquadSignature = '';
    this.allyItemViews = [];
    this.prevDownedHidden = null;
    this.prevDownedSignature = '';
    this.prevBossHidden = null;
    this.prevBossCount = -1;
    this.prevBossSignature = '';
    this.bossViews = [];

    this.reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null;
    this.reducedMotion = Boolean(this.reducedMotionQuery?.matches);
    this.reducedMotionQuery?.addEventListener?.('change', (e) => {
      this.reducedMotion = Boolean(e?.matches);
      if (this.reducedMotion) this.resetMotion();
    });
    this.swayVx = 0;
    this.swayVy = 0;
    this.mouseNx = 0;
    this.mouseNy = 0;
    this.motionResetApplied = false;
    this.prevMotionSig = '';
  }

  ensureElements() {
    if (this.els) return this.els;
    const primaryTitle = document.getElementById('weapon-title');
    const primarySlotRoot = primaryTitle ? primaryTitle.closest('.weapon-gauge-slot') : null;
    this.els = {
      uiContainer: document.getElementById('ui-container'),
      fpsCounter: document.getElementById('fps-counter'),
      pingRow: document.getElementById('ping-hud-row'),
      pingDisplay: document.getElementById('ping-display'),
      scoreDisplay: document.getElementById('score-display'),
      playTimeDisplay: document.getElementById('playtime-display'),
      nameDisplay: document.getElementById('player-name-display'),
      scoreText: document.getElementById('score-bar-text'),
      scoreFill: document.getElementById('score-bar-fill'),
      levelText: document.getElementById('player-level-display'),
      xpBarFill: document.getElementById('xp-bar-fill'),
      waveStatus: document.getElementById('wave-status'),
      waveTimerText: document.getElementById('wave-timer-text'),
      waveSkipBtn: document.getElementById('wave-skip-btn'),
      enemyUpgradePill: document.getElementById('enemy-upgrade-pill'),
      weaponHud: document.getElementById('weapon-hud'),
      titleElem: primaryTitle,
      rackContainer: document.getElementById('ready-rack-container'),
      barWrapper: document.getElementById('gauge-bar-wrapper'),
      barFill: document.getElementById('gauge-bar-fill'),
      barText: document.getElementById('gauge-text'),
      overheatBanner: document.getElementById('overheat-banner'),
      allySquadHud: document.getElementById('ally-squad-hud'),
      allyEvoOrderBtn: document.getElementById('ally-evo-order-btn'),
      allyStanceBtn: document.getElementById('ally-stance-btn'),
      allySquadToggleBtn: document.getElementById('ally-squad-toggle-btn'),
      allySquadToggleIcon: document.getElementById('ally-squad-toggle-icon'),
      allySquadCornerTab: document.getElementById('ally-squad-corner-tab'),
      allySquadCornerCount: document.getElementById('ally-squad-corner-count'),
      allySquadList: document.getElementById('ally-squad-list'),
      downedBanner: document.getElementById('downed-status-banner'),
      downedText: document.getElementById('downed-status-text'),
      downedFill: document.getElementById('downed-progress-fill'),
      bossHudBanner: document.getElementById('boss-hud-banner'),
      bossHudName: document.getElementById('boss-hud-name'),
      bossHudHpText: document.getElementById('boss-hud-hp-text'),
      bossHudHpFill: document.getElementById('boss-hud-hp-fill')
    };

    if (primaryTitle && this.els.rackContainer && this.els.barWrapper && this.els.barFill && this.els.barText && this.els.overheatBanner) {
      this.slotViews = [
        this.createSlotViewState({
          root: primarySlotRoot || this.els.weaponHud,
          titleElem: primaryTitle,
          rackContainer: this.els.rackContainer,
          barWrapper: this.els.barWrapper,
          barFill: this.els.barFill,
          barText: this.els.barText,
          overheatBanner: this.els.overheatBanner
        })
      ];
    }

    if (this.els.bossHudBanner) {
      const initialCard = this.els.bossHudBanner.querySelector('.boss-hud-banner');
      if (initialCard) {
        this.bossViews = [{
          root: initialCard,
          nameEl: initialCard.querySelector('.boss-hud-name'),
          hpTextEl: initialCard.querySelector('.boss-hud-hp-text'),
          hpFillEl: initialCard.querySelector('.boss-hp-fill')
        }];
      }
    }

    return this.els;
  }

  ensureBossView(els, index) {
    if (this.bossViews[index]) return this.bossViews[index];
    if (!els.bossHudBanner) return null;

    const card = document.createElement('div');
    card.className = 'hud-panel boss-hud-banner';
    card.innerHTML = `
      <div class="boss-hud-header">
        <span class="boss-hud-name"></span>
        <span class="boss-hud-hp-text"></span>
      </div>
      <div class="boss-hp-track">
        <div class="boss-hp-fill"></div>
      </div>
    `;
    els.bossHudBanner.appendChild(card);

    const view = {
      root: card,
      nameEl: card.querySelector('.boss-hud-name'),
      hpTextEl: card.querySelector('.boss-hud-hp-text'),
      hpFillEl: card.querySelector('.boss-hp-fill')
    };
    this.bossViews[index] = view;
    return view;
  }

  createSlotViewState(nodes) {
    return {
      root: nodes.root,
      titleElem: nodes.titleElem,
      rackContainer: nodes.rackContainer,
      barWrapper: nodes.barWrapper,
      barFill: nodes.barFill,
      barText: nodes.barText,
      overheatBanner: nodes.overheatBanner,
      prevHidden: null,
      prevWeaponTitle: '',
      prevWeaponMode: '',
      prevRackCount: -1,
      prevRackCurrent: -1,
      prevRackReloading: false,
      prevRackSignature: '',
      prevFillColor: '',
      prevGaugeText: '',
      prevGaugePct: '',
      prevGaugeBg: '',
      prevGaugeClass: '',
      prevOverheatHidden: null,
      rackPips: []
    };
  }

  ensureSlotView(els, index) {
    if (this.slotViews[index]) return this.slotViews[index];
    if (!els.weaponHud) return null;

    const slot = document.createElement('div');
    slot.className = 'weapon-gauge-slot';
    slot.dataset.slotIndex = String(index);

    const titleElem = document.createElement('div');
    titleElem.className = 'weapon-title';

    const rackContainer = document.createElement('div');
    rackContainer.className = 'rack-container hidden';

    const barWrapper = document.createElement('div');
    barWrapper.className = 'gauge-bar-wrapper hidden';

    const barFill = document.createElement('div');
    barFill.className = 'gauge-bar-fill';

    const barText = document.createElement('span');
    barText.className = 'gauge-text';
    barText.textContent = '0%';

    barWrapper.appendChild(barFill);
    barWrapper.appendChild(barText);

    const overheatBanner = document.createElement('div');
    overheatBanner.className = 'overheat-banner hidden';
    overheatBanner.textContent = 'OVERHEAT';

    slot.appendChild(titleElem);
    slot.appendChild(rackContainer);
    slot.appendChild(barWrapper);
    slot.appendChild(overheatBanner);
    els.weaponHud.appendChild(slot);

    const view = this.createSlotViewState({
      root: slot,
      titleElem,
      rackContainer,
      barWrapper,
      barFill,
      barText,
      overheatBanner
    });
    this.slotViews[index] = view;
    return view;
  }

  resetMotion() {
    this.swayVx = 0;
    this.swayVy = 0;
    this.mouseNx = 0;
    this.mouseNy = 0;
    this.prevMotionSig = '';
    if (this.motionResetApplied) return;
    const root = document.documentElement;
    if (root) {
      root.style.setProperty('--hud-tx', '0px');
      root.style.setProperty('--hud-ty', '0px');
      root.style.setProperty('--hud-rx', '0deg');
      root.style.setProperty('--hud-ry', '0deg');
      root.style.setProperty('--hud-rz', '0deg');
      this.motionResetApplied = true;
    }
  }

  updateMotion(dt, player, input, isMobile = false) {
    if (this.reducedMotion || isMobile) {
      this.resetMotion();
      return;
    }

    const safeDt = Math.max(0.001, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));

    let targetMouseNx = 0;
    let targetMouseNy = 0;
    if (!isMobile && input?.mouse) {
      const vw = Math.max(1, window.innerWidth || 1);
      const vh = Math.max(1, window.innerHeight || 1);
      const sx = Number.isFinite(input.mouse.screenX) ? input.mouse.screenX : vw * 0.5;
      const sy = Number.isFinite(input.mouse.screenY) ? input.mouse.screenY : vh * 0.5;
      targetMouseNx = Math.max(-1, Math.min(1, (sx / vw) * 2 - 1));
      targetMouseNy = Math.max(-1, Math.min(1, (sy / vh) * 2 - 1));
    }

    const rawVx = Number.isFinite(player?.vx) ? player.vx : 0;
    const rawVy = Number.isFinite(player?.vy) ? player.vy : 0;
    const normSpeed = 240;
    const targetSwayVx = Math.max(-1.35, Math.min(1.35, rawVx / normSpeed));
    const targetSwayVy = Math.max(-1.35, Math.min(1.35, rawVy / normSpeed));

    const mouseAlpha = 1 - Math.exp(-9.5 * safeDt);
    const swayAlpha = 1 - Math.exp(-8.5 * safeDt);

    this.mouseNx += (targetMouseNx - this.mouseNx) * mouseAlpha;
    this.mouseNy += (targetMouseNy - this.mouseNy) * mouseAlpha;
    this.swayVx += (targetSwayVx - this.swayVx) * swayAlpha;
    this.swayVy += (targetSwayVy - this.swayVy) * swayAlpha;

    if (Math.abs(this.mouseNx) < 0.0005 && targetMouseNx === 0) this.mouseNx = 0;
    if (Math.abs(this.mouseNy) < 0.0005 && targetMouseNy === 0) this.mouseNy = 0;
    if (Math.abs(this.swayVx) < 0.0005 && targetSwayVx === 0) this.swayVx = 0;
    if (Math.abs(this.swayVy) < 0.0005 && targetSwayVy === 0) this.swayVy = 0;

    const tx = Math.max(-16, Math.min(16, -this.mouseNx * 5.5 - this.swayVx * 7.5));
    const ty = Math.max(-13, Math.min(13, -this.mouseNy * 4.5 - this.swayVy * 6.0));
    const rx = Math.max(-3.5, Math.min(3.5, -this.mouseNy * 1.5 + this.swayVy * 1.3));
    const ry = Math.max(-4.0, Math.min(4.0, this.mouseNx * 1.8 - this.swayVx * 1.6));
    const rz = Math.max(-1.2, Math.min(1.2, this.mouseNx * 0.35 - this.swayVx * 0.45));

    const txStr = `${tx.toFixed(2)}px`;
    const tyStr = `${ty.toFixed(2)}px`;
    const rxStr = `${rx.toFixed(2)}deg`;
    const ryStr = `${ry.toFixed(2)}deg`;
    const rzStr = `${rz.toFixed(2)}deg`;

    const motionSig = `${txStr}|${tyStr}|${rxStr}|${ryStr}|${rzStr}`;
    if (motionSig === this.prevMotionSig) return;
    this.prevMotionSig = motionSig;

    const root = document.documentElement;
    if (root) {
      root.style.setProperty('--hud-tx', txStr);
      root.style.setProperty('--hud-ty', tyStr);
      root.style.setProperty('--hud-rx', rxStr);
      root.style.setProperty('--hud-ry', ryStr);
      root.style.setProperty('--hud-rz', rzStr);
      this.motionResetApplied = false;
    }
  }

  update(state, player, waveMgr, weaponSys, storageMgr, uiMgr, motionCtx = null) {
    if (state.inMenu || !state.isPlaying || state.isGameOver) return;
    const els = this.ensureElements();
    if (motionCtx) {
      this.updateMotion(motionCtx.dt, player, motionCtx.input, motionCtx.isMobile);
    }

    const roundedFps = Math.round(state.fps);
    if (roundedFps !== this.prevFps) {
      this.prevFps = roundedFps;
      if (els.fpsCounter) els.fpsCounter.textContent = roundedFps;
    }

    const showPing = Boolean(state.isCoopMode);
    if (els.pingRow) {
      const domHidden = els.pingRow.classList.contains('hidden');
      if (showPing !== this.prevPingVisible || domHidden === showPing) {
        this.prevPingVisible = showPing;
        els.pingRow.classList.toggle('hidden', !showPing);
      }
    }
    if (showPing && els.pingDisplay) {
      const rawPing = motionCtx?.pingMs;
      const hasPing = typeof rawPing === 'number' && Number.isFinite(rawPing);
      const pingStr = hasPing ? `${Math.max(0, Math.round(rawPing))} ms` : '-- ms';
      const pingTier = !hasPing
        ? ''
        : (rawPing < 80 ? 'is-good' : (rawPing <= 150 ? 'is-warn' : 'is-bad'));
      if (pingStr !== this.prevPingStr) {
        this.prevPingStr = pingStr;
        els.pingDisplay.textContent = pingStr;
      }
      if (pingTier !== this.prevPingTier) {
        this.prevPingTier = pingTier;
        els.pingDisplay.classList.remove('is-good', 'is-warn', 'is-bad');
        if (pingTier) els.pingDisplay.classList.add(pingTier);
      }
    }

    const flooredScore = Math.floor(waveMgr.score);
    if (flooredScore !== this.prevScore) {
      this.prevScore = flooredScore;
      const formattedScore = flooredScore.toLocaleString();
      if (els.scoreDisplay) els.scoreDisplay.textContent = formattedScore;
      if (els.scoreText) els.scoreText.textContent = `Score: ${formattedScore}`;
      if (els.scoreFill) {
        const maxScore = getTotalXPForLevel(CONFIG.PLAYER.maxLevel);
        const pct = (state.level >= CONFIG.PLAYER.maxLevel || waveMgr.score >= maxScore)
          ? 100
          : Math.min(100, Math.max(0, (waveMgr.score / maxScore) * 100));
        els.scoreFill.style.width = `${pct.toFixed(2)}%`;
      }
    }

    const playTimeStr = formatRunPlayTime(state.playTimeSec);
    if (els.playTimeDisplay && (playTimeStr !== this.prevPlayTimeStr || els.playTimeDisplay.textContent !== playTimeStr)) {
      this.prevPlayTimeStr = playTimeStr;
      els.playTimeDisplay.textContent = playTimeStr;
    }

    const playerName = storageMgr.data.playerName || 'Tank';
    if (playerName !== this.prevName) {
      this.prevName = playerName;
      if (els.nameDisplay) els.nameDisplay.textContent = playerName;
    }

    const chassisName = CONFIG.CHASSIS[state.activeChassis].name;
    const levelStr = (state.level >= CONFIG.PLAYER.maxLevel)
      ? `Lvl ${state.level} ${chassisName} (MAX)`
      : `Lvl ${state.level} ${chassisName}`;
    if (levelStr !== this.prevLevelStr) {
      this.prevLevelStr = levelStr;
      if (els.levelText) els.levelText.textContent = levelStr;
      if (els.xpBarFill && state.level >= CONFIG.PLAYER.maxLevel) {
        els.xpBarFill.style.width = '100%';
      }
    }

    let nextWaveStatus = '';
    let nextWaveState = 'active';
    let nextWaveTimer = '';

    const isEndlessMode = state.gameMode === 'endless';
    const waveLabel = isEndlessMode
      ? `ENDLESS · WAVE ${waveMgr.waveNumber}`
      : `WAVE ${waveMgr.waveNumber}`;

    if (waveMgr.isPreWaveBriefing) {
      const isSquadStage = state.preWaveBriefingStage === 'squad';
      nextWaveStatus = isSquadStage ? 'SQUAD COMMS' : 'INCOMING TRANSMISSION';
      nextWaveState = 'briefing';
      nextWaveTimer = isSquadStage
        ? '31ST ARMORED · STANDBY FOR WAVE 1'
        : 'OVERWATCH · STANDBY FOR WAVE 1';
    } else if (waveMgr.graceTimer > 0) {
      nextWaveStatus = `${waveLabel} · GRACE PERIOD`;
      nextWaveState = 'grace';
      nextWaveTimer = `ENEMIES SPAWN IN: ${Math.ceil(waveMgr.graceTimer)}s`;
      if (state.lastAnnouncedGraceWave !== waveMgr.waveNumber && !state.inMenu && !state.isGameOver) {
        state.lastAnnouncedGraceWave = waveMgr.waveNumber;
        if (uiMgr) {
          uiMgr.showToast(`WAVE ${waveMgr.waveNumber}: 20s GRACE PERIOD ACTIVE!`);
        }
      }
    } else if (waveMgr.isBreak) {
      const rem = waveMgr.getRemainingEnemyCount();
      if (rem > 0) {
        nextWaveStatus = `${waveLabel} SKIPPED`;
        nextWaveState = 'break';
        nextWaveTimer = `NEXT WAVE IN ${Math.ceil(waveMgr.breakTimer)}s • ${rem} LEFT`;
      } else {
        nextWaveStatus = `${waveLabel} CLEARED`;
        nextWaveState = 'break';
        nextWaveTimer = `NEXT WAVE IN ${Math.ceil(waveMgr.breakTimer)}s`;
      }
    } else {
      nextWaveStatus = waveLabel;
      nextWaveState = 'active';
      nextWaveTimer = `ENEMIES REMAINING: ${waveMgr.getRemainingEnemyCount()}`;
    }

    if (els.waveStatus) {
      if (nextWaveStatus !== this.prevWaveStatus) {
        this.prevWaveStatus = nextWaveStatus;
        els.waveStatus.textContent = nextWaveStatus;
      }
      if (nextWaveState !== this.prevWaveColor) {
        this.prevWaveColor = nextWaveState;
        els.waveStatus.dataset.waveState = nextWaveState;
      }
    }
    if (els.waveTimerText && nextWaveTimer !== this.prevWaveTimer) {
      this.prevWaveTimer = nextWaveTimer;
      els.waveTimerText.textContent = nextWaveTimer;
    }
    if (els.waveSkipBtn) {
      const canSkip = Boolean(
        !state.isCoopMode &&
        !state.inMenu &&
        !state.isGameOver &&
        typeof waveMgr.canSkipWave === 'function' &&
        waveMgr.canSkipWave()
      );
      els.waveSkipBtn.classList.toggle('hidden', !canSkip);
    }

    if (!this.pillHiddenOnce && els.enemyUpgradePill) {
      this.pillHiddenOnce = true;
      els.enemyUpgradePill.classList.add('hidden');
      els.enemyUpgradePill.textContent = '';
    }

    if (els.weaponHud) {
      els.weaponHud.classList.toggle('hidden', Boolean(player?.isSpectating));
    }
    if (!player?.isSpectating) {
      this.updateWeaponHUD(els, state, player, weaponSys);
    }
    this.updateSquadHUD(els, state, waveMgr);
    this.updateBossHUD(els, waveMgr);
    this.updateDownedBanner(els, player);
  }

  updateSquadHUD(els, state, waveMgr) {
    if (!els.allySquadHud) return;
    const allies = (waveMgr && Array.isArray(waveMgr.allies)) ? waveMgr.allies : [];
    const humans = (waveMgr && Array.isArray(waveMgr.humanTeammates)) ? waveMgr.humanTeammates : [];
    const totalMembers = humans.length + allies.length;
    const shouldHide = totalMembers === 0;
    const domHidden = els.allySquadHud.classList.contains('hidden');
    if (shouldHide !== this.prevSquadHidden || domHidden !== shouldHide) {
      this.prevSquadHidden = shouldHide;
      els.allySquadHud.classList.toggle('hidden', shouldHide);
      if (els.allySquadCornerTab) {
        els.allySquadCornerTab.classList.toggle('hidden', shouldHide);
      }
    }
    if (shouldHide) return;

    const isMinimized = Boolean(state.squadHudMinimized);
    if (isMinimized !== this.prevSquadMinimized) {
      this.prevSquadMinimized = isMinimized;
      els.allySquadHud.classList.toggle('is-minimized', isMinimized);
      if (els.allySquadCornerTab) {
        els.allySquadCornerTab.classList.toggle('is-visible', isMinimized);
        els.allySquadCornerTab.setAttribute('aria-expanded', isMinimized ? 'false' : 'true');
      }
      if (els.allySquadToggleBtn) {
        els.allySquadToggleBtn.setAttribute('aria-expanded', isMinimized ? 'false' : 'true');
        els.allySquadToggleBtn.title = isMinimized ? 'Expand Squad Panel [Tab]' : 'Minimize Squad Panel [Tab]';
      }
      if (els.allySquadToggleIcon) {
        els.allySquadToggleIcon.textContent = isMinimized ? '◂' : '▸';
      }
    }

    let livingMembers = 0;
    for (let i = 0; i < humans.length; i++) {
      const h = humans[i];
      if (!h.spec && !h.dy) livingMembers++;
    }
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (!a.dead && !a.destroyed && !a.isDying && !a.dy) livingMembers++;
    }
    const cornerCountStr = `${livingMembers}/${totalMembers}`;
    if (els.allySquadCornerCount && cornerCountStr !== this.prevSquadCornerCount) {
      this.prevSquadCornerCount = cornerCountStr;
      els.allySquadCornerCount.textContent = cornerCountStr;
    }

    if (els.allyEvoOrderBtn) {
      els.allyEvoOrderBtn.classList.toggle('hidden', allies.length === 0);
    }

    if (els.allyStanceBtn) {
      els.allyStanceBtn.classList.toggle('hidden', allies.length === 0);
      if (allies.length > 0) {
        const stance = state.squadStance || 'AUTO';
        const stanceLabel = `${stance} [G]`;
        if (stanceLabel !== this.prevStanceText) {
          this.prevStanceText = stanceLabel;
          els.allyStanceBtn.textContent = stanceLabel;
        }
      }
    }

    if (!els.allySquadList) return;

    const statDefs = CONFIG.PLAYER.statDefinitions || [];
    const smasherCfg = CONFIG.PLAYER.smasherRules || { maxStatLevel: 10, blockedStats: [] };

    let sig = `${humans.length}:${allies.length}`;
    const rowsData = [];

    for (let i = 0; i < humans.length; i++) {
      const h = humans[i];
      const chassisKey = h.ch || 'basic';
      const chassisCfg = CONFIG.CHASSIS[chassisKey] || {};
      const chassisName = chassisCfg.name || 'Basic Tank';
      const maxHp = Math.max(1, h.mhp || 1);
      const hpPct = (h.spec || h.dy || h.dn)
        ? 0
        : Math.max(0, Math.min(100, Math.round((h.hp / maxHp) * 100)));

      let stateLabel = `LVL ${h.lvl || 1}`;
      let stateClass = 'is-ready';
      if (h.spec) {
        stateLabel = h.specR === 'midwave'
          ? 'WAIT BREAK'
          : (h.respW ? `SPEC · W${h.respW}` : 'SPECTATING');
        stateClass = 'is-spectating';
      } else if (h.dy) {
        stateLabel = 'ELIMINATED';
        stateClass = 'is-dead';
      } else if (h.dn) {
        if (h.rvb) {
          const revPct = Math.round(((h.rvp || 0) / (CONFIG.ALLIES.reviveDuration || 5.0)) * 100);
          stateLabel = `REV ${revPct}%`;
          stateClass = 'is-reviving';
        } else {
          stateLabel = `DOWN ${Math.ceil(h.dnt || 0)}s`;
          stateClass = 'is-downed';
        }
      }

      const roleTag = h.isHost ? 'HOST' : 'CO-OP';
      const rowSig = `H|${h.id}|${h.name}|${roleTag}|${chassisKey}|${h.lvl}|${hpPct}|${stateLabel}|${stateClass}|${serializeFillKey(h.fc)}`;
      sig += `;${rowSig}`;
      rowsData.push({
        isHuman: true,
        isSpectating: Boolean(h.spec),
        roleTag,
        name: h.name || 'Pilot',
        chassisName,
        subRight: `LVL ${h.lvl || 1}`,
        hpPct,
        stateLabel,
        stateClass,
        color: h.fc || '#38bdf8',
        stats: null
      });
    }

    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      const chassisKey = a.activeChassis ?? a.ch ?? 'basic';
      const chassisCfg = CONFIG.CHASSIS[chassisKey] || {};
      const orderedKey = a.orderedEvolution ?? a.oe ?? null;
      const orderedCfg = orderedKey ? CONFIG.CHASSIS[orderedKey] : null;
      const baseChassisName = chassisCfg.name || 'Basic Tank';
      const chassisName = (orderedCfg && orderedKey !== chassisKey)
        ? `${baseChassisName} -> ${orderedCfg.name || orderedKey}`
        : baseChassisName;
      const maxHp = Math.max(1, a.maxHp ?? a.mhp ?? 1);
      const hp = a.hp ?? maxHp;
      const isDead = Boolean(a.dead || a.destroyed || a.isDying || a.dy);
      const isDowned = Boolean(a.isDowned || a.dn);
      const isBeingRevived = Boolean(a.isBeingRevived || a.rvb);
      const revProg = a.reviveProgress ?? a.rvp ?? 0;
      const downedT = a.downedTimer ?? a.dnt ?? 0;
      const respawnW = a.respawnAtWave ?? a.respW ?? null;
      const task = a.currentTask ?? a.task ?? 'IDLE';
      const fillColor = a.fillColor ?? a.fc ?? '#38bdf8';

      const hpPct = (isDead || isDowned)
        ? 0
        : (!Number.isFinite(hp) || !Number.isFinite(maxHp))
          ? 100
          : Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));

      let stateLabel = 'READY';
      let stateClass = 'is-ready';
      if (isDead) {
        const wavesLeft = (respawnW != null && waveMgr?.waveNumber != null)
          ? Math.max(1, respawnW - waveMgr.waveNumber)
          : null;
        stateLabel = wavesLeft ? `DEAD · ${wavesLeft}W` : 'DEAD';
        stateClass = 'is-dead';
      } else if (isDowned) {
        if (isBeingRevived) {
          const revPct = Math.round((revProg / (CONFIG.ALLIES.reviveDuration || 5.0)) * 100);
          stateLabel = `REV ${revPct}%`;
          stateClass = 'is-reviving';
        } else {
          stateLabel = `DOWN ${Math.ceil(downedT)}s`;
          stateClass = 'is-downed';
        }
      } else if (task === 'REVIVE') {
        stateLabel = 'REVIVING';
        stateClass = 'is-reviving';
      } else if (task === 'HEAL') {
        stateLabel = 'HEALING';
      } else if (task === 'COMBAT') {
        stateLabel = 'COMBAT';
      } else if (task === 'FARM') {
        stateLabel = 'FARM';
      } else if (task === 'FOLLOW' || task === 'ESCORT') {
        stateLabel = 'ESCORT';
      }

      const statRules = chassisCfg.statRules || null;
      const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (chassisKey === 'smasher');
      const maxStatCap = Math.max(1, statRules?.maxStatLevel || (chassisKey === 'smasher' ? smasherCfg.maxStatLevel : CONFIG.PLAYER.maxStatLevel) || 7);
      const statEntries = [];
      let totalPts = 0;
      let statSig = '';
      for (let sIdx = 0; sIdx < statDefs.length; sIdx++) {
        const def = statDefs[sIdx];
        const blocked = blockBullets && smasherCfg.blockedStats.includes(def.key);
        const val = blocked ? 0 : (a.stats?.[def.key] || 0);
        if (!blocked) totalPts += val;
        const pct = blocked ? 0 : Math.max(0, Math.min(100, (val / maxStatCap) * 100));
        statEntries.push({
          label: def.label,
          color: def.color,
          val,
          blocked,
          maxCap: maxStatCap,
          pct
        });
        statSig += blocked ? 'x' : String(val);
      }

      const rowSig = `A|${a.name}|${chassisKey}|${orderedKey || ''}|${hpPct}|${stateLabel}|${stateClass}|${serializeFillKey(fillColor)}|${statSig}`;
      sig += `;${rowSig}`;
      rowsData.push({
        isHuman: false,
        isSpectating: false,
        roleTag: null,
        name: a.name,
        chassisName,
        subRight: `${totalPts} PTS`,
        hpPct,
        stateLabel,
        stateClass,
        color: fillColor,
        stats: statEntries
      });
    }

    if (sig === this.prevSquadSignature) return;
    this.prevSquadSignature = sig;

    while (this.allyItemViews.length < rowsData.length) {
      const item = document.createElement('div');
      item.className = 'ally-hud-item';
      const pipsHtml = statDefs.map((def) => `
        <div class="ally-stat-pip" style="--stat-color: ${def.color};">
          <span class="ally-stat-val">0</span>
          <span class="ally-stat-bar-track"><span class="ally-stat-bar-fill" style="background: ${def.gradient || def.color};"></span></span>
        </div>
      `).join('');
      item.innerHTML = `
        <div class="ally-hud-top">
          <span class="ally-hud-identity">
            <span class="ally-hud-dot"></span>
            <span class="ally-hud-name"></span>
            <span class="ally-hud-role-tag hidden"></span>
          </span>
          <span class="ally-hud-state"></span>
        </div>
        <div class="ally-hud-sub">
          <span class="ally-hud-chassis"></span>
          <span class="ally-hud-pts"></span>
        </div>
        <div class="ally-hud-hp-track">
          <div class="ally-hud-hp-fill"></div>
        </div>
        <div class="ally-hud-stats">${pipsHtml}</div>
      `;
      els.allySquadList.appendChild(item);
      const pipNodes = Array.from(item.querySelectorAll('.ally-stat-pip')).map((pipEl) => ({
        root: pipEl,
        val: pipEl.querySelector('.ally-stat-val'),
        fill: pipEl.querySelector('.ally-stat-bar-fill')
      }));
      this.allyItemViews.push({
        root: item,
        dot: item.querySelector('.ally-hud-dot'),
        name: item.querySelector('.ally-hud-name'),
        roleTag: item.querySelector('.ally-hud-role-tag'),
        state: item.querySelector('.ally-hud-state'),
        chassis: item.querySelector('.ally-hud-chassis'),
        pts: item.querySelector('.ally-hud-pts'),
        hpFill: item.querySelector('.ally-hud-hp-fill'),
        statsRow: item.querySelector('.ally-hud-stats'),
        statPips: pipNodes
      });
    }

    for (let i = 0; i < this.allyItemViews.length; i++) {
      const view = this.allyItemViews[i];
      if (i >= rowsData.length) {
        view.root.classList.add('hidden');
        continue;
      }
      const d = rowsData[i];
      view.root.classList.remove('hidden', 'is-downed', 'is-dead', 'is-reviving', 'is-ready', 'is-human-teammate', 'is-spectating');
      view.root.classList.add(d.stateClass);
      if (d.isHuman) view.root.classList.add('is-human-teammate');
      if (d.isSpectating) view.root.classList.add('is-spectating');
      const cssFill = resolveCssFill(d.color, '#38bdf8');
      view.dot.style.background = cssFill;
      view.name.textContent = d.name;
      if (view.roleTag) {
        view.roleTag.classList.toggle('hidden', !d.roleTag);
        view.roleTag.textContent = d.roleTag || '';
      }
      view.state.textContent = d.stateLabel;
      view.chassis.textContent = d.chassisName;
      if (view.pts) view.pts.textContent = d.subRight;
      view.hpFill.style.width = `${d.hpPct}%`;
      view.hpFill.style.background = cssFill;

      if (view.statsRow) {
        view.statsRow.classList.toggle('hidden', !d.stats);
      }
      if (view.statPips && d.stats) {
        for (let sIdx = 0; sIdx < view.statPips.length; sIdx++) {
          const pip = view.statPips[sIdx];
          const sData = d.stats[sIdx];
          if (!pip || !sData) continue;
          pip.root.classList.toggle('is-blocked', sData.blocked);
          pip.root.classList.toggle('is-zero', !sData.blocked && sData.val <= 0);
          pip.root.title = sData.blocked ? `${sData.label}: Blocked` : `${sData.label}: ${sData.val}/${sData.maxCap}`;
          pip.val.textContent = sData.blocked ? '×' : String(sData.val);
          pip.fill.style.width = `${sData.pct}%`;
        }
      }
    }
  }

  updateDownedBanner(els, player) {
    if (!els.downedBanner || !els.downedText || !els.downedFill) return;
    const revDuration = CONFIG.ALLIES.reviveDuration || 5.0;
    const bleedDuration = CONFIG.ALLIES.bleedoutDuration || 15.0;

    let visible = false;
    let text = '';
    let pct = 0;
    let isReviving = false;

    if (player.isDowned && !player.isDying) {
      visible = true;
      if (player.isBeingRevived) {
        isReviving = true;
        pct = Math.max(0, Math.min(100, ((player.reviveProgress || 0) / revDuration) * 100));
        text = `BEING REVIVED BY SQUAD · ${Math.round(pct)}%`;
      } else {
        pct = Math.max(0, Math.min(100, ((player.downedTimer || 0) / bleedDuration) * 100));
        text = `DOWNED · BLEEDOUT IN ${Math.ceil(player.downedTimer || 0)}s`;
      }
    } else if (player.activeReviveTargetName) {
      visible = true;
      isReviving = true;
      pct = Math.max(0, Math.min(100, (player.activeReviveProgress || 0) * 100));
      text = `REVIVING ${player.activeReviveTargetName.toUpperCase()} · ${Math.round(pct)}%`;
    }

    const hide = !visible;
    const domHidden = els.downedBanner.classList.contains('hidden');
    if (hide !== this.prevDownedHidden || domHidden !== hide) {
      this.prevDownedHidden = hide;
      els.downedBanner.classList.toggle('hidden', hide);
      if (els.uiContainer) {
        els.uiContainer.classList.toggle('has-downed-banner', !hide);
      }
      document.body?.classList.toggle('has-downed-banner', !hide);
    }
    if (!visible) return;

    const roundedPct = Math.round(pct);
    const sig = `${text}|${roundedPct}|${isReviving ? 1 : 0}`;
    if (sig === this.prevDownedSignature) return;
    this.prevDownedSignature = sig;

    els.downedText.textContent = text;
    els.downedFill.style.width = `${pct.toFixed(1)}%`;
    els.downedBanner.classList.toggle('is-reviving', isReviving);
    els.downedBanner.classList.toggle('is-bleeding', !isReviving);
  }

  updateBossHUD(els, waveMgr) {
    if (!els.bossHudBanner) return;
    let bosses = [];
    if (waveMgr && typeof waveMgr.getActiveBosses === 'function') {
      bosses = waveMgr.getActiveBosses();
    } else if (waveMgr && typeof waveMgr.getActiveBoss === 'function') {
      const single = waveMgr.getActiveBoss();
      if (single) bosses = [single];
    }

    const bossCount = bosses.length;
    const shouldHide = bossCount === 0;
    const domHidden = els.bossHudBanner.classList.contains('hidden');
    if (shouldHide !== this.prevBossHidden || domHidden !== shouldHide) {
      this.prevBossHidden = shouldHide;
      els.bossHudBanner.classList.toggle('hidden', shouldHide);
      if (els.uiContainer) {
        els.uiContainer.classList.toggle('has-active-boss', !shouldHide);
      }
      document.body?.classList.toggle('has-active-boss', !shouldHide);
    }

    const countStr = String(bossCount);
    if (els.uiContainer && (bossCount !== this.prevBossCount || (bossCount > 0 && els.uiContainer.style.getPropertyValue('--boss-hud-count') !== countStr))) {
      this.prevBossCount = bossCount;
      if (bossCount > 0) {
        els.uiContainer.style.setProperty('--boss-hud-count', countStr);
        document.body?.style.setProperty('--boss-hud-count', countStr);
      } else {
        els.uiContainer.style.removeProperty('--boss-hud-count');
        document.body?.style.removeProperty('--boss-hud-count');
      }
    }

    if (shouldHide) {
      this.prevBossSignature = '';
      for (let i = 0; i < this.bossViews.length; i++) {
        this.bossViews[i].root.classList.add('hidden');
      }
      return;
    }

    let sig = `${bossCount}`;
    const rows = [];
    for (let i = 0; i < bossCount; i++) {
      const boss = bosses[i];
      const nameStr = (boss.config?.fullName || boss.config?.name || 'Boss').toUpperCase();
      const curHp = Math.max(0, Math.ceil(boss.hp || 0));
      const maxHp = Math.max(1, Math.round(boss.maxHp || 1));
      const pct = Math.max(0, Math.min(100, (boss.hp / maxHp) * 100));
      sig += `;${boss.unitId || i}|${nameStr}|${curHp}|${maxHp}`;
      rows.push({ nameStr, curHp, maxHp, pct });
    }

    if (sig === this.prevBossSignature) return;
    this.prevBossSignature = sig;

    for (let i = 0; i < rows.length; i++) {
      const view = this.ensureBossView(els, i);
      if (!view) continue;
      const row = rows[i];
      view.root.classList.remove('hidden');
      if (view.nameEl) view.nameEl.textContent = row.nameStr;
      if (view.hpTextEl) {
        view.hpTextEl.textContent = `${row.curHp.toLocaleString()} / ${row.maxHp.toLocaleString()}`;
      }
      if (view.hpFillEl) {
        view.hpFillEl.style.width = `${row.pct.toFixed(2)}%`;
      }
    }

    for (let i = rows.length; i < this.bossViews.length; i++) {
      this.bossViews[i].root.classList.add('hidden');
    }
  }

  buildWeaponGauges(state, player, weaponSys) {
    let turrets = weaponSys?.turrets || [];
    let turretStates = weaponSys?.turretStates || [];
    if (Array.isArray(weaponSys?.turretsSummary)) {
      turrets = weaponSys.turretsSummary.map((s, i) => ({
        index: i,
        shootsBullet: true,
        type: s.type,
        isAutoTurret: Boolean(s.auto),
        isTrap: Boolean(s.trap),
        fireTrigger: s.trig || 'primary',
        maxRack: s.maxRack || 0,
        maxEnergy: s.maxEnergy || 100,
        chargeWeapon: Boolean(s.chargeWeapon),
        costPerShot: s.costPerShot ?? 50,
        minChargeCostRatio: s.minChargeCostRatio ?? 0.10
      }));
      turretStates = weaponSys.turretsSummary.map(s => ({
        currentRack: s.curRack || 0,
        reloadTimer: s.reloading ? 1 : 0,
        energy: s.energy ?? 0,
        chargeRatio: s.chargeRatio ?? 0,
        isCharging: Boolean(s.isCharging)
      }));
    }
    const shootingTurrets = turrets.filter(t => t.shootsBullet);
    const hasShootingTurrets = shootingTurrets.length > 0;
    const hasDroneTurrets = shootingTurrets.some(t => t.type === WEAPON_TYPE.DRONE_SPAWNER);
    const isDroneSystem = hasDroneTurrets || Boolean(weaponSys.isDroneClass) || Boolean(weaponSys.infectSquares);
    const isSmasherAbility = Boolean(weaponSys.hasDashAbility) || (state.activeChassis === 'smasher') || (!hasShootingTurrets && !isDroneSystem && (weaponSys.type === WEAPON_TYPE.COOLDOWN || weaponSys.type === WEAPON_TYPE.ENERGY));
    const fillColor = player.fillColor || '#00e5ff';
    const gauges = [];

    if (isSmasherAbility) {
      const cooldown = weaponSys.cooldownTimer || 0;
      const maxCooldown = weaponSys.cooldownDurationSec || 1.67;
      if (cooldown > 0) {
        const cdPct = Math.max(0, Math.min(100, (1.0 - (cooldown / maxCooldown)) * 100));
        gauges.push({
          kind: 'bar',
          mode: 'smasher',
          title: 'KINETIC SURGE DASH',
          pctStr: `${cdPct.toFixed(1)}%`,
          cls: 'gauge-bar-fill cooldown',
          bg: '#475569',
          txt: `COOLDOWN: ${cooldown.toFixed(1)}s`,
          hideOverheat: true
        });
      } else {
        gauges.push({
          kind: 'bar',
          mode: 'smasher',
          title: 'KINETIC SURGE DASH',
          pctStr: '100%',
          cls: 'gauge-bar-fill ready',
          bg: '#00e5ff',
          txt: 'READY',
          hideOverheat: true
        });
      }
      if (!hasShootingTurrets && !isDroneSystem) {
        return gauges;
      }
    }

    // 1. Barrel Thermal Gauge (one shared heat gauge across all thermal cannons)
    const thermalTurrets = shootingTurrets.filter(t => t.type === WEAPON_TYPE.THERMAL);
    const hasThermal = thermalTurrets.length > 0 || (!hasShootingTurrets && weaponSys.type === WEAPON_TYPE.THERMAL);
    const isSecondaryOnlyThermal = thermalTurrets.length > 0 && thermalTurrets.every(t => t.fireTrigger === 'secondary');
    const pushThermalGauge = () => {
      if (!hasThermal) return;
      const heat = Math.round(weaponSys.heat || 0);
      let bg = resolveCssFill(fillColor, '#00e5ff');
      let hideOverheat = true;
      if (weaponSys.isOverheated || heat > 80) {
        bg = '#d93838';
        hideOverheat = false;
      } else if (heat > 50) {
        bg = '#c4702b';
        hideOverheat = true;
      }
      const thermalTitle = isSecondaryOnlyThermal
        ? ((weaponSys.chassisKey === 'tiger' || weaponSys.chassisKey === 'herrscher' || weaponSys.chassisKey === 'vickers' || weaponSys.chassisKey === 'panzer3' || weaponSys.chassisKey === 'pz38t' || weaponSys.chassisKey === 'bt7' || weaponSys.chassisKey === 'm3stuart' || weaponSys.chassisKey === 'crusader' || weaponSys.chassisKey === 'cromwell' || weaponSys.chassisKey === 'churchill' || weaponSys.chassisKey === 'blackprince' || weaponSys.chassisKey === 'sherman' || weaponSys.chassisKey === 't34' || weaponSys.chassisKey === 'kv1' || weaponSys.chassisKey === 'pershing' || weaponSys.chassisKey === 't28' || weaponSys.chassisKey === 'is2') ? 'THERMAL GAUGE' : 'SECONDARY THERMAL')
        : 'BARREL THERMAL GAUGE';
      gauges.push({
        kind: 'bar',
        mode: 'thermal',
        title: thermalTitle,
        pctStr: `${heat}%`,
        cls: 'gauge-bar-fill',
        bg,
        txt: `${heat}% HEAT`,
        hideOverheat
      });
    };
    if (!isSecondaryOnlyThermal) {
      pushThermalGauge();
    }

    // 2. Ready-Rack / Breech Loader Gauge(s)
    const readyRackTurrets = shootingTurrets.filter(t => t.type === WEAPON_TYPE.READY_RACK);
    if (readyRackTurrets.length > 0) {
      const summarizeRackGroup = (group) => {
        const manualGroup = group.filter(t => !t.isAutoTurret);
        const activeGroup = manualGroup.length > 0 ? manualGroup : group;
        let repTurret = activeGroup[0];
        let repState = turretStates[repTurret.index];
        if (manualGroup.length === 0 && activeGroup.some(t => t.isAutoTurret)) {
          activeGroup.forEach(t => {
            if (!t.isAutoTurret) return;
            const s = turretStates[t.index];
            if (!s || !repState) return;
            if (s.currentRack < repState.currentRack || (s.currentRack === repState.currentRack && s.reloadTimer > repState.reloadTimer)) {
              repTurret = t;
              repState = s;
            }
          });
        }
        return {
          maxRack: repTurret.maxRack || 0,
          curRack: repState ? (repState.currentRack || 0) : (weaponSys.currentRack || 0),
          isReloading: repState ? ((repState.reloadTimer || 0) > 0) : ((weaponSys.reloadTimer || 0) > 0)
        };
      };

      const isSniperFamily = BREECH_LOADER_TURRET_CHASSIS_SET.has(weaponSys.chassisKey);
      const bulletRacks = readyRackTurrets.filter(t => !t.isTrap);
      const trapRacks = readyRackTurrets.filter(t => t.isTrap);
      const hasDualRacks = bulletRacks.some(t => t.fireTrigger === 'secondary');

      if (hasDualRacks) {
        const primaryRacks = bulletRacks.filter(t => t.fireTrigger !== 'secondary');
        const secondaryRacks = bulletRacks.filter(t => t.fireTrigger === 'secondary');
        const pSummary = primaryRacks.length > 0 ? summarizeRackGroup(primaryRacks) : null;
        const sSummary = secondaryRacks.length > 0 ? summarizeRackGroup(secondaryRacks) : null;
        const isDualBreechLoader = Boolean(pSummary && sSummary && pSummary.maxRack === 1 && sSummary.maxRack === 1);

        if (isDualBreechLoader) {
          const leftState = pSummary.curRack > 0 ? 'loaded' : (pSummary.isReloading ? 'reloading' : 'empty');
          const rightState = sSummary.curRack > 0 ? 'loaded' : (sSummary.isReloading ? 'reloading' : 'empty');
          gauges.push({
            kind: 'rack',
            mode: 'rack-dual-breech',
            title: 'BREECH LOADER',
            maxRack: 2,
            curRack: (pSummary.curRack > 0 ? 1 : 0) + (sSummary.curRack > 0 ? 1 : 0),
            isReloading: pSummary.isReloading || sSummary.isReloading,
            pipStates: [leftState, rightState],
            fillColor
          });
        } else {
          if (pSummary) {
            gauges.push({
              kind: 'rack',
              mode: 'rack-primary',
              title: 'LEFT BARREL (LMB)',
              maxRack: pSummary.maxRack,
              curRack: pSummary.curRack,
              isReloading: pSummary.isReloading,
              fillColor
            });
          }
          if (sSummary) {
            gauges.push({
              kind: 'rack',
              mode: 'rack-secondary',
              title: pSummary ? 'RIGHT BARREL (RMB)' : ((isSniperFamily || weaponSys.chassisKey === 'eagle' || weaponSys.chassisKey === 'condor') ? 'FRONT CANNON (RMB)' : 'SECONDARY (RMB)'),
              maxRack: sSummary.maxRack,
              curRack: sSummary.curRack,
              isReloading: sSummary.isReloading,
              fillColor
            });
          }
        }
        if (trapRacks.length > 0) {
          const tSummary = summarizeRackGroup(trapRacks);
          gauges.push({
            kind: 'rack',
            mode: 'rack-trap',
            title: 'TRAP RACK',
            maxRack: tSummary.maxRack,
            curRack: tSummary.curRack,
            isReloading: tSummary.isReloading,
            fillColor
          });
        }
      } else if (bulletRacks.length > 0 && trapRacks.length > 0) {
        const bSummary = summarizeRackGroup(bulletRacks);
        gauges.push({
          kind: 'rack',
          mode: 'rack-bullet',
          title: isSniperFamily ? 'BREECH LOADER' : 'READY-RACK SYSTEM',
          maxRack: bSummary.maxRack,
          curRack: bSummary.curRack,
          isReloading: bSummary.isReloading,
          fillColor
        });

        const tSummary = summarizeRackGroup(trapRacks);
        gauges.push({
          kind: 'rack',
          mode: 'rack-trap',
          title: 'TRAP RACK',
          maxRack: tSummary.maxRack,
          curRack: tSummary.curRack,
          isReloading: tSummary.isReloading,
          fillColor
        });
      } else {
        const summary = summarizeRackGroup(readyRackTurrets);
        gauges.push({
          kind: 'rack',
          mode: 'rack',
          title: isSniperFamily ? 'BREECH LOADER' : 'READY-RACK SYSTEM',
          maxRack: summary.maxRack,
          curRack: summary.curRack,
          isReloading: summary.isReloading,
          fillColor
        });
      }
    } else if (!hasShootingTurrets && weaponSys.type === WEAPON_TYPE.READY_RACK) {
      gauges.push({
        kind: 'rack',
        mode: 'rack',
        title: BREECH_LOADER_CHASSIS_SET.has(weaponSys.chassisKey) ? 'BREECH LOADER' : 'READY-RACK SYSTEM',
        maxRack: weaponSys.maxRack || 0,
        curRack: weaponSys.currentRack || 0,
        isReloading: (weaponSys.reloadTimer || 0) > 0,
        fillColor
      });
    }

    if (isSecondaryOnlyThermal) {
      pushThermalGauge();
    }

    // 3. Capacitor Battery (Energy) Gauge
    const energyTurrets = shootingTurrets.filter(t => t.type === WEAPON_TYPE.ENERGY);
    if (energyTurrets.length > 0 || (!hasShootingTurrets && weaponSys.type === WEAPON_TYPE.ENERGY)) {
      let curEnergy = weaponSys.energy || 0;
      let maxEnergy = weaponSys.maxEnergy || 100;
      if (energyTurrets.length > 0) {
        let repT = energyTurrets[0];
        let repS = turretStates[repT.index];
        energyTurrets.forEach(t => {
          const s = turretStates[t.index];
          if (s && repS && s.energy < repS.energy) {
            repT = t;
            repS = s;
          }
        });
        curEnergy = repS ? repS.energy : curEnergy;
        maxEnergy = repT.maxEnergy || maxEnergy;
      }
      const roundedEnergy = Math.round(curEnergy);
      const pct = Math.max(0, Math.min(100, (curEnergy / Math.max(1, maxEnergy)) * 100));
      gauges.push({
        kind: 'bar',
        mode: 'energy',
        title: 'CAPACITOR BATTERY',
        pctStr: `${pct.toFixed(1)}%`,
        cls: 'gauge-bar-fill energy',
        bg: resolveCssFill(fillColor, '#00e5ff'),
        txt: `${roundedEnergy} / ${maxEnergy} PWR`,
        hideOverheat: true
      });

      const chargeTurret = energyTurrets.find(t => t.chargeWeapon) || null;
      if (chargeTurret || weaponSys.hasChargeWeapon) {
        const cState = chargeTurret ? turretStates[chargeTurret.index] : null;
        const chargeRatio = Math.max(0, Math.min(1, cState ? (cState.chargeRatio || 0) : (weaponSys.chargeRatio || 0)));
        const isCharging = Boolean(cState ? cState.isCharging : weaponSys.isCharging);
        const fullCost = chargeTurret ? (chargeTurret.costPerShot || 50) : (weaponSys.chargeCostPerFullShot || 50);
        const minCostFrac = chargeTurret ? (chargeTurret.minChargeCostRatio ?? 0.10) : (weaponSys.minChargeCostRatio ?? 0.10);
        const minCost = fullCost * minCostFrac;
        const chargePctNum = Math.round(chargeRatio * 100);
        const projectedCost = Math.round(fullCost * (minCostFrac + (1 - minCostFrac) * chargeRatio));
        const hasMinPower = curEnergy >= minCost;

        let chargeBg = 'linear-gradient(90deg, #0284c7 0%, #38bdf8 60%, #a5f3fc 100%)';
        let chargeCls = 'gauge-bar-fill energy-charge';
        let chargeTxt = 'HOLD M1 TO CHARGE (0%)';
        if (isCharging) {
          if (chargePctNum >= 100) {
            chargeBg = 'linear-gradient(90deg, #00b2e1 0%, #7dd3fc 52%, #f0f9ff 100%)';
            chargeCls = 'gauge-bar-fill energy-charge is-full';
            chargeTxt = `FULL CHARGE (${fullCost} PWR) · RELEASE`;
          } else {
            chargeTxt = `CHARGING: ${chargePctNum}% · ${projectedCost} PWR`;
          }
        } else if (!hasMinPower) {
          chargeBg = 'linear-gradient(90deg, #475569 0%, #64748b 100%)';
          chargeTxt = 'LOW POWER';
        }

        gauges.push({
          kind: 'bar',
          mode: 'energy-charge',
          title: 'ARC CHARGE',
          pctStr: `${(chargeRatio * 100).toFixed(1)}%`,
          cls: chargeCls,
          bg: chargeBg,
          txt: chargeTxt,
          hideOverheat: true
        });
      }
    }

    // 4. Drone Count Gauge (Square Swarm / Swarm Stream / Drone Swarm / Orbital Satellites)
    if (isDroneSystem) {
      const activeCount = weaponSys.activeDroneCount || 0;
      if (weaponSys.infectSquares) {
        const swarmActive = weaponSys._hasNonSatDroneSpawners
          ? (weaponSys.activeNecroDroneCount ?? activeCount)
          : (weaponSys.isSatelliteClass ? (weaponSys.activeNonSatelliteDroneCount ?? activeCount) : activeCount);
        const maxCount = weaponSys.maxDrones || 22;
        const pct = Math.min(100, (swarmActive / Math.max(1, maxCount)) * 100);
        const isEggSwarm = weaponSys.infectShapeType === 'egg';
        const isPentagonSwarm = weaponSys.infectShapeType === 'pentagon';
        gauges.push({
          kind: 'bar',
          mode: 'necromancer-swarm',
          title: isEggSwarm ? 'EGG SWARM' : (isPentagonSwarm ? 'PENTAGON SWARM' : 'SQUARE SWARM'),
          pctStr: `${pct.toFixed(1)}%`,
          cls: 'gauge-bar-fill ready',
          bg: resolveCssFill(fillColor, '#00e5ff'),
          txt: isEggSwarm
            ? `ACTIVE EGGS: ${swarmActive} / ${maxCount}`
            : (isPentagonSwarm ? `ACTIVE PENTAGONS: ${swarmActive} / ${maxCount}` : `ACTIVE SQUARES: ${swarmActive} / ${maxCount}`),
          hideOverheat: true
        });
        if (weaponSys.isSatelliteClass) {
          const satMax = weaponSys.maxSatellites || 4;
          const satCur = weaponSys.activeSatelliteCount || 0;
          gauges.push({
            kind: 'rack',
            mode: 'drone-rack',
            title: 'ORBITAL SATELLITES',
            maxRack: satMax,
            curRack: satCur,
            isReloading: satCur < satMax,
            fillColor
          });
        }
      } else if (weaponSys.unlimitedDrones) {
        const pct = Math.min(100, (activeCount / 28) * 100);
        gauges.push({
          kind: 'bar',
          mode: 'swarm-stream',
          title: 'SWARM STREAM',
          pctStr: `${pct.toFixed(1)}%`,
          cls: 'gauge-bar-fill ready',
          bg: resolveCssFill(fillColor, '#00e5ff'),
          txt: `ACTIVE DRONES: ${activeCount}`,
          hideOverheat: true
        });
      } else {
        const maxCount = weaponSys.maxDrones || 8;
        const swarmTitle = weaponSys.isSatelliteClass
          ? 'ORBITAL SATELLITES'
          : (weaponSys.isFactoryClass ? 'MINION SWARM' : 'DRONE SWARM');
        const swarmUnitLabel = weaponSys.isSatelliteClass
          ? 'SATELLITES'
          : (weaponSys.isFactoryClass ? 'MINIONS' : 'DRONES');
        if (maxCount <= 16) {
          gauges.push({
            kind: 'rack',
            mode: 'drone-rack',
            title: swarmTitle,
            maxRack: maxCount,
            curRack: activeCount,
            isReloading: activeCount < maxCount,
            fillColor
          });
        } else {
          const pct = Math.min(100, (activeCount / Math.max(1, maxCount)) * 100);
          gauges.push({
            kind: 'bar',
            mode: 'drone-bar',
            title: swarmTitle,
            pctStr: `${pct.toFixed(1)}%`,
            cls: 'gauge-bar-fill ready',
            bg: resolveCssFill(fillColor, '#00e5ff'),
            txt: `ACTIVE ${swarmUnitLabel}: ${activeCount} / ${maxCount}`,
            hideOverheat: true
          });
        }
      }
    }

    if (gauges.length === 0) {
      gauges.push({
        kind: 'none',
        mode: 'none',
        title: 'NO TURRETS AVAILABLE'
      });
    }

    return gauges;
  }

  updateWeaponHUD(els, state, player, weaponSys) {
    if (this.slotViews.length === 0) return;

    const gauges = this.buildWeaponGauges(state, player, weaponSys);
    const isMulti = gauges.length > 1;
    if (els.weaponHud && isMulti !== this.prevMultiGauge) {
      this.prevMultiGauge = isMulti;
      els.weaponHud.classList.toggle('has-multi-gauges', isMulti);
    }

    for (let i = 0; i < gauges.length; i++) {
      const view = this.ensureSlotView(els, i);
      if (!view) continue;
      if (view.root && view.prevHidden !== false) {
        view.prevHidden = false;
        view.root.classList.remove('hidden');
      }
      this.syncSlotView(view, gauges[i]);
    }

    for (let i = gauges.length; i < this.slotViews.length; i++) {
      const view = this.slotViews[i];
      if (view && view.root && view.prevHidden !== true) {
        view.prevHidden = true;
        view.root.classList.add('hidden');
      }
    }
  }

  syncSlotView(view, gauge) {
    if (gauge.title !== view.prevWeaponTitle) {
      view.prevWeaponTitle = gauge.title;
      view.titleElem.textContent = gauge.title;
    }

    if (gauge.kind === 'none') {
      if (view.prevWeaponMode !== 'none') {
        view.prevWeaponMode = 'none';
        view.rackContainer.classList.add('hidden');
        view.barWrapper.classList.add('hidden');
      }
      if (view.prevOverheatHidden !== true) {
        view.prevOverheatHidden = true;
        view.overheatBanner.classList.add('hidden');
      }
      return;
    }

    if (gauge.kind === 'rack') {
      if (view.prevWeaponMode !== gauge.mode) {
        view.prevWeaponMode = gauge.mode;
        view.rackContainer.classList.remove('hidden');
        view.barWrapper.classList.add('hidden');
      }
      if (view.prevOverheatHidden !== true) {
        view.prevOverheatHidden = true;
        view.overheatBanner.classList.add('hidden');
      }

      const { maxRack, curRack, isReloading, fillColor, pipStates } = gauge;
      if (maxRack !== view.prevRackCount) {
        view.prevRackCount = maxRack;
        view.rackPips = [];
        view.rackContainer.innerHTML = '';
        for (let i = 0; i < maxRack; i++) {
          const pip = document.createElement('div');
          pip.className = 'shell-pip';
          view.rackContainer.appendChild(pip);
          view.rackPips.push(pip);
        }
        view.prevRackCurrent = -1;
        view.prevRackSignature = '';
        view.prevFillColor = '';
      }

      const fillSig = serializeFillKey(fillColor);
      const cssBg = resolveCssFill(fillColor, '#00e5ff');
      const borderHex = resolveSolidColor(fillColor, '#00e5ff');
      const rackSig = Array.isArray(pipStates)
        ? `${pipStates.join('|')}|${fillSig}`
        : `${curRack}|${isReloading ? 1 : 0}|${fillSig}`;

      if (rackSig !== view.prevRackSignature) {
        view.prevRackCurrent = curRack;
        view.prevRackReloading = isReloading;
        view.prevRackSignature = rackSig;
        view.prevFillColor = fillSig;

        for (let i = 0; i < view.rackPips.length; i++) {
          const pip = view.rackPips[i];
          pip.style.borderColor = borderHex;
          let pipState;
          if (Array.isArray(pipStates)) {
            pipState = pipStates[i] || 'empty';
          } else if (i < curRack) {
            pipState = 'loaded';
          } else if (i === curRack && isReloading) {
            pipState = 'reloading';
          } else {
            pipState = 'empty';
          }

          if (pipState === 'loaded') {
            pip.className = 'shell-pip loaded';
            pip.style.background = cssBg;
          } else if (pipState === 'reloading') {
            pip.className = 'shell-pip reloading';
            pip.style.background = '';
          } else {
            pip.className = 'shell-pip';
            pip.style.background = '';
          }
        }
      }
      return;
    }

    // Bar gauge (Thermal, Energy, Smasher Cooldown, Necromancer/Battleship/High-Count Drones)
    if (view.prevWeaponMode !== gauge.mode) {
      view.prevWeaponMode = gauge.mode;
      view.rackContainer.classList.add('hidden');
      view.barWrapper.classList.remove('hidden');
    }

    const hideOverheat = gauge.hideOverheat !== false;
    if (view.prevOverheatHidden !== hideOverheat) {
      view.prevOverheatHidden = hideOverheat;
      view.overheatBanner.classList.toggle('hidden', hideOverheat);
    }

    this.syncGaugeBar(view, gauge.pctStr, gauge.cls, gauge.bg, gauge.txt);
  }

  syncGaugeBar(view, pctStr, cls, bg, txt) {
    if (pctStr !== view.prevGaugePct) {
      view.prevGaugePct = pctStr;
      view.barFill.style.width = pctStr;
    }
    if (cls && cls !== view.prevGaugeClass) {
      view.prevGaugeClass = cls;
      view.barFill.className = cls;
    }
    if (bg !== view.prevGaugeBg) {
      view.prevGaugeBg = bg;
      view.barFill.style.background = bg;
    }
    if (txt !== view.prevGaugeText) {
      view.prevGaugeText = txt;
      view.barText.textContent = txt;
    }
  }
}
