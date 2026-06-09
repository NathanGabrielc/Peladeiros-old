import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { TeamColorPicker } from "@/components/partida/TeamColorPicker";
import { TeamCard } from "@/components/partida/TeamCard";
import { AppScreen } from "@/components/ui/AppScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { useGroupStore } from "@/store/useGroupStore";
import { createDefaultTeams } from "@/utils/group";

export default function PersonalizarEquipesScreen() {
  const router = useRouter();
  const { currentGroup, teams, members, updateTeamAppearance } = useGroupStore();
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id ?? "");

  const team = useMemo(
    () => teams.find((item) => item.id === selectedTeamId) ?? teams[0],
    [selectedTeamId, teams],
  );
  const teamPlayers = useMemo(
    () => members.filter((player) => team?.playerIds.includes(player.id)),
    [members, team],
  );
  const hasPreparedTeams = teams.some(
    (currentTeam) => currentTeam.playerIds.length || (currentTeam.benchIds?.length ?? 0) > 0,
  );
  const canCustomizeTeams = currentGroup.managementMode === "completo";

  function handleRestoreDefaults() {
    if (!team) {
      return;
    }

    const defaultTeam = createDefaultTeams().find((item) => item.id === team.id);

    if (!defaultTeam) {
      return;
    }

    updateTeamAppearance(team.id, {
      name: defaultTeam.name,
      shortName: defaultTeam.shortName,
      colorKey: defaultTeam.colorKey,
    });
  }

  return (
    <AppScreen>
      <ScreenHeader
        eyebrow="Identidade dos times"
        title="Personalizar"
        highlight="equipes"
        subtitle="Nome, sigla e cor precisam virar leitura rapida no placar, nos botoes de gol e na timeline."
        compact
      />

      {!canCustomizeTeams ? (
        <EmptyState
          title="Personalizacao disponivel no PRO"
          description="Esse grupo esta no modo simples. Para editar nome, sigla e cor das equipes, use um grupo no modo completo."
          icon="lock"
          actionLabel="Voltar aos times"
          onAction={() => router.push("/times-sorteados")}
        />
      ) : hasPreparedTeams && team ? (
        <>
          <SegmentedControl
            options={teams.map((item) => ({ label: item.name, value: item.id }))}
            value={team.id}
            onChange={setSelectedTeamId}
          />

          <StatusBanner
            title="Impacto no app inteiro"
            message="O que voce define aqui aparece nos cards dos times, no placar, nos botoes de gol e nos eventos da partida."
          />

          <View className="gap-4">
            <View className="gap-2">
              <Text style={{ color: colors.textSecondary }} className="text-sm font-semibold">
                Nome do time
              </Text>
              <Input
                value={team.name}
                onChangeText={(value) => updateTeamAppearance(team.id, { name: value })}
                placeholder="Ex.: Galacticos FC"
              />
            </View>
            <View className="gap-2">
              <Text style={{ color: colors.textSecondary }} className="text-sm font-semibold">
                Sigla curta para o placar
              </Text>
              <Input
                value={team.shortName}
                onChangeText={(value) =>
                  updateTeamAppearance(team.id, { shortName: value.toUpperCase().slice(0, 3) })
                }
                placeholder="Ex.: GAL"
                maxLength={3}
                autoCapitalize="characters"
              />
            </View>
            <View className="gap-3">
              <Text style={{ color: colors.textSecondary }} className="text-sm font-semibold">
                Cor do time
              </Text>
              <TeamColorPicker
                value={team.colorKey}
                onChange={(colorKey) => updateTeamAppearance(team.id, { colorKey })}
              />
            </View>
          </View>

          <TeamCard team={team} players={teamPlayers} showPreview />

          <Card>
            <View className="gap-4">
              <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
                Preview de uso no jogo
              </Text>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Button label={`Gol ${team.shortName}`} variant="team" teamColorKey={team.colorKey} />
                </View>
                <View className="flex-1">
                  <Button label="Restaurar padrao" variant="secondary" onPress={handleRestoreDefaults} />
                </View>
              </View>
              <View
                style={{ backgroundColor: colors.backgroundMuted, borderColor: colors.border }}
                className="rounded-2xl border px-4 py-3"
              >
                <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
                  Exemplo de evento: gol de {teamPlayers[0]?.name ?? "um jogador"} para {team.name}.
                </Text>
              </View>
            </View>
          </Card>
        </>
      ) : (
        <EmptyState
          title="Ainda nao ha times preparados"
          description="Marque a presenca e configure a rodada antes de personalizar nomes e cores das equipes."
          icon="shuffle"
          actionLabel="Abrir configuracao"
          onAction={() => router.push("/configurar-partida")}
        />
      )}

      <View className="gap-3">
        <Button
          label="Salvar e ver times sorteados"
          disabled={!hasPreparedTeams || !canCustomizeTeams}
          onPress={() => router.push("/times-sorteados")}
          rightIcon={<Feather name="arrow-forward" size={18} color={colors.onPrimary} />}
        />
      </View>
    </AppScreen>
  );
}

