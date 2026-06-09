import { getMatchSummaryPlayerIds } from "@/utils/match";
import { Match, MatchSetup } from "@/types/match";
import { PeladaSession, PeladaVoteType } from "@/types/pelada";
import { Player } from "@/types/player";
import { Team } from "@/types/team";

type PlayerCounter = Map<string, number>;

function cloneTeam(team: Team) {
  return {
    ...team,
    playerIds: [...team.playerIds],
    benchIds: team.benchIds ? [...team.benchIds] : undefined,
  };
}

function playerNameById(players: Player[], playerId?: string | null) {
  if (!playerId) {
    return "Ainda sem registro";
  }

  return players.find((player) => player.id === playerId)?.name ?? "Ainda sem registro";
}

function incrementCounter(counter: PlayerCounter, playerId?: string | null, amount = 1) {
  if (!playerId) {
    return;
  }

  counter.set(playerId, (counter.get(playerId) ?? 0) + amount);
}

function getTopPlayerId(counter: PlayerCounter) {
  let selectedPlayerId: string | undefined;
  let highestValue = 0;

  counter.forEach((value, playerId) => {
    if (value > highestValue) {
      highestValue = value;
      selectedPlayerId = playerId;
    }
  });

  return selectedPlayerId;
}

function getTopTeam(teamWins: Map<string, { name: string; colorKey: Team["colorKey"]; wins: number }>) {
  const ranked = [...teamWins.values()].sort((left, right) => right.wins - left.wins);

  if (!ranked.length || ranked[0].wins === 0) {
    return null;
  }

  const [leader, second] = ranked;

  if (second && second.wins === leader.wins) {
    return null;
  }

  return leader;
}

export function createEmptyPeladaSession(): PeladaSession {
  return {
    id: "",
    groupId: "",
    groupName: "",
    status: "encerrada",
    startedAt: "",
    matches: [],
    votes: {
      mvp: {
        counts: {},
      },
      "perna-de-pau": {
        counts: {},
      },
    },
  };
}

export function createPeladaSession(groupId: string, groupName: string): PeladaSession {
  return {
    id: `pelada-${Date.now()}`,
    groupId,
    groupName,
    status: "iniciada",
    startedAt: new Date().toISOString(),
    matches: [],
    votes: {
      mvp: {
        counts: {},
      },
      "perna-de-pau": {
        counts: {},
      },
    },
  };
}

export function appendMatchToPeladaSession(session: PeladaSession, match: Match): PeladaSession {
  const nextMatches = [...session.matches.filter((item) => item.id !== match.id), match];

  return {
    ...session,
    matches: nextMatches,
  };
}

export function closePeladaSession(session: PeladaSession): PeladaSession {
  return {
    ...session,
    status: "encerrada",
    endedAt: new Date().toISOString(),
  };
}

export function voteInPeladaSession(session: PeladaSession, type: PeladaVoteType, playerId: string): PeladaSession {
  const bucket = session.votes[type];
  const nextCounts = { ...bucket.counts };

  if (bucket.selectedPlayerId && nextCounts[bucket.selectedPlayerId]) {
    nextCounts[bucket.selectedPlayerId] = Math.max(0, nextCounts[bucket.selectedPlayerId] - 1);
  }

  nextCounts[playerId] = (nextCounts[playerId] ?? 0) + 1;

  return {
    ...session,
    votes: {
      ...session.votes,
      [type]: {
        counts: nextCounts,
        selectedPlayerId: playerId,
      },
    },
  };
}

export function buildNextConfrontation(match: Match, setup: MatchSetup) {
  const [homeTeam, awayTeam] = match.teams;
  const waitingTeam = match.waitingTeam;

  if (!homeTeam || !awayTeam) {
    return {
      homeTeam: undefined,
      awayTeam: undefined,
      waitingTeam: undefined,
      note: "Ainda nao ha equipes suficientes para sugerir o proximo jogo.",
    };
  }

  if (!waitingTeam || setup.rotationType === "fixo") {
    return {
      homeTeam: cloneTeam(homeTeam),
      awayTeam: cloneTeam(awayTeam),
      waitingTeam: waitingTeam ? cloneTeam(waitingTeam) : undefined,
      note:
        setup.rotationType === "fixo"
          ? "Rodizio fixo: a proxima partida repete o confronto atual."
          : "Sem time de fora: o app sugere uma revanche imediata.",
    };
  }

  const homeScore = match.scoreByTeamId[homeTeam.id] ?? 0;
  const awayScore = match.scoreByTeamId[awayTeam.id] ?? 0;

  if (homeScore === awayScore) {
    return {
      homeTeam: cloneTeam(homeTeam),
      awayTeam: cloneTeam(waitingTeam),
      waitingTeam: cloneTeam(awayTeam),
      note: "Empate na rodada anterior. O app sugere manter o primeiro time e girar o adversario.",
    };
  }

  const winner = homeScore > awayScore ? homeTeam : awayTeam;
  const loser = winner.id === homeTeam.id ? awayTeam : homeTeam;

  return {
    homeTeam: cloneTeam(winner),
    awayTeam: cloneTeam(waitingTeam),
    waitingTeam: cloneTeam(loser),
    note: "Vencedor fica: o vencedor segue para enfrentar o time de fora.",
  };
}

export function buildPeladaSummary(session: PeladaSession, players: Player[]) {
  const matches = session.matches;
  const goalCounter = new Map<string, number>();
  const assistCounter = new Map<string, number>();
  const craqueCounter = new Map<string, number>();
  const wallCounter = new Map<string, number>();
  const teamWins = new Map<string, { name: string; colorKey: Team["colorKey"]; wins: number }>();
  const matchHistory = matches.map((match) => {
    const [homeTeam, awayTeam] = match.teams;
    const homeScore = homeTeam ? match.scoreByTeamId[homeTeam.id] ?? 0 : 0;
    const awayScore = awayTeam ? match.scoreByTeamId[awayTeam.id] ?? 0 : 0;
    const winner = homeScore === awayScore ? null : homeScore > awayScore ? homeTeam : awayTeam;

    if (winner) {
      const existing = teamWins.get(winner.name);
      teamWins.set(winner.name, {
        name: winner.name,
        colorKey: winner.colorKey,
        wins: (existing?.wins ?? 0) + 1,
      });
    }

    match.events.forEach((event) => {
      if (event.kind === "gol") {
        incrementCounter(goalCounter, event.playerId);
      }

      if (event.assistPlayerId) {
        incrementCounter(assistCounter, event.assistPlayerId);
      }
    });

    const { craquePlayerId } = getMatchSummaryPlayerIds(match);
    incrementCounter(craqueCounter, craquePlayerId);

    match.teams.forEach((team) => {
      const conceded = match.teams
        .filter((currentTeam) => currentTeam.id !== team.id)
        .reduce((total, currentTeam) => total + (match.scoreByTeamId[currentTeam.id] ?? 0), 0);
      const goalieId =
        team.playerIds.find((playerId) => players.find((player) => player.id === playerId)?.position === "Goleiro") ??
        team.captainId;

      if (goalieId) {
        incrementCounter(wallCounter, goalieId, conceded === 0 ? 3 : Math.max(1, 3 - conceded));
      }
    });

    return {
      id: match.id,
      title: `${homeTeam?.name ?? "Time A"} ${homeScore} x ${awayScore} ${awayTeam?.name ?? "Time B"}`,
      status: winner ? `${winner.name} venceu` : "Empate",
      totalGoals: homeScore + awayScore,
      durationMinutes: Math.max(1, Math.round(match.timerSeconds / 60)),
    };
  });

  const totalGoals = matches.reduce(
    (total, match) =>
      total +
      match.teams.reduce((subtotal, team) => subtotal + (match.scoreByTeamId[team.id] ?? 0), 0),
    0,
  );

  const totalAssists = matches.reduce(
    (total, match) => total + match.events.filter((event) => event.kind === "gol" && event.assistPlayerId).length,
    0,
  );

  const totalMinutes = matches.reduce((total, match) => total + Math.max(1, Math.round(match.timerSeconds / 60)), 0);
  const topTeam = getTopTeam(teamWins);
  const drawCount = matches.filter((match) => {
    const [homeTeam, awayTeam] = match.teams;
    if (!homeTeam || !awayTeam) {
      return false;
    }

    return (match.scoreByTeamId[homeTeam.id] ?? 0) === (match.scoreByTeamId[awayTeam.id] ?? 0);
  }).length;
  const mvpVoteWinnerId = getTopPlayerId(new Map(Object.entries(session.votes.mvp.counts)));
  const pernaVoteWinnerId = getTopPlayerId(new Map(Object.entries(session.votes["perna-de-pau"].counts)));
  const participantIds = [...new Set(matches.flatMap((match) => match.teams.flatMap((team) => team.playerIds)))];
  const participants = players.filter((player) => participantIds.includes(player.id));

  return {
    totalGoals,
    totalAssists,
    totalMinutes,
    matchesCount: matches.length,
    topTeam,
    drawCount,
    badges: {
      craque: playerNameById(players, getTopPlayerId(craqueCounter)),
      artilheiro: playerNameById(players, getTopPlayerId(goalCounter)),
      melhorPasse: playerNameById(players, getTopPlayerId(assistCounter)),
      paredao: playerNameById(players, getTopPlayerId(wallCounter)),
    },
    matchHistory,
    participants,
    voteLeaders: {
      mvp: playerNameById(players, mvpVoteWinnerId),
      "perna-de-pau": playerNameById(players, pernaVoteWinnerId),
    },
  };
}

