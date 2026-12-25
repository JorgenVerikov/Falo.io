/**
 * FALO SURVIVAL - REAL TANK RENDERER BARREL
 * Re-exports shared helpers and all individual tank renderers from ./realTanks/*.
 */

export {
  BLUEPRINT_PROPORTIONS,
  applyBodyShade,
  getCustomChassisModel,
  getRealTankMaxExtent,
  getCustomChassisMaxExtent,
  getTankTrackProfile,
  getTankExhaustProfile,
} from './realTanks/shared.js';

export { drawRealTankChassis, buildRealTankSvg } from './realTanks/tiger.js';
export { drawGustavChassis, buildGustavSvg } from './realTanks/gustav.js';
export { drawVickersChassis, buildVickersSvg } from './realTanks/vickers.js';
export { drawPanzer3Chassis, buildPanzer3Svg } from './realTanks/panzer3.js';
export { drawPz38tChassis, buildPz38tSvg } from './realTanks/pz38t.js';
export { drawHerrscherChassis, buildHerrscherSvg } from './realTanks/herrscher.js';
export { drawBt7Chassis, buildBt7Svg } from './realTanks/bt7.js';
export { drawM3StuartChassis, buildM3StuartSvg } from './realTanks/m3stuart.js';
export { drawHaGoChassis, buildHaGoSvg } from './realTanks/hago.js';
export { drawChiHaChassis, buildChiHaSvg } from './realTanks/chiha.js';
export { drawChiNuChassis, buildChiNuSvg } from './realTanks/chinu.js';
export { drawChiRiChassis, buildChiRiSvg } from './realTanks/chiri.js';
export { drawShermanChassis, buildShermanSvg } from './realTanks/sherman.js';
export { drawT34Chassis, buildT34Svg } from './realTanks/t34.js';
export { drawKv1Chassis, buildKv1Svg } from './realTanks/kv1.js';
export { drawPershingChassis, buildPershingSvg } from './realTanks/pershing.js';
export { drawT28Chassis, buildT28Svg } from './realTanks/t28.js';
export { drawIs2Chassis, buildIs2Svg } from './realTanks/is2.js';
export { drawCrusaderChassis, buildCrusaderSvg } from './realTanks/crusader.js';
export { drawCromwellChassis, buildCromwellSvg } from './realTanks/cromwell.js';
export { drawChurchillChassis, buildChurchillSvg } from './realTanks/churchill.js';
export { drawBlackPrinceChassis, buildBlackPrinceSvg } from './realTanks/blackprince.js';
export { drawOtherworldBlankChassis, buildOtherworldBlankHullSvgMarkup } from './realTanks/otherworldBlank.js';
export { decomposeOtherworldModelToParts } from './realTanks/decomposeToParts.js';
