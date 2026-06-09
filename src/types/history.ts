export type GroupMatchResult = "Vitoria" | "Empate" | "Derrota";

export type GroupMatchHistoryItem = {
  id: string;
  date: string;
  result: GroupMatchResult;
  score: string;
  place: string;
  mvp: string;
  totalGoals: number;
};
