import { Team } from "@/types/team";

export type MatchMode = "rapido" | "completo";
export type MatchOccurrenceType = "substituicao" | "lesao" | "saida-antecipada";
export type MatchStatus = "pre-jogo" | "ao-vivo" | "pausada" | "finalizada";
export type MatchFinishBy = "tempo" | "gols" | "ambos";
export type MatchRotationType = "vencedor-fica" | "fixo";

export type MatchSetup = {
  mode: MatchMode;
  durationMinutes: number;
  playersPerTeam: number;
  finishBy: MatchFinishBy;
  rotationType: MatchRotationType;
  goalsToWin: number;
};

export type MatchEvent = {
  id: string;
  minuteLabel: string;
  title: string;
  description: string;
  teamId: string;
  kind: "gol" | "assistencia" | "substituicao" | "lesao" | "saida-antecipada";
  playerId?: string;
  assistPlayerId?: string | null;
  outPlayerId?: string;
  inPlayerId?: string;
};

export type MatchSummary = {
  craqueDaPartida: string;
  artilheiro: string;
  melhorAssistente: string;
  timelineHighlights: string[];
};

export type Match = {
  id: string;
  title: string;
  mode: MatchMode;
  status: MatchStatus;
  timerSeconds: number;
  durationMinutes: number;
  scoreByTeamId: Record<string, number>;
  teams: Team[];
  waitingTeam?: Team;
  events: MatchEvent[];
  summary: MatchSummary;
};
