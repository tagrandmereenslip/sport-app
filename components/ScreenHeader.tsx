import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { colors, font } from '../theme';
import { ChevronIcon } from './Icons';

export function ScreenHeader({ title, back = false }: { title: string; back?: boolean }) {
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 52 }}>
      {back && (
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour" hitSlop={10} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10 }}>
          <ChevronIcon dir="left" color={colors.text} />
        </Pressable>
      )}
      <Text style={{ fontFamily: font.black, fontSize: 28, color: colors.title }}>{title}</Text>
    </View>
  );
}
