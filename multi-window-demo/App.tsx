// multi-window-demo — M-window 4d smoke. Click the button to open a SECOND
// window from JS (`zi.window.create`). The new window renders its own
// component (same QuickJS, signals shared) in its own reactive owner scope;
// closing it (its X) disposes that scope. Engine string-tags only (no JSX
// banner / theme deps) so it runs via `zi run --app=...`.

import { Column, Text, Control } from "zi";

var pad = { left: 40, top: 40, right: 40, bottom: 40 };

function second() {
  return (
    <Column style={{ padding: pad, gap: 12 }}>
      <Text text="Hello from window 2 👋" style={{ font_size: 18 }} />
      <Text text="Click this window's X to close just me — the main window stays." style={{ color: "#9ca3af", font_size: 14 }} />
    </Column>
  );
}

var opened = 0;

zi.mount(
  <Column style={{ padding: pad, gap: 16 }}>
    <Text text="Main window — multi-window demo" style={{ font_size: 18 }} />
    <Control
      onClick={function () {
        opened += 1;
        zi.window.create(
          "second-" + opened,
          { title: "Second window #" + opened, width: 520, height: 360 },
          second,
        );
      }}
      style={{ padding: { left: 16, top: 10, right: 16, bottom: 10 }, background: "#2563eb", radius: 8 }}
    >
      <Text text="Open a second window" style={{ color: "#ffffff", font_size: 15 }} />
    </Control>
  </Column>
);
