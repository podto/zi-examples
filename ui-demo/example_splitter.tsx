import { Box, Column, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Splitter } from "zi/ui";
import { Splitter as SplitterHeadless } from "zi/headless";

// examples/ui-demo/example_splitter.zui — Splitter preview page.
//
// Two tiers (see docs/headless.md):
//   1. THEMED COMPOUND — `zi.ui.Splitter` Root/Panel/Handle with default
//      theme styles. Shown with the resize EVENT (onResize) + a REMEMBERED
//      layout (a module-level `value` signal that survives navigation).
//   2. HEADLESS — `Splitter` from "zi/headless", fully custom. A nested “|-” IDE
//      layout whose handle is a render-prop SLOT reacting to drag/hover.

// Module-level → the dragged layout is remembered across page revisits.
var savedRowSizes = zi.signal(null);

export function splitterPage() {
  function note(txt, strong?) {
    var n = <Text/>;
    zi.setText(n, txt);
    zi.createEffect(function () {
      var t = tk();
      if (!t.text) return;
      __zi_set_style(n, { color: strong ? t.text.primary : t.text.secondary, font_size: t.fontSize.base });
    });
    return n;
  }

  // ---- 1. THEMED COMPOUND (imported above) -------------------------------
  // Live sizes read-out, driven by the onResize event.
  var readout = <Text/>;
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(readout, { color: t.text.muted, font_size: t.fontSize.base });
  });
  function showSizes(sizes) {
    var s = (sizes || []).map(function (v) { return Math.round(v) + "%"; }).join("  ·  ");
    zi.setText(readout, "onResize → [ " + s + " ]   (value signal remembers this across nav)");
  }

  var explorer = <Column gap={4}>{note("EXPLORER", true)}{note("▸ src")}{note("▸ assets")}{note("▸ build")}</Column>;
  var workspace = <Column gap={4}>
    {note("WORKSPACE", true)}
    {note("`<Splitter.Root><Splitter.Panel/>` —— 默认主题样式,结构即用。")}
    {note("拖动把手:onResize 实时回报尺寸,value 信号记住布局。")}
  </Column>;

  var themed = <Splitter.Root direction="row" style={{ height: 160 }} value={savedRowSizes} onResize={showSizes}>
    <Splitter.Panel defaultSize={30} min={15}>{explorer}</Splitter.Panel>
    <Splitter.Handle/>
    <Splitter.Panel defaultSize={70}>{workspace}</Splitter.Panel>
  </Splitter.Root>;
  // `.peek()` (NOT `savedRowSizes()`): this page builder runs INSIDE the
  // router's `createEffect` (Demo.zui), so a *tracked* read here would
  // subscribe the whole-page render to `savedRowSizes`. Then dragging the
  // themed split (→ `savedRowSizes.set`) would rebuild the entire page,
  // resetting the headless IDE split below and orphaning its drag handlers.
  showSizes(savedRowSizes.peek() || [30, 70]); // seed the read-out (untracked)

  // ---- 2. HEADLESS — custom “|-” IDE layout, custom handle slot ----------
  // Bespoke per-part thunks the CALLER owns (distinct look from the theme).
  function ideFrame()  { var t = tk(); if (!t.surface) return { height: 240 }; return { background: t.surface.window, border: { color: t.window.line, width: 1 }, radius: t.radius.base, height: 240 }; }
  function innerFill() { var t = tk(); if (!t.surface) return { height: 238 }; return { background: t.surface.window, height: 238 }; }
  function paneSidebar(){ var t = tk(); if (!t.surface) return {}; return { background: t.surface.panel,  padding: { left: 10, top: 8, right: 10, bottom: 8 } }; }
  function paneRight()  { var t = tk(); if (!t.surface) return {}; return { background: t.surface.window, padding: { left: 0, top: 0, right: 0, bottom: 0 } }; }
  function paneEditor() { var t = tk(); if (!t.surface) return {}; return { background: t.surface.window,    padding: { left: 10, top: 8, right: 10, bottom: 8 } }; }
  function paneTerm()   { var t = tk(); if (!t.surface) return {}; return { background: t.surface.control, padding: { left: 10, top: 8, right: 10, bottom: 8 } }; }
  function ideHandle()  { var t = tk(); if (!t.surface) return {}; return { base: { background: t.surface.panelPress }, hover: { background: t.line.edge }, active: { background: t.accent.fill } }; }

  // Custom handle SLOT (render-prop): a bar that follows live drag/hover.
  function dragBarV(state) {
    var bar = <Box/>;
    zi.createEffect(function () {
      var t = tk(); if (!t.surface) return;
      __zi_set_style(bar, { width: 2, height: 22, radius: 1, background: state.dragging() ? t.accent.base : (state.hovered() ? t.text.primary : t.text.muted) });
    });
    return bar;
  }
  function dragBarH(state) {
    var bar = <Box/>;
    zi.createEffect(function () {
      var t = tk(); if (!t.surface) return;
      __zi_set_style(bar, { width: 22, height: 2, radius: 1, background: state.dragging() ? t.accent.base : (state.hovered() ? t.text.primary : t.text.muted) });
    });
    return bar;
  }

  var outer = SplitterHeadless.create({ direction: "row" });
  var inner = SplitterHeadless.create({ direction: "column" });

  var editor   = <Column gap={4}>{note("EDITOR · main.zig", true)}{note("pub fn main() !void {")}{note("    try app.run();")}{note("}")}</Column>;
  var terminal = <Column gap={4}>{note("TERMINAL", true)}{note("$ zig build run")}{note("info: 550 tests passed")}</Column>;
  var sidebar  = <Column gap={4}>{note("FILES", true)}{note("▾ src")}{note("  main.zig")}{note("  app.zig")}{note("▸ tests")}</Column>;

  var innerSplit = <inner.Root style={innerFill}>
    <inner.Panel defaultSize={65} style={paneEditor}>{editor}</inner.Panel>
    <inner.Handle style={ideHandle}>{dragBarH}</inner.Handle>
    <inner.Panel defaultSize={35} style={paneTerm}>{terminal}</inner.Panel>
  </inner.Root>;

  var ideSplit = <outer.Root style={ideFrame}>
    <outer.Panel defaultSize={24} min={14} style={paneSidebar}>{sidebar}</outer.Panel>
    <outer.Handle style={ideHandle}>{dragBarV}</outer.Handle>
    <outer.Panel defaultSize={76} style={paneRight}>{innerSplit}</outer.Panel>
  </outer.Root>;

  return <Column gap={12}>
    {pageHeader("Splitter", "Themed compound + headless. Resize event · remembered layout · custom handle slot. See docs/headless.md.")}

    {sectionLabel("THEMED — <Splitter.Root><Splitter.Panel/> · default styles · value + onResize")}
    {themed}
    {readout}

    {sectionLabel("HEADLESS — custom “|-” IDE layout · render-prop handle slot (drag-reactive)")}
    {ideSplit}
  </Column>;
}

export {};
