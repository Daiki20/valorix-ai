import { NextResponse } from "next/server";
import { getGameOdds } from "@/services/sstats.service";

export async function GET() {
  try {
    const data = await getGameOdds(1208021);

    return NextResponse.json({
      success: true,
      odds: data?.data ?? data ?? null,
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