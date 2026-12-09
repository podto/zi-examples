import { Box, Column, Row, Text, Input } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button, Dialog } from "zi/ui";
import { Dialog as DialogHeadless } from "zi/headless";

// examples/ui-demo/example_dialog.zui — the ui-demo preview page for the
// Dialog component. zuic concatenates it ahead of Demo.zui (see
// build.zig), so `dialogPage` is in scope for Demo.zui's nav + page map.
// It only declares a function — no top-level side effects.
//
// `<Dialog/>` is a component (src/ui/dialog/), registered in
// `zi.components` and used as JSX like any built-in tag. It is a MODAL
// OVERLAY component: the card is portalled above the page on a dimmed
// scrim, centred in the viewport, and dismissed by ESC, a backdrop
// click, or the caller flipping its `open` signal false.
//
// The page wires a `<Button text="Open dialog"/>` that sets an `open`
// signal true; the `<Dialog open={…}>` mounts while the signal is true.
// The dialog body carries its own close Button (sets the signal false);
// the `actions` prop demonstrates the trailing actions bar.

export function dialogPage() {
  // ---- a basic dialog: title + body text + a body close button -------
  var open1 = zi.signal(false);

  // ---- a dialog with head eyebrow + an actions bar -------------------
  var open2 = zi.signal(false);
  var closed = zi.signal("(not closed yet)");
  var closedLbl = <Text/>;
  zi.createEffect(function () {
    zi.setText(closedLbl, "Confirm dialog: " + closed());
    var t = tk();
    if (!t.text) return;
    __zi_set_style(closedLbl, { color: t.text.secondary, font_size: t.fontSize.base });
  });

  // The actions bar for dialog 2 — a Row of [Cancel, Confirm] Buttons.
  var actions2 = <Row gap={8}>
    <Button text="Cancel" variant="ghost" onClick={function () {
      closed.set("cancelled");
      open2.set(false);
    }} />
    <Button text="Confirm" variant="danger" onClick={function () {
      closed.set("confirmed");
      open2.set(false);
    }} />
  </Row>;

  return <Column gap={12}>
    {pageHeader("Dialog", "A modal overlay — dimmed backdrop, centred card, ESC / backdrop-click to close.")}

    {sectionLabel("BASIC")}
    <Row gap={8}>
      <Button text="Open dialog" variant="primary" onClick={function () {
        open1.set(true);
      }} />
    </Row>
    <Dialog open={open1} title="Edit profile"
            description="Make changes to your profile here. Click close when you're done."
            actions={<Button text="Close" variant="default" onClick={function () {
              open1.set(false);
            }} />} />

    {sectionLabel("TITLE + ACTIONS BAR")}
    <Row gap={8}>
      <Button text="Delete item" variant="danger" onClick={function () {
        open2.set(true);
      }} />
    </Row>
    {closedLbl}
    <Dialog open={open2} title="Delete this item?"
            description="This action cannot be undone. The item will be permanently removed."
            actions={actions2}
            onClose={function () { }} />

    {sectionLabel("CUSTOM — Input + multi-button footer")}
    {(function () {
      var open3 = zi.signal(false);
      var resolved = zi.signal("(not resolved yet)");
      var resolvedLbl = <Text/>;
      zi.createEffect(function () {
        zi.setText(resolvedLbl, "Overwrite dialog: " + resolved());
        var t = tk();
        if (!t.text) return;
        __zi_set_style(resolvedLbl, { color: t.text.secondary, font_size: t.fontSize.base });
      });

      var filename = zi.signal("master_v5.mov");
      var nameInput = <Input value={filename} placeholder="filename" onChange={function (v) { filename.set(v); }} />;

      // Footer: Cancel · Rename · Overwrite (primary).
      var actions3 = <Row gap={8}>
        <Button text="Cancel"    variant="default" onClick={function () { resolved.set("cancelled");      open3.set(false); }} />
        <Button text="Rename"    variant="default" onClick={function () { resolved.set("renamed to " + filename()); open3.set(false); }} />
        <Button text="Overwrite" variant="primary" onClick={function () { resolved.set("overwrote");      open3.set(false); }} />
      </Row>;

      return <Column gap={8}>
        <Row gap={8}>
          <Button text="Confirm overwrite…" variant="default" onClick={function () { open3.set(true); }} />
        </Row>
        {resolvedLbl}
        <Dialog open={open3}
                title="Confirm overwrite"
                description="Output file master_v4.mov exists. Overwrite or rename?"
                actions={actions3}
                onClose={function () { }}>
          {nameInput}
        </Dialog>
      </Column>;
    })()}

    {sectionLabel("CUSTOM STYLE — Dialog.create() from \"zi/headless\" (compound)")}
    {(function () {
      // Compound primitives — the caller owns every visual. Here a
      // dark "settings panel" dialog with a custom header, scrollable
      // body, and a two-button footer. The standard `<Dialog>` preset
      // covers the 90% case; the compound API is for layouts or styles
      // the preset can't express (custom head chrome, nested tabs, etc.)
      var d = DialogHeadless.create({});

      var surfaceStyle = {
        background: "#0f1622",
        border:     { color: "#3e4a66", width: 1 },
        radius:     8,
        padding:    { left: 0, top: 0, right: 0, bottom: 0 },
        width:      { px: 420 },
        box_shadow: [{ x: 0, y: 20, blur: 48, color: "rgba(0,0,0,0.60)" }],
      };
      var headStyle    = { background: "#0a1220", border_bottom: { color: "#3e4a66", width: 1 },
                           padding: { left: 16, top: 10, right: 16, bottom: 10 } };
      var bodyStyle    = { background: "#0f1622",
                           padding: { left: 16, top: 14, right: 16, bottom: 14 } };
      var footStyle    = { background: "#0a1220", border_top: { color: "#3e4a66", width: 1 },
                           padding: { left: 16, top: 10, right: 16, bottom: 10 } };
      var headTitleSty = { color: "#dde5f0", font_size: 12, font_weight: 600 };
      var labelSty     = { color: "#8b94a8", font_size: 11 };
      var valueSty     = { color: "#dde5f0", font_size: 12 };

      function row(label, value) {
        var l = <Text/>; zi.setText(l, label); __zi_set_style(l, labelSty);
        var v = <Text/>; zi.setText(v, value); __zi_set_style(v, valueSty);
        return zi.h(Row, { gap: 8, align: "center", justify: "space-between" }, [l, v]);
      }

      var headTitleTxt = <Text text="Project Settings"/>; __zi_set_style(headTitleTxt, headTitleSty);
      var closeBtn = <Button text="×" variant="ghost" onClick={function () { d.set(false); }}/>;
      var head = <Box style={headStyle}>
        {zi.h(Row, { align: "center", justify: "space-between" }, [headTitleTxt, closeBtn])}
      </Box>;
      var body = <Box style={bodyStyle}>
        <Column gap={10} align="stretch">
          {row("Build target",   "zig-out/bin/demo")}
          {row("Zig version",    "0.17.0 (pinned)")}
          {row("Renderer",       "Impeller — Metal")}
          {row("Bundle format",  "IIFE / QuickJS")}
        </Column>
      </Box>;
      var saveBtn  = <Button text="Save"   variant="primary"  onClick={function () { d.set(false); }}/>;
      var cancelBtn= <Button text="Cancel" variant="default"  onClick={function () { d.set(false); }}/>;
      var foot = <Box style={footStyle}>
        {zi.h(Row, { gap: 8, justify: "end" }, [cancelBtn, saveBtn])}
      </Box>;

      var cardBody = <Column gap={0} align="stretch">{head}{body}{foot}</Column>;

      var trigger = <d.Trigger>
        <Button text="Project settings…" variant="default"/>
      </d.Trigger>;
      zi.h(d.Content, {
        style:         surfaceStyle,
        backdropColor: "rgba(0,0,6,0.66)",
      }, [cardBody]);
      return trigger;
    })()}
  </Column>;
}

export {};
