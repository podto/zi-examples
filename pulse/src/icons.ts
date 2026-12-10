const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function toBase64(input: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    if (c < 0x80) {
      bytes.push(c);
    } else if (c < 0x800) {
      bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    } else {
      bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
  }
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[a >> 2];
    out += B64[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64[((b & 15) << 2) | (c >> 6)] : "=";
    out += i + 2 < bytes.length ? B64[c & 63] : "=";
  }
  return out;
}

export function svgUri(body: string, viewBox = "0 0 24 24"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
  return "data:image/svg+xml;base64," + toBase64(svg);
}

function strokeIcon(paths: string, color = "#ffffff", sw = 2): string {
  return svgUri(
    `<g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`,
  );
}

// Sidebar & toolbar glyphs (white glyphs rendered inside macOS colored rounded-square badges)
export const NAV_ICONS = {
  overview: strokeIcon(
    '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
  ),
  processes: strokeIcon(
    '<line x1="8" y1="6.5" x2="20" y2="6.5"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="8" y1="17.5" x2="20" y2="17.5"/><circle cx="4.5" cy="6.5" r="1" fill="#ffffff"/><circle cx="4.5" cy="12" r="1" fill="#ffffff"/><circle cx="4.5" cy="17.5" r="1" fill="#ffffff"/>',
  ),
  connections: strokeIcon(
    '<path d="M17 4l4 4-4 4"/><path d="M3 8h18"/><path d="M7 20l-4-4 4-4"/><path d="M21 16H3"/>',
  ),
  cpu: strokeIcon(
    '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  ),
  memory: strokeIcon(
    '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10v4M11 10v4M15 10v4M7 3v3M12 3v3M17 3v3M7 18v3M12 18v3M17 18v3"/>',
  ),
  gpu: strokeIcon(
    '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  ),
  disk: strokeIcon(
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><line x1="3" y1="14" x2="21" y2="14"/><circle cx="17" cy="16.5" r="1" fill="#ffffff"/>',
  ),
  network: strokeIcon(
    '<circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
  ),
  energy: svgUri(
    '<path d="M13.5 2L5 13h6l-1.5 9L19 11h-6l.5-9z" fill="#ffffff"/>',
  ),
  apps: strokeIcon(
    '<rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><rect x="14" y="14" width="6" height="6" rx="1.2"/>',
  ),
  cleanup: svgUri(
    '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" fill="#ffffff"/><circle cx="18.5" cy="17.5" r="1.5" fill="#ffffff"/>',
  ),
  about: strokeIcon(
    '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
  ),
};

export const CHROME_ICONS = {
  sidebarToggleLight: strokeIcon(
    '<rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="9" y1="4" x2="9" y2="20"/>',
    "#6E6E73",
    1.7,
  ),
  sidebarToggleDark: strokeIcon(
    '<rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="9" y1="4" x2="9" y2="20"/>',
    "#A1A1AA",
    1.7,
  ),
  pauseLight: svgUri(
    '<rect x="7" y="5.5" width="3.5" height="13" rx="1.2" fill="#3A3A3C"/><rect x="13.5" y="5.5" width="3.5" height="13" rx="1.2" fill="#3A3A3C"/>',
  ),
  pauseDark: svgUri(
    '<rect x="7" y="5.5" width="3.5" height="13" rx="1.2" fill="#E5E5EA"/><rect x="13.5" y="5.5" width="3.5" height="13" rx="1.2" fill="#E5E5EA"/>',
  ),
  playLight: svgUri('<path d="M8 5.5v13l11-6.5z" fill="#3A3A3C"/>'),
  playDark: svgUri('<path d="M8 5.5v13l11-6.5z" fill="#E5E5EA"/>'),
  settingsLight: strokeIcon(
    '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    "#6E6E73",
    1.7,
  ),
  settingsDark: strokeIcon(
    '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    "#A1A1AA",
    1.7,
  ),
};

// App icons used in the Connections & Processes tables
export const APP_ICONS: Record<string, string> = {
  chrome: svgUri(
    '<circle cx="12" cy="12" r="10" fill="#FBBC05"/>' +
      '<path d="M12 2a10 10 0 0 1 8.66 5H12a5 5 0 0 0-4.33 2.5L4.2 3.5A9.97 9.97 0 0 1 12 2z" fill="#EA4335"/>' +
      '<path d="M2 12a10 10 0 0 1 2.2-6.3l3.47 6A5 5 0 0 0 12 17l-3.46 6A10 10 0 0 1 2 12z" fill="#34A853"/>' +
      '<circle cx="12" cy="12" r="4.6" fill="#FFFFFF"/>' +
      '<circle cx="12" cy="12" r="3.5" fill="#4285F4"/>',
  ),
  mihomo: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1C1C1E"/>' +
      '<rect x="5" y="7" width="14" height="10" rx="2" fill="#2C2C2E"/>' +
      '<circle cx="8.5" cy="11.5" r="1.2" fill="#34C759"/>' +
      '<circle cx="12" cy="11.5" r="1.2" fill="#64D2FF"/>' +
      '<circle cx="15.5" cy="11.5" r="1.2" fill="#FFD60A"/>',
  ),
  hearth: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1E6EEB"/>' +
      '<path d="M12 5.5l5.5 2.4v4.4c0 3.3-2.3 5.7-5.5 6.8-3.2-1.1-5.5-3.5-5.5-6.8V7.9L12 5.5z" fill="#FFFFFF"/>' +
      '<circle cx="12" cy="12" r="2.2" fill="#1E6EEB"/>',
  ),
  system: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#636366"/>' +
      '<circle cx="12" cy="12" r="4.5" fill="none" stroke="#FFFFFF" stroke-width="2"/>',
  ),
  zi: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#007AFF"/>' +
      '<path d="M7 8h10l-7 8h7" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
};

// About This Mac illustration & section icons
export const ABOUT_ICONS = {
  macMini: svgUri(
    '<defs>' +
      '<linearGradient id="mmTop" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#D7D9DE"/>' +
      '<stop offset="100%" stop-color="#ECEEF2"/>' +
      '</linearGradient>' +
      '<linearGradient id="mmSide" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0%" stop-color="#B5B8BF"/>' +
      '<stop offset="12%" stop-color="#E4E6EB"/>' +
      '<stop offset="50%" stop-color="#F2F3F6"/>' +
      '<stop offset="88%" stop-color="#DFE2E7"/>' +
      '<stop offset="100%" stop-color="#AEB2B9"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<ellipse cx="60" cy="59" rx="48" ry="5.5" fill="#000000" fill-opacity="0.13"/>' +
      '<rect x="14" y="45" width="92" height="10" rx="5" fill="#2A2B2E"/>' +
      '<path d="M10 31 C10 25 14 22 20 22 L100 22 C106 22 110 25 110 31 L110 47 C110 51 106 53 101 53 L19 53 C14 53 10 51 10 47 Z" fill="url(#mmSide)" stroke="#C2C5CC" stroke-width="0.8"/>' +
      '<path d="M13 28 L22 15 C24 12.5 27 11.5 31 11.5 L89 11.5 C93 11.5 96 12.5 98 15 L107 28 C109 30.8 107.2 33 103.5 33 L16.5 33 C12.8 33 11 30.8 13 28 Z" fill="url(#mmTop)" stroke="#D0D3D9" stroke-width="0.7"/>' +
      '<ellipse cx="60" cy="22.5" rx="7.2" ry="3.2" fill="#242528"/>' +
      '<path d="M62 18.2 C63.2 17.5 64.5 17.5 65 18.4 C63.8 19.2 62.6 19.2 62 18.2 Z" fill="#242528"/>' +
      '<circle cx="96" cy="43" r="1.2" fill="#6E7075" fill-opacity="0.55"/>',
    "0 0 120 68",
  ),
  hardware: strokeIcon(
    '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    "#007AFF",
    1.8,
  ),
  software: strokeIcon(
    '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
    "#8E8E93",
    1.8,
  ),
  display: strokeIcon(
    '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
    "#0D9488",
    1.8,
  ),
  storage: strokeIcon(
    '<path d="M4 13l2.2-6.5A2 2 0 0 1 8.1 5h7.8a2 2 0 0 1 1.9 1.5L20 13"/><rect x="4" y="13" width="16" height="6" rx="2"/><circle cx="8" cy="16" r="0.8" fill="#D97706"/><circle cx="11" cy="16" r="0.8" fill="#D97706"/>',
    "#D97706",
    1.8,
  ),
  activity: strokeIcon(
    '<polyline points="3 12 7 12 9.5 6 14 18 16.5 12 21 12"/>',
    "#8E8E93",
    1.8,
  ),
};

export const CPU_APP_ICONS: Record<string, string> = {
  gear: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#E5E5EA"/>' +
      '<circle cx="12" cy="12" r="3" fill="none" stroke="#6E6E73" stroke-width="1.8"/>' +
      '<path d="M12 6.5v1.6M12 15.9v1.6M6.5 12h1.6M15.9 12h1.6M8.1 8.1l1.1 1.1M14.8 14.8l1.1 1.1M8.1 15.9l1.1-1.1M14.8 9.2l1.1-1.1" stroke="#6E6E73" stroke-width="1.6" stroke-linecap="round"/>',
  ),
  gemini: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#F2F2F7"/>' +
      '<path d="M12 4.5 C12.7 8.5 15.5 11.3 19.5 12 C15.5 12.7 12.7 15.5 12 19.5 C11.3 15.5 8.5 12.7 4.5 12 C8.5 11.3 11.3 8.5 12 4.5 Z" fill="#4285F4"/>' +
      '<path d="M12 4.5 C12.7 8.5 15.5 11.3 19.5 12 L12 12 Z" fill="#EA4335"/>' +
      '<path d="M12 12 L4.5 12 C8.5 12.7 11.3 15.5 12 19.5 Z" fill="#34A853"/>' +
      '<path d="M12 4.5 C11.3 8.5 8.5 11.3 4.5 12 L12 12 Z" fill="#FBBC05"/>',
  ),
  capture: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#E5E5EA"/>' +
      '<rect x="6" y="7.5" width="12" height="9" rx="1.8" fill="#FFFFFF" stroke="#6E6E73" stroke-width="1.4"/>' +
      '<circle cx="12" cy="12" r="2.2" fill="#3A3A3C"/>',
  ),
  chrome: APP_ICONS.chrome,
  pulse: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1C1C1E"/>' +
      '<path d="M5 14 L8 14 L10 8 L13 16 L15 11 L19 11" fill="none" stroke="#30D158" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  iterm: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1C1C1E"/>' +
      '<text x="5.5" y="14.5" font-family="monospace" font-size="8.5" font-weight="700" fill="#30D158">$_</text>',
  ),
  antigravity: svgUri(
    '<rect x="2" y="2" width="20" height="20" rx="5" fill="#EEF2FF"/>' +
      '<path d="M12 5.5 L17.5 18 L14.8 18 L12 11.5 L9.2 18 L6.5 18 Z" fill="#4F46E5"/>',
  ),
};

export interface CpuSample {
  sys: number; // 0..100
  user: number; // 0..100
}

export const CPU_CHART_COLS = 82;
export const CPU_CHART_STEP_X = 10;
export const CPU_CHART_STEP_Y = 9.5;
export const CPU_CHART_PAD = 6;
export const CPU_CHART_WIDTH = Math.round(CPU_CHART_PAD * 2 + (CPU_CHART_COLS - 1) * CPU_CHART_STEP_X);
export const CPU_CHART_HEIGHT = Math.round(CPU_CHART_PAD * 2 + 17 * CPU_CHART_STEP_Y);

export function cpuColsForWidth(w: number): number {
  const eff = w > 40 ? w : CPU_CHART_WIDTH;
  return Math.max(40, Math.min(240, Math.round((eff - CPU_CHART_PAD * 2) / CPU_CHART_STEP_X) + 1));
}

export function cpuStepX(w: number, cols: number): number {
  const eff = w > 40 ? w : CPU_CHART_WIDTH;
  return cols > 1 ? (eff - CPU_CHART_PAD * 2) / (cols - 1) : CPU_CHART_STEP_X;
}

export function drawCpuDotMatrix(
  ctx: {
    readonly width: number;
    setFillColor(r: number, g: number, b: number, a?: number): void;
    fillCircle(cx: number, cy: number, r: number): void;
  },
  samples: CpuSample[],
  dark: boolean,
  hoveredCol = -1,
): void {
  const cols = samples.length;
  if (cols === 0) return;
  const rows = 18;
  const r = 2.85;
  const stepX = cpuStepX(ctx.width, cols);
  const bgRgb: [number, number, number] = dark ? [100 / 255, 210 / 255, 1] : [0, 122 / 255, 1];
  const sysRgb: [number, number, number] = dark ? [1, 69 / 255, 58 / 255] : [1, 59 / 255, 48 / 255];
  const userRgb: [number, number, number] = dark ? [10 / 255, 132 / 255, 1] : [0, 122 / 255, 1];
  const hasHover = hoveredCol >= 0 && hoveredCol < cols;

  for (let c = 0; c < cols; c++) {
    const s = samples[c];
    const sysRows = Math.min(rows, Math.max(0, Math.round((s.sys / 100) * rows)));
    const totalRows = Math.min(rows, Math.max(sysRows, Math.round(((s.sys + s.user) / 100) * rows)));
    const cx = CPU_CHART_PAD + c * stepX;
    const isHov = hasHover && c === hoveredCol;
    const activeOp = isHov ? 1 : hasHover ? 0.34 : 0.88;
    const bgOp = isHov ? (dark ? 0.26 : 0.22) : hasHover ? (dark ? 0.12 : 0.11) : dark ? 0.16 : 0.13;

    const emptyCount = rows - totalRows;
    if (emptyCount > 0) {
      ctx.setFillColor(bgRgb[0], bgRgb[1], bgRgb[2], bgOp);
      for (let row = 0; row < emptyCount; row++) {
        ctx.fillCircle(cx, CPU_CHART_PAD + row * CPU_CHART_STEP_Y, r);
      }
    }
    const userCount = totalRows - sysRows;
    if (userCount > 0) {
      ctx.setFillColor(userRgb[0], userRgb[1], userRgb[2], activeOp);
      for (let row = emptyCount; row < rows - sysRows; row++) {
        ctx.fillCircle(cx, CPU_CHART_PAD + row * CPU_CHART_STEP_Y, r);
      }
    }
    if (sysRows > 0) {
      ctx.setFillColor(sysRgb[0], sysRgb[1], sysRgb[2], activeOp);
      for (let row = rows - sysRows; row < rows; row++) {
        ctx.fillCircle(cx, CPU_CHART_PAD + row * CPU_CHART_STEP_Y, r);
      }
    }
  }
}
