import { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";

import { CompactMatchTimer } from "@/components/partida/CompactMatchTimer";
import { AppScreen } from "@/components/ui/AppScreen";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseMatchesRepository } from "@/services/supabase/matches.repository";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";
import { MatchOccurrenceType } from "@/types/match";
import { Player } from "@/types/player";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { Team } from "@/types/team";

const occurrenceOptions: Array<{
  label: string;
  buttonLabel: string;
  value: MatchOccurrenceType;
  icon: AppIconName;
}> = [
  { label: "Substituicao", buttonLabel: "Registrar substituicao", value: "substituicao", icon: "refresh" },
  { label: "Lesao", buttonLabel: "Registrar lesao", value: "lesao", icon: "local-activity" },
  { label: "Saiu cedo", buttonLabel: "Registrar saida", value: "saida-antecipada", icon: "logout" },
];

function getPositionShortLabel(position: Player["position"]) {
  switch (position) {
    case "Goleiro":
      return "GOL";
    case "Zagueiro":
      return "ZAG";
    case "Lateral":
      return "LAT";
    case "Meio-campo":
      return "MEI";
    case "Atacante":
      return "ATA";
    default:
      return position;
  }
}

function OccurrenceTypeCard({
  label,
  icon,
  selected,
  onPress,
}: {
  label: string;
  icon: AppIconName;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        minHeight: 90,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: selected ? colors.primaryBorder : colors.border,
        backgroundColor: selected ? colors.primarySurface : colors.surface,
      }}
      className="flex-1 items-center justify-center gap-2 px-2 py-3"
    >
      <Feather name={icon} size={22} color={selected ? colors.onPrimary : colors.textMuted} />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.72}
        style={{ color: selected ? colors.onPrimary : colors.textMuted }}
        className="w-full text-center text-[11px] font-black uppercase tracking-[0.2px]"
      >
        {label}
      </Text>
    </Pressable>
  );
}

function ReserveOptionCard({
  player,
  selected,
  onPress,
}: {
  player: Player;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 132,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
      }}
      className="gap-3 px-3 py-4"
    >
      <Avatar name={player.name} size={56} />
      <View className="gap-1">
        <Text style={{ color: colors.textPrimary }} numberOfLines={1} className="text-sm font-bold">
          {player.name}
        </Text>
        <Text style={{ color: selected ? colors.primary : colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
          {getPositionShortLabel(player.position)}
        </Text>
      </View>
    </Pressable>
  );
}

function ActivePlayerOptionCard({
  player,
  selected,
  onPress,
}: {
  player: Player;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
      }}
      className="gap-3 px-3 py-4"
    >
      <View className="flex-row items-center gap-3">
        <Avatar name={player.name} size={42} />
        <View className="min-w-0 flex-1 gap-1">
          <Text numberOfLines={1} style={{ color: colors.textPrimary }} className="text-sm font-bold">
            {player.name}
          </Text>
          <Text style={{ color: selected ? colors.primary : colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
            {getPositionShortLabel(player.position)}
          </Text>
        </View>
        {selected ? (
          <View style={{ backgroundColor: colors.primary }} className="h-7 w-7 items-center justify-center rounded-full">
            <Feather name="check" size={14} color={colors.background} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function TeamPlayerColumn({
  team,
  players,
  selectedPlayerId,
  onSelect,
}: {
  team: Team;
  players: Player[];
  selectedPlayerId?: string;
  onSelect: (playerId: string) => void;
}) {
  const tokens = getTeamColorTokens(team.colorKey);

  return (
    <View className="flex-1 gap-3">
      <View className="gap-1">
        <Text style={{ color: tokens.accent }} className="text-[11px] font-bold uppercase tracking-[1px]">
          {team.shortName}
        </Text>
        <Text style={{ color: colors.textPrimary }} numberOfLines={1} className="text-base font-black">
          {team.name}
        </Text>
      </View>
      <View className="gap-3">
        {players.map((player) => (
          <ActivePlayerOptionCard
            key={player.id}
            player={player}
            selected={selectedPlayerId === player.id}
            onPress={() => onSelect(player.id)}
          />
        ))}
      </View>
    </View>
  );
}

export default function RegistrarOcorrenciaScreen() {
  const router = useRouter();
  const [, setClockTick] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const params = useLocalSearchParams<{ type?: MatchOccurrenceType }>();
  const { members, presentPlayerIds } = useGroupStore();
  const {
    getCurrentTimerSeconds,
    match,
    recordOccurrence,
    selectedOccurrenceType,
    selectedOutPlayerId,
    selectedInPlayerId,
    setSelectedInPlayerId,
    setSelectedOccurrenceType,
    setSelectedOutPlayerId,
    unavailablePlayerIds,
  } = useMatchStore();

  const routeType = Array.isArray(params.type) ? params.type[0] : params.type;
  const activeType = routeType ?? selectedOccurrenceType;
  const hasActiveTeams = match.teams.length > 0;
  const currentTimerSeconds = getCurrentTimerSeconds();
  const activePlayerIds = useMemo(() => new Set(match.teams.flatMap((team) => team.playerIds)), [match.teams]);
  const activePlayers = useMemo(
    () => members.filter((player) => activePlayerIds.has(player.id) && !unavailablePlayerIds.includes(player.id)),
    [activePlayerIds, members, unavailablePlayerIds],
  );
  const activePlayersByTeam = useMemo(
    () =>
      match.teams.map((team) => ({
        team,
        players: members.filter(
          (player) => team.playerIds.includes(player.id) && !unavailablePlayerIds.includes(player.id),
        ),
      })),
    [match.teams, members, unavailablePlayerIds],
  );
  const reservePlayers = useMemo(
    () =>
      members.filter(
        (player) =>
          presentPlayerIds.includes(player.id) &&
          !activePlayerIds.has(player.id) &&
          !unavailablePlayerIds.includes(player.id),
      ),
    [activePlayerIds, members, presentPlayerIds, unavailablePlayerIds],
  );
  const affectedTeam = match.teams.find((team) => team.playerIds.includes(selectedOutPlayerId ?? ""));
  const contextTeam = affectedTeam ?? match.teams[0];
  const teamTokens = getTeamColorTokens(contextTeam?.colorKey ?? "verde");
  const activeOption = occurrenceOptions.find((option) => option.value === activeType);
  const canConfirm =
    !!selectedOutPlayerId &&
    !!selectedInPlayerId &&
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
    if (routeType && routeType !== selectedOccurrenceType) {
      setSelectedOccurrenceType(routeType);
    }
  }, [routeType, selectedOccurrenceType, setSelectedOccurrenceType]);

  useEffect(() => {
    if (!activePlayers.length) {
      return;
    }

    const outPlayerStillAvailable = selectedOutPlayerId
      ? activePlayers.some((player) => player.id === selectedOutPlayerId)
      : false;

    if (!outPlayerStillAvailable) {
      setSelectedOutPlayerId(activePlayers[0].id);
    }
  }, [activePlayers, selectedOutPlayerId, setSelectedOutPlayerId]);

  useEffect(() => {
    if (!reservePlayers.length) {
      return;
    }

    const inPlayerStillAvailable = selectedInPlayerId
      ? reservePlayers.some((player) => player.id === selectedInPlayerId)
      : false;

    if (!inPlayerStillAvailable) {
      setSelectedInPlayerId(reservePlayers[0].id);
    }
  }, [reservePlayers, selectedInPlayerId, setSelectedInPlayerId]);

  async function handleConfirmOccurrence() {
    if (!selectedOutPlayerId || isSubmitting) {
      return;
    }

    if (!selectedInPlayerId) {
      return;
    }

    setIsSubmitting(true);

    try {
      const previousEventCount = match.events.length;

      recordOccurrence({
        type: activeType,
        outPlayerId: selectedOutPlayerId,
        inPlayerId: selectedInPlayerId,
      });

      const nextMatch = useMatchStore.getState().match;
      const latestEvent = nextMatch.events[nextMatch.events.length - 1];

      if (nextMatch.events.length === previousEventCount) {
        Alert.alert(
          "Nao foi possivel registrar a ocorrencia",
          "A partida precisa estar iniciada para atualizar os lances.",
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
          await supabaseMatchesRepository.syncTeams(nextMatch);
        } catch (_error) {
          Alert.alert(
            "Ocorrencia registrada localmente",
            "O lance entrou no app, mas ainda nao consegui sincronizar essa alteracao com o Supabase.",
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
          label={isSubmitting ? "Salvando..." : activeOption?.buttonLabel ?? "Registrar ocorrencia"}
          variant="team"
          teamColorKey={contextTeam?.colorKey}
          disabled={!canConfirm}
          onPress={() => void handleConfirmOccurrence()}
          rightIcon={<Feather name="check" size={18} color={contextTeam ? teamTokens.onSolid : colors.onPrimary} />}
        />
      }
      scrollProps={{ contentContainerStyle: { paddingBottom: 20, gap: 20 } }}
    >
      {hasActiveTeams ? (
        <>
          <CompactMatchTimer
            seconds={currentTimerSeconds}
            status={match.status}
            maxSeconds={match.durationMinutes * 60}
          />

          <View className="gap-2">
            <Text style={{ color: colors.primary }} className="text-[11px] font-bold uppercase tracking-[1.2px]">
              Registrar ocorrencia
            </Text>
            <Text style={{ color: colors.textPrimary }} className="text-[34px] font-black leading-[36px]">
              TIME <Text style={{ color: teamTokens.accent }}>{(contextTeam?.name ?? "EM JOGO").toUpperCase()}</Text>
            </Text>
            <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
              Selecione o tipo, aponte o jogador e confirme o registro.
            </Text>
          </View>

          <View className="flex-row gap-3">
            {occurrenceOptions.map((option) => (
              <OccurrenceTypeCard
                key={option.value}
                label={option.label}
                icon={option.icon}
                selected={option.value === activeType}
                onPress={() => {
                  setSelectedOccurrenceType(option.value);
                  router.replace({ pathname: "/registrar-ocorrencia", params: { type: option.value } });
                }}
              />
            ))}
          </View>

          <View className="gap-3">
            <Text style={{ color: colors.textPrimary }} className="text-[13px] font-bold uppercase tracking-[1px]">
              {activeType === "substituicao" ? "Quem sai?" : "Quem foi envolvido?"}
            </Text>
            {activePlayers.length ? (
              <View className="flex-row items-start gap-3">
                {activePlayersByTeam.map(({ team, players }) => (
                  <TeamPlayerColumn
                    key={team.id}
                    team={team}
                    players={players}
                    selectedPlayerId={selectedOutPlayerId}
                    onSelect={setSelectedOutPlayerId}
                  />
                ))}
              </View>
            ) : (
              <EmptyState
                title="Nao ha jogadores ativos para selecionar"
                description="Quando a rodada estiver em andamento, os atletas em campo aparecem aqui para registrar a ocorrencia."
                icon="groups"
              />
            )}
          </View>

          {reservePlayers.length ? (
            <View className="gap-3">
              <Text style={{ color: colors.textMuted }} className="text-[12px] font-bold uppercase tracking-[1px]">
                Quem entra
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {reservePlayers.map((player) => (
                  <ReserveOptionCard
                    key={player.id}
                    player={player}
                    selected={selectedInPlayerId === player.id}
                    onPress={() => setSelectedInPlayerId(player.id)}
                  />
                ))}
              </ScrollView>
            </View>
          ) : (
            <EmptyState
              title="Nao ha reserva disponivel"
              description="Para registrar essa ocorrencia, marque um reserva na lista de presenca."
              icon="groups"
            />
          )}
        </>
      ) : (
        <EmptyState
          title="Nenhuma rodada ativa para registrar ocorrencia"
          description="Volte para os times sorteados e comece a partida antes de lancar lesao, substituicao ou saida."
          icon="warning-amber"
          actionLabel="Abrir times sorteados"
          onAction={() => router.push("/times-sorteados")}
        />
      )}
    </AppScreen>
  );
}

