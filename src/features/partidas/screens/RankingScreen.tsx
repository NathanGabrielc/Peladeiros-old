import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { JogadorRanking } from "@/components/jogador/JogadorRanking";
import { ChoiceChip } from "@/components/ui/ChoiceChip";
import { GroupSectionMenu } from "@/components/grupo/GroupSectionMenu";
import { AppScreen } from "@/components/ui/AppScreen";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { RankingEntry } from "@/types/ranking";
import { useGroupStore } from "@/store/useGroupStore";

const rankingMetrics = [
  { value: "impact", label: "Impacto", helper: "pontos de impacto" },
  { value: "goals", label: "Gols", helper: "gols marcados" },
  { value: "assists", label: "Assistencias", helper: "assistencias registradas" },
  { value: "wins", label: "Vitorias", helper: "vitorias no time vencedor" },
  { value: "craqueAwards", label: "Craque", helper: "vezes como craque" },
] as const;

type RankingMetric = (typeof rankingMetrics)[number]["value"];

function getMetricValue(entry: RankingEntry, metric: RankingMetric) {
  if (metric === "goals") return entry.goals;
  if (metric === "assists") return entry.assists;
  if (metric === "wins") return entry.wins;
  if (metric === "craqueAwards") return entry.craqueAwards;
  return entry.impact;
}

export default function RankingScreen() {
  const { currentGroup, groupRanking } = useGroupStore();
  const [metric, setMetric] = useState<RankingMetric>("impact");
  const rankingEntries = groupRanking[currentGroup.id] ?? [];
  const groupLabel = currentGroup.name || "este grupo";
  const metricMeta = rankingMetrics.find((item) => item.value === metric) ?? rankingMetrics[0];
  const orderedEntries = useMemo(
    () =>
      [...rankingEntries]
        .map((entry) => ({ entry, value: getMetricValue(entry, metric) }))
        .filter((item) => item.value > 0)
        .sort((left, right) => right.value - left.value),
    [metric, rankingEntries],
  );
  const podium = orderedEntries.slice(0, 3);
  const rest = orderedEntries.slice(3);

  return (
    <AppScreen bottomBar={<GroupSectionMenu active="ranking" />}>
      <ScreenHeader
        eyebrow="Resultado acumulado"
        title="Ranking"
        subtitle={`Leitura de desempenho e rivalidade dentro de ${groupLabel}. Troque a metrica para mudar a conversa da rodada.`}
        compact
      />

      <StatusBanner message="O ranking abaixo considera o acumulado salvo para esse grupo e atualiza conforme as partidas sao encerradas." />

      <View className="flex-row flex-wrap gap-3">
        {rankingMetrics.map((item) => (
          <ChoiceChip
            key={item.value}
            label={item.label}
            selected={metric === item.value}
            onPress={() => setMetric(item.value)}
          />
        ))}
      </View>

      {orderedEntries.length ? (
        <>
      <Card>
            <View className="gap-3">
              <SectionHeader title="Top da pelada" actionLabel={metricMeta.label} />
              <View className="flex-row gap-3">
                {podium.map(({ entry, value }, index) => (
                  <View
                    key={entry.id}
                    style={{ backgroundColor: colors.surfaceElevated, borderColor: colors.borderStrong }}
                    className="flex-1 rounded-3xl border px-3 py-3"
                  >
                    <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
                      #{index + 1}
                    </Text>
                    <Text style={{ color: colors.textPrimary }} numberOfLines={2} className="mt-2 text-base font-black">
                      {entry.playerName}
                    </Text>
                    <Text style={{ color: colors.primary }} className="mt-2 text-[28px] font-black">
                      {value}
                    </Text>
                    <Text style={{ color: colors.textMuted }} className="text-xs">
                      {metricMeta.helper}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </Card>

          {rest.length ? (
            <>
              <SectionHeader title="Classificacao completa" actionLabel={`${orderedEntries.length} nomes`} />
              <View className="gap-2">
                {rest.map(({ entry, value }, index) => (
                  <JogadorRanking
                    key={entry.id}
                    entry={entry}
                    position={index + 4}
                    metricLabel={metricMeta.helper}
                    metricValue={value}
                  />
                ))}
              </View>
            </>
          ) : null}
        </>
      ) : (
        <EmptyState
          title="O ranking ainda esta vazio"
          description="Assim que a rodada for encerrada, os jogadores com mais impacto comecam a subir aqui."
          icon="leaderboard"
        />
      )}
    </AppScreen>
  );
}
