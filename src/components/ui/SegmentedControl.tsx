import { Pressable, Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";

export type SegmentedOption<T extends string> = {
  label: string;
  value: T;
};

type SegmentedControlProps<T extends string> = {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radius.lg,
        borderWidth: 1,
      }}
      className="flex-row p-1.5"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={{
              backgroundColor: selected ? colors.primary : "transparent",
              borderRadius: radius.md,
            }}
            className="flex-1 items-center justify-center py-3"
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={{ color: selected ? colors.background : colors.textMuted }}
              className="text-sm font-bold"
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
