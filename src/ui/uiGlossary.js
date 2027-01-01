import { CONFIG, GLOSSARY_MILESTONES, getEnemyResearchState, getTankRenderParts, getOrbitShieldNodes } from '../core/config.js';
import { getResponsiveCanvasDpr } from '../core/mobileControls.js';
import { generateEnemySvg, drawPreviewPolygon, drawPreviewBodyEmblem, getAllOrbitShields, drawPreviewCustomPart } from './uiPreviews.js';
import { drawInfantryUnit } from '../core/infantryRenderer.js';
import { enhanceCustomSelect } from './uiShop.js';

const GLOSSARY_TAB_ORDER = ['all', 'standard', 'specialized', 'infantry', 'boss'];

const CLASS_META = {
  Standard: { title: 'STANDARD CLASS', color: '#0284c7', order: 1 },
  Specialized: { title: 'SPECIALIZED CLASS', color: '#9333ea', order: 2 },
  Infantry: { title: 'INFANTRY CLASS', color: '#059669', order: 3 },
  Boss: { title: 'BOSS CLASS', color: '#db2777', order: 4 }
};

const ENEMY_DESCRIPTIONS = {
  chaser: 'Mass-produced in automated Vastonian border foundries, these expendable interceptors were originally built to clear minefields ahead of armored columns. Once Vastonian forces reached Gestald\'s inner perimeter, commanders stopped sparing them for sweeps and sent them in loose packs to probe defensive gaps. To the exhausted crews on the last line, a wave of Drones usually meant larger Vastonian armor was only minutes behind.',
  spear: 'Built on the same thin foundry frame as the standard Drone, the Spear was stretched into a narrow dart after Vastonian planners wanted a faster interceptor able to slip straight between defensive crossfires. It carries no extra armor plating and breaks just as easily under steady gunfire, yet its boosted drive lets packs dart across open ground and strike harder on impact. Defenders along the perimeter treat incoming Spears as priority targets before they close the gap.',
  ranged: 'The Light Tank makes up the backbone of Vastonia\'s expeditionary corps, issued to fresh crews shortly after crossing the Gestald frontier. Built around cheap chassis parts and reliable cannons, they rarely hold ground alone and instead linger behind heavier machines to trade fire from safety. Gestald veterans recognize them immediately as the rank-and-file regulars who kept pressure on every trench from the first day of the siege.',
  heavy: 'Early in the invasion, Vastonian shock regiments bolted salvaged plating onto battered assault frames just to survive Gestald\'s anti-tank crossfire. Those makeshift shells eventually became standard issue for the Armored Hex, turning reckless drivers into living battering rams built to crack reinforced bunkers. When one ignites its boosters across open ground, defenders know it intends to break the line even if the impact wrecks its own hull.',
  howitzer: 'Developed after Gestald\'s forward bunkers shrugged off conventional mortar barrages, the Howitzer gave Vastonian artillery batteries a way to clear trenches without advancing into range. Its crews stay tucked behind friendly armor, lobbing volatile cluster shells meant to burst right over entrenched gunners. Many of the outer Gestald watchposts fell not to direct hits, but to the shrapnel storms those airbursts rained down.',
  watcher: 'Before the open siege began, Watcher units operated along the disputed frontier to map Gestald supply convoys without starting firefights. As the lines collapsed inward, Vastonian high command paired their stealth plating with long-range rifles so they could pick off spotters and repair crews in silence. Survivors along the final perimeter rarely spot one until the muzzle flash lingers briefly in the haze.',
  suppressor: 'Built for street fighting during the fall of Gestald\'s industrial districts, the Suppressor was designed to bury defenders under nonstop gunfire rather than wait for clean shots. Its gunners burn through ammunition crates at a staggering pace, keeping entire Gestald firing lines pinned behind cover while nearby units maneuver around the flanks. Even damaged Suppressor hulls are often salvaged just for their rapid-feed barrels.',
  operative: 'Trained in tight fireteams from Vastonia\'s garrison academies, Operatives fight very differently from the reckless automated swarms sent ahead of them. They shelter behind allied armor, ration their magazines in disciplined bursts, and fall back to regroup with nearby squads whenever their numbers thin. Gestald officers note that encountering Operatives means Vastonian regulars have moved in to hold the ground permanently.',
  phantom: 'Born out of a secretive Vastonian project pairing stealth coating with stripped-down thruster pods, Phantoms carry almost no armor and no escape plan. Their pilots strip every non-essential plate for speed, slipping close through smoke and blind spots before burning straight into high-value Gestald tanks. Those who have survived a Phantom ambush describe only a faint whine in the air right before impact.',
  auto_hex: 'After Gestald skirmishers repeatedly flanked and disabled standard Armored Hexes from behind, Vastonian field workshops began welding independent roof turrets onto surviving frames. The addition let veteran rammer crews focus entirely on driving through barricades while their automated mount tracked anyone trying to circle them. Only crews who brought their original chassis back from the outer sieges were cleared for the refit.',
  sapper: 'Originally tasked with repairing Vastonian river crossings under fire, Sapper engineers became essential once the advance stalled outside Gestald\'s main redoubts. Moving calmly alongside forward squads, they drop heavy anchor blocks straight into lanes of fire to shield wounded tanks and cut off counter-charges. Gestald gunners often target them first, knowing a single Sapper can turn an open field into a fortified corridor.',
  guardian: 'Long before the border war began, the Guardian served as a quiet caretaker over Vastonia\'s inner reserves, keeping scavengers away from the pentagonal fields. When Gestald\'s outer fortresses held longer than Vastonian planners expected, command stripped its peaceful patrols and marched it to the front. Survivors say it still sweeps the battlefield in wide circles, treating the ruins of Gestald\'s last line as just another field to clear.',
  summoner: 'Built during Vastonia\'s industrial push, the Summoner originally worked behind the lines converting raw geometric debris into repair drones for damaged convoys. As the campaign dragged into attrition, Vastonian engineers removed its limiters so it could forge combat swarms straight from battlefield wreckage. Gestald crews learned to dread the low hum of its reactors, knowing every fallen barricade only gave it more material to work with.',
  sorcerer: 'Constructed alongside the earliest automated foundries, the Sorcerer began as a simple loader frame designed to process smooth Egg deposits inside quiet reserve zones. When frontline supply shortages forced Vastonia to repurpose old industrial hulls, technicians mounted two opposing launcher chutes and tuned its core for high-speed output. It now sweeps across contested ground releasing rapid streams of fragile cheeseball drones that overwhelm careless defenders through sheer speed and volume.',
  enchantress: 'Commissioned after the Summoner struggled to push through heavier Gestald gun lines, the Enchantress traded raw production rate for tougher triangular drones capable of hitting harder on contact. Mounted with three chutes centered on each side of its hull, it keeps steady pressure across wide fronts while moving deliberately between cover lanes. Experienced squads thin its incoming waves early so the heavier drones never close in together.',
  exorcistor: 'Developed from an oversized pentagonal carrier hull pulled out of deep salvage yards, the Exorcistor acts as the slowest and heaviest member of the geometric drone bosses. Five evenly spaced side chutes steadily assemble large pentagonal drones that drift forward slowly but carry far heavier armor and impact force than ordinary swarms. Clearing each drone takes sustained fire, giving the carrier room to advance while gunners stay busy.',
  defender: 'When Vastonian spearheads suffered heavy losses crossing open ground toward Gestald\'s inner ring, military planners commissioned the Defender as a mobile strongpoint. Rather than chasing retreating patrols, it advances steadily and lays down interlocking barriers so Vastonian squads behind it never fight exposed. Several Gestald counter-offensives stalled completely after running into a single Defender anchored across a supply road.',
  fallen_booster: 'Before the eastern outposts collapsed, this chassis belonged to a Gestald courier squad known for outrunning entire Vastonian encirclements. Its pilot vanished during the evacuation of Sector Four, and for months radio operators assumed the unit had burned out in the crossing. When it finally returned across the perimeter, its hull was repainted in cold grey and tuned to break through the checkpoints it once defended.',
  fallen_overlord: 'Built as one of Gestald\'s command carriers, this Overlord stayed behind to cover the civilian and garrison withdrawal when the outer provinces fell. Too damaged to follow the retreat, its hull drifted silent in no-man\'s-land until Vastonian salvage crews boarded it and wired new directives into its core. Its drones still fly old Gestald patrol routes out of habit, only now they treat the surviving garrison as trespassers.',
  hivemind: 'Started as an experimental Vastonian logistics hub meant to coordinate automated freight across long supply lines, the Hivemind outgrew its human operators early in the war. Rather than waiting on distant officers, its relay core began splitting tasks across dozens of smaller frames at once, adapting to Gestald ambushes faster than scouts could report them. Where the Hivemind arrives, smaller Vastonian patrols quietly pull back and let its swarm claim the sector.',
  alpha: 'Alpha was the first heavy breakthrough dreadnought rolled out of Vastonia\'s capital shipyards after the opening stalemate at the Gestald border. Vastonian leadership paraded it as proof that no fortified wall could hold against modern siege ordnance, and it earned its reputation by cracking three bunker lines in a single week. Veteran crews still treat sighting Alpha on the horizon as a sign that Vastonian high command wants a sector cleared for good.',
  beta: 'Commissioned after Alpha\'s early trials revealed how vulnerable heavy dreadnoughts were to flanking raids, Beta was built to turn recoil into momentum and lead rapid pursuits. Its crews gained a reputation among Vastonian regiments for charging straight into half-ruined Gestald trenches without waiting for artillery prep. Whenever Alpha commits to a breach, Beta is rarely far behind, sealing off every route of retreat.',
  mirage: 'Few Gestald scouts ever confirmed Mirage\'s existence until an entire watchpost fell silent without a single alarm being raised. Developed in secrecy by Vastonia\'s special reconnaissance wing, it relies on refractive plating and sudden bursts of speed to stay unseen between engagements. Most reports from the last line describe the same pattern: a sentry disappears from an open trench, followed seconds later by a faint exhaust trail fading into the fog.',
  dreadnought: 'Designed in Vastonia\'s inner foundries as a mobile command bunker after Alpha\'s escorts struggled to hold captured intersections, the Dreadnought carries both a twin shield ring and its own reserve bays for infantry and light armor. Rather than waiting on distant supply trains, it rolls straight up to stalled barricades, surges forward behind heavy plating, and deploys fresh squads directly into the breach. For Gestaldian defenders holding the perimeter, seeing a Dreadnought enter the sector means facing an entire self-contained garrison in one hull.',
  ares: 'Built as a command siege hull for total sector clearances, Sovereign is never deployed simply to hold captured ground—Vastonian command only dispatches it when an entire sector is marked to be cleared completely. Behind four gun-mounted shield bastions and thick hex plating, its siege bore reduces concrete bunkers while Armored Hexes and Light Tanks deploy steadily from its rear bays to push back anyone still holding the line. Forward Vastonian patrols clear the avenue once Sovereign rolls in, leaving it the entire sector to sweep.',
  taskmaster: 'Deployed by Vastonia to coordinate automated strike wings across contested sectors, the Taskmaster floats above the front lines commanding swarms of attack drones. Rather than engaging in direct duels, it keeps its distance while deploying relentless aerial escorts to wear down Gestald defenders. Gestald field commanders prioritize eliminating Taskmasters immediately to break the coordination of incoming drone waves.',
  rusher: 'Built on a light pursuit hull fitted with twin rear thruster barrels, the Rusher was developed after Vastonian scouts studied high-speed courier designs recovered along the eastern border. Its crew trades heavy armor for rapid recoil-driven passes, sweeping in at full thrust before pivoting wide to line up the next run. Defenders learn to track its rear exhaust trails rather than trying to match its turn radius head-on.',
  mender: 'Originally built as a mobile field repair vehicle to keep stranded Vastonian armor moving along rural supply roads, the Mender was pushed into active skirmish lines when replacement shipments slowed. Its onboard projectors deliver steady, low-output patches to nearby damaged units rather than matching a full depot repair bay, forcing it to tuck carefully behind larger hulls. Taking out a Mender early keeps injured escorts from lingering long enough to regroup.',
  lurker: 'Assembled from thick hexagonal plating over a stripped smasher frame, the Lurker serves as a stationary ambush trap along narrow crossings and contested approaches. While holding still, its matte coating blends into the terrain until a hostile tank rolls close enough or grazes the outer shell with stray fire. Once disturbed, it sheds its camouflage and lunges straight at the intruder with both counter-rotating armor rings spinning.',
  hornet: 'Fitted with paired forward spawner chutes, the Hornet grew out of Vastonian tests aimed at packing fast, disposable screeners onto a compact hull. Each swarm drone lasts only a few seconds and carries light plating, yet steady launches keep enemy gunners busy swatting at incoming triangles instead of lining up clean shots. Squads usually focus the carrier itself before its short-lived swarm closes from multiple angles.',
  basher: 'When standard border Drones proved too fragile to cross open terrain under light tank fire, Vastonian workshops reinforced a square utility frame into the Basher. It lacks long-range weapons and moves slower than triangular interceptors, relying instead on extra hull thickness to absorb early hits while closing distance. Forward gunners usually engage Bashers early before they reach ramming range.',
  tri_blade: 'Forged in Vastonian border foundries as an offensive variant of the standard Drone, the Tri-Blade pairs three interlocking cutter arms onto the same lightweight core. It moves at standard interceptor speed and breaks just as easily under focused fire, yet its bladed hull deals far heavier impact damage on collision. Perimeter gunners try to clear incoming Tri-Blades before they slip past outer escort shields.',
  cluster: 'Recovered from unstable crimson mineral veins outside Vastonia\'s outer provinces, Clusters are built with loosely bonded geometric plates held around a pressurized core. While traveling at the same pace as regular Drones, their thicker frames absorb heavier punishment and hit noticeably harder on contact. Breaking a Cluster shatters the casing into two autonomous Debris shards that continue advancing immediately.',
  debris: 'Each Debris shard breaks loose when a Cluster casing ruptures, though small lone units occasionally drift alongside forward swarms on their own. Built with roughly the same hull strength and strike power as a standard Drone, it accelerates noticeably faster as its jagged notch catches the air. Destroying a Debris unit splits it once more into four rapid Fragments.',
  fragment: 'Shattered free from ruined Debris frames, Fragments are compact diamond slivers stripped of armor and heavy mass. Individual shards carry low hull durability and go down quickly under stray shots, yet they streak across open ground much faster than ordinary interceptors and punch harder than expected on impact. Experienced crews sweep wide arcs with rapid fire whenever a Debris breaks apart nearby.',
  heavy_tank: 'Designed to bridge the gap between regular Light Tanks and specialized siege units, the Heavy Tank pairs a thickened circular hull with a wide-bore standard cannon. Its turret traverses slowly and its drive leaves it trailing faster squads, yet each shell carries enough weight to punch through opposing light gunfire. Infantry and lighter escorts commonly shelter near its hull during forward pushes.',
  flakker: 'Originally fitted for close-quarters urban clearing, the Flakker mounts a collared shotgun barrel onto a circular chassis to fire twelve tiered pellets across tight inner and wide outer bands. It advances steadily toward midrange before sweeping sideways to catch agile opponents trying to rush past its guard. Keeping outside its short pellet spread removes most of its threat.',
  demolisher: 'Fielded when heavy cannons needed self-defense between reloads, the Demolisher pairs a circular hull and forward Destroyer gun with a rear drone bay modeled after the Hybrid layout. Its wide shell moves slowly enough to dodge in open ground while its two autonomous rear drones chase off close flankers trying to punish each shot. Stepping clear of its barrel line while clearing the escort drones breaks its pressure.',
  crossfire: 'Built as a mobile area-denial platform, the Crossfire rotates its circular four-gun frame to cast alternating streams across surrounding lanes while a roof-mounted auto-turret tracks targets independently. Defenders pushing in close must watch both the rotating radial volleys and the automated top mount at the same time. Long-range fire stays effective from outside its main spread.',
  bastion: 'Outfitted for convoy defense along contested highways, the Bastion surrounds its circular hull with a ring of two rotating hexagonal shield plates modeled on Pion armor and twin alternating forward cannons. Its orbiting hexagons intercept and deflect incoming rounds while shielding nearby support units behind it. Angled fire or rapid streams between shield passes bring its hull down reliably.'
};

const ROLE_LABELS = {
  swarmer: 'Flanking Swarmer',
  ranged: 'Ranged Skirmisher',
  heavy: 'Armored Rammer',
  artillery: 'Heavy Artillery',
  sniper: 'Stealth Sniper',
  suppressor: 'Rapid Suppressor',
  operative: 'Squad Infantry',
  phantom: 'Stealth Charger',
  auto_hex: 'Auto-Turret Rammer',
  sapper: 'Barricade Engineer',
  taskmaster: 'Drone Commander',
  rusher: 'Thruster Skirmisher',
  mender: 'Field Repair',
  lurker: 'Stealth Ambush',
  hornet: 'Swarm Carrier',
  basher: 'Frontline Rammer',
  tri_blade: 'Heavy Swarmer',
  cluster: 'Splitting Crusher',
  debris: 'Splitting Shard',
  fragment: 'High-Speed Fragment',
  heavy_gunner: 'Heavy Gunner',
  flakker: 'Close-Range Scatter',
  demolisher: 'Hybrid Siege Tank',
  crossfire: 'Auto-Quad Spinner',
  bastion: 'Shielded Escort',
  boss_guardian: 'Boss · Drone Carrier',
  boss_summoner: 'Boss · Drone Carrier',
  boss_sorcerer: 'Boss · Drone Carrier',
  boss_enchantress: 'Boss · Drone Carrier',
  boss_exorcistor: 'Boss · Heavy Drone Carrier',
  boss_defender: 'Boss · Trap Fortress',
  boss_fallen_booster: 'Boss · Thruster Rammer',
  boss_fallen_overlord: 'Boss · Heavy Drone Carrier',
  boss_hivemind: 'Boss · Swarm Carrier',
  boss_alpha: 'Boss · Assault Carrier',
  boss_beta: 'Boss · Thruster Gunner',
  boss_mirage: 'Boss · Stealth Sniper',
  boss_dreadnought: 'Boss · Vanguard Fortress',
  boss_ares: 'Boss · Siege Juggernaut'
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateUnknownEnemySvg(size = 96) {
  const center = size / 2;
  const radius = size * 0.22;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display: block; margin: auto; overflow: visible;">
    <circle cx="${center}" cy="${center}" r="${radius}" fill="#262b36" stroke="#11151d" stroke-width="3"/>
  </svg>`;
}

function getEnemyRecords() {
  return Object.entries(CONFIG.ENEMIES || {})
    .map(([key, config]) => ({ key, config }))
    .sort((a, b) => (a.config.minWave || 1) - (b.config.minWave || 1) || a.config.name.localeCompare(b.config.name));
}

export class EnemyGlossaryController {
  constructor(ui) {
    this.ui = ui;
    this.modal = document.getElementById('enemy-glossary-modal');
    this.body = document.getElementById('glossary-body');
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.catalogPane = document.getElementById('glossary-content-scroll');
    this.unifiedPlane = document.getElementById('glossary-unified-plane');
    this.sectionsWrap = document.getElementById('glossary-sections-wrap');
    this.search = document.getElementById('enemy-glossary-search');
    this.sortSelect = document.getElementById('enemy-glossary-sort');

    this.previewPane = document.getElementById('glossary-preview-pane');
    this.previewBackdrop = document.getElementById('glossary-preview-backdrop');
    this.slantedScrollbar = document.getElementById('glossary-slanted-scrollbar');
    this.slantedThumb = document.getElementById('glossary-slanted-thumb');
    this.previewStage = document.getElementById('glossary-preview-stage');
    this.previewCanvas = document.getElementById('glossary-preview-canvas');
    this.previewInfo = document.getElementById('glossary-preview-info');
    this.previewScroll = document.getElementById('glossary-preview-scroll');
    this.previewName = document.getElementById('glossary-preview-name');
    this.previewMeta = document.getElementById('glossary-preview-meta');
    this.previewDesc = document.getElementById('glossary-preview-desc');
    this.previewProgressWrap = document.getElementById('glossary-preview-progress-wrap');
    this.previewProgressFill = document.getElementById('glossary-preview-progress-fill');
    this.previewProgressLabel = document.getElementById('glossary-preview-progress-label');
    this.previewStats = document.getElementById('glossary-preview-stats');
    this.previewPerkWrap = document.getElementById('glossary-preview-perk');
    this.previewPerkKicker = document.getElementById('glossary-perk-kicker');
    this.previewPerkProgressText = document.getElementById('glossary-perk-progress-text');
    this.previewPerkTitle = document.getElementById('glossary-perk-title');
    this.previewPerkDesc = document.getElementById('glossary-perk-desc');
    this.previewPerkBarFill = document.getElementById('glossary-perk-bar-fill');
    this.previewStatus = document.getElementById('glossary-preview-status');
    this.milestoneLegend = document.getElementById('glossary-milestone-legend');

    this.ctx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;

    this.filter = 'all';
    this.sortMode = 'wave';
    this.searchTerm = '';
    this.selectedKey = null;
    this.lastPreviewKey = null;
    this.currentPreview = null;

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
    this.enemyAngle = 2.35;
    this.spinAngle = 0;

    this.dragScrollState = null;
    this.tabSwitchTimer = null;
    this.tabEnterTimer = null;

    this.cssWidth = 360;
    this.cssHeight = 280;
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

    this.sectionsWrap?.addEventListener('click', (event) => {
      const card = event.target.closest('[data-enemy-key]');
      if (!card) return;
      this.selectCard(card.dataset.enemyKey, { animate: true });
    });

    this.sectionsWrap?.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('[data-enemy-key]');
      if (!card) return;
      event.preventDefault();
      this.selectCard(card.dataset.enemyKey, { animate: true });
    });

    this.search?.addEventListener('input', () => {
      this.searchTerm = this.search.value.trim().toLowerCase();
      this.render({ animatePreview: false });
    });

    if (this.sortSelect) {
      this.customSortSelect = enhanceCustomSelect(this.sortSelect);
      this.sortSelect.addEventListener('change', () => {
        this.sortMode = this.sortSelect.value || 'wave';
        this.render({ animatePreview: false });
      });
    }

    this.modal?.querySelectorAll('[data-enemy-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        this.switchFilterTab(button.dataset.enemyFilter || 'all');
      });
    });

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

  setOpen(isOpen) {
    this.isOpen = Boolean(isOpen);
    if (this.isOpen) {
      this.hasPointer = false;
      this.targetNx = 0;
      this.targetNy = 0;
      this.lastTime = performance.now();
      this.render({ animatePreview: false });
      this.resizeCanvas();
      this.syncSlantGeometry();
      this.syncScrollPivot();
      this.syncSlantedScrollbar();
      requestAnimationFrame(() => {
        this.resizeCanvas();
        this.syncSlantGeometry();
        this.syncScrollPivot();
        this.syncSlantedScrollbar();
        this.drawPreviewEnemy();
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
      [this.catalogPane, this.previewStage, this.previewInfo].forEach((el) => {
        el?.classList.remove(...transitionClasses);
      });
      this.stopLoop();
    }
  }

  open() {
    this.ui.openModal(this.modal);
    this.setOpen(true);
  }

  close() {
    this.setOpen(false);
    if (!this.ui?.isGameActive?.()) {
      this.ui?.mainMenu?.onShow();
    }
    this.ui.closeModal(this.modal);
  }

  switchFilterTab(nextFilter) {
    if (!GLOSSARY_TAB_ORDER.includes(nextFilter)) return;
    if (this.filter === nextFilter && !this.tabSwitchTimer) return;

    const oldIdx = GLOSSARY_TAB_ORDER.indexOf(this.filter);
    const newIdx = GLOSSARY_TAB_ORDER.indexOf(nextFilter);
    const dir = newIdx >= oldIdx ? 1 : -1;

    if (this.tabSwitchTimer) {
      clearTimeout(this.tabSwitchTimer);
      this.tabSwitchTimer = null;
    }
    if (this.tabEnterTimer) {
      clearTimeout(this.tabEnterTimer);
      this.tabEnterTimer = null;
    }

    this.filter = nextFilter;

    this.modal?.querySelectorAll('[data-enemy-filter]').forEach((tab) => {
      const active = tab.dataset.enemyFilter === nextFilter;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    });

    const transitionTargets = [this.catalogPane, this.previewStage, this.previewInfo].filter(Boolean);
    const transitionClasses = [
      'is-tab-leaving-left',
      'is-tab-leaving-right',
      'is-tab-entering-left',
      'is-tab-entering-right'
    ];
    transitionTargets.forEach((el) => el.classList.remove(...transitionClasses));

    if (this.reducedMotion || !this.isOpen || !this.catalogPane) {
      if (this.catalogPane) this.catalogPane.scrollTop = 0;
      this.render({ animatePreview: false });
      return;
    }

    const leaveClass = dir > 0 ? 'is-tab-leaving-left' : 'is-tab-leaving-right';
    const enterClass = dir > 0 ? 'is-tab-entering-right' : 'is-tab-entering-left';

    void this.catalogPane.offsetWidth;
    transitionTargets.forEach((el) => el.classList.add(leaveClass));

    this.tabSwitchTimer = setTimeout(() => {
      this.tabSwitchTimer = null;
      transitionTargets.forEach((el) => el.classList.remove(...transitionClasses));

      this.catalogPane.scrollTop = 0;
      this.render({ animatePreview: false });
      this.previewStage?.classList.remove('is-switching');

      void this.catalogPane.offsetWidth;
      transitionTargets.forEach((el) => el.classList.add(enterClass));

      this.tabEnterTimer = setTimeout(() => {
        this.tabEnterTimer = null;
        transitionTargets.forEach((el) => el.classList.remove(enterClass));
      }, 280);
    }, 95);
  }

  selectCard(key, { animate = true } = {}) {
    if (!key) return;
    this.selectedKey = key;
    this.sectionsWrap?.querySelectorAll('[data-enemy-key]').forEach((el) => {
      el.classList.toggle('is-preview-active', el.dataset.enemyKey === key);
    });
    this.updatePreview({ animate });
  }

  resizeCanvas() {
    if (!this.previewCanvas || !this.previewStage) return;
    const canvasRect = this.previewCanvas.getBoundingClientRect();
    const cssW = Math.max(80, Math.round(this.previewCanvas.clientWidth || canvasRect.width || this.previewStage.clientWidth || 320));
    const cssH = Math.max(80, Math.round(this.previewCanvas.clientHeight || canvasRect.height || this.previewStage.clientHeight || 240));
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
  }

  sortRecords(records, kills) {
    const list = [...records];
    if (this.sortMode === 'name') {
      list.sort((a, b) => {
        const aSighted = (kills[a.key] || 0) >= GLOSSARY_MILESTONES.SIGHTED;
        const bSighted = (kills[b.key] || 0) >= GLOSSARY_MILESTONES.SIGHTED;
        if (aSighted !== bSighted) return aSighted ? -1 : 1;
        if (!aSighted && !bSighted) return (a.config.minWave || 1) - (b.config.minWave || 1);
        return a.config.name.localeCompare(b.config.name);
      });
    } else if (this.sortMode === 'kills') {
      list.sort((a, b) => (kills[b.key] || 0) - (kills[a.key] || 0) || (a.config.minWave || 1) - (b.config.minWave || 1));
    } else {
      list.sort((a, b) => (a.config.minWave || 1) - (b.config.minWave || 1) || a.config.name.localeCompare(b.config.name));
    }
    return list;
  }

  render({ animatePreview = false } = {}) {
    if (!this.sectionsWrap) return;

    const records = getEnemyRecords();
    const kills = this.ui.storage?.data?.enemyKills || {};

    let sightedCount = 0;
    let masteredCount = 0;
    records.forEach(({ key }) => {
      const state = getEnemyResearchState(key, kills[key] || 0);
      if (state.sighted) sightedCount++;
      if (state.mastered) masteredCount++;
    });

    const countEl = document.getElementById('enemy-glossary-count');
    if (countEl) countEl.textContent = `${sightedCount} / ${records.length}`;
    if (this.milestoneLegend) {
      this.milestoneLegend.textContent = masteredCount > 0
        ? `1 SIGHTED · 5 IDENTIFIED · 10–100 MASTERED · ${masteredCount}/${records.length} MASTERED`
        : '1 SIGHTED · 5 IDENTIFIED · 10–100 MASTERED';
    }

    const filtered = this.sortRecords(
      records.filter(({ key, config }) => {
        const classKey = (config.enemyClass || 'Standard').toLowerCase();
        const matchesClass = this.filter === 'all' || classKey === this.filter;
        const research = getEnemyResearchState(key, kills[key] || 0);
        const matchesSearch = !this.searchTerm || (research.sighted && config.name.toLowerCase().includes(this.searchTerm));
        return matchesClass && matchesSearch;
      }),
      kills
    );

    if (!filtered.some(({ key }) => key === this.selectedKey)) {
      this.selectedKey = filtered[0]?.key || null;
    }

    if (filtered.length === 0) {
      this.sectionsWrap.innerHTML = `
        <div class="falo-shop-section" style="--section-idx: 1;">
          <div class="falo-shop-empty-state">NO CONTACTS MATCH THIS SEARCH.</div>
        </div>
      `;
    } else {
      const grouped = new Map();
      filtered.forEach((record) => {
        const cls = record.config.enemyClass || 'Standard';
        if (!grouped.has(cls)) grouped.set(cls, []);
        grouped.get(cls).push(record);
      });

      const classEntries = Array.from(grouped.entries()).sort((a, b) => {
        const orderA = CLASS_META[a[0]]?.order ?? 99;
        const orderB = CLASS_META[b[0]]?.order ?? 99;
        return orderA - orderB;
      });

      let sectionIdx = 1;
      this.sectionsWrap.innerHTML = classEntries.map(([cls, items]) => {
        const meta = CLASS_META[cls] || { title: `${cls.toUpperCase()} CLASS`, color: '#0284c7' };
        let identifiedInSection = 0;
        let masteredInSection = 0;
        items.forEach(({ key }) => {
          const state = getEnemyResearchState(key, kills[key] || 0);
          if (state.identified) identifiedInSection++;
          if (state.mastered) masteredInSection++;
        });

        const cardsHtml = items.map(({ key, config }) => {
          const count = kills[key] || 0;
          const research = getEnemyResearchState(key, count);
          const isSelected = key === this.selectedKey;
          const title = research.sighted ? config.name : 'Unknown Contact';
          const tagText = research.sighted ? `Wave ${config.minWave || 1}` : 'Locked';
          const tagColor = research.sighted ? meta.color : '#64748b';

          let cardClass = 'is-undiscovered';
          let artClass = 'is-unknown';
          let artHtml = generateUnknownEnemySvg(96);
          let statusHtml = '';
          let ariaStatus = `0 of ${research.sightedKills} kills to sight`;

          if (research.stage === 'mastered') {
            cardClass = 'is-unlocked is-mastered';
            artClass = '';
            artHtml = generateEnemySvg(key, 96);
            statusHtml = `<span class="falo-card-status-label is-mastered">MASTERED</span>
              <span class="glossary-card-kills">${count.toLocaleString()} KILLS · ${escapeHtml(research.reward.perkSummary)}</span>`;
            ariaStatus = `Mastered, ${count} kills, ${research.reward.perkLabel}`;
          } else if (research.stage === 'identified') {
            cardClass = 'is-unlocked';
            artClass = '';
            artHtml = generateEnemySvg(key, 96);
            statusHtml = `<div class="glossary-card-progress-wrap">
              <span class="glossary-card-progress-bar is-mastery"><span style="width: ${research.progressPct}%"></span></span>
              <span class="falo-card-status-label is-unlocked">${count}/${research.masteryKills}</span>
            </div>`;
            ariaStatus = `Identified, ${count} of ${research.masteryKills} kills to master`;
          } else if (research.stage === 'sighted') {
            cardClass = 'is-sighted';
            artClass = 'is-silhouette';
            artHtml = generateEnemySvg(key, 96, { silhouette: true });
            statusHtml = `<div class="glossary-card-progress-wrap">
              <span class="glossary-card-progress-bar is-sighted"><span style="width: ${research.progressPct}%"></span></span>
              <span class="falo-card-status-label is-sighted">SIGHTED ${count}/${research.identifiedKills}</span>
            </div>`;
            ariaStatus = `Sighted, ${count} of ${research.identifiedKills} kills to identify`;
          } else {
            statusHtml = `<div class="glossary-card-progress-wrap">
              <span class="glossary-card-progress-bar"><span style="width: 0%"></span></span>
              <span class="falo-card-status-label is-price">0/${research.sightedKills} KILL</span>
            </div>`;
          }

          return `
            <div
              class="falo-card falo-shop-tilt-card ${cardClass} ${isSelected ? 'is-preview-active' : ''}"
              tabindex="0"
              role="button"
              data-enemy-key="${escapeHtml(key)}"
              aria-label="${escapeHtml(title)}, ${escapeHtml(ariaStatus)}"
            >
              <div class="falo-card-preview-stage">
                <div class="glossary-card-art ${artClass}">
                  ${artHtml}
                </div>
              </div>
              <div class="falo-card-footer">
                <div class="falo-card-details-row">
                  <span class="falo-card-title">${escapeHtml(title)}</span>
                  <span class="falo-card-rarity-label" style="color: ${tagColor}; font-weight: 900;">${escapeHtml(tagText)}</span>
                </div>
                <div class="falo-card-status-row glossary-card-status-row">
                  ${statusHtml}
                </div>
              </div>
            </div>
          `;
        }).join('');

        const sectionProgress = masteredInSection > 0
          ? `${identifiedInSection} / ${items.length} IDENTIFIED · ${masteredInSection} MASTERED`
          : `${identifiedInSection} / ${items.length} IDENTIFIED`;

        return `
          <div class="falo-shop-section" style="--section-idx: ${sectionIdx++};">
            <div class="falo-section-header">
              <div class="falo-section-title-wrap">
                <div class="falo-section-title">${escapeHtml(meta.title)}</div>
                <div class="falo-ends-in-tag">${escapeHtml(sectionProgress)}</div>
              </div>
            </div>
            <div class="falo-items-grid">${cardsHtml}</div>
          </div>
        `;
      }).join('');
    }

    this.updatePreview({ animate: animatePreview });

    this.syncSlantGeometry();
    this.syncScrollPivot();
    this.syncSlantedScrollbar();
    requestAnimationFrame(() => {
      this.syncSlantGeometry();
      this.syncScrollPivot();
      this.syncSlantedScrollbar();
    });
  }

  updatePreview({ animate = false } = {}) {
    const records = getEnemyRecords();
    const kills = this.ui.storage?.data?.enemyKills || {};
    const selected = records.find(({ key }) => key === this.selectedKey) || null;

    if (!selected) {
      this.currentPreview = null;
      this.lastPreviewKey = null;
      if (this.previewName) this.previewName.textContent = 'No Contact Selected';
      if (this.previewMeta) this.previewMeta.textContent = 'Try clearing your search or switching class tabs';
      if (this.previewDesc) this.previewDesc.textContent = '';
      this.previewProgressWrap?.classList.add('hidden');
      this.previewPerkWrap?.classList.add('hidden');
      this.previewStage?.classList.remove('is-mastered');
      if (this.previewStats) {
        this.previewStats.innerHTML = '';
        this.previewStats.classList.add('hidden');
      }
      if (this.previewStatus) {
        this.previewStatus.className = 'falo-card-action-btn shop-preview-action-btn disabled glossary-preview-status';
        this.previewStatus.textContent = 'NO MATCHES';
      }
      if (this.ctx && this.previewCanvas) {
        this.ctx.setTransform(this.dpr || 1, 0, 0, this.dpr || 1, 0, 0);
        this.ctx.clearRect(0, 0, this.cssWidth || 360, this.cssHeight || 280);
      }
      return;
    }

    const { key, config } = selected;
    const count = kills[key] || 0;
    const research = getEnemyResearchState(key, count);
    const isNewKey = this.lastPreviewKey !== key;
    this.lastPreviewKey = key;
    if (isNewKey && this.previewScroll) {
      this.previewScroll.scrollTop = 0;
    }
    this.currentPreview = { key, config, research, count };
    this.previewStage?.classList.toggle('is-mastered', Boolean(research.mastered));

    if (research.stage === 'unknown') {
      if (this.previewName) this.previewName.textContent = 'Unknown Contact';
      if (this.previewMeta) this.previewMeta.textContent = 'Unlogged Contact · 0 / 1 Kill';
      if (this.previewDesc) {
        this.previewDesc.textContent = 'Destroy 1 unit of this type to record its silhouette, callsign, and wave appearance.';
      }
      if (this.previewProgressWrap) {
        this.previewProgressWrap.classList.remove('hidden');
        this.previewProgressWrap.classList.remove('is-sighted');
        if (this.previewProgressFill) this.previewProgressFill.style.width = '0%';
        if (this.previewProgressLabel) {
          this.previewProgressLabel.textContent = `0 / ${research.sightedKills} KILL TO SIGHT`;
        }
      }
      if (this.previewStats) {
        this.previewStats.innerHTML = '';
        this.previewStats.classList.add('hidden');
      }
      this.previewPerkWrap?.classList.add('hidden');
      if (this.previewStatus) {
        this.previewStatus.className = 'falo-card-action-btn shop-preview-action-btn disabled glossary-preview-status';
        this.previewStatus.textContent = 'NEED 1 KILL TO SIGHT';
      }
    } else if (research.stage === 'sighted') {
      const remaining = research.remainingToNext;
      if (this.previewName) this.previewName.textContent = config.name;
      if (this.previewMeta) {
        const wavePrefix = config.isBoss ? 'Designated Wave' : 'First Wave';
        this.previewMeta.textContent = `${config.enemyClass || 'Standard'} Class · ${wavePrefix} ${config.minWave || 1} · ${count} Kill${count === 1 ? '' : 's'}`;
      }
      if (this.previewDesc) {
        this.previewDesc.textContent = `Silhouette and wave sighting logged. Destroy ${remaining} more unit${remaining === 1 ? '' : 's'} to identify full stats and behavior.`;
      }
      if (this.previewProgressWrap) {
        this.previewProgressWrap.classList.remove('hidden');
        this.previewProgressWrap.classList.add('is-sighted');
        if (this.previewProgressFill) this.previewProgressFill.style.width = `${research.progressPct}%`;
        if (this.previewProgressLabel) {
          this.previewProgressLabel.textContent = `SIGHTED · ${count} / ${research.identifiedKills} KILLS TO IDENTIFY`;
        }
      }
      if (this.previewStats) {
        this.previewStats.innerHTML = '';
        this.previewStats.classList.add('hidden');
      }
      this.previewPerkWrap?.classList.add('hidden');
      if (this.previewStatus) {
        this.previewStatus.className = 'falo-card-action-btn shop-preview-action-btn is-sighted glossary-preview-status';
        this.previewStatus.textContent = `SIGHTED · ${remaining} TO IDENTIFY`;
      }
    } else {
      const roleKey = config.ai?.role || 'unknown';
      const roleText = ROLE_LABELS[roleKey] || roleKey;
      const desc = config.desc || ENEMY_DESCRIPTIONS[key] || `${config.enemyClass || 'Standard'} hostile unit.`;
      const { reward, masteryKills, mastered, progressPct, remainingToNext } = research;

      if (this.previewName) this.previewName.textContent = config.name;
      if (this.previewMeta) {
        const wavePrefix = config.isBoss ? 'Designated Wave' : 'First Wave';
        this.previewMeta.textContent = `${config.enemyClass || 'Standard'} Class · ${wavePrefix} ${config.minWave || 1} · ${count.toLocaleString()} Kills`;
      }
      if (this.previewDesc) this.previewDesc.textContent = desc;
      this.previewProgressWrap?.classList.add('hidden');

      if (this.previewStats) {
        const stat = (label, value) =>
          `<div class="enemy-glossary-stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
        this.previewStats.classList.remove('hidden');
        this.previewStats.innerHTML = [
          stat('HULL', config.hp ?? '—'),
          stat('CONTACT DMG', config.damage ?? '—'),
          stat('BOUNTY XP', config.xp ?? '—'),
          stat('SPEED', config.speedMultiplier != null ? `${Math.round(config.speedMultiplier * 100)}%` : '—'),
          stat('ARMOR SIZE', config.radiusMultiplier != null ? `${Math.round(config.radiusMultiplier * 100)}%` : '—'),
          stat('COMBAT ROLE', roleText)
        ].join('');
      }

      if (this.previewPerkWrap) {
        this.previewPerkWrap.classList.remove('hidden');
        this.previewPerkWrap.classList.toggle('is-mastered', mastered);
        if (this.previewPerkKicker) {
          this.previewPerkKicker.textContent = mastered ? 'MASTERED PERK ACTIVE' : 'MASTERY PERK';
        }
        if (this.previewPerkProgressText) {
          this.previewPerkProgressText.textContent = mastered
            ? `${masteryKills} / ${masteryKills} KILLS`
            : `${count} / ${masteryKills} KILLS`;
        }
        if (this.previewPerkTitle) this.previewPerkTitle.textContent = reward.perkLabel;
        if (this.previewPerkDesc) this.previewPerkDesc.textContent = reward.perkDesc;
        if (this.previewPerkBarFill) this.previewPerkBarFill.style.width = `${progressPct}%`;
      }

      if (this.previewStatus) {
        if (mastered) {
          this.previewStatus.className = 'falo-card-action-btn shop-preview-action-btn is-mastered glossary-preview-status';
          this.previewStatus.textContent = `MASTERED · ${reward.perkSummary.toUpperCase()}`;
        } else {
          this.previewStatus.className = 'falo-card-action-btn shop-preview-action-btn unlocked glossary-preview-status';
          this.previewStatus.textContent = `IDENTIFIED · ${remainingToNext} TO MASTER`;
        }
      }
    }

    this.resizeCanvas();
    this.drawPreviewEnemy();

    if (animate && isNewKey && !this.reducedMotion && this.previewStage) {
      this.previewStage.classList.remove('is-switching');
      void this.previewStage.offsetWidth;
      this.previewStage.classList.add('is-switching');
    }
  }

  computeEnemyLayout(w, h, cfg) {
    const cx = w * 0.52;
    const cy = h * 0.5;
    const baseUnitR = CONFIG.PLAYER?.baseRadius || 25;
    const bodyMult = cfg.radiusMultiplier || 1.0;
    let maxUnitExtent = bodyMult;

    const armorLayers = Array.isArray(cfg.outerArmor)
      ? cfg.outerArmor
      : (cfg.outerArmor ? [cfg.outerArmor] : []);

    for (let i = 0; i < armorLayers.length; i++) {
      maxUnitExtent = Math.max(maxUnitExtent, bodyMult * (armorLayers[i].radiusMultiplier || 1.4));
    }

    const glossaryOrbitShields = getAllOrbitShields(cfg);
    for (let i = 0; i < glossaryOrbitShields.length; i++) {
      const s = glossaryOrbitShields[i];
      const turretExtra = s.turret ? ((s.turret.length || 12) * bodyMult) / baseUnitR : 0;
      const shieldExtent = bodyMult * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50));
      maxUnitExtent = Math.max(maxUnitExtent, shieldExtent, bodyMult * (s.ringRadiusMultiplier ?? 1.88) + turretExtra * 0.45);
    }
    if (Array.isArray(cfg.customParts)) {
      for (let i = 0; i < cfg.customParts.length; i++) {
        const p = cfg.customParts[i];
        if (!p) continue;
        const reachUnit = ((Math.hypot(p.offsetX || 0, p.offsetY || 0) + (p.radius || 15)) * bodyMult) / baseUnitR;
        maxUnitExtent = Math.max(maxUnitExtent, reachUnit);
      }
    }

    if (cfg.turrets && cfg.turrets.length > 0) {
      cfg.turrets.forEach((turret) => {
        const bxUnit = ((turret.xOffset || 0) * bodyMult) / baseUnitR;
        const mountRUnit = turret.isAutoTurret ? (((turret.mountRadius || 4) * bodyMult) / baseUnitR) : 0;
        const lenUnit = Math.max((((turret.barrelXOffset || 0) + (turret.length || 48)) * bodyMult) / baseUnitR, mountRUnit);
        const yUnit = Math.abs((turret.yOffset || 0) * bodyMult) / baseUnitR;
        const halfWidthUnit = Math.max(
          (Math.max(turret.width || 20, turret.frontWidth || turret.width || 20) * bodyMult) / (2 * baseUnitR),
          mountRUnit
        );
        const reach = Math.hypot(bxUnit + lenUnit, yUnit + halfWidthUnit);
        maxUnitExtent = Math.max(maxUnitExtent, reach);
      });
    }

    const strokePad = 6;
    const padX = Math.max(18, Math.min(w, h) * 0.12) + strokePad;
    const padY = Math.max(18, Math.min(w, h) * 0.13) + strokePad;
    const safeRadius = Math.max(
      14,
      Math.min(cx - padX - 6, w - cx - padX, cy - padY, h - cy - padY - 7)
    );
    const maxBase = Math.min(w, h) * 0.25;
    const fittedBase = safeRadius / Math.max(0.5, maxUnitExtent * 1.04 + 0.12);
    const baseRadius = Math.max(2, Math.min(fittedBase, maxBase));

    return { cx, cy, baseRadius, baseUnitR };
  }

  drawPreviewEnemy() {
    if (!this.ctx || !this.previewCanvas || !this.currentPreview) return;

    const { config: cfg, research } = this.currentPreview;
    const stage = research?.stage || 'unknown';
    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const w = this.cssWidth || 360;
    const h = this.cssHeight || 280;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (stage === 'unknown') {
      const { cx, cy, baseRadius } = this.computeEnemyLayout(w, h, { radiusMultiplier: 1.0 });
      const strokeWidth = Math.max(3.2, Math.round(baseRadius * 0.085));
      ctx.translate(cx, cy);
      if ('filter' in ctx) {
        ctx.filter = 'blur(3.5px)';
      }
      ctx.globalAlpha = 0.85;
      drawPreviewPolygon(
        ctx,
        0,
        0,
        baseRadius,
        0,
        0,
        '#252a34',
        '#10141b',
        strokeWidth
      );
      ctx.restore();
      return;
    }

    const isSilhouette = stage === 'sighted';
    const { cx, cy, baseRadius, baseUnitR } = this.computeEnemyLayout(w, h, cfg);
    const bodyMult = cfg.radiusMultiplier || 1.0;
    const bodyRadius = baseRadius * bodyMult;
    const sizeScale = bodyRadius / baseUnitR;
    const strokeWidth = Math.max(3.2, Math.round(baseRadius * 0.085));

    const fillColor = isSilhouette ? '#252a34' : (cfg.color || '#f14e54');
    const strokeColor = isSilhouette ? '#10141b' : (cfg.stroke || '#b82a30');
    const turretFill = isSilhouette ? '#1d222b' : '#999999';
    const turretStroke = isSilhouette ? '#0e1118' : '#666666';

    ctx.translate(cx, cy);

    if (cfg.enemyClass === 'Infantry') {
      const infantryRadius = Math.min(bodyRadius * 1.18, Math.min(w, h) * 0.125);
      const infStrokeW = Math.max(2.4, infantryRadius * 0.19);
      drawInfantryUnit(ctx, 0, 0, infantryRadius, this.enemyAngle, fillColor, strokeColor, {
        isSilhouette,
        strokeWidth: infStrokeW,
        handStrokeWidth: infStrokeW,
        footStrokeWidth: infStrokeW,
        walkPhase: this.swayTime * 4.2
      });
      ctx.restore();
      return;
    }

    const armorLayers = Array.isArray(cfg.outerArmor)
      ? cfg.outerArmor
      : (cfg.outerArmor ? [cfg.outerArmor] : []);

    const previewOrbitShields = getAllOrbitShields(cfg);
    for (let i = 0; i < previewOrbitShields.length; i++) {
      const shield = previewOrbitShields[i];
      if (!shield || shield.showRing === false) continue;
      const ringRadius = bodyRadius * (shield.ringRadiusMultiplier ?? 1.88);
      const ringThickness = Math.max(2, bodyRadius * (shield.ringThicknessMultiplier ?? 0.22));
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = isSilhouette ? '#181c24' : (shield.ringColor || '#343444');
      ctx.lineWidth = ringThickness;
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < armorLayers.length; i++) {
      const layer = armorLayers[i];
      const outerRadius = bodyRadius * (layer.radiusMultiplier || 1.4);
      const innerRadius = layer.innerRadiusMultiplier ? bodyRadius * layer.innerRadiusMultiplier : 0;
      const layerAngle = (layer.initialAngle || 0) + this.spinAngle * ((layer.spinSpeed ?? 1.0) / 2);
      drawPreviewPolygon(
        ctx,
        0,
        0,
        outerRadius,
        layer.sides ?? 6,
        layerAngle,
        isSilhouette ? '#181c24' : (layer.color || '#2b1e24'),
        isSilhouette ? '#0d1016' : (layer.stroke || '#150a0e'),
        strokeWidth,
        innerRadius,
        layer.shape || null
      );
    }

    const customPartsList = Array.isArray(cfg.customParts) ? cfg.customParts : [];
    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) <= 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], sizeScale, this.enemyAngle, fillColor, strokeColor, strokeWidth * 0.85, { spinTime: this.swayTime });
      }
    }

    const drawPreviewTurret = (turret) => {
      const mountAngle = this.enemyAngle + (turret.angleOffset || 0);
      const backWidth = (turret.width || 20) * sizeScale;
      const frontWidth = (turret.frontWidth || turret.width || 20) * sizeScale;
      const halfBack = backWidth / 2;
      const halfFront = frontWidth / 2;
      const tLen = (turret.length || 48) * sizeScale;

      if (turret.isAutoTurret) {
        const xOff = (turret.xOffset || 0) * sizeScale;
        const yOff = (turret.yOffset || 0) * sizeScale;
        const mx = Math.cos(mountAngle) * xOff - Math.sin(mountAngle) * yOff;
        const my = Math.sin(mountAngle) * xOff + Math.cos(mountAngle) * yOff;
        let aimAngle = mountAngle;

        if (turret.autoSpinSpeed) {
          aimAngle = mountAngle + this.swayTime * turret.autoSpinSpeed;
        } else if (this.hasPointer && this.previewCanvas) {
          const rect = this.previewCanvas.getBoundingClientRect();
          const worldX = rect.left + cx + mx;
          const worldY = rect.top + cy + my;
          const rawAim = Math.atan2(this.mouseY - worldY, this.mouseX - worldX);
          const fovHalf = (((turret.autoFov ?? 200) * Math.PI) / 180) * 0.5;
          const relAim = Math.atan2(Math.sin(rawAim - mountAngle), Math.cos(rawAim - mountAngle));
          aimAngle = mountAngle + Math.max(-fovHalf, Math.min(fovHalf, relAim));
        }

        const barrelXOff = (turret.barrelXOffset || 0) * sizeScale;
        const barrelYOff = (turret.barrelYOffset || 0) * sizeScale;
        const aFill = isSilhouette ? turretFill : (turret.fillColor || turretFill);
        const aStroke = isSilhouette ? turretStroke : (turret.strokeColor || turretStroke);
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(aimAngle);
        ctx.fillStyle = aFill;
        ctx.strokeStyle = aStroke;
        ctx.lineWidth = strokeWidth * 0.9;
        ctx.beginPath();
        ctx.moveTo(barrelXOff, barrelYOff - halfBack);
        ctx.lineTo(barrelXOff + tLen, barrelYOff - halfFront);
        ctx.lineTo(barrelXOff + tLen, barrelYOff + halfFront);
        ctx.lineTo(barrelXOff, barrelYOff + halfBack);
        ctx.closePath();
        ctx.fill();
        ctx.lineJoin = turret.lineJoin || 'round';
        ctx.stroke();
        ctx.restore();

        if (!turret.hideMount) {
          const mountR = (turret.mountRadius || 4) * sizeScale;
          drawPreviewPolygon(ctx, mx, my, mountR, 0, 0, aFill, aStroke, strokeWidth * 0.9);
        }
        return;
      }

      ctx.save();
      ctx.rotate(mountAngle);

      const bx = (turret.xOffset || 0) * sizeScale;
      const tY = (turret.yOffset || 0) * sizeScale;

      ctx.fillStyle = isSilhouette ? turretFill : (turret.fillColor || turretFill);
      ctx.strokeStyle = isSilhouette ? turretStroke : (turret.strokeColor || turretStroke);
      ctx.lineWidth = strokeWidth * 0.9;

      ctx.beginPath();
      ctx.moveTo(bx, tY - halfBack);
      ctx.lineTo(bx + tLen, tY - halfFront);
      ctx.lineTo(bx + tLen, tY + halfFront);
      ctx.lineTo(bx, tY + halfBack);
      ctx.closePath();
      ctx.fill();
      ctx.lineJoin = turret.lineJoin || 'round';
      ctx.stroke();

      ctx.restore();
    };

    getTankRenderParts(cfg, cfg.turrets).forEach((part) => {
      if (part.type === 'body') {
        drawPreviewPolygon(
          ctx,
          0,
          0,
          bodyRadius,
          cfg.sides || 0,
          this.enemyAngle + (cfg.bodyAngleOffset || 0),
          fillColor,
          strokeColor,
          strokeWidth,
          0,
          cfg.bodyShape || null,
          cfg.bodyStretchX || 1,
          cfg.bodyStretchY || 1
        );
        if (cfg.bodyEmblem && !isSilhouette) {
          drawPreviewBodyEmblem(
            ctx,
            0,
            0,
            bodyRadius,
            this.enemyAngle + (cfg.bodyAngleOffset || 0),
            cfg.bodyEmblem,
            strokeWidth * 0.85
          );
        }
      } else {
        drawPreviewTurret(part.turret);
      }
    });

    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) > 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], sizeScale, this.enemyAngle, fillColor, strokeColor, strokeWidth * 0.85, { spinTime: this.swayTime });
      }
    }

    for (let sIdx = 0; sIdx < previewOrbitShields.length; sIdx++) {
      const shield = previewOrbitShields[sIdx];
      if (!shield) continue;
      const shieldTime = this.swayTime * 1.1;
      const shieldNodes = getOrbitShieldNodes({ orbitShield: shield }, 0, 0, bodyRadius, shieldTime);
      for (let i = 0; i < shieldNodes.length; i++) {
        const n = shieldNodes[i];
        drawPreviewPolygon(
          ctx,
          n.x,
          n.y,
          n.radius,
          n.sides ?? 6,
          n.angle || 0,
          isSilhouette ? '#1f242e' : (n.color || '#5c5c64'),
          isSilhouette ? '#0d1016' : (n.stroke || '#343444'),
          strokeWidth * 0.85
        );

        if (shield.turret) {
          const st = shield.turret;
          let stAim = n.orbitAngle;
          if (this.hasPointer && this.previewCanvas) {
            const rect = this.previewCanvas.getBoundingClientRect();
            const worldX = rect.left + cx + n.x;
            const worldY = rect.top + cy + n.y;
            stAim = Math.atan2(this.mouseY - worldY, this.mouseX - worldX);
          }
          const stBackW = (st.width || 5.5) * sizeScale;
          const stFrontW = (st.frontWidth || st.width || 5.5) * sizeScale;
          const stLen = (st.length || 12) * sizeScale;
          const stMountR = (st.mountRadius || 5.5) * sizeScale;

          const stFill = isSilhouette ? turretFill : (st.fillColor || turretFill);
          const stStroke = isSilhouette ? turretStroke : (st.strokeColor || turretStroke);

          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.rotate(stAim);
          ctx.fillStyle = stFill;
          ctx.strokeStyle = stStroke;
          ctx.lineWidth = strokeWidth * 0.78;
          ctx.beginPath();
          ctx.moveTo(0, -stBackW / 2);
          ctx.lineTo(stLen, -stFrontW / 2);
          ctx.lineTo(stLen, stFrontW / 2);
          ctx.lineTo(0, stBackW / 2);
          ctx.closePath();
          ctx.fill();
          ctx.lineJoin = 'round';
          ctx.stroke();
          ctx.restore();

          drawPreviewPolygon(ctx, n.x, n.y, stMountR, 0, 0, stFill, stStroke, strokeWidth * 0.78);
        }
      }
    }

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

    if (this.currentPreview) {
      const canvasW = Math.round(this.previewCanvas?.clientWidth || 0);
      const canvasH = Math.round(this.previewCanvas?.clientHeight || 0);
      if ((canvasW > 0 && canvasW !== this.cssWidth) || (canvasH > 0 && canvasH !== this.cssHeight)) {
        this.resizeCanvas();
      }
      if (this.previewCanvas) {
        const rect = this.previewCanvas.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.52;
        const cy = rect.top + rect.height * 0.5;
        const idleAngle = 2.35 + Math.sin(this.swayTime * (swayCfg.idleAimSpeed ?? 0.75)) * (swayCfg.idleAimAmplitude ?? 0.18);
        const targetAngle = this.hasPointer
          ? Math.atan2(this.mouseY - cy, this.mouseX - cx)
          : idleAngle;
        const diff = Math.atan2(Math.sin(targetAngle - this.enemyAngle), Math.cos(targetAngle - this.enemyAngle));
        this.enemyAngle += diff * (1 - Math.exp(-11 * dt));
      }
      this.drawPreviewEnemy();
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
