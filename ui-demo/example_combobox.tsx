import { Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button, Combobox } from "zi/ui";

// examples/ui-demo/example_combobox.tsx — Combobox preview page.
// Free-text value + filtered suggestions: type to filter, ↑↓ to walk,
// Enter to commit the highlight (or your typed text), Esc to dismiss.

function muted(label: any) {
  var t = <Text/>;
  zi.createEffect(function () {
    zi.setText(t, label());
    var tok = tk(); if (!tok.text) return;
    __zi_set_style(t, { color: tok.text.secondary, font_size: tok.fontSize.base });
  });
  return t;
}

export function comboboxPage() {
  // URL-bar history: free text allowed, suggestions from a signal.
  var history = zi.signal([
    "https://api.github.com/repos/ziglang/zig",
    "https://api.github.com/search/repositories?q=zig",
    "https://httpbin.org/get",
    "https://httpbin.org/post",
    "https://example.com/openapi.json",
  ]);
  var url = zi.signal("");

  // Append-on-commit: whatever the user commits joins the history head.
  var cb = { onChange: function (v: any) {
    var next = [v];
    for (var i = 0; i < history().length; i++) {
      if (history()[i] !== v && next.length < 12) next.push(history()[i]);
    }
    history.set(next);
  } };

  var varName = zi.signal("");
  var varSuggestions = [
    "baseUrl", "apiKey", "timeoutMs", "accessToken", "refreshToken",
    "userId", "orgId", "apiVersion", "environment", "region",
  ];

  return <Column gap={12}>
    {pageHeader("Combobox", "Editable input with filtered suggestions — type to filter, ↑↓ to walk, Enter to commit, Esc to dismiss. Free text is always allowed.")}

    {sectionLabel("URL BAR (history grows as you commit; free text stays)")}
    <Row gap={8} align="center">
      <Combobox value={url} options={function () { return history(); }}
        onChange={cb.onChange} placeholder="https://"
        style={{ width: 360 }}/>
      {muted(function () { return "→ " + (url() || "(nothing committed)"); })}
    </Row>

    {sectionLabel("ENVIRONMENT VARIABLES (static suggestions)")}
    <Row gap={8} align="center">
      <Combobox value={varName} options={function () { return varSuggestions; }}
        placeholder="{{variable}}" style={{ width: 240 }}/>
      {muted(function () { return varName() ? "will interpolate {{" + varName() + "}}" : ""; })}
    </Row>

    {sectionLabel("LONG HISTORY (maxVisible 100 + footer count, scrollable panel)")}
    {(function () {
      var long: any[] = [];
      for (var i = 0; i < 140; i++) long.push("https://api.example.dev/v2/items?page=" + i + "&sort=desc");
      var v = zi.signal("");
      return <Row gap={8} align="center">
        <Combobox value={v} options={function () { return long; }}
          placeholder="search 140 entries…" style={{ width: 420 }}/>
        {muted(function () { return "committed: " + (v() || "—"); })}
      </Row>;
    })()}

    {sectionLabel("DISABLED")}
    <Row gap={8}>
      <Combobox value={url} options={function () { return history(); }} disabled
        placeholder="https://" style={{ width: 360 }}/>
    </Row>

    {sectionLabel("PROGRAMMATIC SET (silent — no popup, no onChange)")}
    {(function () {
      var setV = zi.signal("https://httpbin.org/get");
      return <Row gap={8} align="center">
        <Combobox value={setV} options={function () { return history(); }}
          style={{ width: 360 }}/>
        <Button text="Set silently" variant="default" size="sm"
          onClick={function () { setV.set("https://example.com/openapi.json"); }}/>
      </Row>;
    })()}
  </Column>;
}

export {};
