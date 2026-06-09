import { Match, MatchEvent, MatchSetup } from "@/types/match";
import { Database } from "@/types/supabase";
import { Team } from "@/types/team";
import { getMatchSummaryPlayerIds } from "@/utils/match";

import { requireSupabaseClient } from "./client";

type CreateMatchSessionPayload = {
  groupId: string;
  title: string;
  setup: MatchSetup;
  activeTeams: Team[];
  waitingTeam?: Team;
  presentPlayerIds: string[];
};

type CreateMatchSessionResult = {
  matchId: string;
  activeTeams: Team[];
  waitingTeam?: Team;
};

type PersistMatchEventPayload = {
  matchId: string;
  timerSeconds: number;
  event: MatchEvent;
};

type UpdateMatchStatusPayload = {
  matchId: string;
  status: Match["status"];
  timerSeconds: number;
};

function buildEventInsertPayload(matchId: string, event: MatchEvent, createdBy: string) {
  return {
    match_id: matchId,
    team_id: event.teamId,
    kind: event.kind,
    minute_number: (() => {
      const parsedMinute = Number.parseInt(event.minuteLabel.split(":")[0] ?? "0", 10);
      return Number.isFinite(parsedMinute) ? parsedMinute : 0;
    })(),
    minute_label: event.minuteLabel,
    title: event.title,
    description: event.description,
    player_id: event.playerId ?? null,
    assist_player_id: event.assistPlayerId ?? null,
    out_player_id: event.outPlayerId ?? null,
    in_player_id: event.inPlayerId ?? null,
    created_by: createdBy,
  };
}

type MatchPresenceInsert = Database["public"]["Tables"]["match_presences"]["Insert"];
type MatchUpdate = Database["public"]["Tables"]["matches"]["Update"];

async function getAuthenticatedUserId() {
  const supabase = requireSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!user) {
    throw new Error("Você precisa estar autenticado para salvar a rodada no Supabase.");
  }

  return user.id;
}

function buildTeamAssignments(team: Team, teamId: string) {
  return [
    ...team.playerIds.map((playerId) => ({
      team_id: teamId,
      user_id: playerId,
      is_bench: false,
    })),
    ...(team.benchIds ?? []).map((playerId) => ({
      team_id: teamId,
      user_id: playerId,
      is_bench: true,
    })),
  ];
}

function mapRemoteTeam(remoteTeam: Record<string, unknown>, sourceTeam: Team): Team {
  return {
    ...sourceTeam,
    id: String(remoteTeam.id),
    captainId: typeof remoteTeam.captain_user_id === "string" ? remoteTeam.captain_user_id : sourceTeam.captainId,
  };
}

export const supabaseMatchesRepository = {
  async getCurrentMatch(groupId: string): Promise<Match | null> {
    const supabase = requireSupabaseClient();
    const { data, error } = await supabase
      .from("matches")
      .select("id, title, mode, status, timer_seconds, duration_minutes")
      .eq("group_id", groupId)
      .in("status", ["pre-jogo", "ao-vivo", "pausada"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return null;
  },
  async createMatchSession({
    groupId,
    title,
    setup,
    activeTeams,
    waitingTeam,
    presentPlayerIds,
  }: CreateMatchSessionPayload): Promise<CreateMatchSessionResult> {
    const supabase = requireSupabaseClient();
    const userId = await getAuthenticatedUserId();

    const { data: matchRow, error: matchError } = await supabase
      .from("matches")
      .insert({
        group_id: groupId,
        created_by: userId,
        title,
        mode: setup.mode,
        status: "ao-vivo",
        duration_minutes: setup.durationMinutes,
        players_per_team: setup.playersPerTeam,
        finish_by: setup.finishBy,
        rotation_type: setup.rotationType,
        goals_to_win: setup.finishBy === "tempo" ? null : setup.goalsToWin,
        timer_seconds: 0,
        started_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (matchError) {
      throw matchError;
    }

    const matchId = matchRow.id;
    const teamPayloads = [
      ...activeTeams.map((team, index) => ({
        match_id: matchId,
        name: team.name,
        short_name: team.shortName,
        color_key: team.colorKey,
        slot_index: index,
        is_waiting: false,
        captain_user_id: team.captainId || null,
      })),
      ...(waitingTeam
        ? [
            {
              match_id: matchId,
              name: waitingTeam.name,
              short_name: waitingTeam.shortName,
              color_key: waitingTeam.colorKey,
              slot_index: activeTeams.length,
              is_waiting: true,
              captain_user_id: waitingTeam.captainId || null,
            },
          ]
        : []),
    ];

    const { data: insertedTeams, error: teamsError } = await supabase
      .from("match_teams")
      .insert(teamPayloads)
      .select("id, slot_index, is_waiting, captain_user_id");

    if (teamsError) {
      throw teamsError;
    }

    const sortedInsertedTeams = [...(insertedTeams ?? [])].sort((left, right) => left.slot_index - right.slot_index);
    const remoteActiveTeams = activeTeams.map((team, index) => {
      const remoteTeam = sortedInsertedTeams.find((item) => item.slot_index === index && !item.is_waiting);
      return remoteTeam ? mapRemoteTeam(remoteTeam as Record<string, unknown>, team) : team;
    });
    const remoteWaitingTeam = waitingTeam
      ? (() => {
          const remoteTeam = sortedInsertedTeams.find(
            (item) => item.slot_index === activeTeams.length && item.is_waiting,
          );
          return remoteTeam ? mapRemoteTeam(remoteTeam as Record<string, unknown>, waitingTeam) : waitingTeam;
        })()
      : undefined;

    const assignments = [
      ...remoteActiveTeams.flatMap((team, index) => buildTeamAssignments(activeTeams[index], team.id)),
      ...(remoteWaitingTeam && waitingTeam ? buildTeamAssignments(waitingTeam, remoteWaitingTeam.id) : []),
    ];

    if (assignments.length) {
      const { error: assignmentsError } = await supabase.from("match_team_players").insert(assignments);

      if (assignmentsError) {
        throw assignmentsError;
      }
    }

    const uniquePresenceIds = [...new Set(presentPlayerIds)];

    if (uniquePresenceIds.length) {
      const { error: presencesError } = await supabase.from("match_presences").insert(
        uniquePresenceIds.map<MatchPresenceInsert>((playerId) => ({
          match_id: matchId,
          user_id: playerId,
          status: "presente",
        })),
      );

      if (presencesError) {
        throw presencesError;
      }
    }

    return {
      matchId,
      activeTeams: remoteActiveTeams,
      waitingTeam: remoteWaitingTeam,
    };
  },
  async syncTeams(match: Match) {
    const supabase = requireSupabaseClient();
    const teamIds = [...match.teams.map((team) => team.id), ...(match.waitingTeam ? [match.waitingTeam.id] : [])];

    if (!teamIds.length) {
      return;
    }

    const { error: deleteError } = await supabase.from("match_team_players").delete().in("team_id", teamIds);

    if (deleteError) {
      throw deleteError;
    }

    const nextAssignments = [
      ...match.teams.flatMap((team) => buildTeamAssignments(team, team.id)),
      ...(match.waitingTeam ? buildTeamAssignments(match.waitingTeam, match.waitingTeam.id) : []),
    ];

    if (!nextAssignments.length) {
      return;
    }

    const { error: insertError } = await supabase.from("match_team_players").insert(nextAssignments);

    if (insertError) {
      throw insertError;
    }
  },
  async persistEvent({ matchId, timerSeconds, event }: PersistMatchEventPayload) {
    const supabase = requireSupabaseClient();
    const userId = await getAuthenticatedUserId();

    const { error: eventError } = await supabase.from("match_events").insert({
      ...buildEventInsertPayload(matchId, event, userId),
      minute_number: Math.floor(timerSeconds / 60),
    });

    if (eventError) {
      throw eventError;
    }

    const { error: matchUpdateError } = await supabase
      .from("matches")
      .update({
        timer_seconds: timerSeconds,
      })
      .eq("id", matchId);

    if (matchUpdateError) {
      throw matchUpdateError;
    }
  },
  async syncEvents(match: Match) {
    const supabase = requireSupabaseClient();
    const userId = await getAuthenticatedUserId();

    const { error: deleteError } = await supabase.from("match_events").delete().eq("match_id", match.id);

    if (deleteError) {
      throw deleteError;
    }

    if (match.events.length) {
      const { error: insertError } = await supabase.from("match_events").insert(
        match.events.map((event) => buildEventInsertPayload(match.id, event, userId)),
      );

      if (insertError) {
        throw insertError;
      }
    }

    const { error: updateError } = await supabase
      .from("matches")
      .update({
        timer_seconds: match.timerSeconds,
      })
      .eq("id", match.id);

    if (updateError) {
      throw updateError;
    }
  },
  async updateStatus({ matchId, status, timerSeconds }: UpdateMatchStatusPayload) {
    const supabase = requireSupabaseClient();
    const payload: MatchUpdate = {
      status,
      timer_seconds: timerSeconds,
    };

    if (status === "ao-vivo") {
      payload.started_at = new Date().toISOString();
    }

    if (status === "finalizada") {
      payload.ended_at = new Date().toISOString();
    }

    const { error } = await supabase.from("matches").update(payload).eq("id", matchId);

    if (error) {
      throw error;
    }
  },
  async updateTimer(matchId: string, timerSeconds: number) {
    const supabase = requireSupabaseClient();
    const { error } = await supabase
      .from("matches")
      .update({
        timer_seconds: timerSeconds,
      })
      .eq("id", matchId);

    if (error) {
      throw error;
    }
  },
  async finalizeMatch(match: Match) {
    const supabase = requireSupabaseClient();
    const { craquePlayerId, artilheiroPlayerId, assistPlayerId } = getMatchSummaryPlayerIds(match);

    const { error } = await supabase
      .from("matches")
      .update({
        status: "finalizada",
        timer_seconds: match.timerSeconds,
        ended_at: new Date().toISOString(),
        summary_craque_id: craquePlayerId,
        summary_artilheiro_id: artilheiroPlayerId,
        summary_assistente_id: assistPlayerId,
      })
      .eq("id", match.id);

    if (error) {
      throw error;
    }
  },
};
