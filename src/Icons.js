import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export const Gear = ({ size = 32, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="12" cy="12" r="3" />
    <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68 1.65 1.65 0 0 0 10 3.17V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </Svg>
);

export const Dial = ({ size = 32, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round">
    <Circle cx="12" cy="12" r="9.5" />
    <Path d="M12 2.5v3M8.5 8.5 12 12" />
  </Svg>
);

export const Reset = ({ size = 28, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M18.5 12a6.5 6.5 0 1 1-3-5.5" />
    <Path d="M15.5 2.5v4h4" />
  </Svg>
);

export const Play = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M6 3.5v17l15-8.5z" fill={color} />
  </Svg>
);

export const Pause = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="5" y="3" width="5" height="18" rx="1" fill={color} />
    <Rect x="14" y="3" width="5" height="18" rx="1" fill={color} />
  </Svg>
);

export const Chevron = ({ size = 18, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <Path d="m9 5 7 7-7 7" />
  </Svg>
);

export const Stopwatch = ({ size = 28, color, hole = '#1c1c1e' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="13.5" r="8.5" fill={color} />
    <Path d="M12 9.5v5" stroke={hole} strokeWidth={2} strokeLinecap="round" />
    <Path d="M12 2.5v2.5M10.2 2.5h3.6M18.4 6.6l1.4-1.4" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
  </Svg>
);
