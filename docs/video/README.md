# Launch film

`perkz-launch.mp4` is a 91-second animated product film, 1920×1080 at 30 frames a second, no sound.

Everything inside the Mac and the phones is a real picture of the live site, taken by `capture.mjs`.
Nothing on screen is mocked up, apart from the agent's terminal, which shows the real request in
shortened form.

| Time | Scene |
|---|---|
| 0:00 | Logo |
| 0:06 | Why: owners go unrecognised; the numbers read from Base |
| 0:18 | Own the stock. Get the perks. |
| 0:25 | The site on a Mac: landing page, pass, perks, redeeming, what the shop sees |
| 0:53 | Two phones: the holder shows a code, staff scan it, Valid |
| 1:06 | For shops (create a perk) and for AI agents (draft, then approve) |
| 1:18 | Built on Base: the registry contract |
| 1:25 | Close |

## Rebuild it

Needs Node 22 or newer, Google Chrome and ffmpeg. No packages to install.

```bash
node capture.mjs          # fresh pictures of the live site into shots/
node render.mjs perkz-launch.mp4
```

Open `film.html` in a browser to watch it play without rendering. Space pauses, the arrow keys step
a second at a time, and `film.html?t=53` starts at 53 seconds. All timings are in the script at the
bottom of that file.

## Notes

- The numbers (236 stocks, 18,635 NVIDIA wallets, 4,181 qualifying) were read from Base on
  10 Dec 2026. If you capture again, update the second scene to match what the site shows.
- Garage Nine is a sample issuer and the pass shown is the sample pass. The closing frame says so.
- The Base logo is Base's own file, shown unaltered: it only fades, scales and moves.
