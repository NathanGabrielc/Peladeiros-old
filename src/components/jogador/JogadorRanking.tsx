import { Text, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { RankingEntry } from "@/types/ranking";

import { JogadorAvatar } from "./JogadorAvatar";

type JogadorRankingProps = {
  entry: RankingEntry;
  position: number;
  metricLabel: string;
  metricValue: number;
};

export function JogadorRanking({ entry, position, metricLabel, metricValue }: JogadorRankingProps) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radius.lg,
        borderWidth: 1,
      }}
      className="flex-row items-center gap-4 px-4 py-4"
    >
      <Text style={{ color: colors.primary }} className="w-6 text-center text-xl font-black">
        {position}
      </Text>
      <JogadorAvatar name={entry.playerName} />
      <View className="flex-1 gap-1">
        <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
          {entry.playerName}
        </Text>
        <Text style={{ color: colors.textMuted }} className="text-sm">
          {metricLabel}
        </Text>
      </View>
      <Text style={{ color: colors.textPrimary }} className="text-2xl font-black">
        {metricValue}
      </Text>
    </View>
  );
}
