import { NextResponse } from "next/server";
import { getGameDetails } from "@/services/sstats.service";

export async function GET() {
  try {
    const data = await getGameDetails(1208021);
    const game = data?.data ?? data ?? null;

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