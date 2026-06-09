import { Text, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { Card } from "@/components/ui/Card";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { Player } from "@/types/player";
import { Team } from "@/types/team";

import { JogadorAvatar } from "../jogador/JogadorAvatar";

type TeamCardProps = {
  team: Team;
  players: Player[];
  showPreview?: boolean;
};

export function TeamCard({ team, players, showPreview = false }: TeamCardProps) {
  const tokens = getTeamColorTokens(team.colorKey);
  const captain = players.find((player) => player.id === team.captainId);

  return (
    <Card style={{ borderColor: tokens.border, backgroundColor: tokens.surface }}>
      <View className="gap-5">
        <View className="flex-row items-start justify-between gap-4">
          <View className="gap-1">
            <Text style={{ color: tokens.accent }} className="text-[11px] font-bold uppercase tracking-[1px]">
              Time configurado
            </Text>
            <Text style={{ color: colors.textPrimary }} className="text-4xl font-black">
              {team.name}
            </Text>
            <Text style={{ color: colors.textMuted }} className="text-sm">
              Sigla {team.shortName}
            </Text>
          </View>
          <View
            style={{ backgroundColor: tokens.surfaceStrong, borderColor: tokens.border }}
            className="h-14 w-14 items-center justify-center rounded-2xl border"
          >
            <Feather name="shield" size={22} color={tokens.accent} />
          </View>
        </View>
        {showPreview ? (
          <View
            style={{ backgroundColor: tokens.scoreTint, borderColor: tokens.border }}
            className="rounded-2xl border px-4 py-3"
          >
            <Text style={{ color: colors.textSecondary }} className="text-xs font-bold uppercase tracking-[1px]">
              Preview no app
            </Text>
            <View className="mt-2 flex-row items-center justify-between">
              <Text style={{ color: colors.textPrimary }} className="text-lg font-black">
                Placar {team.shortName}
              </Text>
              <View style={{ backgroundColor: tokens.solid }} className="rounded-full px-3 py-1">
                <Text style={{ color: tokens.onSolid }} className="text-xs font-black">
                  Gol
                </Text>
              </View>
            </View>
          </View>
        ) : null}
        <View className="gap-3">
          {players.length ? (
            players.map((player) => (
              <View key={player.id} className="flex-row items-center gap-3">
                <JogadorAvatar name={player.name} size={40} accentColor={tokens.accent} />
                <View className="flex-1 gap-1">
                  <Text style={{ color: colors.textPrimary }} className="text-base font-bold">
                    {player.name}
                  </Text>
                  <Text style={{ color: colors.textMuted }} className="text-sm">
                    {player.position}
                  </Text>
                </View>
                {captain?.id === player.id ? (
                  <View style={{ backgroundColor: tokens.solid }} className="rounded-full px-3 py-1">
                    <Text style={{ color: tokens.onSolid }} className="text-[11px] font-black uppercase tracking-[1px]">
                      Cap
                    </Text>
                  </View>
                ) : null}
              </View>
            ))
          ) : (
            <View
              style={{ backgroundColor: colors.backgroundMuted, borderColor: colors.border }}
              className="rounded-2xl border px-4 py-3"
            >
              <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
                Esse time ainda está vazio. Quando a rodada for montada, os jogadores aparecem aqui.
              </Text>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

