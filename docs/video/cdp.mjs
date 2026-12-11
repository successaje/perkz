// A very small Chrome DevTools client: enough to open a page, drive it and take pictures.
// No dependencies; needs Node 22+ (built-in WebSocket) and Google Chrome.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch({ width = 1440, height = 900, scale = 2, mobile = false, port = 9333, args = [] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "perkz-film-"));
  const proc = spawn(
    CHROME,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${dir}`,
      "--hide-scrollbars",
      "--no-first-run",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--autoplay-policy=no-user-gesture-required",
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      ...args,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let target;
  for (let i = 0; i < 80 && !target; i++) {
    await sleep(150);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = list.find((t) => t.type === "page");
    } catch {}
  }
  if (!target) throw new Error("Chrome did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => ((ws.onopen = res), (ws.onerror = rej)));
  let seq = 0;
  const waiting = new Map();
  const listeners = new Set();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) {
      const { res, rej } = waiting.get(msg.id);
      waiting.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
    } else for (const l of listeners) l(msg);
  };
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++seq;
      waiting.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  const page = {
    send,
    async viewport(w, h, s = scale, m = mobile) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: s, mobile: m });
      if (m) await send("Emulation.setTouchEmulationEnabled", { enabled: true });
    },
    async media(features) {
      await send("Emulation.setEmulatedMedia", {
        features: Object.entries(features).map(([name, value]) => ({ name, value })),
      });
    },
    async goto(url, wait = 1500) {
      const loaded = new Promise((res) => {
        const l = (m) => m.method === "Page.loadEventFired" && (listeners.delete(l), res());
        listeners.add(l);
      });
      await send("Page.navigate", { url });
      await Promise.race([loaded, sleep(20000)]);
      await sleep(wait);
    },
    async eval(expression) {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    /** Click the first visible button or link whose text matches. */
    async click(text, wait = 800) {
      const ok = await page.eval(`(() => {
        const want = ${JSON.stringify(text)}.toLowerCase();
        const els = [...document.querySelectorAll('button, a, [role=button], summary')];
        const el = els.find((e) => e.offsetParent !== null && e.textContent.trim().toLowerCase().includes(want));
        if (!el) return false; el.scrollIntoView({ block: 'center' }); el.click(); return true; })()`);
      if (!ok) throw new Error(`Nothing to click: ${text}`);
      await sleep(wait);
    },
    /** Where an element sits on the page, in CSS pixels. */
    box(selectorOrText) {
      return page.eval(`(() => {
        const q = ${JSON.stringify(selectorOrText)};
        let el = null; try { el = document.querySelector(q); } catch {}
        if (!el) el = [...document.querySelectorAll('button, a, h1, h2, h3, section, div')].reverse()
          .find((e) => e.offsetParent !== null && e.textContent.trim().toLowerCase().startsWith(q.toLowerCase()));
        if (!el) return null; const r = el.getBoundingClientRect();
        return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; })()`);
    },
    async shot(file, { full = false, quality = 90 } = {}) {
      const params = { format: file.endsWith(".png") ? "png" : "jpeg", quality, captureBeyondViewport: full };
      if (full) {
        const { cssContentSize: c } = await send("Page.getLayoutMetrics");
        params.clip = { x: 0, y: 0, width: c.width, height: c.height, scale: 1 };
      }
      const { data } = await send("Page.captureScreenshot", params);
      writeFileSync(file, Buffer.from(data, "base64"));
    },
    sleep,
    async close() {
      try { await send("Browser.close"); } catch {}
      proc.kill();
    },
  };
  await page.viewport(width, height);
  return page;
}
