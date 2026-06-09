import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { AppIcon as Feather, AppIcon } from "@/components/ui/AppIcon";
import { Pressable, Text, View } from "react-native";

import { GroupSectionMenu } from "@/components/grupo/GroupSectionMenu";
import { InviteLinkCard } from "@/components/grupo/InviteLinkCard";
import { AppScreen } from "@/components/ui/AppScreen";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { getTeamColorTokens } from "@/design-system/helpers/team-colors";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseGroupsRepository } from "@/services/supabase/groups.repository";
import { useAuthStore } from "@/store/useAuthStore";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";
import { Player } from "@/types/player";
import { defaultGroupMatchTemplate } from "@/utils/group";

function managementModeLabel(value: "rapido" | "completo") {
  return value === "rapido" ? "Modo simples" : "Modo completo";
}

function roleLabel(role?: Player["role"]) {
  const normalized = String(role ?? "Jogador").toLowerCase();

  if (normalized.includes("organiz")) {
    return "Organizador";
  }

  if (normalized.includes("capit")) {
    return "Capitao";
  }

  return "Jogador";
}

function MetricCell({
  icon,
  value,
  label,
  active = false,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  active?: boolean;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-1 px-2 py-4">
      <View className="flex-row items-center gap-2">
        {icon}
        <Text style={{ color: colors.textPrimary }} className="text-lg font-black">
          {value}
        </Text>
      </View>
      <Text
        style={{ color: active ? colors.primary : colors.textMuted }}
        className="text-[11px] font-bold uppercase tracking-[1px]"
      >
        {label}
      </Text>
    </View>
  );
}

function MemberRow({ member }: { member: Player }) {
  return (
    <Card>
      <View className="flex-row items-center gap-4">
        <Avatar name={member.name} size={56} />
        <View className="flex-1 gap-1">
          <Text style={{ color: colors.textPrimary }} numberOfLines={1} className="text-lg font-bold">
            {member.name}
          </Text>
          <Text style={{ color: colors.primary }} className="text-[12px] font-bold uppercase tracking-[1px]">
            {roleLabel(member.role)}
          </Text>
        </View>
        <Pressable className="px-1 py-2">
              <Feather name="more-vert" size={18} color={colors.textMuted} />
        </Pressable>
      </View>
    </Card>
  );
}

export default function GrupoDetalhesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ groupId?: string | string[] }>();
  const { currentGroup, groupHistory, groups, members, replaceMembers, resetRoundSetup, setCurrentGroup } =
    useGroupStore();
  const { user } = useAuthStore();
  const { applySetupTemplate, match, prepareNextMatch, startPeladaSession } = useMatchStore();
  const [membersError, setMembersError] = useState<string>();

  const routeGroupId = Array.isArray(params.groupId) ? params.groupId[0] : params.groupId;
  const group = useMemo(
    () => groups.find((item) => item.id === routeGroupId) ?? currentGroup,
    [currentGroup, groups, routeGroupId],
  );

  useEffect(() => {
    if (group.id && group.id !== currentGroup.id) {
      setCurrentGroup(group.id);
    }
  }, [currentGroup.id, group.id, setCurrentGroup]);

  useEffect(() => {
    if (!hasSupabaseConfig || !user || !group.id) {
      return;
    }

    let active = true;

    async function loadMembers() {
      try {
        const remoteMembers = await supabaseGroupsRepository.listMembers(group.id);

        if (!active) {
          return;
        }

        replaceMembers(remoteMembers);
        setMembersError(undefined);
      } catch (_error) {
        if (active) {
          setMembersError("Nao consegui atualizar os integrantes desse grupo agora.");
        }
      }
    }

    void loadMembers();

    return () => {
      active = false;
    };
  }, [group.id, replaceMembers, user]);

  const recentMatches = groupHistory[group.id] ?? [];
  const featuredMembers = members.slice(0, 3);
  const hasLiveRound = match.status === "ao-vivo" || match.status === "pausada";
  const iconTokens = getTeamColorTokens(group.iconColorKey ?? "verde");
  const freshSetup = {
    ...defaultGroupMatchTemplate,
    mode: group.managementMode,
  };

  return (
    <AppScreen
      bottomBar={<GroupSectionMenu active="grupo" />}
      scrollProps={{ contentContainerStyle: { paddingBottom: 120 } }}
    >
      <View className="gap-5">
        <View className="flex-row items-start gap-4">
          <View
            style={{
              backgroundColor: iconTokens.surface,
              borderColor: iconTokens.border,
              borderRadius: radius.xl,
            }}
            className="relative h-24 w-24 items-center justify-center border"
          >
            <Feather name={group.iconKey} size={32} color={iconTokens.solid} />
            <View
              style={{
                backgroundColor: iconTokens.solid,
                borderBottomLeftRadius: radius.xl,
                borderBottomRightRadius: radius.xl,
              }}
              className="absolute bottom-0 left-0 right-0 h-1"
            />
          </View>

          <View className="flex-1 gap-3 pt-1">
            <Badge label={managementModeLabel(group.managementMode)} variant="success" />
            <Text style={{ color: colors.textPrimary }} className="text-[32px] font-black leading-[36px]">
              {group.name || "Grupo"}
            </Text>
          </View>
        </View>

        <View
          style={{ backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }}
          className="flex-row border"
        >
          <MetricCell
              icon={<Feather name="groups" size={14} color={colors.textMuted} />}
            value={String(group.membersCount)}
            label="Membros"
          />
          <View style={{ backgroundColor: colors.border }} className="my-5 w-px" />
          <MetricCell
              icon={<AppIcon name="sports-soccer" size={13} color={colors.textMuted} />}
            value={String(recentMatches.length)}
            label="Partidas"
          />
          <View style={{ backgroundColor: colors.border }} className="my-5 w-px" />
          <MetricCell
            icon={
              <View
                style={{
                  height: 10,
                  width: 10,
                  borderRadius: 999,
                  backgroundColor: group.status === "Ativo" ? colors.primary : "transparent",
                  borderWidth: group.status === "Ativo" ? 0 : 1.5,
                  borderColor: group.status === "Ativo" ? colors.primary : colors.textMuted,
                }}
              />
            }
            value={group.status}
            label="Status"
            active={group.status === "Ativo"}
          />
        </View>
      </View>

      <InviteLinkCard inviteLink={group.inviteLink} />

      {hasLiveRound ? (
        <StatusBanner
          tone="warning"
          title="Existe uma rodada em andamento"
          message="Se essa for a rodada desse grupo, voce pode retomar agora sem perder placar nem relogio."
        />
      ) : null}

      <Button
        label={hasLiveRound ? "Retomar rodada" : "Comecar pelada de hoje"}
        onPress={() => {
          if (hasLiveRound) {
            router.push("/jogo-ao-vivo");
            return;
          }

          resetRoundSetup();
          startPeladaSession(group.id, group.name || "Pelada de hoje");
          prepareNextMatch();
          applySetupTemplate(freshSetup);
          router.push("/presenca");
        }}
              leftIcon={<Feather name="play-circle-filled" size={18} color={colors.onPrimary} />}
      />

      {featuredMembers.length ? (
        <View className="gap-4">
          <View className="flex-row items-center justify-between gap-4">
            <View className="flex-row items-center gap-2">
              <Text style={{ color: colors.textPrimary }} className="text-lg font-extrabold">
                Elenco
              </Text>
              <Text style={{ color: colors.textMuted }} className="text-base font-bold">
                {group.membersCount}
              </Text>
            </View>
            <Pressable>
              <Text style={{ color: colors.primary }} className="text-xs font-bold uppercase tracking-[1px]">
                Ver elenco
              </Text>
            </Pressable>
          </View>

          <View className="gap-4">
            {featuredMembers.map((member) => (
              <MemberRow key={member.id} member={member} />
            ))}
          </View>
        </View>
      ) : (
        <EmptyState
          title="Ainda nao ha integrantes visiveis"
          description="Quando os membros forem carregados do Supabase, eles aparecem aqui."
                  icon="groups"
        />
      )}

      {membersError ? <StatusBanner tone="error" message={membersError} /> : null}
    </AppScreen>
  );
}

