import { Box, Column, Row, Text, Show, Divider, Input } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button, ButtonGroup, Link, ToggleGroup, Spinner, icons } from "zi/ui";
import { Button as HeadlessButton } from "zi/headless";

// examples/ui-demo/example_button.tsx — the ui-demo preview page for the
// Button component. esbuild bundles it via the named import in Demo.tsx, so
// `buttonsPage` is in scope for Demo.tsx's nav + page map. Declares functions
// only — no top-level side effects.
//
// Shows: the 5 variants + disabled; sizes; fully-custom `style` cascades;
// prefix/suffix/icon-only icons; LOADING (preset `loading` folds into the
// headless reactive `disabled` and overlays a centred Spinner, width steady);
// a pure-headless custom loading button driven by the SAME signal (proves
// loading needs no preset support); a FOCUS hint (Tab shows the 2px ring); a
// toolbar of ghost icon-buttons; and a ToggleGroup.

// Pure-headless loading: NO preset. The same `busy` signal drives the
// headless Button's reactive `disabled` (suppresses activation) AND, via
// `<Show>`, what the caller chooses to render. Proves loading needs no
// special component support — it's just disabled + your own content.
function headlessLoadingBtn(busy) {
  var b = HeadlessButton.create({ disabled: busy });
  var style = {
    background: "#1a7fe8", color: "#fff",
    border: { color: "#1a7fe8", width: 1 },
    padding: { left: 12, top: 4, right: 12, bottom: 4 },
    radius: 2, font_size: 12, font_weight: 500,
    hover:    { background: "#0f6ccc" },
    pressed:  { background: "#0d59b3", box_shadow: "inset 0 2px 3px -1px rgba(0,0,0,0.28)" },
    disabled: { opacity: 0.85 },
  };
  var label = <Text/>;
  zi.setText(label, "Run (headless)");
  zi.createEffect(function () { __zi_set_style(label, { color: "#fff", font_size: 12 }); });
  return <b.Trigger style={style}>
    <Show when={function () { return !busy(); }}>{function () { return label; }}</Show>
    <Show when={function () { return busy(); }}>{function () { return zi.h(Spinner, { color: "#fff" }, []); }}</Show>
  </b.Trigger>;
}

export function buttonsPage() {
  var loading = zi.signal(false);
  return <Column gap={12}>
    {pageHeader("Button", "Default · Primary · Soft · Danger · Ghost · Outline · Disabled.")}
    {sectionLabel("VARIANTS")}
    <Row gap={8}>
      <Button text="Default"  variant="default"  />
      <Button text="Primary"  variant="primary"  />
      <Button text="Soft"     variant="soft"     />
      <Button text="Danger"   variant="danger"   />
      <Button text="Ghost"    variant="ghost"    />
      <Button text="Outline"  variant="outline"  />
      <Button text="Disabled" variant="disabled" />
    </Row>
    {sectionLabel("DISABLED — primary/danger 用功能色禁用态(实色变浅 + 文字变暗,非透明)")}
    <Row gap={8}>
      <Button text="Primary"  variant="primary" disabled={true} />
      <Button text="Danger"   variant="danger"  disabled={true} />
      <Button text="Soft"     variant="soft"    disabled={true} />
      <Button text="Default"  variant="default" disabled={true} />
    </Row>
    {sectionLabel("SIZES")}
    <Row gap={8}>
      <Button text="Small"   variant="primary" size="sm" />
      <Button text="Medium"  variant="primary" />
      <Button text="Large"   variant="primary" size="lg" />
      <Button text="Small"   variant="default" size="sm" />
      <Button text="Medium"  variant="default" />
      <Button text="Large"   variant="default" size="lg" />
    </Row>
    {sectionLabel("CUSTOM")}
    <Row gap={8}>
      <Button text="Success" style={{
        background: "#22c55e",
        color:      "white",
        border:     { color: "#16a34a", width: 1 },
        padding:    { left: 10, top: 4, right: 10, bottom: 4 },
        radius: 2, font_size: 11, font_weight: 500,
        hover:    { background: "#16a34a" },
        pressed:  { translate_y: 1, box_shadow: [] },
      }} />
      <Button text="Warning" style={{
        background: "#f59e0b",
        color:      "hsl(30, 100%, 15%)",
        border:     { color: "#d97706", width: 1 },
        padding:    { left: 10, top: 4, right: 10, bottom: 4 },
        radius: 2, font_size: 11, font_weight: 500,
        hover:    { background: "#d97706" },
        pressed:  { translate_y: 1, box_shadow: [] },
      }} />
      <Button text="Pill" style={{
        background: "rgb(59, 130, 246)",
        color:      "white",
        border:     { color: "rgb(59, 130, 246)", width: 1 },
        padding:    { left: 16, top: 4, right: 16, bottom: 4 },
        radius: 999, font_size: 11, font_weight: 500,
        hover:    { background: "rgb(37, 99, 235)" },
        pressed:  { translate_y: -1, box_shadow: [] },
      }} />
      <Button text="世界你好"  variant="default" />
    </Row>
    {sectionLabel("ICONS — `<Button icon={icons.<name>}/>`")}
    <Row gap={8}>
      <Button text="Save"    variant="primary" icon={icons.check} />
      <Button text="Cancel"  variant="default" icon={icons.close} />
      <Button text="More"    variant="default" icon={icons.chevronDown} iconPosition="right" />
      <Button                variant="ghost"   icon={icons.close} />
      <Button text="Delete"  variant="danger"  icon={icons.close} />
    </Row>

    {sectionLabel("LOADING — `loading` 折进 disabled;preset 叠居中 spinner,宽度不跳")}
    <Row gap={8}>
      <Button text="Toggle loading" variant="default"
              onClick={function () { loading.set(!loading()); }} />
      <Button text="Rendering" variant="primary" loading={loading} />
      <Button text="Saving"    variant="default" loading={loading} />
      <Button text="Delete"    variant="danger"  loading={loading} icon={icons.close} />
      <Button                  variant="ghost"   loading={loading} icon={icons.check} />
    </Row>

    {sectionLabel("HEADLESS — 同一 busy 信号 + 自渲染,无需 preset(点上面 Toggle)")}
    <Row gap={8}>
      {headlessLoadingBtn(loading)}
    </Row>

    {sectionLabel("FOCUS — 按 Tab 聚焦按钮可见 2px 焦点环(鼠标点击不出环)")}

    {sectionLabel("TOOLBAR — ghost icon-buttons + separator + search + primary")}
    {(function () {
      // Demo-scoped icons (not part of the shared `icons` library —
      // these are app-toolbar shapes, not general UI tokens). Lucide-style
      // 24×24 viewBox + `stroke="currentColor"` so the ghost-variant fg
      // tint flows in.
      var iconPlus    = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIj48cGF0aCBkPSJNNSAxMmgxNE0xMiA1djE0Ii8+PC9zdmc+";
      // Lucide rotate-cw — 1 big arc + 1 arrowhead (2 subpaths). The
      // 4-subpath refresh-cw rendered as two clashing arcs at small
      // sizes because nanosvg's arc→cubic approximation accumulates
      // visible error when arcs are short. rotate-cw uses ONE long
      // arc which the same approximation handles cleanly.
      var iconRefresh = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIj48cGF0aCBkPSJNMjEgMTJhOSA5IDAgMSAxLTktOWMyLjUyIDAgNC45MyAxIDYuNzQgMi43NEwyMSA4Ii8+PHBhdGggZD0iTTIxIDN2NWgtNSIvPjwvc3ZnPg==";
      var iconFilter  = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIj48cGF0aCBkPSJNMjIgM0gybDggOS40NlYxOWw0IDJ2LTguNTRMMjIgM3oiLz48L3N2Zz4=";
      var iconList    = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIj48cGF0aCBkPSJNMyA2aDE4TTMgMTJoMThNMyAxOGgxOCIvPjwvc3ZnPg==";

      var search = zi.signal("");
      var picked = zi.signal("(nothing yet)");
      var pickedLbl = <Text/>;
      zi.createEffect(function () {
        zi.setText(pickedLbl, "Last toolbar action: " + picked());
        var t = tk(); if (!t.text) return;
        __zi_set_style(pickedLbl, { color: t.text.secondary, font_size: t.fontSize.base });
      });

      // Vertical separator — native `<Divider>` widget, draws a 1px
      // stroke via Impeller's `PathBuilder` + `strokePath`. Widget is
      // 12px wide (the stroke centres at x=6.5) so there's ~5.5px of
      // transparent breathing room on each side of the rule. `inset=4`
      // shortens the stroke endpoints by 4px at each end → visible
      // line spans only y=4..16 (12px) inside a 20-tall widget, the
      // short-rule look seen in nav strips / dock rails.
      // Groove-style separator — `color` is the shadow side, `highlight`
      // is the lit side painted 1px after. Together they read as a 2-px
      // recessed channel rather than a flat 1-px hairline. Pulled from
      // adjacent theme tokens: `border.strong` (shadow) + `bg.surface`
      // (highlight, blends with the toolbar bg so only the contrast edge shows).
      var separator = <Divider direction="vertical"
                                width={12} height={32} inset={4}
                                color="#a4b3c8" highlight="#ffffff"/>;

      // Icon-only toolbar buttons: muted text colour + SQUARE padding.
      // The default `size="sm"` padding is asymmetric (px=7, py=2) for
      // text buttons; that makes an icon-only Button rectangular
      // (~32×22). Override with even `{3, 3, 3, 3}` padding so the
      // 16-px icon sits in a 24×24 square. Theme-reactive thunk so
      // light/dark swap recolours.
      function iconBtnStyle() {
        var t = tk();
        if (!t.text) return null;
        return {
          color: t.text.secondary,
          padding: { left: 5, top: 5, right: 5, bottom: 5 },
        };
      }

      // The toolbar container — surface bg, hairline border, tight pad.
      // No explicit `width:` — `applyOptionalExtent` clamps an explicit
      // width to the parent's `max_w`, so a 720 here on a narrower demo
      // page became e.g. 350 → flex-shrink kicked in and every icon got
      // squished to 58% width. Letting the toolbar size to its natural
      // content (≈ left cluster + right cluster + space) avoids that
      // entirely; `justify="space-between"` still pushes the clusters
      // apart whenever the row has slack.
      var toolbar = <Box/>;
      zi.createEffect(function () {
        var t = tk(); if (!t.surface) return;
        __zi_set_style(toolbar, {
          background: t.surface.control,
          border:     { color: t.line.edge, width: 1 },
          radius:     t.radius.base,
          padding:    { left: 2, top: 2, right: 2, bottom: 2 },
        });
      });

      var btnPlus    = <Button variant="ghost" size="sm" icon={iconPlus}    style={iconBtnStyle}
                               onClick={function () { picked.set("plus");    }}/>;
      var btnRefresh = <Button variant="ghost" size="sm" icon={iconRefresh} style={iconBtnStyle}
                               onClick={function () { picked.set("refresh"); }}/>;
      var btnFilter  = <Button variant="ghost" size="sm" icon={iconFilter}  style={iconBtnStyle}
                               onClick={function () { picked.set("filter");  }}/>;
      var btnList    = <Button variant="ghost" size="sm" icon={iconList}    style={iconBtnStyle}
                               onClick={function () { picked.set("list");    }}/>;
      // `style.width: { px: 160 }` keeps the field at a sane fixed
      // width — same as the theme-preview reference. Without it,
      // `<Input>` would size to `constraints.max_w` and push the row
      // into flex-shrink, squishing every sibling.
      var searchInp  = <Input value={search} placeholder="search…"
                              onChange={function (v) { search.set(v); }}
                              style={{ width: { px: 160 } }}/>;
      var btnNew     = <Button text="+ New" variant="primary" size="sm"
                               onClick={function () { picked.set("new (search=\"" + search() + "\")"); }}/>;

      // Inner Row uses `justify: "space-between"` to push the left
      // cluster (icon buttons + separator) and the right cluster
      // (input + primary) to opposite edges, since `flex_grow` isn't
      // exposed as a JSX prop today.
      var inner = <Row justify="space-between" align="center" gap={2}>
        <Row gap={2} align="center">
          {btnPlus}{btnRefresh}{separator}{btnFilter}{btnList}
        </Row>
        <Row gap={6} align="center">
          {searchInp}{btnNew}
        </Row>
      </Row>;
      zi.setChildren(toolbar, [inner]);

      return <Column gap={8}>{toolbar}{pickedLbl}</Column>;
    })()}

    {sectionLabel("BUTTON GROUP — 只管布局(圆角 + 接缝);选择由成员自己的 checked 表达。toggle= 多选:选中态换成浅底,露出成员间那条缝")}
    <Row gap={16} align="center">
      {/* 纯动作组 —— 没有任何成员带 checked */}
      <ButtonGroup items={[
        { text: "Cut" }, { text: "Copy" }, { text: "Paste" },
      ]} />
      {/* split button:两个形状不同的成员。设计明说它不需要新样式 */}
      <ButtonGroup items={[
        { text: "Save", variant: "primary" },
        { icon: icons.chevronDown, variant: "primary" },
      ]} />
      {/* 单选:组不管,一个 signal 驱动三个成员的 checked */}
      {(function () {
        var span = zi.signal("week");
        var it = function (label, v) {
          return { text: label,
                   checked: function () { return span() === v; },
                   onClick: function () { span.set(v); } };
        };
        return <ButtonGroup items={[it("Day", "day"), it("Week", "week"), it("Month", "month")]} />;
      })()}
      {/* 多选(toggle)—— 画廊的 B / I / U 那排。默认前两个都选中:相邻两个都按下时
          选中态必须是浅底 + accent 边而**不是**实心,否则两颗会连成一整块(边框与底
          同色,那条缝的对比 1.00)。组内成员仍是正方形。 */}
      {(function () {
        var on = [zi.signal(true), zi.signal(true), zi.signal(false)];
        var it = function (ic, i) {
          return { icon: ic,
                   checked: function () { return on[i](); },
                   onClick: function () { on[i].set(!on[i]()); } };
        };
        return <ButtonGroup toggle={true} items={[
          it(icons.check, 0), it(icons.plus, 1), it(icons.trash, 2)]} />;
      })()}
      {/* 同一件事的文字版 —— 三个都选中时应该看得见两条竖缝 */}
      {(function () {
        var on = [zi.signal(true), zi.signal(true), zi.signal(true)];
        var it = function (t, i) {
          return { text: t,
                   checked: function () { return on[i](); },
                   onClick: function () { on[i].set(!on[i]()); } };
        };
        return <ButtonGroup toggle={true} items={[
          it("Bold", 0), it("Italic", 1), it("Under", 2)]} />;
      })()}
      {/* 单成员:四角全圆,不能退化成「首个」 */}
      <ButtonGroup items={[{ text: "Only" }]} />
    </Row>

    {sectionLabel("TOGGLE GROUP")}
    <Row gap={8}>
      <ToggleGroup options={[
        { label: "Draft",   value: "draft"   },
        { label: "Preview", value: "preview" },
        { label: "Final",   value: "final"   },
      ]} value={zi.signal("preview")} />
    </Row>

    {sectionLabel("INT · SLIM / SPLIT / LINK")}
    <Row gap={8} align="center">
      <Button text="Slim" size="slim" />
      <Button text="Run" variant="primary" split={true} onSplit={() => console.log("run options")} />
      <Button text="Export" split={true} />
      <Link text="Learn more" onClick={() => console.log("learn more")} />
      <Link text="Docs" icon="external" />
      <Link text="Options" icon="dropdown" />
      <Link text="Disabled" disabled={true} />
    </Row>
  </Column>;
}
