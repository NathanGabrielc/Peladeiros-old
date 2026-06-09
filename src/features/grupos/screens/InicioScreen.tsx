import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { AppIcon as Feather, AppIconName } from "@/components/ui/AppIcon";
import { ActivityIndicator, Alert, Text, View } from "react-native";

import { GrupoCard } from "@/components/grupo/GrupoCard";
import { AppScreen } from "@/components/ui/AppScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { colors } from "@/design-system/tokens/colors";
import { hasSupabaseConfig } from "@/services/supabase/client";
import { supabaseGroupsRepository } from "@/services/supabase/groups.repository";
import { useAuthStore } from "@/store/useAuthStore";
import { useGroupStore } from "@/store/useGroupStore";
import { useMatchStore } from "@/store/useMatchStore";

export default function InicioScreen() {
  const router = useRouter();
  const { groups, replaceGroups } = useGroupStore();
  const { user } = useAuthStore();
  const { match } = useMatchStore();
  const [isSyncing, setIsSyncing] = useState(hasSupabaseConfig);
  const [hasLoadedRemote, setHasLoadedRemote] = useState(!hasSupabaseConfig);
  const [syncError, setSyncError] = useState<string>();
  const [searchValue, setSearchValue] = useState("");

  const hasLiveRound = match.status === "ao-vivo" || match.status === "pausada";
  const displayName =
    typeof user?.user_metadata?.display_name === "string" &&
    user.user_metadata.display_name.trim().length
      ? user.user_metadata.display_name.trim()
      : (user?.email?.split("@")[0] ?? "Jogador");
  const sortedGroups = useMemo(
    () =>
      [...groups].sort((left, right) => left.name.localeCompare(right.name)),
    [groups],
  );
  const normalizedSearch = searchValue.trim().toLowerCase();
  const filteredGroups = useMemo(
    () =>
      normalizedSearch
        ? sortedGroups.filter((group) =>
            group.name.toLowerCase().includes(normalizedSearch),
          )
        : sortedGroups,
    [normalizedSearch, sortedGroups],
  );
  const organizedGroups = useMemo(
    () =>
      filteredGroups.filter((group) => group.membershipType === "organizador"),
    [filteredGroups],
  );
  const memberGroups = useMemo(
    () => filteredGroups.filter((group) => group.membershipType === "membro"),
    [filteredGroups],
  );

  useEffect(() => {
    if (!hasSupabaseConfig || !user) {
      setHasLoadedRemote(true);
      setIsSyncing(false);
      return;
    }

    let active = true;

    async function syncGroups() {
      setIsSyncing(true);

      try {
        const remoteGroups = await supabaseGroupsRepository.listGroups();

        if (!active) {
          return;
        }

        replaceGroups(remoteGroups);
        setSyncError(undefined);
      } catch (_error) {
        if (!active) {
          return;
        }

        replaceGroups([]);
        setSyncError(
          "Nao consegui carregar seus grupos agora. Confira a conexao e tente de novo.",
        );
      } finally {
        if (active) {
          setHasLoadedRemote(true);
          setIsSyncing(false);
        }
      }
    }

    void syncGroups();

    return () => {
      active = false;
    };
  }, [replaceGroups, user]);

  return (
    <AppScreen scrollProps={{ contentContainerStyle: { paddingBottom: 32 } }}>
      <ScreenHeader eyebrow={`Bom te ver, ${displayName}`} title="Sua pelada" subtitle="Grupos, rodadas abertas e proximos passos em um so lugar." />

      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button
            label="Criar grupo"
            onPress={() => router.push("/novo-grupo")}
            leftIcon={
              <Feather name="add-circle" size={18} color={colors.onPrimary} />
            }
          />
        </View>
        <View className="flex-1">
          <Button
            label="Entrar por link"
            variant="secondary"
            leftIcon={
              <Feather name="link" size={18} color={colors.textPrimary} />
            }
            onPress={() =>
              Alert.alert(
                "Convite por link",
                "Quando voce receber um convite valido, essa area vai abrir a entrada no grupo. Por enquanto, o acesso ainda e liberado diretamente pelo organizador.",
              )
            }
          />
        </View>
      </View>

      <Input
        value={searchValue}
        onChangeText={setSearchValue}
        placeholder="Buscar grupo"
        icon="search"
      />

      {hasLiveRound ? (
        <Card>
          <View className="gap-3">
            <View className="gap-1">
              <Text
                style={{ color: colors.primary }}
                className="text-[11px] font-bold uppercase tracking-[1px]"
              >
                Ao vivo agora
              </Text>
              <Text
                style={{ color: colors.textPrimary }}
                className="text-xl font-black"
              >
                Retomar rodada
              </Text>
              <Text
                style={{ color: colors.textSecondary }}
                className="text-sm leading-5"
              >
                Existe uma partida aberta no app com placar, relogio e lances salvos.
              </Text>
            </View>
            <Button
              label="Continuar rodada"
              onPress={() => router.push("/jogo-ao-vivo")}
              leftIcon={
                <Feather
                  name="play-circle-filled"
                  size={18}
                  color={colors.onPrimary}
                />
              }
            />
          </View>
        </Card>
      ) : null}

      {hasSupabaseConfig && !hasLoadedRemote ? (
        <Card>
          <View className="flex-row items-center gap-3">
            <ActivityIndicator color={colors.primary} size="small" />
            <Text
              style={{ color: colors.textSecondary }}
              className="flex-1 text-sm leading-5"
            >
              Buscando seus grupos no Supabase...
            </Text>
          </View>
        </Card>
      ) : null}

      {syncError ? <StatusBanner tone="error" message={syncError} /> : null}
      {isSyncing && hasLoadedRemote ? (
        <StatusBanner message="Sincronizando grupos e atualizando o contexto do app." />
      ) : null}

      {!sortedGroups.length && hasLoadedRemote ? (
        <EmptyState
          title="Nenhum grupo ainda"
          description="Crie seu primeiro grupo para comecar a organizar elenco, presenca e partidas."
          icon="groups"
          actionLabel="Criar grupo"
          onAction={() => router.push("/novo-grupo")}
        />
      ) : null}

      {sortedGroups.length && !filteredGroups.length ? (
        <EmptyState
          title="Nenhum grupo encontrado"
          description="Tente outro nome ou limpe a busca para ver todos os grupos."
          icon="search"
          actionLabel="Limpar busca"
          onAction={() => setSearchValue("")}
        />
      ) : null}

      {organizedGroups.length ? (
        <View className="gap-4">
          <SectionHeader
            title="Grupos que organizo"
            actionLabel={`${organizedGroups.length}`}
          />
          <View className="gap-4">
            {organizedGroups.map((group) => (
              <GrupoCard
                key={group.id}
                group={group}
                onPress={() =>
                  router.push({
                    pathname: "/grupo/[groupId]",
                    params: { groupId: group.id },
                  })
                }
              />
            ))}
          </View>
        </View>
      ) : null}

      {memberGroups.length ? (
        <View className="gap-4">
          <SectionHeader
            title="Grupos que participo"
            actionLabel={`${memberGroups.length}`}
          />
          <View className="gap-4">
            {memberGroups.map((group) => (
              <GrupoCard
                key={group.id}
                group={group}
                onPress={() =>
                  router.push({
                    pathname: "/grupo/[groupId]",
                    params: { groupId: group.id },
                  })
                }
              />
            ))}
          </View>
        </View>
      ) : null}
    </AppScreen>
  );
}

