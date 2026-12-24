import { writeFileSync } from "node:fs";
const out = process.argv[2];
const guilloche = (seed, lines = 26, W = 400, H = 240) => {
  let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h >>>= 0;
  const f1 = 2 + (h % 4), f2 = 5 + ((h >> 4) % 5), amp = 18 + ((h >> 8) % 14); let p = "";
  for (let l = 0; l < lines; l++) { const ph = (l / lines) * Math.PI * 2; let d = "";
    for (let x = 0; x <= W; x += 3) { const t = (x / W) * Math.PI * 2; const y = H / 2 + Math.sin(t * f1 + ph) * amp * 1.6 + Math.sin(t * f2 - ph * 2) * amp * 0.55 + (l - lines / 2) * 3.2; d += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`; }
    p += `<path d="${d}" fill="none" stroke="currentColor" stroke-width="0.7" vector-effect="non-scaling-stroke"/>`; }
  return `<svg class="g" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${p}</svg>`;
};
const mark = (fg, cut, size) => `<svg viewBox="0 0 32 32" width="${size}" height="${size}"><path fill="${fg}" d="M8 2h16a6 6 0 0 1 6 6v3.2a4.8 4.8 0 0 0 0 9.6V24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-3.2a4.8 4.8 0 0 0 0-9.6V8a6 6 0 0 1 6-6Z"/><path d="M16 9v2.2M16 14.9v2.2M16 20.8V23" stroke="${cut}" stroke-width="2" stroke-linecap="round"/></svg>`;
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,700&family=Martian+Mono:wght@400;500&display=block');
*{box-sizing:border-box;margin:0;padding:0}
:root{--ink:#0A0B0D;--paper:#FAFAF8;--lime:#C6F24E;--mute:#8A8D93}
html,body{width:100%;height:100%;overflow:hidden}
body{font-family:'Bricolage Grotesque',sans-serif;position:relative;-webkit-font-smoothing:antialiased}
.ink{background:var(--ink);color:var(--paper)}.paper{background:var(--paper);color:var(--ink)}.lime{background:var(--lime);color:var(--ink)}
.g{position:absolute;inset:0;width:100%;height:100%}
.d{font-family:'Fraunces',serif;font-weight:600;letter-spacing:-0.035em;line-height:0.98}
.i{font-family:'Fraunces',serif;font-style:italic;font-weight:400;letter-spacing:-0.03em}
.m{font-family:'Martian Mono',monospace;letter-spacing:0.02em}
.eb{font-family:'Martian Mono',monospace;font-size:20px;letter-spacing:0.16em;text-transform:uppercase}
.abs{position:absolute}
.brand{display:flex;align-items:center;gap:14px;font-weight:700;font-size:34px;letter-spacing:-0.055em}
.ticket{position:relative;display:flex;background:#fff;color:var(--ink);border-radius:26px;box-shadow:0 40px 80px -30px rgba(0,0,0,.55)}
.ticket .l{padding:34px 36px;flex:1}.ticket .r{width:210px;background:var(--lime);border-radius:0 26px 26px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;border-left:3px dashed rgba(10,11,13,.25)}
.ticket .n{position:absolute;width:34px;height:34px;border-radius:50%;right:193px}
.pill{display:inline-flex;align-items:center;border:1.5px solid rgba(10,11,13,.18);border-radius:99px;padding:6px 14px;font-family:'Martian Mono',monospace;font-size:15px}
.mono-av{width:44px;height:44px;border-radius:28%;background:var(--ink);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:17px}
.stamp{position:absolute;width:150px;height:150px;border-radius:50%;border:4px solid var(--ink);display:flex;align-items:center;justify-content:center;transform:rotate(-14deg);background:var(--lime)}
.stamp:before{content:"";position:absolute;inset:8px;border-radius:50%;border:1.5px dashed var(--ink)}
`;
const ticket = (bg, w, extra = "") => `<div class="ticket" style="width:${w}px;${extra}">
  <div class="l"><div style="display:flex;align-items:center;gap:12px"><span class="mono-av">GN</span><span style="font-size:20px;font-weight:500;white-space:nowrap">Garage Nine</span><span class="pill" style="margin-left:auto;white-space:nowrap">TSLA holders</span></div>
  <div class="d" style="font-size:36px;margin-top:22px;line-height:1.06">10% off everything,<br>for as long as you hold</div>
  <div class="m" style="font-size:15px;color:#6b6e75;margin-top:18px;white-space:nowrap">0.1+ shares · held 30 days &nbsp;<span style="color:#2f7d32">✓ Unlocked</span></div></div>
  <div class="r"><div class="d" style="font-size:76px">10%</div><div class="m" style="font-size:16px;letter-spacing:.2em;margin-top:6px">OFF</div></div>
  <span class="n" style="top:-17px;background:${bg}"></span><span class="n" style="bottom:-17px;background:${bg}"></span></div>`;
const page = (cls, body) => `<!doctype html><meta charset="utf-8"><style>${css}</style><body class="${cls}">${body}</body>`;
const check = `<svg viewBox="0 0 16 16" width="70" height="70"><path d="M3.2 8.4l3.1 3.1 6.4-6.8" fill="none" stroke="#0A0B0D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const files = {
// 1500x500. The profile picture covers the bottom-left corner, so nothing important sits there.
"x-banner": [1500, 500, page("ink", `
  <div style="color:var(--lime);opacity:.20">${guilloche("perkz-banner", 30)}</div>
  <div class="abs" style="inset:0;background:linear-gradient(90deg,rgba(10,11,13,.92) 0%,rgba(10,11,13,.55) 55%,rgba(10,11,13,.15) 100%)"></div>
  <div class="abs eb" style="left:98px;top:52px;font-size:17px;color:#b9bcc2">Shareholder perks for tokenized stocks on Base · perkz.fun</div>
  <div class="abs" style="left:96px;top:100px">
    <div class="d" style="font-size:104px">Own the stock.</div>
    <div class="i" style="font-size:104px;color:var(--lime);line-height:1.02">Get the perks.</div>
  </div>
  <div class="abs" style="right:110px;top:118px;transform:rotate(3deg)">${ticket("#0A0B0D", 610)}
    <div class="stamp" style="right:-62px;bottom:-70px;width:128px;height:128px">${check}</div></div>`)],
// 1600x900 post images
"post-launch": [1600, 900, page("ink", `
  <div style="color:var(--lime);opacity:.18">${guilloche("perkz-launch", 34)}</div>
  <div class="abs" style="inset:0;background:radial-gradient(120% 90% at 20% 30%,rgba(10,11,13,.9),rgba(10,11,13,.35))"></div>
  <div class="abs brand" style="left:100px;top:84px">${mark("#C6F24E", "#0A0B0D", 46)} perkz</div>
  <div class="abs" style="left:100px;top:230px">
    <div class="d" style="font-size:118px">Own the stock.</div>
    <div class="i" style="font-size:118px;color:var(--lime);line-height:1.02">Get the perks.</div>
    <div style="font-size:31px;line-height:1.4;color:#c9ccd1;margin-top:38px;max-width:640px">If you hold tokenized shares on Base, your wallet is a membership card. One free signature to prove it.</div>
  </div>
  <div class="abs" style="right:90px;top:300px;transform:rotate(4deg)">${ticket("#0A0B0D", 640)}<div class="stamp" style="right:-50px;bottom:-62px">${check}</div></div>
  <div class="abs m" style="left:100px;bottom:76px;font-size:22px;color:#9a9da3">perkz.fun &nbsp;·&nbsp; live on Base</div>`)],
"post-numbers": [1600, 900, page("paper", `
  <div style="color:var(--ink);opacity:.06">${guilloche("perkz-numbers", 30)}</div>
  <div class="abs eb" style="left:100px;top:92px;color:#6b6e75">Read from Base · every transfer of Tesla's tokenized stock</div>
  <div class="abs" style="left:100px;top:170px"><div class="d" style="font-size:210px">8,475</div>
    <div style="font-size:40px;margin-top:6px">wallets hold TSLA on Base.</div></div>
  <div class="abs" style="left:100px;top:540px;display:flex;gap:28px">
    <div style="background:var(--lime);border-radius:28px;padding:34px 40px;width:430px"><div class="d" style="font-size:110px">274</div><div style="font-size:26px;margin-top:8px;line-height:1.3">hold a tenth of a share<br>or more</div></div>
    <div style="background:#fff;border:1.5px solid rgba(10,11,13,.12);border-radius:28px;padding:34px 40px;width:430px"><div class="d" style="font-size:110px">1.14M</div><div style="font-size:26px;margin-top:8px;line-height:1.3">transfers replayed to<br>count them</div></div>
  </div>
  <div class="abs" style="right:100px;top:560px;width:430px"><div class="i" style="font-size:54px;line-height:1.1">Most owners are small. They still count.</div>
    <div style="font-size:24px;color:#6b6e75;margin-top:18px">So Perkz perks start at a tenth of a share.</div></div>
  <div class="abs brand" style="right:100px;top:80px;font-size:30px">${mark("#0A0B0D", "#FAFAF8", 40)} perkz</div>
  <div class="abs m" style="left:100px;bottom:60px;font-size:18px;color:#8a8d93">Counted 10 Dec 2026. Pools and trading bots left out.</div>`)],
"post-checkout": [1600, 900, page("ink", `
  <div style="color:var(--lime);opacity:.12">${guilloche("perkz-checkout", 28)}</div>
  <div class="abs brand" style="left:100px;top:84px">${mark("#C6F24E", "#0A0B0D", 46)} perkz</div>
  <div class="abs" style="left:100px;top:230px;max-width:700px">
    <div class="d" style="font-size:92px;line-height:1.02">One button.<br><span class="i" style="color:var(--lime)">The total drops.</span></div>
    <div style="font-size:30px;line-height:1.42;color:#c9ccd1;margin-top:36px">A shop pastes one script tag. A shareholder signs once, for free. The shop's server checks the proof.</div>
  </div>
  <div class="abs" style="right:100px;top:150px;width:560px;background:#fff;color:var(--ink);border-radius:30px;padding:44px">
    <div class="m" style="font-size:16px;letter-spacing:.14em;color:#6b6e75">ORDER SUMMARY · DEMO SHOP</div>
    <div style="display:flex;justify-content:space-between;font-size:26px;margin-top:30px"><span>Subtotal</span><span class="m">$168.00</span></div>
    <div style="display:flex;justify-content:space-between;font-size:26px;margin-top:16px;color:#2f7d32"><span>Shareholder, 10% off</span><span class="m">−$16.80</span></div>
    <div style="border-top:1.5px solid rgba(10,11,13,.12);margin-top:26px;padding-top:26px;display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:28px;font-weight:500">Total</span>
      <span><span class="m" style="font-size:26px;color:#8a8d93;text-decoration:line-through;margin-right:16px">$168.00</span><span class="d" style="font-size:72px">$151.20</span></span></div>
    <div style="margin-top:30px;background:var(--ink);color:#fff;border-radius:99px;padding:20px 28px;font-size:25px;font-weight:500;display:inline-flex;align-items:center;gap:12px">${mark("#C6F24E", "#0A0B0D", 30)} I'm a shareholder <span style="color:var(--lime)">✓</span></div>
    <div style="margin-top:30px;background:#f3f3ef;border-radius:18px;padding:22px 24px" class="m"><div style="font-size:14px;letter-spacing:.14em;color:#6b6e75">WHAT THE SHOP LEARNS</div>
      <div style="font-size:19px;line-height:1.75;margin-top:10px">stock &nbsp;&nbsp;TSLA<br>shares &nbsp;0.1+<br>held &nbsp;&nbsp;&nbsp;30+ days<br>address <span style="color:#8a8d93">never shared</span></div></div>
  </div>
  <div class="abs m" style="left:100px;bottom:76px;font-size:22px;color:#9a9da3">Try it: perkz.fun/demo/shop</div>`)],
"post-onchain": [1600, 900, page("lime", `
  <div style="color:var(--ink);opacity:.10">${guilloche("perkz-onchain", 30)}</div>
  <div class="abs brand" style="left:100px;top:84px">${mark("#0A0B0D", "#C6F24E", 46)} perkz</div>
  <div class="abs eb" style="right:100px;top:96px">PerkzRegistry · live and verified on Base</div>
  <div class="abs" style="left:100px;top:220px;right:100px;background:var(--ink);color:var(--paper);border-radius:32px;padding:54px 60px" >
    <div class="m" style="font-size:20px;color:#8a8d93">// read by any contract, at any time</div>
    <div class="m" style="font-size:50px;margin-top:26px;letter-spacing:-0.01em">isMember(<span style="color:var(--lime)">12</span>, <span style="color:var(--lime)">0x9384…EDda</span>)</div>
    <div class="m" style="font-size:50px;margin-top:18px"><span style="color:#8a8d93">→</span> <span style="color:var(--lime)">true</span></div>
  </div>
  <div class="abs" style="left:100px;top:590px;max-width:900px"><div class="d" style="font-size:76px;line-height:1.03">Sell the shares and it turns <span class="i">false</span> on its own.</div></div>
  <div class="abs" style="right:100px;top:612px;width:420px;font-size:26px;line-height:1.4">No keeper. No revocation transaction. The contract reads the live share balance.</div>
  <div class="abs m" style="left:100px;bottom:66px;font-size:20px">First holder claim · 10 Dec 2026 · perkz.fun</div>`)],
"post-pause": [1600, 900, page("ink", `
  <div style="color:var(--lime);opacity:.12">${guilloche("perkz-pause", 28)}</div>
  <div class="abs brand" style="left:100px;top:84px">${mark("#C6F24E", "#0A0B0D", 46)} perkz</div>
  <div class="abs" style="left:100px;top:230px;max-width:720px">
    <div class="d" style="font-size:92px;line-height:1.02">Pause it here.<br><span class="i" style="color:var(--lime)">It pauses onchain.</span></div>
    <div style="font-size:30px;line-height:1.42;color:#c9ccd1;margin-top:36px">One transaction from the issuer's wallet switches the perk off in the registry. If the wallet says no, nothing changes anywhere.</div>
  </div>
  <div class="abs" style="right:100px;top:170px;width:560px;background:#fff;color:var(--ink);border-radius:30px;padding:44px">
    <div class="m" style="font-size:16px;letter-spacing:.14em;color:#6b6e75">YOUR PERK · STUDIO</div>
    <div class="d" style="font-size:40px;line-height:1.08;margin-top:22px">10% off everything, for as long as you hold</div>
    <div style="display:flex;gap:14px;margin-top:32px">
      <div style="background:var(--ink);color:#fff;border-radius:99px;padding:16px 30px;font-size:24px;font-weight:500">Pause</div>
      <div style="border:1.5px solid rgba(10,11,13,.18);border-radius:99px;padding:16px 30px;font-size:24px;font-weight:500;color:#6b6e75">End</div>
    </div>
    <div style="margin-top:34px;background:#f3f3ef;border-radius:18px;padding:24px 26px" class="m">
      <div style="display:flex;justify-content:space-between;font-size:20px"><span style="color:#6b6e75">On the site</span><span>Paused</span></div>
      <div style="display:flex;justify-content:space-between;font-size:20px;margin-top:16px"><span style="color:#6b6e75">In the registry</span><span>active: false</span></div>
    </div>
    <div class="m" style="margin-top:22px;font-size:17px;color:#2f7d32">✓ The two agree</div>
  </div>
  <div class="abs m" style="left:100px;bottom:76px;font-size:22px;color:#9a9da3">setActive(perkId, false) &nbsp;·&nbsp; issuer only &nbsp;·&nbsp; perkz.fun</div>`)],
"post-logo": [1600, 900, page("paper", `
  <div style="color:var(--ink);opacity:.06">${guilloche("perkz-logo", 30)}</div>
  <div class="abs brand" style="left:100px;top:84px">${mark("#0A0B0D", "#FAFAF8", 46)} perkz</div>
  <div class="abs" style="left:100px;top:230px;max-width:700px">
    <div class="d" style="font-size:92px;line-height:1.02">Your perk.<br><span class="i">Your logo.</span></div>
    <div style="font-size:30px;line-height:1.42;color:#4a4d54;margin-top:36px">Issuers can now add or replace their logo after a perk is published.</div>
    <div style="margin-top:40px;background:var(--lime);border-radius:24px;padding:28px 34px;font-size:27px;line-height:1.38;max-width:640px"><b style="font-weight:700">One rule:</b> never the logo of the company whose stock you reward. The perk is yours, not theirs.</div>
  </div>
  <div class="abs" style="right:100px;top:200px;width:560px">
    <div style="background:#fff;border:1.5px solid rgba(10,11,13,.12);border-radius:30px;padding:40px;box-shadow:0 40px 80px -40px rgba(10,11,13,.3)">
      <div class="m" style="font-size:16px;letter-spacing:.14em;color:#6b6e75">BEFORE</div>
      <div style="display:flex;align-items:center;gap:20px;margin-top:18px"><span class="mono-av" style="width:76px;height:76px;font-size:28px;background:#e9e9e4;color:#6b6e75">GN</span><span style="font-size:32px;font-weight:500">Garage Nine</span></div>
    </div>
    <div class="i" style="font-size:56px;text-align:center;margin:14px 0 10px;color:#8a8d93">↓</div>
    <div style="background:#fff;border:1.5px solid rgba(10,11,13,.12);border-radius:30px;padding:40px;box-shadow:0 40px 80px -40px rgba(10,11,13,.3)">
      <div class="m" style="font-size:16px;letter-spacing:.14em;color:#6b6e75">AFTER</div>
      <div style="display:flex;align-items:center;gap:20px;margin-top:18px">
        <span style="width:76px;height:76px;border-radius:28%;background:var(--ink);display:inline-flex;align-items:center;justify-content:center"><svg viewBox="0 0 40 40" width="46" height="46"><circle cx="20" cy="20" r="13" fill="none" stroke="#C6F24E" stroke-width="4"/><circle cx="20" cy="20" r="4" fill="#C6F24E"/><path d="M20 3v8M20 29v8M3 20h8M29 20h8" stroke="#C6F24E" stroke-width="4" stroke-linecap="round"/></svg></span>
        <span style="font-size:32px;font-weight:500">Garage Nine</span><span class="pill" style="margin-left:auto">Logo replaced</span></div>
    </div>
  </div>
  <div class="abs m" style="left:100px;bottom:66px;font-size:18px;color:#8a8d93">Garage Nine is a fictional sample shop. &nbsp;·&nbsp; perkz.fun/studio</div>`)],
"post-tests": [1600, 900, page("lime", `
  <div style="color:var(--ink);opacity:.10">${guilloche("perkz-tests", 30)}</div>
  <div class="abs brand" style="left:100px;top:84px">${mark("#0A0B0D", "#C6F24E", 46)} perkz</div>
  <div class="abs eb" style="right:100px;top:96px">Open source · github.com/successaje/perkz</div>
  <div class="abs" style="left:100px;top:220px;max-width:680px">
    <div class="d" style="font-size:92px;line-height:1.02">Checked on <span class="i">every</span> push.</div>
    <div style="font-size:30px;line-height:1.42;margin-top:36px">Lint, type checks and tests run before anything reaches the live site.</div>
    <div style="font-size:26px;line-height:1.42;margin-top:26px;opacity:.75">Including the check that stops anyone linking their perk to someone else's onchain registration.</div>
  </div>
  <div class="abs m" style="right:100px;top:210px;width:640px;background:var(--ink);color:var(--paper);border-radius:32px;padding:46px 50px;font-size:23px;line-height:2.05">
    <div style="color:#8a8d93">$ pnpm --filter web test</div>
    <div><span style="color:var(--lime)">✓</span> rule converts to onchain units</div>
    <div><span style="color:var(--lime)">✓</span> accepts the issuer's own perk</div>
    <div><span style="color:var(--lime)">✓</span> refuses another issuer's perk</div>
    <div><span style="color:var(--lime)">✓</span> refuses a different stock</div>
    <div><span style="color:var(--lime)">✓</span> refuses a different rule</div>
    <div style="color:#8a8d93">…</div>
    <div style="margin-top:10px;border-top:1.5px solid #2a2c31;padding-top:16px">tests <span style="color:var(--lime)">25</span> &nbsp; pass <span style="color:var(--lime)">25</span> &nbsp; fail 0</div>
  </div>
  <div class="abs m" style="left:100px;bottom:66px;font-size:20px">25 tests as of 22 Dec 2026 · perkz.fun</div>`)],
"post-offchain": [1600, 900, page("paper", `
  <div style="color:var(--ink);opacity:.06">${guilloche("perkz-offchain", 30)}</div>
  <div class="abs brand" style="left:100px;top:84px">${mark("#0A0B0D", "#FAFAF8", 46)} perkz</div>
  <div class="abs eb" style="right:100px;top:96px;color:#6b6e75">Shareholder perks are an old idea</div>
  <div class="abs" style="left:100px;top:180px"><div style="font-size:30px;color:#6b6e75;margin-bottom:2px">About</div><div class="d" style="font-size:190px">1,600</div>
    <div style="font-size:38px;margin-top:10px;max-width:760px;line-height:1.25">listed companies in Japan thank their shareholders with perks. About 40% of the market.</div></div>
  <div class="abs" style="left:100px;top:590px;display:flex;gap:28px">
    <div style="background:#fff;border:1.5px solid rgba(10,11,13,.12);border-radius:28px;padding:30px 36px;width:440px"><div class="m" style="font-size:15px;letter-spacing:.14em;color:#6b6e75">ELSEWHERE IT FADED</div><div style="font-size:26px;margin-top:12px;line-height:1.32">Shares moved into brokers' accounts. Companies lost sight of their holders.</div></div>
    <div style="background:var(--lime);border-radius:28px;padding:30px 36px;width:440px"><div class="m" style="font-size:15px;letter-spacing:.14em;opacity:.65">ONCHAIN</div><div style="font-size:26px;margin-top:12px;line-height:1.32">Proving you hold is one free signature. So anyone can say thanks.</div></div>
  </div>
  <div class="abs" style="right:100px;top:250px;width:440px"><div class="i" style="font-size:60px;line-height:1.08">The perk was never the problem. Proof was.</div></div>
  <div class="abs m" style="left:100px;bottom:56px;font-size:17px;color:#8a8d93">March 2025 counts: 1,580 (Nomura IR), 1,649 (Nikkei). Sources in the README. Not investment advice.</div>`)],
};
const list = [];
for (const [name, [w, h, html]] of Object.entries(files)) { writeFileSync(`${out}/${name}.html`, html); list.push(`${name} ${w} ${h}`); }
console.log(list.join("\n"));
