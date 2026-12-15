import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { formatDate, programById } from '../data';
import { HistoryItem } from '../logic';
import { colors, font } from '../theme';
import { ChevronIcon } from './Icons';
import { Tile } from './Tile';

export function WorkoutRow({ item }: { item: HistoryItem }) {
  const router = useRouter();
  const p = programById(item.programId);
  const title = p ? p.title.split('\n')[0] : 'Séance';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${formatDate(item.date)}, ${item.done.length} sur ${item.total} exercices, ${item.xp} XP`}
      onPress={() => router.push(`/workout/${item.id}`)}
    >
      <Tile style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.black, fontSize: 16, color: colors.title }}>{title}</Text>
          <Text style={{ fontFamily: font.xbold, fontSize: 13, color: colors.muted, marginTop: 2 }}>
            {p?.type ?? 'Séance'} · {formatDate(item.date)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontFamily: font.black, fontSize: 15, color: colors.blue }}>+{item.xp} XP</Text>
          <Text style={{ fontFamily: font.xbold, fontSize: 12, color: colors.muted }}>
            {item.done.length}/{item.total} exercices
          </Text>
        </View>
        <ChevronIcon color={colors.muted} size={18} />
      </Tile>
    </Pressable>
  );
}
