import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Alert, Text, View } from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseGroupsRepository } from "@/services/supabase/groups.repository";
import { useGroupStore } from "@/store/useGroupStore";
import { GroupIconKey } from "@/types/group";
import { createDefaultGroupMetadata, groupIconOptions } from "@/utils/group";

function BenefitRow({ text }: { text: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <View
        style={{ backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }}
        className="mt-0.5 h-6 w-6 items-center justify-center rounded-full border"
      >
        <Feather name="check" size={12} color={colors.primary} />
      </View>
      <Text style={{ color: colors.textSecondary }} className="flex-1 text-sm leading-6">
        {text}
      </Text>
    </View>
  );
}

function ComparisonRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-1">
      <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold uppercase tracking-[1px]">
        {label}
      </Text>
      <Text style={{ color: colors.textPrimary }} className="text-sm leading-5">
        {value}
      </Text>
    </View>
  );
}

export default function UpgradeProScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ groupName?: string | string[]; iconKey?: string | string[]; iconColorKey?: string | string[] }>();
  const { upsertGroup } = useGroupStore();
  const defaults = useMemo(() => createDefaultGroupMetadata(), []);
  const [isSubmittingSimple, setIsSubmittingSimple] = useState(false);

  const groupNameParam = Array.isArray(params.groupName) ? params.groupName[0] : params.groupName;
  const iconKeyParam = Array.isArray(params.iconKey) ? params.iconKey[0] : params.iconKey;
  const iconColorKeyParam = Array.isArray(params.iconColorKey) ? params.iconColorKey[0] : params.iconColorKey;
  const safeGroupName = typeof groupNameParam === "string" && groupNameParam.trim().length ? groupNameParam.trim() : "Seu grupo";
  const safeIconKey: GroupIconKey = groupIconOptions.some((option) => option.key === iconKeyParam)
    ? (iconKeyParam as GroupIconKey)
    : defaults.iconKey;

  async function handleCreateAsSimple() {
    if (isSubmittingSimple) {
      return;
    }

    const metadata = {
      iconKey: safeIconKey,
      iconColorKey:
        iconColorKeyParam === "azul" ||
        iconColorKeyParam === "laranja" ||
        iconColorKeyParam === "vermelho" ||
        iconColorKeyParam === "amarelo" ||
        iconColorKeyParam === "branco" ||
        iconColorKeyParam === "verde"
          ? iconColorKeyParam
          : defaults.iconColorKey,
      managementMode: "rapido" as const,
    };

    setIsSubmittingSimple(true);

    try {
      if (hasSupabaseConfig) {
        const createdGroup = await supabaseGroupsRepository.createGroup({
          name: safeGroupName,
          metadata,
        });
        upsertGroup(createdGroup);
        router.replace({
          pathname: "/grupo/[groupId]",
          params: { groupId: createdGroup.id },
        });
        return;
      }

      const localId = `g-local-${Date.now()}`;
      upsertGroup({
        id: localId,
        name: safeGroupName,
        membersCount: 1,
        lastActivityLabel: "Agora",
        inviteLink: `pelada-manager://grupo/convite/${localId}`,
        status: "Ativo",
        membershipType: "organizador",
        ...metadata,
      });
      router.replace({
        pathname: "/grupo/[groupId]",
        params: { groupId: localId },
      });
    } catch (_error) {
      Alert.alert("Nao consegui criar o grupo", "Tente de novo em alguns instantes.");
    } finally {
      setIsSubmittingSimple(false);
    }
  }

  return (
    <AppScreen scrollProps={{ contentContainerStyle: { paddingBottom: 32 } }}>
      <ScreenHeader
        eyebrow="Modo completo"
        title="Desbloqueie o PRO"
        subtitle={`Se ${safeGroupName} precisa de mais memoria e estatisticas, o PRO libera a camada completa da pelada.`}
      />

          <Card>
        <View className="gap-5">
          <View className="flex-row items-start gap-4">
            <View
              style={{ backgroundColor: colors.surfaceElevated, borderColor: colors.primaryBorder }}
              className="h-16 w-16 items-center justify-center rounded-3xl border"
            >
            <Feather name="bolt" size={24} color={colors.primary} />
            </View>
            <View className="flex-1 gap-2">
              <View className="flex-row flex-wrap gap-2">
                <Badge label="PRO" variant="warning" />
                <Badge label="Modo completo" variant="success" />
              </View>
              <Text style={{ color: colors.textPrimary }} className="text-2xl font-black">
                Mais controle para a pelada
              </Text>
              <Text style={{ color: colors.textSecondary }} className="text-base leading-6">
                O modo completo adiciona mais profundidade operacional e melhora a camada de resultado do grupo.
              </Text>
            </View>
          </View>

          <View className="gap-3">
            <BenefitRow text="Registre assistencias, lesoes, substituicoes e mais detalhes da rodada." />
            <BenefitRow text="Destrave estatisticas automaticas e ranking mais rico." />
            <BenefitRow text="Guarde uma memoria mais valiosa da pelada ao longo do tempo." />
          </View>
        </View>
      </Card>

      <Card>
        <View className="gap-4">
          <Text style={{ color: colors.textPrimary }} className="text-lg font-bold">
            Quando o PRO vale a pena
          </Text>

          <ComparisonRow
            label="Simples"
            value="Melhor para organizar rapido, registrar o placar e fechar a rodada sem excesso de detalhe."
          />
          <ComparisonRow
            label="Completo"
            value="Melhor para grupos que querem mais memoria, comparacao entre jogadores e rivalidade ao longo do tempo."
          />
        </View>
      </Card>

      <StatusBanner
        title="Ativacao do PRO"
        message="O modo completo foi preparado para o app, mas a cobranca ainda nao esta disponivel nesta versao."
      />

      <View className="gap-3">
        <Button
          label="Quero desbloquear o PRO"
          onPress={() =>
            Alert.alert(
              "Ativacao do PRO",
              "O pagamento do PRO ainda nao esta liberado neste app. Voce pode criar o grupo como simples agora e ativar o upgrade depois.",
            )
          }
          leftIcon={<Feather name="credit-card" size={18} color={colors.onPrimary} />}
        />
        <Button
          label={isSubmittingSimple ? "Criando..." : "Criar como simples"}
          variant="secondary"
          onPress={() => void handleCreateAsSimple()}
          leftIcon={<Feather name="shield" size={18} color={colors.textPrimary} />}
        />
        <Button
          label="Editar escolha"
          variant="ghost"
          onPress={() => router.back()}
        />
      </View>
    </AppScreen>
  );
}

