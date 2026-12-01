/**
 * Theme Tokens
 *
 * Non-color design tokens: spacing, sizes, radii, typography, shadows and breakpoints.
 */

import { TextStyle, ViewStyle } from 'react-native';
import { scale, moderateScale } from '../utils/responsive';

/**
 * spacing - Consistent spacing scale
 * Values scale proportionally based on device width
 */
export const spacing = {
  get xs() {
    return scale(4);
  },
  get sm() {
    return scale(8);
  },
  get md() {
    return scale(12);
  },
  get lg() {
    return scale(16);
  },
  get xl() {
    return scale(24);
  },
  get xxl() {
    return scale(32);
  },
};

/**
 * sizes - Common UI element dimensions
 *
 * Values use moderateScale() for balanced sizing across devices
 */
export const sizes = {
  get controlSm() {
    return Math.round(moderateScale(36));
  },
  get controlMd() {
    return Math.round(moderateScale(44));
  },
  get controlLg() {
    return Math.round(moderateScale(56));
  },
  get avatarSm() {
    return Math.round(scale(40));
  },
  get avatarMd() {
    return Math.round(scale(56));
  },
};

/**
 * radii - Border radius scale
 *
 * Values use moderateScale() with minimum thresholds for small devices
 */
export const radii = {
  get sm() {
    return Math.max(6, Math.round(moderateScale(8)));
  },
  get md() {
    return Math.max(8, Math.round(moderateScale(12)));
  },
  get lg() {
    return Math.max(12, Math.round(moderateScale(16)));
  },
  get xl() {
    return Math.max(16, Math.round(moderateScale(24)));
  },
  pill: 999,
};

/**
 * breakpoints - Device width breakpoints
 *
 * Used by useBreakpoint hook for responsive layouts
 *
 * Breakpoints:
 * - smallPhone (360px): Small Android devices (e.g., older budget phones)
 * - largePhone (414px): Large phones (e.g., iPhone Pro Max)
 * - tablet (768px): Tablets and iPad Mini
 *
 * Usage:
 * const { isTablet } = useBreakpoint(); // checks if width >= 768
 */
export const breakpoints = {
  smallPhone: 360,
  largePhone: 414,
  tablet: 768,
} as const;

/**
 * typography - Text style definitions
 *
 * All font sizes use moderateScale() for balanced text scaling
 *
 * Text Hierarchy:
 * - display (48px): Hero text, splash screens
 * - pageTitle (34px): Screen titles
 * - pageSubtitle (20px): Screen subtitles (italic)
 * - sectionTitle (22px): Section headings
 * - subtitle (18px): Card/component titles
 * - metric (32px): Large numbers, statistics
 * - metricSm (18px): Small metrics, inline numbers
 * - body (16px): Body text, paragraphs
 * - bodyStrong (16px): Emphasized body text
 * - caption (14px): Small text, descriptions
 * - captionStrong (14px): Emphasized captions
 * - button (16px): Button text
 * - overline (12px): Labels, tags (all caps with letter spacing)
 *
 * Usage:
 * ...typography.body, fontSize: typography.pageTitle.fontSize
 */
export const typography = {
  get display(): TextStyle {
    return { fontSize: moderateScale(48), fontWeight: '700' };
  },
  get pageTitle(): TextStyle {
    return { fontSize: moderateScale(34), fontWeight: '700' };
  },
  get pageSubtitle(): TextStyle {
    return {
      fontSize: moderateScale(20),
      fontStyle: 'italic',
      lineHeight: Math.round(moderateScale(26)),
    };
  },
  get sectionTitle(): TextStyle {
    return { fontSize: moderateScale(22), fontWeight: '700' };
  },
  get subtitle(): TextStyle {
    return { fontSize: moderateScale(18), fontWeight: '500' };
  },
  get metric(): TextStyle {
    return { fontSize: moderateScale(32), fontWeight: '700' };
  },
  get metricSm(): TextStyle {
    return { fontSize: moderateScale(18), fontWeight: '700' };
  },
  get body(): TextStyle {
    return { fontSize: moderateScale(16), fontWeight: '400' };
  },
  get bodyStrong(): TextStyle {
    return { fontSize: moderateScale(16), fontWeight: '600' };
  },
  get caption(): TextStyle {
    return { fontSize: moderateScale(14), fontWeight: '400' };
  },
  get captionStrong(): TextStyle {
    return { fontSize: moderateScale(14), fontWeight: '600' };
  },
  get button(): TextStyle {
    return { fontSize: moderateScale(16), fontWeight: '600' };
  },
  get overline(): TextStyle {
    return { fontSize: moderateScale(12), fontWeight: '500', letterSpacing: 1 };
  },
} satisfies Record<string, TextStyle>;

/**
 * shadows - Elevation system for depth
 * Platform-aware shadows (iOS uses shadow properties, Android uses elevation)
 */
export const shadows = {
  level1: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  level2: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
} satisfies Record<string, ViewStyle>;
