import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { TimerDisplay } from "@/components/ui/TimerDisplay";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { fontFamilies } from "@/design-system/tokens/typography";
import { MatchStatus } from "@/types/match";
import { Team } from "@/types/team";

type PlacarProps = {
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  timerSeconds: number;
  maxTimerSeconds?: number;
  status?: MatchStatus;
  onToggleClock?: () => void;
  toggleDisabled?: boolean;
  togglePending?: boolean;
  onResetTimer?: () => void;
  resetDisabled?: boolean;
  resetPending?: boolean;
};

export function Placar({
  homeTeam,
  awayTeam,
  homeScore,
  awayScore,
  timerSeconds,
  maxTimerSeconds = 600,
  status = "pre-jogo",
  onToggleClock,
  toggleDisabled = false,
  togglePending = false,
  onResetTimer,
  resetDisabled = false,
  resetPending = false,
}: PlacarProps) {
  const homeTokens = getTeamColorTokens(homeTeam.colorKey);
  const awayTokens = getTeamColorTokens(awayTeam.colorKey);

  return (
    <Card padded={false}>
      <View className="gap-6 px-5 py-6">
        <View className="items-center gap-5">
          <TimerDisplay
            seconds={timerSeconds}
            maxSeconds={maxTimerSeconds}
            status={status}
            onToggleClock={onToggleClock}
            toggleDisabled={toggleDisabled}
            togglePending={togglePending}
            onResetTimer={onResetTimer}
            resetDisabled={resetDisabled}
            resetPending={resetPending}
          />

          <View className="w-full flex-row items-center justify-between">
            <View className="w-[72px] items-center gap-3">
              <View
                style={{ backgroundColor: homeTokens.surfaceStrong, borderColor: homeTokens.border }}
                className="h-14 w-14 items-center justify-center rounded-[18px] border"
              >
                <Text style={{ color: homeTokens.accent, fontFamily: fontFamilies.black }} className="text-lg">
                  {homeTeam.shortName}
                </Text>
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
                style={{ color: homeTokens.onSurface, fontFamily: fontFamilies.bold }}
                className="w-full text-center text-[12px] uppercase tracking-[1px]"
              >
                {homeTeam.name}
              </Text>
            </View>
            <View className="min-w-0 flex-1 flex-row items-end justify-center gap-2">
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.72}
                style={{ color: colors.textPrimary, fontFamily: fontFamilies.black }}
                className="text-[76px] leading-[76px]"
              >
                {homeScore}
              </Text>
              <Text style={{ color: colors.textMuted, fontFamily: fontFamilies.black }} className="pb-3 text-[28px]">
                x
              </Text>
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.72}
                style={{ color: colors.textPrimary, fontFamily: fontFamilies.black }}
                className="text-[76px] leading-[76px]"
              >
                {awayScore}
              </Text>
            </View>
            <View className="w-[72px] items-center gap-3">
              <View
                style={{ backgroundColor: awayTokens.surfaceStrong, borderColor: awayTokens.border }}
                className="h-14 w-14 items-center justify-center rounded-[18px] border"
              >
                <Text style={{ color: awayTokens.accent, fontFamily: fontFamilies.black }} className="text-lg">
                  {awayTeam.shortName}
                </Text>
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
                style={{ color: awayTokens.onSurface, fontFamily: fontFamilies.bold }}
                className="w-full text-center text-[12px] uppercase tracking-[1px]"
              >
                {awayTeam.name}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Card>
  );
}
