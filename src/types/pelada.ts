import { Match } from "@/types/match";

export type PeladaVoteType = "mvp" | "perna-de-pau";
export type PeladaSessionStatus = "iniciada" | "encerrada";

export type PeladaVoteBucket = {
  counts: Record<string, number>;
  selectedPlayerId?: string;
};

export type PeladaSession = {
  id: string;
  groupId: string;
  groupName: string;
  status: PeladaSessionStatus;
  startedAt: string;
  endedAt?: string;
  matches: Match[];
  votes: {
    mvp: PeladaVoteBucket;
    "perna-de-pau": PeladaVoteBucket;
  };
};

