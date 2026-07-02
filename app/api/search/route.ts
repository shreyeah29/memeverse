import { NextRequest, NextResponse } from "next/server";
import { semanticSearch } from "@/lib/search";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  if (!query) {
    return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 });
  }

  const results = await semanticSearch(query);
  return NextResponse.json(results);
}
