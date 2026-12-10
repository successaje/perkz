import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/server/session";
import { updatePerk } from "@/lib/server/store";

const input = z.object({
  status: z.enum(["live", "paused", "ended"]).optional(),
  supply: z.number().int().min(1).max(1_000_000).nullable().optional(),
});

/** Pause, resume, end or cap a perk. Only its publisher may change it. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  const perk = await updatePerk((await params).id, session.address, parsed.data);
  if (!perk) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ perk });
}
