import { GroupMatchHistoryItem, GroupMatchResult } from "@/types/history";
import { Match, MatchSetup, MatchSummary } from "@/types/match";
import { Player } from "@/types/player";
import { RankingEntry } from "@/types/ranking";
import { Team } from "@/types/team";

import { formatTime } from "./format-time";

type PlayerImpact = {
  goals: number;
  assists: number;
  impact: number;
};

type MatchSeed = {
  setup: MatchSetup;
  activeTeams: Team[];
  waitingTeam?: Team;
  title?: string;
  status?: Match["status"];
};

const monthLabels = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function cloneTeam(team: Team) {
  return {
    ...team,
    playerIds: [...team.playerIds],
    benchIds: team.benchIds ? [...team.benchIds] : undefined,
  };
}

export function cloneMatch(match: Match): Match {
  return {
    ...match,
    scoreByTeamId: { ...match.scoreByTeamId },
    teams: match.teams.map(cloneTeam),
    waitingTeam: match.waitingTeam ? cloneTeam(match.waitingTeam) : undefined,
    events: match.events.map((event) => ({ ...event })),
    summary: {
      ...match.summary,
      timelineHighlights: [...match.summary.timelineHighlights],
    },
  };
}

function getPlayerName(players: Player[], playerId?: string | null) {
  if (!playerId) {
    return "Jogador";
  }

  return players.find((player) => player.id === playerId)?.name ?? "Jogador";
}

function getImpactMap(match: Match) {
  const impactMap = new Map<string, PlayerImpact>();

  const ensureImpact = (playerId: string) => {
    const current = impactMap.get(playerId) ?? { goals: 0, assists: 0, impact: 0 };
    impactMap.set(playerId, current);
    return current;
  };

  match.events.forEach((event) => {
    if (event.kind === "gol" && event.playerId) {
      const scorerImpact = ensureImpact(event.playerId);
      scorerImpact.goals += 1;
      scorerImpact.impact += 3;
    }

    if (event.assistPlayerId) {
      const assistImpact = ensureImpact(event.assistPlayerId);
      assistImpact.assists += 1;
      assistImpact.impact += 2;
    }
  });

  return impactMap;
}

export function getMatchSummaryPlayerIds(match: Match) {
  const impactMap = getImpactMap(match);

  return {
    craquePlayerId: getTopPlayerId(impactMap, "impact") ?? null,
    artilheiroPlayerId: getTopPlayerId(impactMap, "goals") ?? null,
    assistPlayerId: getTopPlayerId(impactMap, "assists") ?? null,
  };
}

function getTopPlayerId(impactMap: Map<string, PlayerImpact>, key: keyof PlayerImpact) {
  let bestPlayerId: string | undefined;
  let bestValue = 0;

  impactMap.forEach((impact, playerId) => {
    const value = impact[key];

    if (value > bestValue) {
      bestValue = value;
      bestPlayerId = playerId;
    }
  });

  return bestPlayerId;
}

function getFallbackPlayer(players: Player[], match: Match) {
  const fallbackIds = match.teams.flatMap((team) => [team.captainId, ...team.playerIds]);

  return players.find((player) => fallbackIds.includes(player.id))?.name ?? "Ainda sem destaque";
}

function formatMatchDate(date: Date) {
  return `${String(date.getDate()).padStart(2, "0")} ${monthLabels[date.getMonth()]} ${date.getFullYear()}`;
}

export function createInitialMatch({
  setup,
  activeTeams,
  waitingTeam,
  title = "Pelada de hoje",
  status = "pre-jogo",
}: MatchSeed): Match {
  return {
    id: `match-${Date.now()}`,
    title,
    mode: setup.mode,
    status,
    timerSeconds: 0,
    durationMinutes: setup.durationMinutes,
    scoreByTeamId: activeTeams.reduce<Record<string, number>>((accumulator, team) => {
      accumulator[team.id] = 0;
      return accumulator;
    }, {}),
    teams: activeTeams.map(cloneTeam),
    waitingTeam: waitingTeam ? cloneTeam(waitingTeam) : undefined,
    events: [],
    summary: {
      craqueDaPartida: "Ainda sem destaque",
      artilheiro: "Ainda sem gols",
      melhorAssistente: "Sem assistencia registrada",
      timelineHighlights: ["Quando os lances acontecerem, os destaques da rodada aparecem aqui."],
    },
  };
}

export function getCurrentMatchTimerSeconds(match: Match, timerAnchorMs?: number) {
  if (match.status !== "ao-vivo" || !timerAnchorMs) {
    return match.timerSeconds;
  }

  return match.timerSeconds + Math.max(0, Math.floor((Date.now() - timerAnchorMs) / 1000));
}

export function formatMatchMinute(totalSeconds: number) {
  return formatTime(totalSeconds);
}

export function findTeamByPlayerId(teams: Team[], playerId: string) {
  return teams.find((team) => team.playerIds.includes(playerId));
}

export function swapPlayerInTeam(teams: Team[], teamId: string, outPlayerId: string, inPlayerId: string) {
  return teams.map((team) => {
    if (team.id !== teamId) {
      return cloneTeam(team);
    }

    return {
      ...cloneTeam(team),
      playerIds: team.playerIds.map((playerId) => (playerId === outPlayerId ? inPlayerId : playerId)),
    };
  });
}

export function removePlayerFromActiveTeam(teams: Team[], playerId: string) {
  return teams.map((team) => {
    if (!team.playerIds.includes(playerId)) {
      return cloneTeam(team);
    }

    return {
      ...cloneTeam(team),
      playerIds: team.playerIds.filter((currentPlayerId) => currentPlayerId !== playerId),
    };
  });
}

export function buildMatchSummary(match: Match, players: Player[]): MatchSummary {
  const { craquePlayerId, artilheiroPlayerId, assistPlayerId } = getMatchSummaryPlayerIds(match);

  return {
    craqueDaPartida: craquePlayerId ? getPlayerName(players, craquePlayerId) : getFallbackPlayer(players, match),
    artilheiro: artilheiroPlayerId ? getPlayerName(players, artilheiroPlayerId) : "Ainda sem gols",
    melhorAssistente: assistPlayerId ? getPlayerName(players, assistPlayerId) : "Sem assistencia registrada",
    timelineHighlights: match.events.length
      ? [...match.events].slice(-3).reverse().map((event) => `${event.minuteLabel} - ${event.title}`)
      : ["A rodada terminou sem lances registrados."],
  };
}

export function buildMatchRankingDeltas(match: Match, players: Player[]) {
  const impactMap = getImpactMap(match);
  const craquePlayerId = getTopPlayerId(impactMap, "impact");
  const [homeTeam, awayTeam] = match.teams;
  const homeScore = homeTeam ? match.scoreByTeamId[homeTeam.id] ?? 0 : 0;
  const awayScore = awayTeam ? match.scoreByTeamId[awayTeam.id] ?? 0 : 0;
  const winningTeamId = homeScore === awayScore ? null : homeScore > awayScore ? homeTeam?.id : awayTeam?.id;
  const metricsByPlayer = new Map<string, RankingEntry>();

  const ensureEntry = (playerId: string) => {
    const existing = metricsByPlayer.get(playerId);

    if (existing) {
      return existing;
    }

    const entry: RankingEntry = {
      id: `ranking-${playerId}`,
      playerId,
      playerName: getPlayerName(players, playerId),
      impact: 0,
      goals: 0,
      assists: 0,
      wins: 0,
      craqueAwards: 0,
    };

    metricsByPlayer.set(playerId, entry);
    return entry;
  };

  if (craquePlayerId) {
    const craqueImpact = impactMap.get(craquePlayerId);

    if (craqueImpact) {
      craqueImpact.impact += 2;
    }
  }

  impactMap.forEach((impact, playerId) => {
    const entry = ensureEntry(playerId);
    entry.impact += impact.impact;
    entry.goals += impact.goals;
    entry.assists += impact.assists;
  });

  if (craquePlayerId) {
    ensureEntry(craquePlayerId).craqueAwards += 1;
  }

  if (winningTeamId) {
    const winners = match.teams.find((team) => team.id === winningTeamId)?.playerIds ?? [];

    winners.forEach((playerId) => {
      ensureEntry(playerId).wins += 1;
    });
  }

  return [...metricsByPlayer.values()]
    .filter(
      (entry) =>
        entry.impact > 0 ||
        entry.goals > 0 ||
        entry.assists > 0 ||
        entry.wins > 0 ||
        entry.craqueAwards > 0,
    )
    .sort((left, right) => right.impact - left.impact);
}

export function mergeRankingEntries(existing: RankingEntry[], delta: RankingEntry[]) {
  const rankingMap = new Map(existing.map((entry) => [entry.playerId, { ...entry }]));

  delta.forEach((entry) => {
    const current = rankingMap.get(entry.playerId);

    rankingMap.set(entry.playerId, {
      ...entry,
      impact: entry.impact + (current?.impact ?? 0),
      goals: entry.goals + (current?.goals ?? 0),
      assists: entry.assists + (current?.assists ?? 0),
      wins: entry.wins + (current?.wins ?? 0),
      craqueAwards: entry.craqueAwards + (current?.craqueAwards ?? 0),
    });
  });

  return [...rankingMap.values()].sort((left, right) => right.impact - left.impact);
}

export function buildHistoryEntry(match: Match, summary: MatchSummary, occurredAt = new Date()): GroupMatchHistoryItem {
  if (match.teams.length < 2) {
    return {
      id: `history-${match.id}`,
      date: formatMatchDate(occurredAt),
      result: "Empate",
      score: "0 x 0",
      place: "Pelada de hoje",
      mvp: summary.craqueDaPartida,
      totalGoals: 0,
    };
  }

  const [homeTeam, awayTeam] = match.teams;
  const homeScore = match.scoreByTeamId[homeTeam.id] ?? 0;
  const awayScore = match.scoreByTeamId[awayTeam.id] ?? 0;

  let result: GroupMatchResult = "Empate";

  if (homeScore > awayScore) {
    result = "Vitoria";
  } else if (homeScore < awayScore) {
    result = "Derrota";
  }

  return {
    id: `history-${match.id}`,
    date: formatMatchDate(occurredAt),
    result,
    score: `${homeScore} x ${awayScore}`,
    place: "Pelada de hoje",
    mvp: summary.craqueDaPartida,
    totalGoals: homeScore + awayScore,
  };
}
