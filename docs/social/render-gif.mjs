// Renders holiday.html to a looping GIF, one frame at a time.
//   node render-gif.mjs happy-holidays.gif          the GIF (960 px wide)
//   node render-gif.mjs sheet.jpg 0.5 1.4 2.2 3 4 5.7   still frames, side by side
// Needs Google Chrome and ffmpeg. Uses the small DevTools client from ../video.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { launch } from "../video/cdp.mjs";

const [out, ...rest] = process.argv.slice(2);
const src = pathToFileURL(fileURLToPath(new URL("./holiday.html", import.meta.url))).href + "?render";
const page = await launch({ width: 1200, height: 675, scale: 1, port: 9352 });
await page.goto(src, 500);
await page.eval("window.ready");
const DUR = await page.eval("DUR"), FPS = await page.eval("FPS");
const dir = mkdtempSync(join(tmpdir(), "holiday-"));
const frame = async (t, file) => {
  await page.eval(`seek(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  const { data } = await page.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(file, Buffer.from(data, "base64"));
  return file;
};
if (/\.jpe?g$/.test(out)) {
  const files = [];
  for (const t of rest.map(Number)) files.push(await frame(t, join(dir, `${t}.png`)));
  const cols = Math.min(3, files.length);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...files.flatMap((f) => ["-i", f]), "-filter_complex",
    `${files.map((_, i) => `[${i}]scale=800:450[v${i}]`).join(";")};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * 800}_${Math.floor(i / cols) * 450}`).join("|")}:fill=black`, out]);
} else {
  const n = Math.round(DUR * FPS);
  for (let i = 0; i < n; i++) await frame(i / FPS, join(dir, `f${String(i).padStart(4, "0")}.png`));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "f%04d.png"), "-filter_complex",
    "scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle", "-loop", "0", out]);
}
console.log("wrote", out);
await page.close();
