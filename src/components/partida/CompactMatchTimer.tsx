import { Text, View } from "react-native";

import { useTimer } from "@/hooks/useTimer";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { fontFamilies } from "@/design-system/tokens/typography";
import { MatchStatus } from "@/types/match";

type CompactMatchTimerProps = {
  seconds: number;
  status: MatchStatus;
  maxSeconds: number;
};

export function CompactMatchTimer({ seconds, status, maxSeconds }: CompactMatchTimerProps) {
  const timer = useTimer(seconds, maxSeconds);
  const isLive = status === "ao-vivo";
  const isPaused = status === "pausada";
  const statusLabel = isPaused ? "Pausado" : status === "finalizada" ? "Encerrado" : "Ao vivo";
  const dotColor = isPaused ? colors.warning : isLive ? colors.live : colors.textMuted;
  const progressColor = isPaused ? colors.warning : isLive ? colors.primary : colors.textMuted;

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between gap-4">
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.borderStrong,
            borderRadius: radius.pill,
          }}
          className="flex-row items-center gap-2 border px-3 py-2"
        >
          <View
            style={{
              backgroundColor: dotColor,
              borderRadius: 999,
            }}
            className="h-2.5 w-2.5"
          />
          <Text
            style={{ color: colors.textPrimary, fontFamily: fontFamilies.bold }}
            className="text-[11px] uppercase tracking-[1px]"
          >
            {statusLabel}
          </Text>
        </View>

        <Text
          style={{ color: colors.textPrimary, fontFamily: fontFamilies.blackItalic }}
          className="text-[40px] leading-[40px]"
        >
          {timer.formatted}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: colors.surfaceStrong,
          borderRadius: radius.pill,
        }}
        className="h-2 overflow-hidden"
      >
        <View
          style={{
            width: `${Math.round(timer.progress * 100)}%`,
            backgroundColor: progressColor,
          }}
          className="h-full rounded-full"
        />
      </View>
    </View>
  );
}
