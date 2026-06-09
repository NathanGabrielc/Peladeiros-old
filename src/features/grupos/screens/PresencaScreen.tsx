import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Text, View } from "react-native";

import { PresenceSelector } from "@/components/partida/PresenceSelector";
import { AppScreen } from "@/components/ui/AppScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { useGroupStore } from "@/store/useGroupStore";

function buildPresenceStatus(selectedCount: number) {
  if (selectedCount === 0) {
    return {
        title: "Ninguem confirmado ainda",
        description: "Marque quem veio hoje para liberar a montagem da partida.",
        tone: "warning" as const,
      };
  }

  if (selectedCount === 1) {
    return {
      title: "So uma pessoa confirmada",
      description: "Marque pelo menos duas pessoas para montar a partida.",
      tone: "warning" as const,
    };
  }

  return {
    title: `${selectedCount} confirmados hoje`,
    description: "Agora voce pode configurar a partida com base em quem realmente esta presente.",
    tone: "success" as const,
  };
}

export default function PresencaScreen() {
  const router = useRouter();
  const {
    members,
    presentPlayerIds,
    togglePresence,
    markAllPresent,
    clearPresence,
  } = useGroupStore();
  const canAdvance = presentPlayerIds.length > 1;
  const presenceStatus = buildPresenceStatus(presentPlayerIds.length);

  return (
    <AppScreen
      scrollProps={{
        contentContainerStyle: {
          paddingBottom: 120,
        },
      }}
    >
      <ScreenHeader
        eyebrow="Pelada do dia"
        title="Quem veio jogar?"
        subtitle="Feche a lista antes de montar a partida."
        compact
      />

      <Card>
        <View className="flex-row items-end justify-between gap-4">
          <View className="flex-1 gap-1">
            <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
              Confirmados hoje
            </Text>
            <Text style={{ color: colors.textPrimary }} className="text-[30px] font-black leading-[32px]">
              {presentPlayerIds.length}
              <Text style={{ color: colors.textMuted }} className="text-lg font-bold">
                /{members.length}
              </Text>
            </Text>
          </View>
          <View className="max-w-[210px]">
            <Text style={{ color: colors.textSecondary }} className="text-right text-sm leading-5">
              {presenceStatus.description}
            </Text>
          </View>
        </View>
      </Card>

      {presenceStatus.tone === "warning" ? (
        <StatusBanner title={presenceStatus.title} message={presenceStatus.description} tone={presenceStatus.tone} />
      ) : null}

      {members.length ? (
        <PresenceSelector
          players={members}
          selectedIds={presentPlayerIds}
          onToggle={togglePresence}
          onMarkAll={markAllPresent}
          onClear={clearPresence}
        />
      ) : (
        <EmptyState
          title="Esse grupo ainda esta sem integrantes"
          description="Convide a galera primeiro. Quando os membros entrarem no grupo, a lista de presenca aparece aqui."
          icon="groups"
          actionLabel="Abrir grupo"
          onAction={() => router.back()}
        />
      )}

      <Button
        label="Continuar"
        disabled={!canAdvance}
        onPress={() => router.push("/configurar-partida")}
        rightIcon={<Feather name="arrow-forward" size={18} color={colors.onPrimary} />}
      />
    </AppScreen>
  );
}

