import { NextResponse } from "next/server";
import { getSoccerOdds } from "@/services/odds.service";

export async function GET() {
  try {
    const data = await getSoccerOdds();

    return NextResponse.json({
      success: true,
      data,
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