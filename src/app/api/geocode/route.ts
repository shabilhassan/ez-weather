import { NextRequest, NextResponse } from "next/server";
import { searchLocations } from "@/lib/weather-api";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q?.trim()) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchLocations(q);
    return NextResponse.json(results);
  } catch (e) {
    return NextResponse.json(
      { error: "Geocoding failed" },
      { status: 500 }
    );
  }
}
