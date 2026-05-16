import { NextResponse } from "next/server";
import { getGameDetails } from "@/services/sstats.service";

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
    const data = await getGameDetails(id);

    const game = normalizeGameResponse(data);

    return NextResponse.json({
      success: true,
      game,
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