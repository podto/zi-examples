import { Box, Column, Control, Row, Text, signal } from "zi";
import { Badge, Button, Input, Led, Table, setTheme, useTokens } from "zi/ui";
import darkTheme from "zi/ui/themes/dark";
import defaultTheme from "zi/ui/themes/default";

// examples/immersive-demo/App.tsx — 沉浸式混合原生标题栏双栏布局示例(纯 zi.yaml + TSX,零 Zig)。
// 运行: zi run -C=examples/immersive-demo (跨平台由 zi.yaml 的 window.titlebar: immersive 自动识别)
//
// 仅依赖两个极简原语(零窗口组件 import):
//   1. `<Row windowDrag>` — 声明顶部栏空白区可拖拽窗口、双击缩放/最大化;
//      内嵌的 `<Input>`、`<Button>` 自动豁免,点击与输入完全不受干扰。
//   2. `zi.platform.titlebarInsets()` — 响应式返回窗控避让区:
//      · macOS 窗口态 `left ≈ 80`(红绿灯),进入全屏后自动归 0;
//      · Linux 沉浸态 `right = buttons.length * 44`(右上角悬空窗控)。

(function () {
  var isDark = signal(true);
  var activeNav = signal("Inbox");
  var query = signal("");
  var createdCount = signal(0);

  setTheme(darkTheme);

  var insets = zi.platform.titlebarInsets;

  var navItems = [
    { id: "Inbox",     count: 14 },
    { id: "Projects",  count: 6 },
    { id: "Milestones", count: 3 },
    { id: "Releases",  count: 2 },
    { id: "Settings",  count: null as number | null },
  ];

  var allRows = [
    { id: "ZI-401", title: "Hybrid native titlebar on macOS AppKit", owner: "Core", status: "in-progress" },
    { id: "ZI-402", title: "Declarative windowDrag hit-chain routing", owner: "Engine", status: "done" },
    { id: "ZI-403", title: "Reactive titlebarInsets fullscreen sync", owner: "Platform", status: "done" },
    { id: "ZI-404", title: "Linux immersive overlay caption controls", owner: "Shell", status: "review" },
    { id: "ZI-405", title: "Remove legacy public zi/window package", owner: "Tooling", status: "done" },
  ];

  // ---- Left Sidebar (Full-Height, extends into titlebar) ---------------
  var brandDot = <Led tone="ok"/>;
  var brandTitle = <Text text="Beacon"/>;
  var sideHeader = <Row windowDrag align="center" gap={8}>
    {brandDot}
    {brandTitle}
    <Box flex/>
  </Row>;

  var navNodes = navItems.map(function (item) {
    var name = <Text text={item.id}/>;
    var badge = item.count != null ? <Text text={String(item.count)}/> : null;
    var kids: any[] = [name, <Box flex/>];
    if (badge != null) kids.push(badge);
    var inner = zi.h(Row, { gap: 6, align: "center" }, kids);
    var ctrl = <Control onClick={function () { activeNav.set(item.id); }}>{inner}</Control>;
    zi.createEffect(function () {
      var k = useTokens();
      if (!k.text) return;
      var sel = activeNav() === item.id;
      __zi_set_style(ctrl, {
        height: { px: k.height.sm },
        padding: { left: k.space[3], right: k.space[3], top: 0, bottom: 0 },
        radius: k.radius.base,
        background: sel ? k.accent.wash : "transparent",
        hover: { background: sel ? k.accent.wash : k.surface.panelHover },
        cursor: "pointer",
      });
      __zi_set_style(name, {
        font_size: k.fontSize.base,
        color: sel ? k.text.primary : k.text.secondary,
      });
      if (badge != null) {
        __zi_set_style(badge, { font_size: k.fontSize.small, color: k.text.muted });
      }
    });
    return ctrl;
  });

  var sideList = <Box flex>
    {zi.h(Column, { gap: 2, align: "stretch" }, navNodes)}
  </Box>;

  var sideFooterText = <Text text=""/>;
  var sideFooter = <Row align="center" gap={6}>
    <Led tone="ok"/>
    {sideFooterText}
  </Row>;

  var sidebar = zi.h(Column, { gap: 0, align: "stretch" }, [sideHeader, sideList, sideFooter]);

  // ---- Right Main Header (Unified Titlebar + Search + Actions) ---------
  var pageTitle = <Text text=""/>;
  var searchBox = <Input
    placeholder="Filter tasks (click to type inside titlebar)..."
    value={query}
    onInput={function (v: string) { query.set(v); }}
    style={{ width: { px: 280 } }}
  />;
  var newBtn = <Button
    size="sm"
    variant="primary"
    text="+ New"
    onClick={function () { createdCount.set(createdCount() + 1); }}
  />;
  var themeBtn = <Button
    size="sm"
    text={() => isDark() ? "Light" : "Dark"}
    onClick={function () {
      var next = !isDark();
      isDark.set(next);
      setTheme(next ? darkTheme : defaultTheme);
    }}
  />;

  var mainHeader = <Row windowDrag align="center" gap={10}>
    {pageTitle}
    <Box flex/>
    {searchBox}
    {newBtn}
    {themeBtn}
  </Row>;

  // ---- Main Body -------------------------------------------------------
  var insetsReadout = <Text text=""/>;
  var insetsBadge = <Badge variant="label" tone="primary">immersive</Badge>;
  var infoBanner = <Row align="center" gap={10}>
    {insetsBadge}
    {insetsReadout}
    <Box flex/>
  </Row>;

  var table = <Table
    columns={[
      { key: "id",     label: "ID",     width: 90 },
      { key: "title",  label: "Title",  width: 340 },
      { key: "owner",  label: "Owner",  width: 90 },
      { key: "status", label: "Status", width: 100 },
    ]}
    data={function () {
      var q = query().trim().toLowerCase();
      var base = allRows.slice();
      for (var i = 1; i <= createdCount(); i++) {
        base.unshift({ id: "ZI-" + (405 + i), title: "New item #" + i + " (" + activeNav() + ")", owner: "You", status: "new" });
      }
      if (!q) return base;
      return base.filter(function (r) {
        return r.id.toLowerCase().indexOf(q) >= 0 ||
          r.title.toLowerCase().indexOf(q) >= 0 ||
          r.owner.toLowerCase().indexOf(q) >= 0;
      });
    }}
  />;

  var mainContent = <Box flex>
    <Column gap={14} align="stretch">{[infoBanner, table]}</Column>
  </Box>;

  var mainPane = zi.h(Column, { gap: 0, align: "stretch", flex: true }, [mainHeader, mainContent]);
  var root = zi.h(Row, { gap: 0, align: "stretch", flex: true }, [sidebar, mainPane]);

  // ---- Reactive Layout + Theme Sync ------------------------------------
  zi.createEffect(function () {
    var k = useTokens();
    if (!k.surface) return;
    var ins = insets();
    var barH = ins.height > 0 ? ins.height : 40;

    zi.setText(pageTitle, activeNav());
    zi.setText(
      insetsReadout,
      "style=" + ins.style +
      "  height=" + Math.round(ins.height) +
      "  left=" + Math.round(ins.left) +
      "  right=" + Math.round(ins.right) +
      "  fullscreen=" + String(ins.fullscreen)
    );
    zi.setText(sideFooterText, ins.fullscreen ? "Fullscreen" : "Windowed");

    __zi_set_style(sidebar, {
      width: { px: 220 },
      background: k.surface.panel,
      border_right: { color: k.line.edge, width: 1 },
    });
    __zi_set_style(sideHeader, {
      height: { px: barH },
      padding: { left: 12 + ins.left, right: 12, top: 0, bottom: 0 },
      border_bottom: { color: k.line.edge, width: 1 },
    });
    __zi_set_style(brandTitle, { font_size: 13, font_weight: 600, color: k.text.primary });
    __zi_set_style(sideList, {
      padding: { left: k.space[2], right: k.space[2], top: k.space[3], bottom: k.space[2] },
    });
    __zi_set_style(sideFooter, {
      height: { px: 32 },
      padding: { left: k.space[3], right: k.space[3], top: 0, bottom: 0 },
      border_top: { color: k.line.edge, width: 1 },
    });
    __zi_set_style(sideFooterText, { font_size: k.fontSize.small, color: k.text.secondary });

    __zi_set_style(mainHeader, {
      height: { px: barH },
      padding: { left: 16, right: 12 + ins.right, top: 0, bottom: 0 },
      background: k.surface.window,
      border_bottom: { color: k.line.edge, width: 1 },
    });
    __zi_set_style(pageTitle, { font_size: 14, font_weight: 600, color: k.text.primary });

    __zi_set_style(mainContent, {
      background: k.surface.window,
      padding: { top: k.space[5], right: k.space[6], bottom: k.space[5], left: k.space[6] },
    });
    __zi_set_style(infoBanner, {
      padding: { top: 8, right: 12, bottom: 8, left: 12 },
      radius: k.radius.base,
      background: k.surface.panel,
      border: { color: k.line.edge, width: 1 },
    });
    __zi_set_style(insetsReadout, { font_size: k.fontSize.small, color: k.text.secondary });
  });

  zi.mount(root);
})();
