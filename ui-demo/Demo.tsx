// Named imports — each example_*.zui exports a single `XPage` builder.
// Switched from side-effect imports + `globalThis.XPage = XPage` to this
// pattern so esbuild's IIFE rename heuristic can't strand references
// inside the `pages` map below. See [[zi-zui-cross-file-helpers]] in
// memory for the longer rationale.
import { accordionPage } from "./example_accordion.tsx";
import { buttonsPage   } from "./example_button.tsx";
import { checkboxPage  } from "./example_checkbox.tsx";
import { chromePage    } from "./example_chrome.tsx";
import { datatablePage } from "./example_datatable.tsx";
import { dialogPage    } from "./example_dialog.tsx";
import { feedbackPage  } from "./example_feedback.tsx";
import { formPage      } from "./example_form.tsx";
import { headlessPage  } from "./example_headless.tsx";
import { menuPage      } from "./example_menu.tsx";
import { popoverPage   } from "./example_popover.tsx";
import { radioPage     } from "./example_radio.tsx";
import { regionPage    } from "./example_region.tsx";
import { scrollPage    } from "./example_scroll.tsx";
import { selectPage    } from "./example_select.tsx";
import { comboboxPage } from "./example_combobox.tsx";
import { dropzonePage } from "./example_dropzone.tsx";
import { dividerPage } from "./example_divider.tsx";
import { treePage } from "./example_tree.tsx";
import { statusPage } from "./example_status.tsx";
import { chartsPage } from "./example_charts.tsx";
import { tabbarPage  } from "./example_tabbar.tsx";
import { sliderPage    } from "./example_slider.tsx";
import { splitterPage   } from "./example_splitter.tsx";
import { switchPage    } from "./example_switch.tsx";
import { tablePage     } from "./example_table.tsx";
import { tabsPage      } from "./example_tabs.tsx";
import { carouselPage  } from "./example_carousel.tsx";
import { tooltipPage   } from "./example_tooltip.tsx";
import { backdropFilterPage } from "./example_backdrop_filter.tsx";

import { Box, Column, Row, Text, Image, Input, Textarea } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button, Dialog, Popover, Tooltip, setTheme, useTokens } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";
import darkTheme from "zi/ui/themes/dark";

// examples/ui-demo — the canonical zi component showcase. Layout:
// left = component menu, right = selected component's demo + usage.
//
// Iteration plan tracked at the bottom of this file.
//
// Authored in JSX (`.zui`), transpiled at build time by `zuic`. Reads
// theme tokens via `useTokens()` so swapping default ↔ dark
// reflows immediately.

// ---- Theme switch (default = Beacon-light, dark = Beacon-dark) ------
var themeName = zi.signal("default");
zi.createEffect(function () {
  setTheme(themeName() === "dark" ? darkTheme : defaultTheme);
});
// 页面滚动条跟主题(`theme.styles.Scrollbar`,只有拇指)走,不在这里显式覆盖 ——
// `__zi_set_scrollbar` 会让 scroll_root 脱离主题。

// ---- Page selection -------------------------------------------------
var page = zi.signal("buttons");

// ---- Side nav -------------------------------------------------------
// Each nav entry is the headless <Button> driven by:
//   - a `checked` signal tracking `page() === key` (the active item),
//   - a theme-reactive `style` thunk carrying the nav look (transparent
//     bg; hover/pressed/checked overlays from theme tokens). The thunk
//     is re-evaluated inside the component's effect, so a theme swap
//     reflows the nav automatically.
function navItem(key, label) {
  var active = zi.signal(page() === key);
  zi.createEffect(function () { active.set(page() === key); });
  return <Button
    text={label}
    checked={active}
    onClick={function () { page.set(key); }}
    style={function () {
      var t = tk();
      if (!t.surface) return {}; // theme not ready yet
      return {
        background: "transparent",
        color:      t.text.primary,
        padding:    { left: 12, top: 6, right: 12, bottom: 6 },
        radius:     t.radius.base,
        font_size:  t.fontSize.title,
        font_weight: t.fontWeight.medium,
        box_shadow: [],
        border:     { color: "transparent", width: 1 },
        hover:    { background: t.surface.panelHover },
        pressed:  { background: t.surface.panelPress },
        checked:  { background: t.accent.fill, color: t.accent.text },
      };
    }} />;
}

// Nav rail — a Box (StyledBox host) carries bg + right divider.
var navInner = <Column gap={2}>
  {navItem("buttons",   "Buttons")}
  {navItem("checkbox",  "Checkbox")}
  {navItem("radio",     "Radio")}
  {navItem("switch",    "Switch")}
  {navItem("slider",    "Slider · Number")}
  {navItem("chrome",    "Badge·Avatar·Card·Pager")}
  {navItem("tabs",      "Tabs")}
  {navItem("carousel",  "Carousel")}
  {navItem("tooltip",   "Tooltip")}
  {navItem("popover",   "Popover")}
  {navItem("menu",      "Menu")}
  {navItem("dialog",    "Dialog")}
  {navItem("accordion", "Accordion")}
  {navItem("inputs",    "Input · Textarea")}
  {navItem("headless",  "Headless · Input")}
  {navItem("select",    "Select")}
  {navItem("combobox",  "Combobox")}
  {navItem("dropzone",  "DropZone")}
  {navItem("tabbar",    "TabBar")}
  {navItem("table",     "Table")}
  {navItem("datatable", "DataTable")}
  {navItem("feedback",  "Feedback")}
  {navItem("form",      "Form")}
  {navItem("scroll",    "Scroll")}
  {navItem("splitter",  "Splitter")}
  {navItem("divider",   "Divider")}
  {navItem("tree",      "Tree")}
  {navItem("status",    "Status · Tag · Meter")}
  {navItem("charts",    "Charts · Line · Pie")}
  {navItem("gradients", "Gradients")}
  {navItem("backdrop",  "Backdrop Filter")}
  {navItem("images",    "Images")}
  {navItem("overlays",  "Overlays")}
  {navItem("region",    "Region Select")}
  {navItem("theme",     "Theme")}
</Column>;
// Width is set SYNCHRONOUSLY here (not only inside the theme effect
// below) so the nav has a stable 200px from the very first layout pass.
// If width lived only in the theme effect (which early-returns until the
// theme is ready), the nav would measure 0 on any layout that runs before
// the effect — and a flex sibling (CSS `flex:1`, basis 0) would then grab
// the FULL row width (nav not subtracted). On the DataTable page that
// transient wide viewport shrinks the body's horizontal max-scroll to a
// few px, and the re-clamp in Scrollable.layoutFn pins scroll_x there —
// "the h-scrollbar only moves a sliver and never reaches the end".
var nav = <Box style={{ width: { px: 200 } }}>{navInner}</Box>;
zi.createEffect(function () {
  var t = tk();
  if (!t.surface) return;
  __zi_set_style(nav, {
    background: t.surface.panel,
    padding:    { left: 8, top: 12, right: 8, bottom: 12 },
    border:     { color: t.line.edge, width: 1 },
    width:      { px: 200 },
  });
});

// ---- Page content area ----------------------------------------------
// pageHeader / sectionLabel live in `_shared.zui` (named import at top
// of this file). They were inline here before — moved out so esbuild's
// IIFE rename heuristic can't strand imported-page references. See
// [[zi-zui-cross-file-helpers]] in memory for the rationale.

function gradientSwatch(label, css) {
  var box = <Box/>;
  var lbl = <Text/>;
  zi.setText(lbl, label);
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(lbl, { color: "white", font_size: t.fontSize.base, font_weight: t.fontWeight.medium });
  });
  __zi_set_style(box, {
    background: css,
    padding:    { left: 12, top: 28, right: 12, bottom: 8 },
    radius:     6,
    width:      { px: 140 },
    height:     { px: 80 },
  });
  zi.setChildren(box, [lbl]);
  return box;
}

function gradientsPage() {
  return <Column gap={16}>
    {pageHeader("Gradients", "linear-gradient — angle · keywords · multi-stop.")}
    {sectionLabel("DIRECTION")}
    <Row gap={8}>
      {gradientSwatch("to bottom",       "linear-gradient(to bottom, #6366f1, #8b5cf6)")}
      {gradientSwatch("to right",        "linear-gradient(to right, #f59e0b, #ef4444)")}
      {gradientSwatch("to bottom right", "linear-gradient(to bottom right, #10b981, #3b82f6)")}
      {gradientSwatch("135deg",          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)")}
    </Row>
    {sectionLabel("MULTI-STOP")}
    <Row gap={8}>
      {gradientSwatch("3 stops",    "linear-gradient(to right, #f43f5e, #f59e0b, #22c55e)")}
      {gradientSwatch("4 stops",    "linear-gradient(90deg, #6366f1 0%, #8b5cf6 33%, #ec4899 66%, #ef4444 100%)")}
      {gradientSwatch("auto pos",   "linear-gradient(to bottom, #0ea5e9, #6366f1, #8b5cf6)")}
    </Row>
    {sectionLabel("BUTTON GRADIENT")}
    <Row gap={8}>
      <Button text="Gradient CTA" style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color:  "white", border: { color: "#764ba2", width: 1 },
        padding: { left: 16, top: 6, right: 16, bottom: 6 },
        radius: 6, font_size: 13, font_weight: 600,
        hover:   { background: "linear-gradient(135deg, #5a67d8 0%, #6b3fa0 100%)" },
        pressed: { translate_y: 1 },
      }} />
      <Button text="Sunset" style={{
        background: "linear-gradient(to right, #f59e0b, #ef4444)",
        color:  "white", border: { color: "#ef4444", width: 1 },
        padding: { left: 16, top: 6, right: 16, bottom: 6 },
        radius: 6, font_size: 13, font_weight: 600,
        hover:   { background: "linear-gradient(to right, #d97706, #dc2626)" },
        pressed: { translate_y: 1 },
      }} />
    </Row>
  </Column>;
}

function overlaysPage() {
  // Import-component overlays (zi/ui), not the legacy embedded
  // `zi.ui.Dialog.create/bind/Trigger` namespace. Popover/Tooltip take the
  // trigger as children; Dialog mounts off an `open` signal.
  var dlgOpen = zi.signal(false);
  var notifBody = <Column gap={4}>
    <Text text="Notifications"/>
    <Text text="You have 3 unread messages."/>
  </Column>;
  return <Column gap={12}>
    {pageHeader("Overlays", "Dialog · Popover · Tooltip. Card chrome via Modal.surface_style.")}
    <Row gap={8}>
      <Button text="Open dialog" onClick={function () { dlgOpen.set(true); }} />
      <Popover content={notifBody}><Button text="Toggle popover" /></Popover>
      <Tooltip tip="Press ⌘K to open command bar"><Button text="Hover for tip" /></Tooltip>
    </Row>
    <Dialog open={dlgOpen} title="Edit profile"
            description="Make changes to your profile here."
            actions={<Button text="Close" onClick={function () { dlgOpen.set(false); }} />} />
  </Column>;
}

function themePage() {
  var lbl = <Text/>;
  zi.createEffect(function () {
    zi.setText(lbl, "Active theme: " + themeName() + "  (Beacon " + (themeName() === "dark" ? "dark" : "light") + ")");
  });
  var swap = <Button text="Switch theme" onClick={function () {
    themeName.set(themeName() === "default" ? "dark" : "default");
  }} />;
  zi.createEffect(function () {
    var t = tk();
    if (!t.accent) return;
    __zi_set_style(swap, {
      background: t.accent.fill, color: t.accent.text,
      height: t.height.md,
      padding: { left: t.pad.controlX, top: 0, right: t.pad.controlX, bottom: 0 },
      radius: t.radius.base,
      border: { color: t.accent.fill, width: 1 },
      font_size: t.fontSize.base, font_weight: t.fontWeight.medium,
      hover: { background: t.accent.fillHover, border: { color: t.accent.fillHover, width: 1 } },
    });
  });
  return <Column gap={12}>
    {pageHeader("Theme", "Toggle between Beacon-light and Beacon-dark. All token consumers re-render.")}
    {lbl}
    {swap}
  </Column>;
}

// ---- data: URL helpers ----------------------------------------------
// Small violet-to-pink gradient SVG, pre-encoded as base64 data: URL.
var _inlineSvg = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNjAiIGhlaWdodD0iMTAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjNjM2NmYxIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjZWM0ODk5Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjE2MCIgaGVpZ2h0PSIxMDAiIGZpbGw9InVybCgjZykiIHJ4PSI2Ii8+PC9zdmc+';

function imageCard(label, src, w, h, radius, fit) {
  var img = <Image src={src} width={w} height={h} radius={radius || 0} fit={fit || "fill"} />;
  var lbl = <Text/>;
  zi.setText(lbl, label);
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(lbl, {
      color:      t.text.secondary,
      font_size:  t.fontSize.base,
    });
  });
  var card = <Box/>;
  zi.createEffect(function () {
    var t = tk();
    if (!t.surface) return;
    __zi_set_style(card, {
      background: t.surface.panel,
      border:     { color: t.line.edge, width: 1 },
      padding:    { left: 8, top: 8, right: 8, bottom: 8 },
      radius:     6,
    });
  });
  zi.setChildren(card, [img, lbl]);
  return card;
}

function imagesPage() {
  return <Column gap={16}>
    {pageHeader("Images", "Local SVG · data: URL · object-fit: fill / contain / cover.")}

    {sectionLabel("LOCAL FILE (SVG)")}
    <Row gap={12}>
      {imageCard("fill",    "examples/ui-demo/assets/zi-logo.svg",       120, 80, 8, "fill")}
      {imageCard("contain", "examples/ui-demo/assets/zi-logo.svg",       120, 80, 8, "contain")}
      {imageCard("cover",   "examples/ui-demo/assets/zi-logo.svg",       120, 80, 8, "cover")}
      {imageCard("r=999",   "examples/ui-demo/assets/zi-logo.svg",       80,  80, 999, "cover")}
    </Row>

    {sectionLabel("LOCAL FILE (SVG, wide)")}
    <Row gap={12}>
      {imageCard("fill",    "examples/ui-demo/assets/gradient-swatch.svg", 160, 80, 6, "fill")}
      {imageCard("contain", "examples/ui-demo/assets/gradient-swatch.svg", 120, 80, 6, "contain")}
      {imageCard("cover",   "examples/ui-demo/assets/gradient-swatch.svg", 120, 80, 6, "cover")}
    </Row>

    {sectionLabel("DATA: URL (inline SVG)")}
    <Row gap={12}>
      {imageCard("fill",    _inlineSvg, 160, 100, 8,   "fill")}
      {imageCard("contain", _inlineSvg, 100, 100, 8,   "contain")}
      {imageCard("cover",   _inlineSvg, 100, 100, 8,   "cover")}
      {imageCard("circle",  _inlineSvg, 80,  80,  999, "cover")}
    </Row>

    {sectionLabel("NATURAL SIZE (no explicit size)")}
    <Row gap={8}>
      {imageCard("120×120", "examples/ui-demo/assets/zi-logo.svg", null, null, 4, "fill")}
    </Row>
  </Column>;
}

function inputsPage() {
  // ---- Live uncontrolled single-line input --------------------------------
  var liveVal = zi.signal("");
  var live = <Input placeholder="Type something…" onChange={function (v) { liveVal.set(v); }} />;
  var liveLabel = <Text/>;
  zi.createEffect(function () {
    zi.setText(liveLabel, 'Value: "' + liveVal() + '"');
  });

  // ---- States -------------------------------------------------------------
  var dis  = <Input placeholder="Disabled"      disabled={true}  />;
  var ro   = <Input value="Readonly value"      readonly={true}  />;
  var pwd  = <Input placeholder="Password…"     password={true}  />;
  var maxIn = <Input placeholder="Max 12 chars" maxLength={12}   />;

  // ---- Controlled textarea with character count --------------------------
  var taVal = zi.signal("");
  var ta = <Textarea placeholder={"Multi-line editor…\n(Up/Down, Home/End per line)"} rows={5}
              onChange={function (v) { taVal.set(v); }} />;
  var taCount = <Text/>;
  zi.createEffect(function () {
    zi.setText(taCount, taVal().length + " chars");
  });

  // ---- Readonly textarea --------------------------------------------------
  var taro = <Textarea value={"Readonly textarea\nLine two\nLine three"} readonly={true} rows={3} />;

  // ---- Custom-styled textarea (font · gradient bg · border) --------------
  // Per-call `style` fully overrides the theme default; rebuilt on theme
  // change so the gradient/border track the active preset.
  var customTa = <Textarea rows={4}
    placeholder={"// custom-styled editor\nmonospace · gradient background · accent border"} />;
  zi.createEffect(function () {
    var t = tk();
    if (!t.surface) return;
    __zi_set_style(customTa, {
      fontFamily:  "monospace",
      fontSize:    13,
      color:       t.text.primary,
      background:  "linear-gradient(150deg, " + t.surface.panel + ", " + t.surface.panelPress + ")",
      border:      { color: t.accent.base, width: 1.5 },
      radius:      t.radius.raised,
      padding:     { left: 12, top: 10, right: 12, bottom: 10 },
      focus:       { border: { color: t.accent.base, width: 1.5 } },
    });
  });

  // ---- Controlled input (signal → input → signal) ------------------------
  var ctrlSig = zi.signal("hello");
  var ctrlInp = <Input onChange={function (v) { ctrlSig.set(v); }} />;
  zi.createEffect(function () { zi.setInputValue(ctrlInp, ctrlSig()); });
  var ctrlReset = <Button text="Reset" onClick={function () { ctrlSig.set("hello"); }} />;
  zi.createEffect(function () {
    var t = tk();
    if (!t.accent) return;
    __zi_set_style(ctrlReset, {
      background: t.accent.fill, color: t.accent.text,
      padding: { left: 8, top: 4, right: 8, bottom: 4 },
      radius: t.radius.base, font_size: t.fontSize.base,
      hover: { background: t.accent.fillHover },
    });
  });

  return <Column gap={12}>
    {pageHeader("Input · Textarea", "Single-line and multi-line text editing. Ctrl+C/X/V, drag-select, word-nav.")}

    {sectionLabel("SINGLE-LINE")}
    <Row gap={8}>{live}{liveLabel}</Row>

    {sectionLabel("CONTROLLED (signal ↔ input)")}
    <Row gap={8}>{ctrlInp}{ctrlReset}</Row>

    {sectionLabel("STATES")}
    <Row gap={8}>{dis}{ro}{pwd}</Row>

    {sectionLabel("MAX LENGTH (12)")}
    {maxIn}

    {sectionLabel("MULTI-LINE TEXTAREA")}
    {ta}
    {taCount}

    {sectionLabel("READONLY TEXTAREA")}
    {taro}

    {sectionLabel("CUSTOM STYLE (font · gradient · border)")}
    {customTa}
  </Column>;
}

var pages = {
  buttons:   buttonsPage,
  checkbox:  checkboxPage,   // defined in examples/ui-demo/example_checkbox.zui
  radio:     radioPage,      // defined in examples/ui-demo/example_radio.zui
  switch:    switchPage,     // defined in examples/ui-demo/example_switch.zui
  slider:    sliderPage,     // defined in examples/ui-demo/example_slider.zui
  chrome:    chromePage,     // defined in examples/ui-demo/example_chrome.zui
  tabs:      tabsPage,       // defined in examples/ui-demo/example_tabs.zui
  carousel:  carouselPage,   // defined in examples/ui-demo/example_carousel.tsx
  tooltip:   tooltipPage,    // defined in examples/ui-demo/example_tooltip.zui
  popover:   popoverPage,    // defined in examples/ui-demo/example_popover.zui
  menu:      menuPage,       // defined in examples/ui-demo/example_menu.zui
  dialog:    dialogPage,     // defined in examples/ui-demo/example_dialog.zui
  accordion: accordionPage,  // defined in examples/ui-demo/example_accordion.zui
  inputs:    inputsPage,
  headless:  headlessPage,
  select:    selectPage,     // defined in examples/ui-demo/example_select.zui
  combobox:  comboboxPage,   // defined in examples/ui-demo/example_combobox.tsx
  dropzone:  dropzonePage,   // defined in examples/ui-demo/example_dropzone.tsx
  tabbar:    tabbarPage,     // defined in examples/ui-demo/example_tabbar.tsx
  table:     tablePage,      // defined in examples/ui-demo/example_table.zui
  datatable: datatablePage,  // defined in examples/ui-demo/example_datatable.zui
  feedback:  feedbackPage,   // defined in examples/ui-demo/example_feedback.zui
  form:      formPage,       // defined in examples/ui-demo/example_form.zui
  scroll:    scrollPage,     // defined in examples/ui-demo/example_scroll.zui
  splitter:  splitterPage,   // defined in examples/ui-demo/example_splitter.zui
  divider:   dividerPage,    // defined in examples/ui-demo/example_divider.tsx
  tree:      treePage,       // defined in examples/ui-demo/example_tree.tsx
  status:    statusPage,     // defined in examples/ui-demo/example_status.tsx
  charts:    chartsPage,     // defined in examples/ui-demo/example_charts.tsx
  gradients: gradientsPage,
  backdrop:  backdropFilterPage, // defined in examples/ui-demo/example_backdrop_filter.tsx
  images:    imagesPage,
  overlays:  overlaysPage,
  region:    regionPage,     // defined in examples/ui-demo/example_region.zui
  theme:     themePage,
};
var current = null; // { value, dispose } — createRoot handle for the current page

// ---- Content pane — Box host gives padding + bg ---------------------
// `flex` claims the remaining horizontal space after the nav's fixed
// 200px. Height is content-driven (the outer Scrollable in main.zig
// hands us unbounded main-axis budget).
var contentInner = <Column gap={12}/>;
var content = <Box flex>{contentInner}</Box>;
zi.createEffect(function () {
  var t = tk();
  if (!t.surface) return;
  __zi_set_style(content, {
    background: t.surface.window,
    padding:    { left: 24, top: 20, right: 24, bottom: 20 },
  });
});
zi.createEffect(function () {
  var key = page();
  // Cancel tweens from the departing page (animated widgets like
  // Spinner/Skeleton would keep ticking inside anim_mgr).
  zi.cancelAllTweens();
  // Wrap each page in zi.createRoot so the page's effects, signals,
  // and elements are owned by a child scope. Disposing the old scope
  // cascades: child scopes → effects → signals → elements — the
  // complete teardown that disposeSubtree alone couldn't provide.
  var fn = pages[key];
  var next;
  if (typeof fn === "function") {
    next = zi.createRoot(fn);
  } else {
    var available = Object.keys(pages).join(", ");
    var msg = "ui-demo: no page registered for key '" + key + "'. Available: " + available;
    console.error(msg);
    next = zi.createRoot(function () {
      return <Box style={{
        background: "#fee2e2",
        border: { color: "#dc2626", width: 1 },
        padding: { left: 16, top: 12, right: 16, bottom: 12 },
        radius: 4,
      }}>
        <Text text={"⚠ " + msg}/>
      </Box>;
    });
  }
  // `!= null` not truthiness: element ids start at 0, so a valid id 0 is
  // falsy and would wrongly clear the page. createRoot returns
  // `value: undefined` only when the scope failed to push.
  zi.setChildren(contentInner, next.value != null ? [next.value] : []);
  current?.dispose();
  current = next;
});

// `align="start"` keeps the nav rail top-anchored as page-content
// height varies. The Row itself can't be `flex`'d — engine_root sits
// inside a Scrollable, so an unbounded main axis would resolve `flex`
// to ∞ and freeze the layout pass.
zi.mount(<Row gap={0} align="start">{nav}{content}</Row>);

// ---- Iteration plan -------------------------------------------------
// v1 (this file): nav + content swap + 4 pages, all theme-reactive.
// v2: per-page "code sample" panel; Tabs / Accordion / Menu Sub pages.
// v3: token swatch grid page (renders all tokens.md colors live).
// v4: deep-link nav (#hash routing) so URL preserves selection.
