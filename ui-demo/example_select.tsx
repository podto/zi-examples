import { Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button, Select } from "zi/ui";

// examples/ui-demo/example_select.zui — Select preview page.

export function selectPage() {
  var fruit = zi.signal("apple");
  var fruitOpts = [
    { label: "Apple",      value: "apple" },
    { label: "Banana",     value: "banana" },
    { label: "Cherry",     value: "cherry" },
    { label: "Durian",     value: "durian", disabled: true },
    { label: "Elderberry", value: "elderberry" },
  ];
  var fruitLbl = <Text/>;
  zi.createEffect(function () {
    zi.setText(fruitLbl, "Picked: " + fruit());
    var t = tk(); if (!t.text) return;
    __zi_set_style(fruitLbl, { color: t.text.secondary, font_size: t.fontSize.base });
  });

  var lang = zi.signal("zig");
  var langOpts = [
    { label: "Zig",    value: "zig" },
    { label: "Rust",   value: "rust" },
    { label: "Go",     value: "go" },
    { label: "Python", value: "py" },
    { label: "C++",    value: "cpp" },
  ];
  var resetLang = <Button text="Reset → Zig" variant="default" size="sm"
    onClick={function () { lang.set("zig"); }}/>;

  return <Column gap={12}>
    {pageHeader("Select", "Themed dropdown — click trigger to open, click an option to commit, click off to dismiss.")}

    {sectionLabel("BASIC")}
    <Row gap={8} align="center">
      <Select options={fruitOpts} value={fruit} placeholder="Pick a fruit"/>
      {fruitLbl}
    </Row>

    {sectionLabel("CONTROLLED")}
    <Row gap={8} align="center">
      <Select options={langOpts} value={lang}/>
      {resetLang}
    </Row>

    {sectionLabel("DISABLED")}
    <Row gap={8}>
      <Select options={fruitOpts} value={zi.signal("banana")} disabled/>
    </Row>

    {sectionLabel("PLACEHOLDER (unset value)")}
    <Row gap={8}>
      <Select options={fruitOpts} value={zi.signal(null)} placeholder="Choose…"/>
    </Row>

    {sectionLabel("SCROLLABLE (long list — wheel + drag the scrollbar; ↑↓ keyboard nav)")}
    {(function () {
      var cities = ["Amsterdam","Berlin","Chicago","Delhi","Edinburgh","Florence","Geneva","Helsinki","Istanbul","Jakarta","Kyoto","Lisbon","Madrid","Nairobi","Oslo","Paris","Quebec","Reykjavik","Seoul","Tokyo","Utrecht","Valencia","Warsaw","Xi'an","Yokohama","Zurich","Cape Town","Dubai","Mexico City","San Francisco"];
      var cityOpts = cities.map(function (c) { return { label: c, value: c }; });
      var city = zi.signal("Tokyo");
      return <Row gap={8} align="center"><Select options={cityOpts} value={city}/></Row>;
    })()}
  </Column>;
}

export {};
