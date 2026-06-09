export type TeamColorKey =
  | "amarelo"
  | "azul"
  | "vermelho"
  | "verde"
  | "laranja"
  | "branco"
  | "preto";

export type Team = {
  id: string;
  name: string;
  shortName: string;
  colorKey: TeamColorKey;
  captainId: string;
  playerIds: string[];
  benchIds?: string[];
};
