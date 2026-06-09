import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";

import { Button } from "./Button";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: AppIconName;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, description, icon = "inbox", actionLabel, onAction }: EmptyStateProps) {
  return (
    <View
      style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
      className="items-center gap-4 rounded-3xl border px-5 py-6"
    >
      <View style={{ backgroundColor: colors.surfaceStrong }} className="h-12 w-12 items-center justify-center rounded-2xl">
        <Feather name={icon} size={18} color={colors.textSecondary} />
      </View>
      <View className="items-center gap-1.5">
        <Text style={{ color: colors.textPrimary }} className="text-base text-center font-bold">
          {title}
        </Text>
        <Text style={{ color: colors.textSecondary }} className="text-center text-sm leading-5">
          {description}
        </Text>
      </View>
      {actionLabel && onAction ? <Button label={actionLabel} variant="secondary" fullWidth={false} onPress={onAction} /> : null}
    </View>
  );
}

