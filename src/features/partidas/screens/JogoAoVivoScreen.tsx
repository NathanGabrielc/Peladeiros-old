import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Alert, View } from "react-native";

import { BotaoGol } from "@/components/partida/BotaoGol";
import { Placar } from "@/components/partida/Placar";
import { TimelineItem } from "@/components/partida/TimelineItem";
import { AppScreen } from "@/components/ui/AppScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { colors } from "@/design-system/tokens/colors";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseMatchesRepository } from "@/services/supabase/matches.repository";
import { useMatchStore } from "@/store/useMatchStore";

export default function JogoAoVivoScreen() {
  const router = useRouter();
  const [, setClockTick] = useState(0);
  const [pendingAction, setPendingAction] = useState<"status" | "timer" | "undo" | "end" | null>(null);
  const [showFullTimeline, setShowFullTimeline] = useState(false);
  const {
    endMatch,
    getCurrentTimerSeconds,
    match,
    pauseMatch,
    resetTimer,
    resumeMatch,
    setup,
    undoLastAction,
  } = useMatchStore();

  const hasLiveTeams = match.teams.length >= 2;
  const [homeTeam, awayTeam] = hasLiveTeams ? match.teams : [undefined, undefined];
  const currentTimerSeconds = getCurrentTimerSeconds();
  const lastEvent = match.events[match.events.length - 1];
  const isPaused = match.status === "pausada";
  const isLive = match.status === "ao-vivo";
  const reversedEvents = useMemo(() => [...match.events].reverse(), [match.events]);
  const visibleEvents = showFullTimeline ? reversedEvents : reversedEvents.slice(0, 3);

  useEffect(() => {
    if (!isLive) {
      return undefined;
    }

    const interval = setInterval(() => {
      setClockTick((current) => current + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isLive]);

  async function handleToggleClock() {
    if (pendingAction) {
      return;
    }

    setPendingAction("status");

    try {
      if (isPaused) {
        resumeMatch();
      } else {
        pauseMatch();
      }

      const nextMatch = useMatchStore.getState().match;

      if (hasSupabaseConfig && nextMatch.id && !nextMatch.id.startsWith("match-")) {
        try {
          await supabaseMatchesRepository.updateStatus({
            matchId: nextMatch.id,
            status: nextMatch.status,
            timerSeconds: nextMatch.timerSeconds,
          });
        } catch (_error) {
          Alert.alert(
            "Relogio atualizado localmente",
            "O estado da partida mudou no app, mas ainda nao consegui sincronizar esse status com o Supabase.",
          );
        }
      }
    } finally {
      setPendingAction(null);
    }
  }

  async function handleResetTimer() {
    if (pendingAction || match.status === "finalizada" || match.status === "pre-jogo") {
      return;
    }

    setPendingAction("timer");

    try {
      resetTimer();
      const nextMatch = useMatchStore.getState().match;

      if (hasSupabaseConfig && nextMatch.id && !nextMatch.id.startsWith("match-")) {
        try {
          await supabaseMatchesRepository.updateTimer(nextMatch.id, nextMatch.timerSeconds);
        } catch (_error) {
          Alert.alert(
            "Tempo zerado localmente",
            "O cronometro foi corrigido no app, mas ainda nao consegui sincronizar esse ajuste com o Supabase.",
          );
        }
      }
    } finally {
      setPendingAction(null);
    }
  }

  async function handleUndoLastAction() {
    if (pendingAction || !lastEvent || match.status === "finalizada") {
      return;
    }

    setPendingAction("undo");

    try {
      undoLastAction();
      const nextMatch = useMatchStore.getState().match;

      if (hasSupabaseConfig && nextMatch.id && !nextMatch.id.startsWith("match-")) {
        try {
          await supabaseMatchesRepository.syncTeams(nextMatch);
          await supabaseMatchesRepository.syncEvents(nextMatch);
          await supabaseMatchesRepository.updateStatus({
            matchId: nextMatch.id,
            status: nextMatch.status,
            timerSeconds: nextMatch.timerSeconds,
          });
        } catch (_error) {
          Alert.alert(
            "Lance desfeito localmente",
            "A correcao entrou no app, mas ainda nao consegui alinhar o estado remoto da rodada no Supabase.",
          );
        }
      }
    } finally {
      setPendingAction(null);
    }
  }

  async function handleEndCurrentMatch() {
    if (pendingAction) {
      return;
    }

    setPendingAction("end");

    try {
      endMatch();
      const completedMatch = useMatchStore.getState().match;

      if (hasSupabaseConfig && completedMatch.id && !completedMatch.id.startsWith("match-")) {
        try {
          await supabaseMatchesRepository.syncTeams(completedMatch);
          await supabaseMatchesRepository.syncEvents(completedMatch);
          await supabaseMatchesRepository.finalizeMatch(completedMatch);
        } catch (_error) {
          Alert.alert(
            "Partida encerrada localmente",
            "O resumo foi fechado no app, mas ainda nao consegui sincronizar o encerramento completo com o Supabase.",
          );
        }
      }

      router.push("/resumo-partida");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <AppScreen scrollProps={{ contentContainerStyle: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32, gap: 16 } }}>
      {hasLiveTeams && homeTeam && awayTeam ? (
        <>
          <Placar
            homeTeam={homeTeam}
            awayTeam={awayTeam}
            homeScore={match.scoreByTeamId[homeTeam.id] ?? 0}
            awayScore={match.scoreByTeamId[awayTeam.id] ?? 0}
            timerSeconds={Math.min(currentTimerSeconds, setup.durationMinutes * 60)}
            maxTimerSeconds={setup.durationMinutes * 60}
            status={match.status}
            onToggleClock={() => void handleToggleClock()}
            toggleDisabled={pendingAction !== null && pendingAction !== "status"}
            togglePending={pendingAction === "status"}
            onResetTimer={() => {
              Alert.alert(
                "Zerar cronometro?",
                "Use isso quando a partida tiver sido retomada ou iniciada por engano. O tempo volta para 00:00, sem mexer no placar.",
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Zerar agora",
                    style: "destructive",
                    onPress: () => {
                      void handleResetTimer();
                    },
                  },
                ],
              );
            }}
            resetDisabled={match.status === "finalizada" || match.status === "pre-jogo" || pendingAction !== null}
            resetPending={pendingAction === "timer"}
          />

          <View className="flex-row gap-3">
            <BotaoGol
              team={homeTeam}
              onPress={() => router.push({ pathname: "/registrar-gol", params: { teamId: homeTeam.id } })}
            />
            <BotaoGol
              team={awayTeam}
              onPress={() => router.push({ pathname: "/registrar-gol", params: { teamId: awayTeam.id } })}
            />
          </View>

          <Button
            label="Ocorrencia"
            size="sm"
            variant="secondary"
            onPress={() => router.push("/registrar-ocorrencia")}
              leftIcon={<Feather name="content-paste" size={16} color={colors.textPrimary} />}
            rightIcon={<Feather name="chevron-right" size={16} color={colors.textMuted} />}
          />

          <Card>
            <View className="gap-4">
              <SectionHeader
                title="Ultimos lances"
                actionSlot={
                  <View className="flex-row items-center gap-2">
                    <Button
                      label={pendingAction === "undo" ? "Sincronizando..." : "Desfazer"}
                      size="sm"
                      variant="ghost"
                      fullWidth={false}
                      disabled={!lastEvent || match.status === "finalizada" || pendingAction !== null}
                      onPress={() => void handleUndoLastAction()}
                    />
                    {match.events.length > 3 ? (
                      <Button
                        label={showFullTimeline ? "Ver menos" : "Ver tudo"}
                        size="sm"
                        variant="ghost"
                        fullWidth={false}
                        onPress={() => setShowFullTimeline((current) => !current)}
                      />
                    ) : null}
                  </View>
                }
              />
              {match.events.length ? (
                <View>
                  {visibleEvents.map((event) => {
                    const team = match.teams.find((item) => item.id === event.teamId) ?? homeTeam;
                    return <TimelineItem key={event.id} event={event} team={team} />;
                  })}
                </View>
              ) : (
                <EmptyState
                  title="A rodada acabou de comecar"
                  description="Os gols e ocorrencias registrados aparecem aqui em ordem, com hora e contexto do lance."
                  icon="local-activity"
                />
              )}
            </View>
          </Card>

          <Button
            label={pendingAction === "end" ? "Encerrando..." : "Encerrar partida"}
            variant="danger"
            disabled={pendingAction !== null}
            onPress={() => {
              Alert.alert(
                "Encerrar partida?",
                `O placar atual esta ${match.scoreByTeamId[homeTeam.id] ?? 0} x ${match.scoreByTeamId[awayTeam.id] ?? 0}. Depois disso, o resumo e o historico serao fechados.`,
                [
                  { text: "Continuar jogo", style: "cancel" },
                  {
                    text: "Encerrar agora",
                    style: "destructive",
                    onPress: () => {
                      void handleEndCurrentMatch();
                    },
                  },
                ],
              );
            }}
            rightIcon={<Feather name="flag" size={18} color={colors.onDanger} />}
          />
        </>
      ) : (
        <EmptyState
          title="A rodada ainda nao foi iniciada"
          description="Volte para os times sorteados e comece uma partida real antes de abrir a central ao vivo."
          icon="play-circle-filled"
          actionLabel="Abrir times sorteados"
          onAction={() => router.push("/times-sorteados")}
        />
      )}
    </AppScreen>
  );
}

