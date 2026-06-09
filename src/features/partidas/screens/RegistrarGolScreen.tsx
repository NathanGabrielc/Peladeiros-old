import { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { CompactMatchTimer } from "@/components/partida/CompactMatchTimer";
import { JogadorCard } from "@/components/jogador/JogadorCard";
import { AppScreen } from "@/components/ui/AppScreen";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseMatchesRepository } from "@/services/supabase/matches.repository";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";
import { Player } from "@/types/player";

function AssistOptionCard({
  player,
  selected,
  onPress,
}: {
  player?: Player;
  selected: boolean;
  onPress: () => void;
}) {
  const isNone = !player;

  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 112,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
      }}
      className="gap-3 px-3 py-4"
    >
      <View className="items-start">
        {isNone ? (
          <View
            style={{
              backgroundColor: colors.surfaceStrong,
              borderColor: colors.borderStrong,
              borderRadius: radius.md,
            }}
            className="h-14 w-14 items-center justify-center border"
          >
                    <Feather name="block" size={20} color={selected ? colors.primary : colors.textMuted} />
          </View>
        ) : (
          <Avatar name={player.name} size={56} />
        )}
      </View>

      <View className="gap-1">
        <Text style={{ color: colors.textPrimary }} numberOfLines={1} className="text-sm font-bold">
          {isNone ? "Sem assistencia" : player.name}
        </Text>
        <Text style={{ color: selected ? colors.primary : colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
          {isNone ? "Opcional" : player.position}
        </Text>
      </View>
    </Pressable>
  );
}

export default function RegistrarGolScreen() {
  const router = useRouter();
  const [, setClockTick] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const params = useLocalSearchParams<{ teamId?: string }>();
  const { members, teams } = useGroupStore();
  const {
    getCurrentTimerSeconds,
    match,
    recordGoal,
    selectedAssistId,
    selectedScorerId,
    setSelectedAssistId,
    setSelectedScorerId,
  } = useMatchStore();

  const activeTeams = match.teams.length ? match.teams : teams.slice(0, 2);
  const hasActiveTeams = activeTeams.length > 0;
  const selectedTeamId = Array.isArray(params.teamId) ? params.teamId[0] : params.teamId;
  const selectedTeam = activeTeams.find((team) => team.id === selectedTeamId) ?? activeTeams[0];
  const tokens = getTeamColorTokens(selectedTeam?.colorKey ?? "verde");
  const currentTimerSeconds = getCurrentTimerSeconds();
  const teamPlayers = useMemo(
    () => members.filter((player) => selectedTeam?.playerIds.includes(player.id)),
    [members, selectedTeam],
  );
  const assistOptions = teamPlayers.filter((player) => player.id !== selectedScorerId);
  const selectedScorerName = teamPlayers.find((player) => player.id === selectedScorerId)?.name;
  const canConfirm =
    !!selectedTeam &&
    !!selectedScorerId &&
    !!teamPlayers.length &&
    match.status !== "pre-jogo" &&
    match.status !== "finalizada" &&
    !isSubmitting;

  useEffect(() => {
    if (match.status !== "ao-vivo") {
      return undefined;
    }

    const interval = setInterval(() => {
      setClockTick((current) => current + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [match.status]);

  useEffect(() => {
    if (!teamPlayers.length) {
      return;
    }

    const scorerStillAvailable = selectedScorerId
      ? teamPlayers.some((player) => player.id === selectedScorerId)
      : false;

    if (!scorerStillAvailable) {
      setSelectedScorerId(teamPlayers[0].id);
    }
  }, [selectedScorerId, setSelectedScorerId, teamPlayers]);

  useEffect(() => {
    if (!selectedAssistId) {
      return;
    }

    const assistStillAvailable = teamPlayers.some(
      (player) => player.id === selectedAssistId && player.id !== selectedScorerId,
    );

    if (!assistStillAvailable) {
      setSelectedAssistId(null);
    }
  }, [selectedAssistId, selectedScorerId, setSelectedAssistId, teamPlayers]);

  async function handleConfirmGoal() {
    if (!selectedTeam || !selectedScorerId || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const previousEventCount = match.events.length;
      const previousScore = match.scoreByTeamId[selectedTeam.id] ?? 0;

      recordGoal({
        teamId: selectedTeam.id,
        scorerId: selectedScorerId,
        assistId: selectedAssistId,
      });

      const nextMatch = useMatchStore.getState().match;
      const latestEvent = nextMatch.events[nextMatch.events.length - 1];
      const nextScore = nextMatch.scoreByTeamId[selectedTeam.id] ?? 0;

      if (nextMatch.events.length === previousEventCount || nextScore === previousScore) {
        Alert.alert(
          "Nao foi possivel registrar o gol",
          "A partida precisa estar iniciada para atualizar placar e lances.",
        );
        return;
      }

      if (hasSupabaseConfig && nextMatch.id && !nextMatch.id.startsWith("match-") && latestEvent) {
        try {
          await supabaseMatchesRepository.persistEvent({
            matchId: nextMatch.id,
            timerSeconds: nextMatch.timerSeconds,
            event: latestEvent,
          });
        } catch (_error) {
          Alert.alert(
            "Gol registrado localmente",
            "O placar foi atualizado no app, mas esse lance ainda nao sincronizou com o Supabase.",
          );
        }
      }

      router.replace("/jogo-ao-vivo");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AppScreen
      bottomBar={
        <Button
          label={
            isSubmitting
              ? "Salvando..."
              : selectedAssistId
                ? "Confirmar gol + assist"
                : "Confirmar gol"
          }
          variant="team"
          teamColorKey={selectedTeam?.colorKey}
          disabled={!canConfirm}
          onPress={() => void handleConfirmGoal()}
          rightIcon={<Feather name="check" size={18} color={selectedTeam ? tokens.onSolid : colors.onPrimary} />}
        />
      }
      scrollProps={{ contentContainerStyle: { paddingBottom: 20, gap: 20 } }}
    >
      {hasActiveTeams && selectedTeam ? (
        <>
          <CompactMatchTimer
            seconds={currentTimerSeconds}
            status={match.status}
            maxSeconds={match.durationMinutes * 60}
          />

          <View className="gap-2">
            <Text style={{ color: colors.primary }} className="text-[11px] font-bold uppercase tracking-[1.2px]">
              Registrar gol
            </Text>
            <Text style={{ color: colors.textPrimary }} className="text-[34px] font-black leading-[36px]">
              TIME <Text style={{ color: tokens.accent }}>{selectedTeam.name.toUpperCase()}</Text>
            </Text>
            <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
              Selecione o autor do gol para o placar.
            </Text>
          </View>

          {teamPlayers.length ? (
            <View className="gap-3">
              <View className="gap-3">
                {teamPlayers.map((player) => (
                  <JogadorCard
                    key={player.id}
                    player={player}
                    selected={selectedScorerId === player.id}
                    caption={
                      player.id === selectedTeam.playerIds[0]
                        ? "Autor mais provavel"
                        : `${player.position} - camisa ${player.number}`
                    }
                    trailing={
                      selectedScorerId === player.id ? (
                        <View
                          style={{ backgroundColor: colors.primary }}
                          className="h-8 w-8 items-center justify-center rounded-full"
                        >
                          <Feather name="check" size={16} color={colors.background} />
                        </View>
                      ) : undefined
                    }
                    onPress={() => setSelectedScorerId(player.id)}
                  />
                ))}
              </View>
            </View>
          ) : (
            <EmptyState
              title="Esse time esta sem jogadores em campo"
              description="Volte para o jogo e confira se houve alguma saida ou substituicao antes de registrar o lance."
          icon="groups"
            />
          )}

          <View className="gap-3">
            <Text style={{ color: colors.textMuted }} className="text-[12px] font-bold uppercase tracking-[1px]">
              Assistencia (opcional)
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <AssistOptionCard
                selected={selectedAssistId === null}
                onPress={() => setSelectedAssistId(null)}
              />
              {assistOptions.map((player) => (
                <AssistOptionCard
                  key={player.id}
                  player={player}
                  selected={selectedAssistId === player.id}
                  onPress={() => setSelectedAssistId(player.id)}
                />
              ))}
            </ScrollView>
          </View>

          <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
            {selectedScorerName
              ? selectedAssistId
                ? `Vai entrar no placar: gol de ${selectedScorerName} com assistencia registrada.`
                : `Vai entrar no placar: gol de ${selectedScorerName}.`
              : "Selecione quem marcou para liberar a confirmacao."}
          </Text>
        </>
      ) : (
        <EmptyState
          title="Ainda nao ha times ativos"
          description="Volte para os times sorteados e inicie uma rodada real antes de registrar um gol."
          icon="my-location"
          actionLabel="Abrir times sorteados"
          onAction={() => router.push("/times-sorteados")}
        />
      )}
    </AppScreen>
  );
}

