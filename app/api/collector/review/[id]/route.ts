import { NextRequest, NextResponse } from "next/server";
import {
  approveCollectedMeme,
  rejectCollectedMeme,
  updateCollectedMemeMetadata,
} from "@/actions/collector";

function verifyAdmin(request: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return process.env.NODE_ENV === "development";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const action = body.action as string;

  try {
    switch (action) {
      case "approve": {
        const meme = await approveCollectedMeme(id, body.overrides);
        return NextResponse.json({ success: true, memeId: meme.id });
      }
      case "reject": {
        await rejectCollectedMeme(id, body.reason);
        return NextResponse.json({ success: true });
      }
      case "update": {
        await updateCollectedMemeMetadata(id, body.data);
        return NextResponse.json({ success: true });
      }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Action failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
