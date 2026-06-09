import { ReactNode } from "react";
import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { fontFamilies } from "@/design-system/tokens/typography";

type ScreenHeaderProps = {
  eyebrow?: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  titleLines?: number;
  compact?: boolean;
};

export function ScreenHeader({
  eyebrow,
  title,
  highlight,
  subtitle,
  rightSlot,
  titleLines = 3,
  compact = false,
}: ScreenHeaderProps) {
  return (
    <View className={compact ? "gap-2.5" : "gap-3.5"}>
      {rightSlot ? <View className="flex-row items-center justify-end pb-1">{rightSlot}</View> : null}

      <View className="gap-2.5">
        {eyebrow ? (
          <Text
            style={{ color: colors.textMuted, fontFamily: fontFamilies.bold }}
            className="text-[11px] uppercase tracking-[1px]"
          >
            {eyebrow}
          </Text>
        ) : null}
        <Text
          numberOfLines={titleLines}
          style={{ color: colors.textPrimary, fontFamily: fontFamilies.black }}
          className={compact ? "text-[24px] leading-[28px]" : "text-[34px] leading-[38px]"}
        >
          {title}
          {highlight ? <Text style={{ color: colors.primary }}> {highlight}</Text> : null}
        </Text>
        {subtitle ? (
          <Text
            style={{ color: colors.textSecondary, fontFamily: fontFamilies.medium }}
            className={compact ? "text-sm leading-5" : "text-[15px] leading-6"}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
