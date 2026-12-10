"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, Check, ClipboardPaste, RotateCcw, X } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Button, Spinner } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatDays } from "@/lib/format";

interface Proof {
  valid: boolean;
  title?: string | null;
  issuer?: string | null;
  symbol?: string;
  shares?: string;
  heldDays?: number | null;
  holder?: string;
  expiresAt?: number;
  active?: boolean;
}

type View = { kind: "idle" } | { kind: "camera" } | { kind: "checking" } | { kind: "result"; proof: Proof };

/** Accepts a raw token or a /scan#t=… link and returns the token. */
function tokenFrom(text: string) {
  const t = text.trim();
  const i = t.indexOf("#t=");
  return i === -1 ? t : t.slice(i + 3);
}

interface Detector {
  detect(source: CanvasImageSource): Promise<Array<{ rawValue: string }>>;
}

/**
 * The counter-side check. Opens from a QR scan with the proof in the URL
 * fragment (which never reaches a server log), or scans with the camera.
 */
export function Scanner() {
  const [view, setView] = useState<View>({ kind: "idle" });
  const [cameraError, setCameraError] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);

  const check = useCallback(async (raw: string) => {
    setView({ kind: "checking" });
    try {
      const res = await fetch("/api/v1/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: tokenFrom(raw) }),
      });
      setView({ kind: "result", proof: (await res.json()) as Proof });
    } catch {
      setView({ kind: "result", proof: { valid: false } });
    }
  }, []);

  useEffect(() => {
    const fromHash = () => {
      if (!window.location.hash.startsWith("#t=")) return;
      const token = window.location.hash.slice(3);
      // Strip the proof from the address bar so it isn't left in history.
      history.replaceState(null, "", window.location.pathname);
      void check(token);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [check]);

  useEffect(() => {
    if (view.kind !== "camera") return;
    let stream: MediaStream | undefined;
    let raf = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped || !video.current) return stream.getTracks().forEach((t) => t.stop());
        video.current.srcObject = stream;
        await video.current.play();

        const Native = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
        const detector = Native ? new Native({ formats: ["qr_code"] }) : null;
        const jsQR = detector ? null : (await import("jsqr")).default;

        const tick = async () => {
          const v = video.current;
          if (stopped || !v) return;
          let value: string | undefined;
          if (v.readyState >= 2) {
            if (detector) {
              value = (await detector.detect(v).catch(() => []))[0]?.rawValue;
            } else if (jsQR) {
              canvas.width = v.videoWidth;
              canvas.height = v.videoHeight;
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (ctx && canvas.width) {
                ctx.drawImage(v, 0, 0);
                const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
                value = jsQR(img.data, img.width, img.height)?.data;
              }
            }
          }
          if (value) return void check(value);
          raf = requestAnimationFrame(() => void tick());
        };
        void tick();
      } catch {
        setCameraError("Camera unavailable. Allow camera access, or paste the code instead.");
        setView({ kind: "idle" });
      }
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [view.kind, check]);

  const result = view.kind === "result" ? view.proof : null;
  const ok = Boolean(result?.valid && result.active !== false);

  return (
    <main
      className={cn(
        "flex min-h-dvh flex-col items-center px-5 py-6 transition-colors duration-300 ease-perks",
        result ? (ok ? "bg-accent text-accent-ink" : "bg-negative text-white") : "bg-bg text-ink",
      )}
    >
      <header className="flex w-full max-w-md items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-sm font-medium">
          <LogoMark className="size-6" /> Perkz
        </Link>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] opacity-60 [font-stretch:80%]">Counter check</span>
      </header>

      <div className="flex w-full max-w-md flex-1 flex-col items-center justify-center py-8 text-center">
        {view.kind === "idle" ? (
          <>
            <h1 className="display text-[44px]">
              Scan a <span className="serif-accent">pass.</span>
            </h1>
            <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-ink-2">
              Ask the customer to tap &ldquo;Show to staff&rdquo;, then scan their code. You&apos;ll see whether it&apos;s
              valid. You won&apos;t see who they are.
            </p>
            <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
              <Button size="lg" variant="accent" onClick={() => { setCameraError(null); setView({ kind: "camera" }); }}>
                <Camera className="size-4" /> Open camera
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={async () => {
                  const text = await navigator.clipboard.readText().catch(() => "");
                  if (text) void check(text);
                  else setCameraError("Nothing to paste. Copy the customer's code first.");
                }}
              >
                <ClipboardPaste className="size-4" /> Paste a code
              </Button>
            </div>
            {cameraError ? <p className="mt-4 text-sm text-negative">{cameraError}</p> : null}
          </>
        ) : view.kind === "camera" ? (
          <>
            <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-[32px] bg-ink">
              <video ref={video} playsInline muted className="size-full object-cover" />
              <div className="pointer-events-none absolute inset-8 rounded-3xl border-2 border-accent" />
            </div>
            <p className="mt-5 text-[15px] text-ink-2">Point at the customer&apos;s QR code.</p>
            <Button variant="ghost" className="mt-3" onClick={() => setView({ kind: "idle" })}>
              Cancel
            </Button>
          </>
        ) : view.kind === "checking" ? (
          <>
            <Spinner className="size-8" />
            <p className="mt-4 text-[15px] text-ink-2">Checking the proof…</p>
          </>
        ) : (
          <>
            <span
              className={cn(
                "flex size-24 items-center justify-center rounded-full animate-stamp",
                ok ? "bg-accent-ink text-accent" : "bg-white text-negative",
              )}
            >
              {ok ? <Check className="size-12" strokeWidth={3} /> : <X className="size-12" strokeWidth={3} />}
            </span>
            <h1 className="display mt-7 text-[52px]">{ok ? "Valid" : result?.valid ? "Perk ended" : "Not valid"}</h1>
            {ok && result ? (
              <>
                <p className="mt-3 text-xl font-medium">{result.title ?? "Shareholder perk"}</p>
                {result.issuer ? <p className="mt-0.5 text-[15px] opacity-70">{result.issuer}</p> : null}
                <dl className="mt-7 grid w-full grid-cols-3 gap-px overflow-hidden rounded-card bg-accent-ink/15">
                  {[
                    ["Stock", result.symbol?.replace(/c$/, "") ?? "—"],
                    ["Shares", result.shares ?? "—"],
                    ["Held", result.heldDays == null ? "—" : formatDays(result.heldDays)],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-accent px-2 py-3">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] opacity-60 [font-stretch:80%]">{k}</dt>
                      <dd className="mt-1 text-[15px] font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 font-mono text-xs opacity-60">ref {result.holder}</p>
              </>
            ) : (
              <p className="mt-3 max-w-xs text-[15px] leading-relaxed opacity-90">
                {result?.valid
                  ? "This perk has been paused or ended by its issuer."
                  : "This code is expired or wasn't issued by Perkz. Codes last fifteen minutes; ask the customer to redeem again."}
              </p>
            )}
            <button
              type="button"
              onClick={() => setView({ kind: "idle" })}
              className={cn(
                "mt-9 inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium",
                ok ? "bg-accent-ink text-accent" : "bg-white text-negative",
              )}
            >
              <RotateCcw className="size-4" /> Scan another
            </button>
          </>
        )}
      </div>
    </main>
  );
}
