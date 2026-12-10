"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, ImagePlus, Search, X } from "lucide-react";
import { useAccount } from "wagmi";
import { StockIcon } from "@/components/brand/stock-icon";
import { Ticket } from "@/components/perks/ticket";
import { Button } from "@/components/ui/button";
import { Chips, Field, Input, Textarea } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { useWalletDialog } from "@/components/site/wallet-dialog";
import { kindLabels } from "@/data/perks";
import { useStocks } from "@/hooks/use-pass";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { fileToLogo, LOGO_TYPES } from "@/lib/logo-image";
import type { Perk, PerkKind } from "@/lib/types";
import { ReachMeter } from "./reach";

type BenefitType = "code" | "link" | "note";

const holdOptions = [
  { value: 0, label: "No minimum" },
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
  { value: 365, label: "1 year" },
];

const templates: Array<{
  name: string;
  kind: PerkKind;
  title: string;
  summary: string;
  value: string;
  valueLabel: string;
  minHoldDays: number;
  benefitType: BenefitType;
}> = [
  { name: "10% off", kind: "discount", title: "10% off everything, for as long as you hold", summary: "A standing shareholder discount on the whole catalogue.", value: "10%", valueLabel: "off", minHoldDays: 30, benefitType: "code" },
  { name: "Free item", kind: "discount", title: "One on the house for owners", summary: "Show the ticket and pick something, free.", value: "FREE", valueLabel: "item", minHoldDays: 0, benefitType: "code" },
  { name: "Early access", kind: "allowlist", title: "Skip the waitlist", summary: "Holders go straight to the front of the line.", value: "EARLY", valueLabel: "access", minHoldDays: 7, benefitType: "link" },
  { name: "Members room", kind: "role", title: "A room for people who own it", summary: "A private space, open only while you hold.", value: "ROOM", valueLabel: "members", minHoldDays: 14, benefitType: "link" },
  { name: "Event seat", kind: "event", title: "Reserved seats for holders", summary: "The best rows are held back for owners.", value: "SEAT", valueLabel: "reserved", minHoldDays: 0, benefitType: "note" },
];

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-hero border border-line bg-surface p-6 md:p-7">
      <div className="flex items-baseline gap-3">
        <span className="serif-accent text-2xl text-ink-3">{n}</span>
        <h2 className="title text-xl">{title}</h2>
      </div>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export function PerkBuilder() {
  const router = useRouter();
  const qc = useQueryClient();
  const stocks = useStocks();
  const { isConnected } = useAccount();
  const session = useSession();
  const { open } = useWalletDialog();

  const [issuerName, setIssuerName] = useState("");
  const [issuerTagline, setIssuerTagline] = useState("");
  const [symbol, setSymbol] = useState("TSLAc");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<PerkKind>("discount");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [value, setValue] = useState("10%");
  const [valueLabel, setValueLabel] = useState("off");
  const [minShares, setMinShares] = useState("0.1");
  const [minHoldDays, setMinHoldDays] = useState(30);
  const [supply, setSupply] = useState("");
  const [benefitType, setBenefitType] = useState<BenefitType>("code");
  const [code, setCode] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stock = stocks.data?.find((s) => s.symbol === symbol);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = stocks.data ?? [];
    return (q ? list.filter((s) => s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)) : list).slice(0, 12);
  }, [stocks.data, query]);

  const shares = Number(minShares);
  const benefitOk = benefitType === "code" ? code.trim() : benefitType === "link" ? /^https?:\/\//.test(url) : note.trim();
  const valid =
    issuerName.trim().length >= 2 && title.trim().length >= 4 && summary.trim().length >= 4 && value.trim() && Number.isFinite(shares) && shares >= 0 && benefitOk;

  const preview: Perk = {
    id: "preview",
    slug: "preview",
    issuer: { id: "preview", name: issuerName || "Your name", tagline: issuerTagline, logoUrl: logo ?? undefined },
    symbol,
    kind,
    title: title || "What holders get",
    summary: summary || "One line that makes an owner smile.",
    description: "",
    terms: [],
    value: (value || "—").toUpperCase(),
    valueLabel,
    minShares: Number.isFinite(shares) ? shares : 0,
    minHoldDays,
    supply: supply ? Number(supply) : undefined,
    claimed: 0,
    status: "live",
    sample: false,
    createdAt: "",
  };

  async function publish() {
    setError(null);
    setBusy(true);
    try {
      if (!session.signedIn) await session.signIn();
      const res = await fetch("/api/studio/perks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          issuerName,
          issuerTagline,
          symbol,
          kind,
          title,
          summary,
          value,
          valueLabel,
          minShares: shares,
          minHoldDays,
          supply: supply ? Number(supply) : undefined,
          issuerLogo: logo ?? undefined,
          benefit:
            benefitType === "code"
              ? { type: "code", code }
              : benefitType === "link"
                ? { type: "link", url, label: "Open your perk" }
                : { type: "note", text: note },
        }),
      });
      const json = (await res.json()) as { perk?: Perk; error?: string };
      if (!res.ok || !json.perk) throw new Error(json.error ?? "publish_failed");
      await Promise.all([qc.invalidateQueries({ queryKey: ["perks"] }), qc.invalidateQueries({ queryKey: ["studio"] })]);
      toast("Perk published");
      router.push(`/perks/${json.perk.slug}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(/reject|denied|cancel/i.test(msg) ? "Signature cancelled. Nothing was published." : "Couldn't publish. Check the fields and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-page pt-8 md:pt-12">
      <Link href="/studio" className="inline-flex items-center gap-1.5 text-sm text-ink-2 transition-colors hover:text-ink">
        <ArrowLeft className="size-4" /> Studio
      </Link>
      <h1 className="display mt-6 text-[clamp(36px,5.4vw,56px)]">
        Create a <span className="serif-accent">perk.</span>
      </h1>

      <div className="mt-7">
        <p className="text-sm font-medium">Start from a template</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {templates.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                setKind(t.kind);
                setTitle(t.title);
                setSummary(t.summary);
                setValue(t.value);
                setValueLabel(t.valueLabel);
                setMinHoldDays(t.minHoldDays);
                setBenefitType(t.benefitType);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface pl-1.5 pr-4 text-sm font-medium transition-colors duration-150 hover:border-ink"
            >
              <span className="display flex h-7 min-w-9 items-center justify-center rounded-full bg-accent px-2 text-[11px] text-accent-ink">
                {t.value}
              </span>
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div className="space-y-5">
          <Section n="1" title="Who qualifies">
            <Field label="Stock" hint={`${stocks.data?.length ?? "…"} available`}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by ticker or company" className="pl-10" />
              </div>
            </Field>
            <div className="flex flex-wrap gap-1.5">
              {matches.map((s) => {
                const active = s.symbol === symbol;
                return (
                  <button
                    key={s.address}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSymbol(s.symbol)}
                    title={s.name}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-full border pl-1.5 pr-3 font-mono text-xs transition-colors duration-150",
                      active ? "border-ink bg-ink text-bg" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
                    )}
                  >
                    <StockIcon symbol={s.symbol} iconUrl={s.iconUrl} size={22} />
                    {s.ticker}
                    {active ? <Check className="size-3.5" /> : null}
                  </button>
                );
              })}
            </div>
            <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
              <Field label="Minimum shares">
                <Input inputMode="decimal" value={minShares} onChange={(e) => setMinShares(e.target.value.replace(/[^0-9.]/g, ""))} className="font-mono tabular" />
              </Field>
              <div>
                <p className="mb-1.5 text-sm font-medium">Held for at least</p>
                <Chips label="Minimum holding period" value={minHoldDays} onChange={setMinHoldDays} options={holdOptions} />
              </div>
            </div>
          </Section>

          <Section n="2" title="What they get">
            <div>
              <p className="mb-1.5 text-sm font-medium">Kind</p>
              <Chips
                label="Perk kind"
                value={kind}
                onChange={setKind}
                options={(Object.keys(kindLabels) as PerkKind[]).map((k) => ({ value: k, label: kindLabels[k] }))}
              />
            </div>
            <Field label="Headline" hint={`${title.length}/80`}>
              <Input value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} placeholder="10% off everything, for as long as you hold" />
            </Field>
            <Field label="One-line summary" hint={`${summary.length}/120`}>
              <Input value={summary} maxLength={120} onChange={(e) => setSummary(e.target.value)} placeholder="A standing shareholder discount on the whole catalogue." />
            </Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Stub text" hint="max 6">
                <Input value={value} maxLength={6} onChange={(e) => setValue(e.target.value)} className="font-mono uppercase" />
              </Field>
              <Field label="Stub label">
                <Input value={valueLabel} maxLength={12} onChange={(e) => setValueLabel(e.target.value)} />
              </Field>
              <Field label="Limit" hint="optional">
                <Input inputMode="numeric" value={supply} onChange={(e) => setSupply(e.target.value.replace(/\D/g, ""))} placeholder="Unlimited" className="font-mono tabular" />
              </Field>
            </div>
          </Section>

          <Section n="3" title="How it's delivered">
            <Chips
              label="Benefit type"
              value={benefitType}
              onChange={setBenefitType}
              options={[
                { value: "code", label: "A code" },
                { value: "link", label: "A private link" },
                { value: "note", label: "A message" },
              ]}
            />
            {benefitType === "code" ? (
              <>
                <Field label="Code" hint="Shown only after a holding is verified">
                  <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="HOLDER-10" className="font-mono" />
                </Field>
                <p className="text-[13px] leading-relaxed text-ink-2">
                  Each holder receives this code with a personal ending, like{" "}
                  <span className="font-mono text-ink">{(code || "HOLDER-10").toUpperCase()}-7K3QF</span>, so a shared code
                  can be traced. A code proves someone redeemed once; it does not prove they still hold. For that, use
                  the button or the scan.
                </p>
              </>
            ) : benefitType === "link" ? (
              <Field label="Link" hint="Shown only after a holding is verified">
                <Input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
              </Field>
            ) : (
              <Field label="Message" hint="Shown only after a holding is verified">
                <Textarea value={note} maxLength={400} onChange={(e) => setNote(e.target.value)} placeholder="You're on the list. Here's what happens next…" />
              </Field>
            )}
            <div>
              <p className="mb-1.5 flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium">Logo</span>
                <span className="text-xs text-ink-3">optional</span>
              </p>
              <div className="flex items-center gap-4">
                <span
                  className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[28%] border border-line bg-surface-2 bg-cover bg-center text-ink-3"
                  style={logo ? { backgroundImage: `url("${logo}")` } : undefined}
                >
                  {logo ? null : <ImagePlus className="size-5" />}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-9 cursor-pointer items-center rounded-full border border-line-strong px-3.5 text-sm font-medium transition-colors hover:bg-surface-2">
                      {logo ? "Replace" : "Upload a logo"}
                      <input
                        type="file"
                        accept={LOGO_TYPES.join(",")}
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          setLogoError(null);
                          try {
                            setLogo(await fileToLogo(file));
                          } catch (err) {
                            setLogoError(err instanceof Error ? err.message : "That image couldn't be used.");
                          }
                        }}
                      />
                    </label>
                    {logo ? (
                      <button
                        type="button"
                        onClick={() => setLogo(null)}
                        className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm text-ink-2 hover:bg-surface-2 hover:text-ink"
                      >
                        <X className="size-3.5" /> Remove
                      </button>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
                    PNG, JPEG or WebP. It is cropped to a square. Only upload a logo you have the right to use: never
                    the logo of the company whose stock you are rewarding.
                  </p>
                  {logoError ? <p className="mt-1 text-xs text-negative">{logoError}</p> : null}
                </div>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Issued by">
                <Input value={issuerName} maxLength={40} onChange={(e) => setIssuerName(e.target.value)} placeholder="Your shop, letter or community" />
              </Field>
              <Field label="Tagline" hint="optional">
                <Input value={issuerTagline} maxLength={80} onChange={(e) => setIssuerTagline(e.target.value)} placeholder="What you do, in a few words" />
              </Field>
            </div>
          </Section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow">Live preview</p>
          <div className="mt-3">
            <Ticket perk={preview} stock={stock} className="hover:translate-y-0" />
          </div>
          <div className="mt-4">
            <ReachMeter symbol={symbol} minShares={Number.isFinite(shares) ? shares : 0} minHoldDays={minHoldDays} />
          </div>
          <div className="mt-4 rounded-card border border-line bg-surface p-5">
            {isConnected ? (
              <Button size="lg" className="w-full" disabled={!valid} loading={busy} onClick={publish}>
                {session.signedIn ? "Publish perk" : "Sign in and publish"}
              </Button>
            ) : (
              <Button size="lg" className="w-full" onClick={open}>
                Connect to publish
              </Button>
            )}
            {error ? <p className="mt-3 rounded-control bg-negative/10 px-3 py-2 text-[13px] text-negative">{error}</p> : null}
            <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-ink-2">
              <li>Publishing is one free signature. No transaction.</li>
              <li>The benefit is stored privately and released only to verified holders.</li>
              <li>You are the issuer of this perk. Don&apos;t imply it comes from {stock?.name ?? "the company"}.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
