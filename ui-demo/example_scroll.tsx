import { Box, Column, Row, Text, Scrollable } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button } from "zi/ui";

// examples/ui-demo/example_scroll.zui — Scrollable showcase.
//
// SCROLL-V2 phase 1 ships the foundational state types (ScrollPosition,
// ScrollController, ScrollPhysics, Activity) but keeps input routing
// on the legacy `app.scroll_root` global. That means:
//   - PAGE-LEVEL Scrollable (the one wrapping engine_root in main.zig)
//     receives wheel + scrollbar drag — same as before.
//   - INNER Scrollables (the ones built by JSX) can be driven only by
//     programmatic API today (`zi.scrollTo`, `zi.scrollToWidget`,
//     `setScroll` from a callback). Wheel + drag routing to nested
//     scrollables is phase-2 work (ScrollRegistry + nested bubbling).
//
// This page exercises what phase 1 can demonstrate end-to-end:
//   1. Programmatic jump via `zi.scrollToWidget` (works today).
//   2. Live `scroll_y` readout via `zi.onScrollableScroll` (fires for
//      programmatic mutation too, not just wheel).
//   3. Explainer for the axis-limited fling fix (F1) — not visually
//      reproducible at the mouse, pinned by a widget-level test.

export function scrollPage() {
  // ---- Status callout --------------------------------------------------
  // 主题样式走 **effect + `__zi_set_style`**(同隔壁 `_shared.tsx` 的
  // `pageHeader` / `sectionLabel`)。**不能写成 `<Box style={function(){…}}>`** ——
  // 引擎 widget 的 `buildWithStyle` 只在构造时跑一次,整体 thunk 在那里调等于
  // 「读一次主题就再也不更新」,所以 `splitReactiveStyle` 直接硬报错。
  // (`Button` 那种预设可以收整体 thunk,因为它在**自己的主题 effect 里**调它 ——
  // 见 Demo.tsx 的导航按钮。两者的差别就在这里。)
  var statusBox = <Box>
    <Column gap={6}>
      <Text text="SCROLL-V2 (phase 1 + 2) — what works on this page:"/>
      <Text text="  • Programmatic API (zi.scrollToWidget, zi.scrollTo) — yes"/>
      <Text text="  • zi.onScrollableScroll callback — yes"/>
      <Text text="  • Mouse wheel on inner Scrollables — yes (phase 2 ScrollRegistry)"/>
      <Text text="  • Body drag on inner Scrollables — yes (phase 2 GestureArena, 8 px slop)"/>
      <Text text="  • Thumb drag on inner Scrollables — phase 3 (Scrollbar widget split)"/>
      <Text text="  • Page-level wheel + thumb drag — yes (unchanged from before)"/>
    </Column>
  </Box>;
  zi.createEffect(function () {
    var t = tk();
    if (!t.surface) return; // 主题还没就位
    __zi_set_style(statusBox, {
      background: t.surface.panel,
      border:     { color: t.line.edge, width: 1 },
      radius:     t.radius.base,
      padding:    { left: t.space[6], top: t.space[5], right: t.space[6], bottom: t.space[5] },
    });
  });

  // ---- Section 1: programmatic jump + live readout ---------------------
  var rows = [];
  for (var i = 1; i <= 100; i++) {
    rows.push(
      <Box style={{
        background: "#fafafa",
        padding:    { left: 12, top: 8, right: 12, bottom: 8 },
      }}>
        <Text text={"Item " + i}/>
      </Box>
    );
  }
  var scroll = <Scrollable max_height={200}>
    <Column gap={2}>{rows}</Column>
  </Scrollable>;

  // zi.onScrollableScroll fires on every offset change — programmatic
  // or future-wheel. Phase 1 only sees the programmatic path here.
  var liveY = zi.signal(0);
  zi.onScrollableScroll(scroll, function (y) { liveY.set(y); });
  var readout = <Text/>;
  zi.createEffect(function () {
    zi.setText(readout, "scroll_y = " + Math.round(liveY()) + " px");
  });

  var jumpBtns = <Row gap={8}>
    <Button text="Jump to 25"  variant="default" onClick={function () { zi.scrollToWidget(scroll, rows[24], 0); }} />
    <Button text="Jump to 50"  variant="default" onClick={function () { zi.scrollToWidget(scroll, rows[49], 0); }} />
    <Button text="Jump to 100" variant="default" onClick={function () { zi.scrollToWidget(scroll, rows[99], 0); }} />
    <Button text="Reset to top" variant="ghost"  onClick={function () { zi.scrollTo(scroll, 0, 0); }} />
  </Row>;

  // ---- Section: horizontal scroll (phase 2 enabled wheel routing) -------
  var hCells = [];
  for (var j = 1; j <= 30; j++) {
    hCells.push(
      <Box style={{
        background: "#e0e7ff",
        border:     { color: "#a5b4fc", width: 1 },
        radius:     4,
        padding:    { left: 14, top: 8, right: 14, bottom: 8 },
      }}>
        <Text text={"Cell " + j}/>
      </Box>
    );
  }
  var hScroll = <Scrollable horizontal={true}>
    <Row gap={8}>{hCells}</Row>
  </Scrollable>;

  // ---- Section 2: axis-limited fling explainer -------------------------
  // Not visually reproducible at the mouse (no diagonal flick). Pinned
  // by a widget-level e2e test.
  var f1Note = <Text text={
    "A diagonal touchpad gesture on a vertical-only Scrollable used to " +
    "terminate on tick 1 because the ballistic stored vel_x even though " +
    "the x-axis had no content to scroll. ClampingScrollPhysics." +
    "createBallistic now zeroes per-axis velocity when content fits the " +
    "viewport on that axis, so diagonal gestures still produce visible " +
    "vertical motion. Pinned by widget.test.\"scrollable: diagonal fling " +
    "on a vertical-only Scrollable travels in y only (F1 e2e)\"."
  }/>;

  return <Column gap={12}>
    {pageHeader("Scroll", "Scrollable — programmatic jump, wheel routing (SCROLL-V2 phase 2), state readout.")}

    {statusBox}

    {sectionLabel("HORIZONTAL — Shift+wheel or trackpad dx")}
    {hScroll}

    {sectionLabel("PROGRAMMATIC JUMP — zi.scrollToWidget / zi.scrollTo")}
    {scroll}
    {readout}
    {jumpBtns}

    {sectionLabel("AXIS-LIMITED FLING (SCROLL-V2 phase 1 fix, F1)")}
    {f1Note}
  </Column>;
}

export {};
