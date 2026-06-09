import { Group } from "@/types/group";
import { GroupMatchHistoryItem } from "@/types/history";
import { Player, PlayerPosition } from "@/types/player";
import { GroupMetadata, parseGroupDescription, createDefaultGroupMetadata } from "@/utils/group";

import { requireSupabaseClient } from "./client";

function buildInviteLink(inviteCode: string) {
  return `pelada-manager://grupo/convite/${inviteCode}`;
}

function formatLastActivity(value?: string | null) {
  if (!value) {
    return "Agora";
  }

  return "Agora";
}

function resolveGroupIconKey(value: unknown, fallback: Group["iconKey"]) {
  switch (value) {
    case "sports-soccer":
    case "emoji-events":
    case "groups":
    case "my-location":
    case "flag":
      return value;
    case "dribbble":
      return "sports-soccer";
    case "award":
      return "emoji-events";
    case "users":
      return "groups";
    case "target":
      return "my-location";
    default:
      return fallback;
  }
}

function mapGroup(group: Record<string, unknown>, membersCount: number, currentUserId?: string): Group {
  const legacyMetadata = parseGroupDescription(typeof group.description === "string" ? group.description : null);
  const fallbackMetadata = createDefaultGroupMetadata();

  return {
    id: String(group.id),
    name: String(group.name),
    status: group.status === "Pausado" ? "Pausado" : "Ativo",
    membersCount,
    inviteLink: buildInviteLink(String(group.invite_code)),
    lastActivityLabel: formatLastActivity(typeof group.updated_at === "string" ? group.updated_at : null),
    iconKey: resolveGroupIconKey(group.icon_key, legacyMetadata.iconKey ?? fallbackMetadata.iconKey),
    iconColorKey: legacyMetadata.iconColorKey,
    managementMode: group.management_mode === "completo" ? "completo" : legacyMetadata.managementMode,
    membershipType: currentUserId && group.owner_id === currentUserId ? "organizador" : "membro",
  };
}

function mapPosition(value: unknown): PlayerPosition {
  if (
    value === "Goleiro" ||
    value === "Zagueiro" ||
    value === "Lateral" ||
    value === "Meio-campo" ||
    value === "Atacante"
  ) {
    return value;
  }

  return "Meio-campo";
}

function mapRole(value: unknown): Player["role"] {
  if (value === "Organizador" || value === "Jogador" || value === "Capitao") {
    return value;
  }

  return "Jogador";
}

export const supabaseGroupsRepository = {
  async listGroups() {
    const supabase = requireSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("groups")
      .select("id, name, description, status, invite_code, updated_at, icon_key, management_mode, owner_id")
      .order("updated_at", { ascending: false });

    if (error) {
      throw error;
    }

    const groups = (data as Array<Record<string, unknown>> | null) ?? [];
    const groupIds = groups.map((group) => String(group.id));
    const membersByGroupId = new Map<string, number>();

    if (groupIds.length) {
      const { data: memberships, error: membershipsError } = await supabase
        .from("group_members")
        .select("group_id")
        .in("group_id", groupIds)
        .eq("is_active", true);

      if (membershipsError) {
        throw membershipsError;
      }

      for (const item of memberships ?? []) {
        membersByGroupId.set(item.group_id, (membersByGroupId.get(item.group_id) ?? 0) + 1);
      }
    }

    return groups.map((group) => mapGroup(group, membersByGroupId.get(String(group.id)) ?? 0, user?.id));
  },
  async createGroup(payload: { name: string; metadata: GroupMetadata }) {
    const supabase = requireSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      throw userError;
    }

    if (!user) {
      throw new Error("Voce precisa estar autenticado para criar um grupo.");
    }

    const { data, error } = await supabase
      .from("groups")
      .insert({
        name: payload.name.trim(),
        description: JSON.stringify({
          version: 3,
          iconKey: payload.metadata.iconKey,
          iconColorKey: payload.metadata.iconColorKey,
          managementMode: payload.metadata.managementMode,
        }),
        icon_key: payload.metadata.iconKey,
        management_mode: payload.metadata.managementMode,
        owner_id: user.id,
      })
      .select("id, name, description, status, invite_code, updated_at, icon_key, management_mode, owner_id")
      .single();

    if (error) {
      throw error;
    }

    return mapGroup(data as Record<string, unknown>, 1, user.id);
  },
  async listMembers(groupId: string) {
    const supabase = requireSupabaseClient();
    const { data, error } = await supabase
      .from("group_members")
      .select("role, profiles!inner(id, display_name, nickname, avatar_seed, preferred_position)")
      .eq("group_id", groupId)
      .eq("is_active", true)
      .order("joined_at", { ascending: true });

    if (error) {
      throw error;
    }

    return ((data as Array<Record<string, unknown>> | null) ?? []).map<Player>((item, index) => {
      const profile = item.profiles as Record<string, unknown>;

      return {
        id: String(profile.id),
        name: String(profile.display_name),
        nickname: typeof profile.nickname === "string" ? profile.nickname : undefined,
        position: mapPosition(profile.preferred_position),
        rating: 0,
        number: index + 1,
        role: mapRole(item.role),
        avatarSeed:
          typeof profile.avatar_seed === "string" && profile.avatar_seed.trim().length
            ? profile.avatar_seed
            : String(profile.display_name)
                .split(" ")
                .slice(0, 2)
                .map((chunk) => chunk[0])
                .join("")
                .toUpperCase(),
      };
    });
  },
  async getGroupHistory(groupId: string) {
    const supabase = requireSupabaseClient();
    const { data, error } = await supabase
      .from("matches")
      .select("id, ended_at, summary_craque_id")
      .eq("group_id", groupId)
      .eq("status", "finalizada")
      .order("ended_at", { ascending: false })
      .limit(20);

    if (error) {
      throw error;
    }

    return ((data as Array<Record<string, unknown>> | null) ?? []).map<GroupMatchHistoryItem>((match) => ({
      id: String(match.id),
      date: String(match.ended_at ?? ""),
      result: "Empate",
      score: "-",
      place: "Pelada",
      mvp: match.summary_craque_id ? String(match.summary_craque_id) : "A definir",
      totalGoals: 0,
    }));
  },
};
