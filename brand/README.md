# $SUPERBOWL brand

The two source files in `public/brand/` are the 400 × 400 LXI logo (`lxi-logo.png`) and the
1280 × 427 stadium banner (`lxi-stadium.png`). Keep both originals in place. The badge uses an
SVG clipping path matched to the logo's edges and the two openings in the numerals. If the logo
changes, update the path in `badge()` in `render.js`.

The site's display fonts are Anton and Barlow Condensed, bundled in `fonts/` under the SIL Open
Font License. The project is independent of the NFL, its teams and its players.

## Regenerate website and profile assets

```bash
cd brand
npm ci
npm run render
```

| Output relative to the project root | Size in pixels | Use |
| --- | --- | --- |
| `public/brand/superbowl-pfp-1024.png`, `-400.png` | 1024, 400 square | Profile pictures with room for a circular crop |
| `public/brand/superbowl-banner-1500x500.png`, `-1200x400.png`, `-600x200.png` | 3:1 | X header and smaller banners |
| `public/brand/badge.png`, `badge-160.png` | 512, 160 square | Transparent logo and compact site logo |
| `public/og.png` | 1200 × 630 | Link preview |
| `src/app/icon.png`, `apple-icon.png`, `favicon.ico` | 512, 180, 16/32/48 | Browser and phone icons |

When the link preview changes, bump the image query version in `src/lib/og.ts` so social
platforms can fetch the new one.

## Generate X post graphics

Run these in `brand/`. Each writes a 1600 × 900 graphic and a matching text caption to `out/`.
The commands only generate files locally.

```bash
node xpost.js
node players.js
```

`xpost.js` reads the burn total, coins and holders from the site's stats API and market cap and
volume from DexScreener. It writes `x-post-burn.png` and `x-post-caption.txt`. Override any of
`burned`, `pct`, `mcap`, `vol`, `holders`, `coins`, `lead` or `kicker` with JSON.

```bash
node xpost.js '{"kicker":"THE BIG GAME IS SUNDAY","burned":"48.2M"}'
```

`players.js` reads the live player pairs and team colors from the site configuration and
DexScreener. It writes `x-post-players.png` and `x-post-players-caption.txt`.
