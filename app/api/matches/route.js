import { NextResponse } from "next/server";
import { getLeagueGames } from "@/services/sstats.service";

function sortByDateAsc(games) {
  return [...games].sort((a, b) => {
    const aTime = new Date(a?.date || 0).getTime();
    const bTime = new Date(b?.date || 0).getTime();
    return aTime - bTime;
  });
}

function sortByDateDesc(games) {
  return [...games].sort((a, b) => {
    const aTime = new Date(a?.date || 0).getTime();
    const bTime = new Date(b?.date || 0).getTime();
    return bTime - aTime;
  });
}

export async function GET() {
  try {
    const data = await getLeagueGames(39, 2024);
    const allGames = Array.isArray(data?.data) ? data.data : [];

    const now = Date.now();

    const upcomingGames = allGames.filter((game) => {
      const gameTime = new Date(game?.date || 0).getTime();
      return gameTime > now;
    });

    const games =
      upcomingGames.length > 0
        ? sortByDateAsc(upcomingGames).slice(0, 12)
        : sortByDateDesc(allGames).slice(0, 12);

    return NextResponse.json({
      success: true,
      games,
      mode: upcomingGames.length > 0 ? "upcoming" : "recent",
      message:
        upcomingGames.length > 0
          ? "Показываем ближайшие матчи."
          : "Ближайших матчей не найдено, показываем последние доступные матчи.",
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