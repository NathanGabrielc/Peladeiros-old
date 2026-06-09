export type PlayerPosition = "Goleiro" | "Zagueiro" | "Lateral" | "Meio-campo" | "Atacante";

export type Player = {
  id: string;
  name: string;
  nickname?: string;
  position: PlayerPosition;
  rating: number;
  number: number;
  role?: "Capitao" | "Organizador" | "Jogador";
  avatarSeed: string;
};
