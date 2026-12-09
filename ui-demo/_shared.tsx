// Shared helpers used by Demo.zui and every example_*.zui. Lives as a
// separate module with `export` declarations so esbuild's named-import
// path resolves them precisely — the implicit "shared IIFE scope"
// route would silently rename them (`pageHeader` → `pageHeader2`) and
// leave references inside imported files dangling. See
// docs/superpowers/specs (TODO) for the long-form rationale.

import { Column, Text } from "zi";
import { useTokens } from "zi/ui";

export function tk() {
  return useTokens();
}

export function pageHeader(title, subtitle) {
  var hTxt = <Text/>;
  var sTxt = <Text/>;
  zi.setText(hTxt, title);
  zi.setText(sTxt, subtitle);
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(hTxt, {
      color:       t.text.primary,
      font_size:   t.fontSize.head,
      font_weight: t.fontWeight.bold,
    });
    __zi_set_style(sTxt, {
      color:       t.text.secondary,
      font_size:   t.fontSize.title,
    });
  });
  return <Column gap={6}>{hTxt}{sTxt}</Column>;
}

export function sectionLabel(label) {
  var lbl = <Text/>;
  zi.setText(lbl, label);
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(lbl, {
      color:       t.text.muted,
      font_size:   t.fontSize.base,
      font_weight: t.fontWeight.bold,
    });
  });
  return lbl;
}
