import { ReactNode, useMemo } from "react";
import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIcon, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatPill } from "@/components/ui/StatPill";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { useMatchStore } from "@/store/useMatchStore";
import { Team } from "@/types/team";
import { buildNextConfrontation } from "@/utils/pelada";

function TeamMark({ team }: { team: Team }) {
  const tokens = getTeamColorTokens(team.colorKey);

  return (
    <View className="items-center gap-3">
      <View
        style={{ backgroundColor: tokens.surfaceStrong, borderColor: tokens.border }}
        className="h-16 w-16 items-center justify-center rounded-3xl border"
      >
        <Text style={{ color: tokens.accent }} className="text-xl font-black">
          {team.shortName}
        </Text>
      </View>
      <Text style={{ color: colors.textPrimary }} className="max-w-[92px] text-center text-sm font-bold">
        {team.name}
      </Text>
    </View>
  );
}

function MatchInsightCard({
  title,
  value,
  meta,
  icon,
  accentColor,
}: {
  title: string;
  value: string;
  meta: string;
  icon: ReactNode;
  accentColor: string;
}) {
  return (
    <Card>
      <View className="flex-row items-center gap-4">
        <View
          style={{ backgroundColor: colors.surfaceElevated, borderColor: accentColor }}
          className="h-12 w-12 items-center justify-center rounded-2xl border"
        >
          {icon}
        </View>
        <View className="flex-1 gap-1">
          <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
            {title}
          </Text>
          <Text style={{ color: colors.textPrimary }} className="text-xl font-black">
            {value}
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
            {meta}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export default function ResumoPartidaScreen() {
  const router = useRouter();
  const { closePeladaSession, match, prepareNextMatch, setup, startMatch } = useMatchStore();
  const hasFinishedTeams = match.teams.length >= 2;
  const [homeTeam, awayTeam] = hasFinishedTeams ? match.teams : [undefined, undefined];

  const nextConfrontation = useMemo(() => buildNextConfrontation(match, setup), [match, setup]);

  if (!hasFinishedTeams || !homeTeam || !awayTeam) {
    return (
      <AppScreen>
        <EmptyState
          title="Ainda nao ha partida encerrada"
          description="Finalize um confronto real para abrir o resumo da partida e seguir para o proximo jogo."
          icon="flag"
        />
      </AppScreen>
    );
  }

  const homeScore = match.scoreByTeamId[homeTeam.id] ?? 0;
  const awayScore = match.scoreByTeamId[awayTeam.id] ?? 0;
  const totalGoals = homeScore + awayScore;
  const durationMinutes = Math.max(1, Math.round(match.timerSeconds / 60));
  const resultLabel = homeScore === awayScore ? "Empate" : "Partida finalizada";
  const resultVariant = homeScore === awayScore ? "warning" : "success";
  const nextHomeTeam = nextConfrontation.homeTeam;
  const nextAwayTeam = nextConfrontation.awayTeam;

  return (
    <AppScreen>
      <View className="gap-6">
        <View className="gap-3">
          <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
            Fim do confronto
          </Text>
          <Text style={{ color: colors.textPrimary }} className="text-4xl font-black leading-[42px]">
            Resumo da{" "}
            <Text style={{ color: colors.primary }} className="text-4xl font-black">
              partida
            </Text>
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm leading-6">
            Resultado fechado, destaque definido e o proximo duelo pronto para seguir.
          </Text>
        </View>

        <Card>
          <View className="gap-5">
            <View className="flex-row items-center justify-between gap-3">
              <Badge label={resultLabel} variant={resultVariant} />
              <Text style={{ color: colors.textMuted }} className="text-sm font-semibold">
                {durationMinutes} min
              </Text>
            </View>

            <View className="flex-row items-center justify-between gap-4">
              <TeamMark team={homeTeam} />

              <View className="flex-1 items-center gap-2">
                <View className="flex-row items-end gap-3">
                  <Text style={{ color: colors.textPrimary }} className="text-6xl font-black">
                    {homeScore}
                  </Text>
                  <Text style={{ color: colors.textMuted }} className="pb-3 text-2xl font-black">
                    x
                  </Text>
                  <Text style={{ color: colors.textPrimary }} className="text-6xl font-black">
                    {awayScore}
                  </Text>
                </View>
                <Text style={{ color: colors.textMuted }} className="text-sm font-semibold">
                  {homeTeam.shortName} vs {awayTeam.shortName}
                </Text>
              </View>

              <TeamMark team={awayTeam} />
            </View>

            <View className="flex-row gap-3">
              <StatPill label="Gols" value={String(totalGoals)} />
              <StatPill label="Rodizio" value={setup.rotationType === "fixo" ? "Fixo" : "Vencedor fica"} />
            </View>
          </View>
        </Card>

        <View className="gap-4">
          <SectionHeader title="Destaque da partida" />
          <MatchInsightCard
            title="Craque"
            value={match.summary.craqueDaPartida}
            meta={`Artilheiro: ${match.summary.artilheiro} • Melhor passe: ${match.summary.melhorAssistente}`}
              icon={<Feather name="emoji-events" size={20} color={colors.primary} />}
            accentColor={colors.primary}
          />
        </View>

        <View className="gap-4">
          <SectionHeader title="Proximo confronto" />

          {nextHomeTeam && nextAwayTeam ? (
            <Card>
              <View className="gap-4">
                <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">{nextConfrontation.note}</Text>

                <View className="flex-row items-center justify-between gap-4">
                  <TeamMark team={nextHomeTeam} />

                  <View className="items-center gap-2">
                    <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
                      Proximo jogo
                    </Text>
                    <Text style={{ color: colors.textPrimary }} className="text-3xl font-black">
                      VS
                    </Text>
                  </View>

                  <TeamMark team={nextAwayTeam} />
                </View>
              </View>
            </Card>
          ) : (
            <EmptyState
              title="Ainda nao foi possivel montar o proximo duelo"
              description="Assim que as equipes estiverem prontas, o app sugere o proximo confronto aqui."
              icon="shuffle"
            />
          )}
        </View>

        <View className="gap-3">
          <Button
            label="Proxima partida"
          leftIcon={<Feather name="play-arrow" size={18} color={colors.onPrimary} />}
            onPress={() => {
              if (!nextHomeTeam || !nextAwayTeam) {
                return;
              }

              startMatch({
                activeTeams: [nextHomeTeam, nextAwayTeam],
                waitingTeam: nextConfrontation.waitingTeam,
                title: "Proximo confronto da pelada",
              });
              router.replace("/jogo-ao-vivo");
            }}
          />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Button
                label="Reconfigurar"
                variant="secondary"
            leftIcon={<Feather name="tune" size={16} color={colors.textPrimary} />}
                onPress={() => {
                  prepareNextMatch();
                  router.push("/configurar-partida");
                }}
              />
            </View>
            <View className="flex-1">
              <Button
                label="Encerrar pelada"
                variant="danger"
            leftIcon={<AppIcon name="flag" size={14} color={colors.onDanger} />}
                onPress={() => {
                  closePeladaSession();
                  router.push("/resumo-pelada");
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </AppScreen>
  );
}


