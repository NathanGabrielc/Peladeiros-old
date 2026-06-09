import { Pressable, Text, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { radius } from "@/design-system/tokens/radius";
import { Team } from "@/types/team";

type BotaoGolProps = {
  team: Team;
  onPress?: () => void;
};

export function BotaoGol({ team, onPress }: BotaoGolProps) {
  const tokens = getTeamColorTokens(team.colorKey);

  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: tokens.solid,
        borderColor: tokens.border,
        borderWidth: 1,
        borderRadius: radius.xl,
      }}
      className="flex-1 gap-3 p-4"
    >
      <View className="h-12 w-12 items-center justify-center rounded-2xl bg-black/15">
        <Feather name="add-circle" size={24} color={tokens.onSolid} />
      </View>
      <View className="gap-1">
        <Text style={{ color: tokens.onSolid }} className="text-[11px] font-bold uppercase tracking-[1px]">
          Registrar gol
        </Text>
        <Text style={{ color: tokens.onSolid }} className="text-[22px] font-black">
          {team.name}
        </Text>
      </View>
    </Pressable>
  );
}

