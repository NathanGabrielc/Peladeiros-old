import { Group, GroupIconColorKey, GroupIconKey, GroupManagementMode } from "@/types/group";
import { MatchSetup } from "@/types/match";
import { Player } from "@/types/player";
import { Team, TeamColorKey } from "@/types/team";

const defaultTeamPalette: Array<{ name: string; shortName: string; colorKey: TeamColorKey }> = [
  { name: "Verde", shortName: "VER", colorKey: "verde" },
  { name: "Azul", shortName: "AZU", colorKey: "azul" },
  { name: "Laranja", shortName: "LAR", colorKey: "laranja" },
];

export const defaultGroupMatchTemplate: MatchSetup = {
  mode: "rapido",
  durationMinutes: 10,
  playersPerTeam: 5,
  finishBy: "ambos",
  rotationType: "vencedor-fica",
  goalsToWin: 3,
};

export const groupIconOptions: Array<{ key: GroupIconKey; label: string }> = [
  { key: "sports-soccer", label: "Bola" },
  { key: "emoji-events", label: "Trofeu" },
  { key: "groups", label: "Galera" },
  { key: "my-location", label: "Alvo" },
  { key: "flag", label: "Bandeira" },
];

export const groupIconColorOptions: Array<{ key: GroupIconColorKey; label: string }> = [
  { key: "verde", label: "Verde" },
  { key: "azul", label: "Azul" },
  { key: "laranja", label: "Laranja" },
  { key: "vermelho", label: "Vermelho" },
  { key: "amarelo", label: "Amarelo" },
  { key: "branco", label: "Branco" },
];

export type GroupMetadata = {
  iconKey: GroupIconKey;
  iconColorKey: GroupIconColorKey;
  managementMode: GroupManagementMode;
};

type GroupDescriptionPayload = {
  version: 3;
  iconKey: GroupIconKey;
  iconColorKey: GroupIconColorKey;
  managementMode: GroupManagementMode;
};

function resolveLegacyGroupIconKey(value?: string | null): GroupIconKey | null {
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
      return null;
  }
}

export function createDefaultGroupMetadata(): GroupMetadata {
  return {
    iconKey: "sports-soccer",
    iconColorKey: "verde",
    managementMode: "rapido",
  };
}

export function parseGroupDescription(description?: string | null): GroupMetadata {
  const fallback = createDefaultGroupMetadata();

  if (!description) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(description) as Partial<GroupDescriptionPayload>;
    const iconKey = resolveLegacyGroupIconKey(parsed.iconKey) ?? fallback.iconKey;
    const iconColorKey = groupIconColorOptions.some((option) => option.key === parsed.iconColorKey)
      ? parsed.iconColorKey!
      : fallback.iconColorKey;
    const managementMode = parsed.managementMode === "completo" ? "completo" : "rapido";

    return {
      iconKey,
      iconColorKey,
      managementMode,
    };
  } catch {
    return fallback;
  }
}

export const emptyGroup: Group = {
  id: "",
  name: "",
  membersCount: 0,
  lastActivityLabel: "",
  inviteLink: "",
  status: "Ativo",
  ...createDefaultGroupMetadata(),
  membershipType: "organizador",
};

export function normalizeGroup(group: Partial<Group> | Group): Group {
  const fallback = createDefaultGroupMetadata();
  const normalizedIconKey = resolveLegacyGroupIconKey(group.iconKey) ?? fallback.iconKey;
  const normalizedIconColorKey = groupIconColorOptions.some((option) => option.key === group.iconColorKey)
    ? (group.iconColorKey as GroupIconColorKey)
    : fallback.iconColorKey;

  return {
    id: typeof group.id === "string" ? group.id : "",
    name: typeof group.name === "string" ? group.name : "",
    membersCount: typeof group.membersCount === "number" ? group.membersCount : 0,
    lastActivityLabel: typeof group.lastActivityLabel === "string" ? group.lastActivityLabel : "",
    inviteLink: typeof group.inviteLink === "string" ? group.inviteLink : "",
    status: group.status === "Pausado" ? "Pausado" : "Ativo",
    iconKey: normalizedIconKey,
    iconColorKey: normalizedIconColorKey,
    managementMode: group.managementMode === "completo" ? "completo" : fallback.managementMode,
    membershipType: group.membershipType === "membro" ? "membro" : "organizador",
  };
}

export function createDefaultTeams() {
  return defaultTeamPalette.map<Team>((team, index) => ({
    id: `team-default-${index + 1}`,
    name: team.name,
    shortName: team.shortName,
    colorKey: team.colorKey,
    captainId: "",
    playerIds: [],
    benchIds: [],
  }));
}

function shufflePlayers(players: Player[]) {
  const copy = [...players];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const targetIndex = Math.floor(Math.random() * (index + 1));
    const current = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = current;
  }

  return copy;
}

export function buildTeamsFromPresence(
  players: Player[],
  presentPlayerIds: string[],
  playersPerTeam: number,
  randomize = false,
) {
  const selectedPlayers = players.filter((player) => presentPlayerIds.includes(player.id));
  const roster = randomize ? shufflePlayers(selectedPlayers) : selectedPlayers;
  const teamCount = roster.length > playersPerTeam * 2 ? 3 : 2;
  const baseTeams = createDefaultTeams()
    .slice(0, teamCount)
    .map<Team>((team) => ({
      ...team,
      playerIds: [],
      benchIds: [],
      captainId: "",
    }));

  roster.forEach((player, index) => {
    const teamIndex = index % teamCount;
    const targetTeam = baseTeams[teamIndex];

    if (targetTeam.playerIds.length < playersPerTeam) {
      targetTeam.playerIds.push(player.id);
    } else {
      targetTeam.benchIds = [...(targetTeam.benchIds ?? []), player.id];
    }

    if (!targetTeam.captainId) {
      targetTeam.captainId = player.id;
    }
  });

  return baseTeams;
}
