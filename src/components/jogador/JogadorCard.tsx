import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { Player } from "@/types/player";

import { JogadorAvatar } from "./JogadorAvatar";

type JogadorCardProps = {
  player: Player;
  selected?: boolean;
  caption?: string;
  trailing?: ReactNode;
  onPress?: () => void;
};

export function JogadorCard({ player, selected = false, caption, trailing, onPress }: JogadorCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: selected ? "rgba(87, 242, 135, 0.14)" : colors.surface,
        borderColor: selected ? colors.primary : colors.border,
        borderRadius: radius.lg,
        borderWidth: 1,
      }}
      className="flex-row items-center gap-4 px-4 py-4"
    >
      <JogadorAvatar name={player.name} />
      <View className="flex-1 gap-1">
        <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
          {player.name}
        </Text>
        <Text style={{ color: colors.textMuted }} className="text-sm">
          {caption ?? `${player.position} - camisa ${player.number}`}
        </Text>
      </View>
      {trailing ?? (player.role === "Capitao" ? <Badge label="Capitao" variant="success" /> : null)}
    </Pressable>
  );
}

