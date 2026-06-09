import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { Pressable, Text, View } from "react-native";

import { AppScreen } from "@/components/ui/AppScreen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseGroupsRepository } from "@/services/supabase/groups.repository";
import { useGroupStore } from "@/store/useGroupStore";
import { GroupIconColorKey, GroupIconKey, GroupManagementMode } from "@/types/group";
import { createDefaultGroupMetadata, groupIconColorOptions, groupIconOptions } from "@/utils/group";

function SectionLabel({ label }: { label: string }) {
  return (
    <Text style={{ color: colors.textSecondary }} className="text-[11px] font-bold uppercase tracking-[1px]">
      {label}
    </Text>
  );
}

const modeContent = {
  rapido: {
    title: "Simples",
    summary: "Mais rapido para organizar e jogar.",
    benefits: [
      "Presenca, sorteio e jogo ao vivo sem complicacao",
      "Placar, cronometro e resumo da partida",
      "Ideal para quem quer resolver tudo em poucos toques",
    ],
  },
  completo: {
    title: "Completo",
    summary: "Mais detalhes, memoria e competitividade.",
    benefits: [
      "Assistencias, ocorrencias e mais contexto da rodada",
      "Estatisticas automaticas e ranking mais rico",
      "Ideal para grupos recorrentes que gostam de acompanhar desempenho",
    ],
  },
} as const;

function BenefitItem({ text, highlighted = false }: { text: string; highlighted?: boolean }) {
  return (
    <View className="flex-row items-start gap-2">
      <Feather name="check" size={14} color={highlighted ? colors.primary : colors.textMuted} style={{ marginTop: 2 }} />
      <Text style={{ color: highlighted ? colors.textPrimary : colors.textSecondary }} className="flex-1 text-sm leading-5">
        {text}
      </Text>
    </View>
  );
}

export default function NovoGrupoScreen() {
  const router = useRouter();
  const { upsertGroup } = useGroupStore();
  const defaults = useMemo(() => createDefaultGroupMetadata(), []);
  const [groupName, setGroupName] = useState("");
  const [selectedIconKey, setSelectedIconKey] = useState<GroupIconKey>(defaults.iconKey);
  const [selectedIconColorKey, setSelectedIconColorKey] = useState<GroupIconColorKey>(defaults.iconColorKey);
  const [managementMode, setManagementMode] = useState<GroupManagementMode>(defaults.managementMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const canSubmit = groupName.trim().length > 0 && !isSubmitting;
  const primaryCtaLabel =
    managementMode === "completo"
      ? "Continuar para o PRO"
      : isSubmitting
        ? "Criando..."
        : "Criar grupo";

  async function handleCreateGroup() {
    if (!canSubmit) {
      return;
    }

    if (managementMode === "completo") {
      router.push({
        pathname: "/upgrade-pro",
        params: {
          groupName: groupName.trim(),
          iconKey: selectedIconKey,
          iconColorKey: selectedIconColorKey,
        },
      });
      return;
    }

    const metadata = {
      iconKey: selectedIconKey,
      iconColorKey: selectedIconColorKey,
      managementMode,
    };

    setIsSubmitting(true);
    setErrorMessage(undefined);

    try {
      if (hasSupabaseConfig) {
        const createdGroup = await supabaseGroupsRepository.createGroup({
          name: groupName,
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
        name: groupName.trim(),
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
      setErrorMessage("Nao consegui criar o grupo agora. Confira o Supabase e tente de novo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AppScreen scrollProps={{ contentContainerStyle: { paddingBottom: 32 } }}>
      <ScreenHeader
        eyebrow="Novo grupo"
        title="Criar grupo"
        subtitle="Defina icone, nome e modo. A partida e ajustada depois, com a presenca fechada."
      />

      <Card>
        <View className="gap-5">
          <View className="gap-3">
            <SectionLabel label="Selecione o icone" />
            <View className="flex-row items-center justify-between px-1">
              {groupIconOptions.map((option) => {
                const selected = selectedIconKey === option.key;
                const iconTokens = getTeamColorTokens(selectedIconColorKey);

                return (
                  <Pressable
                    key={option.key}
                    onPress={() => setSelectedIconKey(option.key)}
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: colors.surfaceStrong,
                      borderColor: selected ? colors.primary : colors.borderStrong,
                      borderWidth: selected ? 2 : 1,
                    }}
                    className="items-center justify-center rounded-2xl"
                  >
                    <Feather
                      name={option.key}
                      size={20}
                      color={selected ? iconTokens.solid : colors.textSecondary}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="gap-3">
            <SectionLabel label="Cor do icone" />
            <View className="flex-row items-center gap-3">
              {groupIconColorOptions.map((option) => {
                const selected = selectedIconColorKey === option.key;
                const tokens = getTeamColorTokens(option.key);

                return (
                  <Pressable
                    key={option.key}
                    onPress={() => setSelectedIconColorKey(option.key)}
                    style={{
                      width: 34,
                      height: 34,
                      backgroundColor: tokens.solid,
                      borderColor: selected ? colors.textPrimary : "transparent",
                      borderWidth: selected ? 2 : 0,
                    }}
                    className="items-center justify-center rounded-full"
                  >
                    {selected ? <Feather name="check" size={14} color={tokens.onSolid} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="gap-3">
            <SectionLabel label="Nome do grupo" />
            <Input
              value={groupName}
              onChangeText={setGroupName}
              placeholder="Ex: Pelada dos Amigos"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View className="gap-3">
            <SectionLabel label="Modo de gerenciamento" />
            <View className="gap-2">
              <Text style={{ color: colors.textSecondary }} className="text-sm leading-5">
                Toque no card do modo que faz mais sentido para esse grupo.
              </Text>

              <Pressable onPress={() => setManagementMode("rapido")}>
                <Card
                  style={{
                    backgroundColor: managementMode === "rapido" ? colors.surfaceElevated : colors.surface,
                    borderColor: managementMode === "rapido" ? colors.primaryBorder : colors.border,
                  }}
                >
                  <View className="gap-4">
                    <View className="flex-row items-center justify-between gap-3">
                      <Text style={{ color: colors.textPrimary }} className="text-base font-bold">
                        {modeContent.rapido.title}
                      </Text>
                      <Badge label="FREE" variant={managementMode === "rapido" ? "success" : "neutral"} />
                    </View>
                    <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold leading-5">
                      {modeContent.rapido.summary}
                    </Text>
                    <View className="gap-2">
                      {modeContent.rapido.benefits.map((benefit) => (
                        <BenefitItem key={benefit} text={benefit} highlighted={managementMode === "rapido"} />
                      ))}
                    </View>
                  </View>
                </Card>
              </Pressable>

              <Pressable onPress={() => setManagementMode("completo")}>
                <Card
                  style={{
                    backgroundColor: managementMode === "completo" ? colors.surfaceElevated : colors.surface,
                    borderColor: managementMode === "completo" ? colors.primaryBorder : colors.border,
                  }}
                >
                  <View className="gap-4">
                    <View className="flex-row items-center justify-between gap-3">
                      <Text style={{ color: colors.textPrimary }} className="text-base font-bold">
                        {modeContent.completo.title}
                      </Text>
                      <Badge label="PRO" variant="warning" />
                    </View>
                    <Text style={{ color: colors.textPrimary }} className="text-sm font-semibold leading-5">
                      {modeContent.completo.summary}
                    </Text>
                    <View className="gap-2">
                      {modeContent.completo.benefits.map((benefit) => (
                        <BenefitItem key={benefit} text={benefit} highlighted={managementMode === "completo"} />
                      ))}
                    </View>
                  </View>
                </Card>
              </Pressable>
            </View>

            {managementMode === "completo" ? (
              <StatusBanner
                title="Modo completo selecionado"
                message="Ao salvar, voce vai para a tela de upgrade para continuar com a compra do PRO."
              />
            ) : null}
          </View>
        </View>
      </Card>

      {errorMessage ? <StatusBanner tone="error" message={errorMessage} /> : null}

      <Button
        label={primaryCtaLabel}
        onPress={() => void handleCreateGroup()}
        disabled={!canSubmit}
        leftIcon={
          <Feather
            name={managementMode === "completo" ? "arrow-circle-right" : "check-circle"}
            size={18}
            color={colors.onPrimary}
          />
        }
      />
    </AppScreen>
  );
}

