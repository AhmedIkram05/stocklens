/**
 * Responsive
 *
 * Device-aware scaling helpers: scale, verticalScale, moderateScale and cap.
 */

import { Dimensions } from 'react-native';

/**
 * Base dimensions (iPhone X reference)
 */
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

/**
 * Tablet width threshold (768px)
 */
const TABLET_WIDTH_THRESHOLD = 768;

/**
 * Tablet scaling multiplier (0.45 for tablets, 1.0 for phones)
 */
const tabletMultiplier = (width: number) => (width >= TABLET_WIDTH_THRESHOLD ? 0.45 : 1);

/** Scale a base size proportionally to the current device width. */
export const scale = (size: number) => {
  const { width } = Dimensions.get('window');
  return Math.round((width / BASE_WIDTH) * tabletMultiplier(width) * size);
};

/** Scale a base size proportionally to the current device height. */
export const verticalScale = (size: number) => {
  const { height, width } = Dimensions.get('window');
  return Math.round((height / BASE_HEIGHT) * tabletMultiplier(width) * size);
};

/** Moderate scaling: interpolate between base size and full scale by `factor`. */
export const moderateScale = (size: number, factor = 0.5) =>
  Math.round(size + (scale(size) - size) * factor);

/** Clamp a value between optional `min` and `max` bounds. */
export const cap = (value: number, min?: number, max?: number) => {
  if (typeof min === 'number' && value < min) return min;
  if (typeof max === 'number' && value > max) return max;
  return value;
};

export default {
  scale,
  verticalScale,
  moderateScale,
  cap,
};
