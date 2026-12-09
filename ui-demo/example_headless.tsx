// examples/ui-demo/example_headless.tsx — headless primitive demos.
//
// Shows how to use the headless layer directly:
//   Spinner.create()   — 8-spoke stepping loader with play/pause/setColor control
//   Progress.create()  — value normalisation + indeterminate animation
//   Card.create()      — compound Root/Header/Body/Footer API
//   Input.create()     — chrome-less textinput, disabled/readonly runtime switch
//
// These are the same primitives that `zi/ui` components wrap internally.
// Use them when you need custom styling or structure beyond what the
// themed presets expose.
//
// ── HEADLESS INPUT MANUAL VERIFICATION CHECKLIST ────────────────────────────
// The five items below require human eyeball + keyboard in the running app.
// GUI verification is NOT automated — results are left for manual sign-off.
//
//  1. chrome-less: Input.create() Widget renders with NO background / border /
//     padding (transparent, floats inside custom Box frame).
//     preset <Input> on the same page DOES show the default chrome (border,
//     background, padding from theme).
//
//  2. disabled runtime toggle: clicking "Toggle disabled" sets disabled signal
//     true → the headless input greys out and keyboard is blocked; clicking
//     again restores it. (Verifies Task 2 set_enabled FFI path.)
//
//  3. readonly runtime toggle: clicking "Toggle readonly" sets readonly true →
//     keyboard insertions are blocked; "Inject via API" button still writes
//     text programmatically via core.insertText() (verifies readonly setter +
//     programmatic bypass).
//
//  4. selectAll / getSelection: clicking "Select all" calls core.selectAll(),
//     then core.getSelection() should return {start:0, end:text.length}.
//     The label below the input must show "sel: 0–<N>".
//
//  5. submit key contract: pressing Enter in the headless Input triggers
//     onSubmit (submit counter increments); Textarea requires Ctrl+Enter
//     (plain Enter inserts a newline). Both must be tested manually.
// ────────────────────────────────────────────────────────────────────────────
//
// ── Text 选择复制人工核对 ─────────────────────────────────────────────────────
// 以下 5 条须在运行中的 app 手动验证;无头环境无法自动确认。
//
//  1. selectable Text 可拖选(高亮);非 selectable 不可选。
//
//  2. 选中后 Ctrl+C 复制;Ctrl+A 全选再 Ctrl+C 得完整源文本。
//
//  3. 右键 selectable Text(zi/ui)→"复制"菜单;无选区时灰显。
//
//  4. ellipsis 截断的 Text:Ctrl+A 复制完整源(含隐藏尾部)。
//
//  5. 多色/多行 selectable Text 跨 run/跨行选择复制正确。
// ────────────────────────────────────────────────────────────────────────────
//
// ── 右键菜单人工核对 ─────────────────────────────────────────────────────────
// 以下 6 条须在运行中的 app 手动验证;无头环境无法自动确认。
//
//  1. 普通 Input 右键 → 弹出剪切/复制/粘贴/全选四项;
//     无选区时剪切/复制灰显,有选区时全部可用。
//
//  2. password Input 右键 → 剪切/复制始终灰显(不泄明文);
//     粘贴/全选可用(如剪贴板有内容)。
//
//  3. Textarea 右键 → 同普通 Input(无 password 限制);
//     无选区时剪切/复制灰显,有选区时全部可用。
//
//  4. 右键定位光标:在选区外右键应移动光标到点击位置;
//     在已有选区内右键应保留当前选区不变。
//
//  5. 右键后焦点在该输入框:菜单关闭后可直接键盘输入,无需再次点击。
//
//  6. contextMenu={false} → 右键无菜单弹出;
//     contextMenuItems → 默认四项后追加分隔线 + 自定义项。
// ────────────────────────────────────────────────────────────────────────────

import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Button, Input as PresetInput, Textarea as PresetTextarea, Text as PresetText, useStyles } from "zi/ui";
import { Card, Progress, Spinner, Input } from "zi/headless";

export function headlessPage() {

  function row(label: any, content: any) {
    return <Row gap={16} align="center">
      <Box style={{ width: { px: 160 } }}><Text text={label}/></Box>
      <Box flex>{content}</Box>
    </Row>;
  }

  // ── Spinner.create() ───────────────────────────────────────────────
  var sSm  = Spinner.create({ size: "sm",  color: "#1a7fe8" });
  var sMd  = Spinner.create({ size: "md",  color: "#1a7fe8" });
  var sLg  = Spinner.create({ size: "lg",  color: "#1a7fe8" });
  var sRed = Spinner.create({ size: "md",  color: "#e84040" });
  sSm.play(); sMd.play(); sLg.play(); sRed.play();

  // Manual play/pause demo
  var sManual = Spinner.create({ size: "md", color: "#1a7fe8" });
  var playing = zi.signal(false);
  zi.createEffect(function () {
    if (playing()) sManual.play(); else sManual.pause();
  });

  // ── Progress.create() ─────────────────────────────────────────────
  var pValue = zi.signal(40);
  var pIndet = zi.signal(false);

  // Custom colours passed via reactive thunks
  var pCustom = Progress.create({
    value: pValue,
    indeterminate: pIndet,
    height: 8,
    fillColor:  function () { return "#22c55e"; }, // green fill
    trackColor: function () { return "#dcfce7"; }, // light green track
  });

  var pDanger = Progress.create({
    value: 75,
    height: 6,
    fillColor:  function () { return "#ef4444"; },
    trackColor: function () { return "#fee2e2"; },
  });

  // ── Card.create() compound API ────────────────────────────────────
  var c1 = Card.create({ variant: "panel" });
  var c2 = Card.create({ variant: "elevated" });

  // Theme-reactive style thunks
  function rootStyle() {
    var st = useStyles().Card || {};
    return zi.mergeStyles(st.root, st.variants && st.variants["panel"]);
  }
  function elevatedStyle() {
    var st = useStyles().Card || {};
    return zi.mergeStyles(st.root, st.variants && st.variants["elevated"]);
  }
  function hdrStyle()  { return (useStyles().Card || {}).header      || {}; }
  function titleStyle(){ return (useStyles().Card || {}).title       || {}; }
  function descStyle() { return (useStyles().Card || {}).description || {}; }
  function bodyStyle() { return (useStyles().Card || {}).body        || {}; }
  function footStyle() { return (useStyles().Card || {}).footer      || {}; }

  var cardBody1 = <Text text="Built with the compound Card.create() API — Root / Header / Body / Footer are individual factories you control directly."/>;
  var card1 = zi.h(c1.Root, { style: rootStyle }, [
    zi.h(c1.Header, { title: "Headless Card", description: "compound API", style: hdrStyle, titleStyle: titleStyle, descStyle: descStyle }),
    zi.h(c1.Body,   { style: bodyStyle },   [cardBody1]),
    zi.h(c1.Footer, { style: footStyle },   [zi.h(Button, { text: "Action", variant: "ghost", size: "sm" })]),
  ]);

  var cardBody2 = <Text text="Elevated variant via compound API. Mix-and-match header/footer independently."/>;
  var card2 = zi.h(c2.Root, { style: elevatedStyle }, [
    zi.h(c2.Header, { title: "Elevated", style: hdrStyle, titleStyle: titleStyle }),
    zi.h(c2.Body,   { style: bodyStyle }, [cardBody2]),
  ]);

  // ── Input.create() headless demo ─────────────────────────────────────
  // Checklist items 1–5 (see file-top comment) require manual verification.
  var hlDisabled  = zi.signal(false);
  var hlReadonly  = zi.signal(false);
  var submitCount = zi.signal(0);
  var selLabel    = zi.signal("sel: —");

  var hl = Input.create({
    disabled: hlDisabled,
    readonly: hlReadonly,
    onSubmit: function () { submitCount.set(submitCount() + 1); },
  });
  // chrome-less widget — wrap in a custom border Box to make it visible.
  var hlFrame = <Box style={{
    border:  { color: "#6366f1", width: 1 },
    radius:  4,
    padding: { left: 8, top: 4, right: 8, bottom: 4 },
    width:   { px: 260 },
  }}>
    {hl.Widget({ placeholder: "headless (chrome-less)" })}
  </Box>;

  var disabledLabel = <Text/>;
  var readonlyLabel = <Text/>;
  var submitLabel   = <Text/>;
  var selReadout    = <Text/>;
  zi.createEffect(function () { zi.setText(disabledLabel, "disabled: " + hlDisabled()); });
  zi.createEffect(function () { zi.setText(readonlyLabel, "readonly: " + hlReadonly()); });
  zi.createEffect(function () { zi.setText(submitLabel,   "submits: "  + submitCount()); });
  zi.createEffect(function () { zi.setText(selReadout,    selLabel()); });

  return <Column gap={24}>
    {pageHeader("Headless Primitives", "Direct headless layer — Spinner / Progress / Card / Input.")}

    {sectionLabel("SPINNER.CREATE()")}
    {row("sm (12 px)",  sSm.root)}
    {row("md (16 px)",  sMd.root)}
    {row("lg (24 px)",  sLg.root)}
    {row("Custom color", sRed.root)}
    {row("Play / pause", <Row gap={10} align="center">
      {sManual.root}
      <Button text={playing() ? "Pause" : "Play"} size="sm" variant="outline"
              onClick={function () { playing.set(!playing()); }}/>
    </Row>)}

    {sectionLabel("PROGRESS.CREATE()")}
    {row("Custom green fill", pCustom.track)}
    {row("Custom red fill",   pDanger.track)}
    {row("Shared signal", <Column gap={8}>
      {pCustom.track}
      <Row gap={8}>
        <Button text="20%"  variant="ghost" size="sm" onClick={function () { pValue.set(20);  }}/>
        <Button text="50%"  variant="ghost" size="sm" onClick={function () { pValue.set(50);  }}/>
        <Button text="100%" variant="ghost" size="sm" onClick={function () { pValue.set(100); }}/>
        <Button text="Indet" variant="outline" size="sm"
                onClick={function () { pIndet.set(!pIndet()); }}/>
      </Row>
    </Column>)}

    {sectionLabel("CARD.CREATE() — COMPOUND API")}
    <Row gap={12} align="start">
      <Box flex>{card1}</Box>
      <Box flex>{card2}</Box>
    </Row>

    {sectionLabel("INPUT.CREATE() — CHROME-LESS + RUNTIME SWITCHES")}
    <Column gap={8}>
      <Row gap={8} align="center">
        {hlFrame}
        <PresetInput placeholder="preset (has chrome)" style={{ width: { px: 220 } }} />
      </Row>
      <Row gap={8}>
        <Button text="Toggle disabled" size="sm" variant="outline"
                onClick={function () { hlDisabled.set(!hlDisabled()); }} />
        <Button text="Toggle readonly" size="sm" variant="outline"
                onClick={function () { hlReadonly.set(!hlReadonly()); }} />
        <Button text="Inject via API" size="sm" variant="ghost"
                onClick={function () { hl.insertText("x"); }} />
        <Button text="Select all" size="sm" variant="ghost"
                onClick={function () {
                  hl.selectAll();
                  var s = hl.getSelection();
                  selLabel.set("sel: " + s.start + "–" + s.end);
                }} />
      </Row>
      <Row gap={16}>
        {disabledLabel}
        {readonlyLabel}
        {submitLabel}
        {selReadout}
      </Row>
    </Column>

    {sectionLabel("SELECTABLE TEXT — ZI/UI TEXT PRESET")}
    {/* 人工核对清单见文件顶部 Text 选择复制清单(5 条)。GUI 肉眼验证留最终人工确认。 */}
    <Column gap={12}>
      {/* 1. 单色 selectable Text — 可拖选高亮,右键弹出"复制"菜单。 */}
      {row("单色 selectable", <PresetText text="可选择文字 — 拖选后右键复制" selectable={true} />)}

      {/* 2. 多色 selectable Text — 用 __zi_set_text_runs 设 runs(多色真实 API)。 */}
      {(function () {
        var mcText = <PresetText selectable={true} />;
        __zi_set_text_runs(mcText, [
          { text: "红色", color: "#ef4444" },
          { text: " 蓝色", color: "#3b82f6" },
          { text: " 绿色", color: "#22c55e" },
        ]);
        return row("多色 selectable", mcText);
      })()}

      {/* 3. 多行 selectable Text — 跨行选择复制正确(宽度由外层 Box 约束,Text 不吃 width)。 */}
      {row("多行 selectable", <Box style={{ width: { px: 200 } }}><PresetText
        text={"第一行文字\n第二行文字\n第三行文字"}
        selectable={true} /></Box>)}

      {/* 4. 非 selectable Text — 不可拖选,点击穿透到下层。 */}
      {row("非 selectable", <PresetText text="不可选择文字 — 点击穿透" />)}
    </Column>

    {sectionLabel("RIGHT-CLICK CONTEXT MENU — PRESET INPUT / TEXTAREA")}
    {/* 人工核对清单见文件顶部注释(6 条)。GUI 肉眼验证留最终人工确认。 */}
    <Column gap={12}>
      {/* 1. 普通 Input:右键 → 剪切/复制/粘贴/全选;无选区剪切/复制灰显。 */}
      {row("普通 Input", <PresetInput
        placeholder="右键弹出菜单"
        style={{ width: { px: 280 } }} />)}

      {/* 2. password Input:右键 → 剪切/复制始终灰显,粘贴/全选可用。 */}
      {row("Password Input", <PresetInput
        type="password"
        placeholder="右键:剪切/复制灰显"
        style={{ width: { px: 280 } }} />)}

      {/* 3. opt-out:contextMenu={false} → 右键无菜单。 */}
      {row("contextMenu=false", <PresetInput
        placeholder="右键无菜单"
        contextMenu={false}
        style={{ width: { px: 280 } }} />)}

      {/* 4. contextMenuItems:默认四项后加分隔线 + 自定义项。 */}
      {row("自定义菜单项", <PresetInput
        placeholder="右键末尾有自定义项"
        contextMenuItems={[{ label: "自定义操作", onSelect: function () {} }]}
        style={{ width: { px: 280 } }} />)}

      {/* 5. Textarea:右键 → 同普通 Input(无 password 限制)。 */}
      {row("Textarea", <PresetTextarea
        placeholder="右键弹出菜单"
        style={{ width: { px: 280 }, height: { px: 80 } }} />)}
    </Column>
  </Column>;
}

export {};
