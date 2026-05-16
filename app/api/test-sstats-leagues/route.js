import { NextResponse } from "next/server";
import { getLeagues } from "@/services/sstats.service";

export async function GET() {
  try {
    const data = await getLeagues();

    return NextResponse.json({
      success: true,
      total: Array.isArray(data?.data) ? data.data.length : 0,
      firstLeague: Array.isArray(data?.data) ? data.data[0] : null,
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