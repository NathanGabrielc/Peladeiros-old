import { Group } from "@/types/group";
import { GroupMatchHistoryItem } from "@/types/history";
import { Match } from "@/types/match";
import { RankingEntry } from "@/types/ranking";

export type GroupsService = {
  list: () => Promise<Group[]>;
  getCurrent: () => Promise<Group | null>;
  getHistory: (groupId: string) => Promise<GroupMatchHistoryItem[]>;
};

export type MatchesService = {
  getCurrent: () => Promise<Match | null>;
};

export type RankingService = {
  getByGroup: (groupId: string) => Promise<RankingEntry[]>;
};
