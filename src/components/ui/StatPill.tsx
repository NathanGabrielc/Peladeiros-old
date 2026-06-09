import { Text, View, ViewStyle } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { fontFamilies } from "@/design-system/tokens/typography";

type StatPillProps = {
  label: string;
  value: string;
  style?: ViewStyle;
  valueColor?: string;
  fill?: boolean;
};

export function StatPill({ label, value, style, valueColor, fill = true }: StatPillProps) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          borderWidth: 1,
          minWidth: 112,
        },
        style,
      ]}
      className={`${fill ? "flex-1 " : ""}gap-1.5 px-4 py-3.5`}
    >
      <Text
        style={{ color: colors.textMuted, fontFamily: fontFamilies.bold }}
        className="text-[10px] uppercase tracking-[0.9px]"
      >
        {label}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
        style={{ color: valueColor ?? colors.textPrimary, fontFamily: fontFamilies.black }}
        className="text-[20px]"
      >
        {value}
      </Text>
    </View>
  );
}
