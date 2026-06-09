import { Pressable, Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { Player } from "@/types/player";

type MembroCardProps = {
  player: Player;
  selected?: boolean;
  onPress?: () => void;
};

export function MembroCard({ player, selected = false, onPress }: MembroCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: colors.surface,
        borderColor: selected ? colors.primary : colors.border,
        borderRadius: radius.lg,
        borderWidth: 1,
      }}
      className="flex-row items-center gap-4 px-4 py-4"
    >
      <Avatar name={player.name} />
      <View className="flex-1 gap-1">
        <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
          {player.name}
        </Text>
        <Text style={{ color: colors.textMuted }} className="text-sm">
          {player.position} • Nvl {player.rating.toFixed(1)}
        </Text>
      </View>
      <View
        style={{
          backgroundColor: selected ? colors.primary : colors.surfaceStrong,
          borderRadius: radius.pill,
        }}
        className="h-8 w-14 justify-center px-1"
      >
        <View
          style={{
            backgroundColor: selected ? colors.background : colors.textPrimary,
            alignSelf: selected ? "flex-end" : "flex-start",
          }}
          className="h-6 w-6 rounded-full"
        />
      </View>
    </Pressable>
  );
}
