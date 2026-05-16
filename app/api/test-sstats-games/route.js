import { NextResponse } from "next/server";
import { getLeagueGames } from "@/services/sstats.service";

export async function GET() {
  try {
    const data = await getLeagueGames(39, 2024);

    return NextResponse.json({
      success: true,
      total: Array.isArray(data?.data) ? data.data.length : 0,
      firstGame: Array.isArray(data?.data) ? data.data[0] : null,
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