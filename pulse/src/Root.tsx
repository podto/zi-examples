import { Box, Column, Control, For, Image, Match, Row, Scrollable, Show, Stack, Switch, Text } from "zi";
import {
  Badge,
  Button,
  Canvas2D,
  Card,
  DataTable,
  Dialog,
  LineChart,
  Meter,
  Progress,
  Ring,
  Search,
  Spacer,
  Switch as UiSwitch,
  setTheme,
  type DataTableColumn,
  type DataTableSortDir,
} from "zi/ui";
import darkTheme from "zi/ui/themes/dark";
import defaultTheme from "zi/ui/themes/default";
import {
  INITIAL_CLEANUP,
  INITIAL_PROCESSES,
  INSTALLED_APPS,
  createInitialConnections,
  formatBytes,
  formatLatency,
  formatRate,
  type CleanupItem,
  type ConnectionRow,
  type ProcessRow,
} from "./data.ts";
import {
  ABOUT_ICONS,
  APP_ICONS,
  CHROME_ICONS,
  CPU_APP_ICONS,
  CPU_CHART_HEIGHT,
  CPU_CHART_PAD,
  CPU_CHART_WIDTH,
  NAV_ICONS,
  cpuColsForWidth,
  cpuStepX,
  drawCpuDotMatrix,
  type CpuSample,
} from "./icons.ts";

export type NavId =
  | "overview"
  | "processes"
  | "connections"
  | "cpu"
  | "memory"
  | "gpu"
  | "disk"
  | "network"
  | "energy"
  | "apps"
  | "cleanup"
  | "about";

interface NavSpec {
  id: NavId;
  label: string;
  icon: string;
  badgeColor: string;
  group: "primary" | "hardware" | "system";
}

const NAV_ITEMS: NavSpec[] = [
  { id: "overview", label: "概览", icon: NAV_ICONS.overview, badgeColor: "#5E6268", group: "primary" },
  { id: "processes", label: "进程", icon: NAV_ICONS.processes, badgeColor: "#5E6268", group: "primary" },
  { id: "connections", label: "连接", icon: NAV_ICONS.connections, badgeColor: "#007AFF", group: "primary" },
  { id: "cpu", label: "CPU", icon: NAV_ICONS.cpu, badgeColor: "#0A84FF", group: "hardware" },
  { id: "memory", label: "内存", icon: NAV_ICONS.memory, badgeColor: "#30B955", group: "hardware" },
  { id: "gpu", label: "GPU", icon: NAV_ICONS.gpu, badgeColor: "#F43F5E", group: "hardware" },
  { id: "disk", label: "磁盘", icon: NAV_ICONS.disk, badgeColor: "#F59E0B", group: "hardware" },
  { id: "network", label: "网络", icon: NAV_ICONS.network, badgeColor: "#14B8A6", group: "hardware" },
  { id: "energy", label: "能耗", icon: NAV_ICONS.energy, badgeColor: "#EAB308", group: "hardware" },
  { id: "apps", label: "App", icon: NAV_ICONS.apps, badgeColor: "#6E7278", group: "system" },
  { id: "cleanup", label: "清理", icon: NAV_ICONS.cleanup, badgeColor: "#F59E0B", group: "system" },
  { id: "about", label: "关于本机", icon: NAV_ICONS.about, badgeColor: "#6E7278", group: "system" },
];

function truncateText(text: string, maxLen: number): string {
  return text.length > maxLen ? text.slice(0, maxLen - 1) + "…" : text;
}

function palette(dark: boolean) {
  return dark
    ? {
        sidebarBg: "#1E1E20",
        sidebarBorder: "#2E2E32",
        mainBg: "#141416",
        cardBg: "#1E1E22",
        pillBg: "#2A2A2E",
        pillHover: "#3A3A3F",
        navHover: "rgba(255,255,255,0.08)",
        headerBorder: "#2C2C30",
        colSep: "#27272B",
        textPrimary: "#F5F5F7",
        textSecondary: "#98989D",
        textMuted: "#8E8E93",
        accent: "#0A84FF",
      }
    : {
        sidebarBg: "#ECECED",
        sidebarBorder: "#DFDFE3",
        mainBg: "#FFFFFF",
        cardBg: "#F5F5F7",
        pillBg: "#F2F2F7",
        pillHover: "#E5E5EA",
        navHover: "rgba(0,0,0,0.06)",
        headerBorder: "#E5E5EA",
        colSep: "#ECECF0",
        textPrimary: "#1D1D1F",
        textSecondary: "#6E6E73",
        textMuted: "#8E8E93",
        accent: "#007AFF",
      };
}

function ReactiveIcon(props: { src: () => string; size: number }) {
  return <Image src={props.src} width={props.size} height={props.size} vector={true} />;
}

function ReactiveText(props: { text: () => string; style?: any }) {
  return <Text text={props.text} style={props.style} />;
}

export default function Root() {
  const isDark = zi.signal(false);
  const activeNav = zi.signal<NavId>("connections");
  const sidebarOpen = zi.signal(true);
  const paused = zi.signal(false);
  const query = zi.signal("");
  const settingsOpen = zi.signal(false);

  // Live telemetry state
  const connections = zi.signal<ConnectionRow[]>(createInitialConnections());
  const sortKey = zi.signal<string | null>("service");
  const sortDir = zi.signal<DataTableSortDir>("desc");
  const selectedRows = zi.signal<Set<ConnectionRow>>(new Set());

  const cpuPct = zi.signal(12);
  const memPct = zi.signal(83);
  const gpuPct = zi.signal(12);
  const diskKbs = zi.signal(733);
  const netKbs = zi.signal(25.6);
  const cpuHistory = zi.signal([10, 14, 11, 13, 18, 15, 12, 11, 13, 12, 10, 12]);
  const netHistory = zi.signal([14, 22, 18, 31, 24, 19, 28, 25, 21, 27, 24, 26]);
  const cleanupItems = zi.signal<CleanupItem[]>(INITIAL_CLEANUP.map((x) => ({ ...x })));

  zi.createEffect(() => {
    setTheme(isDark() ? darkTheme : defaultTheme);
  });

  // Gentle 1.5s live tick using zi.setTimeout (cleaned up on unmount)
  let tick = 0;
  let stopped = false;
  let timerId: any = null;
  const scheduleTick = () => {
    if (stopped || typeof zi.setTimeout !== "function") return;
    timerId = zi.setTimeout(() => {
      if (stopped) return;
      if (!paused()) {
        tick++;
        const nextCpu = Math.max(4, Math.min(48, 12 + Math.round(Math.sin(tick * 0.7) * 4)));
        const nextGpu = Math.max(5, Math.min(35, 12 + Math.round(Math.cos(tick * 0.5) * 3)));
        const nextDisk = Math.max(120, Math.round(733 + Math.sin(tick * 0.9) * 140));
        const nextNet = Math.max(4.2, Number((25.6 + Math.cos(tick * 0.8) * 6.4).toFixed(1)));
        cpuPct.set(nextCpu);
        gpuPct.set(nextGpu);
        diskKbs.set(nextDisk);
        netKbs.set(nextNet);
        cpuHistory.set([...cpuHistory.peek().slice(1), nextCpu]);
        netHistory.set([...netHistory.peek().slice(1), Math.round(nextNet)]);

        const prev = connections.peek();
        const updated = prev.map((r, idx) => {
          if (idx !== 7 && idx !== 14 && idx !== 21) return r;
          const jitter = Math.round(Math.sin(tick + idx) * 2);
          const burst =
            idx === 7
              ? Math.max(1200, Math.round(13.4 * 1024 + Math.sin(tick * 1.1) * 3200))
              : 106 + ((tick * 17) % 90);
          return {
            ...r,
            latencyMs: Math.max(8, r.latencyMs + jitter),
            downBps: burst,
            rxBytes: r.rxBytes + burst,
          };
        });
        connections.set(updated);
      }
      scheduleTick();
    }, 1500);
  };
  scheduleTick();
  zi.onCleanup(() => {
    stopped = true;
    if (timerId != null && typeof zi.clearTimeout === "function") {
      zi.clearTimeout(timerId);
    }
  });

  const openCount = () => connections().filter((r) => r.state === "已连接").length;
  const closedCount = () => connections().filter((r) => r.state === "已关闭").length;

  const sidebarMetric = (id: NavId): string => {
    switch (id) {
      case "processes":
        return "577";
      case "connections":
        return String(openCount());
      case "cpu":
        return `${cpuPct()}%`;
      case "memory":
        return `${memPct()}%`;
      case "gpu":
        return `${gpuPct()}%`;
      case "disk":
        return `${diskKbs()} KB/s`;
      case "network":
        return `${netKbs().toFixed(1)} KB/s`;
      default:
        return "";
    }
  };

  const filteredConnections = (): ConnectionRow[] => {
    const q = query().trim().toLowerCase();
    const list = connections();
    const filtered = !q
      ? list
      : list.filter(
          (r) =>
            r.process.toLowerCase().includes(q) ||
            r.host.toLowerCase().includes(q) ||
            r.service.toLowerCase().includes(q) ||
            String(r.port).includes(q) ||
            r.protocol.toLowerCase().includes(q),
        );

    const k = sortKey();
    const d = sortDir();
    if (!k || !d) return filtered;
    if (k === "service" && d === "desc") return filtered;

    const dir = d === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = (a as any)[k];
      const bv = (b as any)[k];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  };

  // --- Sidebar ---
  const renderNavRow = (item: NavSpec) => {
    const isActive = () => activeNav() === item.id;
    const badge = (
      <Box
        style={{
          width: 22,
          height: 22,
          radius: 6,
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Image src={item.icon} width={13} height={13} vector={true} />
      </Box>
    );

    const hasMetric =
      item.id === "processes" ||
      item.id === "connections" ||
      item.id === "cpu" ||
      item.id === "memory" ||
      item.id === "gpu" ||
      item.id === "disk" ||
      item.id === "network";

    const labelEl = <Text text={item.label} style={{ fontSize: 13 }} />;
    const metricEl = hasMetric ? <ReactiveText text={() => sidebarMetric(item.id)} style={{ fontSize: 12 }} /> : null;

    const rowCtrl = (
      <Control
        onClick={() => activeNav.set(item.id)}
        style={{
          height: 32,
          radius: 8,
          cursor: "pointer",
          padding: { left: 8, right: 10, top: 0, bottom: 0 },
        }}
      >
        <Row style={{ height: 32, alignItems: "center", gap: 9 }}>
          {badge}
          {labelEl}
          <Spacer />
          {metricEl}
        </Row>
      </Control>
    );

    zi.createEffect(() => {
      const p = palette(isDark());
      const active = isActive();
      zi.patchStyle(badge, {
        background: active ? "rgba(255,255,255,0.22)" : item.badgeColor,
      });
      zi.patchStyle(rowCtrl, {
        background: active ? p.accent : "transparent",
        hover: { background: active ? p.accent : p.navHover },
      });
      zi.patchStyle(labelEl, {
        fontWeight: active ? 600 : 400,
        color: active ? "#FFFFFF" : p.textPrimary,
      });
      if (metricEl) {
        zi.patchStyle(metricEl, {
          fontWeight: active ? 500 : 400,
          color: active ? "rgba(255,255,255,0.9)" : p.textMuted,
        });
      }
    });

    return rowCtrl;
  };

  const renderSectionHeader = (title: string) => {
    const lbl = <Text text={title} style={{ fontSize: 11, fontWeight: 600 }} />;
    zi.createEffect(() => zi.patchStyle(lbl, { color: palette(isDark()).textMuted }));
    return <Box style={{ padding: { left: 10, right: 8, top: 14, bottom: 4 } }}>{lbl}</Box>;
  };

  const insets = zi.platform.titlebarInsets;

  const sidebarToggleBtn = (
    <Control
      onClick={() => sidebarOpen.set(!sidebarOpen())}
      style={{
        width: 28,
        height: 28,
        radius: 6,
        cursor: "pointer",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ReactiveIcon
        src={() => (isDark() ? CHROME_ICONS.sidebarToggleDark : CHROME_ICONS.sidebarToggleLight)}
        size={17}
      />
    </Control>
  );

  const sidebarTop = (
    <Row windowDrag style={{ height: 44, alignItems: "center", flexShrink: 0 }}>
      <Spacer />
      {sidebarToggleBtn}
    </Row>
  );

  const hostTitle = <Text text="Mac mini" style={{ fontSize: 13, fontWeight: 600 }} />;
  const hostMeta = <Text text="Apple M1 · 已运行 6天7小时" style={{ fontSize: 11 }} />;

  const settingsBtn = (
    <Control
      onClick={() => settingsOpen.set(true)}
      style={{
        width: 28,
        height: 28,
        radius: 6,
        cursor: "pointer",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ReactiveIcon
        src={() => (isDark() ? CHROME_ICONS.settingsDark : CHROME_ICONS.settingsLight)}
        size={16}
      />
    </Control>
  );

  const sidebar = (
    <Column style={{ width: 236, flexShrink: 0 }}>
      {sidebarTop}
      <Column style={{ flex: 1, padding: { left: 8, right: 8, top: 4, bottom: 8 }, gap: 2 }}>
        {...NAV_ITEMS.filter((i) => i.group === "primary").map(renderNavRow)}
        {renderSectionHeader("硬件")}
        {...NAV_ITEMS.filter((i) => i.group === "hardware").map(renderNavRow)}
        {renderSectionHeader("系统")}
        {...NAV_ITEMS.filter((i) => i.group === "system").map(renderNavRow)}
        <Spacer />
      </Column>
      <Row style={{ padding: { left: 14, right: 12, top: 10, bottom: 14 }, alignItems: "center", flexShrink: 0 }}>
        <Column style={{ gap: 2, flex: 1 }}>
          {hostTitle}
          {hostMeta}
        </Column>
        {settingsBtn}
      </Row>
    </Column>
  );

  zi.createEffect(() => {
    const p = palette(isDark());
    const ins = insets();
    zi.patchStyle(sidebar, {
      background: p.sidebarBg,
      borderRight: { width: 1, color: p.sidebarBorder },
      display: sidebarOpen() ? "flex" : "none",
    });
    zi.patchStyle(sidebarTop, {
      padding: { left: ins.left + 8, right: 10, top: 0, bottom: 0 },
    });
    zi.patchStyle(sidebarToggleBtn, { hover: { background: p.navHover } });
    zi.patchStyle(settingsBtn, { hover: { background: p.navHover } });
    zi.patchStyle(hostTitle, { color: p.textPrimary });
    zi.patchStyle(hostMeta, { color: p.textMuted });
  });

  // --- Connections Table Columns ---
  const themedCellText = (getText: () => string, colorKey: "textPrimary" | "textSecondary" | "textMuted") => {
    const el = <ReactiveText text={getText} style={{ fontSize: 13, maxLines: 1, ellipsis: true }} />;
    zi.createEffect(() => zi.patchStyle(el, { color: palette(isDark())[colorKey] }));
    return el;
  };

  const connectionColumns: DataTableColumn<ConnectionRow>[] = [
    {
      key: "process",
      label: "进程",
      width: 132,
      sortable: true,
      renderCell: ({ row }) => (
        <Row style={{ alignItems: "center", gap: 8 }}>
          <ReactiveIcon src={() => APP_ICONS[row().appIcon] || APP_ICONS.system} size={16} />
          {themedCellText(() => truncateText(row().process, 13), "textPrimary")}
        </Row>
      ),
    },
    {
      key: "host",
      label: "主机",
      width: 184,
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => truncateText(row().host, 24), "textPrimary"),
    },
    {
      key: "service",
      label: "服务",
      width: 96,
      sortable: true,
      renderCell: ({ row }) => (
        <Row style={{ alignItems: "center", gap: 5 }}>
          {themedCellText(() => row().service, "textPrimary")}
          {themedCellText(() => String(row().port), "textMuted")}
        </Row>
      ),
    },
    {
      key: "protocol",
      label: "协议",
      width: 60,
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => row().protocol, "textPrimary"),
    },
    {
      key: "state",
      label: "状态",
      width: 72,
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => row().state, "textMuted"),
    },
    {
      key: "latencyMs",
      label: "延迟",
      width: 74,
      align: "right",
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => formatLatency(row().latencyMs), "textMuted"),
    },
    {
      key: "downBps",
      label: "下载",
      width: 84,
      align: "right",
      sortable: true,
      renderCell: ({ row }) => {
        const el = <ReactiveText text={() => formatRate(row().downBps)} style={{ fontSize: 13 }} />;
        zi.createEffect(() => {
          const p = palette(isDark());
          const active = row().downBps > 0;
          zi.patchStyle(el, {
            fontWeight: active ? 500 : 400,
            color: active ? p.textPrimary : p.textMuted,
          });
        });
        return el;
      },
    },
    {
      key: "upBps",
      label: "上传",
      width: 64,
      align: "right",
      sortable: true,
      renderCell: ({ row }) => {
        const el = <ReactiveText text={() => formatRate(row().upBps)} style={{ fontSize: 13 }} />;
        zi.createEffect(() => {
          const p = palette(isDark());
          const active = row().upBps > 0;
          zi.patchStyle(el, {
            fontWeight: active ? 500 : 400,
            color: active ? p.textPrimary : p.textMuted,
          });
        });
        return el;
      },
    },
    {
      key: "rxBytes",
      label: "已接收",
      width: 84,
      align: "right",
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => formatBytes(row().rxBytes), "textSecondary"),
    },
    {
      key: "txBytes",
      label: "已发送",
      width: 84,
      align: "right",
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => formatBytes(row().txBytes), "textSecondary"),
    },
  ];

  // --- Main Header ---
  const mainHeader = (
    title: string,
    subtitle: () => string,
    controls: boolean | "pause",
    extraRight?: any,
  ) => {
    const showSearch = controls === true;
    const showPause = controls === true || controls === "pause";
    const titleEl = <Text text={title} style={{ fontSize: 17, fontWeight: 700 }} />;
    const subEl = <ReactiveText text={subtitle} style={{ fontSize: 11 }} />;
    const pauseBtn = showPause ? (
      <Control
        onClick={() => paused.set(!paused())}
        style={{
          width: 32,
          height: 32,
          radius: 16,
          cursor: "pointer",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ReactiveIcon
          src={() =>
            paused()
              ? isDark()
                ? CHROME_ICONS.playDark
                : CHROME_ICONS.playLight
              : isDark()
                ? CHROME_ICONS.pauseDark
                : CHROME_ICONS.pauseLight
          }
          size={14}
        />
      </Control>
    ) : null;

    const headerRow = (
      <Row windowDrag style={{ height: 60, alignItems: "center", gap: 10, flexShrink: 0 }}>
        <Show when={() => !sidebarOpen()}>
          {() => {
            const btn = (
              <Control
                onClick={() => sidebarOpen.set(true)}
                style={{
                  width: 28,
                  height: 28,
                  radius: 6,
                  cursor: "pointer",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ReactiveIcon
                  src={() => (isDark() ? CHROME_ICONS.sidebarToggleDark : CHROME_ICONS.sidebarToggleLight)}
                  size={17}
                />
              </Control>
            );
            zi.createEffect(() => {
              zi.patchStyle(btn, { hover: { background: palette(isDark()).navHover } });
            });
            return btn;
          }}
        </Show>
        <Column style={{ gap: 2 }}>
          {titleEl}
          {subEl}
        </Column>
        <Spacer />
        {(showSearch || showPause || extraRight) && (
          <Row style={{ alignItems: "center", gap: 10 }}>
            {extraRight}
            {showSearch && (
              <Search
                value={query}
                placeholder="搜索"
                onChange={(v: string) => query.set(v)}
                onInput={(v: string) => query.set(v)}
                style={() => ({
                  width: 204,
                  height: 32,
                  radius: 16,
                  background: palette(isDark()).pillBg,
                  border: { width: 0, color: "transparent" },
                  padding: { left: 10, right: 10, top: 0, bottom: 0 },
                })}
              />
            )}
            {pauseBtn}
          </Row>
        )}
      </Row>
    );

    zi.createEffect(() => {
      const p = palette(isDark());
      const ins = insets();
      zi.patchStyle(headerRow, {
        padding: {
          left: sidebarOpen() ? 20 : ins.left + 16,
          right: 16,
          top: 8,
          bottom: 6,
        },
      });
      zi.patchStyle(titleEl, { color: p.textPrimary });
      zi.patchStyle(subEl, { color: p.textMuted });
      if (pauseBtn) {
        zi.patchStyle(pauseBtn, {
          background: p.pillBg,
          hover: { background: p.pillHover },
        });
      }
    });

    return headerRow;
  };

  // --- Views ---
  const connectionsView = () => (
    <Column style={{ flex: 1 }}>
      {mainHeader(
        "连接",
        () => {
          const suffix = paused() ? " · 已暂停" : "";
          const filteredLen = filteredConnections().length;
          const totalLen = connections().length;
          const filterNote = query().trim() !== "" ? ` · 已筛选 ${filteredLen}/${totalLen}` : "";
          return `${openCount()} 个打开 · ${closedCount()} 个已关闭${filterNote}${suffix}`;
        },
        true,
      )}
      <Box style={{ flex: 1, padding: { left: 12, right: 12, top: 0, bottom: 6 } }}>
        <DataTable<ConnectionRow>
          columns={connectionColumns}
          data={filteredConnections}
          key={(r) => r.id}
          rowHeight={30}
          maxHeight="fill"
          density="compact"
          bordered={false}
          zebra={true}
          fillColumns={true}
          hideHorizontalScrollbar={true}
          sortKey={sortKey}
          sortDir={sortDir}
          onSortChange={(k, d) => {
            sortKey.set(k);
            sortDir.set(d);
          }}
          selected={selectedRows}
          onSelect={(_row, next) => selectedRows.set(next)}
          partStyles={{
            wrapper: () => ({
              background: palette(isDark()).mainBg,
            }),
            header: () => ({
              height: 28,
              background: palette(isDark()).mainBg,
              borderBottom: { width: 1, color: palette(isDark()).headerBorder },
            }),
            row: () => ({
              radius: 6,
            }),
          }}
        />
      </Box>
    </Column>
  );

  const overviewView = () => (
    <Column style={{ flex: 1 }}>
      {mainHeader("概览", () => "Mac mini · Apple M1 · 实时系统健康度", false)}
      <Scrollable style={{ flex: 1 }}>
        <Column style={{ padding: 20, gap: 16 }}>
          <Row style={{ gap: 12 }}>
            <Card title="CPU 使用率" style={{ flex: 1 }}>
              <Row style={{ alignItems: "center", gap: 14 }}>
                <Ring value={cpuPct} size={64} thickness={7} color="#0A84FF" showValue={true} />
                <Column style={{ gap: 4 }}>
                  <ReactiveText text={() => `${cpuPct()}% 活跃`} style={{ fontSize: 15, fontWeight: 600 }} />
                  <Text text="8 核 Apple M1 (4P + 4E)" style={{ fontSize: 12, color: "#8E8E93" }} />
                </Column>
              </Row>
            </Card>
            <Card title="内存压力" style={{ flex: 1 }}>
              <Row style={{ alignItems: "center", gap: 14 }}>
                <Ring value={memPct} size={64} thickness={7} color="#30B955" showValue={true} />
                <Column style={{ gap: 4 }}>
                  <Text text="13.3 GB / 16 GB" style={{ fontSize: 15, fontWeight: 600 }} />
                  <Text text="压缩 2.1 GB · 缓存 2.4 GB" style={{ fontSize: 12, color: "#8E8E93" }} />
                </Column>
              </Row>
            </Card>
            <Card title="网络吞吐" style={{ flex: 1 }}>
              <Column style={{ gap: 8 }}>
                <ReactiveText text={() => `${netKbs().toFixed(1)} KB/s`} style={{ fontSize: 18, fontWeight: 700 }} />
                <ReactiveText text={() => `${openCount()} 个活跃连接`} style={{ fontSize: 12, color: "#8E8E93" }} />
                <Meter value={() => Math.min(100, Math.round(netKbs() * 2))} segments={16} />
              </Column>
            </Card>
          </Row>

          <Row style={{ gap: 12 }}>
            <Card title="CPU 负载趋势 (%)" style={{ flex: 1 }}>
              <LineChart data={cpuHistory} height={140} color="#0A84FF" smooth={true} area={0.18} grid={3} min={0} max={60} />
            </Card>
            <Card title="网络流量趋势 (KB/s)" style={{ flex: 1 }}>
              <LineChart data={netHistory} height={140} color="#14B8A6" smooth={true} area={0.18} grid={3} min={0} max={50} />
            </Card>
          </Row>
        </Column>
      </Scrollable>
    </Column>
  );

  const processColumns: DataTableColumn<ProcessRow>[] = [
    {
      key: "name",
      label: "进程名称",
      width: 240,
      sortable: true,
      renderCell: ({ row }) => (
        <Row style={{ alignItems: "center", gap: 8 }}>
          <ReactiveIcon src={() => APP_ICONS[row().appIcon] || APP_ICONS.system} size={16} />
          {themedCellText(() => row().name, "textPrimary")}
        </Row>
      ),
    },
    { key: "pid", label: "PID", width: 80, align: "right", sortable: true },
    { key: "user", label: "用户", width: 120, sortable: true },
    {
      key: "cpuPct",
      label: "CPU %",
      width: 90,
      align: "right",
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => `${row().cpuPct.toFixed(1)}%`, "textPrimary"),
    },
    {
      key: "memMB",
      label: "内存",
      width: 100,
      align: "right",
      sortable: true,
      renderCell: ({ row }) => themedCellText(() => `${row().memMB} MB`, "textSecondary"),
    },
    { key: "threads", label: "线程", width: 80, align: "right", sortable: true },
    { key: "state", label: "状态", width: 80 },
  ];

  const processesView = () => (
    <Column style={{ flex: 1 }}>
      {mainHeader("进程", () => "577 个系统进程 · 12 个重点活跃进程", false)}
      <Box style={{ flex: 1, padding: { left: 12, right: 12, top: 0, bottom: 8 } }}>
        <DataTable<ProcessRow>
          columns={processColumns}
          data={() => INITIAL_PROCESSES}
          key={(r) => r.pid}
          rowHeight={30}
          maxHeight="fill"
          density="compact"
          bordered={false}
          zebra={true}
          fillColumns={true}
          partStyles={{
            row: () => ({
              radius: 6,
            }),
          }}
        />
      </Box>
    </Column>
  );

  const hardwareView = (title: string, metricText: () => string, color: string, pct: () => number, series: () => number[]) => (
    <Column style={{ flex: 1 }}>
      {mainHeader(title, () => `实时采样 · ${metricText()}`, false)}
      <Scrollable style={{ flex: 1 }}>
        <Column style={{ padding: 20, gap: 16 }}>
          <Card title={`${title} 实时曲线`}>
            <Column style={{ gap: 12 }}>
              <Row style={{ alignItems: "center", gap: 12 }}>
                <ReactiveText text={metricText} style={{ fontSize: 24, fontWeight: 700 }} />
                <Badge tone="primary" text="Apple M1" />
              </Row>
              <LineChart data={series} height={180} color={color} smooth={true} area={0.2} grid={4} min={0} max={100} />
              <Progress value={pct} color={color} height={8} label="当前负载" />
            </Column>
          </Card>
        </Column>
      </Scrollable>
    </Column>
  );

  const appsView = () => (
    <Column style={{ flex: 1 }}>
      {mainHeader("App", () => `${INSTALLED_APPS.length} 个常用已安装应用`, false)}
      <Scrollable style={{ flex: 1 }}>
        <Column style={{ padding: 20, gap: 10 }}>
          {...INSTALLED_APPS.map((app) => (
            <Card>
              <Row style={{ alignItems: "center", gap: 12 }}>
                <Image src={APP_ICONS[app.icon]} width={28} height={28} vector={true} />
                <Column style={{ gap: 2, flex: 1 }}>
                  <Text text={app.name} style={{ fontSize: 14, fontWeight: 600 }} />
                  <Text text={`版本 ${app.version} · ${app.arch}`} style={{ fontSize: 12, color: "#8E8E93" }} />
                </Column>
                <Badge tone="neutral" text={app.size} />
              </Row>
            </Card>
          ))}
        </Column>
      </Scrollable>
    </Column>
  );

  const cleanupView = () => (
    <Column style={{ flex: 1 }}>
      {mainHeader(
        "清理",
        () => {
          const total = cleanupItems()
            .filter((i) => !i.cleaned)
            .reduce((acc, i) => acc + i.sizeMB, 0);
          return total > 0 ? `可释放约 ${(total / 1024).toFixed(2)} GB 磁盘空间` : "系统空间已清理完成";
        },
        false,
      )}
      <Scrollable style={{ flex: 1 }}>
        <Column style={{ padding: 20, gap: 12 }}>
          <For each={cleanupItems} keyFn={(i) => i.id}>
            {(item) => (
              <Card>
                <Row style={{ alignItems: "center", gap: 12 }}>
                  <Column style={{ flex: 1, gap: 2 }}>
                    <ReactiveText text={() => item().name} style={{ fontSize: 14, fontWeight: 600 }} />
                    <ReactiveText text={() => item().path} style={{ fontSize: 12, color: "#8E8E93" }} />
                  </Column>
                  <Badge
                    tone={() => (item().cleaned ? "success" : "warning")}
                    text={() => (item().cleaned ? "已清理" : `${item().sizeMB} MB`)}
                  />
                  <Button
                    text={() => (item().cleaned ? "已完成" : "清理")}
                    size="slim"
                    disabled={() => item().cleaned}
                    onClick={() => {
                      const targetId = item().id;
                      cleanupItems.set(
                        cleanupItems.peek().map((x) => (x.id === targetId ? { ...x, cleaned: true } : x)),
                      );
                    }}
                  />
                </Row>
              </Card>
            )}
          </For>
        </Column>
      </Scrollable>
    </Column>
  );

  const aboutView = () => {
    const showSerial = zi.signal(false);

    const makeCard = (children: any[], pad?: { left: number; right: number; top: number; bottom: number }, gap = 6) => {
      const card = (
        <Column
          style={{
            flex: 1,
            radius: 16,
            padding: pad ?? { left: 20, right: 20, top: 16, bottom: 16 },
            gap,
          }}
        >
          {...children}
        </Column>
      );
      zi.createEffect(() => {
        zi.patchStyle(card, { background: palette(isDark()).cardBg });
      });
      return card;
    };

    const sectionTitle = (icon: string, title: string, tintBg: string, tintColor: string) => (
      <Row style={{ alignItems: "center", gap: 10, padding: { left: 0, right: 0, top: 0, bottom: 6 } }}>
        <Box
          style={{
            width: 26,
            height: 26,
            radius: 7,
            background: tintBg,
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Image src={icon} width={15} height={15} vector={true} />
        </Box>
        <Text text={title} style={{ fontSize: 14, fontWeight: 600, color: tintColor }} />
      </Row>
    );

    const kvRow = (label: string, value: string) => {
      const kEl = <Text text={label} style={{ fontSize: 13 }} />;
      const vEl = <Text text={value} style={{ fontSize: 13, fontWeight: 500 }} />;
      zi.createEffect(() => {
        const p = palette(isDark());
        zi.patchStyle(kEl, { color: p.textMuted });
        zi.patchStyle(vEl, { color: p.textPrimary });
      });
      return (
        <Row style={{ alignItems: "center", height: 20 }}>
          {kEl}
          <Spacer />
          {vEl}
        </Row>
      );
    };

    const serialLabelEl = <Text text="序列号" style={{ fontSize: 13 }} />;
    const serialValEl = (
      <ReactiveText
        text={() => (showSerial() ? "C07G41XAQ6NV" : "显示")}
        style={{ fontSize: 13, fontWeight: 500 }}
      />
    );
    const serialBtn = (
      <Control
        onClick={() => showSerial.set(!showSerial())}
        style={{
          radius: 4,
          cursor: "pointer",
          padding: { left: 4, right: 2, top: 2, bottom: 2 },
        }}
      >
        {serialValEl}
      </Control>
    );
    zi.createEffect(() => {
      const p = palette(isDark());
      zi.patchStyle(serialLabelEl, { color: p.textMuted });
      zi.patchStyle(serialValEl, { color: showSerial() ? p.textPrimary : p.accent });
      zi.patchStyle(serialBtn, { hover: { background: p.navHover } });
    });

    const heroTitle = <Text text="Mac mini" style={{ fontSize: 26, fontWeight: 700 }} />;
    const heroSub = <Text text="Apple M1 · 16.0 GB" style={{ fontSize: 14 }} />;
    zi.createEffect(() => {
      const p = palette(isDark());
      zi.patchStyle(heroTitle, { color: p.textPrimary });
      zi.patchStyle(heroSub, { color: p.textSecondary });
    });

    const statusPill = (dotColor: string, bg: string, textColor: string, text: string) => (
      <Row
        style={{
          alignItems: "center",
          gap: 6,
          radius: 12,
          background: bg,
          padding: { left: 10, right: 12, top: 4, bottom: 4 },
        }}
      >
        <Box style={{ width: 6, height: 6, radius: 3, background: dotColor, flexShrink: 0 }} />
        <Text text={text} style={{ fontSize: 12, fontWeight: 500, color: textColor }} />
      </Row>
    );

    const heroCard = makeCard(
      [
        <Row style={{ alignItems: "center", gap: 36 }}>
          <Image src={ABOUT_ICONS.macMini} width={116} height={66} vector={true} />
          <Column style={{ gap: 6 }}>
            {heroTitle}
            {heroSub}
            <Row style={{ alignItems: "center", gap: 8, padding: { top: 6, bottom: 0, left: 0, right: 0 } }}>
              {statusPill("#007AFF", "rgba(0,122,255,0.12)", "#007AFF", "macOS 27.2.1 (26B131)")}
              {statusPill("#22A047", "rgba(48,185,85,0.14)", "#22A047", "已运行 6天9小时")}
            </Row>
          </Column>
        </Row>,
      ],
      { left: 40, right: 32, top: 28, bottom: 28 },
      0,
    );

    const hardwareCard = makeCard([
      sectionTitle(ABOUT_ICONS.hardware, "硬件", "rgba(0,122,255,0.12)", "#007AFF"),
      kvRow("型号", "Mac mini"),
      kvRow("型号标识符", "Macmini9,1"),
      kvRow("芯片", "Apple M1"),
      kvRow("CPU 核心", "8 (4 个性能, 4 个能效)"),
      kvRow("GPU 核心", "8"),
      kvRow("内存", "16.0 GB"),
      kvRow("架构", "Apple 芯片"),
      <Row style={{ alignItems: "center", height: 20 }}>
        {serialLabelEl}
        <Spacer />
        {serialBtn}
      </Row>,
    ]);

    const softwareCard = makeCard([
      sectionTitle(ABOUT_ICONS.software, "软件", "rgba(142,142,147,0.14)", "#8E8E93"),
      kvRow("系统", "macOS 27.2.1"),
      kvRow("版本号", "26B131"),
      kvRow("内核", "Darwin 27.2.0"),
      kvRow("电脑名称", "millken-macmini-m1"),
      kvRow("启动时间", "2026年12月3日周四 11:50"),
      kvRow("运行时间", "6天9小时"),
      kvRow("进程", "624"),
      kvRow("Go", "go1.27.1"),
    ]);

    const displayCard = makeCard([
      sectionTitle(ABOUT_ICONS.display, "显示器", "rgba(20,184,166,0.14)", "#0D9488"),
      kvRow("主显示器", "4608 × 2592 @2x"),
    ]);

    const storageCard = makeCard([
      sectionTitle(ABOUT_ICONS.storage, "存储", "rgba(245,158,11,0.14)", "#D97706"),
      kvRow("/", "106 GB 可用, 共 494 GB"),
    ]);

    return (
      <Column style={{ flex: 1 }}>
        {mainHeader("关于本机", () => "Mac mini", "pause")}
        <Scrollable style={{ flex: 1 }}>
          <Column style={{ padding: { left: 20, right: 20, top: 4, bottom: 24 }, gap: 16 }}>
            {heroCard}
            <Row style={{ gap: 16, alignItems: "stretch" }}>
              {hardwareCard}
              {softwareCard}
            </Row>
            <Row style={{ gap: 16, alignItems: "stretch" }}>
              {displayCard}
              {storageCard}
            </Row>
          </Column>
        </Scrollable>
      </Column>
    );
  };

  const cpuView = () => {
    type CpuRange = "1m" | "5m" | "15m" | "1h";
    const range = zi.signal<CpuRange>("1h");
    const ranges: { id: CpuRange; label: string; ticks: string[] }[] = [
      { id: "1m", label: "1 分钟", ticks: ["-60秒", "-45秒", "-30秒", "-15秒", "现在"] },
      { id: "5m", label: "5 分钟", ticks: ["-5分", "-3.8分", "-2.5分", "-1.3分", "现在"] },
      { id: "15m", label: "15 分钟", ticks: ["-15分", "-11分", "-7.5分", "-3.8分", "现在"] },
      { id: "1h", label: "1 小时", ticks: ["-60分", "-45分", "-30分", "-15分", "现在"] },
    ];

    const baseSamples: CpuSample[] = [
      { sys: 7, user: 24 }, { sys: 12, user: 26 }, { sys: 6, user: 10 }, { sys: 6, user: 18 },
      { sys: 7, user: 21 }, { sys: 12, user: 11 }, { sys: 12, user: 16 }, { sys: 12, user: 21 },
      { sys: 7, user: 10 }, { sys: 6, user: 18 }, { sys: 6, user: 10 }, { sys: 12, user: 18 },
      { sys: 7, user: 14 }, { sys: 7, user: 10 }, { sys: 7, user: 14 }, { sys: 7, user: 10 },
      { sys: 12, user: 20 }, { sys: 12, user: 31 }, { sys: 7, user: 32 }, { sys: 7, user: 38 },
      { sys: 7, user: 33 }, { sys: 7, user: 37 }, { sys: 7, user: 28 }, { sys: 6, user: 18 },
      { sys: 7, user: 21 }, { sys: 6, user: 10 }, { sys: 6, user: 14 }, { sys: 6, user: 18 },
      { sys: 7, user: 20 }, { sys: 7, user: 29 }, { sys: 12, user: 29 }, { sys: 7, user: 35 },
      { sys: 7, user: 22 }, { sys: 7, user: 21 }, { sys: 7, user: 17 }, { sys: 7, user: 14 },
      { sys: 7, user: 10 }, { sys: 12, user: 18 }, { sys: 7, user: 16 }, { sys: 12, user: 22 },
      { sys: 7, user: 10 }, { sys: 7, user: 10 }, { sys: 7, user: 18 }, { sys: 7, user: 22 },
      { sys: 6, user: 10 }, { sys: 6, user: 10 }, { sys: 6, user: 10 }, { sys: 7, user: 10 },
      { sys: 7, user: 16 }, { sys: 12, user: 22 }, { sys: 7, user: 27 }, { sys: 7, user: 28 },
      { sys: 12, user: 31 }, { sys: 18, user: 38 }, { sys: 12, user: 22 }, { sys: 7, user: 18 },
      { sys: 7, user: 31 }, { sys: 7, user: 31 }, { sys: 7, user: 30 }, { sys: 7, user: 16 },
      { sys: 7, user: 21 }, { sys: 7, user: 38 }, { sys: 7, user: 33 }, { sys: 7, user: 22 },
      { sys: 7, user: 18 }, { sys: 12, user: 27 }, { sys: 7, user: 29 }, { sys: 7, user: 22 },
      { sys: 7, user: 18 }, { sys: 7, user: 16 }, { sys: 12, user: 10 }, { sys: 7, user: 14 },
      { sys: 7, user: 10 }, { sys: 7, user: 18 }, { sys: 7, user: 12 }, { sys: 12, user: 29 },
      { sys: 24, user: 35 }, { sys: 18, user: 27 }, { sys: 12, user: 18 }, { sys: 12, user: 31 },
      { sys: 7, user: 24 }, { sys: 7, user: 22 }, { sys: 7, user: 21 }, { sys: 7, user: 31 },
      { sys: 7, user: 38 }, { sys: 12, user: 27 }, { sys: 12, user: 22 }, { sys: 12, user: 18 },
      { sys: 7, user: 37 }, { sys: 12, user: 22 }, { sys: 7, user: 21 }, { sys: 12, user: 29 },
      { sys: 7, user: 29 }, { sys: 12, user: 30 }, { sys: 7, user: 22 }, { sys: 12, user: 21 },
      { sys: 7, user: 16 }, { sys: 7, user: 12 },
    ];

    const rangeSamples = (cols: number): CpuSample[] => {
      const r = range();
      const shift = r === "1m" ? 12 : r === "5m" ? 24 : r === "15m" ? 36 : 0;
      const out: CpuSample[] = [];
      for (let i = 0; i < cols; i++) {
        out.push(baseSamples[(i + shift) % baseSamples.length]);
      }
      return out;
    };

    const segContainer = (
      <Row
        style={{
          height: 32,
          radius: 16,
          alignItems: "center",
          padding: { left: 3, right: 3, top: 3, bottom: 3 },
          gap: 2,
        }}
      >
        {...ranges.map((item) => {
          const lbl = <Text text={item.label} style={{ fontSize: 12 }} />;
          const btn = (
            <Control
              onClick={() => range.set(item.id)}
              style={{
                height: 26,
                radius: 13,
                cursor: "pointer",
                padding: { left: 10, right: 10, top: 0, bottom: 0 },
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {lbl}
            </Control>
          );
          zi.createEffect(() => {
            const p = palette(isDark());
            const active = range() === item.id;
            zi.patchStyle(btn, {
              background: active ? (isDark() ? "#3A3A3F" : "#FFFFFF") : "transparent",
              border: active
                ? { width: 1, color: isDark() ? "#48484D" : "rgba(0,0,0,0.06)" }
                : { width: 0, color: "transparent" },
              hover: { background: active ? (isDark() ? "#3A3A3F" : "#FFFFFF") : p.navHover },
            });
            zi.patchStyle(lbl, {
              fontWeight: active ? 600 : 400,
              color: active ? p.textPrimary : p.textSecondary,
            });
          });
          return btn;
        })}
      </Row>
    );
    zi.createEffect(() => {
      zi.patchStyle(segContainer, { background: palette(isDark()).pillBg });
    });

    const makeCard = (children: any[], gap = 12) => {
      const card = (
        <Column
          style={{
            flex: 1,
            radius: 16,
            padding: { left: 20, right: 20, top: 16, bottom: 16 },
            gap,
          }}
        >
          {...children}
        </Column>
      );
      zi.createEffect(() => {
        zi.patchStyle(card, { background: palette(isDark()).cardBg });
      });
      return card;
    };

    const sectionTitle = (icon: string, title: string, tintBg: string, tintColor: string, right?: any) => (
      <Row style={{ alignItems: "center", gap: 10 }}>
        <Box
          style={{
            width: 26,
            height: 26,
            radius: 7,
            background: tintBg,
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Image src={icon} width={15} height={15} vector={true} />
        </Box>
        <Text text={title} style={{ fontSize: 14, fontWeight: 600, color: tintColor }} />
        <Spacer />
        {right}
      </Row>
    );

    const legendDot = (color: string, label: string) => {
      const lbl = <Text text={label} style={{ fontSize: 12 }} />;
      zi.createEffect(() => zi.patchStyle(lbl, { color: palette(isDark()).textMuted }));
      return (
        <Row style={{ alignItems: "center", gap: 5 }}>
          <Box style={{ width: 6, height: 6, radius: 3, background: color, flexShrink: 0 }} />
          {lbl}
        </Row>
      );
    };

    const statCol = (label: string, value: string, sub?: string) => {
      const lEl = <Text text={label} style={{ fontSize: 11 }} />;
      const vEl = <Text text={value} style={{ fontSize: 14, fontWeight: 700 }} />;
      const sEl = sub ? <Text text={sub} style={{ fontSize: 11 }} /> : null;
      zi.createEffect(() => {
        const p = palette(isDark());
        zi.patchStyle(lEl, { color: p.textMuted });
        zi.patchStyle(vEl, { color: p.textPrimary });
        if (sEl) zi.patchStyle(sEl, { color: p.textMuted });
      });
      return (
        <Column style={{ flex: 1, gap: 3 }}>
          {lEl}
          {vEl}
          {sEl}
        </Column>
      );
    };

    const curLabel = <Text text="当前" style={{ fontSize: 11 }} />;
    const curVal = <Text text="18" style={{ fontSize: 34, fontWeight: 700 }} />;
    const curUnit = <Text text="%" style={{ fontSize: 16, fontWeight: 600 }} />;
    zi.createEffect(() => {
      const p = palette(isDark());
      zi.patchStyle(curLabel, { color: p.textMuted });
      zi.patchStyle(curVal, { color: p.textPrimary });
      zi.patchStyle(curUnit, { color: p.textMuted });
    });

    const chartW = zi.signal(CPU_CHART_WIDTH);
    const hoveredCol = zi.signal(-1);
    const formatAgo = (colIdx: number, cols: number): string => {
      if (colIdx < 0 || cols <= 1 || colIdx >= cols - 1) return "现在";
      const totalSec = range() === "1m" ? 60 : range() === "5m" ? 300 : range() === "15m" ? 900 : 3600;
      const secAgo = Math.max(1, Math.round(((cols - 1 - colIdx) / (cols - 1)) * totalSec));
      if (secAgo < 60) return `${secAgo}秒前`;
      const m = Math.floor(secAgo / 60);
      const s = secAgo % 60;
      return s > 0 ? `${m}分${s}秒前` : `${m}分钟前`;
    };

    const tipTimeEl = (
      <ReactiveText text={() => formatAgo(hoveredCol(), cpuColsForWidth(chartW()))} style={{ fontSize: 11 }} />
    );
    const tipSysLbl = <Text text="系统" style={{ fontSize: 12 }} />;
    const tipUserLbl = <Text text="用户" style={{ fontSize: 12 }} />;
    const tipSysVal = (
      <ReactiveText
        text={() => {
          const cols = cpuColsForWidth(chartW());
          const idx = Math.min(cols - 1, hoveredCol());
          const arr = rangeSamples(cols);
          return idx >= 0 && idx < arr.length ? `${arr[idx].sys}%` : "";
        }}
        style={{ fontSize: 12, fontWeight: 700 }}
      />
    );
    const tipUserVal = (
      <ReactiveText
        text={() => {
          const cols = cpuColsForWidth(chartW());
          const idx = Math.min(cols - 1, hoveredCol());
          const arr = rangeSamples(cols);
          return idx >= 0 && idx < arr.length ? `${arr[idx].user}%` : "";
        }}
        style={{ fontSize: 12, fontWeight: 700 }}
      />
    );

    const tooltipLeft = () => {
      const w = chartW();
      const cols = cpuColsForWidth(w);
      const stepX = cpuStepX(w, cols);
      const col = Math.min(cols - 1, Math.max(0, hoveredCol()));
      const colX = 14 + CPU_CHART_PAD + col * stepX;
      return Math.max(0, Math.min(w + 28 - 126, Math.round(colX - 63)));
    };

    const tooltipCard = (
      <Column
        position="absolute"
        top={4}
        left={tooltipLeft}
        pointerEvents="none"
        style={{
          width: 126,
          radius: 10,
          padding: { left: 10, right: 10, top: 8, bottom: 8 },
          gap: 4,
          display: () => (hoveredCol() >= 0 ? "flex" : "none"),
          background: () => (isDark() ? "#2C2C2E" : "#FFFFFF"),
          border: () => ({ width: 1, color: isDark() ? "#3A3A3F" : "rgba(0,0,0,0.08)" }),
        }}
      >
        {tipTimeEl}
        <Row style={{ alignItems: "center", gap: 6 }}>
          <Box style={{ width: 6, height: 6, radius: 3, background: "#FF3B30", flexShrink: 0 }} />
          {tipSysLbl}
          <Spacer />
          {tipSysVal}
        </Row>
        <Row style={{ alignItems: "center", gap: 6 }}>
          <Box style={{ width: 6, height: 6, radius: 3, background: "#007AFF", flexShrink: 0 }} />
          {tipUserLbl}
          <Spacer />
          {tipUserVal}
        </Row>
      </Column>
    );

    const chartCanvas = (
      <Control
        onHover={(h: boolean) => {
          if (!h) hoveredCol.set(-1);
        }}
        onPointerMove={(lx: number) => {
          const w = chartW.peek();
          const cols = cpuColsForWidth(w);
          const stepX = cpuStepX(w, cols);
          const idx = Math.round((lx - CPU_CHART_PAD) / stepX);
          const clamped = Math.max(0, Math.min(cols - 1, idx));
          if (hoveredCol.peek() !== clamped) hoveredCol.set(clamped);
        }}
        style={{
          width: "100%",
          height: CPU_CHART_HEIGHT,
        }}
      >
        <Canvas2D
          width="100%"
          height={CPU_CHART_HEIGHT}
          onViewportChange={(w) => {
            if (w > 0 && Math.round(w) !== Math.round(chartW.peek())) {
              chartW.set(w);
              const maxCol = cpuColsForWidth(w) - 1;
              if (hoveredCol.peek() > maxCol) hoveredCol.set(maxCol);
            }
          }}
          draw={(ctx) => {
            const w = ctx.width > 0 ? ctx.width : chartW();
            const cols = cpuColsForWidth(w);
            const hCol = hoveredCol();
            drawCpuDotMatrix(ctx, rangeSamples(cols), isDark(), hCol >= 0 ? Math.min(cols - 1, hCol) : -1);
          }}
        />
      </Control>
    );

    const chartBox = (
      <Column
        style={{
          width: "100%",
          radius: 12,
          padding: { left: 14, right: 14, top: 12, bottom: 10 },
          gap: 6,
          background: () => (isDark() ? "rgba(10,132,255,0.10)" : "rgba(0,122,255,0.06)"),
        }}
      >
        {chartCanvas}
        <Row style={{ width: "100%", alignItems: "center", justifyContent: "space-between" }}>
          {...[0, 1, 2, 3, 4].map((idx) => {
            const tEl = (
              <ReactiveText
                text={() => (ranges.find((x) => x.id === range()) || ranges[3]).ticks[idx]}
                style={{ fontSize: 11 }}
              />
            );
            zi.createEffect(() => zi.patchStyle(tEl, { color: palette(isDark()).textMuted }));
            return tEl;
          })}
        </Row>
      </Column>
    );

    zi.createEffect(() => {
      const p = palette(isDark());
      zi.patchStyle(tipTimeEl, { color: p.textMuted });
      zi.patchStyle(tipSysLbl, { color: p.textSecondary });
      zi.patchStyle(tipUserLbl, { color: p.textSecondary });
      zi.patchStyle(tipSysVal, { color: p.textPrimary });
      zi.patchStyle(tipUserVal, { color: p.textPrimary });
    });

    const loadCard = makeCard([
      sectionTitle(
        ABOUT_ICONS.hardware,
        "处理器负载",
        "rgba(0,122,255,0.12)",
        "#007AFF",
        <Row style={{ alignItems: "center", gap: 12 }}>
          {legendDot("#007AFF", "用户")}
          {legendDot("#FF3B30", "系统")}
        </Row>,
      ),
      <Stack>
        <Column style={{ width: "100%", gap: 12 }}>
          <Row style={{ width: "100%", alignItems: "flex-start", padding: { top: 2, bottom: 2, left: 0, right: 0 } }}>
            <Column style={{ width: 110, gap: 2, flexShrink: 0 }}>
              {curLabel}
              <Row style={{ alignItems: "flex-end", gap: 2 }}>
                {curVal}
                <Box style={{ padding: { top: 0, bottom: 4, left: 0, right: 0 } }}>{curUnit}</Box>
              </Row>
            </Column>
            {statCol("用户", "11%")}
            {statCol("系统", "6.1%")}
            {statCol("温度", "46 °C", "最高 47 °C")}
            {statCol("平均", "17%")}
          </Row>
          {chartBox}
        </Column>
        {tooltipCard}
      </Stack>,
    ]);

    const coreRow = (name: string, pct: number, pctText: string, fillColor: string, trackColor: string) => {
      const nEl = <Text text={name} style={{ fontSize: 12 }} />;
      const pEl = <Text text={pctText} style={{ fontSize: 12, fontWeight: 600 }} />;
      zi.createEffect(() => {
        const p = palette(isDark());
        zi.patchStyle(nEl, { color: p.textMuted });
        zi.patchStyle(pEl, { color: p.textPrimary });
      });
      const fillW = Math.max(8, Math.round((pct / 100) * 90));
      return (
        <Row style={{ flex: 1, alignItems: "center", gap: 8 }}>
          <Box style={{ width: 42, flexShrink: 0 }}>{nEl}</Box>
          <Box
            style={{
              flex: 1,
              height: 6,
              radius: 3,
              background: trackColor,
              overflow: "hidden",
            }}
          >
            <Box style={{ width: fillW, height: 6, radius: 3, background: fillColor }} />
          </Box>
          <Box style={{ width: 38, flexShrink: 0, alignItems: "flex-end" }}>{pEl}</Box>
        </Row>
      );
    };

    const coreGroupLabel = (title: string, padTop = 0) => {
      const el = <Text text={title} style={{ fontSize: 11, fontWeight: 600 }} />;
      zi.createEffect(() => zi.patchStyle(el, { color: palette(isDark()).textSecondary }));
      return <Box style={{ padding: { top: padTop, bottom: 2, left: 0, right: 0 } }}>{el}</Box>;
    };

    const logicalNote = <Text text="8 个逻辑处理器" style={{ fontSize: 12 }} />;
    zi.createEffect(() => zi.patchStyle(logicalNote, { color: palette(isDark()).textMuted }));

    const coresCard = makeCard(
      [
        sectionTitle(ABOUT_ICONS.hardware, "核心", "rgba(0,122,255,0.12)", "#007AFF", logicalNote),
        coreGroupLabel("性能核心", 2),
        <Row style={{ gap: 18, alignItems: "center", height: 20 }}>
          {coreRow("核心 5", 36, "36%", "#007AFF", "rgba(0,122,255,0.14)")}
          {coreRow("核心 6", 11, "11%", "#007AFF", "rgba(0,122,255,0.14)")}
        </Row>,
        <Row style={{ gap: 18, alignItems: "center", height: 20 }}>
          {coreRow("核心 7", 5.0, "5.0%", "#007AFF", "rgba(0,122,255,0.14)")}
          {coreRow("核心 8", 5.1, "5.1%", "#007AFF", "rgba(0,122,255,0.14)")}
        </Row>,
        coreGroupLabel("能效核心", 6),
        <Row style={{ gap: 18, alignItems: "center", height: 20 }}>
          {coreRow("核心 1", 24, "24%", "#D98A00", "rgba(217,138,0,0.16)")}
          {coreRow("核心 2", 23, "23%", "#D98A00", "rgba(217,138,0,0.16)")}
        </Row>,
        <Row style={{ gap: 18, alignItems: "center", height: 20 }}>
          {coreRow("核心 3", 18, "18%", "#D98A00", "rgba(217,138,0,0.16)")}
          {coreRow("核心 4", 17, "17%", "#D98A00", "rgba(217,138,0,0.16)")}
        </Row>,
      ],
      6,
    );

    const kvRow = (label: string, value: string) => {
      const kEl = <Text text={label} style={{ fontSize: 13 }} />;
      const vEl = <Text text={value} style={{ fontSize: 13, fontWeight: 500 }} />;
      zi.createEffect(() => {
        const p = palette(isDark());
        zi.patchStyle(kEl, { color: p.textMuted });
        zi.patchStyle(vEl, { color: p.textPrimary });
      });
      return (
        <Row style={{ alignItems: "center", height: 20 }}>
          {kEl}
          <Spacer />
          {vEl}
        </Row>
      );
    };

    const activityCard = makeCard(
      [
        <Box style={{ padding: { top: 0, bottom: 4, left: 0, right: 0 } }}>
          {sectionTitle(ABOUT_ICONS.activity, "活动", "rgba(142,142,147,0.14)", "#8E8E93")}
        </Box>,
        kvRow("负载（1 分钟）", "2.33 · 轻"),
        kvRow("负载（5 分钟）", "2.21"),
        kvRow("负载（15 分钟）", "2.16"),
        kvRow("进程", "622"),
        kvRow("线程", "3,925"),
        kvRow("运行时间", "6天9小时"),
      ],
      6,
    );

    const topLeft = [
      { icon: "gear", name: "WindowServer", count: "", pct: "44%" },
      { icon: "gear", name: "SystemUIServer", count: "2", pct: "20%" },
      { icon: "gemini", name: "Gemini", count: "23", pct: "7.0%" },
      { icon: "gear", name: "com.apple.AppleUserHIDDrivers", count: "", pct: "2.3%" },
      { icon: "capture", name: "screencaptureui", count: "2", pct: "1.8%" },
    ];
    const topRight = [
      { icon: "chrome", name: "Google Chrome", count: "44", pct: "30%" },
      { icon: "pulse", name: "Pulse", count: "4", pct: "7.0%" },
      { icon: "iterm", name: "iTerm", count: "5", pct: "5.7%" },
      { icon: "antigravity", name: "Antigravity", count: "15", pct: "1.8%" },
      { icon: "gear", name: "airportd", count: "", pct: "1.7%" },
    ];

    const procRow = (item: { icon: string; name: string; count: string; pct: string }) => {
      const nameEl = <Text text={item.name} style={{ fontSize: 13 }} />;
      const cntEl = item.count ? <Text text={item.count} style={{ fontSize: 12 }} /> : null;
      const pctEl = <Text text={item.pct} style={{ fontSize: 13, fontWeight: 600 }} />;
      zi.createEffect(() => {
        const p = palette(isDark());
        zi.patchStyle(nameEl, { color: p.textPrimary });
        if (cntEl) zi.patchStyle(cntEl, { color: p.textMuted });
        zi.patchStyle(pctEl, { color: p.textPrimary });
      });
      return (
        <Row style={{ alignItems: "center", gap: 8, height: 24 }}>
          <Image src={CPU_APP_ICONS[item.icon] || CPU_APP_ICONS.gear} width={18} height={18} vector={true} />
          {nameEl}
          {cntEl}
          <Spacer />
          {pctEl}
        </Row>
      );
    };

    const showAllLbl = <Text text="显示全部 ›" style={{ fontSize: 12, fontWeight: 500, color: "#007AFF" }} />;
    const showAllBtn = (
      <Control
        onClick={() => activeNav.set("processes")}
        style={{
          radius: 6,
          cursor: "pointer",
          padding: { left: 6, right: 4, top: 3, bottom: 3 },
        }}
      >
        {showAllLbl}
      </Control>
    );
    zi.createEffect(() => {
      zi.patchStyle(showAllBtn, { hover: { background: palette(isDark()).navHover } });
    });

    const topProcsCard = makeCard([
      sectionTitle(ABOUT_ICONS.hardware, "CPU 占用最多", "rgba(0,122,255,0.12)", "#007AFF", showAllBtn),
      <Row style={{ gap: 36, alignItems: "flex-start" }}>
        <Column style={{ flex: 1, gap: 6 }}>{...topLeft.map(procRow)}</Column>
        <Column style={{ flex: 1, gap: 6 }}>{...topRight.map(procRow)}</Column>
      </Row>,
    ]);

    return (
      <Column style={{ flex: 1 }}>
        {mainHeader("CPU", () => "Apple M1 · 4 个性能核心 + 4 个能效核心", "pause", segContainer)}
        <Scrollable style={{ flex: 1 }}>
          <Column style={{ padding: { left: 20, right: 20, top: 4, bottom: 24 }, gap: 16 }}>
            {loadCard}
            <Row style={{ gap: 16, alignItems: "stretch" }}>
              {coresCard}
              {activityCard}
            </Row>
            {topProcsCard}
          </Column>
        </Scrollable>
      </Column>
    );
  };

  const mainPane = (
    <Column style={{ flex: 1, min_width: 0 }}>
      <Switch fallback={connectionsView()}>
        <Match when={() => activeNav() === "connections"}>{connectionsView}</Match>
        <Match when={() => activeNav() === "overview"}>{overviewView}</Match>
        <Match when={() => activeNav() === "processes"}>{processesView}</Match>
        <Match when={() => activeNav() === "cpu"}>{cpuView}</Match>
        <Match when={() => activeNav() === "memory"}>{() => hardwareView("内存", () => `${memPct()}%`, "#30B955", memPct, () => [81, 82, 82, 83, 83, 84, 83, 83])}</Match>
        <Match when={() => activeNav() === "gpu"}>{() => hardwareView("GPU", () => `${gpuPct()}%`, "#F43F5E", gpuPct, () => [10, 12, 15, 11, 13, 12, 14, 12])}</Match>
        <Match when={() => activeNav() === "disk"}>{() => hardwareView("磁盘", () => `${diskKbs()} KB/s`, "#F59E0B", () => 34, () => [510, 620, 740, 810, 690, 733, 720, 733])}</Match>
        <Match when={() => activeNav() === "network"}>{() => hardwareView("网络", () => `${netKbs().toFixed(1)} KB/s`, "#14B8A6", () => Math.min(100, Math.round(netKbs() * 2)), netHistory)}</Match>
        <Match when={() => activeNav() === "energy"}>{() => hardwareView("能耗", () => "6.4 W", "#EAB308", () => 22, () => [5, 6, 7, 6, 6, 7, 6, 6])}</Match>
        <Match when={() => activeNav() === "apps"}>{appsView}</Match>
        <Match when={() => activeNav() === "cleanup"}>{cleanupView}</Match>
        <Match when={() => activeNav() === "about"}>{aboutView}</Match>
      </Switch>
    </Column>
  );

  const settingsDialog = (
    <Dialog
      open={settingsOpen}
      title="Pulse 偏好设置"
      width={360}
      actions={<Button text="完成" variant="primary" onClick={() => settingsOpen.set(false)} />}
    >
      <Column style={{ gap: 14, padding: { top: 4, bottom: 4, left: 0, right: 0 } }}>
        <Row style={{ alignItems: "center" }}>
          <Text text="深色外观" style={{ fontSize: 13 }} />
          <Spacer />
          <UiSwitch checked={isDark} onChange={(v: boolean) => isDark.set(v)} />
        </Row>
        <Row style={{ alignItems: "center" }}>
          <Text text="暂停实时采样" style={{ fontSize: 13 }} />
          <Spacer />
          <UiSwitch checked={paused} onChange={(v: boolean) => paused.set(v)} />
        </Row>
      </Column>
    </Dialog>
  );

  const shell = (
    <Row style={{ flex: 1, alignItems: "stretch" }}>
      {sidebar}
      {mainPane}
      {settingsDialog}
    </Row>
  );

  zi.createEffect(() => {
    const vp = zi.viewport();
    const p = palette(isDark());
    zi.patchStyle(shell, {
      width: vp.w,
      height: vp.h,
      background: p.mainBg,
    });
    zi.patchStyle(mainPane, {
      background: p.mainBg,
    });
  });

  return shell;
}
