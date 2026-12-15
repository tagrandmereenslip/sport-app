import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, font } from '../theme';

type Props = { value: number; total: number; size?: number };

export function ProgressRing({ value, total, size = 76 }: Props) {
  const r = 40;
  const circumference = 2 * Math.PI * r;
  const filled = circumference * Math.min(value / total, 1);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 96 96">
        <Circle cx={48} cy={48} r={r} fill="none" stroke={colors.track} strokeWidth={12} />
        <Circle
          cx={48}
          cy={48}
          r={r}
          fill="none"
          stroke={colors.green}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          rotation={-90}
          origin="48, 48"
        />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: font.black, fontSize: 20, color: colors.title }}>
          {value}/{total}
        </Text>
      </View>
    </View>
  );
}
