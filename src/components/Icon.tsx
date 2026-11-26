import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { colors } from '../lib/theme';

export type IconName =
  | 'today'
  | 'calendar'
  | 'chart'
  | 'settings'
  | 'check'
  | 'plus'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronUp'
  | 'chevronDown'
  | 'bell'
  | 'trash'
  | 'clock'
  | 'close'
  | 'edit'
  | 'flame'
  | 'target'
  | 'repeat'
  | 'list'
  | 'arrowUpRight';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 22, color = colors.text, strokeWidth = 1.9 }: Props) {
  const p = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {(() => {
        switch (name) {
          case 'today':
            return (
              <>
                <Circle cx={12} cy={12} r={4} {...p} />
                <Path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" {...p} />
              </>
            );
          case 'calendar':
            return (
              <>
                <Rect x={3.5} y={5} width={17} height={15.5} rx={1.5} {...p} />
                <Path d="M3.5 10h17M8 3v4M16 3v4" {...p} />
                <Rect x={7.5} y={13.5} width={3} height={3} rx={0.5} fill={color} stroke="none" />
              </>
            );
          case 'chart':
            return (
              <>
                <Path d="M4 20.5h16" {...p} />
                <Rect x={5.5} y={12} width={3} height={6} rx={0.5} {...p} />
                <Rect x={10.5} y={7} width={3} height={11} rx={0.5} {...p} />
                <Rect x={15.5} y={3.5} width={3} height={14.5} rx={0.5} {...p} />
              </>
            );
          case 'settings':
            return (
              <>
                <Path d="M4 7h9M17 7h3M4 17h3M11 17h9" {...p} />
                <Circle cx={15} cy={7} r={2} {...p} />
                <Circle cx={9} cy={17} r={2} {...p} />
              </>
            );
          case 'check':
            return <Polyline points="5 12.5 10 17.5 19 7" {...p} />;
          case 'plus':
            return <Path d="M12 5v14M5 12h14" {...p} />;
          case 'chevronLeft':
            return <Polyline points="15 5 8 12 15 19" {...p} />;
          case 'chevronRight':
            return <Polyline points="9 5 16 12 9 19" {...p} />;
          case 'chevronUp':
            return <Polyline points="5 15 12 8 19 15" {...p} />;
          case 'chevronDown':
            return <Polyline points="5 9 12 16 19 9" {...p} />;
          case 'bell':
            return (
              <>
                <Path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" {...p} />
                <Path d="M10 21h4" {...p} />
              </>
            );
          case 'trash':
            return (
              <>
                <Path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" {...p} />
                <Path d="M10.5 11v5.5M13.5 11v5.5" {...p} />
              </>
            );
          case 'clock':
            return (
              <>
                <Circle cx={12} cy={12} r={8.5} {...p} />
                <Polyline points="12 7.5 12 12 15 14" {...p} />
              </>
            );
          case 'close':
            return <Path d="M6 6l12 12M18 6L6 18" {...p} />;
          case 'edit':
            return (
              <>
                <Path d="M4 20h4L19 9l-4-4L4 16z" {...p} />
                <Line x1={13} y1={7} x2={17} y2={11} {...p} />
              </>
            );
          case 'flame':
            return (
              <Path
                d="M12 21c3.9 0 6.5-2.6 6.5-6.2 0-3.4-2.2-5.6-3.6-7.6-.5 1.7-1.4 2.9-2.6 3.4.3-3.2-1-6.1-3.3-7.6.2 3-1.6 4.8-3 6.6-1 1.3-1.5 2.9-1.5 5.2C4.5 18.4 7.9 21 12 21z"
                {...p}
              />
            );
          case 'target':
            return (
              <>
                <Circle cx={12} cy={12} r={8.5} {...p} />
                <Circle cx={12} cy={12} r={4.5} {...p} />
                <Circle cx={12} cy={12} r={1} fill={color} stroke="none" />
              </>
            );
          case 'repeat':
            return (
              <>
                <Path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H19" {...p} />
                <Polyline points="16 3 19 6 16 9" {...p} />
                <Path d="M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H5" {...p} />
                <Polyline points="8 21 5 18 8 15" {...p} />
              </>
            );
          case 'list':
            return <Path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" {...p} />;
          case 'arrowUpRight':
            return <Path d="M7 17L17 7M9 7h8v8" {...p} />;
        }
      })()}
    </Svg>
  );
}
