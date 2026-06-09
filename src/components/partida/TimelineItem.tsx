import { Text, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { MatchEvent } from "@/types/match";
import { Team } from "@/types/team";

const iconByEvent = {
  gol: "my-location",
  assistencia: "reply",
  substituicao: "refresh",
  lesao: "local-activity",
  "saida-antecipada": "logout",
} as const;

type TimelineItemProps = {
  event: MatchEvent;
  team: Team;
};

export function TimelineItem({ event, team }: TimelineItemProps) {
  const tokens = getTeamColorTokens(team.colorKey);

  return (
    <View className="flex-row gap-4">
      <View className="items-center">
        <View style={{ backgroundColor: tokens.solid }} className="h-10 w-10 items-center justify-center rounded-full">
          <Feather name={iconByEvent[event.kind]} size={18} color={tokens.onSolid} />
        </View>
        <View style={{ backgroundColor: colors.border }} className="mt-2 w-px flex-1" />
      </View>
      <View className="flex-1 gap-1 pb-5">
        <Text style={{ color: colors.textMuted }} className="text-xs font-bold uppercase tracking-[1px]">
          {event.minuteLabel}
        </Text>
        <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
          {event.title}
        </Text>
        <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
          {event.description}
        </Text>
      </View>
    </View>
  );
}

