import { Box, Column, Row, Text } from "zi";
import { Button } from "zi/ui";
// examples/transparent-demo/App.zui — A single rounded panel
// centred in a transparent window. Everything outside the panel
// is alpha=0, so on a compositing WM you see the desktop through
// the window's geometry.

(function () {
  var hits = zi.signal(0);
  var label = <Text/>;
  zi.createEffect(function () {
    zi.setText(label, "clicked " + hits() + "× — drag the window from your WM");
  });

  var panel = <Box style={{
    width: { px: 360 },
    padding: { top: 24, right: 28, bottom: 24, left: 28 },
    background: "rgba(20, 24, 32, 0.92)",
    radius: 16,
    border: { width: 1, color: "rgba(255, 255, 255, 0.08)" },
  }}>
    <Column gap={14} align="stretch">
      <Text text="Transparent demo" style={{
        font_size: 18,
        color: "rgba(240, 244, 252, 1)",
      }}/>
      {label}
      <Button text="Click me" onClick={function () { hits.set(hits() + 1); }}/>
    </Column>
  </Box>;

  // Centre the panel inside the full-window column. `flex: true`
  // on the spacers above + below pushes the panel toward the
  // vertical middle; the inner Row uses `justify="center"` for
  // horizontal centring.
  zi.mount(<Column>
    <Box flex/>
    <Row justify="center">{panel}</Row>
    <Box flex/>
  </Column>);
})();
