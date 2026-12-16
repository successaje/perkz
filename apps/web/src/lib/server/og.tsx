import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#0a0b0d";
const PAPER = "#fafaf8";
const LIME = "#c6f24e";
const LIME_INK = "#1a2600";
const MUTED = "#5b616e";

const font = (file: string) => readFile(join(process.cwd(), "src/assets/fonts", file));

/** Fraunces and Bricolage Grotesque (both SIL Open Font License), for images rendered on the server. */
export async function ogFonts() {
  const [display, italic, text] = await Promise.all([
    font("fraunces-latin-600-normal.woff"),
    font("fraunces-latin-400-italic.woff"),
    font("bricolage-grotesque-latin-500-normal.woff"),
  ]);
  return [
    { name: "Fraunces", data: display, weight: 600 as const, style: "normal" as const },
    { name: "Fraunces", data: italic, weight: 400 as const, style: "italic" as const },
    { name: "Bricolage", data: text, weight: 500 as const, style: "normal" as const },
  ];
}

function Mark({ size = 44, color = INK, cut = PAPER }: { size?: number; color?: string; cut?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <path
        fill={color}
        d="M8 2h16a6 6 0 0 1 6 6v3.2a4.8 4.8 0 0 0 0 9.6V24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-3.2a4.8 4.8 0 0 0 0-9.6V8a6 6 0 0 1 6-6Z"
      />
      <path d="M16 9v2.2M16 14.9v2.2M16 20.8V23" stroke={cut} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Wordmark() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <Mark />
      <div style={{ fontFamily: "Bricolage", fontSize: 38, letterSpacing: -2, color: INK }}>perkz</div>
    </div>
  );
}

/** A ticket: body, perforation, stub. The one object that says "perk" at a glance. */
function Ticket({ issuer, title, value, label }: { issuer: string; title: string; value: string; label: string }) {
  return (
    <div
      style={{
        display: "flex",
        width: 470,
        height: 178,
        borderRadius: 28,
        background: "#ffffff",
        border: "2px solid #e6e6e1",
        boxShadow: "0 30px 60px -20px rgba(10,11,13,0.28)",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: "0 30px" }}>
        <div style={{ fontFamily: "Bricolage", fontSize: 20, color: MUTED }}>{issuer}</div>
        <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 30, lineHeight: 1.1, letterSpacing: -1, color: INK, marginTop: 8 }}>
          {title}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: 150,
          background: LIME,
          color: LIME_INK,
          borderLeft: "3px dashed rgba(26,38,0,0.35)",
        }}
      >
        <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: value.length > 4 ? 40 : 58, letterSpacing: -2 }}>{value}</div>
        <div style={{ fontFamily: "Bricolage", fontSize: 16, letterSpacing: 3, textTransform: "uppercase", opacity: 0.65 }}>{label}</div>
      </div>
    </div>
  );
}

/** The site-wide preview card. */
export function HomeCard() {
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, padding: 64 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <Wordmark />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 92, lineHeight: 0.98, letterSpacing: -4, color: INK }}>
            Own the stock.
          </div>
          <div style={{ fontFamily: "Fraunces", fontStyle: "italic", fontWeight: 400, fontSize: 92, lineHeight: 1.02, letterSpacing: -4, color: INK }}>
            Get the perks.
          </div>
        </div>
        <div style={{ fontFamily: "Bricolage", fontSize: 26, color: MUTED }}>
          Shareholder perks for tokenized stocks on Base · perkz.fun
        </div>
      </div>
      <div style={{ display: "flex", position: "relative", width: 480, alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "absolute",
            top: 70,
            right: 0,
            width: 430,
            height: 270,
            borderRadius: 34,
            background: INK,
            color: PAPER,
            padding: 34,
            transform: "rotate(4deg)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Bricolage", fontSize: 18, letterSpacing: 3, opacity: 0.7 }}>
            <div>TSLA</div>
            <div>HOLDER PASS</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 84, letterSpacing: -3, lineHeight: 1 }}>1.5</div>
            <div style={{ fontFamily: "Bricolage", fontSize: 20, opacity: 0.6 }}>shares · held 41 days</div>
          </div>
        </div>
        <div style={{ display: "flex", position: "absolute", bottom: 46, right: 10, transform: "rotate(-3deg)" }}>
          <Ticket issuer="For TSLA holders" title="10% off, for as long as you hold" value="10%" label="off" />
        </div>
      </div>
    </div>
  );
}

/** Preview card for agent-drafted perks: the request an agent sends, and the ticket a person approves. */
export function AgentsCard() {
  const line = { display: "flex", fontFamily: "Bricolage", fontSize: 21, lineHeight: 1.55 } as const;
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, padding: 64 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <Wordmark />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignSelf: "flex-start", fontFamily: "Bricolage", fontSize: 22, color: LIME_INK, background: LIME, borderRadius: 999, padding: "8px 20px", marginBottom: 26 }}>
            For AI agents
          </div>
          <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 66, lineHeight: 1, letterSpacing: -3, color: INK }}>
            Your agent drafts it.
          </div>
          <div style={{ fontFamily: "Fraunces", fontStyle: "italic", fontWeight: 400, fontSize: 66, lineHeight: 1.06, letterSpacing: -3, color: INK }}>
            You approve it.
          </div>
        </div>
        <div style={{ fontFamily: "Bricolage", fontSize: 26, color: MUTED }}>The agent never holds a key · perkz.fun/agents</div>
      </div>
      <div style={{ display: "flex", position: "relative", width: 450, alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            top: 54,
            right: 0,
            width: 420,
            borderRadius: 26,
            background: INK,
            color: PAPER,
            padding: "22px 28px 28px",
            transform: "rotate(3deg)",
          }}
        >
          <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ display: "flex", width: 12, height: 12, borderRadius: 6, background: "#34363c" }} />
            ))}
          </div>
          <div style={{ ...line, color: LIME }}>POST /api/v1/drafts</div>
          <div style={{ ...line, opacity: 0.75 }}>symbol: TSLAc</div>
          <div style={{ ...line, opacity: 0.75 }}>minShares: 0.1</div>
          <div style={{ ...line, opacity: 0.75 }}>minHoldDays: 30</div>
          <div style={{ ...line, color: LIME, marginTop: 10 }}>→ approveUrl</div>
        </div>
        <div style={{ display: "flex", position: "absolute", bottom: 40, right: 0, transform: "rotate(-3deg)" }}>
          <Ticket issuer="Waiting for you" title="10% off, for as long as you hold" value="Sign" label="to publish" />
        </div>
      </div>
    </div>
  );
}

/** Preview card for one perk. */
export function PerkCardImage({
  issuer,
  title,
  value,
  label,
  ticker,
  rule,
  sample,
}: {
  issuer: string;
  title: string;
  value: string;
  label: string;
  ticker: string;
  rule: string;
  sample: boolean;
}) {
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: 64 }}>
        <Wordmark />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 28, color: MUTED }}>
            {issuer}
            {sample ? " · sample perk" : ""}
          </div>
          <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: title.length > 44 ? 58 : 70, lineHeight: 1.03, letterSpacing: -3, color: INK, marginTop: 14 }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {[`${ticker} holders`, rule].map((t) => (
            <div
              key={t}
              style={{ display: "flex", fontFamily: "Bricolage", fontSize: 24, color: INK, background: "#f2f2ef", borderRadius: 999, padding: "10px 22px" }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: 340,
          background: LIME,
          color: LIME_INK,
          borderLeft: "4px dashed rgba(26,38,0,0.35)",
        }}
      >
        <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: value.length > 4 ? 88 : 132, letterSpacing: -5, lineHeight: 1 }}>{value}</div>
        <div style={{ fontFamily: "Bricolage", fontSize: 26, letterSpacing: 5, textTransform: "uppercase", opacity: 0.65, marginTop: 10 }}>{label}</div>
      </div>
    </div>
  );
}
