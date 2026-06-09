import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { MatchSetupCard } from "@/components/partida/MatchSetupCard";
import { AppScreen } from "@/components/ui/AppScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StatPill } from "@/components/ui/StatPill";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";

function finishByLabel(value: "tempo" | "gols" | "ambos") {
  if (value === "tempo") return "tempo";
  if (value === "gols") return "gols";
  return "tempo ou gols";
}

function rotationLabel(value: "vencedor-fica" | "fixo") {
  return value === "vencedor-fica" ? "vencedor fica" : "rodizio fixo";
}

function buildRoundHint(confirmedPlayers: number, playersPerTeam: number) {
  const minimumForRound = playersPerTeam * 2;

  if (confirmedPlayers < minimumForRound) {
    return `Com ${confirmedPlayers} confirmados, ainda faltam ${minimumForRound - confirmedPlayers} para fechar dois times de ${playersPerTeam}.`;
  }

  if (confirmedPlayers > minimumForRound) {
    return `Com ${confirmedPlayers} confirmados, o app monta dois times e deixa a sobra no rodizio.`;
  }

  return `Com ${confirmedPlayers} confirmados, a rodada fecha certinha em dois times de ${playersPerTeam}.`;
}

function getSuggestedPlayersPerTeam(confirmedPlayers: number) {
  if (confirmedPlayers >= 22) {
    return 11;
  }

  if (confirmedPlayers >= 14) {
    return 7;
  }

  return 5;
}

export default function ConfigurarPartidaScreen() {
  const router = useRouter();
  const {
    setup,
    setDurationMinutes,
    setFinishBy,
    setGoalsToWin,
    setPlayersPerTeam,
    setRotationType,
  } = useMatchStore();
  const { currentGroup, generateTeamsFromPresence, presentPlayerIds } =
    useGroupStore();
  const canAdvance = presentPlayerIds.length >= 2;
  const canBuildDefaultRound =
    presentPlayerIds.length >= setup.playersPerTeam * 2;
  const canCustomizeAfterDraw = currentGroup.managementMode === "completo";
  const suggestedPlayersPerTeam = getSuggestedPlayersPerTeam(
    presentPlayerIds.length,
  );
  const shouldSuggestFormat = suggestedPlayersPerTeam !== setup.playersPerTeam;

  function goToSortedTeams() {
    generateTeamsFromPresence(setup.playersPerTeam);
    router.push("/times-sorteados");
  }

  return (
    <AppScreen>
      <ScreenHeader
        eyebrow="Partida de hoje"
        title="Ajuste o formato"
        subtitle="Defina o essencial e gere os times."
        compact
      />

      <View className="flex-row gap-3">
        <StatPill label="Confirmados" value={String(presentPlayerIds.length)} />
        <StatPill
          label="Modo"
          value={
            currentGroup.managementMode === "rapido" ? "Simples" : "Completo"
          }
        />
      </View>

      {shouldSuggestFormat ? (
        <Card>
          <View className="flex-row items-center gap-4">
            <View
              style={{ backgroundColor: colors.surfaceElevated }}
              className="h-12 w-12 items-center justify-center rounded-2xl"
            >
              <Feather name="bolt" size={20} color={colors.primary} />
            </View>
            <View className="flex-1 gap-1">
              <Text
                style={{ color: colors.textPrimary }}
                className="text-base font-bold"
              >
                Sugestao do app
              </Text>
              <Text
                style={{ color: colors.textSecondary }}
                className="text-sm leading-5"
              >
                Com {presentPlayerIds.length} confirmados, o formato mais natural agora e {suggestedPlayersPerTeam}x{suggestedPlayersPerTeam}.
              </Text>
            </View>
            <Button
              label={`Usar ${suggestedPlayersPerTeam}x${suggestedPlayersPerTeam}`}
              size="sm"
              fullWidth={false}
              onPress={() => setPlayersPerTeam(suggestedPlayersPerTeam)}
            />
          </View>
        </Card>
      ) : null}

      <MatchSetupCard
        setup={setup}
        hideModeSection
        title="Parametros da partida"
        description="Essas escolhas valem so para a rodada atual."
        onModeChange={() => undefined}
        onPlayersPerTeamChange={setPlayersPerTeam}
        onFinishByChange={setFinishBy}
        onRotationTypeChange={setRotationType}
        onDurationChange={setDurationMinutes}
        onGoalsToWinChange={setGoalsToWin}
      />

      <Card>
        <View className="flex-row items-center gap-4">
          <View
            style={{ backgroundColor: colors.surfaceElevated }}
            className="h-12 w-12 items-center justify-center rounded-2xl"
          >
              <Feather name="tune" size={20} color={colors.primary} />
          </View>
          <View className="flex-1 gap-1">
            <Text
              style={{ color: colors.textPrimary }}
              className="text-base font-bold"
            >
              Resumo da configuracao
            </Text>
            <Text
              style={{ color: colors.textSecondary }}
              className="text-sm leading-5"
            >
              {setup.playersPerTeam}x{setup.playersPerTeam}, {setup.durationMinutes} min, encerra por {finishByLabel(setup.finishBy)} e usa {rotationLabel(setup.rotationType)}.
              {setup.finishBy !== "tempo"
                ? ` Meta de ${setup.goalsToWin} gols para fechar a rodada.`
                : ""}
            </Text>
          </View>
        </View>
      </Card>

      <StatusBanner tone={canBuildDefaultRound ? "success" : "warning"} message={buildRoundHint(presentPlayerIds.length, setup.playersPerTeam)} />

      {canCustomizeAfterDraw ? (
        <StatusBanner
          title="Ajuste fino liberado"
          message="Depois do sorteio, voce pode mexer em nome, sigla e cor das equipes."
        />
      ) : null}

      <Button
        label="Gerar times"
        disabled={!canAdvance}
        onPress={goToSortedTeams}
        rightIcon={<Feather name="shuffle" size={18} color={colors.onPrimary} />}
      />
    </AppScreen>
  );
}

