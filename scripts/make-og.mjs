import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public", { recursive: true });

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#11183f"/>
      <stop offset="0.55" stop-color="#2A2F7A"/>
      <stop offset="1" stop-color="#6B4FA8"/>
    </linearGradient>
    <radialGradient id="glow" cx="82%" cy="18%" r="55%">
      <stop offset="0" stop-color="#B05BE4" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#B05BE4" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <circle cx="1035" cy="315" r="210" fill="none" stroke="#C6F000" stroke-opacity="0.12" stroke-width="2"/>
  <circle cx="1035" cy="315" r="150" fill="none" stroke="#C6F000" stroke-opacity="0.18" stroke-width="2"/>
  <text x="82" y="245" fill="#FFFFFF" font-family="Orbitron, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="-2">Christo Varghese</text>
  <text x="84" y="318" fill="#C6F000" font-family="Orbitron, Arial, sans-serif" font-size="34" font-weight="700">AI/ML Engineer &amp; Full Stack Developer</text>
  <g font-family="Inter, Arial, sans-serif" font-size="23" font-weight="700">
    <rect x="84" y="390" width="150" height="54" rx="27" fill="#0A0F2C" stroke="#C6F000" stroke-opacity="0.45"/>
    <text x="159" y="425" fill="#FFFFFF" text-anchor="middle">Python</text>
    <rect x="250" y="390" width="150" height="54" rx="27" fill="#0A0F2C" stroke="#C6F000" stroke-opacity="0.45"/>
    <text x="325" y="425" fill="#FFFFFF" text-anchor="middle">React</text>
    <rect x="416" y="390" width="150" height="54" rx="27" fill="#0A0F2C" stroke="#C6F000" stroke-opacity="0.45"/>
    <text x="491" y="425" fill="#FFFFFF" text-anchor="middle">FastAPI</text>
    <rect x="582" y="390" width="166" height="54" rx="27" fill="#0A0F2C" stroke="#C6F000" stroke-opacity="0.45"/>
    <text x="665" y="425" fill="#FFFFFF" text-anchor="middle">XGBoost</text>
  </g>
  <rect x="82" y="548" width="300" height="4" rx="2" fill="#C6F000"/>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile("public/og-image.png");

const appleSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" rx="40" fill="#0A0F2C"/>
  <circle cx="90" cy="90" r="67" fill="none" stroke="#C6F000" stroke-width="8"/>
  <text x="90" y="116" text-anchor="middle" font-family="Arial, sans-serif" font-size="64" font-weight="900" fill="#C6F000">CV</text>
</svg>`;

await sharp(Buffer.from(appleSvg)).png().toFile("public/apple-touch-icon.png");
