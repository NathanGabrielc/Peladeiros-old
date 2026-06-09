import { ComponentProps } from "react";
import { TextInput, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";

type InputProps = ComponentProps<typeof TextInput> & {
  icon?: AppIconName;
};

export function Input({ icon, ...props }: InputProps) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radius.md,
        borderWidth: 1,
      }}
      className="min-h-[54px] flex-row items-center gap-3 px-4"
    >
      {icon ? <Feather name={icon} size={18} color={colors.textMuted} /> : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={{ color: colors.textPrimary, flex: 1, fontSize: 15 }}
        {...props}
      />
    </View>
  );
}

