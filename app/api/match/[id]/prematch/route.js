import { NextResponse } from "next/server";
import { getGameDetails, getTeamGames } from "@/services/sstats.service";
import {
  buildPrematchModel,
  probabilitiesToFairOdds,
  calculateValueEdge,
} from "@/lib/prematch-model";
import { getMainOddsMarket } from "@/lib/match-analysis";

function normalizeGameResponse(input) {
  if (!input) return null;

  const root = input?.data ?? input;
  const base = root?.game ?? root;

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

export async function GET(_, { params }) {
  try {
    const { id } = await params;

    const gameData = await getGameDetails(id);
    const game = normalizeGameResponse(gameData);

    const homeTeamId = game?.homeTeam?.id;
    const awayTeamId = game?.awayTeam?.id;
    const seasonYear = game?.season?.year;

    const [homeGamesData, awayGamesData] = await Promise.all([
      getTeamGames(homeTeamId, seasonYear),
      getTeamGames(awayTeamId, seasonYear),
    ]);

    const homeGames = Array.isArray(homeGamesData?.data) ? homeGamesData.data : [];
    const awayGames = Array.isArray(awayGamesData?.data) ? awayGamesData.data : [];

    const model = buildPrematchModel({
      homeTeamId,
      awayTeamId,
      homeGames,
      awayGames,
    });

    const fairOdds = probabilitiesToFairOdds(model.probabilities);

    const mainOdds = getMainOddsMarket(game?.odds);
    const homeOdd =
      mainOdds?.odds?.find((item) => item.name === "Home")?.value ?? null;
    const drawOdd =
      mainOdds?.odds?.find((item) => item.name === "Draw")?.value ?? null;
    const awayOdd =
      mainOdds?.odds?.find((item) => item.name === "Away")?.value ?? null;

    const valueEdges = {
      home: calculateValueEdge(homeOdd, fairOdds.home),
      draw: calculateValueEdge(drawOdd, fairOdds.draw),
      away: calculateValueEdge(awayOdd, fairOdds.away),
    };

    return NextResponse.json({
      success: true,
      prematch: {
        probabilities: model.probabilities,
        fairOdds,
        valueEdges,
        form: model.form,
        scores: model.scores,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}