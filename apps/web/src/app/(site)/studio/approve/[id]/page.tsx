import type { Metadata } from "next";
import Link from "next/link";
import { ApproveDraft, type DraftView } from "@/components/studio/approve-draft";
import { perkInput } from "@/lib/server/perk-input";
import { DRAFT_TTL_MS, getDraft } from "@/lib/server/store";

// The link is a private key to the draft: keep it out of search engines and referrers.
export const metadata: Metadata = {
  title: "Approve a perk",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ApprovePage({ params }: { params: Promise<{ id: string }> }) {
  const draft = await getDraft((await params).id);
  const parsed = draft ? perkInput.safeParse(draft.input) : null;

  if (!draft || !parsed?.success) {
    return (
      <div className="container-page py-24">
        <p className="eyebrow">Approve a perk</p>
        <h1 className="title mt-4 text-[clamp(32px,5vw,52px)]">This draft isn&apos;t here.</h1>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-2">
          The link is wrong, or the draft expired. Drafts last seven days. Ask whoever sent it to prepare a new one, or
          build the perk yourself.
        </p>
        <Link href="/studio/new" className="mt-8 inline-block text-[15px] font-medium underline underline-offset-4">
          Create a perk
        </Link>
      </div>
    );
  }

  const view: DraftView = {
    id: draft.id,
    status: draft.status,
    perkSlug: draft.perkSlug,
    expiresAt: new Date(new Date(draft.createdAt).getTime() + DRAFT_TTL_MS).toISOString(),
    input: parsed.data,
  };
  return <ApproveDraft draft={view} />;
}
