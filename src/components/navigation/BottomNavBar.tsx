import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { fontFamilies } from "@/design-system/tokens/typography";

export type BottomNavItem = {
  key: string;
  label: string;
  icon: AppIconName;
  active?: boolean;
  onPress: () => void;
};

type BottomNavBarProps = {
  items: BottomNavItem[];
};

export function BottomNavBar({ items }: BottomNavBarProps) {
  return (
    <View className="flex-row items-stretch justify-between gap-1">
      {items.map((item) => {
        const selected = Boolean(item.active);

        return (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            style={{
              backgroundColor: selected ? colors.primarySoft : "transparent",
              borderRadius: 20,
            }}
            className="flex-1 items-center justify-center py-2.5"
          >
            <Feather name={item.icon} size={20} color={selected ? colors.primary : colors.textMuted} />
            <Text
              style={{ color: selected ? colors.primary : colors.textMuted, fontFamily: fontFamilies.bold }}
              className="mt-1 text-[10px] uppercase tracking-[0.6px]"
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

