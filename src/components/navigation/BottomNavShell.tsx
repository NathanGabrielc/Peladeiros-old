import { ReactNode } from "react";
import { View } from "react-native";

import { colors } from "@/design-system/tokens/colors";

type BottomNavShellProps = {
  children: ReactNode;
  bottomInset?: number;
  variant?: "shell" | "plain";
};

export function BottomNavShell({ children, bottomInset = 12, variant = "shell" }: BottomNavShellProps) {
  const isPlain = variant === "plain";

  return (
    <View
      style={{
        backgroundColor: "transparent",
        paddingTop: isPlain ? 0 : 8,
        paddingBottom: bottomInset,
        paddingHorizontal: 16,
      }}
    >
      <View
        style={{
          width: "100%",
          maxWidth: 560,
          alignSelf: "center",
          backgroundColor: isPlain ? "transparent" : colors.card,
          borderColor: colors.cardBorder,
          borderWidth: isPlain ? 0 : 1,
          borderRadius: 28,
          paddingHorizontal: isPlain ? 0 : 8,
          paddingTop: isPlain ? 0 : 8,
          paddingBottom: isPlain ? 0 : 8,
        }}
      >
        {children}
      </View>
    </View>
  );
}
