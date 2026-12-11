// Takes the pictures of the live site that the film puts inside its Mac and iPhone.
//   node capture.mjs            (writes ./shots and ./shots/boxes.json)
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { launch } from "./cdp.mjs";

const SITE = process.env.SITE || "https://perkz.fun";
const out = fileURLToPath(new URL("./shots/", import.meta.url));
mkdirSync(out, { recursive: true });
const boxes = {};
const only = process.argv[2];

const hookFetch = `window.__resp = []; (() => { const f = window.fetch; window.fetch = async (...a) => {
  const r = await f(...a); r.clone().text().then((t) => window.__resp.push([String(a[0]?.url || a[0]), t])).catch(() => {}); return r; }; })()`;
const findToken = `(() => { for (const [, t] of window.__resp) { try { const j = JSON.parse(t); const tok = j.passToken || j.token; if (typeof tok === 'string') return tok; } catch {} } return null; })()`;

async function flow(page, tag, w, h) {
  const shot = (name, o) => page.shot(`${out}${tag}-${name}.jpg`, o);
  const note = async (name, q) => (boxes[`${tag}-${name}`] = await page.box(q));
  await page.media({ "prefers-reduced-motion": "reduce", "prefers-color-scheme": "light" });

  // Landing
  await page.goto(`${SITE}/`, 2500);
  await shot("home");
  await shot("home-full", { full: true, quality: 86 });
  boxes[`${tag}-home-size`] = await page.eval(`({ w: innerWidth, h: document.documentElement.scrollHeight })`);
  for (const [k, q] of [["numbers", "[data-band], section:nth-of-type(2)"], ["try", "#try"], ["connect", "header button"]]) await note(`home-${k}`, q);

  // Sample pass
  await page.goto(`${SITE}/pass`, 1500);
  await shot("pass-empty");
  await note("pass-sample-btn", "Try a sample pass");
  await page.click("Try a sample pass", 2500);
  await shot("pass");
  await shot("pass-full", { full: true });

  // Directory
  await page.goto(`${SITE}/perks`, 2500);
  await shot("perks");
  await shot("perks-full", { full: true, quality: 86 });
  const slug = await page.eval(`[...document.querySelectorAll('a[href^="/perks/"]')].map(a => a.getAttribute('href')).find(h => /garage/.test(h))`);
  boxes[`${tag}-garage-card`] = await page.eval(`(() => { const a = [...document.querySelectorAll('a[href^="/perks/"]')].find(a => /garage/.test(a.getAttribute('href'))); if (!a) return null; const r = a.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; })()`);

  // A perk, before and after redeeming with the sample pass
  await page.goto(`${SITE}${slug}`, 2500);
  await page.eval(hookFetch);
  await shot("perk");
  await note("redeem-btn", "Redeem");
  await page.click("Redeem", 300);
  await shot("perk-checking");
  await page.sleep(6000);
  await page.eval(`window.scrollTo(0, 0)`);
  await page.sleep(400);
  await shot("perk-done");
  await shot("perk-done-full", { full: true });
  await note("staff-btn", "Show to staff");
  const token = await page.eval(findToken);
  try {
    await page.click("What the issuer sees", 900);
    await shot("perk-issuer-sees");
    await page.click("What the issuer sees", 400);
  } catch (e) { console.log(tag, "issuer-sees:", e.message); }
  try {
    await page.eval(`window.scrollTo(0, 0)`);
    await page.click("Show to staff", 1200);
    await shot("staff");
  } catch (e) { console.log(tag, "staff:", e.message); }

  // The staff side
  await page.goto(`${SITE}/scan`, 1500);
  await shot("scan-idle");
  if (token) {
    await page.goto("about:blank", 300);
    await page.goto(`${SITE}/scan#t=${token}`, 4000);
    await shot("scan-valid");
  } else console.log(tag, "no token found");

  if (tag === "d") {
    await page.goto(`${SITE}/studio/new`, 2500);
    await shot("studio");
    await shot("studio-full", { full: true });
    await page.goto(`${SITE}/developers`, 2000);
    await shot("developers");
    await page.goto(`${SITE}/demo/shop`, 2000);
    await shot("shop");
    if (process.env.DRAFT) {
      await page.goto(`${SITE}/studio/approve/${process.env.DRAFT}`, 2500);
      await shot("approve");
      await shot("approve-full", { full: true });
    }
  }
}

if (!only || only === "d") {
  const d = await launch({ width: 1440, height: 900, scale: 2, port: 9333 });
  try { await flow(d, "d", 1440, 900); } finally { await d.close(); }
}
if (!only || only === "m") {
  const m = await launch({ width: 390, height: 844, scale: 3, mobile: true, port: 9334 });
  try { await flow(m, "m", 390, 844); } finally { await m.close(); }
}
writeFileSync(`${out}boxes${only ? "-" + only : ""}.json`, JSON.stringify(boxes, null, 1));
console.log("done", Object.keys(boxes).length);
