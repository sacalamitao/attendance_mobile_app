import fs from "fs";
import path from "path";
import { PNG } from "pngjs";

const OUT_DIR = path.resolve("assets/event-backgrounds");
const WIDTH = 960;
const HEIGHT = 1200;

const THEMES = [
  { skyTop: "#8EC5FF", skyBottom: "#FFF4D8", sun: "#FFD166", roof: "#7C3F2E", wall: "#FAF6EF", accent: "#D97706", grass: "#76C893" },
  { skyTop: "#8FB3FF", skyBottom: "#F4F7FF", sun: "#FDE68A", roof: "#6B4F3A", wall: "#FFF9F0", accent: "#2563EB", grass: "#8DD3A5" },
  { skyTop: "#79C2B7", skyBottom: "#F2FFF8", sun: "#FDE68A", roof: "#8B5E3C", wall: "#FFFDF7", accent: "#0F766E", grass: "#7AD3A0" },
  { skyTop: "#FFB59F", skyBottom: "#FFF6F1", sun: "#FFD166", roof: "#8C4A3B", wall: "#FFF9F3", accent: "#EA580C", grass: "#8ACB88" },
  { skyTop: "#BBA7FF", skyBottom: "#F7F1FF", sun: "#FFD6A5", roof: "#5B3C72", wall: "#FBF8FF", accent: "#7C3AED", grass: "#95D5B2" },
  { skyTop: "#7DB7FF", skyBottom: "#EAF3FF", sun: "#FDE68A", roof: "#6D5A4A", wall: "#FDFBF7", accent: "#1D4ED8", grass: "#7FC8A9" },
  { skyTop: "#FFD08A", skyBottom: "#FFF9E8", sun: "#FFB703", roof: "#7A4E2D", wall: "#FFFDF8", accent: "#D97706", grass: "#9ED39D" },
  { skyTop: "#80DFC8", skyBottom: "#F0FFFB", sun: "#FDE68A", roof: "#5D4037", wall: "#FFFCF7", accent: "#10B981", grass: "#7DD3A8" },
  { skyTop: "#F48FB1", skyBottom: "#FFF4FA", sun: "#FFD6A5", roof: "#7E3E63", wall: "#FFF9FD", accent: "#DB2777", grass: "#8FD3A8" },
  { skyTop: "#9AA9FF", skyBottom: "#EEF3FF", sun: "#FFF1B8", roof: "#384E7A", wall: "#FCFDFF", accent: "#4F46E5", grass: "#89D3B5" },
];

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function blend(a, b, t) {
  return {
    r: Math.round(lerp(a.r, b.r, t)),
    g: Math.round(lerp(a.g, b.g, t)),
    b: Math.round(lerp(a.b, b.b, t)),
  };
}

function setPixel(png, x, y, color, alpha = 1) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const idx = (png.width * y + x) << 2;
  png.data[idx] = Math.round(lerp(png.data[idx], color.r, alpha));
  png.data[idx + 1] = Math.round(lerp(png.data[idx + 1], color.g, alpha));
  png.data[idx + 2] = Math.round(lerp(png.data[idx + 2], color.b, alpha));
  png.data[idx + 3] = 255;
}

function fillRect(png, x, y, w, h, color, alpha = 1) {
  const startX = clamp(Math.floor(x), 0, png.width);
  const startY = clamp(Math.floor(y), 0, png.height);
  const endX = clamp(Math.ceil(x + w), 0, png.width);
  const endY = clamp(Math.ceil(y + h), 0, png.height);

  for (let py = startY; py < endY; py += 1) {
    for (let px = startX; px < endX; px += 1) {
      setPixel(png, px, py, color, alpha);
    }
  }
}

function drawLine(png, x1, y1, x2, y2, color, thickness = 1, alpha = 1) {
  const distance = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
  for (let i = 0; i <= distance; i += 1) {
    const t = distance === 0 ? 0 : i / distance;
    const x = Math.round(lerp(x1, x2, t));
    const y = Math.round(lerp(y1, y2, t));
    fillRect(png, x - thickness / 2, y - thickness / 2, thickness, thickness, color, alpha);
  }
}

function fillCircle(png, cx, cy, radius, color, alpha = 1) {
  const minX = clamp(Math.floor(cx - radius), 0, png.width - 1);
  const maxX = clamp(Math.ceil(cx + radius), 0, png.width - 1);
  const minY = clamp(Math.floor(cy - radius), 0, png.height - 1);
  const maxY = clamp(Math.ceil(cy + radius), 0, png.height - 1);

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= radius * radius) {
        setPixel(png, x, y, color, alpha);
      }
    }
  }
}

function fillTriangle(png, p1, p2, p3, color, alpha = 1) {
  const points = [p1, p2, p3].sort((a, b) => a.y - b.y);
  const [a, b, c] = points;
  const totalHeight = c.y - a.y;
  if (totalHeight <= 0) return;

  for (let y = Math.round(a.y); y <= Math.round(c.y); y += 1) {
    const isLowerHalf = y > b.y || b.y === a.y;
    const segmentHeight = isLowerHalf ? c.y - b.y : b.y - a.y;
    if (segmentHeight === 0) continue;

    const alphaA = (y - a.y) / totalHeight;
    const betaA = isLowerHalf ? (y - b.y) / segmentHeight : (y - a.y) / segmentHeight;

    const ax = lerp(a.x, c.x, alphaA);
    const bx = isLowerHalf ? lerp(b.x, c.x, betaA) : lerp(a.x, b.x, betaA);

    const startX = Math.round(Math.min(ax, bx));
    const endX = Math.round(Math.max(ax, bx));
    for (let x = startX; x <= endX; x += 1) {
      setPixel(png, x, y, color, alpha);
    }
  }
}

function overlayGradient(png, topColor, bottomColor) {
  for (let y = 0; y < png.height; y += 1) {
    const t = y / (png.height - 1);
    const rowColor = blend(topColor, bottomColor, t);

    for (let x = 0; x < png.width; x += 1) {
      const idx = (png.width * y + x) << 2;
      const vignette = 0.88 + 0.12 * (1 - Math.hypot((x - png.width / 2) / (png.width / 2), (y - png.height / 2) / (png.height / 2)));
      png.data[idx] = Math.round(rowColor.r * vignette);
      png.data[idx + 1] = Math.round(rowColor.g * vignette);
      png.data[idx + 2] = Math.round(rowColor.b * vignette);
      png.data[idx + 3] = 255;
    }
  }
}

function addCloud(png, x, y, scale, color, alpha = 0.55) {
  fillCircle(png, x, y, 48 * scale, color, alpha);
  fillCircle(png, x + 42 * scale, y - 8 * scale, 36 * scale, color, alpha);
  fillCircle(png, x + 76 * scale, y, 44 * scale, color, alpha);
  fillCircle(png, x + 24 * scale, y + 18 * scale, 38 * scale, color, alpha);
}

function addTrees(png, x, baseY, scale, theme) {
  const trunk = blend(hexToRgb("#6B4F3A"), hexToRgb(theme.roof), 0.15);
  const leaves = blend(hexToRgb(theme.grass), hexToRgb("#FFFFFF"), 0.15);
  fillRect(png, x + 10 * scale, baseY - 50 * scale, 16 * scale, 56 * scale, trunk, 0.95);
  fillCircle(png, x + 18 * scale, baseY - 72 * scale, 34 * scale, leaves, 0.9);
  fillCircle(png, x - 2 * scale, baseY - 48 * scale, 24 * scale, leaves, 0.9);
  fillCircle(png, x + 38 * scale, baseY - 50 * scale, 24 * scale, leaves, 0.9);
}

function addChurch(png, theme, variant) {
  const wall = hexToRgb(theme.wall);
  const roof = hexToRgb(theme.roof);
  const accent = hexToRgb(theme.accent);
  const skySun = hexToRgb(theme.sun);

  const groundY = 860;
  fillRect(png, 0, groundY, WIDTH, HEIGHT - groundY, blend(hexToRgb(theme.grass), hexToRgb("#ffffff"), 0.2), 1);

  // Hills
  fillCircle(png, 150, 930, 260, blend(hexToRgb(theme.grass), hexToRgb("#ffffff"), 0.18), 0.9);
  fillCircle(png, 860, 940, 300, blend(hexToRgb(theme.grass), hexToRgb("#ffffff"), 0.25), 0.85);
  fillCircle(png, 520, 980, 280, blend(hexToRgb(theme.grass), hexToRgb("#ffffff"), 0.32), 0.8);

  // Sun / glow
  fillCircle(png, 180 + variant * 36, 150 + (variant % 2) * 18, 72, skySun, 0.95);
  fillCircle(png, 180 + variant * 36, 150 + (variant % 2) * 18, 130, skySun, 0.16);

  // Clouds
  addCloud(png, 530, 175, 1.1, hexToRgb("#FFFFFF"), 0.72);
  addCloud(png, 690, 240, 0.9, hexToRgb("#FFFFFF"), 0.62);
  addCloud(png, 260, 250, 1.0, hexToRgb("#FFFFFF"), 0.55);

  // Trees / side scenery
  addTrees(png, 70, 860, 1.1, theme);
  addTrees(png, 790, 880, 1.0, theme);
  addTrees(png, 870, 830, 0.85, theme);

  // Church base
  const churchX = 270;
  const churchY = 470;
  const churchW = 420;
  const churchH = 330;
  fillRect(png, churchX, churchY + 70, churchW, churchH, wall, 1);

  // Roof
  fillTriangle(
    png,
    { x: churchX - 18, y: churchY + 86 },
    { x: churchX + churchW / 2, y: churchY - 32 },
    { x: churchX + churchW + 18, y: churchY + 86 },
    roof,
    0.98
  );

  // Side roof lines
  drawLine(png, churchX, churchY + 84, churchX + churchW, churchY + 84, blend(roof, hexToRgb("#000000"), 0.12), 8, 0.75);

  // Steeple
  const steepleCenter = churchX + churchW / 2;
  fillRect(png, steepleCenter - 26, churchY - 128, 52, 150, wall, 1);
  fillTriangle(
    png,
    { x: steepleCenter - 38, y: churchY - 134 },
    { x: steepleCenter, y: churchY - 230 },
    { x: steepleCenter + 38, y: churchY - 134 },
    roof,
    0.98
  );
  drawLine(png, steepleCenter, churchY - 265, steepleCenter, churchY - 220, accent, 6, 1);
  drawLine(png, steepleCenter - 18, churchY - 242, steepleCenter + 18, churchY - 242, accent, 6, 1);

  // Bell / window opening on tower
  fillRect(png, steepleCenter - 12, churchY - 86, 24, 34, accent, 0.38);
  fillRect(png, steepleCenter - 6, churchY - 78, 12, 18, hexToRgb("#FFFFFF"), 0.65);

  // Main windows
  const windowColor = blend(accent, hexToRgb("#FFFFFF"), 0.72);
  const windowGlow = blend(accent, hexToRgb("#FFFFFF"), 0.45);
  const windowYs = [churchY + 128, churchY + 186];
  const windowXs = [churchX + 72, churchX + 172, churchX + 272, churchX + 372];
  windowYs.forEach((wy) => {
    windowXs.forEach((wx) => {
      fillRect(png, wx, wy, 30, 54, windowColor, 0.88);
      drawLine(png, wx + 15, wy, wx + 15, wy + 54, windowGlow, 4, 0.82);
      drawLine(png, wx, wy + 27, wx + 30, wy + 27, windowGlow, 4, 0.82);
    });
  });

  // Center door
  fillRect(png, steepleCenter - 34, churchY + 232, 68, 170, blend(roof, hexToRgb("#FFFFFF"), 0.42), 0.92);
  fillCircle(png, steepleCenter, churchY + 246, 12, blend(accent, hexToRgb("#FFFFFF"), 0.4), 0.9);
  drawLine(png, steepleCenter - 12, churchY + 318, steepleCenter + 12, churchY + 318, accent, 4, 0.7);

  // Entry steps
  fillRect(png, steepleCenter - 66, churchY + 400, 132, 18, blend(roof, hexToRgb("#FFFFFF"), 0.6), 0.75);
  fillRect(png, steepleCenter - 86, churchY + 418, 172, 14, blend(roof, hexToRgb("#FFFFFF"), 0.68), 0.65);

  // Cross shadows / subtle architectural accents
  drawLine(png, churchX + 40, churchY + 84, churchX + 40, churchY + 400, blend(roof, hexToRgb("#000000"), 0.4), 3, 0.18);
  drawLine(png, churchX + churchW - 40, churchY + 84, churchX + churchW - 40, churchY + 400, blend(roof, hexToRgb("#000000"), 0.4), 3, 0.18);

  // Light rays for a photo-like feel
  const rayColor = blend(skySun, hexToRgb("#FFFFFF"), 0.25);
  for (let i = -3; i <= 4; i += 1) {
    drawLine(png, 180, 150, 440 + i * 34, 450 + i * 36, rayColor, 16, 0.08 + Math.abs(i) * 0.01);
  }

  // Foreground flowers
  for (let i = 0; i < 24; i += 1) {
    const fx = 40 + ((i * 67 + variant * 23) % 880);
    const fy = 860 + ((i * 19 + variant * 13) % 220);
    fillCircle(png, fx, fy, 5 + (i % 3), blend(hexToRgb("#FFFFFF"), accent, 0.5), 0.9);
  }
}

function generateScene(index, theme) {
  const png = new PNG({ width: WIDTH, height: HEIGHT });
  const skyTop = hexToRgb(theme.skyTop);
  const skyBottom = hexToRgb(theme.skyBottom);
  overlayGradient(png, skyTop, skyBottom);

  // Add warm atmospheric tint and subtle sun haze.
  fillCircle(png, 190 + index * 18, 140 + (index % 2) * 10, 130, hexToRgb(theme.sun), 0.28);
  fillCircle(png, 190 + index * 18, 140 + (index % 2) * 10, 240, hexToRgb("#FFFFFF"), 0.09);

  addChurch(png, theme, index);

  const outputPath = path.join(OUT_DIR, `event-bg-${String(index + 1).padStart(2, "0")}.png`);
  fs.writeFileSync(outputPath, PNG.sync.write(png));
  console.log(`wrote ${outputPath}`);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
THEMES.forEach((theme, index) => generateScene(index, theme));
