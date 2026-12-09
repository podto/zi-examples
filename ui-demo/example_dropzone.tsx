import { Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { DropZone, Switch } from "zi/ui";

// examples/ui-demo/example_dropzone.tsx — DropZone preview page.
// Drag real files from your OS file manager onto the zones; the committed
// paths print beside them (nothing is read — payload stays a local path).

function muted(label: any) {
  var t = <Text/>;
  zi.createEffect(function () {
    zi.setText(t, label());
    var tok = tk(); if (!tok.text) return;
    __zi_set_style(t, { color: tok.text.secondary, font_size: tok.fontSize.base });
  });
  return t;
}

export function dropzonePage() {
  var anyGot = zi.signal("—");
  var jsonGot = zi.signal("—");
  var customGot = zi.signal("—");

  var dis = zi.signal(false);

  return <Column gap={12}>
    {pageHeader("DropZone", "Canvas drop target — drag files in from your OS. Payload stays a local path (pair with zi.fs.readText / readBytes or http bodyFile).")}

    {sectionLabel("ANY FILE (default accept, default height 160)")}
    <Row gap={8} align="center">
      <DropZone style={{ width: 360 }}
        label="拖入任意文件"
        onFile={function (path, name) { anyGot.set(name + " → " + path); }}/>
      {muted(anyGot)}
    </Row>

    {sectionLabel("ACCEPT FILTER (.json / .har — mismatch flashes rejected)")}
    <Row gap={8} align="center">
      <DropZone style={{ width: 360 }} height={120}
        label="拖入 OpenAPI / HAR 文件"
        accept={[".json", ".har"]}
        onFile={function (path, name) { jsonGot.set(name + " → " + path); }}/>
      {muted(jsonGot)}
    </Row>

    {sectionLabel("CUSTOM CONTENT (JSX children replace the default label)")}
    <Row gap={8} align="center">
      <DropZone style={{ width: 360 }} height={120}
        accept={[".png", ".jpg"]}
        onFile={function (path, name) { customGot.set(name); }}>
        <Column gap={4} align="center">
          <Text style={{ font_size: 20 }}>🖼️</Text>
          <Text style={{ font_size: 13 }}>拖入图片（.png / .jpg）</Text>
        </Column>
      </DropZone>
      {muted(customGot)}
    </Row>

    {sectionLabel("DISABLED (guarded drop + over)")}
    <Row gap={8} align="center">
      <Switch checked={dis}/>
      {muted(function () { return dis() ? "disabled" : "enabled"; })}
      <DropZone style={{ width: 240 }} height={80} disabled={dis}
        label="可被禁用的落点"
        onFile={function () {}}/>
    </Row>
  </Column>;
}

export {};
