/**
 * Icon.js - Flat monochrome SVG icons. No emojis.
 */
import React from 'react';
import Svg, { Path, Circle, Line, Rect } from 'react-native-svg';

const Icon = ({ name, size = 24, color = '#000000', strokeWidth = 2 }) => {
  const c = {
    stroke: color,
    strokeWidth,
    fill: 'none',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (name) {
    case 'phone':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" {...c} />
        </Svg>
      );
    case 'video':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="2" y="6" width="14" height="12" rx="1" ry="1" {...c} />
          <Path d="M22 8l-6 4 6 4V8z" {...c} />
        </Svg>
      );
    case 'video-off':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M16 16V8a2 2 0 0 0-2-2H6.83" {...c} />
          <Path d="M2 6v12a2 2 0 0 0 2 2h10" {...c} />
          <Path d="M22 8l-6 4 6 4V8z" {...c} />
          <Line x1="2" y1="2" x2="22" y2="22" {...c} />
        </Svg>
      );
    case 'mic':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="9" y="2" width="6" height="12" rx="3" ry="3" {...c} />
          <Path d="M19 10v2a7 7 0 0 1-14 0v-2" {...c} />
          <Line x1="12" y1="19" x2="12" y2="22" {...c} />
        </Svg>
      );
    case 'mic-off':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M9 9v3a3 3 0 0 0 5.12 2.12" {...c} />
          <Path d="M15 9.34V4a3 3 0 0 0-5.94-.6" {...c} />
          <Path d="M19 10v2a7 7 0 0 1-.45 2.47" {...c} />
          <Path d="M17 17a7 7 0 0 1-12-5v-2" {...c} />
          <Line x1="12" y1="19" x2="12" y2="22" {...c} />
          <Line x1="2" y1="2" x2="22" y2="22" {...c} />
        </Svg>
      );
    case 'end-call':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6" {...c} />
          <Line x1="22" y1="2" x2="2" y2="22" {...c} />
        </Svg>
      );
    case 'switch-camera':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M20 4h-3.17L15 2H9L7.17 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" {...c} />
          <Path d="M9 13a3 3 0 0 0 5 2" {...c} />
          <Path d="M15 11a3 3 0 0 0-5-2" {...c} />
        </Svg>
      );
    case 'user':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...c} />
          <Circle cx="12" cy="7" r="4" {...c} />
        </Svg>
      );
    case 'logout':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...c} />
          <Path d="M16 17l5-5-5-5" {...c} />
          <Line x1="21" y1="12" x2="9" y2="12" {...c} />
        </Svg>
      );
    default:
      return null;
  }
};

export default Icon;
