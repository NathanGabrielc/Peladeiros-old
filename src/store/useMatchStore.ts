import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { Match, MatchFinishBy, MatchMode, MatchOccurrenceType, MatchRotationType, MatchSetup } from "@/types/match";
import { PeladaSession, PeladaVoteType } from "@/types/pelada";
import { Team } from "@/types/team";
import {
  buildMatchSummary,
  cloneMatch,
  createInitialMatch,
  findTeamByPlayerId,
  formatMatchMinute,
  getCurrentMatchTimerSeconds,
  swapPlayerInTeam,
} from "@/utils/match";
import { asyncStateStorage } from "@/services/storage/async-storage";
import { defaultGroupMatchTemplate } from "@/utils/group";
import {
  appendMatchToPeladaSession,
  closePeladaSession,
  createEmptyPeladaSession,
  createPeladaSession,
  voteInPeladaSession,
} from "@/utils/pelada";

import { useGroupStore } from "./useGroupStore";

type MatchSnapshot = {
  match: Match;
  unavailablePlayerIds: string[];
};

type MatchState = {
  match: Match;
  setup: MatchSetup;
  peladaSession: PeladaSession;
  timerAnchorMs?: number;
  unavailablePlayerIds: string[];
  undoStack: MatchSnapshot[];
  selectedScorerId?: string;
  selectedAssistId?: string | null;
  selectedOccurrenceType: MatchOccurrenceType;
  selectedOutPlayerId?: string;
  selectedInPlayerId?: string;
  hasHydrated: boolean;
  setMode: (mode: MatchMode) => void;
  setDurationMinutes: (minutes: number) => void;
  setPlayersPerTeam: (size: MatchSetup["playersPerTeam"]) => void;
  setFinishBy: (finishBy: MatchFinishBy) => void;
  setRotationType: (rotationType: MatchRotationType) => void;
  setGoalsToWin: (goalsToWin: number) => void;
  applySetupTemplate: (template: MatchSetup) => void;
  setSelectedScorerId: (playerId?: string) => void;
  setSelectedAssistId: (playerId?: string | null) => void;
  setSelectedOccurrenceType: (type: MatchOccurrenceType) => void;
  setSelectedOutPlayerId: (playerId?: string) => void;
  setSelectedInPlayerId: (playerId?: string) => void;
  resetSelections: () => void;
  getCurrentTimerSeconds: () => number;
  startPeladaSession: (groupId: string, groupName: string) => void;
  closePeladaSession: () => void;
  votePelada: (type: PeladaVoteType, playerId: string) => void;
  prepareNextMatch: () => void;
  syncTimer: () => void;
  startMatch: (payload?: { activeTeams?: Team[]; waitingTeam?: Team; matchId?: string; title?: string }) => void;
  pauseMatch: () => void;
  resumeMatch: () => void;
  resetTimer: () => void;
  undoLastAction: () => void;
  recordGoal: (payload: { teamId: string; scorerId: string; assistId?: string | null }) => void;
  recordOccurrence: (payload: { type: MatchOccurrenceType; outPlayerId: string; inPlayerId?: string }) => void;
  endMatch: () => void;
  setHasHydrated: (value: boolean) => void;
};

const defaultSetup: MatchSetup = defaultGroupMatchTemplate;

function getSeedTeams() {
  const { teams } = useGroupStore.getState();

  return {
    activeTeams: teams.slice(0, 2),
    waitingTeam: teams[2],
  };
}

function getPlayerName(playerId?: string | null) {
  if (!playerId) {
    return "Jogador";
  }

  return useGroupStore.getState().members.find((player) => player.id === playerId)?.name ?? "Jogador";
}

function buildSeedMatch(setup: MatchSetup) {
  const { activeTeams, waitingTeam } = getSeedTeams();
  const { currentGroup } = useGroupStore.getState();

  return createInitialMatch({
    setup,
    activeTeams,
    waitingTeam,
    title: currentGroup.name ? `Rodada de ${currentGroup.name}` : "Pelada de hoje",
  });
}

function syncMatchClock(match: Match, timerAnchorMs?: number) {
  return {
    timerSeconds: getCurrentMatchTimerSeconds(match, timerAnchorMs),
    nextAnchorMs: match.status === "ao-vivo" ? Date.now() : undefined,
  };
}

function createSnapshot(match: Match, unavailablePlayerIds: string[]): MatchSnapshot {
  return {
    match: cloneMatch(match),
    unavailablePlayerIds: [...unavailablePlayerIds],
  };
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set, get) => ({
      match: buildSeedMatch(defaultSetup),
      setup: defaultSetup,
      peladaSession: createEmptyPeladaSession(),
      timerAnchorMs: undefined,
      unavailablePlayerIds: [],
      undoStack: [],
      selectedScorerId: undefined,
      selectedAssistId: null,
      selectedOccurrenceType: "substituicao",
      selectedOutPlayerId: undefined,
      selectedInPlayerId: undefined,
      hasHydrated: false,
      setMode: (mode) =>
        set((state) => ({
          setup: { ...state.setup, mode },
          match:
            state.match.status === "pre-jogo"
              ? {
                  ...state.match,
                  mode,
                }
              : state.match,
        })),
      setDurationMinutes: (durationMinutes) =>
        set((state) => ({
          setup: { ...state.setup, durationMinutes },
          match:
            state.match.status === "pre-jogo"
              ? {
                  ...state.match,
                  durationMinutes,
                }
              : state.match,
        })),
      setPlayersPerTeam: (playersPerTeam) =>
        set((state) => ({
          setup: { ...state.setup, playersPerTeam },
        })),
      setFinishBy: (finishBy) =>
        set((state) => ({
          setup: { ...state.setup, finishBy },
        })),
      setRotationType: (rotationType) =>
        set((state) => ({
          setup: { ...state.setup, rotationType },
        })),
      setGoalsToWin: (goalsToWin) =>
        set((state) => ({
          setup: { ...state.setup, goalsToWin },
        })),
      applySetupTemplate: (template) =>
        set((state) => ({
          setup: { ...template },
          match:
            state.match.status === "pre-jogo"
              ? {
                  ...buildSeedMatch(template),
                  id: state.match.id,
                }
              : state.match,
        })),
      setSelectedScorerId: (playerId) => set({ selectedScorerId: playerId }),
      setSelectedAssistId: (playerId) => set({ selectedAssistId: playerId ?? null }),
      setSelectedOccurrenceType: (type) => set({ selectedOccurrenceType: type }),
      setSelectedOutPlayerId: (playerId) => set({ selectedOutPlayerId: playerId }),
      setSelectedInPlayerId: (playerId) => set({ selectedInPlayerId: playerId }),
      resetSelections: () =>
        set({
          selectedScorerId: undefined,
          selectedAssistId: null,
          selectedOccurrenceType: "substituicao",
          selectedOutPlayerId: undefined,
          selectedInPlayerId: undefined,
        }),
      getCurrentTimerSeconds: () => getCurrentMatchTimerSeconds(get().match, get().timerAnchorMs),
      startPeladaSession: (groupId, groupName) =>
        set({
          peladaSession: createPeladaSession(groupId, groupName),
        }),
      closePeladaSession: () =>
        set((state) => ({
          peladaSession: state.peladaSession.id ? closePeladaSession(state.peladaSession) : state.peladaSession,
        })),
      votePelada: (type, playerId) =>
        set((state) => ({
          peladaSession: state.peladaSession.id
            ? voteInPeladaSession(state.peladaSession, type, playerId)
            : state.peladaSession,
        })),
      prepareNextMatch: () =>
        set((state) => ({
          match: buildSeedMatch(state.setup),
          timerAnchorMs: undefined,
          unavailablePlayerIds: [],
          undoStack: [],
          selectedScorerId: undefined,
          selectedAssistId: null,
          selectedOccurrenceType: "substituicao",
          selectedOutPlayerId: undefined,
          selectedInPlayerId: undefined,
        })),
      syncTimer: () =>
        set((state) => {
          const { timerSeconds, nextAnchorMs } = syncMatchClock(state.match, state.timerAnchorMs);

          return {
            match: {
              ...state.match,
              timerSeconds,
            },
            timerAnchorMs: nextAnchorMs,
          };
        }),
      startMatch: (payload) => {
        const { currentGroup, teams } = useGroupStore.getState();
        const activeTeams = (payload?.activeTeams ?? teams.slice(0, 2)).map((team) => ({
          ...team,
          playerIds: [...team.playerIds],
          benchIds: team.benchIds ? [...team.benchIds] : undefined,
        }));
        const waitingTeam = payload?.waitingTeam ?? teams[2];
        const nextMatch = createInitialMatch({
          setup: get().setup,
          activeTeams,
          waitingTeam,
          title: payload?.title ?? (currentGroup.name ? `Rodada de ${currentGroup.name}` : "Pelada de hoje"),
          status: "ao-vivo",
        });

        set({
          match: {
            ...nextMatch,
            id: payload?.matchId ?? nextMatch.id,
          },
          timerAnchorMs: Date.now(),
          unavailablePlayerIds: [],
          undoStack: [],
          selectedScorerId: activeTeams[0]?.playerIds[0],
          selectedAssistId: null,
          selectedOccurrenceType: "substituicao",
          selectedOutPlayerId: activeTeams[0]?.playerIds[0],
          selectedInPlayerId: undefined,
        });
      },
      pauseMatch: () =>
        set((state) => {
          if (state.match.status !== "ao-vivo") {
            return state;
          }

          const { timerSeconds } = syncMatchClock(state.match, state.timerAnchorMs);

          return {
            match: {
              ...state.match,
              status: "pausada",
              timerSeconds,
            },
            timerAnchorMs: undefined,
          };
        }),
      resumeMatch: () =>
        set((state) => {
          if (state.match.status !== "pausada") {
            return state;
          }

          return {
            match: {
              ...state.match,
              status: "ao-vivo",
            },
            timerAnchorMs: Date.now(),
          };
        }),
      resetTimer: () =>
        set((state) => {
          if (state.match.status === "pre-jogo" || state.match.status === "finalizada") {
            return state;
          }

          return {
            match: {
              ...state.match,
              timerSeconds: 0,
            },
            timerAnchorMs: state.match.status === "ao-vivo" ? Date.now() : undefined,
          };
        }),
      undoLastAction: () =>
        set((state) => {
          if (!state.undoStack.length || state.match.status === "finalizada") {
            return state;
          }

          const snapshot = state.undoStack[state.undoStack.length - 1];
          const restoredMatch = cloneMatch(snapshot.match);
          const shouldStayPaused = state.match.status === "pausada" && restoredMatch.status === "ao-vivo";

          return {
            match: {
              ...restoredMatch,
              status: shouldStayPaused ? "pausada" : restoredMatch.status,
            },
            timerAnchorMs: shouldStayPaused ? undefined : restoredMatch.status === "ao-vivo" ? Date.now() : undefined,
            unavailablePlayerIds: [...snapshot.unavailablePlayerIds],
            undoStack: state.undoStack.slice(0, -1),
            selectedScorerId: undefined,
            selectedAssistId: null,
            selectedOutPlayerId: undefined,
            selectedInPlayerId: undefined,
          };
        }),
      recordGoal: ({ teamId, scorerId, assistId }) =>
        set((state) => {
          if (state.match.status === "pre-jogo" || state.match.status === "finalizada") {
            return state;
          }

          const team = state.match.teams.find((currentTeam) => currentTeam.id === teamId);

          if (!team) {
            return state;
          }

          const { timerSeconds, nextAnchorMs } = syncMatchClock(state.match, state.timerAnchorMs);
          const scorerName = getPlayerName(scorerId);
          const assistName = assistId ? getPlayerName(assistId) : null;
          const nextMatch = {
            ...state.match,
            timerSeconds,
            scoreByTeamId: {
              ...state.match.scoreByTeamId,
              [teamId]: (state.match.scoreByTeamId[teamId] ?? 0) + 1,
            },
            events: [
              ...state.match.events,
              {
                id: `event-${Date.now()}`,
                minuteLabel: formatMatchMinute(timerSeconds),
                title: `Gol de ${scorerName}`,
                description: assistName ? `Assistencia de ${assistName}.` : "Sem assistencia registrada.",
                teamId,
                kind: "gol" as const,
                playerId: scorerId,
                assistPlayerId: assistId ?? null,
              },
            ],
          };

          return {
            match: {
              ...nextMatch,
              summary: buildMatchSummary(nextMatch, useGroupStore.getState().members),
            },
            timerAnchorMs: nextAnchorMs,
            undoStack: [...state.undoStack, createSnapshot(state.match, state.unavailablePlayerIds)],
            selectedScorerId: scorerId,
            selectedAssistId: null,
          };
        }),
      recordOccurrence: ({ type, outPlayerId, inPlayerId }) =>
        set((state) => {
          if (state.match.status === "pre-jogo" || state.match.status === "finalizada") {
            return state;
          }

          const team = findTeamByPlayerId(state.match.teams, outPlayerId);

          if (!team || !inPlayerId) {
            return state;
          }

          const { timerSeconds, nextAnchorMs } = syncMatchClock(state.match, state.timerAnchorMs);
          const outPlayerName = getPlayerName(outPlayerId);
          const inPlayerName = getPlayerName(inPlayerId);

          let nextTeams = state.match.teams;
          let nextUnavailablePlayerIds = state.unavailablePlayerIds;
          let title = "";
          let description = "";

          if (type === "substituicao" && inPlayerId) {
            nextTeams = swapPlayerInTeam(state.match.teams, team.id, outPlayerId, inPlayerId);
            title = "Substituicao";
            description = `${outPlayerName} sai, ${inPlayerName} entra.`;
          }

          if (type === "lesao") {
            nextTeams = swapPlayerInTeam(state.match.teams, team.id, outPlayerId, inPlayerId);
            nextUnavailablePlayerIds = [...new Set([...state.unavailablePlayerIds, outPlayerId])];
            title = `Lesao de ${outPlayerName}`;
            description = `${outPlayerName} sentiu e saiu. ${inPlayerName} entra no lugar.`;
          }

          if (type === "saida-antecipada") {
            nextTeams = swapPlayerInTeam(state.match.teams, team.id, outPlayerId, inPlayerId);
            nextUnavailablePlayerIds = [...new Set([...state.unavailablePlayerIds, outPlayerId])];
            title = "Saida antecipada";
            description = `${outPlayerName} saiu mais cedo. ${inPlayerName} entra no lugar.`;
          }

          const nextMatch = {
            ...state.match,
            timerSeconds,
            teams: nextTeams,
            events: [
              ...state.match.events,
              {
                id: `event-${Date.now()}`,
                minuteLabel: formatMatchMinute(timerSeconds),
                title,
                description,
                teamId: team.id,
                kind: type,
                outPlayerId,
                inPlayerId,
              },
            ],
          };

          return {
            match: {
              ...nextMatch,
              summary: buildMatchSummary(nextMatch, useGroupStore.getState().members),
            },
            timerAnchorMs: nextAnchorMs,
            unavailablePlayerIds: nextUnavailablePlayerIds,
            undoStack: [...state.undoStack, createSnapshot(state.match, state.unavailablePlayerIds)],
            selectedOutPlayerId: undefined,
            selectedInPlayerId: undefined,
          };
        }),
      endMatch: () =>
        set((state) => {
          if (state.match.status === "finalizada" || state.match.status === "pre-jogo") {
            return state;
          }

          const { timerSeconds } = syncMatchClock(state.match, state.timerAnchorMs);
          const finalMatch = {
            ...state.match,
            status: "finalizada" as const,
            timerSeconds,
          };
          const summary = buildMatchSummary(finalMatch, useGroupStore.getState().members);
          const completedMatch = {
            ...finalMatch,
            summary,
          };

          useGroupStore.getState().registerFinishedMatch(completedMatch, summary);
          const { currentGroup } = useGroupStore.getState();
          const nextSession =
            state.peladaSession.id && state.peladaSession.groupId === currentGroup.id
              ? appendMatchToPeladaSession(state.peladaSession, completedMatch)
              : appendMatchToPeladaSession(
                  createPeladaSession(currentGroup.id, currentGroup.name || "Pelada de hoje"),
                  completedMatch,
                );

          return {
            match: completedMatch,
            peladaSession: nextSession,
            timerAnchorMs: undefined,
          };
        }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "pelada-manager/match-store-v3",
      skipHydration: true,
      storage: createJSONStorage(() => asyncStateStorage),
      partialize: (state) => ({
        match: state.match,
        setup: state.setup,
        peladaSession: state.peladaSession,
        timerAnchorMs: state.timerAnchorMs,
        unavailablePlayerIds: state.unavailablePlayerIds,
        undoStack: state.undoStack,
        selectedScorerId: state.selectedScorerId,
        selectedAssistId: state.selectedAssistId,
        selectedOccurrenceType: state.selectedOccurrenceType,
        selectedOutPlayerId: state.selectedOutPlayerId,
        selectedInPlayerId: state.selectedInPlayerId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

