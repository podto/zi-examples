export interface ConnectionRow {
  id: number;
  appIcon: "chrome" | "mihomo" | "hearth" | "system" | "zi";
  process: string;
  host: string;
  service: string;
  port: number;
  protocol: "TCP" | "UDP";
  state: "已连接" | "已关闭";
  latencyMs: number;
  downBps: number;
  upBps: number;
  rxBytes: number;
  txBytes: number;
}

export interface ProcessRow {
  pid: number;
  appIcon: "chrome" | "mihomo" | "hearth" | "system" | "zi";
  name: string;
  user: string;
  cpuPct: number;
  memMB: number;
  threads: number;
  state: string;
}

export interface CleanupItem {
  id: string;
  name: string;
  path: string;
  sizeMB: number;
  cleaned: boolean;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 100) return `${kb.toFixed(kb < 10 ? 2 : 1)} KB`;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 100) return `${mb.toFixed(2)} MB`;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function formatRate(bps: number): string {
  if (bps <= 0) return "0";
  if (bps < 1024) return `${Math.round(bps)} B/s`;
  const kb = bps / 1024;
  if (kb < 100) return `${kb.toFixed(1)} KB/s`;
  if (kb < 1024) return `${Math.round(kb)} KB/s`;
  return `${(kb / 1024).toFixed(2)} MB/s`;
}

export function formatLatency(ms: number): string {
  return `${Math.round(ms)} ms`;
}

const KB = 1024;
const MB = 1024 * 1024;

// Top 28 rows match the reference screenshot verbatim; remaining 33 fill out all 61 open connections.
const SEED_ROWS: Omit<ConnectionRow, "id">[] = [
  { appIcon: "chrome", process: "Google Chrome", host: "171.43.251.75", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 18, downBps: 0, upBps: 0, rxBytes: 6.88 * MB, txBytes: 4.82 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "209.209.51.178", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 54, downBps: 0, upBps: 0, rxBytes: 4.20 * MB, txBytes: 238 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "118.253.174.60", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 28, downBps: 0, upBps: 0, rxBytes: 4.38 * MB, txBytes: 5.01 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "95.169.16.210.16cloud.net", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 173, downBps: 0, upBps: 0, rxBytes: 3.27 * MB, txBytes: 24.5 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "118.253.185.148", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 21, downBps: 0, upBps: 0, rxBytes: 2.57 * MB, txBytes: 19.3 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 215, downBps: 0, upBps: 0, rxBytes: 30.8 * KB, txBytes: 1.81 * MB },
  { appIcon: "chrome", process: "Google Chrome", host: "171.43.251.75", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 77, downBps: 0, upBps: 0, rxBytes: 1.44 * MB, txBytes: 4.78 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "161.36.210.222.broad.hz.zj", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 34, downBps: 13.4 * KB, upBps: 0, rxBytes: 1.41 * MB, txBytes: 3.45 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "171.43.251.75", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 27, downBps: 0, upBps: 0, rxBytes: 1.37 * MB, txBytes: 6.20 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 171, downBps: 0, upBps: 0, rxBytes: 1.04 * MB, txBytes: 48.3 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "209.209.51.178", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 53, downBps: 0, upBps: 0, rxBytes: 791 * KB, txBytes: 280 * KB },
  { appIcon: "hearth", process: "Hearth", host: "1.12.12.12", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 37, downBps: 0, upBps: 0, rxBytes: 591 * KB, txBytes: 164 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "118.253.185.146", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 17, downBps: 0, upBps: 0, rxBytes: 487 * KB, txBytes: 126 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 178, downBps: 0, upBps: 0, rxBytes: 208 * KB, txBytes: 127 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "175.6.41.151", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 20, downBps: 106, upBps: 0, rxBytes: 150 * KB, txBytes: 136 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 169, downBps: 0, upBps: 0, rxBytes: 30.8 * KB, txBytes: 228 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 182, downBps: 0, upBps: 0, rxBytes: 76.2 * KB, txBytes: 162 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 181, downBps: 0, upBps: 0, rxBytes: 205 * KB, txBytes: 4.90 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "95.169.16.210.16cloud.net", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 173, downBps: 0, upBps: 0, rxBytes: 75.7 * KB, txBytes: 18.6 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "209.209.51.178", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 40, downBps: 0, upBps: 0, rxBytes: 8.87 * KB, txBytes: 56.4 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "175.12.126.64", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 14, downBps: 0, upBps: 0, rxBytes: 18.6 * KB, txBytes: 45.7 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "175.6.41.151", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 15, downBps: 106, upBps: 0, rxBytes: 48.7 * KB, txBytes: 8.07 * KB },
  { appIcon: "chrome", process: "Google Chrome", host: "14.152.91.166", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 28, downBps: 0, upBps: 0, rxBytes: 18.9 * KB, txBytes: 29.6 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 188, downBps: 0, upBps: 0, rxBytes: 15.8 * KB, txBytes: 29.3 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 200, downBps: 0, upBps: 0, rxBytes: 20.1 * KB, txBytes: 9.83 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "95.169.16.210.16cloud.net", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 186, downBps: 0, upBps: 0, rxBytes: 13.0 * KB, txBytes: 16.8 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 191, downBps: 0, upBps: 0, rxBytes: 13.4 * KB, txBytes: 14.7 * KB },
  { appIcon: "mihomo", process: "mihomo", host: "kitten.anibase.store", service: "HTTPS", port: 443, protocol: "TCP", state: "已连接", latencyMs: 184, downBps: 0, upBps: 0, rxBytes: 13.1 * KB, txBytes: 10.7 * KB },
];

const EXTRA_HOSTS = [
  "edge.cloudflare.net",
  "api.github.com",
  "142.250.190.78",
  "104.21.48.209",
  "172.64.155.209",
  "registry.npmjs.org",
  "gateway.icloud.com",
  "push.apple.com",
  "209.209.51.178",
  "kitten.anibase.store",
  "171.43.251.75",
];

export function createInitialConnections(): ConnectionRow[] {
  const rows: ConnectionRow[] = SEED_ROWS.map((r, i) => ({ id: i + 1, ...r }));
  for (let i = rows.length; i < 61; i++) {
    const mod = i % 3;
    const appIcon = mod === 0 ? "mihomo" : mod === 1 ? "chrome" : "hearth";
    const process = mod === 0 ? "mihomo" : mod === 1 ? "Google Chrome" : "Hearth";
    rows.push({
      id: i + 1,
      appIcon,
      process,
      host: EXTRA_HOSTS[i % EXTRA_HOSTS.length],
      service: i % 9 === 0 ? "DNS" : "HTTPS",
      port: i % 9 === 0 ? 53 : 443,
      protocol: i % 9 === 0 ? "UDP" : "TCP",
      state: "已连接",
      latencyMs: 16 + ((i * 29) % 190),
      downBps: i % 11 === 0 ? 2.4 * KB : 0,
      upBps: i % 17 === 0 ? 480 : 0,
      rxBytes: (12.4 - (i - 28) * 0.25) * KB,
      txBytes: (9.2 - (i - 28) * 0.18) * KB,
    });
  }
  return rows;
}

export const INITIAL_PROCESSES: ProcessRow[] = [
  { pid: 412, appIcon: "chrome", name: "Google Chrome", user: "millken", cpuPct: 4.8, memMB: 1420, threads: 46, state: "运行中" },
  { pid: 1089, appIcon: "mihomo", name: "mihomo", user: "root", cpuPct: 1.9, memMB: 184, threads: 18, state: "运行中" },
  { pid: 1824, appIcon: "hearth", name: "Hearth", user: "millken", cpuPct: 1.4, memMB: 212, threads: 14, state: "运行中" },
  { pid: 145, appIcon: "system", name: "WindowServer", user: "_windowserver", cpuPct: 2.3, memMB: 486, threads: 22, state: "运行中" },
  { pid: 2910, appIcon: "zi", name: "Pulse (zi)", user: "millken", cpuPct: 0.6, memMB: 42, threads: 6, state: "运行中" },
  { pid: 0, appIcon: "system", name: "kernel_task", user: "root", cpuPct: 1.2, memMB: 1120, threads: 268, state: "运行中" },
  { pid: 448, appIcon: "chrome", name: "Google Chrome Helper (Renderer)", user: "millken", cpuPct: 2.1, memMB: 690, threads: 24, state: "运行中" },
  { pid: 452, appIcon: "chrome", name: "Google Chrome Helper (GPU)", user: "millken", cpuPct: 1.1, memMB: 318, threads: 16, state: "运行中" },
  { pid: 312, appIcon: "system", name: "mds_stores", user: "root", cpuPct: 0.4, memMB: 248, threads: 9, state: "休眠" },
  { pid: 891, appIcon: "system", name: "Finder", user: "millken", cpuPct: 0.2, memMB: 164, threads: 11, state: "休眠" },
  { pid: 1204, appIcon: "system", name: "CoreAudio", user: "_coreaudiod", cpuPct: 0.3, memMB: 68, threads: 12, state: "休眠" },
  { pid: 2401, appIcon: "system", name: "cloudd", user: "millken", cpuPct: 0.1, memMB: 96, threads: 8, state: "休眠" },
];

export const INITIAL_CLEANUP: CleanupItem[] = [
  { id: "sys-cache", name: "系统与用户应用缓存", path: "~/Library/Caches", sizeMB: 2480, cleaned: false },
  { id: "xcode-derived", name: "构建中间产物缓存", path: "~/.zig-cache & DerivedData", sizeMB: 1840, cleaned: false },
  { id: "logs", name: "系统诊断与崩溃日志", path: "~/Library/Logs", sizeMB: 312, cleaned: false },
  { id: "trash", name: "废纸篓临时文件", path: "~/.Trash", sizeMB: 645, cleaned: false },
];

export const INSTALLED_APPS = [
  { name: "Google Chrome", version: "131.0.6778.109", size: "412 MB", arch: "Apple Silicon", icon: "chrome" as const },
  { name: "Hearth", version: "0.9.4", size: "38 MB", arch: "Apple Silicon", icon: "hearth" as const },
  { name: "mihomo", version: "1.19.0", size: "24 MB", arch: "Apple Silicon", icon: "mihomo" as const },
  { name: "Pulse", version: "1.0.0", size: "12 MB", arch: "Apple Silicon", icon: "zi" as const },
];
