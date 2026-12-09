import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button, ContextMenu, Menu, icons } from "zi/ui";
import { Menu as MenuHeadless } from "zi/headless";

// examples/ui-demo/example_menu.zui — the ui-demo preview page for the
// Menu component. zuic concatenates it ahead of Demo.zui (see
// build.zig), so `menuPage` is in scope for Demo.zui's nav + page map.
// It only declares a function — no top-level side effects.
//
// `<Menu/>` is a component (src/ui/menu/), registered in `zi.components`
// and used as JSX like any built-in tag. It is an OVERLAY component: the
// dropdown panel is portalled above the page (it never reflows the
// layout), positioned next to its trigger, opened by clicking the
// trigger and dismissed by clicking an item OR anywhere off the panel.
//
// The first child of `<Menu>` is the trigger; clicking it drops a themed
// list of `items`. Items carry an optional `shortcut` (trails the label
// by the row gap — zi's Row has no `space-between`) and may be
// `disabled`. `{ sectionLabel }` and `{ separator: true }` entries
// render the `.menu-label` caption and `.menu-sep` divider.

export function menuPage() {
  var picked = zi.signal("(nothing yet)");
  var pickedLbl = <Text/>;
  zi.createEffect(function () {
    zi.setText(pickedLbl, "Last selected: " + picked());
    var t = tk();
    if (!t.text) return;
    __zi_set_style(pickedLbl, { color: t.text.secondary, font_size: t.fontSize.base });
  });

  function onSelect(value) { picked.set(value); }

  return <Column gap={12}>
    {pageHeader("Menu", "Click a trigger — a themed dropdown of items floats near it. Pick an item or click off it to dismiss.")}

    {sectionLabel("BASIC")}
    <Row gap={8}>
      <Menu onSelect={onSelect} items={[
        { label: "New job",  value: "new",    shortcut: "⌘N",  icon: icons.plus },
        { label: "Export…",  value: "export", shortcut: "⇧⌘E", icon: icons.download },
        { label: "Reload",   value: "reload", shortcut: "⌘R",  icon: icons.reload },
        { separator: true },
        { label: "Delete",   value: "delete", shortcut: "⌫",   icon: icons.trash, danger: true },
      ]}>
        <Button text="Open menu" variant="default" />
      </Menu>
    </Row>
    {pickedLbl}

    {sectionLabel("PLACEMENT — TOP")}
    <Row gap={8}>
      <Menu placement="top" onSelect={onSelect} items={[
        { sectionLabel: "ACCOUNT" },
        { label: "Profile",  value: "profile" },
        { label: "Settings", value: "settings", shortcut: "Ctrl+," },
        { separator: true },
        { label: "Sign out", value: "signout" },
      ]}>
        <Button text="Open upward" variant="primary" />
      </Menu>
    </Row>

    {sectionLabel("CUSTOM STYLE — Menu.create() from \"zi/headless\" (compound)")}
    <Row gap={8}>
      {(function () {
        // Compound primitives — the caller controls EVERY visual. Here
        // a dark "command palette" look with a destructive item.
        var mc = MenuHeadless.create({
          onSelect: function (v) { picked.set(v); },
        });

        // Reusable cascades — base/hover/disabled for items, plus a
        // danger variant that re-bases color and swaps hover to red.
        var panelStyle = {
          background: "#1a2233",
          color:      "#dde5f0",
          border:     { color: "#3e4a66", width: 1 },
          radius:     6,
          padding:    { left: 4, top: 4, right: 4, bottom: 4 },
          width:      { px: 260 },
          box_shadow: [{ x: 0, y: 8, blur: 20, color: "rgba(0,0,0,0.45)" }],
        };
        var itemBase = {
          background: "transparent",
          color:      "#dde5f0",
          padding:    { left: 12, top: 6, right: 12, bottom: 6 },
          font_size:  12,
          radius:     4,
        };
        var itemCascade = {
          base:     itemBase,
          hover:    { background: "#3b9eff", color: "#0a1424" },
          disabled: { opacity: 0.4 },
        };
        var dangerCascade = {
          base:     zi.mergeStyles(itemBase, { color: "#f87171" }),
          hover:    { background: "#f87171", color: "#ffffff" },
          disabled: { opacity: 0.4 },
        };
        var sepStyle = { background: "#3e4a66", height: 1, margin: { left: 0, top: 4, right: 0, bottom: 4 } };
        var labelStyle = { color: "#8b94a8", font_size: 10, padding: { left: 12, top: 6, right: 12, bottom: 2 } };
        var shortcutStyle = { color: "#6b7590", font_size: 11 };

        // Item builder — wires hover-driven label/shortcut Text recolour,
        // mirroring what the themed preset does internally.
        function customItem(value, label, shortcut, cascade) {
          var labelTxt = <Text/>;
          zi.setText(labelTxt, label);
          var shortcutTxt = null;
          if (shortcut) {
            shortcutTxt = <Text/>;
            zi.setText(shortcutTxt, shortcut);
          }
          var kids = shortcutTxt ? [labelTxt, shortcutTxt] : [labelTxt];
          var row = zi.h(Row, {
            gap: 8, align: "center",
            justify: shortcutTxt ? "space-between" : "start",
          }, kids);
          var hovered = zi.signal(false);
          zi.createEffect(function () {
            var on = hovered();
            var merged = zi.mergeStyles(cascade.base, on ? cascade.hover : undefined);
            __zi_set_style(labelTxt, {
              color:     merged.color,
              font_size: merged.font_size,
            });
            if (shortcutTxt) {
              __zi_set_style(shortcutTxt, {
                color:     on ? merged.color : shortcutStyle.color,
                font_size: shortcutStyle.font_size,
              });
            }
          });
          return zi.h(mc.Item, {
            value: value, style: cascade,
            onHoverChange: function (h) { hovered.set(h); },
          }, [row]);
        }

        var trigger = <mc.Trigger><Button text="Custom menu ▾" variant="primary" /></mc.Trigger>;
        zi.h(mc.Content, { style: panelStyle }, [
          zi.h(mc.Label, { text: "FILE", style: labelStyle }, []),
          customItem("c-new",   "New file",     "⌘N", itemCascade),
          customItem("c-open",  "Open...",      "⌘O", itemCascade),
          customItem("c-save",  "Save",         "⌘S", itemCascade),
          zi.h(mc.Separator, { style: sepStyle }, []),
          customItem("c-close", "Close window", "⌘W", itemCascade),
          customItem("c-quit",  "Delete file",  "",   dangerCascade),
        ]);
        return trigger;
      })()}
    </Row>

    {sectionLabel("RIGHT-CLICK — `<ContextMenu>` wraps any child")}
    <ContextMenu onSelect={onSelect} items={[
      { sectionLabel: "Edit" },
      { label: "Cut",           value: "ctx-cut",   shortcut: "⌘X" },
      { label: "Copy",          value: "ctx-copy",  shortcut: "⌘C" },
      { label: "Paste",         value: "ctx-paste", shortcut: "⌘V" },
      { label: "Paste special", value: "ctx-pastesp", shortcut: "⇧⌘V", disabled: true },
      { separator: true },
      { label: "Find & replace", value: "ctx-find", shortcut: "⇧⌘F" },
    ]}>
      <Box style={{
        background: "#ecf1f8",
        border: { color: "#ccd6e5", width: 1 },
        radius: 3,
        padding: { left: 20, top: 24, right: 20, bottom: 24 },
        width: { px: 360 },
      }}>
        <Text text="Right-click anywhere in this card." />
      </Box>
    </ContextMenu>
  </Column>;
}

export {};
