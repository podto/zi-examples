import { Box, Column, Row, Text } from "zi";
import { Alert, Badge, Button, Led, Table, ToolbarSep, setTheme, useTokens } from "zi/ui";
import darkTheme from "zi/ui/themes/dark";

// examples/borderless-demo/App.tsx — 无边框窗口 + 框架自动内部 chrome。
//
// 运行: zi run -C=examples/borderless-demo
//
// 无需 import 任何窗口组件,也不必手写阴影外环 / 8 向缩放手柄 / 标题栏:
// zi.yaml 里一句 `decorations: false`,titlebar/chrome/transparent 自动跟随,
// 框架在 mount 时自动包上圆角外框、
// 投影、`_GTK_FRAME_EXTENTS` 与顶部 `<Row windowDrag>` 标题栏。
// 应用只写自己的业务布局(toolbar + sidebar + content + statusbar)。

(function () {
  setTheme(darkTheme);

  var IC_LIST = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMS42Ij48cGF0aCBkPSJNNCA2aDE2TTQgMTJoMTZNNCAxOGgxNiIvPjwvc3ZnPg==";
  var IC_GRID = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMS42Ij48cmVjdCB4PSI0IiB5PSI0IiB3aWR0aD0iNyIgaGVpZ2h0PSI3Ii8+PHJlY3QgeD0iMTMiIHk9IjQiIHdpZHRoPSI3IiBoZWlnaHQ9IjciLz48cmVjdCB4PSI0IiB5PSIxMyIgd2lkdGg9IjciIGhlaWdodD0iNyIvPjxyZWN0IHg9IjEzIiB5PSIxMyIgd2lkdGg9IjciIGhlaWdodD0iNyIvPjwvc3ZnPg==";

  function appToolbar() {
    var listBtn = <Button size="sm" variant="ghost" icon={IC_LIST}/>;
    var gridBtn = <Button size="sm" variant="ghost" icon={IC_GRID}/>;
    var live = <Badge variant="label" tone="primary">live</Badge>;
    var spacer = <Box flex/>;
    return zi.h(Row, { gap: 6, align: "center" }, [
      <Button size="sm" variant="primary" text="+ New job"/>,
      <Button size="sm" text="Reload"/>,
      <ToolbarSep/>,
      listBtn, gridBtn, spacer, live,
    ]);
  }

  function sideSection(label: any) {
    var t = <Text text={label}/>;
    zi.createEffect(function () {
      var k = useTokens();
      if (!k.text) return;
      __zi_set_style(t, {
        font_size: k.fontSize.small, color: k.text.secondary,
        padding: { left: k.space[3], right: k.space[3], top: k.space[4], bottom: k.space[1] },
      });
    });
    return t;
  }

  function navItem(label: any, count: any, selected: any) {
    var name = <Text text={label}/>;
    var num = count == null ? null : <Text text={String(count)}/>;
    var kids: any = [name, <Box flex/>];
    if (num != null) kids.push(num);
    var row = zi.h(Row, { gap: 6, align: "center" }, kids);
    zi.createEffect(function () {
      var k = useTokens();
      if (!k.text) return;
      __zi_set_style(row, {
        height: { px: k.height.sm },
        padding: { left: k.space[3], right: k.space[3], top: 0, bottom: 0 },
        radius: k.radius.base,
        background: selected ? k.accent.wash : "transparent",
      });
      __zi_set_style(name, {
        font_size: k.fontSize.base,
        color: selected ? k.text.primary : k.text.secondary,
      });
      if (num != null) __zi_set_style(num, { font_size: k.fontSize.small, color: k.text.muted });
    });
    return row;
  }

  function sidebar() {
    var col = zi.h(Column, { gap: 1, align: "stretch" }, [
      sideSection("FARM"),
      navItem("Render queue", 128, true),
      navItem("Nodes", 8, false),
      navItem("Output", 42, false),
      sideSection("LIBRARY"),
      navItem("Presets", null, false),
      navItem("History", null, false),
    ]);
    var box = <Box>{col}</Box>;
    zi.createEffect(function () {
      var k = useTokens();
      if (!k.surface) return;
      __zi_set_style(box, {
        width: { px: 190 },
        background: k.surface.panel,
        border_right: { color: k.line.edge, width: 1 },
        padding: { left: k.space[2], right: k.space[2], top: k.space[2], bottom: k.space[2] },
      });
    });
    return box;
  }

  function statusSeg(label: any) {
    var t = <Text text={label}/>;
    zi.createEffect(function () {
      var k = useTokens();
      if (!k.text) return;
      __zi_set_style(t, { font_size: k.fontSize.small, color: k.text.secondary });
    });
    return t;
  }

  function statusBar() {
    var bar = zi.h(Row, { gap: 8, align: "center" }, [
      <Led tone="ok"/>,
      statusSeg("farm online"),
      statusSeg("6/8 nodes"),
      <Box flex/>,
      statusSeg("cpu 78%"),
      statusSeg("v2.4.1"),
    ]);
    zi.createEffect(function () {
      var k = useTokens();
      if (!k.surface) return;
      __zi_set_style(bar, {
        height: { px: k.height.sm },
        padding: { left: k.space[3], right: k.space[3], top: 0, bottom: 0 },
        background: k.surface.panel,
        border_top: { color: k.line.edge, width: 1 },
      });
    });
    return bar;
  }

  var jobs = [
    { node: "node-03", job: "nightly-bake", status: "running",   cpu: "42%", eta: "00:48" },
    { node: "node-05", job: "hero-shot-04", status: "running",   cpu: "63%", eta: "01:02" },
    { node: "node-07", job: "fluid-sim-02", status: "throttled", cpu: "91%", eta: "02:14" },
    { node: "stage-02", job: "denoise-pass", status: "failed",   cpu: "—",   eta: "—" },
  ];

  var table = <Table
    columns={[
      { key: "node",   label: "Node",   width: 110 },
      { key: "job",    label: "Job",    width: 160 },
      { key: "status", label: "Status", width: 110 },
      { key: "cpu",    label: "CPU",    width: 80, align: "right" },
      { key: "eta",    label: "ETA",    width: 80, align: "right" },
    ]}
    data={jobs}/>;

  var alert = <Alert kind="warning">磁盘空间不足 10%。建议清理缓存或更换输出卷。</Alert>;

  var content = <Box flex>
    <Column gap={12} align="stretch">{[alert, table]}</Column>
  </Box>;

  var main = <Box flex>
    {zi.h(Column, { gap: 0, align: "stretch", flex: true }, [content, statusBar()])}
  </Box>;

  var workspace = <Box flex>
    {zi.h(Row, { gap: 0, align: "stretch", flex: true }, [sidebar(), main])}
  </Box>;

  var toolbar = appToolbar();
  var root = zi.h(Column, { gap: 0, align: "stretch", flex: true }, [toolbar, workspace]);

  zi.createEffect(function () {
    var k = useTokens();
    if (!k.surface) return;
    zi.setStyle(toolbar, {
      height: { px: k.height.lg },
      padding: { left: k.space[3], right: k.space[3], top: 0, bottom: 0 },
      background: k.surface.panel,
      border_bottom: { color: k.line.edge, width: 1 },
    });
    zi.setStyle(content, {
      background: k.surface.window,
      padding: { top: k.space[6], right: k.space[6], bottom: k.space[6], left: k.space[6] },
    });
  });

  zi.mount(root);
})();
