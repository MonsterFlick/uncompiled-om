/**
 * uncompiled.om — Motion & OBS Overlay Physics Tokens v1.0
 */

export const STREAM_DURATION = {
  micro: 0.2,
  ui: 0.45,
  reveal: 0.8,
  ambientBreath: 5.5,
} as const;

export const STREAM_EASINGS = {
  ui: 'power3.out',
  reveal: 'expo.out',
  cinematic: 'power4.out',
  ambient: 'sine.inOut',
} as const;

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
