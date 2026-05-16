import { NextResponse } from "next/server";
import { getGameOdds } from "@/services/sstats.service";

export async function GET(_, { params }) {
  try {
    const { id } = await params;
    const data = await getGameOdds(id);
    const odds = data?.data ?? data ?? null;

    return NextResponse.json({
      success: true,
      odds,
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