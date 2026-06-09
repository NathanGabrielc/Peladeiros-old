import { ReactNode } from "react";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";

type StatusBannerTone = "info" | "success" | "warning" | "error";

type StatusBannerProps = {
  title?: string;
  message: string;
  tone?: StatusBannerTone;
  icon?: AppIconName;
  rightSlot?: ReactNode;
};

export function StatusBanner({
  title,
  message,
  tone = "info",
  icon,
  rightSlot,
}: StatusBannerProps) {
  const palette =
    tone === "success"
      ? {
          backgroundColor: colors.primarySoft,
          borderColor: colors.primaryBorder,
          iconColor: colors.primary,
          iconName: "check-circle" as const,
        }
      : tone === "warning"
        ? {
            backgroundColor: colors.warningSoft,
            borderColor: "rgba(255, 202, 92, 0.28)",
            iconColor: colors.warning,
            iconName: "warning-amber" as const,
          }
        : tone === "error"
          ? {
              backgroundColor: colors.dangerSoft,
              borderColor: colors.dangerBorder,
              iconColor: colors.danger,
              iconName: "cancel" as const,
            }
          : {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.borderStrong,
              iconColor: colors.info,
              iconName: "info" as const,
            };

  return (
    <View
      style={{ backgroundColor: palette.backgroundColor, borderColor: palette.borderColor }}
      className="flex-row items-start gap-3 rounded-3xl border px-4 py-4"
    >
      <View className="pt-0.5">
        <Feather name={icon ?? palette.iconName} size={18} color={palette.iconColor} />
      </View>
      <View className="flex-1 gap-1">
        {title ? (
          <Text style={{ color: colors.textPrimary }} className="text-sm font-bold">
            {title}
          </Text>
        ) : null}
        <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
          {message}
        </Text>
      </View>
      {rightSlot}
    </View>
  );
}

