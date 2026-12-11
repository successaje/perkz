// Renders film.html to an MP4, one frame at a time, so the motion is exact.
//   node render.mjs out.mp4            the whole film
//   node render.mjs sheet.jpg 3 12 27  still frames at those seconds, side by side
//   node render.mjs part.mp4 --from 25 --to 53 --port 9341
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { launch } from "./cdp.mjs";

const args = process.argv.slice(2);
const out = args[0];
const opt = (name, d) => (args.includes(name) ? +args[args.indexOf(name) + 1] : d);
const film = pathToFileURL(fileURLToPath(new URL("./film.html", import.meta.url))).href + "?render";
const page = await launch({ width: 1920, height: 1080, scale: 1, port: opt("--port", 9340), args: ["--allow-file-access-from-files"] });
await page.goto(film, 500);
await page.eval("window.ready");
const DUR = await page.eval("DUR"), FPS = await page.eval("FPS");
const frame = async (t, format = "jpeg") => {
  await page.eval(`seek(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  const { data } = await page.send("Page.captureScreenshot", { format, quality: 95 });
  return Buffer.from(data, "base64");
};

if (/\.jpe?g$/.test(out)) {
  const dir = mkdtempSync(join(tmpdir(), "sheet-"));
  const times = args.slice(1).map(Number);
  const files = [];
  for (const t of times) { const f = join(dir, `${t}.jpg`); writeFileSync(f, await frame(t)); files.push(f); }
  const cols = Math.min(3, files.length), rows = Math.ceil(files.length / cols);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-filter_complex",
    `${files.map((_, i) => `[${i}]scale=960:-1[v${i}]`).join(";")};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * 960}_${Math.floor(i / cols) * 540}`).join("|")}:fill=black`, out]);
  console.log("sheet", cols, "x", rows);
} else {
  const from = opt("--from", 0), to = opt("--to", DUR);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS);
  for (let n = n0; n < n1; n++) {
    const buf = await frame(n / FPS);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if ((n - n0) % 300 === 0) console.log(`${n - n0}/${n1 - n0}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log("wrote", out);
}
await page.close();
