import { ReactNode } from "react";
import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { fontFamilies } from "@/design-system/tokens/typography";

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  actionSlot?: ReactNode;
};

export function SectionHeader({ title, actionLabel, actionSlot }: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between gap-4">
      <Text style={{ color: colors.textPrimary, fontFamily: fontFamilies.extrabold }} className="text-[17px] leading-[20px]">
        {title}
      </Text>
      {actionSlot ?? (
        actionLabel ? (
          <Text
            style={{ color: colors.textMuted, fontFamily: fontFamilies.bold }}
            className="text-[11px] uppercase tracking-[1px]"
          >
            {actionLabel}
          </Text>
        ) : null
      )}
    </View>
  );
}
