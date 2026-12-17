// Build the website and social graphics from the supplied LXI art. Run npm run render in brand/.
const { Resvg } = require("@resvg/resvg-js");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const BRAND = path.join(ROOT, "public", "brand");
const FONTS = ["Anton-Regular.ttf", "BarlowCondensed-Bold.ttf", "BarlowCondensed-SemiBold.ttf"].map((f) => path.join(__dirname, "fonts", f));
const C = {
  ink: "#04151e",
  teal: "#36dccb",
  orange: "#ff8745",
  amber: "#ffca56",
  chalk: "#f6fbfa",
};

const asset = (name) => "data:image/png;base64," + fs.readFileSync(path.join(BRAND, name)).toString("base64");
const logo = asset("lxi-logo.png");
const stadium = asset("lxi-stadium.png");

const svg = (w, h, contents) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${contents}</svg>`;

// Keep the supplied artwork intact. Clip the white canvas and both openings in the
// numerals in the 400 × 400 source coordinate system for use against dark backgrounds.
function badge() {
  return svg(320, 320, `
    <defs>
      <clipPath id="mark">
        <path clip-rule="evenodd" d="
          M40 325.5 V315 L42 314 V299 H46 V161 H168.5 L192 185 L198.5 160
          Q183 160 180 147 C172 111 199 75 233 75 Q262 75 262.5 100
          Q264 137 231 155 L234 184 L255 161 H353.5 V299 H358 V314 L360 315 V325.5 Z
          M100 161 L164 229 L140 254 H100 Z
          M300 187 V270 L259 229 Z"/>
      </clipPath>
    </defs>
    <g transform="translate(-40 -40)">
      <image clip-path="url(#mark)" width="400" height="400" xlink:href="${logo}"/>
    </g>`);
}

// Leave clearance for the bottom corners of the wordmark when a platform crops to a circle.
function pfp() {
  return svg(400, 400, `
    <rect width="400" height="400" fill="white"/>
    <image x="10" y="10" width="380" height="380" xlink:href="${logo}"/>`);
}

const banner = () => svg(1500, 500,
  `<image width="1500" height="500" preserveAspectRatio="xMidYMid slice" xlink:href="${stadium}"/>`);

const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const headline = (x, y, size, text, fill, anchor = "start") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Anton" font-size="${size}" fill="${fill}">${esc(text)}</text>`;

const label = (x, y, size, text, fill = C.chalk, anchor = "start", opacity = 1) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Barlow Condensed" font-weight="700" font-size="${size}" letter-spacing="${size * 0.18}" fill="${fill}" opacity="${opacity}">${esc(text)}</text>`;

const stripe = (y) => `
  <defs>
    <linearGradient id="sunset">
      <stop stop-color="${C.amber}"/><stop offset="0.27" stop-color="${C.orange}"/>
      <stop offset="0.72" stop-color="${C.teal}"/><stop offset="1" stop-color="#047a8f"/>
    </linearGradient>
  </defs>
  <rect y="${y}" width="1200" height="6" fill="url(#sunset)"/>`;

// Keep the full 3:1 composition above the project information for link previews.
function og() {
  return svg(1200, 630, `
    <rect width="1200" height="630" fill="${C.ink}"/>
    <image width="1200" height="400" preserveAspectRatio="xMidYMid slice" xlink:href="${stadium}"/>
    ${stripe(400)}
    ${headline(56, 534, 106, "$SUPERBOWL", C.chalk)}
    ${label(60, 590, 26, "INDEPENDENT FAN COIN  ·  PUMP.FUN", C.teal)}
    ${label(1144, 478, 26, "SOFI STADIUM", C.amber, "end")}
    ${headline(1144, 559, 68, "FEB 14, 2027", C.chalk, "end")}`);
}

// Position the banner's centre mark on the right, leaving the left clear for post copy.
function postBackground(width) {
  const h = width * 427 / 1280;
  return `
    <defs>
      <linearGradient id="left">
        <stop offset="0.42" stop-color="${C.ink}"/>
        <stop offset="0.67" stop-color="${C.ink}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="bottom" x2="0" y2="1">
        <stop offset="0.76" stop-color="${C.ink}" stop-opacity="0"/>
        <stop offset="1" stop-color="${C.ink}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="675" fill="${C.ink}"/>
    <image x="${975 - width / 2}" width="${width}" height="${h}" xlink:href="${stadium}"/>
    <rect width="1200" height="${h}" fill="url(#left)"/>
    <rect width="1200" height="${h + 1}" fill="url(#bottom)"/>
    ${stripe(669)}`;
}

function render(source, file, width) {
  const r = new Resvg(source, {
    font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: "Barlow Condensed" },
    fitTo: { mode: "width", value: width },
  });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, r.render().asPng());
}

async function main() {
  const out = [];
  const put = (source, file, width) => {
    render(source, file, width);
    out.push(path.relative(ROOT, file));
  };
  for (const w of [1024, 400]) put(pfp(), path.join(BRAND, `superbowl-pfp-${w}.png`), w);
  for (const w of [1500, 1200, 600]) put(banner(), path.join(BRAND, `superbowl-banner-${w}x${w / 3}.png`), w);
  put(badge(), path.join(BRAND, "badge.png"), 512);
  put(badge(), path.join(BRAND, "badge-160.png"), 160);
  put(og(), path.join(ROOT, "public", "og.png"), 1200);
  put(badge(), path.join(ROOT, "src", "app", "icon.png"), 512);
  put(pfp(), path.join(ROOT, "src", "app", "apple-icon.png"), 180);
  const small = [16, 32, 48].map((w) => new Resvg(badge(), { fitTo: { mode: "width", value: w } }).render().asPng());
  const toIco = require("png-to-ico");
  fs.writeFileSync(path.join(ROOT, "src", "app", "favicon.ico"), await toIco(small));
  out.push("src/app/favicon.ico");
  console.log(out.join("\n"));
}

if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });

module.exports = { C, esc, svg, postBackground, headline, label, render };
