import { ReactNode } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { colors } from '../theme';

type Props = {
  children: ReactNode;
  // [haut-gauche, haut-droite, bas-droite, bas-gauche]
  radius?: [number, number, number, number];
  style?: StyleProp<ViewStyle>;
};

export function Tile({ children, radius = [20, 20, 20, 20], style }: Props) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderWidth: 2,
          borderColor: colors.border,
          borderTopLeftRadius: radius[0],
          borderTopRightRadius: radius[1],
          borderBottomRightRadius: radius[2],
          borderBottomLeftRadius: radius[3],
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
