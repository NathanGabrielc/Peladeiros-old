export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type GroupStatus = "Ativo" | "Pausado";
export type GroupRole = "Organizador" | "Capitao" | "Jogador";
export type GroupManagementModeDb = "rapido" | "completo";
export type MatchModeDb = "rapido" | "completo";
export type MatchStatusDb = "pre-jogo" | "ao-vivo" | "pausada" | "finalizada";
export type MatchFinishByDb = "tempo" | "gols" | "ambos";
export type MatchRotationTypeDb = "vencedor-fica" | "fixo";
export type MatchPresenceStatus = "confirmado" | "presente" | "faltou";
export type GroupIconKeyDb = "sports-soccer" | "emoji-events" | "groups" | "my-location" | "flag";
export type TeamColorKeyDb = "amarelo" | "azul" | "vermelho" | "verde" | "laranja" | "branco" | "preto";
export type MatchEventKindDb = "gol" | "assistencia" | "substituicao" | "lesao" | "saida-antecipada";
export type PlayerPositionDb = "Goleiro" | "Zagueiro" | "Lateral" | "Meio-campo" | "Atacante";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          display_name: string;
          nickname: string | null;
          avatar_seed: string | null;
          preferred_position: PlayerPositionDb | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name: string;
          nickname?: string | null;
          avatar_seed?: string | null;
          preferred_position?: PlayerPositionDb | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string | null;
          display_name?: string;
          nickname?: string | null;
          avatar_seed?: string | null;
          preferred_position?: PlayerPositionDb | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      groups: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon_key: GroupIconKeyDb;
          management_mode: GroupManagementModeDb;
          status: GroupStatus;
          invite_code: string;
          owner_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon_key?: GroupIconKeyDb;
          management_mode?: GroupManagementModeDb;
          status?: GroupStatus;
          invite_code?: string;
          owner_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          icon_key?: GroupIconKeyDb;
          management_mode?: GroupManagementModeDb;
          status?: GroupStatus;
          invite_code?: string;
          owner_id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      group_members: {
        Row: {
          group_id: string;
          user_id: string;
          role: GroupRole;
          is_active: boolean;
          joined_at: string;
        };
        Insert: {
          group_id: string;
          user_id: string;
          role?: GroupRole;
          is_active?: boolean;
          joined_at?: string;
        };
        Update: {
          role?: GroupRole;
          is_active?: boolean;
          joined_at?: string;
        };
        Relationships: [];
      };
      matches: {
        Row: {
          id: string;
          group_id: string;
          created_by: string;
          title: string;
          mode: MatchModeDb;
          status: MatchStatusDb;
          duration_minutes: number;
          players_per_team: number;
          finish_by: MatchFinishByDb;
          rotation_type: MatchRotationTypeDb;
          goals_to_win: number | null;
          timer_seconds: number;
          started_at: string | null;
          ended_at: string | null;
          summary_craque_id: string | null;
          summary_artilheiro_id: string | null;
          summary_assistente_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          created_by: string;
          title: string;
          mode?: MatchModeDb;
          status?: MatchStatusDb;
          duration_minutes?: number;
          players_per_team?: number;
          finish_by?: MatchFinishByDb;
          rotation_type?: MatchRotationTypeDb;
          goals_to_win?: number | null;
          timer_seconds?: number;
          started_at?: string | null;
          ended_at?: string | null;
          summary_craque_id?: string | null;
          summary_artilheiro_id?: string | null;
          summary_assistente_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          group_id?: string;
          created_by?: string;
          title?: string;
          mode?: MatchModeDb;
          status?: MatchStatusDb;
          duration_minutes?: number;
          players_per_team?: number;
          finish_by?: MatchFinishByDb;
          rotation_type?: MatchRotationTypeDb;
          goals_to_win?: number | null;
          timer_seconds?: number;
          started_at?: string | null;
          ended_at?: string | null;
          summary_craque_id?: string | null;
          summary_artilheiro_id?: string | null;
          summary_assistente_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      match_presences: {
        Row: {
          match_id: string;
          user_id: string;
          status: MatchPresenceStatus;
          checked_in_at: string;
        };
        Insert: {
          match_id: string;
          user_id: string;
          status?: MatchPresenceStatus;
          checked_in_at?: string;
        };
        Update: {
          status?: MatchPresenceStatus;
          checked_in_at?: string;
        };
        Relationships: [];
      };
      match_teams: {
        Row: {
          id: string;
          match_id: string;
          name: string;
          short_name: string;
          color_key: TeamColorKeyDb;
          slot_index: number;
          is_waiting: boolean;
          captain_user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          name: string;
          short_name: string;
          color_key: TeamColorKeyDb;
          slot_index: number;
          is_waiting?: boolean;
          captain_user_id?: string | null;
          created_at?: string;
        };
        Update: {
          match_id?: string;
          name?: string;
          short_name?: string;
          color_key?: TeamColorKeyDb;
          slot_index?: number;
          is_waiting?: boolean;
          captain_user_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      match_team_players: {
        Row: {
          team_id: string;
          user_id: string;
          is_bench: boolean;
          created_at: string;
        };
        Insert: {
          team_id: string;
          user_id: string;
          is_bench?: boolean;
          created_at?: string;
        };
        Update: {
          is_bench?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      match_events: {
        Row: {
          id: string;
          match_id: string;
          team_id: string | null;
          kind: MatchEventKindDb;
          minute_number: number;
          minute_label: string;
          title: string;
          description: string;
          player_id: string | null;
          assist_player_id: string | null;
          out_player_id: string | null;
          in_player_id: string | null;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          team_id?: string | null;
          kind: MatchEventKindDb;
          minute_number?: number;
          minute_label: string;
          title: string;
          description: string;
          player_id?: string | null;
          assist_player_id?: string | null;
          out_player_id?: string | null;
          in_player_id?: string | null;
          created_by: string;
          created_at?: string;
        };
        Update: {
          match_id?: string;
          team_id?: string | null;
          kind?: MatchEventKindDb;
          minute_number?: number;
          minute_label?: string;
          title?: string;
          description?: string;
          player_id?: string | null;
          assist_player_id?: string | null;
          out_player_id?: string | null;
          in_player_id?: string | null;
          created_by?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_group_member: {
        Args: {
          target_group_id: string;
        };
        Returns: boolean;
      };
      is_group_organizer: {
        Args: {
          target_group_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
