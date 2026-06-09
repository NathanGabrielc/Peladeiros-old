import { ReactNode } from "react";
import { Pressable, Text } from "react-native";

import { colors } from "@/design-system/tokens/colors";

type ChoiceChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  leftIcon?: ReactNode;
};

export function ChoiceChip({ label, selected = false, onPress, leftIcon }: ChoiceChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: selected ? colors.primarySoft : colors.surfaceInteractive,
        borderColor: selected ? colors.primary : colors.borderStrong,
      }}
      className="min-h-11 flex-row items-center justify-center gap-2 rounded-full border px-4 py-2.5"
    >
      {leftIcon}
      <Text style={{ color: selected ? colors.textPrimary : colors.textSecondary }} className="text-sm font-bold">
        {label}
      </Text>
    </Pressable>
  );
}
