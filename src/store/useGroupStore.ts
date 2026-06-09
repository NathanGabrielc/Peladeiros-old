import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { asyncStateStorage } from "@/services/storage/async-storage";
import { Group } from "@/types/group";
import { GroupMatchHistoryItem } from "@/types/history";
import { Match, MatchSummary } from "@/types/match";
import { Player } from "@/types/player";
import { RankingEntry } from "@/types/ranking";
import { Team, TeamColorKey } from "@/types/team";
import { buildHistoryEntry, buildMatchRankingDeltas, mergeRankingEntries } from "@/utils/match";
import { buildTeamsFromPresence, createDefaultTeams, emptyGroup, normalizeGroup } from "@/utils/group";

type GroupState = {
  groups: Group[];
  currentGroup: Group;
  members: Player[];
  presentPlayerIds: string[];
  teams: Team[];
  groupHistory: Record<string, GroupMatchHistoryItem[]>;
  groupRanking: Record<string, RankingEntry[]>;
  hasHydrated: boolean;
  setCurrentGroup: (groupId: string) => void;
  togglePresence: (playerId: string) => void;
  markAllPresent: () => void;
  clearPresence: () => void;
  replaceGroups: (groups: Group[]) => void;
  upsertGroup: (group: Group) => void;
  replaceMembers: (members: Player[]) => void;
  generateTeamsFromPresence: (playersPerTeam: number) => Team[];
  reshuffleTeams: (playersPerTeam: number) => Team[];
  resetRoundSetup: () => void;
  updateTeamAppearance: (teamId: string, payload: { name?: string; shortName?: string; colorKey?: TeamColorKey }) => void;
  registerFinishedMatch: (match: Match, summary: MatchSummary) => void;
  setHasHydrated: (value: boolean) => void;
};

export const useGroupStore = create<GroupState>()(
  persist(
    (set) => ({
      groups: [],
      currentGroup: emptyGroup,
      members: [],
      presentPlayerIds: [],
      teams: createDefaultTeams(),
      groupHistory: {},
      groupRanking: {},
      hasHydrated: false,
      setCurrentGroup: (groupId) =>
        set((state) => ({
          currentGroup: normalizeGroup(state.groups.find((group) => group.id === groupId) ?? state.currentGroup),
          presentPlayerIds: [],
          teams: createDefaultTeams(),
        })),
      togglePresence: (playerId) =>
        set((state) => ({
          presentPlayerIds: state.presentPlayerIds.includes(playerId)
            ? state.presentPlayerIds.filter((id) => id !== playerId)
            : [...state.presentPlayerIds, playerId],
        })),
      markAllPresent: () =>
        set((state) => ({
          presentPlayerIds: state.members.map((member) => member.id),
        })),
      clearPresence: () =>
        set({
          presentPlayerIds: [],
        }),
      replaceGroups: (groups) =>
        set((state) => {
          const normalizedGroups = groups.map((group) => normalizeGroup(group));

          return {
            groups: normalizedGroups,
            currentGroup: normalizeGroup(
              normalizedGroups.find((group) => group.id === state.currentGroup.id) ?? normalizedGroups[0] ?? emptyGroup,
            ),
          };
        }),
      upsertGroup: (group) =>
        set((state) => ({
          groups: [normalizeGroup(group), ...state.groups.filter((item) => item.id !== group.id).map((item) => normalizeGroup(item))],
          currentGroup: normalizeGroup(group),
          presentPlayerIds: [],
          teams: createDefaultTeams(),
        })),
      replaceMembers: (members) =>
        set((state) => ({
          members,
          presentPlayerIds: state.presentPlayerIds.filter((playerId) => members.some((member) => member.id === playerId)),
          teams: createDefaultTeams(),
        })),
      generateTeamsFromPresence: (playersPerTeam) => {
        const nextTeams = buildTeamsFromPresence(
          useGroupStore.getState().members,
          useGroupStore.getState().presentPlayerIds,
          playersPerTeam,
        );

        set({
          teams: nextTeams.length ? nextTeams : createDefaultTeams(),
        });

        return nextTeams;
      },
      reshuffleTeams: (playersPerTeam) => {
        const nextTeams = buildTeamsFromPresence(
          useGroupStore.getState().members,
          useGroupStore.getState().presentPlayerIds,
          playersPerTeam,
          true,
        );

        set({
          teams: nextTeams.length ? nextTeams : createDefaultTeams(),
        });

        return nextTeams;
      },
      resetRoundSetup: () =>
        set({
          presentPlayerIds: [],
          teams: createDefaultTeams(),
        }),
      updateTeamAppearance: (teamId, payload) =>
        set((state) => ({
          teams: state.teams.map((team) => (team.id === teamId ? { ...team, ...payload } : team)),
        })),
      registerFinishedMatch: (match, summary) =>
        set((state) => {
          const groupId = state.currentGroup.id;
          const nextHistoryEntry = buildHistoryEntry(match, summary);
          const nextRanking = buildMatchRankingDeltas(match, state.members);
          const updatedGroups = state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  lastActivityLabel: "Agora",
                }
              : group,
          );

          return {
            groups: updatedGroups,
            currentGroup:
              state.currentGroup.id === groupId
                ? {
                    ...state.currentGroup,
                    lastActivityLabel: "Agora",
                  }
                : state.currentGroup,
            groupHistory: {
              ...state.groupHistory,
              [groupId]: [nextHistoryEntry, ...(state.groupHistory[groupId] ?? [])],
            },
            groupRanking: {
              ...state.groupRanking,
              [groupId]: mergeRankingEntries(state.groupRanking[groupId] ?? [], nextRanking),
            },
          };
        }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "pelada-manager/group-store-v5",
      skipHydration: true,
      storage: createJSONStorage(() => asyncStateStorage),
      partialize: (state) => ({
        groups: state.groups,
        currentGroup: state.currentGroup,
        members: state.members,
        presentPlayerIds: state.presentPlayerIds,
        teams: state.teams,
        groupHistory: state.groupHistory,
        groupRanking: state.groupRanking,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
