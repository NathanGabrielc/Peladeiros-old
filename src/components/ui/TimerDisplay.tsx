import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Pressable, Text, View } from "react-native";

import { useTimer } from "@/hooks/useTimer";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { fontFamilies } from "@/design-system/tokens/typography";
import { MatchStatus } from "@/types/match";

type TimerDisplayProps = {
  seconds: number;
  status?: MatchStatus;
  label?: string;
  maxSeconds?: number;
  onToggleClock?: () => void;
  toggleDisabled?: boolean;
  togglePending?: boolean;
  onResetTimer?: () => void;
  resetDisabled?: boolean;
  resetPending?: boolean;
};

type IconControlProps = {
  icon: AppIconName;
  accessibilityLabel: string;
  onPress?: () => void;
  disabled?: boolean;
  highlighted?: boolean;
};

function IconControl({
  icon,
  accessibilityLabel,
  onPress,
  disabled = false,
  highlighted = false,
}: IconControlProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: highlighted ? colors.primarySoft : colors.surfaceStrong,
        borderColor: highlighted ? colors.primaryBorder : disabled ? colors.border : colors.borderStrong,
        borderRadius: radius.pill,
        opacity: disabled ? 0.6 : 1,
      }}
      className="h-10 w-10 items-center justify-center border"
    >
      <Feather name={icon} size={16} color={highlighted ? colors.primary : colors.textPrimary} />
    </Pressable>
  );
}

export function TimerDisplay({
  seconds,
  status = "pre-jogo",
  label,
  maxSeconds = 600,
  onToggleClock,
  toggleDisabled = false,
  togglePending = false,
  onResetTimer,
  resetDisabled = false,
  resetPending = false,
}: TimerDisplayProps) {
  const timer = useTimer(seconds, maxSeconds);
  const isLive = status === "ao-vivo";
  const isPaused = status === "pausada";
  const statusColor = isLive ? colors.live : isPaused ? colors.warning : colors.textMuted;
  const progressColor = isLive ? colors.primary : isPaused ? colors.warning : colors.textMuted;
  const statusLabel = label ?? (isLive ? "Ao vivo" : isPaused ? "Pausado" : status === "finalizada" ? "Encerrado" : "Cronometro");
  const canToggleClock = status === "ao-vivo" || status === "pausada";
  const canResetTimer = status === "ao-vivo" || status === "pausada";
  const toggleIcon = togglePending ? "autorenew" : status === "pausada" ? "play-arrow" : "pause";
  const resetIcon = resetPending ? "autorenew" : "restart-alt";

  return (
    <View className="items-center gap-3">
      <View className="flex-row items-center gap-2">
        {isLive ? <Feather name="radio-button-checked" size={14} color={statusColor} /> : null}
        {isPaused ? <Feather name="pause-circle-filled" size={14} color={statusColor} /> : null}
        <Text
          style={{ color: statusColor, fontFamily: fontFamilies.bold }}
          className="text-[11px] uppercase tracking-[1px]"
        >
          {statusLabel}
        </Text>
      </View>

      <Text
        style={{ color: colors.textPrimary, fontFamily: fontFamilies.blackItalic }}
        className="text-[72px] leading-[72px] tracking-tight"
      >
        {timer.formatted}
      </Text>

      <View
        style={{
          width: 196,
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

      {canResetTimer || canToggleClock ? (
        <View className="flex-row items-center gap-3">
          {canToggleClock ? (
            <IconControl
              icon={toggleIcon}
              accessibilityLabel={status === "pausada" ? "Retomar relogio" : "Pausar relogio"}
              onPress={onToggleClock}
              disabled={toggleDisabled}
              highlighted={isPaused}
            />
          ) : null}
          {canResetTimer ? (
            <IconControl
              icon={resetIcon}
              accessibilityLabel="Zerar relogio"
              onPress={onResetTimer}
              disabled={resetDisabled}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

