import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Radio, RadioGroup } from "zi/ui";
import { Radio as HeadlessRadio } from "zi/headless";

// examples/ui-demo/example_radio.tsx — ui-demo 预览页，展示 Radio +
// RadioGroup + 纯 headless 自定义单选框。
//
// HEADLESS 区：用 HeadlessRadio.create() 直接驱动「卡片式单选」，
// 视觉完全自定义（圆角卡片、accent 描边、无 Box/dot 小部件），
// 与预设 Radio 共用同一套 select / disabled / keyboard 逻辑。

// 纯 headless 自定义"卡片单选"：
//   - 圆角卡片；选中 → accent 描边 + elevated bg；悬停 → elevated bg
//   - 无 dot 小部件；r.checked() / r.hovered() 直接驱动颜色
function headlessCardRadio(labelText, descText, sig, onChange) {
  var r = HeadlessRadio.create({ checked: sig });

  var lbl  = <Text/>;
  var desc = <Text/>;
  zi.setText(lbl,  labelText);
  zi.setText(desc, descText);

  var card = <Box><Column gap={2}>{lbl}{desc}</Column></Box>;

  zi.createEffect(function () {
    var t = tk();
    if (!t.accent) return;
    var on  = r.checked();
    var hov = r.hovered();
    __zi_set_style(card, {
      background: on || hov ? t.surface.raised : t.surface.control,
      border:     { color: on ? t.accent.base : (hov ? t.checkbox.borderHover : t.line.edge), width: on ? 2 : 1 },
      radius:     t.radius.base,
      padding:    { left: 12, top: 8, right: 12, bottom: 8 },
      min_width:  { px: 120 },
    });
    __zi_set_style(lbl, {
      color:       on ? t.accent.base : t.text.primary,
      font_size:   13,
      font_weight: on ? 600 : 400,
    });
    __zi_set_style(desc, { color: t.text.secondary, font_size: 11 });
  });

  return <r.Trigger onChange={onChange}>{card}</r.Trigger>;
}

export function radioPage() {
  return <Column gap={12}>
    {pageHeader("Radio", "Single-select on ui.Control — click, or Tab then Space / Enter.")}

    <Radio label="Unselected — click to select" />
    <Radio label="Selected (controlled signal)" checked={zi.signal(true)} />
    <Radio label="Disabled (unselected)" disabled />

    <RadioGroup value={zi.signal("aa")} options={[
      { label: "RadioGroup — Render proxy", value: "proxy" },
      { label: "RadioGroup — Anti-alias",   value: "aa" },
      { label: "RadioGroup — VSync (option disabled)", value: "vsync", disabled: true },
    ]} onChange={function (value) { console.log(value); }} />

    {sectionLabel("HEADLESS — 直接用 zi.headless.Radio 自绘「卡片式单选」,无 preset")}
    {(function () {
      var cards = [
        { label: "单线程",   desc: "1 核 · 低延迟",  sig: zi.signal(true)  },
        { label: "多线程",   desc: "4 核 · 均衡",    sig: zi.signal(false) },
        { label: "GPU 加速", desc: "8 核 · 高吞吐",  sig: zi.signal(false) },
      ];

      // Single-select: selecting one deselects all others.
      function selectCard(idx) {
        cards.forEach(function (item, i) { item.sig.set(i === idx); });
      }

      var statusLbl = <Text/>;
      zi.createEffect(function () {
        var sel = cards.filter(function (item) { return item.sig(); })[0];
        zi.setText(statusLbl, sel ? "已选: " + sel.label : "（未选）");
      });
      zi.createEffect(function () {
        var t = tk();
        if (!t.text) return;
        __zi_set_style(statusLbl, { color: t.text.secondary, font_size: 11 });
      });

      var cardEls = cards.map(function (item, idx) {
        return headlessCardRadio(item.label, item.desc, item.sig, function () { selectCard(idx); });
      });

      return <Column gap={8}>
        {zi.h(Row, { gap: 8, align: "center" }, cardEls)}
        {statusLbl}
      </Column>;
    })()}
  </Column>;
}

export {};
