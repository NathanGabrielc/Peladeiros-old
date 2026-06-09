import { Pressable, Text, View } from "react-native";

import { colors, teamColors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { TeamColorKey } from "@/types/team";

type TeamColorPickerProps = {
  value: TeamColorKey;
  onChange: (colorKey: TeamColorKey) => void;
};

export function TeamColorPicker({ value, onChange }: TeamColorPickerProps) {
  const entries = Object.values(teamColors);

  return (
    <View className="flex-row flex-wrap gap-3">
      {entries.map((entry) => {
        const selected = entry.key === value;
        return (
          <Pressable
            key={entry.key}
            onPress={() => onChange(entry.key)}
            style={{
              width: "48%",
              backgroundColor: entry.surface,
              borderColor: selected ? entry.solid : colors.border,
              borderRadius: radius.md,
              borderWidth: 1,
            }}
            className="gap-3 p-3"
          >
            <View className="flex-row items-center gap-3">
              <View
                style={{
                  backgroundColor: entry.solid,
                  borderColor: entry.border,
                  borderRadius: radius.sm,
                  borderWidth: 1,
                }}
                className="h-11 w-11"
              />
              <View className="flex-1 gap-1">
                <Text style={{ color: colors.textPrimary }} className="text-base font-bold">
                  {entry.label}
                </Text>
                <Text style={{ color: selected ? entry.accent : colors.textMuted }} className="text-xs font-semibold">
                  {selected ? "Selecionada" : "Toque para usar"}
                </Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
