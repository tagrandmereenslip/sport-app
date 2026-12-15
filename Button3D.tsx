import { Pressable, Text } from 'react-native';
import { font } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  bg: string;
  bgDark: string;
  textColor: string;
  fontSize?: number;
  paddingVertical?: number;
  disabled?: boolean;
};

// Bouton "3D" : bordure basse épaisse qui s'enfonce quand on appuie.
export function Button3D({ label, onPress, bg, bgDark, textColor, fontSize = 18, paddingVertical = 16, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: bg,
        borderBottomColor: bgDark,
        borderBottomWidth: pressed ? 0 : 4,
        transform: [{ translateY: pressed ? 4 : 0 }],
        borderRadius: 16,
        paddingVertical,
        alignItems: 'center',
        opacity: disabled ? 0.4 : 1,
      })}
    >
      <Text style={{ fontFamily: font.black, color: textColor, fontSize, letterSpacing: 0.5, textTransform: 'uppercase' }}>
        {label}
      </Text>
    </Pressable>
  );
}
