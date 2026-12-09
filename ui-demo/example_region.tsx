import { Box, Column, Control, Row, Stack, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button } from "zi/ui";

// examples/ui-demo/example_region.zui — "drag to select a region" demo.
//
// The reachable, in-app slice of a screenshot tool's selection UX: press
// inside the canvas, drag a marquee, release. Four dim rectangles around
// the selection turn it into a bright "hole" (the classic snip look);
// a live W×H chip tracks the box. A tiny drag (or a plain click) clears.
//
// Exercises exactly the primitives zi has today:
//   - Control onPress(x,y) / onDragMove(dx,dy) / onRelease  → drag tracking
//   - zi.absRect(id)                                        → window→canvas coords
//   - Stack + margin-based __zi_set_style                   → absolute placement
// What it can NOT do (and why a real tool needs more) is documented on
// the page itself: no global hotkey, no fullscreen/topmost overlay, no
// screen pixel capture — see the chat gap analysis.

export function regionPage() {
  var CW = 720, CH = 420;             // the fake "desktop" canvas
  var sel = zi.signal(null);          // {x,y,w,h} in canvas-local px, or null
  var active = zi.signal(false);      // true mid-drag
  var sx = 0, sy = 0;                 // drag start, canvas-local

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(v, hi)); }
  function rectOf(ax, ay, bx, by) {
    var x  = clamp(Math.min(ax, bx), 0, CW);
    var y  = clamp(Math.min(ay, by), 0, CH);
    var x2 = clamp(Math.max(ax, bx), 0, CW);
    var y2 = clamp(Math.max(ay, by), 0, CH);
    return { x: x, y: y, w: x2 - x, h: y2 - y };
  }

  // ---- canvas layers (z-stacked; relative children offset via margin) ----
  var screen   = <Box/>;                       // the "desktop" backdrop
  var win1 = <Box/>, win2 = <Box/>, win3 = <Box/>; // fake windows for texture
  var dimT = <Box/>, dimB = <Box/>, dimL = <Box/>, dimR = <Box/>; // dim ring
  var selBox   = <Box/>;                       // selection border (no fill)
  var sizeLbl  = <Text/>;
  var sizeChip = <Box>{sizeLbl}</Box>;         // W×H readout
  var hint     = <Text/>;
  zi.setText(hint, "在画布内按住拖动以框选 — 松开保留，轻点清除");

  // Topmost transparent Control captures the drag.
  var capture = <Control
    onPress={function (x, y) {
      var r = zi.absRect(capture);
      var ox = r ? r.x : 0, oy = r ? r.y : 0;
      sx = clamp(x - ox, 0, CW);
      sy = clamp(y - oy, 0, CH);
      active.set(true);
      sel.set({ x: sx, y: sy, w: 0, h: 0 });
    }}
    onDragMove={function (dx, dy) {
      if (!active()) return;
      sel.set(rectOf(sx, sy, sx + dx, sy + dy));
    }}
    onRelease={function () {
      active.set(false);
      var s = sel();
      if (s && (s.w < 4 || s.h < 4)) sel.set(null); // tap / micro-drag = clear
    }}/>;

  function box(b, x, y, w, h, extra?) {
    var st = {
      margin: { left: Math.round(x), top: Math.round(y), right: 0, bottom: 0 },
      width:  { px: Math.max(0, Math.round(w)) },
      height: { px: Math.max(0, Math.round(h)) },
    };
    __zi_set_style(b, zi.mergeStyles(st, extra));
  }

  var DIM = "rgba(10,14,28,0.58)";

  // Static backdrop + fake windows (set once; not reactive).
  __zi_set_style(screen, { width: { px: CW }, height: { px: CH }, background: "#2b3450", radius: 8 });
  box(win1, 60,  50, 240, 150, { background: "#4f6bd6", radius: 6 });
  box(win2, 360, 90, 280, 180, { background: "#3aa6a0", radius: 6 });
  box(win3, 150, 250, 360, 120, { background: "#d08a3e", radius: 6 });

  // Reactive selection / dim ring / size chip.
  zi.createEffect(function () {
    var s = sel();
    if (!s) {
      box(dimT, 0, 0, 0, 0); box(dimB, 0, 0, 0, 0);
      box(dimL, 0, 0, 0, 0); box(dimR, 0, 0, 0, 0);
      box(selBox, 0, 0, 0, 0);
      box(sizeChip, 0, 0, 0, 0);
      return;
    }
    box(dimT, 0,           0,           CW,                    s.y,                  { background: DIM });
    box(dimB, 0,           s.y + s.h,   CW,                    CH - (s.y + s.h),     { background: DIM });
    box(dimL, 0,           s.y,         s.x,                   s.h,                  { background: DIM });
    box(dimR, s.x + s.w,   s.y,         CW - (s.x + s.w),      s.h,                  { background: DIM });
    box(selBox, s.x, s.y, s.w, s.h, { background: "transparent", border: { color: "#1a7fe8", width: 2 } });
    zi.setText(sizeLbl, Math.round(s.w) + " × " + Math.round(s.h));
    // Chip shrink-wraps to the label. The hide branch parks it at width/
    // height px:0; __zi_set_style MERGES, so we must explicitly reset both
    // to "auto" here — otherwise the lingering px:0 wraps the text one
    // glyph per line.
    __zi_set_style(sizeChip, {
      margin:     { left: Math.round(s.x), top: Math.max(0, Math.round(s.y) - 24), right: 0, bottom: 0 },
      width:       "auto",
      height:      "auto",
      background:  "#1a7fe8",
      radius:      4,
      padding:     { left: 6, top: 2, right: 6, bottom: 2 },
    });
    __zi_set_style(sizeLbl, { color: "#ffffff", font_size: 12 });
  });

  // hint text colour from theme
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(hint, { color: t.text.secondary, font_size: t.fontSize.base });
  });

  // Give the capture Control the full canvas footprint so a press lands
  // anywhere inside it. Transparent → the layers below show through.
  __zi_set_style(capture, { width: { px: CW }, height: { px: CH } });

  var canvas = Stack({}, [screen, win1, win2, win3, dimT, dimB, dimL, dimR, selBox, sizeChip, capture]);

  // Status line + a Clear button.
  var statusLbl = <Text/>;
  zi.createEffect(function () {
    var s = sel();
    zi.setText(statusLbl, s
      ? ("选区: x=" + Math.round(s.x) + " y=" + Math.round(s.y) + "  " + Math.round(s.w) + "×" + Math.round(s.h))
      : "选区: (无)");
    var t = tk();
    if (t.text) __zi_set_style(statusLbl, { color: t.text.primary, font_size: t.fontSize.base });
  });

  return <Column gap={12}>
    {pageHeader("Region Select", "拖框选区 — 截屏工具选择交互的「应用内」可达部分。")}
    {sectionLabel("CANVAS (模拟桌面)")}
    {hint}
    <Box>{canvas}</Box>
    <Row gap={8} align="center">
      <Button text="清除选区" variant="default" onClick={function () { sel.set(null); }} />
      {statusLbl}
    </Row>
    {sectionLabel("受阻能力 (真实工具需要、当前缺失)")}
    {(function () {
      var t = <Text/>;
      zi.setText(t, "• 系统级全局热键  • 全屏/置顶/多显示器遮罩  • 屏幕像素捕获  • 十字光标");
      zi.createEffect(function () { var k = tk(); if (k.text) __zi_set_style(t, { color: k.text.secondary, font_size: k.fontSize.base }); });
      return t;
    })()}
  </Column>;
}

export {};
