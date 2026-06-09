import { useMemo, useState } from "react";
import { Text, View } from "react-native";

import { ChoiceChip } from "@/components/ui/ChoiceChip";
import { GroupSectionMenu } from "@/components/grupo/GroupSectionMenu";
import { AppScreen } from "@/components/ui/AppScreen";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { GroupMatchResult } from "@/types/history";
import { useGroupStore } from "@/store/useGroupStore";

const filters: Array<{ label: string; value: "todos" | GroupMatchResult }> = [
  { label: "Todos", value: "todos" },
  { label: "Vitorias", value: "Vitoria" },
  { label: "Empates", value: "Empate" },
  { label: "Derrotas", value: "Derrota" },
];

export default function HistoricoScreen() {
  const { currentGroup, groupHistory } = useGroupStore();
  const [activeFilter, setActiveFilter] = useState<"todos" | GroupMatchResult>("todos");
  const history = groupHistory[currentGroup.id] ?? [];
  const filteredHistory = useMemo(
    () => history.filter((item) => activeFilter === "todos" || item.result === activeFilter),
    [activeFilter, history],
  );
  const groupedHistory = useMemo(() => {
    const groups = new Map<string, typeof filteredHistory>();

    filteredHistory.forEach((item) => {
      const parts = item.date.split(" ");
      const groupKey = parts.length >= 3 ? `${parts[1]} ${parts[2]}` : item.date;
      const current = groups.get(groupKey) ?? [];
      groups.set(groupKey, [...current, item]);
    });

    return [...groups.entries()];
  }, [filteredHistory]);
  const groupLabel = currentGroup.name || "este grupo";

  return (
    <AppScreen bottomBar={<GroupSectionMenu active="historico" />}>
      <ScreenHeader
        eyebrow="Memoria da pelada"
        title="Historico"
        subtitle={`Consulta rapida das ultimas partidas de ${groupLabel}, com filtro por resultado para facilitar a leitura.`}
        compact
      />

      <StatusBanner
        message="Aqui ficam os placares ja encerrados. O historico ajuda o grupo a lembrar resultado, craque e ritmo das ultimas rodadas."
      />

      <View className="flex-row flex-wrap gap-3">
        {filters.map((filter) => (
          <ChoiceChip
            key={filter.value}
            label={filter.label}
            selected={activeFilter === filter.value}
            onPress={() => setActiveFilter(filter.value)}
          />
        ))}
      </View>

      {groupedHistory.length ? (
        groupedHistory.map(([sectionTitle, matches]) => (
          <View key={sectionTitle} className="gap-3">
            <SectionHeader title={sectionTitle} actionLabel={`${matches.length} partidas`} />
            <View className="gap-3">
              {matches.map((item) => (
                <Card key={item.id}>
                  <View className="gap-3">
                    <View className="flex-row items-center justify-between">
                      <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
                        {item.date}
                      </Text>
                      <Text
                        style={{
                          color:
                            item.result === "Vitoria"
                              ? colors.primary
                              : item.result === "Empate"
                                ? colors.warning
                                : colors.danger,
                        }}
                        className="text-sm font-black"
                      >
                        {item.result}
                      </Text>
                    </View>
                    <View className="flex-row items-end justify-between gap-4">
                      <View className="gap-1">
                        <Text style={{ color: colors.textPrimary }} className="text-xl font-black">
                          {item.score}
                        </Text>
                        <Text style={{ color: colors.textSecondary }} className="text-sm">
                          Craque da rodada: {item.mvp}
                        </Text>
                      </View>
                      <View className="items-end gap-1">
                        <Text style={{ color: colors.textMuted }} className="text-sm">
                          {item.place}
                        </Text>
                        <Text style={{ color: colors.textMuted }} className="text-sm">
                          {item.totalGoals} gols
                        </Text>
                      </View>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          </View>
        ))
      ) : (
        <EmptyState
          title="Nenhuma partida registrada ainda"
          description="Quando a primeira rodada for encerrada, o resultado aparece aqui com placar e craque da noite."
          icon="archive"
        />
      )}
    </AppScreen>
  );
}
