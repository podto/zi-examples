import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Button, Popover } from "zi/ui";
import { Popover as PopoverHeadless } from "zi/headless";

// examples/ui-demo/example_popover.zui — the ui-demo preview page for the
// Popover component. zuic concatenates it ahead of Demo.zui (see
// build.zig), so `popoverPage` is in scope for Demo.zui's nav + page map.
// It only declares a function — no top-level side effects.
//
// `<Popover/>` is a component (src/ui/popover/), registered in
// `zi.components` and used as JSX like any built-in tag. It is an OVERLAY
// component: the panel is portalled above the page (it never reflows the
// layout), positioned next to its trigger, opened by clicking the
// trigger and dismissed by clicking anywhere off the panel.
//
// The page wraps a few Button triggers so click-to-toggle, the
// placement flip and the theme-driven panel chrome can all be seen.
//
// NOTE: panel bodies are built into `var`s first — zuic transpiles JSX in
// statement/`var` position, but NOT JSX nested inline inside a prop's
// `{...}` value, so `content={<Column.../>}` would pass through raw.

export function popoverPage() {
  // Unstyled <Text> follows the active theme via `default_text_color`
  // (see theming.js + src/text.zig) — no per-call effect needed.
  var belowBody = <Column gap={4}>
    <Text text="Below the trigger" />
    <Text text="This is the default placement." />
  </Column>;
  var aboveBody = <Column gap={4}>
    <Text text="Above the trigger" />
    <Text text="Flips below when it would overflow." />
  </Column>;
  var notifBody = <Column gap={4}>
    <Text text="Notifications" />
    <Text text="You have 3 unread messages." />
  </Column>;
  var deleteBody = <Column gap={4}>
    <Text text="Delete this item?" />
    <Text text="This action cannot be undone." />
  </Column>;

  return <Column gap={12}>
    {pageHeader("Popover", "Click a trigger — a themed panel floats near it. Click off it to dismiss.")}

    {sectionLabel("PLACEMENT")}
    <Row gap={8}>
      <Popover content={belowBody}>
        <Button text="Open — bottom" variant="default" />
      </Popover>
      <Popover placement="top" content={aboveBody}>
        <Button text="Open — top" variant="default" />
      </Popover>
    </Row>

    {sectionLabel("ON ANY TRIGGER")}
    <Row gap={8}>
      <Popover content={notifBody}>
        <Button text="Notifications" variant="primary" />
      </Popover>
      <Popover content={deleteBody}>
        <Button text="More actions" variant="danger" />
      </Popover>
    </Row>

    {sectionLabel("OPEN STATE ON TRIGGER — open + onOpenChange")}
    <Row gap={8}>
      {(function () {
        // Pass `open` (a caller-owned signal) + `onOpenChange` so the trigger
        // widget can reflect the panel state. Here the Button uses
        // `checked={isOpen}` — it stays visually "active" while the panel
        // is open, matching the common toolbar / dropdown button pattern.
        var isOpen = zi.signal(false);
        var body = <Column gap={4}>
          <Text text="Panel is open" />
          <Text text="The trigger button stays checked while this is visible." />
        </Column>;
        return <Popover
          open={isOpen}
          onOpenChange={function (v: any) { isOpen.set(v); }}
          content={body}>
          <Button
            text="Options ▾"
            checked={isOpen}
            variant="default" />
        </Popover>;
      })()}
    </Row>

    {sectionLabel("CUSTOM STYLE — Popover.create() from \"zi/headless\" (compound)")}
    <Row gap={8}>
      {(function () {
        // Compound primitives — the caller owns every visual. Here a
        // dark "command-palette" popover with a header + multi-row
        // body + a primary-action footer. The standard `<Popover>`
        // preset only accepts ONE body widget; the compound API lets
        // you build arbitrary layouts (and skip the theme entirely).
        var pp = PopoverHeadless.create({});

        var panelStyle = {
          background: "#1a2233",
          border:     { color: "#3e4a66", width: 1 },
          radius:     8,
          padding:    { left: 0, top: 0, right: 0, bottom: 0 },
          width:      { px: 260 },
          box_shadow: [{ x: 0, y: 10, blur: 28, color: "rgba(0,0,0,0.45)" }],
        };
        var headerStyle    = { background: "#0f1622", border_bottom: { color: "#3e4a66", width: 1 },
                               padding: { left: 14, top: 10, right: 14, bottom: 10 } };
        var bodyStyle      = { padding: { left: 14, top: 10, right: 14, bottom: 10 } };
        var footerStyle    = { background: "#0f1622", border_top: { color: "#3e4a66", width: 1 },
                               padding: { left: 14, top: 8, right: 14, bottom: 8 } };
        var titleStyle     = { color: "#dde5f0", font_size: 12, font_weight: 600 };
        var itemTitle      = { color: "#dde5f0", font_size: 12, font_weight: 500 };
        var itemDesc       = { color: "#8b94a8", font_size: 11 };

        function notifRow(title, body) {
          var t = <Text/>; zi.setText(t, title); __zi_set_style(t, itemTitle);
          var d = <Text/>; zi.setText(d, body);  __zi_set_style(d, itemDesc);
          return <Column gap={2}>{t}{d}</Column>;
        }

        var hdrTxt = <Text text="Notifications · 3 new"/>; __zi_set_style(hdrTxt, titleStyle);
        var header = <Box style={headerStyle}>{hdrTxt}</Box>;
        var body = <Box style={bodyStyle}>
          <Column gap={10}>
            {notifRow("New comment on PR #42", "by alice · 2 min ago")}
            {notifRow("Build #1893 passed",     "main · 5 min ago")}
            {notifRow("Deploy started",         "production · 12 min ago")}
          </Column>
        </Box>;
        var dismissBtn = <Button text="Mark all read" variant="primary"
          onClick={function () { pp.set(false); }} />;
        var footer = <Box style={footerStyle}><Row justify="end">{dismissBtn}</Row></Box>;
        var panelBody = <Column gap={0} align="stretch">{header}{body}{footer}</Column>;

        var trigger = <pp.Trigger><Button text="Notifications ▾" variant="default"/></pp.Trigger>;
        zi.h(pp.Content, { style: panelStyle }, [panelBody]);
        return trigger;
      })()}
    </Row>
  </Column>;
}

export {};
