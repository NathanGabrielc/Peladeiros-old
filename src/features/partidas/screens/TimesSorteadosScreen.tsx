import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Alert, Text, View } from "react-native";

import { TeamCard } from "@/components/partida/TeamCard";
import { AppScreen } from "@/components/ui/AppScreen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatPill } from "@/components/ui/StatPill";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseMatchesRepository } from "@/services/supabase/matches.repository";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";

export default function TimesSorteadosScreen() {
  const router = useRouter();
  const { currentGroup, members, presentPlayerIds, reshuffleTeams, teams } = useGroupStore();
  const { setup, startMatch } = useMatchStore();
  const [isStarting, setIsStarting] = useState(false);
  const activeTeams = teams.slice(0, 2);
  const waitingTeam = teams[2];
  const hasPreparedTeams = activeTeams.length >= 2 && activeTeams.every((team) => team.playerIds.length > 0);
  const canCustomizeTeams = currentGroup.managementMode === "completo";

  const resolvePlayers = useMemo(
    () => (ids: string[]) => members.filter((player) => ids.includes(player.id)),
    [members],
  );

  async function handleStartLiveMatch() {
    if (!hasPreparedTeams || isStarting) {
      return;
    }

    setIsStarting(true);

    try {
      if (hasSupabaseConfig && currentGroup.id) {
        const remoteSession = await supabaseMatchesRepository.createMatchSession({
          groupId: currentGroup.id,
          title: currentGroup.name ? `Rodada de ${currentGroup.name}` : "Pelada de hoje",
          setup,
          activeTeams,
          waitingTeam,
          presentPlayerIds,
        });

        startMatch({
          activeTeams: remoteSession.activeTeams,
          waitingTeam: remoteSession.waitingTeam,
          matchId: remoteSession.matchId,
          title: currentGroup.name ? `Rodada de ${currentGroup.name}` : "Pelada de hoje",
        });
      } else {
        startMatch({
          activeTeams,
          waitingTeam,
        });
      }

      router.push("/jogo-ao-vivo");
    } catch (_error) {
      Alert.alert(
        "Nao consegui iniciar a rodada",
        "A partida nao foi criada no Supabase. Confira sua conexao e tente de novo.",
      );
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <AppScreen>
      <ScreenHeader
        eyebrow="Sorteio concluido"
        title="Times da rodada"
        subtitle="Revise, ajuste se quiser e comece."
        compact
      />

      <View className="flex-row gap-3">
        <StatPill label="Formato" value={`${setup.playersPerTeam}x${setup.playersPerTeam}`} />
        <StatPill label="Presentes" value={String(presentPlayerIds.length)} />
        <StatPill label="Duracao" value={`${setup.durationMinutes} min`} />
      </View>

      {hasPreparedTeams ? (
        <>
        <Card>
            <View className="gap-3">
              <View className="flex-row items-start justify-between gap-4">
                <View className="flex-1 gap-2">
                  <Text style={{ color: colors.textPrimary }} className="text-xl font-black">
                    Tudo pronto para jogar
                  </Text>
                  <Text style={{ color: colors.textSecondary }} className="text-base leading-6">
                    Os times ja estao montados. Se estiver ok, entre direto no ao vivo.
                  </Text>
                </View>
                <Badge label="Pronto" variant="success" />
              </View>
              <Button
                label={isStarting ? "Iniciando..." : "Iniciar partida"}
                size="lg"
                disabled={isStarting}
                onPress={() => void handleStartLiveMatch()}
          leftIcon={<Feather name="play-circle-filled" size={18} color={colors.onPrimary} />}
              />
            </View>
          </Card>

          <StatusBanner message={waitingTeam?.playerIds.length ? "O terceiro bloco funciona como time de fora." : "A rodada fecha em dois times sem sobra."} />

          <SectionHeader title="Equipes da rodada" actionLabel={`${activeTeams.length} times`} />
          <View className="gap-4">
            {activeTeams.map((team) => (
              <TeamCard key={team.id} team={team} players={resolvePlayers(team.playerIds)} />
            ))}
          </View>

          {waitingTeam?.playerIds.length ? (
            <Card>
              <View className="gap-4">
                <View className="flex-row items-center justify-between gap-4">
                  <View className="gap-1">
                    <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
                      Rodizio
                    </Text>
                    <Text style={{ color: colors.textPrimary }} className="text-[26px] font-black">
                      Time de fora
                    </Text>
                  </View>
                  <View style={{ backgroundColor: colors.surfaceElevated }} className="h-12 w-12 items-center justify-center rounded-2xl">
            <Feather name="schedule" size={18} color={colors.warning} />
                  </View>
                </View>
                <TeamCard team={waitingTeam} players={resolvePlayers(waitingTeam.playerIds)} />
              </View>
            </Card>
          ) : null}

          <Card>
            <View className="gap-4">
              <SectionHeader title="Ajustar antes de comecar" actionLabel="Opcional" />
              <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
                Se quiser refinar a rodada antes do apito inicial, ajuste a lista, refaca o sorteio ou personalize as equipes.
              </Text>
              {!canCustomizeTeams ? (
                <StatusBanner
                  title="Personalizacao PRO"
                  message="Nome, sigla e cor customizados ficam disponiveis para grupos no modo completo."
                />
              ) : null}
              <View className="gap-3">
                <Button
                  label="Sortear novamente"
                  variant="secondary"
                  onPress={() => reshuffleTeams(setup.playersPerTeam)}
                  leftIcon={<Feather name="shuffle" size={18} color={colors.textPrimary} />}
                />
                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <Button
                      label={canCustomizeTeams ? "Personalizar equipes" : "Personalizar equipes (PRO)"}
                      variant="ghost"
                      onPress={() =>
                        canCustomizeTeams
                          ? router.push("/personalizar-equipes")
                          : Alert.alert(
                              "Disponivel no modo completo",
                              "Esse grupo esta no modo simples. A personalizacao de nome, sigla e cor das equipes faz parte do modo completo.",
                            )
                      }
                    />
                  </View>
                  <View className="flex-1">
                    <Button label="Editar presenca" variant="ghost" onPress={() => router.push("/presenca")} />
                  </View>
                </View>
              </View>
            </View>
          </Card>
        </>
      ) : (
        <EmptyState
          title="Os times ainda nao estao prontos"
          description="Volte para presenca e configuracao da rodada para montar equipes reais antes de iniciar o jogo."
          icon="groups"
          actionLabel="Abrir configuracao"
          onAction={() => router.push("/configurar-partida")}
        />
      )}
    </AppScreen>
  );
}

