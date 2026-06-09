import { ReactNode } from "react";
import { View, ViewStyle } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";

type CardProps = {
  children: ReactNode;
  style?: ViewStyle;
  padded?: boolean;
};

export function Card({ children, style, padded = true }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.cardBorder,
          opacity: 1,
        },
        style,
      ]}
      className={padded ? "p-5" : undefined}
    >
      {children}
    </View>
  );
}
