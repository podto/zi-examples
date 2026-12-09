import { Box, Column, Row, Stack, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Button, Slider } from "zi/ui";

function backdropCanvas(height: number, overlay: any) {
  var bg = <Box style={{
    width: { pct: 100 },
    height: { px: height },
    radius: 12,
    overflow: "hidden",
    background: "linear-gradient(135deg, #0ea5e9 0%, #6366f1 45%, #ec4899 100%)",
    padding: { left: 18, top: 16, right: 18, bottom: 16 },
  }}>
    <Column gap={10}>
      <Row gap={12} align="center" justify="space-between">
        <Box style={{ width: { px: 76 }, height: { px: 76 }, radius: 38, background: "#f59e0b" }}/>
        <Box style={{ width: { px: 110 }, height: { px: 56 }, radius: 10, background: "#10b981" }}/>
        <Box style={{ width: { px: 90 }, height: { px: 64 }, radius: 14, background: "#f43f5e" }}/>
        <Box style={{ width: { px: 80 }, height: { px: 80 }, radius: 16, background: "#fde047" }}/>
        <Box style={{ width: { px: 96 }, height: { px: 60 }, radius: 30, background: "#38bdf8" }}/>
      </Row>
      <Text text="ZI BACKDROP FILTER · FROSTED GLASS · 1234567890" style={{
        color: "rgba(255, 255, 255, 0.92)",
        font_size: 16,
        font_weight: 700,
      }}/>
      <Text text="High-contrast shapes & typography behind translucent glass surfaces." style={{
        color: "rgba(255, 255, 255, 0.85)",
        font_size: 13,
      }}/>
    </Column>
  </Box>;

  return <Stack>
    {bg}
    <Box style={{
      width: { pct: 100 },
      height: { px: height },
      padding: { left: 18, top: 18, right: 18, bottom: 18 },
      justifyContent: "center",
    }}>
      {overlay}
    </Box>
  </Stack>;
}

export function backdropFilterPage() {
  var blurPx     = zi.signal(16);
  var saturate   = zi.signal(1.8);
  var brightness = zi.signal(1.05);
  var tintAlpha  = zi.signal(0.22);

  var liveCard = <Box>
    <Column gap={6}>
      <Text text="Interactive Frosted Glass" style={{
        color: "#ffffff",
        font_size: 16,
        font_weight: 700,
      }}/>
      <Text text="Adjust blur, saturation, brightness, and tint alpha below." style={{
        color: "rgba(255, 255, 255, 0.88)",
        font_size: 13,
      }}/>
    </Column>
  </Box>;

  var cssPreview = <Text/>;

  zi.createEffect(function () {
    var b = Math.round(blurPx());
    var s = Math.round(saturate() * 100);
    var br = Math.round(brightness() * 100);
    var a = Math.round(tintAlpha() * 100) / 100;
    var filterStr = "blur(" + b + "px) saturate(" + s + "%) brightness(" + br + "%)";
    __zi_set_style(liveCard, {
      padding: { left: 20, top: 16, right: 20, bottom: 16 },
      radius: 14,
      background: "rgba(255, 255, 255, " + a + ")",
      border: { width: 1, color: "rgba(255, 255, 255, 0.35)" },
      backdropFilter: filterStr,
    });
    zi.setText(cssPreview, "backdrop-filter: " + filterStr + "; background: rgba(255, 255, 255, " + a + ");");
  });

  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(cssPreview, {
      color: t.text.secondary,
      font_family: "monospace",
      font_size: 12,
    });
  });

  function controlRow(label: string, slider: any) {
    return <Row gap={16} align="center">
      <Box style={{ width: { px: 120 } }}><Text text={label}/></Box>
      <Box flex>{slider}</Box>
    </Row>;
  }

  function presetCard(title: string, desc: string, style: any) {
    return <Box flex style={style}>
      <Column gap={4}>
        <Text text={title} style={{ color: "#ffffff", font_size: 13, font_weight: 700 }}/>
        <Text text={desc} style={{ color: "rgba(255, 255, 255, 0.88)", font_size: 11 }}/>
      </Column>
    </Box>;
  }

  return <Column gap={20}>
    {pageHeader("Backdrop Filter", "CSS backdrop-filter frosted glass — blur · saturate · brightness · contrast · invert · pseudo states.")}

    {sectionLabel("INTERACTIVE SANDBOX")}
    {backdropCanvas(168, liveCard)}
    {cssPreview}
    <Column gap={8}>
      {controlRow("Blur (px)",     <Slider min={0} max={36} step={1} value={blurPx}/>)}
      {controlRow("Saturate",      <Slider min={0} max={2.5} step={0.05} value={saturate}/>)}
      {controlRow("Brightness",    <Slider min={0.5} max={1.5} step={0.05} value={brightness}/>)}
      {controlRow("Tint Alpha",    <Slider min={0.05} max={0.6} step={0.01} value={tintAlpha}/>)}
    </Column>

    {sectionLabel("PRESETS (CSS STRING & OBJECT SPEC)")}
    {backdropCanvas(140, <Row gap={12} align="stretch">
      {presetCard("Light Frosted", "blur(16px) saturate(180%)", {
        padding: { left: 12, top: 12, right: 12, bottom: 12 },
        radius: 10,
        background: "rgba(255, 255, 255, 0.28)",
        border: { width: 1, color: "rgba(255, 255, 255, 0.45)" },
        backdropFilter: "blur(16px) saturate(180%)",
      })}
      {presetCard("Dark Smoked", "blur(20px) brightness(80%)", {
        padding: { left: 12, top: 12, right: 12, bottom: 12 },
        radius: 10,
        background: "rgba(15, 23, 42, 0.42)",
        border: { width: 1, color: "rgba(255, 255, 255, 0.18)" },
        backdropFilter: "blur(20px) brightness(80%) saturate(150%)",
      })}
      {presetCard("Object Spec", "{ blur: 10, contrast: 1.25 }", {
        padding: { left: 12, top: 12, right: 12, bottom: 12 },
        radius: 10,
        background: "rgba(255, 255, 255, 0.16)",
        border: { width: 1, color: "rgba(255, 255, 255, 0.35)" },
        backdropFilter: { blur: 10, contrast: 1.25, saturate: 1.6 },
      })}
      {presetCard("Invert Only", "invert(100%)", {
        padding: { left: 12, top: 12, right: 12, bottom: 12 },
        radius: 10,
        background: "rgba(15, 23, 42, 0.22)",
        border: { width: 1, color: "rgba(255, 255, 255, 0.45)" },
        backdropFilter: "invert(100%)",
      })}
    </Row>)}

    {sectionLabel("PSEUDO-STATE CASCADE (HOVER / PRESSED CLEAR)")}
    {backdropCanvas(116, <Row gap={12} align="center">
      <Button text="Hover to intensify · Press to clear" style={{
        background: "rgba(255, 255, 255, 0.2)",
        color: "#ffffff",
        border: { width: 1, color: "rgba(255, 255, 255, 0.45)" },
        padding: { left: 16, top: 10, right: 16, bottom: 10 },
        radius: 10,
        font_size: 13,
        font_weight: 600,
        backdropFilter: "blur(8px)",
        hover: {
          background: "rgba(255, 255, 255, 0.3)",
          backdropFilter: "blur(22px) saturate(180%)",
        },
        pressed: {
          background: "rgba(255, 255, 255, 0.12)",
          backdropFilter: "none",
          translate_y: 1,
        },
      }}/>
    </Row>)}
  </Column>;
}
