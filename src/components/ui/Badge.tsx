import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { fontFamilies } from "@/design-system/tokens/typography";

type BadgeVariant = "neutral" | "live" | "success" | "warning";

type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
};

export function Badge({ label, variant = "neutral" }: BadgeProps) {
  const palette =
    variant === "live"
      ? { backgroundColor: colors.dangerSoft, borderColor: colors.dangerBorder, color: colors.live }
      : variant === "success"
        ? { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder, color: colors.primary }
        : variant === "warning"
          ? { backgroundColor: colors.warningSoft, borderColor: "rgba(255, 202, 92, 0.28)", color: colors.warning }
          : { backgroundColor: colors.surfaceElevated, borderColor: colors.border, color: colors.textSecondary };

  return (
    <View
      style={{
        backgroundColor: palette.backgroundColor,
        borderColor: palette.borderColor,
        borderRadius: radius.pill,
        borderWidth: 1,
      }}
      className="self-start px-3 py-1.5"
    >
      <Text
        style={{ color: palette.color, fontFamily: fontFamilies.bold }}
        className="text-[10px] tracking-[0.8px] uppercase"
      >
        {label}
      </Text>
    </View>
  );
}
