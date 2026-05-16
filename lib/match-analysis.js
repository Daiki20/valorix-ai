import {
  buildModelProbabilities,
  probabilitiesToFairOdds,
  calculateValueEdge,
} from "@/lib/model";
import { calculateEdge, removeMarginFromThreeWay } from "@/lib/odds";

function normalizeGame(input) {
  if (!input) return null;

  const root = input?.game ? input.game : input;
  const base = root?.game ? root.game : root;

  return {
    ...base,
    statistics: root?.statistics ?? base?.statistics ?? null,
    lineups: root?.lineups ?? base?.lineups ?? null,
    lineupPlayers: root?.lineupPlayers ?? base?.lineupPlayers ?? null,
    playerStats: root?.playerStats ?? base?.playerStats ?? null,
    events: root?.events ?? base?.events ?? null,
    venue: root?.venue ?? base?.venue ?? null,
    refereeName: root?.refereeName ?? base?.refereeName ?? null,
  };
}

export function getMainOddsMarket(data) {
  if (!data) return null;

  if (Array.isArray(data)) {
    const exact1x2 = data.find(
      (item) =>
        item?.marketId === 1 ||
        item?.marketName === "1X2" ||
        item?.marketName === "Match Winner"
    );

    if (exact1x2) return exact1x2;

    return (
      data.find((item) => {
        const names = (item?.odds || []).map((odd) => odd?.name);
        return (
          names.includes("Home") &&
          names.includes("Draw") &&
          names.includes("Away")
        );
      }) || null
    );
  }

  if (Array.isArray(data?.odds)) {
    return getMainOddsMarket(data.odds);
  }

  if (Array.isArray(data?.data)) {
    return getMainOddsMarket(data.data);
  }

  if (Array.isArray(data?.game?.odds)) {
    return getMainOddsMarket(data.game.odds);
  }

  return null;
}

export function buildMatchAnalysisPayload(gameInput, oddsData, prematch = null) {
  const game = normalizeGame(gameInput);
  const statistics = game?.statistics || {};
  const lineups = game?.lineups || {};
  const mainOdds = getMainOddsMarket(oddsData || game?.odds);

  const homeOdd =
    mainOdds?.odds?.find((item) => item.name === "Home")?.value ?? null;
  const drawOdd =
    mainOdds?.odds?.find((item) => item.name === "Draw")?.value ?? null;
  const awayOdd =
    mainOdds?.odds?.find((item) => item.name === "Away")?.value ?? null;

  const marketNormalized =
    homeOdd && drawOdd && awayOdd
      ? removeMarginFromThreeWay(homeOdd, drawOdd, awayOdd)
      : null;

  const marketEdgeHome = marketNormalized
    ? calculateEdge(homeOdd, marketNormalized.fairOdds.home)
    : null;
  const marketEdgeDraw = marketNormalized
    ? calculateEdge(drawOdd, marketNormalized.fairOdds.draw)
    : null;
  const marketEdgeAway = marketNormalized
    ? calculateEdge(awayOdd, marketNormalized.fairOdds.away)
    : null;

  

  return {
    match: {
      id: game?.id ?? null,
      league: game?.season?.league?.name ?? null,
      country: game?.season?.league?.country?.name ?? null,
      round: game?.roundName ?? null,
      status: game?.statusName ?? null,
      date: game?.date ?? null,
      homeTeam: game?.homeTeam?.name ?? null,
      awayTeam: game?.awayTeam?.name ?? null,
      homeTeamId: game?.homeTeam?.id ?? null,
      awayTeamId: game?.awayTeam?.id ?? null,
      seasonYear: game?.season?.year ?? null,
      homeResult: game?.homeResult ?? null,
      awayResult: game?.awayResult ?? null,
      venue: game?.venue?.name ?? null,
    },
    market: {
      foundMainMarket: Boolean(mainOdds),
      marketName: mainOdds?.marketName ?? "1X2",
      homeOdd,
      drawOdd,
      awayOdd,
      margin: marketNormalized?.margin ?? null,
      fairOdds: marketNormalized?.fairOdds ?? null,
      fairProbabilities: marketNormalized?.probabilities ?? null,
      edges: {
        home: marketEdgeHome,
        draw: marketEdgeDraw,
        away: marketEdgeAway,
      },
    },
    prematch: prematch
      ? {
          probabilities: prematch.probabilities,
          fairOdds: prematch.fairOdds,
          valueEdges: prematch.valueEdges,
          form: prematch.form,
          scores: prematch.scores,
        }
      : null,
    
    stats: {
      expectedGoalsHome:
        statistics.expectedGoalsHome ?? statistics.calculatedXgHome ?? null,
      expectedGoalsAway:
        statistics.expectedGoalsAway ?? statistics.calculatedXgAway ?? null,
      shotsOnGoalHome: statistics.shotsOnGoalHome ?? null,
      shotsOnGoalAway: statistics.shotsOnGoalAway ?? null,
      totalShotsHome: statistics.totalShotsHome ?? null,
      totalShotsAway: statistics.totalShotsAway ?? null,
      possessionHome: statistics.ballPossessionHome ?? null,
      possessionAway: statistics.ballPossessionAway ?? null,
      cornersHome: statistics.cornerKicksHome ?? null,
      cornersAway: statistics.cornerKicksAway ?? null,
      yellowCardsHome: statistics.yellowCardsHome ?? null,
      yellowCardsAway: statistics.yellowCardsAway ?? null,
      homeFormation: lineups.homeFormation ?? null,
      awayFormation: lineups.awayFormation ?? null,
      homeCoach: lineups.homeCoach?.name ?? null,
      awayCoach: lineups.awayCoach?.name ?? null,
    },
  };
}