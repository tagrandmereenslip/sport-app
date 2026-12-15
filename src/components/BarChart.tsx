import { Text, View } from 'react-native';
import { colors, font } from '../theme';

type Item = { label: string; value: number };

export function BarChart({ data, color = colors.green, height = 110 }: { data: Item[]; color?: string; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: height + 36 }}>
      {data.map((d, i) => (
        <View key={`${d.label}-${i}`} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }} accessible accessibilityLabel={`${d.label} : ${d.value} séance${d.value > 1 ? 's' : ''}`}>
          <Text style={{ fontFamily: font.black, fontSize: 12, color: d.value ? colors.text : colors.muted }}>{d.value}</Text>
          <View style={{ width: '100%', height, justifyContent: 'flex-end', borderRadius: 8, backgroundColor: colors.track }}>
            <View style={{ width: '100%', height: (d.value / max) * height, borderRadius: 8, backgroundColor: color }} />
          </View>
          <Text style={{ fontFamily: font.xbold, fontSize: 11, color: colors.muted }}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}
