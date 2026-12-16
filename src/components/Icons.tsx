import Svg, { Path } from 'react-native-svg';

type P = { size?: number; color: string };
const stroke = (size: number, color: string, w = 2) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none' as const,
  stroke: color,
  strokeWidth: w,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export function FlameIcon({ size = 28, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.4-2-1-3 3 1 5 4 5 7a7 7 0 0 1-14 0c0-6 5-8 7-13z" />
    </Svg>
  );
}

export function BoltIcon({ size = 24, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M13 2 4 14h6l-1 8 9-12h-6z" />
    </Svg>
  );
}

export function TrophyIcon({ size = 26, color }: P) {
  return (
    <Svg {...stroke(size, color)}>
      <Path d="M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 20h8" />
    </Svg>
  );
}

export function DumbbellIcon({ size = 190, color }: P) {
  return (
    <Svg {...stroke(size, color, 1.4)}>
      <Path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
    </Svg>
  );
}

export function CloseIcon({ size = 24, color }: P) {
  return (
    <Svg {...stroke(size, color, 2.5)}>
      <Path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function CheckIcon({ size = 18, color }: P) {
  return (
    <Svg {...stroke(size, color, 3.5)}>
      <Path d="M5 12l5 5 9-10" />
    </Svg>
  );
}

export function HomeIcon({ size = 26, color }: P) {
  return (
    <Svg {...stroke(size, color)}>
      <Path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />
    </Svg>
  );
}

export function ListIcon({ size = 26, color }: P) {
  return (
    <Svg {...stroke(size, color)}>
      <Path d="M5 7h14M5 12h14M5 17h9" />
    </Svg>
  );
}

export function ChartIcon({ size = 26, color }: P) {
  return (
    <Svg {...stroke(size, color)}>
      <Path d="M5 20V11M12 20V5M19 20v-6" />
    </Svg>
  );
}

export function UserIcon({ size = 26, color }: P) {
  return (
    <Svg {...stroke(size, color)}>
      <Path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6" />
    </Svg>
  );
}

export function ChevronIcon({ size = 22, color, dir = 'right' }: P & { dir?: 'left' | 'right' }) {
  return (
    <Svg {...stroke(size, color, 2.5)}>
      <Path d={dir === 'right' ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
    </Svg>
  );
}
