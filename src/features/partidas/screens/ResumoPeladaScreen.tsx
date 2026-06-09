import { ReactNode, useMemo } from "react";
import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIcon, AppIconName } from "@/components/ui/AppIcon";
import { Pressable, Text, View } from "react-native";

import { EventoCard } from "@/components/partida/EventoCard";
import { AppScreen } from "@/components/ui/AppScreen";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatPill } from "@/components/ui/StatPill";
import { colors } from "@/design-system/tokens/colors";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";
import { Player } from "@/types/player";
import { buildPeladaSummary } from "@/utils/pelada";

function DayBadgeCard({
  title,
  value,
  icon,
  accentColor,
}: {
  title: string;
  value: string;
  icon: ReactNode;
  accentColor: string;
}) {
  return (
    <Card style={{ flex: 1 }}>
      <View className="gap-4">
        <View
          style={{ backgroundColor: colors.surfaceElevated, borderColor: accentColor }}
          className="h-11 w-11 items-center justify-center rounded-2xl border"
        >
          {icon}
        </View>
        <View className="gap-1">
          <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
            {title}
          </Text>
          <Text style={{ color: colors.textPrimary }} className="text-base font-black leading-5">
            {value}
          </Text>
        </View>
      </View>
    </Card>
  );
}

function VoteOptionCard({
  player,
  votes,
  selected,
  onPress,
  tone = "success",
}: {
  player: Player;
  votes: number;
  selected: boolean;
  onPress: () => void;
  tone?: "success" | "warning";
}) {
  const accentColor = tone === "warning" ? colors.warning : colors.primary;

  return (
    <Pressable onPress={onPress}>
      <Card style={{ borderColor: selected ? accentColor : colors.border }}>
        <View className="flex-row items-center gap-4">
          <Avatar name={player.name} size={48} accentColor={selected ? accentColor : undefined} />
          <View className="flex-1 gap-1">
            <Text style={{ color: colors.textPrimary }} numberOfLines={1} className="text-base font-bold">
              {player.name}
            </Text>
            <Text style={{ color: selected ? accentColor : colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
              {player.position}
            </Text>
          </View>
          <View className="items-end gap-2">
            <Text style={{ color: selected ? accentColor : colors.textSecondary }} className="text-sm font-black">
              {votes} voto{votes === 1 ? "" : "s"}
            </Text>
            <Feather
              name={selected ? "check-circle" : "circle"}
              size={18}
              color={selected ? accentColor : colors.borderStrong}
            />
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

export default function ResumoPeladaScreen() {
  const router = useRouter();
  const { currentGroup, members } = useGroupStore();
  const { peladaSession, votePelada } = useMatchStore();

  const sessionSummary = useMemo(() => buildPeladaSummary(peladaSession, members), [members, peladaSession]);
  const candidates = sessionSummary.participants.length ? sessionSummary.participants : members;
  const topTeamTokens = sessionSummary.topTeam ? getTeamColorTokens(sessionSummary.topTeam.colorKey) : null;

  if (!peladaSession.id || !peladaSession.matches.length) {
    return (
      <AppScreen>
        <EmptyState
          title="Ainda nao existe resumo da pelada"
          description="Feche pelo menos uma partida e encerre a pelada do dia para abrir o resumo completo."
          icon="leaderboard"
        />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View className="gap-6">
        <View className="gap-3">
          <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
            Fechamento do dia
          </Text>
          <Text style={{ color: colors.textPrimary }} className="text-4xl font-black leading-[42px]">
            Resumo da{" "}
            <Text style={{ color: colors.primary }} className="text-4xl font-black">
              pelada
            </Text>
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm leading-6">
            O retrato completo da pelada: numeros, conquistas, historico e votacao final.
          </Text>
        </View>

      <Card>
          <View className="gap-5">
            <View className="flex-row items-center justify-between gap-3">
              <Badge label={peladaSession.status === "encerrada" ? "Pelada encerrada" : "Pelada em andamento"} variant="success" />
              {sessionSummary.drawCount ? (
                <Badge
                  label={`${sessionSummary.drawCount} empate${sessionSummary.drawCount === 1 ? "" : "s"}`}
                  variant="warning"
                />
              ) : null}
            </View>

            <View className="gap-2">
              <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
                Panorama do dia
              </Text>
              <Text
                style={{ color: sessionSummary.topTeam ? topTeamTokens?.accent ?? colors.primary : colors.textPrimary }}
                className="text-3xl font-black leading-9"
              >
                {sessionSummary.topTeam
                  ? `${sessionSummary.topTeam.name} ganhou mais`
                  : "A pelada terminou equilibrada"}
              </Text>
              <Text style={{ color: colors.textSecondary }} className="text-sm leading-6">
                {sessionSummary.topTeam
                  ? `${sessionSummary.topTeam.wins} vitoria${sessionSummary.topTeam.wins === 1 ? "" : "s"} no dia em ${sessionSummary.matchesCount} partida${sessionSummary.matchesCount === 1 ? "" : "s"}.`
                  : "Ninguem abriu vantagem no numero de vitorias durante a pelada."}
              </Text>
            </View>
          </View>
        </Card>

        <View className="gap-3">
          <View className="flex-row gap-3">
            <StatPill label="Gols" value={String(sessionSummary.totalGoals).padStart(2, "0")} valueColor={colors.primary} />
            <StatPill label="Assists" value={String(sessionSummary.totalAssists).padStart(2, "0")} valueColor={colors.info} />
          </View>
          <View className="flex-row gap-3">
            <StatPill label="Tempo" value={`${sessionSummary.totalMinutes}m`} valueColor={colors.warning} />
            <StatPill label="Partidas" value={String(sessionSummary.matchesCount).padStart(2, "0")} />
          </View>
        </View>

        <View className="gap-4">
          <SectionHeader title="Conquistas do dia" />
          <View className="flex-row gap-3">
            <DayBadgeCard
              title="Craque"
              value={sessionSummary.badges.craque}
              icon={<Feather name="emoji-events" size={18} color={colors.primary} />}
              accentColor={colors.primary}
            />
            <DayBadgeCard
              title="Artilheiro"
              value={sessionSummary.badges.artilheiro}
              icon={<AppIcon name="sports-soccer" size={16} color={colors.warning} />}
              accentColor={colors.warning}
            />
          </View>
          <View className="flex-row gap-3">
            <DayBadgeCard
              title="Melhor passe"
              value={sessionSummary.badges.melhorPasse}
              icon={<Feather name="reply" size={18} color={colors.info} />}
              accentColor={colors.info}
            />
            <DayBadgeCard
              title="Paredao"
              value={sessionSummary.badges.paredao}
              icon={<AppIcon name="shield" size={20} color={colors.primary} />}
              accentColor={colors.primary}
            />
          </View>
        </View>

        <View className="gap-4">
          <SectionHeader title="Historico da pelada" />
          <View className="gap-3">
            {sessionSummary.matchHistory.map((item, index) => (
              <Card key={item.id}>
                <View className="gap-3">
                  <View className="flex-row items-center justify-between gap-4">
                    <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
                      Partida {index + 1}
                    </Text>
                    <Badge label={item.status} variant={item.status === "Empate" ? "warning" : "success"} />
                  </View>
                  <View className="flex-row items-center justify-between gap-4">
                    <View className="flex-1 gap-1">
                      <Text style={{ color: colors.textPrimary }} className="text-base font-black">
                        {item.title}
                      </Text>
                      <Text style={{ color: colors.textSecondary }} className="text-sm">
                        {item.durationMinutes} min - {item.totalGoals} gols
                      </Text>
                    </View>
                    <Feather name="local-activity" size={18} color={colors.primary} />
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </View>

        <View className="gap-5">
          <View className="gap-1">
            <SectionHeader title="Votacao final" />
            <Text style={{ color: colors.textSecondary }} className="text-sm leading-6">
              Feche a resenha escolhendo quem foi o destaque e quem mais se enrolou na bola hoje.
            </Text>
          </View>

          <View className="gap-3">
            <EventoCard
              title={`MVP do dia: ${sessionSummary.voteLeaders.mvp}`}
              description="Escolha quem mais decidiu a pelada inteira."
              icon={<Feather name="thumb-up" size={18} color={colors.primary} />}
            />
            <View className="gap-3">
              {candidates.map((player) => (
                <VoteOptionCard
                  key={`mvp-${player.id}`}
                  player={player}
                  votes={peladaSession.votes.mvp.counts[player.id] ?? 0}
                  selected={peladaSession.votes.mvp.selectedPlayerId === player.id}
                  onPress={() => votePelada("mvp", player.id)}
                />
              ))}
            </View>
          </View>

          <View className="gap-3">
            <EventoCard
              title={`Perna de pau: ${sessionSummary.voteLeaders["perna-de-pau"]}`}
              description="Registre aqui quem mais sofreu para encaixar o jogo."
              icon={<Feather name="thumb-down" size={18} color={colors.warning} />}
            />
            <View className="gap-3">
              {candidates.map((player) => (
                <VoteOptionCard
                  key={`perna-${player.id}`}
                  player={player}
                  votes={peladaSession.votes["perna-de-pau"].counts[player.id] ?? 0}
                  selected={peladaSession.votes["perna-de-pau"].selectedPlayerId === player.id}
                  onPress={() => votePelada("perna-de-pau", player.id)}
                  tone="warning"
                />
              ))}
            </View>
          </View>
        </View>

        <View className="gap-3">
          <Button
            label="Voltar ao grupo"
            onPress={() =>
              router.push({
                pathname: "/grupo/[groupId]",
                params: { groupId: currentGroup.id },
              })
            }
          />
          <Button label="Abrir ranking" variant="secondary" onPress={() => router.push("/ranking")} />
        </View>
      </View>
    </AppScreen>
  );
}


