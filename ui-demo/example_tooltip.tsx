import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Button, Tooltip } from "zi/ui";
import { Tooltip as TooltipHeadless } from "zi/headless";

// examples/ui-demo/example_tooltip.zui — the ui-demo preview page for the
// Tooltip component. zuic concatenates it ahead of Demo.zui (see
// build.zig), so `tooltipPage` is in scope for Demo.zui's nav + page map.
// It only declares a function — no top-level side effects.
//
// `<Tooltip/>` is a component (src/ui/tooltip/), registered in
// `zi.components` and used as JSX like any built-in tag. It is an OVERLAY
// component: the chip is portalled above the page (it never reflows the
// layout), positioned next to its trigger, shown on hover after a short
// delay and hidden the moment the pointer leaves.
//
// The page wraps a few triggers (Buttons + a plain Text) so the hover
// delay, the placement flip and the theme-driven chip can all be seen.

export function tooltipPage() {
  return <Column gap={12}>
    {pageHeader("Tooltip", "Hover a trigger — a themed chip floats near it. Overlay, never reflows.")}

    {sectionLabel("PLACEMENT")}
    <Row gap={8}>
      <Tooltip tip="Floats above the trigger (default)">
        <Button text="Hover — top" variant="default" />
      </Tooltip>
      <Tooltip tip="Floats below the trigger" placement="bottom">
        <Button text="Hover — bottom" variant="default" />
      </Tooltip>
    </Row>

    {sectionLabel("ON ANY WIDGET")}
    <Row gap={8}>
      <Tooltip tip="Primary action — saves your changes">
        <Button text="Save" variant="primary" />
      </Tooltip>
      <Tooltip tip="This cannot be undone" placement="bottom">
        <Button text="Delete" variant="danger" />
      </Tooltip>
      <Tooltip tip="Tooltips wrap plain Text too">
        <Text text="hover this label" />
      </Tooltip>
    </Row>

    {sectionLabel("DELAY")}
    <Row gap={8}>
      <Tooltip tip="Shows instantly (delay=0)" delay={0}>
        <Button text="No delay" variant="default" />
      </Tooltip>
      <Tooltip tip="Waits a beat before showing (delay=800)" delay={800}>
        <Button text="Slow delay" variant="default" />
      </Tooltip>
    </Row>

    {sectionLabel("CLICK")}
    <Row gap={8}>
      <Tooltip trigger="click" tip="Click again, or click anywhere off the chip, to dismiss">
        <Button text="Click — top" variant="primary" />
      </Tooltip>
      <Tooltip trigger="click" tip="Below the trigger; persists until you click off" placement="bottom">
        <Button text="Click — bottom" variant="default" />
      </Tooltip>
    </Row>

    {sectionLabel("CUSTOM STYLE — Tooltip.create() from \"zi/headless\" (compound)")}
    <Row gap={8}>
      {(function () {
        // Compound primitives — caller owns the chip layout, no theme.
        // Here a richer help-text tooltip with bold title + description
        // body, shorter open delay (180ms), and a custom dark chip. The
        // `<Tooltip>` preset only accepts a single `tip` string; the
        // compound API lets you stack arbitrary widgets in the chip.
        var tt = TooltipHeadless.create({ delay: 180, placement: "top" });

        var chipStyle = {
          background: "#0f1622",
          border:     { color: "#3e4a66", width: 1 },
          radius:     6,
          padding:    { left: 12, top: 8, right: 12, bottom: 8 },
          width:      { px: 240 },
          box_shadow: [{ x: 0, y: 6, blur: 16, color: "rgba(0,0,0,0.45)" }],
        };
        var titleStyle = { color: "#dde5f0", font_size: 11, font_weight: 600 };
        var descStyle  = { color: "#8b94a8", font_size: 11 };

        var title = <Text/>; zi.setText(title, "Save changes");
        __zi_set_style(title, titleStyle);
        var desc  = <Text/>;
        zi.setText(desc, "Writes the staged edits to disk. Shortcut: ⌘S.");
        __zi_set_style(desc, descStyle);
        var body = <Column gap={4}>{title}{desc}</Column>;

        var trigger = <tt.Trigger><Button text="Hover me — rich help" variant="primary"/></tt.Trigger>;
        zi.h(tt.Content, { style: chipStyle }, [body]);
        return trigger;
      })()}
    </Row>
  </Column>;
}

export {};
