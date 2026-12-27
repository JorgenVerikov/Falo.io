import { CONFIG, computeStrokeColor, resolveThemeFillAndStroke, getCustomColorInput } from '../core/config.js';
import {
  normalizeRefreshRate,
  normalizeMusicVolume,
  normalizeSfxVolume,
  normalizeMobileFireMode,
  normalizeMobileAimAssist
} from '../core/storage.js';
import { generateTankSvg, drawPreviewPolygon } from './uiPreviews.js';
import { drawWorldTerrain, drawWorldFlowerBloom } from '../core/terrainRenderer.js';
import { getResponsiveCanvasDpr } from '../core/mobileControls.js';

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
    const r = Math.max(0, Math.min(typeof radii === 'number' ? radii : (Array.isArray(radii) ? radii[0] : 0), Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}

const SETTINGS_TAB_ORDER = ['display', 'controls', 'account'];

const CONTROL_ITEMS = {
  move: {
    key: 'move',
    name: 'Tank Movement',
    badge: 'W A S D / ARROWS',
    meta: 'Movement · PC & Mobile',
    desc: 'Steer your tank across the arena with W A S D or Arrow keys on desktop, or use the left touch joystick on mobile.'
  },
  fire: {
    key: 'fire',
    name: 'Fire & Aim Cannons',
    badge: 'LEFT CLICK / SPACE',
    meta: 'Combat · PC & Mobile',
    desc: 'Aim with your cursor and hold Left Click or Spacebar to fire on desktop. On mobile, aim cleanly with the right stick without wasting shots using Outer Edge, Fire Button, or Release triggers.'
  },
  dash: {
    key: 'dash',
    name: 'Evasive Dash',
    badge: 'Q / DASH BTN',
    meta: 'Mobility & Immunity · 2 Charges',
    desc: 'Dash in your movement or aim direction with full damage immunity during the burst. Standard tanks store 2 dash charges shown as a curved blue bar on the left side of the tank.'
  },
  autofire: {
    key: 'autofire',
    name: 'Auto-Fire Toggle',
    badge: 'E',
    meta: 'Automation · PC & Mobile',
    desc: 'Toggle continuous automatic cannon firing without holding the trigger button. Available via E key or the mobile Auto Fire button.'
  },
  autospin: {
    key: 'autospin',
    name: 'Auto-Spin Toggle',
    badge: 'C',
    meta: 'Automation · PC & Mobile',
    desc: 'Continuously rotate your tank turret 360 degrees for omnidirectional suppression. Press C on desktop or tap Auto Spin on mobile.'
  },
  override: {
    key: 'override',
    name: 'Override',
    badge: 'R',
    meta: 'Auto Turrets · PC & Mobile',
    desc: 'Take manual control of all Auto Turrets with your cursor and fire trigger, or deactivate their automatic firing. Press R on desktop or tap Override on mobile.'
  },
  stats: {
    key: 'stats',
    name: 'Stat Point Upgrades',
    badge: '1 - 8 / NUMPAD',
    meta: 'Progression · PC & Mobile',
    desc: 'Spend earned stat points on Health Regen, Max Health, Body Damage, Bullet Speed, Penetration, Damage, Reload, or Movement Speed.'
  },
  evotree: {
    key: 'evotree',
    name: 'Evolution Tree',
    badge: 'Y',
    meta: 'Chassis Tree · PC Overlay',
    desc: 'Press Y during a run or open from the main menu to inspect tank upgrade paths and milestone levels across all tiers.'
  },
  destruct: {
    key: 'destruct',
    name: 'Self-Destruct',
    badge: 'O',
    meta: 'Run Reset · Confirmation Prompt',
    desc: 'End the current run early after a confirmation prompt so you can bank earned coins and return to the menu or restart.'
  },
  esc: {
    key: 'esc',
    name: 'Close Modals',
    badge: 'ESC',
    meta: 'Navigation · Instant Exit',
    desc: 'Quickly close active Settings, Shop, Evolution Tree, or Admin overlays and return to the arena or main menu.'
  }
};

function generateControlSvg(key) {
  const iconMap = {
    move: `
      <g transform="translate(88,88)">
        <rect x="-24" y="-56" width="48" height="44" rx="8" fill="#1e2430" stroke="#00b2e1" stroke-width="4"/>
        <text x="0" y="-27" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="22">W</text>
        <rect x="-76" y="-4" width="48" height="44" rx="8" fill="#1e2430" stroke="#64748b" stroke-width="3.5"/>
        <text x="-52" y="25" text-anchor="middle" fill="#e2e8f0" font-family="'Exo 2', sans-serif" font-weight="900" font-size="22">A</text>
        <rect x="-24" y="-4" width="48" height="44" rx="8" fill="#1e2430" stroke="#64748b" stroke-width="3.5"/>
        <text x="0" y="25" text-anchor="middle" fill="#e2e8f0" font-family="'Exo 2', sans-serif" font-weight="900" font-size="22">S</text>
        <rect x="28" y="-4" width="48" height="44" rx="8" fill="#1e2430" stroke="#64748b" stroke-width="3.5"/>
        <text x="52" y="25" text-anchor="middle" fill="#e2e8f0" font-family="'Exo 2', sans-serif" font-weight="900" font-size="22">D</text>
        <path d="M0 -72 L-9 -61 L9 -61 Z" fill="#00b2e1"/>
        <path d="M0 58 L-9 47 L9 47 Z" fill="#94a3b8"/>
        <path d="M-92 18 L-81 9 L-81 27 Z" fill="#94a3b8"/>
        <path d="M92 18 L81 9 L81 27 Z" fill="#94a3b8"/>
      </g>`,
    fire: `
      <g transform="translate(88,88)">
        <circle cx="0" cy="0" r="54" fill="none" stroke="#00b2e1" stroke-width="5" stroke-dasharray="18 10"/>
        <circle cx="0" cy="0" r="24" fill="#00b2e1" fill-opacity="0.18" stroke="#00b2e1" stroke-width="4"/>
        <circle cx="0" cy="0" r="6" fill="#f14e54"/>
        <line class="control-svg-stroke" x1="0" y1="-70" x2="0" y2="-36" stroke-width="5" stroke-linecap="round"/>
        <line class="control-svg-stroke" x1="0" y1="36" x2="0" y2="70" stroke-width="5" stroke-linecap="round"/>
        <line class="control-svg-stroke" x1="-70" y1="0" x2="-36" y2="0" stroke-width="5" stroke-linecap="round"/>
        <line class="control-svg-stroke" x1="36" y1="0" x2="70" y2="0" stroke-width="5" stroke-linecap="round"/>
      </g>`,
    dash: `
      <g transform="translate(88,88)">
        <path d="M -16 52 A 54 54 0 0 1 -52 10" fill="none" stroke="#0f172a" stroke-opacity="0.45" stroke-width="11" stroke-linecap="round"/>
        <path d="M -52 -10 A 54 54 0 0 1 -16 -52" fill="none" stroke="#0f172a" stroke-opacity="0.45" stroke-width="11" stroke-linecap="round"/>
        <path d="M -16 52 A 54 54 0 0 1 -52 10" fill="none" stroke="#00b2e1" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M -52 -10 A 54 54 0 0 1 -16 -52" fill="none" stroke="#00b2e1" stroke-width="7.5" stroke-linecap="round"/>
        <rect x="-12" y="-28" width="56" height="56" rx="13" fill="#1e2430" stroke="#00b2e1" stroke-width="4.5"/>
        <text x="16" y="12" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="34">Q</text>
        <text class="control-svg-caption" x="0" y="72" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">2 DASH CHARGES</text>
      </g>`,
    autofire: `
      <g transform="translate(88,88)">
        <rect x="-46" y="-46" width="92" height="92" rx="14" fill="#1e2430" stroke="#00b2e1" stroke-width="5"/>
        <text x="0" y="15" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="44">E</text>
        <circle cx="48" cy="-42" r="14" fill="#f14e54" stroke="#991b1b" stroke-width="3.5"/>
        <circle cx="70" cy="-42" r="9" fill="#00b2e1" stroke="#007a9e" stroke-width="3"/>
      </g>`,
    autospin: `
      <g transform="translate(88,88)">
        <path d="M 48 -18 A 52 52 0 1 0 42 32" fill="none" stroke="#00b2e1" stroke-width="7" stroke-linecap="round"/>
        <path d="M 56 -32 L 54 -8 L 30 -16 Z" fill="#00b2e1"/>
        <rect x="-30" y="-30" width="60" height="60" rx="12" fill="#1e2430" stroke="#64748b" stroke-width="4"/>
        <text x="0" y="12" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="34">C</text>
      </g>`,
    override: `
      <g transform="translate(88,88)">
        <circle cx="0" cy="-2" r="56" fill="none" stroke="#00b2e1" stroke-width="4" stroke-dasharray="12 8"/>
        <rect x="-32" y="-34" width="64" height="64" rx="13" fill="#1e2430" stroke="#00b2e1" stroke-width="4.5"/>
        <text x="0" y="10" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="36">R</text>
        <circle cx="0" cy="-58" r="7" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
      </g>`,
    stats: `
      <g transform="translate(88,88)">
        <rect x="-62" y="-50" width="124" height="20" rx="6" fill="#1e2430" stroke="#475569" stroke-width="3"/>
        <rect x="-58" y="-46" width="96" height="12" rx="3" fill="#00b2e1"/>
        <rect x="-62" y="-18" width="124" height="20" rx="6" fill="#1e2430" stroke="#475569" stroke-width="3"/>
        <rect x="-58" y="-14" width="76" height="12" rx="3" fill="#10b981"/>
        <rect x="-62" y="14" width="124" height="20" rx="6" fill="#1e2430" stroke="#475569" stroke-width="3"/>
        <rect x="-58" y="18" width="108" height="12" rx="3" fill="#f59e0b"/>
        <text class="control-svg-caption" x="0" y="58" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="18" letter-spacing="1">KEYS 1 - 8</text>
      </g>`,
    evotree: `
      <g transform="translate(88,88)">
        <line x1="-42" y1="0" x2="26" y2="-38" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
        <line x1="-42" y1="0" x2="26" y2="38" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
        <circle cx="-42" cy="0" r="20" fill="#00b2e1" stroke="#007a9e" stroke-width="4.5"/>
        <circle cx="34" cy="-38" r="20" fill="#a855f7" stroke="#7e22ce" stroke-width="4.5"/>
        <circle cx="34" cy="38" r="20" fill="#eab308" stroke="#ca8a04" stroke-width="4.5"/>
        <text x="-42" y="6" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="16">Y</text>
      </g>`,
    destruct: `
      <g transform="translate(88,88)">
        <polygon points="0,-62 58,42 -58,42" fill="#f14e54" fill-opacity="0.22" stroke="#f14e54" stroke-width="6" stroke-linejoin="round"/>
        <line class="control-svg-danger-ink" x1="0" y1="-26" x2="0" y2="8" stroke-width="7" stroke-linecap="round"/>
        <circle class="control-svg-danger-ink" cx="0" cy="24" r="5" stroke="none"/>
      </g>`,
    esc: `
      <g transform="translate(88,88)">
        <rect x="-58" y="-40" width="116" height="80" rx="14" fill="#1e2430" stroke="#f14e54" stroke-width="5"/>
        <text x="0" y="12" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="34" letter-spacing="1.5">ESC</text>
      </g>`,
    'mobilefire-outer': `
      <g transform="translate(88,88)">
        <circle cx="0" cy="0" r="64" fill="#1e2430" stroke="#64748b" stroke-width="4"/>
        <circle cx="0" cy="0" r="49" fill="none" stroke="#f14e54" stroke-width="4" stroke-dasharray="10 6"/>
        <circle cx="0" cy="0" r="24" fill="#00b2e1" fill-opacity="0.16" stroke="#00b2e1" stroke-width="2.5" stroke-dasharray="6 5"/>
        <circle cx="38" cy="-24" r="18" fill="#f14e54" stroke="#ffffff" stroke-width="3"/>
        <text class="control-svg-caption" x="0" y="76" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">AIM INNER · PUSH EDGE</text>
      </g>`,
    'mobilefire-button': `
      <g transform="translate(88,88)">
        <circle cx="28" cy="10" r="44" fill="#1e2430" stroke="#00b2e1" stroke-width="4"/>
        <circle cx="28" cy="10" r="17" fill="#00b2e1" fill-opacity="0.55" stroke="#ffffff" stroke-width="3"/>
        <circle cx="-42" cy="8" r="26" fill="#f14e54" stroke="#161a22" stroke-width="4"/>
        <text x="-42" y="12" text-anchor="middle" fill="#ffffff" font-family="'Exo 2', sans-serif" font-weight="900" font-size="13">FIRE</text>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">SEPARATE FIRE BUTTON</text>
      </g>`,
    'mobilefire-release': `
      <g transform="translate(88,88)">
        <circle cx="0" cy="0" r="58" fill="#1e2430" stroke="#f59e0b" stroke-width="4"/>
        <circle cx="0" cy="0" r="20" fill="none" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5 4"/>
        <line x1="0" y1="0" x2="36" y2="-32" stroke="#facc15" stroke-width="4" stroke-dasharray="6 4"/>
        <circle cx="36" cy="-32" r="16" fill="#f59e0b" stroke="#fef08a" stroke-width="3"/>
        <text class="control-svg-caption" x="0" y="76" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">AIM &amp; RELEASE TO FIRE</text>
      </g>`,
    'mobileassist-off': `
      <g transform="translate(88,88)">
        <circle cx="0" cy="0" r="50" fill="none" stroke="#64748b" stroke-width="4"/>
        <line x1="-64" y1="0" x2="64" y2="0" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 6"/>
        <line x1="0" y1="-64" x2="0" y2="64" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 6"/>
        <circle cx="0" cy="0" r="7" fill="#94a3b8"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">MANUAL AIM</text>
      </g>`,
    'mobileassist-soft': `
      <g transform="translate(88,88)">
        <path d="M -42 36 L 26 -54 A 62 62 0 0 1 56 -16 Z" fill="#00b2e1" fill-opacity="0.18" stroke="#00b2e1" stroke-width="2.5" stroke-dasharray="6 4"/>
        <circle cx="-42" cy="36" r="18" fill="#00b2e1" stroke="#007a9e" stroke-width="4"/>
        <polygon points="34,-44 50,-16 18,-16" fill="#f14e54" stroke="#991b1b" stroke-width="3.5"/>
        <line x1="-28" y1="22" x2="26" y2="-26" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">SOFT CONE SNAP</text>
      </g>`,
    'mobileassist-lock': `
      <g transform="translate(88,88)">
        <circle cx="-38" cy="32" r="18" fill="#00b2e1" stroke="#007a9e" stroke-width="4"/>
        <polygon points="34,-34 52,-4 16,-4" fill="#f14e54" stroke="#991b1b" stroke-width="3.5"/>
        <circle cx="34" cy="-16" r="30" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="10 6"/>
        <line x1="-22" y1="20" x2="20" y2="-8" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="6 4"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">SMART AUTO LOCK</text>
      </g>`,
    'music-active': `
      <g transform="translate(88,88)">
        <polygon points="-46,-16 -22,-16 8,-40 8,40 -22,16 -46,16" fill="#00b2e1" fill-opacity="0.22" stroke="#00b2e1" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M 24 -22 A 28 28 0 0 1 24 22" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
        <path d="M 42 -36 A 46 46 0 0 1 42 36" fill="none" stroke="#00b2e1" stroke-width="5" stroke-linecap="round"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">MUSIC ACTIVE</text>
      </g>`,
    'music-muted': `
      <g transform="translate(88,88)">
        <polygon points="-46,-16 -22,-16 8,-40 8,40 -22,16 -46,16" fill="#64748b" fill-opacity="0.2" stroke="#64748b" stroke-width="4.5" stroke-linejoin="round"/>
        <line x1="26" y1="-18" x2="54" y2="18" stroke="#f14e54" stroke-width="6" stroke-linecap="round"/>
        <line x1="54" y1="-18" x2="26" y2="18" stroke="#f14e54" stroke-width="6" stroke-linecap="round"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">MUSIC MUTED</text>
      </g>`,
    'sfx-active': `
      <g transform="translate(88,88)">
        <polygon points="-46,-16 -22,-16 8,-40 8,40 -22,16 -46,16" fill="#10b981" fill-opacity="0.22" stroke="#10b981" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M 24 -22 A 28 28 0 0 1 24 22" fill="none" stroke="#34d399" stroke-width="5" stroke-linecap="round"/>
        <path d="M 42 -36 A 46 46 0 0 1 42 36" fill="none" stroke="#10b981" stroke-width="5" stroke-linecap="round"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">SFX &amp; VOICE ACTIVE</text>
      </g>`,
    'sfx-muted': `
      <g transform="translate(88,88)">
        <polygon points="-46,-16 -22,-16 8,-40 8,40 -22,16 -46,16" fill="#64748b" fill-opacity="0.2" stroke="#64748b" stroke-width="4.5" stroke-linejoin="round"/>
        <line x1="26" y1="-18" x2="54" y2="18" stroke="#f14e54" stroke-width="6" stroke-linecap="round"/>
        <line x1="54" y1="-18" x2="26" y2="18" stroke="#f14e54" stroke-width="6" stroke-linecap="round"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">SFX &amp; VOICE MUTED</text>
      </g>`,
    'account-signed': `
      <g transform="translate(88,88)">
        <circle cx="0" cy="-16" r="24" fill="#00b2e1" fill-opacity="0.22" stroke="#00b2e1" stroke-width="4.5"/>
        <path d="M -44 46 C -42 18 -24 8 0 8 C 24 8 42 18 44 46" fill="#00b2e1" fill-opacity="0.16" stroke="#00b2e1" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="42" cy="-34" r="15" fill="#10b981" stroke="#065f46" stroke-width="3.5"/>
        <path d="M 35 -34 L 40 -29 L 49 -40" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">CLOUD ACCOUNT</text>
      </g>`,
    'account-guest': `
      <g transform="translate(88,88)">
        <circle cx="0" cy="-16" r="24" fill="#64748b" fill-opacity="0.2" stroke="#64748b" stroke-width="4.5"/>
        <path d="M -44 46 C -42 18 -24 8 0 8 C 24 8 42 18 44 46" fill="#64748b" fill-opacity="0.14" stroke="#64748b" stroke-width="4.5" stroke-linecap="round"/>
        <text class="control-svg-caption" x="0" y="74" text-anchor="middle" font-family="'Exo 2', sans-serif" font-weight="900" font-size="11" letter-spacing="0.8">LOCAL GUEST</text>
      </g>`
  };

  return `<svg width="176" height="176" viewBox="0 0 176 176" xmlns="http://www.w3.org/2000/svg">${iconMap[key] || iconMap.esc}</svg>`;
}

export class SettingsPreviewController {
  constructor(ui) {
    this.ui = ui;
    this.modal = document.getElementById('settings-modal');
    this.body = document.getElementById('settings-body');
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.catalogPane = document.getElementById('settings-content-scroll');
    this.unifiedPlane = document.getElementById('settings-unified-plane');
    this.previewPane = document.getElementById('settings-preview-pane');
    this.previewBackdrop = document.getElementById('settings-preview-backdrop');
    this.slantedScrollbar = document.getElementById('settings-slanted-scrollbar');
    this.slantedThumb = document.getElementById('settings-slanted-thumb');
    this.previewStage = document.getElementById('settings-preview-stage');
    this.previewCanvas = document.getElementById('settings-preview-canvas');
    this.previewEmblem = document.getElementById('settings-preview-emblem');
    this.previewInfo = document.getElementById('settings-preview-info');
    this.previewName = document.getElementById('settings-preview-name');
    this.previewMeta = document.getElementById('settings-preview-meta');
    this.previewDesc = document.getElementById('settings-preview-desc');
    this.previewBtn = document.getElementById('settings-preview-action-btn');

    this.ctx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;
    this.currentItem = null;
    this.lastRenderedEmblemKey = null;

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
    this.tabSwitchTimer = null;
    this.tabEnterTimer = null;

    this.cssWidth = 360;
    this.cssHeight = 300;
    this.dpr = 1;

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
        this.syncSlantedScrollbar();
      }
    });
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

  setOpen(open) {
    this.isOpen = Boolean(open);
    if (this.isOpen) {
      this.hasPointer = false;
      this.targetNx = 0;
      this.targetNy = 0;
      this.lastTime = performance.now();
      this.resizeCanvas();
      this.syncSlantGeometry();
      this.syncScrollPivot();
      this.syncSlantedScrollbar();
      requestAnimationFrame(() => {
        this.resizeCanvas();
        this.syncSlantGeometry();
        this.syncScrollPivot();
        this.syncSlantedScrollbar();
      });
      this.startLoop();
    } else {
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
    if (canvasRect.width > 0 && canvasRect.height > 0) {
      this._cachedCanvasRect = { left: canvasRect.left, top: canvasRect.top, width: canvasRect.width, height: canvasRect.height };
    }
  }

  setPreviewItem(item, { animate = true } = {}) {
    if (!item) return;
    const isNewKey = !this.currentItem || this.currentItem.key !== item.key || this.currentItem.kind !== item.kind;
    this.currentItem = item;

    if (this.previewName) this.previewName.textContent = item.name || '';
    if (this.previewMeta) this.previewMeta.textContent = item.metaText || '';
    if (this.previewDesc) this.previewDesc.textContent = item.desc || '';

    if (this.previewBtn) {
      this.previewBtn.className = `falo-card-action-btn shop-preview-action-btn ${item.btnClass || ''}`.trim();
      this.previewBtn.innerHTML = item.btnHtml || 'APPLY';
      this.previewBtn.disabled = Boolean(item.btnDisabled);
    }

    if (item.kind === 'control' || item.svgKey) {
      const emblemKey = item.svgKey || item.key;
      this.previewCanvas?.classList.add('hidden');
      if (this.previewEmblem) {
        this.previewEmblem.classList.remove('hidden');
        if (isNewKey || this.lastRenderedEmblemKey !== emblemKey) {
          this.previewEmblem.innerHTML = generateControlSvg(emblemKey);
          this.lastRenderedEmblemKey = emblemKey;
        }
      }
    } else {
      this.previewEmblem?.classList.add('hidden');
      this.previewCanvas?.classList.remove('hidden');
      this.lastRenderedEmblemKey = null;
      this.resizeCanvas();
      this.drawPreviewStage();
    }

    if (animate && isNewKey && !this.reducedMotion && this.previewStage) {
      this.previewStage.classList.remove('is-switching');
      void this.previewStage.offsetWidth;
      this.previewStage.classList.add('is-switching');
    }
  }

  drawPreviewStage() {
    if (!this.ctx || !this.previewCanvas || !this.currentItem || this.currentItem.kind === 'control') return;

    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const w = this.cssWidth || 360;
    const h = this.cssHeight || 300;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const activeTheme = this.ui.storage?.data?.settings?.theme || 'light';
    const previewTheme = this.currentItem.kind === 'theme' ? this.currentItem.themeKey : activeTheme;
    const isLight = previewTheme === 'light';

    const cardW = Math.min(w * 0.84, 300);
    const cardH = Math.min(h * 0.78, 210);
    const x = (w - cardW) * 0.52;
    const y = (h - cardH) * 0.5;
    const r = 14;

    // Rounded arena viewport frame
    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, cardW, cardH, r);
    } else {
      ctx.rect(x, y, cardW, cardH);
    }
    ctx.clip();

    ctx.fillStyle = isLight ? '#8aa968' : '#233024';
    ctx.fillRect(x, y, cardW, cardH);

    // Terrain ground behind grid lines
    const previewScale = 0.65;
    const panWorldX = this.swayTime * 15;
    const viewHalfW = (cardW * 0.5) / previewScale + 30;
    const viewHalfH = (cardH * 0.5) / previewScale + 30;
    ctx.save();
    ctx.translate(x + cardW * 0.5, y + cardH * 0.5);
    ctx.scale(previewScale, previewScale);
    ctx.translate(-panWorldX, 0);
    drawWorldTerrain(
      ctx,
      isLight ? 'light' : 'dark',
      panWorldX - viewHalfW,
      -viewHalfH,
      panWorldX + viewHalfW,
      viewHalfH
    );
    ctx.restore();

    // Arena grid lines
    const gridStep = 22;
    const panX = ((this.swayTime * 10) % gridStep);
    ctx.strokeStyle = isLight ? 'rgba(24, 34, 18, 0.10)' : 'rgba(220, 235, 210, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = x - gridStep + panX; gx <= x + cardW + gridStep; gx += gridStep) {
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + cardH);
    }
    for (let gy = y; gy <= y + cardH; gy += gridStep) {
      ctx.moveTo(x, gy);
      ctx.lineTo(x + cardW, gy);
    }
    ctx.stroke();

    const previewShadows = (this.currentItem.kind === 'shadows')
      ? Boolean(this.currentItem.shadows)
      : (typeof this.ui.storage?.data?.settings?.shadows === 'boolean' ? this.ui.storage.data.settings.shadows : true);

    const activeColorKey = this.ui.storage?.data?.activeColor || 'default';
    let { fillColor, strokeColor } = resolveThemeFillAndStroke(
      activeColorKey,
      getCustomColorInput(this.ui.storage?.data),
      '#00b2e1',
      '#0083a8'
    );

    if (this.currentItem.kind === 'theme') {
      fillColor = isLight ? '#00b2e1' : '#bf7ff5';
      strokeColor = isLight ? '#0083a8' : '#8d5eb5';
    }

    const scaleMult = this.currentItem.kind === 'scale' ? (this.currentItem.scale || 1.0) : 1.0;

    const cx = x + cardW * 0.5;
    const cy = y + cardH * 0.52;
    const tankR = (this.currentItem.kind === 'scale' ? 20 : 25) * (0.85 + 0.15 * scaleMult);
    const barrelLen = tankR * 1.9;
    const barrelW = tankR * 0.84;

    const drawArenaEntities = (targetCtx) => {
      // Decorative arena shapes
      const bob1 = Math.sin(this.swayTime * 1.1) * 4;
      const bob2 = Math.cos(this.swayTime * 0.9) * 4;
      drawPreviewPolygon(targetCtx, x + cardW * 0.2, y + cardH * 0.28 + bob1, 13, 4, this.spinAngle * 0.4, '#ffe869', '#bfa642', 2.6);
      drawPreviewPolygon(targetCtx, x + cardW * 0.82, y + cardH * 0.72 + bob2, 14, 3, -this.spinAngle * 0.5, '#fc7677', '#bd5354', 2.6);

      // Animated projectiles fired from tank barrel for clear shadow/bloom preview
      const shotT = (this.swayTime * 1.35) % 1;
      for (let s = 0; s < 2; s++) {
        const pt = (shotT + s * 0.5) % 1;
        const dist = barrelLen + 10 + pt * 72;
        const bx = cx + Math.cos(this.tankAngle) * dist;
        const by = cy + Math.sin(this.tankAngle) * dist;
        targetCtx.save();
        targetCtx.globalAlpha = 1 - pt * 0.45;
        drawPreviewPolygon(targetCtx, bx, by, 7.5, 0, 0, fillColor, strokeColor, 2.4);
        targetCtx.restore();
      }

      // Tank inside the preview arena
      targetCtx.save();
      targetCtx.translate(cx, cy);
      targetCtx.rotate(this.tankAngle);
      targetCtx.fillStyle = '#999999';
      targetCtx.strokeStyle = '#666666';
      targetCtx.lineWidth = 3;
      targetCtx.fillRect(0, -barrelW * 0.5, barrelLen, barrelW);
      targetCtx.strokeRect(0, -barrelW * 0.5, barrelLen, barrelW);
      targetCtx.restore();

      drawPreviewPolygon(targetCtx, cx, cy, tankR, 0, this.tankAngle, fillColor, strokeColor, 3.2);
    };

    const previewBloom = (this.currentItem.kind === 'bloom')
      ? Boolean(this.currentItem.bloom)
      : (typeof this.ui.storage?.data?.settings?.bloom === 'boolean' ? this.ui.storage.data.settings.bloom : true);

    if (previewShadows || previewBloom) {
      if (!this._previewEntityCanvas) {
        this._previewEntityCanvas = document.createElement('canvas');
        this._previewEntityCtx = this._previewEntityCanvas.getContext('2d');
      }
      const pw = this.previewCanvas.width;
      const ph = this.previewCanvas.height;
      if (this._previewEntityCanvas.width !== pw || this._previewEntityCanvas.height !== ph) {
        this._previewEntityCanvas.width = pw;
        this._previewEntityCanvas.height = ph;
      }
      const pctx = this._previewEntityCtx;
      pctx.setTransform(1, 0, 0, 1, 0, 0);
      pctx.clearRect(0, 0, pw, ph);
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawArenaEntities(pctx);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;

      if (previewShadows) {
        const sx = -5 * dpr;
        const sy = 6 * dpr;
        const by = 7 * dpr;
        const br = 12 * dpr;
        const ds = 0.25;
        const sw = Math.max(1, Math.ceil(pw * ds));
        const sh = Math.max(1, Math.ceil(ph * ds));
        if (!this._previewShadowSrcCanvas) {
          this._previewShadowSrcCanvas = document.createElement('canvas');
          this._previewShadowSrcCtx = this._previewShadowSrcCanvas.getContext('2d');
        }
        if (this._previewShadowSrcCanvas.width !== sw || this._previewShadowSrcCanvas.height !== sh) {
          this._previewShadowSrcCanvas.width = sw;
          this._previewShadowSrcCanvas.height = sh;
        }
        const sctx = this._previewShadowSrcCtx;
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        sctx.globalCompositeOperation = 'copy';
        sctx.drawImage(this._previewEntityCanvas, 0, 0, sw, sh);
        sctx.globalCompositeOperation = 'source-in';
        sctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        sctx.fillRect(0, 0, sw, sh);
        sctx.globalCompositeOperation = 'source-over';

        if (!this._previewShadowBlurCanvas) {
          this._previewShadowBlurCanvas = document.createElement('canvas');
          this._previewShadowBlurCtx = this._previewShadowBlurCanvas.getContext('2d');
        }
        if (this._previewShadowBlurCanvas.width !== sw || this._previewShadowBlurCanvas.height !== sh) {
          this._previewShadowBlurCanvas.width = sw;
          this._previewShadowBlurCanvas.height = sh;
        }
        const bctx = this._previewShadowBlurCtx;
        bctx.setTransform(1, 0, 0, 1, 0, 0);
        bctx.clearRect(0, 0, sw, sh);
        const scaledBlur = Math.max(1.2, br * ds);
        if (typeof bctx.filter === 'string') {
          bctx.filter = `blur(${scaledBlur.toFixed(1)}px)`;
          bctx.drawImage(this._previewShadowSrcCanvas, 0, 0);
          bctx.filter = 'none';
        } else {
          bctx.drawImage(this._previewShadowSrcCanvas, 0, 0);
        }

        ctx.drawImage(this._previewShadowBlurCanvas, 0, by, pw, ph);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = sx;
        ctx.shadowOffsetY = sy;
      }

      ctx.drawImage(this._previewEntityCanvas, 0, 0);
      ctx.restore();
    } else {
      drawArenaEntities(ctx);
    }

    if (previewBloom) {
      const pw = this.previewCanvas.width;
      const ph = this.previewCanvas.height;
      if (pw > 1 && ph > 1) {
        if (!this._previewBloomSrcCanvas) {
          this._previewBloomSrcCanvas = document.createElement('canvas');
          this._previewBloomSrcCtx = this._previewBloomSrcCanvas.getContext('2d', { alpha: false });
        }
        const bsCtx = this._previewBloomSrcCtx;
        if (bsCtx && typeof bsCtx.filter === 'string') {
          const ds = 0.5;
          const bsw = Math.max(2, Math.ceil(pw * ds));
          const bsh = Math.max(2, Math.ceil(ph * ds));
          if (this._previewBloomSrcCanvas.width !== bsw || this._previewBloomSrcCanvas.height !== bsh) {
            this._previewBloomSrcCanvas.width = bsw;
            this._previewBloomSrcCanvas.height = bsh;
          }
          bsCtx.setTransform(1, 0, 0, 1, 0, 0);
          bsCtx.imageSmoothingEnabled = true;
          bsCtx.globalCompositeOperation = 'source-over';
          bsCtx.fillStyle = '#000000';
          bsCtx.fillRect(0, 0, bsw, bsh);
          bsCtx.filter = isLight
            ? 'brightness(0.49) contrast(5.8) brightness(1.76) saturate(1.16)'
            : 'brightness(0.44) contrast(5.2) brightness(1.38) saturate(1.08)';
          bsCtx.drawImage(this.previewCanvas, 0, 0, bsw, bsh);
          bsCtx.filter = 'none';

          bsCtx.save();
          const pRx = (bsw / pw) * dpr;
          const pRy = (bsh / ph) * dpr;
          bsCtx.setTransform(pRx, 0, 0, pRy, 0, 0);
          bsCtx.beginPath();
          if (typeof bsCtx.roundRect === 'function') {
            bsCtx.roundRect(x, y, cardW, cardH, r);
          } else {
            bsCtx.rect(x, y, cardW, cardH);
          }
          bsCtx.clip();
          bsCtx.translate(x + cardW * 0.5, y + cardH * 0.5);
          bsCtx.scale(previewScale, previewScale);
          bsCtx.translate(-panWorldX, 0);
          bsCtx.globalCompositeOperation = 'lighten';
          bsCtx.globalAlpha = isLight ? 0.60 : 0.26;
          drawWorldFlowerBloom(
            bsCtx,
            isLight ? 'light' : 'dark',
            panWorldX - viewHalfW,
            -viewHalfH,
            panWorldX + viewHalfW,
            viewHalfH
          );
          bsCtx.restore();

          if (this._previewEntityCanvas) {
            bsCtx.globalCompositeOperation = 'lighten';
            bsCtx.filter = isLight
              ? 'brightness(0.54) contrast(3.5) brightness(1.88) saturate(1.22)'
              : 'brightness(0.44) contrast(3.8) brightness(1.48) saturate(1.12)';
            bsCtx.drawImage(this._previewEntityCanvas, 0, 0, bsw, bsh);
            bsCtx.filter = 'none';
            bsCtx.globalCompositeOperation = 'source-over';
          }

          if (!this._previewBloomBlurCanvas) {
            this._previewBloomBlurCanvas = document.createElement('canvas');
            this._previewBloomBlurCtx = this._previewBloomBlurCanvas.getContext('2d', { alpha: false });
          }
          if (this._previewBloomBlurCanvas.width !== bsw || this._previewBloomBlurCanvas.height !== bsh) {
            this._previewBloomBlurCanvas.width = bsw;
            this._previewBloomBlurCanvas.height = bsh;
          }
          const bbCtx = this._previewBloomBlurCtx;
          const innerBlur = Math.max(4.5, Math.min(13.5, 6.8 * dpr));
          bbCtx.setTransform(1, 0, 0, 1, 0, 0);
          bbCtx.imageSmoothingEnabled = true;
          bbCtx.fillStyle = '#000000';
          bbCtx.fillRect(0, 0, bsw, bsh);
          bbCtx.filter = `blur(${innerBlur.toFixed(1)}px)`;
          bbCtx.drawImage(this._previewBloomSrcCanvas, 0, 0);
          bbCtx.filter = 'none';

          const bww = Math.max(2, Math.ceil(bsw * 0.5));
          const bwh = Math.max(2, Math.ceil(bsh * 0.5));
          if (!this._previewBloomWideCanvas) {
            this._previewBloomWideCanvas = document.createElement('canvas');
            this._previewBloomWideCtx = this._previewBloomWideCanvas.getContext('2d', { alpha: false });
          }
          if (this._previewBloomWideCanvas.width !== bww || this._previewBloomWideCanvas.height !== bwh) {
            this._previewBloomWideCanvas.width = bww;
            this._previewBloomWideCanvas.height = bwh;
          }
          const bwCtx = this._previewBloomWideCtx;
          bwCtx.setTransform(1, 0, 0, 1, 0, 0);
          bwCtx.imageSmoothingEnabled = true;
          bwCtx.fillStyle = '#000000';
          bwCtx.fillRect(0, 0, bww, bwh);
          bwCtx.filter = `blur(${Math.max(9.0, Math.min(26.0, innerBlur * 1.85)).toFixed(1)}px)`;
          bwCtx.drawImage(this._previewBloomBlurCanvas, 0, 0, bww, bwh);
          bwCtx.filter = 'none';

          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.imageSmoothingEnabled = true;
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = isLight ? 0.36 : 0.22;
          ctx.drawImage(this._previewBloomBlurCanvas, 0, 0, pw, ph);
          ctx.globalAlpha = isLight ? 0.33 : 0.17;
          ctx.drawImage(this._previewBloomWideCanvas, 0, 0, pw, ph);
          ctx.restore();
        }
      }
    }

    // If previewing HUD scale, render miniature scaled HUD elements inside the viewport
    if (this.currentItem.kind === 'scale') {
      const hudBarW = 104 * scaleMult;
      const hudBarH = 12 * scaleMult;
      const hudX = cx - hudBarW * 0.5;
      const hudY = y + cardH - 12 - hudBarH;

      ctx.fillStyle = isLight ? 'rgba(40, 44, 52, 0.72)' : 'rgba(15, 18, 25, 0.82)';
      ctx.strokeStyle = '#00b2e1';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(hudX, hudY, hudBarW, hudBarH, hudBarH * 0.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#00b2e1';
      ctx.beginPath();
      ctx.roundRect(hudX + 2, hudY + 2, (hudBarW - 4) * 0.68, Math.max(2, hudBarH - 4), hudBarH * 0.5);
      ctx.fill();

      // Mini stat pips bottom-left
      const pipW = 46 * scaleMult;
      const pipH = 7 * scaleMult;
      for (let i = 0; i < 3; i++) {
        const py = y + cardH - 12 - (i + 1) * (pipH + 4 * scaleMult);
        ctx.fillStyle = isLight ? 'rgba(30, 41, 59, 0.58)' : 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        ctx.roundRect(x + 10, py, pipW, pipH, 3);
        ctx.fill();
      }

      // Scale badge top-right
      const badgeW = 62 * (0.9 + 0.1 * scaleMult);
      const badgeH = 20 * (0.9 + 0.1 * scaleMult);
      ctx.fillStyle = '#00b2e1';
      ctx.beginPath();
      ctx.roundRect(x + cardW - badgeW - 10, y + 10, badgeW, badgeH, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(11 * (0.9 + 0.1 * scaleMult))}px 'Exo 2', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(scaleMult * 100)}%`, x + cardW - badgeW * 0.5 - 10, y + 10 + badgeH * 0.5 + 0.5);
    }

    if (this.currentItem.kind === 'refresh') {
      const hz = normalizeRefreshRate(this.currentItem.refreshRate || 240);
      const ratio = (hz - 60) / (240 - 60);
      const sweepSpeed = 1.4 + ratio * 3.8;
      const sweepAngle = (this.swayTime * sweepSpeed) % (Math.PI * 2);

      // Motion cadence arc around tank
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, tankR + 14, sweepAngle, sweepAngle + Math.PI * 0.85);
      ctx.strokeStyle = isLight ? 'rgba(0, 178, 225, 0.85)' : 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, tankR + 21, -sweepAngle * 0.7, -sweepAngle * 0.7 + Math.PI * 0.55);
      ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.42)' : 'rgba(168, 85, 247, 0.52)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Refresh badge top-right
      const badgeW = 68;
      const badgeH = 22;
      ctx.fillStyle = '#00b2e1';
      ctx.beginPath();
      ctx.roundRect(x + cardW - badgeW - 10, y + 10, badgeW, badgeH, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = "900 11.5px 'Exo 2', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${hz}Hz`, x + cardW - badgeW * 0.5 - 10, y + 10 + badgeH * 0.5 + 0.5);

      // Frame interval pill bottom-center
      const frameMs = (1000 / hz).toFixed(1);
      const barW = 136;
      const barH = 18;
      const barX = cx - barW * 0.5;
      const barY = y + cardH - 12 - barH;
      ctx.fillStyle = isLight ? 'rgba(30, 41, 59, 0.78)' : 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 5);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = "800 10px 'Exo 2', sans-serif";
      ctx.fillText(`${frameMs} ms / frame`, cx, barY + barH * 0.5 + 0.5);
    }

    ctx.restore();

    // Crisp outer frame border
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, r);
    ctx.strokeStyle = isLight ? '#64748b' : '#00b2e1';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
  }

  update(dt) {
    if (!this.isOpen) return;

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
        this.unifiedPlane.style.transform = isCompact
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

    if (this.currentItem && this.currentItem.kind !== 'control') {
      const canvasW = Math.round(this.previewCanvas?.clientWidth || 0);
      const canvasH = Math.round(this.previewCanvas?.clientHeight || 0);
      if ((canvasW > 0 && canvasW !== this.cssWidth) || (canvasH > 0 && canvasH !== this.cssHeight)) {
        this.resizeCanvas();
      }
      if (this.previewCanvas) {
        const rect = this._cachedCanvasRect || this.previewCanvas.getBoundingClientRect();
        if (!this._cachedCanvasRect && rect.width > 0) {
          this._cachedCanvasRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
        }
        const cx = rect.left + rect.width * 0.52;
        const cy = rect.top + rect.height * 0.5;
        const idleAngle = 2.35 + Math.sin(this.swayTime * (swayCfg.idleAimSpeed ?? 0.75)) * (swayCfg.idleAimAmplitude ?? 0.18);
        const targetAngle = this.hasPointer
          ? Math.atan2(this.mouseY - cy, this.mouseX - cx)
          : idleAngle;
        const diff = Math.atan2(Math.sin(targetAngle - this.tankAngle), Math.cos(targetAngle - this.tankAngle));
        this.tankAngle += diff * (1 - Math.exp(-11 * dt));
      }
      this.drawPreviewStage();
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

export function ensureSettingsController(ui) {
  if (!ui.settingsController) {
    ui.settingsController = new SettingsPreviewController(ui);
  }
  return ui.settingsController;
}

function buildThemePreviewData(ui, themeKey) {
  const activeTheme = ui.storage?.data?.settings?.theme || 'light';
  const isLight = themeKey === 'light';
  const isActive = activeTheme === themeKey;
  return {
    kind: 'theme',
    key: themeKey,
    themeKey,
    name: isLight ? 'Classic Light' : 'Classic Dark',
    metaText: isLight ? 'Arena Theme · High Contrast Daylight' : 'Arena Theme · Midnight Slate',
    desc: isLight
      ? 'Bright light-grey arena grid with crisp dark borders and classic arcade visibility.'
      : 'Low-glare midnight slate arena grid built for comfortable contrast and neon projectile clarity.',
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? 'EQUIPPED' : 'EQUIP THEME',
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      const currentScale = parseFloat(ui.storage.data.settings?.uiScale || 1.0);
      ui.storage.saveSettings(themeKey, currentScale);
      ui.applySettings();
      ui.showToast(`THEME APPLIED: ${isLight ? 'CLASSIC LIGHT' : 'DARK SLATE'}`);
    }
  };
}

function buildScalePreviewData(ui, scaleVal) {
  const activeScale = parseFloat(ui.storage?.data?.settings?.uiScale || 1.0);
  const pct = Math.round(scaleVal * 100);
  const isActive = Math.abs(activeScale - scaleVal) < 0.05;
  const labelSuffix = scaleVal < 0.9 ? 'Compact' : (scaleVal === 1.0 ? 'Standard' : (scaleVal > 1.15 ? 'Large' : 'Scaled'));
  return {
    kind: 'scale',
    key: `scale-${pct}`,
    scale: scaleVal,
    name: `HUD Scale · ${pct}%`,
    metaText: `Interface Scaling · ${labelSuffix} Preset`,
    desc: `Adjusts menus, stat upgrade rows, scoreboards, and HUD typography to ${pct}% of baseline size.`,
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? 'ACTIVE SCALE' : `APPLY ${pct}% SCALE`,
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      const currentTheme = ui.storage.data.settings?.theme || 'light';
      ui.storage.saveSettings(currentTheme, scaleVal);
      ui.applySettings();
      ui.showToast(`UI SCALE SET TO ${pct}%`);
    }
  };
}

function buildRefreshRatePreviewData(ui, refreshVal) {
  const hz = normalizeRefreshRate(refreshVal);
  const activeHz = normalizeRefreshRate(ui.storage?.data?.settings?.refreshRate || 240);
  const isActive = activeHz === hz;
  const tierLabel = hz === 60 ? 'Standard Cap' : (hz >= 240 ? 'Ultra High Refresh' : 'High Refresh Cap');
  return {
    kind: 'refresh',
    key: `refresh-${hz}`,
    refreshRate: hz,
    name: `Refresh Rate · ${hz}Hz`,
    metaText: `Frame Pacing · ${tierLabel}`,
    desc: `Caps simulation and arena rendering up to ${hz} frames per second (${(1000 / hz).toFixed(1)} ms interval), limited by your display refresh rate.`,
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? 'ACTIVE RATE' : `APPLY ${hz}Hz`,
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      const currentTheme = ui.storage.data.settings?.theme || 'light';
      const currentScale = parseFloat(ui.storage.data.settings?.uiScale || 1.0);
      ui.storage.saveSettings(currentTheme, currentScale, hz);
      ui.applySettings();
      ui.showToast(`REFRESH RATE SET TO ${hz}Hz`);
    }
  };
}

function buildShadowsPreviewData(ui, shadowsVal) {
  const enabled = Boolean(shadowsVal);
  const activeShadows = (typeof ui.storage?.data?.settings?.shadows === 'boolean')
    ? ui.storage.data.settings.shadows
    : true;
  const isActive = activeShadows === enabled;
  return {
    kind: 'shadows',
    key: `shadows-${enabled ? 'on' : 'off'}`,
    shadows: enabled,
    name: `Arena Shadows · ${enabled ? 'ON' : 'OFF'}`,
    metaText: enabled ? 'Visual Polish · Cartoony + Soft Blur' : 'Visual Polish · Flat Classic Arena',
    desc: enabled
      ? 'Adds crisp cartoony drop shadows paired with soft ambient blur beneath tanks, shapes, and projectiles—matching the main menu style.'
      : 'Disables in-game entity drop shadows for flat classic rendering and maximum raw frame-time efficiency.',
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? (enabled ? 'SHADOWS ON' : 'SHADOWS OFF') : (enabled ? 'ENABLE SHADOWS' : 'DISABLE SHADOWS'),
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      const currentTheme = ui.storage.data.settings?.theme || 'light';
      const currentScale = parseFloat(ui.storage.data.settings?.uiScale || 1.0);
      const currentHz = normalizeRefreshRate(ui.storage.data.settings?.refreshRate || 240);
      ui.storage.saveSettings(currentTheme, currentScale, currentHz, enabled);
      ui.applySettings();
      ui.showToast(`ARENA SHADOWS ${enabled ? 'ENABLED' : 'DISABLED'}`);
    }
  };
}

function buildBloomPreviewData(ui, bloomVal) {
  const enabled = Boolean(bloomVal);
  const activeBloom = (typeof ui.storage?.data?.settings?.bloom === 'boolean')
    ? ui.storage.data.settings.bloom
    : true;
  const isActive = activeBloom === enabled;
  return {
    kind: 'bloom',
    key: `bloom-${enabled ? 'on' : 'off'}`,
    bloom: enabled,
    name: `Arena Bloom · ${enabled ? 'ON' : 'OFF'}`,
    metaText: enabled ? 'Post-Processing · Bright-Pass Halo' : 'Post-Processing · Crisp Unfiltered',
    desc: enabled
      ? 'Adds a fast GPU-accelerated bright-pass glow around river light glares, bright shapes, projectiles, and particles while keeping labels sharp.'
      : 'Disables post-process bloom for completely flat un-glowed rendering.',
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? (enabled ? 'BLOOM ON' : 'BLOOM OFF') : (enabled ? 'ENABLE BLOOM' : 'DISABLE BLOOM'),
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      ui.storage.saveBloomSettings(enabled);
      ui.applySettings();
      ui.showToast(`ARENA BLOOM ${enabled ? 'ENABLED' : 'DISABLED'}`);
    }
  };
}

function buildAutoSkipWavePreviewData(ui, autoSkipVal) {
  const enabled = Boolean(autoSkipVal);
  const activeAutoSkip = Boolean(ui.storage?.data?.settings?.autoSkipWave);
  const isActive = activeAutoSkip === enabled;
  return {
    kind: 'autoSkipWave',
    key: `auto-skip-wave-${enabled ? 'on' : 'off'}`,
    autoSkipWave: enabled,
    name: `Auto Skip Wave · ${enabled ? 'ON' : 'OFF'}`,
    metaText: enabled ? 'Wave Control · Auto after 30s' : 'Wave Control · Manual Skip Button',
    desc: enabled
      ? 'Automatically ends regular waves after 30 seconds and advances into intermission without despawning remaining enemies. Boss waves are excluded and must be defeated.'
      : 'Shows a Skip Wave button after 30 seconds on regular waves so you can move on without despawning remaining enemies. Boss waves are excluded.',
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? (enabled ? 'AUTO SKIP ON' : 'AUTO SKIP OFF') : (enabled ? 'ENABLE AUTO SKIP' : 'DISABLE AUTO SKIP'),
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      ui.storage.saveAutoSkipWaveSettings(enabled);
      ui.applySettings();
      ui.showToast(`AUTO SKIP WAVE ${enabled ? 'ENABLED' : 'DISABLED'}`);
    }
  };
}

function buildMusicPreviewData(ui, volVal) {
  const safeVol = normalizeMusicVolume(volVal);
  const activeVol = normalizeMusicVolume(ui.storage?.data?.settings?.musicVolume);
  const isActive = Math.abs(activeVol - safeVol) < 0.01;
  const pct = Math.round(safeVol * 100);
  const isMuted = safeVol <= 0;
  return {
    kind: 'music',
    key: `music-${pct}`,
    svgKey: isMuted ? 'music-muted' : 'music-active',
    musicVolume: safeVol,
    name: `Music Volume · ${isMuted ? 'Muted' : `${pct}%`}`,
    metaText: isMuted ? 'Audio Output · Muted' : 'Audio Output · Music Playback',
    desc: isMuted
      ? 'Mutes in-game music playback. Raise the volume at any time to re-enable music.'
      : `Sets in-game music playback volume to ${pct}%.`,
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? (isMuted ? 'MUTED' : `ACTIVE (${pct}%)`) : (isMuted ? 'MUTE MUSIC' : `SET ${pct}% VOLUME`),
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      ui.storage.saveMusicSettings(safeVol);
      ui.applySettings();
      ui.showToast(isMuted ? 'MUSIC MUTED' : `MUSIC VOLUME SET TO ${pct}%`);
    }
  };
}

function buildSfxPreviewData(ui, volVal) {
  const safeVol = normalizeSfxVolume(volVal);
  const activeVol = normalizeSfxVolume(ui.storage?.data?.settings?.sfxVolume);
  const isActive = Math.abs(activeVol - safeVol) < 0.01;
  const pct = Math.round(safeVol * 100);
  const isMuted = safeVol <= 0;
  return {
    kind: 'sfx',
    key: `sfx-${pct}`,
    svgKey: isMuted ? 'sfx-muted' : 'sfx-active',
    sfxVolume: safeVol,
    name: `Sound Effect Volume · ${isMuted ? 'Muted' : `${pct}%`}`,
    metaText: isMuted ? 'Audio Output · Muted' : 'Audio Output · Voice & Sound Effects',
    desc: isMuted
      ? 'Mutes voice lines and non-music sound effects while keeping subtitles visible. Raise the volume at any time to re-enable them.'
      : `Sets voice lines and non-music sound effects playback volume to ${pct}%.`,
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? (isMuted ? 'MUTED' : `ACTIVE (${pct}%)`) : (isMuted ? 'MUTE SFX' : `SET ${pct}% VOLUME`),
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      ui.storage.saveSfxSettings(safeVol);
      ui.applySettings();
      ui.showToast(isMuted ? 'SOUND EFFECTS MUTED' : `SOUND EFFECT VOLUME SET TO ${pct}%`);
    }
  };
}

function getMobileFireModeMeta(mode) {
  switch (normalizeMobileFireMode(mode)) {
    case 'button':
      return {
        label: 'Fire Button + Aim Stick',
        shortBadge: 'FIRE BUTTON + STICK',
        desc: 'The right joystick strictly aims your turret with zero accidental shots. Press or hold the dedicated FIRE button beside it when you are ready to shoot.'
      };
    case 'release':
      return {
        label: 'Release to Shoot',
        shortBadge: 'RELEASE TO SHOOT',
        desc: 'Drag the aim stick to line up your target without firing. Lift your thumb to fire a clean shot, or slide back to the center ring to cancel.'
      };
    case 'outer':
    default:
      return {
        label: 'Outer Edge Fire',
        shortBadge: 'OUTER EDGE FIRE',
        desc: 'Aim freely inside the inner zone without firing a bullet. Push the thumbstick past the outer red ring to fire continuously.'
      };
  }
}

function getMobileAssistMeta(mode) {
  switch (normalizeMobileAimAssist(mode)) {
    case 'soft':
      return {
        label: 'Soft Snap',
        shortBadge: 'SOFT SNAP',
        desc: 'Magnetically snaps touch aim toward enemies and shapes inside your aim cone with subtle velocity lead, while letting you swipe freely to switch targets.'
      };
    case 'lock':
      return {
        label: 'Auto Lock',
        shortBadge: 'AUTO LOCK',
        desc: 'Automatically locks onto the nearest threat (or an enemy in the direction you point) and leads moving targets automatically.'
      };
    case 'off':
    default:
      return {
        label: 'Manual (Off)',
        shortBadge: 'OFF (MANUAL)',
        desc: 'Pure 1:1 raw touch aiming with no automatic target snapping or lock-on.'
      };
  }
}

function buildMobileFirePreviewData(ui, mode) {
  const safeMode = normalizeMobileFireMode(mode);
  const activeMode = normalizeMobileFireMode(ui.storage?.data?.settings?.mobileFireMode);
  const isActive = activeMode === safeMode;
  const info = getMobileFireModeMeta(safeMode);
  return {
    kind: 'mobileFire',
    key: `mobilefire-${safeMode}`,
    svgKey: `mobilefire-${safeMode}`,
    mode: safeMode,
    name: `Mobile Fire · ${info.label}`,
    metaText: 'Mobile Touch Ergonomics · Fire Trigger',
    desc: info.desc,
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? 'ACTIVE TRIGGER' : `USE ${info.label.toUpperCase()}`,
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      ui.storage.saveMobileSettings(safeMode, undefined);
      ui.applySettings();
      ui.showToast(`MOBILE FIRE: ${info.shortBadge}`);
    }
  };
}

function buildMobileAssistPreviewData(ui, mode) {
  const safeMode = normalizeMobileAimAssist(mode);
  const activeMode = normalizeMobileAimAssist(ui.storage?.data?.settings?.mobileAimAssist);
  const isActive = activeMode === safeMode;
  const info = getMobileAssistMeta(safeMode);
  return {
    kind: 'mobileAssist',
    key: `mobileassist-${safeMode}`,
    svgKey: `mobileassist-${safeMode}`,
    mode: safeMode,
    name: `Mobile Aim Assist · ${info.label}`,
    metaText: 'Mobile Target Guidance · Singleplayer & Co-op',
    desc: info.desc,
    btnClass: isActive ? 'equipped' : 'equip-ready',
    btnHtml: isActive ? 'ACTIVE ASSIST' : `SET ${info.label.toUpperCase()}`,
    btnDisabled: isActive,
    onAction: () => {
      if (isActive) return;
      ui.storage.saveMobileSettings(undefined, safeMode);
      ui.applySettings();
      ui.showToast(`MOBILE AIM ASSIST: ${info.shortBadge}`);
    }
  };
}

function buildControlPreviewData(ui, controlKey) {
  const item = CONTROL_ITEMS[controlKey] || CONTROL_ITEMS.move;
  const isEsc = controlKey === 'esc';
  return {
    kind: 'control',
    key: item.key,
    name: item.name,
    metaText: `${item.badge} · ${item.meta}`,
    desc: item.desc,
    btnClass: isEsc ? 'equip-ready' : 'unlocked',
    btnHtml: isEsc ? 'CLOSE SETTINGS' : `KEYBIND: ${item.badge}`,
    btnDisabled: !isEsc,
    onAction: isEsc ? () => ui.hideSettings() : null
  };
}

function buildAccountPreviewData(ui) {
  const user = ui.storage?.currentUser || null;
  const email = user?.email || null;
  const formattedId = ui.storage?.getFormattedAccountId?.() || null;
  const username = ui.storage?.getProfileUsername?.() || 'Not set';

  if (email) {
    return {
      kind: 'account',
      key: 'account-signed',
      svgKey: 'account-signed',
      name: username,
      metaText: formattedId ? `${email} · ID ${formattedId}` : `${email} · Signed In`,
      desc: 'Your profile, bio, unlocked tanks, skins, and stats are synced to your account. Sign out here to return to your separate local guest save.',
      btnClass: 'danger',
      btnHtml: 'LOG OUT',
      btnDisabled: false,
      onAction: () => {
        ui.performLogout?.();
      }
    };
  }

  return {
    kind: 'account',
    key: 'account-guest',
    svgKey: 'account-guest',
    name: `${username} (Guest)`,
    metaText: 'Local Browser Save · Not Signed In',
    desc: 'Sign in with email or Google to back up your progress to the cloud, receive a sequential User ID, and sync across devices.',
    btnClass: 'equip-ready',
    btnHtml: 'LOG IN / SYNC',
    btnDisabled: false,
    onAction: () => {
      ui.hideSettings?.();
      ui.showAuthModal?.();
    }
  };
}

function selectActiveTabDefaultPreview(ui, { animate = false } = {}) {
  const controller = ensureSettingsController(ui);
  const activeTab = ui.activeSettingsTab || 'display';

  if (activeTab === 'account') {
    const accountCard = document.getElementById('settings-account-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    accountCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildAccountPreviewData(ui), { animate });
    return;
  }

  if (activeTab === 'controls') {
    const savedCtrl = ui.selectedSettingsPreviewByTab?.controls;
    if (savedCtrl && typeof savedCtrl === 'object' && savedCtrl.kind === 'mobileFire') {
      const card = document.getElementById('settings-mobile-fire-card');
      document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
      card?.classList.add('is-preview-active');
      controller.setPreviewItem(buildMobileFirePreviewData(ui, savedCtrl.mode), { animate });
      return;
    }
    if (savedCtrl && typeof savedCtrl === 'object' && savedCtrl.kind === 'mobileAssist') {
      const card = document.getElementById('settings-mobile-assist-card');
      document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
      card?.classList.add('is-preview-active');
      controller.setPreviewItem(buildMobileAssistPreviewData(ui, savedCtrl.mode), { animate });
      return;
    }
    const controlKey = (savedCtrl && typeof savedCtrl === 'object' ? savedCtrl.key : savedCtrl) || 'move';
    const firstCard = document.querySelector('#settings-tab-controls .control-key-card');
    const savedKey = controlKey || firstCard?.dataset.controlKey || 'move';
    const targetCard = document.querySelector(`#settings-tab-controls .control-key-card[data-control-key="${savedKey}"]`) || firstCard;
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    targetCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildControlPreviewData(ui, savedKey), { animate });
    return;
  }

  const savedDisplay = ui.selectedSettingsPreviewByTab?.display;
  if (savedDisplay?.kind === 'scale') {
    const scaleCard = document.getElementById('settings-scale-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    scaleCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildScalePreviewData(ui, savedDisplay.scale), { animate });
  } else if (savedDisplay?.kind === 'refresh') {
    const refreshCard = document.getElementById('settings-refresh-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    refreshCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildRefreshRatePreviewData(ui, savedDisplay.refreshRate), { animate });
  } else if (savedDisplay?.kind === 'shadows') {
    const shadowsCard = document.getElementById('settings-shadows-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    shadowsCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildShadowsPreviewData(ui, savedDisplay.shadows), { animate });
  } else if (savedDisplay?.kind === 'bloom') {
    const bloomCard = document.getElementById('settings-bloom-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    bloomCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildBloomPreviewData(ui, savedDisplay.bloom), { animate });
  } else if (savedDisplay?.kind === 'autoSkipWave') {
    const autoSkipCard = document.getElementById('settings-auto-skip-wave-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    autoSkipCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildAutoSkipWavePreviewData(ui, savedDisplay.autoSkipWave), { animate });
  } else if (savedDisplay?.kind === 'music') {
    const musicCard = document.getElementById('settings-music-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    musicCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildMusicPreviewData(ui, savedDisplay.musicVolume), { animate });
  } else if (savedDisplay?.kind === 'sfx') {
    const sfxCard = document.getElementById('settings-sfx-card');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    sfxCard?.classList.add('is-preview-active');
    controller.setPreviewItem(buildSfxPreviewData(ui, savedDisplay.sfxVolume), { animate });
  } else {
    const themeKey = savedDisplay?.themeKey || ui.storage?.data?.settings?.theme || 'light';
    const card = document.getElementById(themeKey === 'dark' ? 'theme-card-dark' : 'theme-card-light');
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    card?.classList.add('is-preview-active');
    controller.setPreviewItem(buildThemePreviewData(ui, themeKey), { animate });
  }
}

export function syncSettingsView(ui) {
  const theme = ui.storage?.data?.settings?.theme || 'light';
  const mobileFireMode = normalizeMobileFireMode(ui.storage?.data?.settings?.mobileFireMode);
  const mobileAimAssist = normalizeMobileAimAssist(ui.storage?.data?.settings?.mobileAimAssist);

  const mobileFireBadge = document.getElementById('current-mobile-fire-badge');
  if (mobileFireBadge) {
    mobileFireBadge.textContent = getMobileFireModeMeta(mobileFireMode).shortBadge;
  }
  document.querySelectorAll('.mobile-fire-chip-btn').forEach(chip => {
    chip.classList.toggle('active', chip.getAttribute('data-mobile-fire') === mobileFireMode);
  });

  const mobileAssistBadge = document.getElementById('current-mobile-assist-badge');
  if (mobileAssistBadge) {
    mobileAssistBadge.textContent = getMobileAssistMeta(mobileAimAssist).shortBadge;
  }
  document.querySelectorAll('.mobile-assist-chip-btn').forEach(chip => {
    chip.classList.toggle('active', chip.getAttribute('data-mobile-assist') === mobileAimAssist);
  });

  const lightCard = document.getElementById('theme-card-light');
  const darkCard = document.getElementById('theme-card-dark');
  const lightStatus = document.getElementById('theme-status-light');
  const darkStatus = document.getElementById('theme-status-dark');

  if (theme === 'light') {
    lightCard?.classList.add('active', 'is-equipped');
    darkCard?.classList.remove('active', 'is-equipped');
    if (lightStatus) {
      lightStatus.textContent = 'EQUIPPED';
      lightStatus.className = 'falo-card-status-label is-equipped';
    }
    if (darkStatus) {
      darkStatus.textContent = 'CLICK TO EQUIP';
      darkStatus.className = 'falo-card-status-label is-price';
    }
  } else {
    darkCard?.classList.add('active', 'is-equipped');
    lightCard?.classList.remove('active', 'is-equipped');
    if (darkStatus) {
      darkStatus.textContent = 'EQUIPPED';
      darkStatus.className = 'falo-card-status-label is-equipped';
    }
    if (lightStatus) {
      lightStatus.textContent = 'CLICK TO EQUIP';
      lightStatus.className = 'falo-card-status-label is-price';
    }
  }

  const user = ui.storage?.currentUser || null;
  const userEmail = user?.email || null;
  const formattedId = ui.storage?.getFormattedAccountId?.() || null;
  const username = ui.storage?.getProfileUsername?.() || 'Not set';

  const accountBadge = document.getElementById('settings-account-status-badge');
  if (accountBadge) {
    accountBadge.textContent = userEmail ? 'SIGNED IN' : 'GUEST MODE';
  }
  const accountDesc = document.getElementById('settings-account-desc');
  if (accountDesc) {
    accountDesc.textContent = userEmail
      ? 'Cloud save is active for this account. Logging out switches back to your local guest save.'
      : 'Sign in to sync your profile, coins, unlocked tanks, and sequential User ID across devices.';
  }
  const accountEmailEl = document.getElementById('settings-account-email');
  if (accountEmailEl) {
    accountEmailEl.textContent = userEmail || 'Not signed in';
  }
  const accountIdEl = document.getElementById('settings-account-id');
  if (accountIdEl) {
    accountIdEl.textContent = userEmail ? (formattedId || 'Pending Sync') : 'Guest';
  }
  const accountCopyBtn = document.getElementById('settings-copy-id-btn');
  if (accountCopyBtn) {
    accountCopyBtn.classList.toggle('hidden', !formattedId);
  }
  const accountUsernameEl = document.getElementById('settings-account-username');
  if (accountUsernameEl) {
    accountUsernameEl.textContent = username;
  }
  const accountNicknameEl = document.getElementById('settings-account-nickname');
  if (accountNicknameEl) {
    accountNicknameEl.textContent = ui.storage?.data?.playerName || 'Player';
  }
  const settingsLoginBtn = document.getElementById('settings-login-btn');
  if (settingsLoginBtn) {
    settingsLoginBtn.classList.toggle('hidden', Boolean(userEmail));
  }
  const settingsLogoutBtn = document.getElementById('settings-logout-btn');
  if (settingsLogoutBtn) {
    settingsLogoutBtn.classList.toggle('hidden', !userEmail);
  }
  ui.syncAdminAccessUI?.();

  const controller = ensureSettingsController(ui);
  if (controller.currentItem) {
    if (controller.currentItem.kind === 'theme') {
      controller.setPreviewItem(buildThemePreviewData(ui, controller.currentItem.themeKey), { animate: false });
    } else if (controller.currentItem.kind === 'scale') {
      controller.setPreviewItem(buildScalePreviewData(ui, controller.currentItem.scale), { animate: false });
    } else if (controller.currentItem.kind === 'refresh') {
      controller.setPreviewItem(buildRefreshRatePreviewData(ui, controller.currentItem.refreshRate), { animate: false });
    } else if (controller.currentItem.kind === 'shadows') {
      controller.setPreviewItem(buildShadowsPreviewData(ui, controller.currentItem.shadows), { animate: false });
    } else if (controller.currentItem.kind === 'bloom') {
      controller.setPreviewItem(buildBloomPreviewData(ui, controller.currentItem.bloom), { animate: false });
    } else if (controller.currentItem.kind === 'autoSkipWave') {
      controller.setPreviewItem(buildAutoSkipWavePreviewData(ui, controller.currentItem.autoSkipWave), { animate: false });
    } else if (controller.currentItem.kind === 'music') {
      controller.setPreviewItem(buildMusicPreviewData(ui, controller.currentItem.musicVolume), { animate: false });
    } else if (controller.currentItem.kind === 'sfx') {
      controller.setPreviewItem(buildSfxPreviewData(ui, controller.currentItem.sfxVolume), { animate: false });
    } else if (controller.currentItem.kind === 'mobileFire') {
      controller.setPreviewItem(buildMobileFirePreviewData(ui, controller.currentItem.mode), { animate: false });
    } else if (controller.currentItem.kind === 'mobileAssist') {
      controller.setPreviewItem(buildMobileAssistPreviewData(ui, controller.currentItem.mode), { animate: false });
    } else if (controller.currentItem.kind === 'account') {
      controller.setPreviewItem(buildAccountPreviewData(ui), { animate: false });
    }
  }
  controller.syncSlantGeometry();
  controller.syncScrollPivot();
  controller.syncSlantedScrollbar();
  ui.legal?.syncConsentUI();
}

export function switchSettingsTab(ui, nextTab) {
  if (!SETTINGS_TAB_ORDER.includes(nextTab)) return;
  const controller = ensureSettingsController(ui);
  const currentTab = ui.activeSettingsTab || 'display';
  if (currentTab === nextTab && !controller.tabSwitchTimer) return;

  const oldIdx = SETTINGS_TAB_ORDER.indexOf(currentTab);
  const newIdx = SETTINGS_TAB_ORDER.indexOf(nextTab);
  const dir = newIdx >= oldIdx ? 1 : -1;

  if (controller.tabSwitchTimer) {
    clearTimeout(controller.tabSwitchTimer);
    controller.tabSwitchTimer = null;
  }
  if (controller.tabEnterTimer) {
    clearTimeout(controller.tabEnterTimer);
    controller.tabEnterTimer = null;
  }

  ui.activeSettingsTab = nextTab;

  const tabBtnMap = {
    display: document.getElementById('tab-settings-display-btn'),
    controls: document.getElementById('tab-settings-controls-btn'),
    account: document.getElementById('tab-settings-account-btn')
  };
  const paneMap = {
    display: document.getElementById('settings-tab-display'),
    controls: document.getElementById('settings-tab-controls'),
    account: document.getElementById('settings-tab-account')
  };

  Object.entries(tabBtnMap).forEach(([key, btn]) => {
    btn?.classList.toggle('active', key === nextTab);
  });

  const applyPaneVisibility = () => {
    Object.entries(paneMap).forEach(([key, pane]) => {
      pane?.classList.toggle('hidden', key !== nextTab);
    });
    selectActiveTabDefaultPreview(ui, { animate: false });
    controller.syncSlantGeometry();
    controller.syncScrollPivot();
    controller.syncSlantedScrollbar();
  };

  const catalogPane = controller.catalogPane;
  const previewStage = controller.previewStage;
  const previewInfo = controller.previewInfo;
  const transitionTargets = [catalogPane, previewStage, previewInfo].filter(Boolean);
  const transitionClasses = [
    'is-tab-leaving-left',
    'is-tab-leaving-right',
    'is-tab-entering-left',
    'is-tab-entering-right'
  ];

  transitionTargets.forEach(el => el.classList.remove(...transitionClasses));

  if (controller.reducedMotion || !controller.isOpen || !catalogPane) {
    applyPaneVisibility();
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
    applyPaneVisibility();
    previewStage?.classList.remove('is-switching');

    void catalogPane.offsetWidth;
    transitionTargets.forEach(el => el.classList.add(enterClass));

    controller.tabEnterTimer = setTimeout(() => {
      controller.tabEnterTimer = null;
      transitionTargets.forEach(el => el.classList.remove(enterClass));
    }, 280);
  }, 95);
}

export function initSettingsUI(ui) {
  ui.activeSettingsTab = 'display';
  ui.selectedSettingsPreviewByTab = {
    display: { kind: 'theme', themeKey: ui.storage?.data?.settings?.theme || 'light' },
    controls: 'move'
  };

  const controller = ensureSettingsController(ui);

  // Inject crisp shop-style SVG tanks inside theme cards
  const lightTankStage = document.getElementById('settings-theme-tank-light');
  if (lightTankStage) {
    lightTankStage.innerHTML = generateTankSvg('basic', '#00b2e1', '#0083a8', 92);
  }
  const darkTankStage = document.getElementById('settings-theme-tank-dark');
  if (darkTankStage) {
    darkTankStage.innerHTML = generateTankSvg('basic', '#bf7ff5', '#8d5eb5', 92);
  }

  // Tab switching with directional transition
  document.getElementById('tab-settings-display-btn')?.addEventListener('click', () => {
    switchSettingsTab(ui, 'display');
  });
  document.getElementById('tab-settings-controls-btn')?.addEventListener('click', () => {
    switchSettingsTab(ui, 'controls');
  });
  document.getElementById('tab-settings-account-btn')?.addEventListener('click', () => {
    switchSettingsTab(ui, 'account');
  });

  const setActivePreviewCard = (cardEl) => {
    document.querySelectorAll('#settings-modal .is-preview-active').forEach(el => el.classList.remove('is-preview-active'));
    cardEl?.classList.add('is-preview-active');
  };

  const applyThemeSelection = (themeName) => {
    const currentScale = parseFloat(ui.storage.data.settings?.uiScale || 1.0);
    ui.storage.saveSettings(themeName, currentScale);
    ui.applySettings();
    ui.showToast(`THEME APPLIED: ${themeName === 'light' ? 'CLASSIC LIGHT' : 'DARK SLATE'}`);
  };

  // Theme cards dynamic hover + click
  [
    { id: 'theme-card-light', key: 'light' },
    { id: 'theme-card-dark', key: 'dark' }
  ].forEach(({ id, key }) => {
    const card = document.getElementById(id);
    if (!card) return;
    const previewTheme = () => {
      ui.selectedSettingsPreviewByTab.display = { kind: 'theme', themeKey: key };
      setActivePreviewCard(card);
      controller.setPreviewItem(buildThemePreviewData(ui, key), { animate: true });
    };
    card.addEventListener('mouseenter', previewTheme);
    card.addEventListener('focusin', previewTheme);
    card.addEventListener('click', () => {
      previewTheme();
      applyThemeSelection(key);
    });
  });

  // Scale card & chips dynamic hover + click
  const scaleCard = document.getElementById('settings-scale-card');
  const previewScale = (scaleVal) => {
    ui.selectedSettingsPreviewByTab.display = { kind: 'scale', scale: scaleVal };
    setActivePreviewCard(scaleCard);
    controller.setPreviewItem(buildScalePreviewData(ui, scaleVal), { animate: true });
  };

  scaleCard?.addEventListener('mouseenter', () => {
    const currentScale = parseFloat(ui.storage?.data?.settings?.uiScale || 1.0);
    if (ui.selectedSettingsPreviewByTab.display?.kind !== 'scale') {
      previewScale(currentScale);
    }
  });

  document.querySelectorAll('.scale-chip-btn[data-scale]').forEach(chip => {
    const scaleVal = parseFloat(chip.getAttribute('data-scale'));
    if (isNaN(scaleVal)) return;

    chip.addEventListener('mouseenter', () => previewScale(scaleVal));
    chip.addEventListener('focusin', () => previewScale(scaleVal));
    chip.addEventListener('click', () => {
      previewScale(scaleVal);
      const currentTheme = ui.storage.data.settings?.theme || 'light';
      ui.storage.saveSettings(currentTheme, scaleVal);
      ui.applySettings();
      ui.showToast(`UI SCALE SET TO ${Math.round(scaleVal * 100)}%`);
    });
  });

  // Refresh rate card & chips dynamic hover + click
  const refreshCard = document.getElementById('settings-refresh-card');
  const previewRefresh = (hzVal) => {
    const hz = normalizeRefreshRate(hzVal);
    ui.selectedSettingsPreviewByTab.display = { kind: 'refresh', refreshRate: hz };
    setActivePreviewCard(refreshCard);
    controller.setPreviewItem(buildRefreshRatePreviewData(ui, hz), { animate: true });
  };

  refreshCard?.addEventListener('mouseenter', () => {
    const currentHz = normalizeRefreshRate(ui.storage?.data?.settings?.refreshRate || 240);
    if (ui.selectedSettingsPreviewByTab.display?.kind !== 'refresh') {
      previewRefresh(currentHz);
    }
  });

  document.querySelectorAll('.refresh-chip-btn').forEach(chip => {
    const hzVal = parseInt(chip.getAttribute('data-refresh'), 10);
    if (isNaN(hzVal)) return;
    const hz = normalizeRefreshRate(hzVal);

    chip.addEventListener('mouseenter', () => previewRefresh(hz));
    chip.addEventListener('focusin', () => previewRefresh(hz));
    chip.addEventListener('click', () => {
      previewRefresh(hz);
      const currentTheme = ui.storage.data.settings?.theme || 'light';
      const currentScale = parseFloat(ui.storage.data.settings?.uiScale || 1.0);
      ui.storage.saveSettings(currentTheme, currentScale, hz);
      ui.applySettings();
      ui.showToast(`REFRESH RATE SET TO ${hz}Hz`);
    });
  });

  // Arena shadows card & chips dynamic hover + click
  const shadowsCard = document.getElementById('settings-shadows-card');
  const previewShadows = (shadowsVal) => {
    const enabled = Boolean(shadowsVal);
    ui.selectedSettingsPreviewByTab.display = { kind: 'shadows', shadows: enabled };
    setActivePreviewCard(shadowsCard);
    controller.setPreviewItem(buildShadowsPreviewData(ui, enabled), { animate: true });
  };

  shadowsCard?.addEventListener('mouseenter', () => {
    const currentShadows = (typeof ui.storage?.data?.settings?.shadows === 'boolean')
      ? ui.storage.data.settings.shadows
      : true;
    if (ui.selectedSettingsPreviewByTab.display?.kind !== 'shadows') {
      previewShadows(currentShadows);
    }
  });

  document.querySelectorAll('.shadows-chip-btn').forEach(chip => {
    const shadowsVal = chip.getAttribute('data-shadows') === 'true';
    chip.addEventListener('mouseenter', () => previewShadows(shadowsVal));
    chip.addEventListener('focusin', () => previewShadows(shadowsVal));
    chip.addEventListener('click', () => {
      previewShadows(shadowsVal);
      const currentTheme = ui.storage.data.settings?.theme || 'light';
      const currentScale = parseFloat(ui.storage.data.settings?.uiScale || 1.0);
      const currentHz = normalizeRefreshRate(ui.storage.data.settings?.refreshRate || 240);
      ui.storage.saveSettings(currentTheme, currentScale, currentHz, shadowsVal);
      ui.applySettings();
      ui.showToast(`ARENA SHADOWS ${shadowsVal ? 'ENABLED' : 'DISABLED'}`);
    });
  });

  // Arena bloom card & chips dynamic hover + click
  const bloomCard = document.getElementById('settings-bloom-card');
  const previewBloomSetting = (bloomVal) => {
    const enabled = Boolean(bloomVal);
    ui.selectedSettingsPreviewByTab.display = { kind: 'bloom', bloom: enabled };
    setActivePreviewCard(bloomCard);
    controller.setPreviewItem(buildBloomPreviewData(ui, enabled), { animate: true });
  };

  bloomCard?.addEventListener('mouseenter', () => {
    const currentBloom = (typeof ui.storage?.data?.settings?.bloom === 'boolean')
      ? ui.storage.data.settings.bloom
      : true;
    if (ui.selectedSettingsPreviewByTab.display?.kind !== 'bloom') {
      previewBloomSetting(currentBloom);
    }
  });

  document.querySelectorAll('.bloom-chip-btn').forEach(chip => {
    const bloomVal = chip.getAttribute('data-bloom') === 'true';
    chip.addEventListener('mouseenter', () => previewBloomSetting(bloomVal));
    chip.addEventListener('focusin', () => previewBloomSetting(bloomVal));
    chip.addEventListener('click', () => {
      previewBloomSetting(bloomVal);
      ui.storage.saveBloomSettings(bloomVal);
      ui.applySettings();
      ui.showToast(`ARENA BLOOM ${bloomVal ? 'ENABLED' : 'DISABLED'}`);
    });
  });

  // Auto skip wave card & chips dynamic hover + click
  const autoSkipCard = document.getElementById('settings-auto-skip-wave-card');
  const previewAutoSkipWaveSetting = (autoSkipVal) => {
    const enabled = Boolean(autoSkipVal);
    ui.selectedSettingsPreviewByTab.display = { kind: 'autoSkipWave', autoSkipWave: enabled };
    setActivePreviewCard(autoSkipCard);
    controller.setPreviewItem(buildAutoSkipWavePreviewData(ui, enabled), { animate: true });
  };

  autoSkipCard?.addEventListener('mouseenter', () => {
    const currentAutoSkip = Boolean(ui.storage?.data?.settings?.autoSkipWave);
    if (ui.selectedSettingsPreviewByTab.display?.kind !== 'autoSkipWave') {
      previewAutoSkipWaveSetting(currentAutoSkip);
    }
  });

  document.querySelectorAll('.auto-skip-wave-chip-btn').forEach(chip => {
    const autoSkipVal = chip.getAttribute('data-auto-skip-wave') === 'true';
    chip.addEventListener('mouseenter', () => previewAutoSkipWaveSetting(autoSkipVal));
    chip.addEventListener('focusin', () => previewAutoSkipWaveSetting(autoSkipVal));
    chip.addEventListener('click', () => {
      previewAutoSkipWaveSetting(autoSkipVal);
      ui.storage.saveAutoSkipWaveSettings(autoSkipVal);
      ui.applySettings();
      ui.showToast(`AUTO SKIP WAVE ${autoSkipVal ? 'ENABLED' : 'DISABLED'}`);
    });
  });

  // Boss music volume card & chips dynamic hover + click
  const musicCard = document.getElementById('settings-music-card');
  const previewMusic = (volVal) => {
    const safeVol = normalizeMusicVolume(volVal);
    ui.selectedSettingsPreviewByTab.display = { kind: 'music', musicVolume: safeVol };
    setActivePreviewCard(musicCard);
    controller.setPreviewItem(buildMusicPreviewData(ui, safeVol), { animate: true });
  };

  musicCard?.addEventListener('mouseenter', () => {
    const currentVol = normalizeMusicVolume(ui.storage?.data?.settings?.musicVolume);
    if (ui.selectedSettingsPreviewByTab.display?.kind !== 'music') {
      previewMusic(currentVol);
    }
  });

  document.querySelectorAll('.music-chip-btn').forEach(chip => {
    const volVal = normalizeMusicVolume(chip.getAttribute('data-music-vol'));
    chip.addEventListener('mouseenter', () => previewMusic(volVal));
    chip.addEventListener('focusin', () => previewMusic(volVal));
    chip.addEventListener('click', () => {
      previewMusic(volVal);
      ui.storage.saveMusicSettings(volVal);
      ui.applySettings();
      const pct = Math.round(volVal * 100);
      ui.showToast(volVal <= 0 ? 'MUSIC MUTED' : `MUSIC VOLUME SET TO ${pct}%`);
    });
  });

  // Sound effect volume card & chips dynamic hover + click
  const sfxCard = document.getElementById('settings-sfx-card');
  const previewSfx = (volVal) => {
    const safeVol = normalizeSfxVolume(volVal);
    ui.selectedSettingsPreviewByTab.display = { kind: 'sfx', sfxVolume: safeVol };
    setActivePreviewCard(sfxCard);
    controller.setPreviewItem(buildSfxPreviewData(ui, safeVol), { animate: true });
  };

  sfxCard?.addEventListener('mouseenter', () => {
    const currentVol = normalizeSfxVolume(ui.storage?.data?.settings?.sfxVolume);
    if (ui.selectedSettingsPreviewByTab.display?.kind !== 'sfx') {
      previewSfx(currentVol);
    }
  });

  document.querySelectorAll('.sfx-chip-btn').forEach(chip => {
    const volVal = normalizeSfxVolume(chip.getAttribute('data-sfx-vol'));
    chip.addEventListener('mouseenter', () => previewSfx(volVal));
    chip.addEventListener('focusin', () => previewSfx(volVal));
    chip.addEventListener('click', () => {
      previewSfx(volVal);
      ui.storage.saveSfxSettings(volVal);
      ui.applySettings();
      const pct = Math.round(volVal * 100);
      ui.showToast(volVal <= 0 ? 'SOUND EFFECTS MUTED' : `SOUND EFFECT VOLUME SET TO ${pct}%`);
    });
  });

  // Mobile fire mode card & chips dynamic hover + click
  const mobileFireCard = document.getElementById('settings-mobile-fire-card');
  const previewMobileFire = (modeVal) => {
    const safeMode = normalizeMobileFireMode(modeVal);
    ui.selectedSettingsPreviewByTab.controls = { kind: 'mobileFire', mode: safeMode };
    setActivePreviewCard(mobileFireCard);
    controller.setPreviewItem(buildMobileFirePreviewData(ui, safeMode), { animate: true });
  };

  mobileFireCard?.addEventListener('mouseenter', () => {
    const currentFire = normalizeMobileFireMode(ui.storage?.data?.settings?.mobileFireMode);
    if (ui.selectedSettingsPreviewByTab.controls?.kind !== 'mobileFire') {
      previewMobileFire(currentFire);
    }
  });

  document.querySelectorAll('.mobile-fire-chip-btn').forEach(chip => {
    const modeVal = normalizeMobileFireMode(chip.getAttribute('data-mobile-fire'));
    chip.addEventListener('mouseenter', () => previewMobileFire(modeVal));
    chip.addEventListener('focusin', () => previewMobileFire(modeVal));
    chip.addEventListener('click', () => {
      previewMobileFire(modeVal);
      ui.storage.saveMobileSettings(modeVal, undefined);
      ui.applySettings();
      ui.showToast(`MOBILE FIRE: ${getMobileFireModeMeta(modeVal).shortBadge}`);
    });
  });

  // Mobile aim assist card & chips dynamic hover + click
  const mobileAssistCard = document.getElementById('settings-mobile-assist-card');
  const previewMobileAssist = (modeVal) => {
    const safeMode = normalizeMobileAimAssist(modeVal);
    ui.selectedSettingsPreviewByTab.controls = { kind: 'mobileAssist', mode: safeMode };
    setActivePreviewCard(mobileAssistCard);
    controller.setPreviewItem(buildMobileAssistPreviewData(ui, safeMode), { animate: true });
  };

  mobileAssistCard?.addEventListener('mouseenter', () => {
    const currentAssist = normalizeMobileAimAssist(ui.storage?.data?.settings?.mobileAimAssist);
    if (ui.selectedSettingsPreviewByTab.controls?.kind !== 'mobileAssist') {
      previewMobileAssist(currentAssist);
    }
  });

  document.querySelectorAll('.mobile-assist-chip-btn').forEach(chip => {
    const modeVal = normalizeMobileAimAssist(chip.getAttribute('data-mobile-assist'));
    chip.addEventListener('mouseenter', () => previewMobileAssist(modeVal));
    chip.addEventListener('focusin', () => previewMobileAssist(modeVal));
    chip.addEventListener('click', () => {
      previewMobileAssist(modeVal);
      ui.storage.saveMobileSettings(undefined, modeVal);
      ui.applySettings();
      ui.showToast(`MOBILE AIM ASSIST: ${getMobileAssistMeta(modeVal).shortBadge}`);
    });
  });

  // Control cards dynamic hover + click
  document.querySelectorAll('#settings-tab-controls .control-key-card').forEach(card => {
    const controlKey = card.dataset.controlKey;
    if (!controlKey) return;
    const previewControl = () => {
      ui.selectedSettingsPreviewByTab.controls = { kind: 'control', key: controlKey };
      setActivePreviewCard(card);
      controller.setPreviewItem(buildControlPreviewData(ui, controlKey), { animate: true });
    };
    card.addEventListener('mouseenter', previewControl);
    card.addEventListener('focusin', previewControl);
    card.addEventListener('click', previewControl);
  });

  document.getElementById('settings-open-tos-btn')?.addEventListener('click', () => {
    ui.showLegal?.('tos');
  });
  document.getElementById('settings-open-eula-btn')?.addEventListener('click', () => {
    ui.showLegal?.('eula');
  });

  const accountCard = document.getElementById('settings-account-card');
  const previewAccount = () => {
    setActivePreviewCard(accountCard);
    controller.setPreviewItem(buildAccountPreviewData(ui), { animate: true });
  };
  accountCard?.addEventListener('mouseenter', previewAccount);
  accountCard?.addEventListener('focusin', previewAccount);

  document.getElementById('settings-copy-id-btn')?.addEventListener('click', async () => {
    const id = ui.storage?.getFormattedAccountId?.();
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
      ui.showToast?.(`COPIED USER ID ${id}`);
    } catch {
      ui.showToast?.(`USER ID: ${id}`);
    }
  });

  document.getElementById('settings-open-profile-btn')?.addEventListener('click', () => {
    ui.hideSettings?.();
    ui.showProfile?.();
  });

  document.getElementById('settings-login-btn')?.addEventListener('click', () => {
    ui.hideSettings?.();
    ui.showAuthModal?.();
  });

  document.getElementById('settings-logout-btn')?.addEventListener('click', () => {
    ui.performLogout?.();
  });

  selectActiveTabDefaultPreview(ui, { animate: false });
}
