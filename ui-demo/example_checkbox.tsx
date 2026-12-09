import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Checkbox, CheckboxGroup } from "zi/ui";
import { Checkbox as HeadlessCheckbox } from "zi/headless";

// examples/ui-demo/example_checkbox.tsx — ui-demo 预览页，展示 Checkbox +
// CheckboxGroup + 纯 headless 自定义复选框。
//
// HEADLESS 区：用 HeadlessCheckbox.create() 直接驱动「滤镜标签芯片」，
// 视觉完全自定义（圆角胶囊、accent 填色、无 Checkmark 小部件），
// 与预设 Checkbox 共用同一套 toggle / disabled / keyboard 逻辑。

// 纯 headless 自定义"滤镜标签芯片"：
//   - 圆角胶囊；选中 → accent 背景 + 白字；悬停 → elevated bg
//   - 无 Checkmark 小部件；c.checked() / c.hovered() 直接驱动颜色
function headlessTagChip(labelText, sig) {
  var c = HeadlessCheckbox.create({ checked: sig });

  var lbl  = <Text/>;
  zi.setText(lbl, labelText);
  var chip = <Box>{lbl}</Box>;

  zi.createEffect(function () {
    var t = tk();
    if (!t.accent) return;
    var on  = c.checked();
    var hov = c.hovered();
    __zi_set_style(chip, {
      background: on  ? t.accent.fill : (hov ? t.surface.raised : t.surface.control),
      border:     { color: on ? t.accent.fill : t.line.edge, width: 1 },
      radius:     999,
      padding:    { left: 10, top: 3, right: 10, bottom: 3 },
    });
    __zi_set_style(lbl, {
      color:       on ? t.accent.text : t.text.primary,
      font_size:   12,
      font_weight: on ? 600 : 400,
    });
  });

  return <c.Trigger>{chip}</c.Trigger>;
}

export function checkboxPage() {
  return <Column gap={12}>
    {pageHeader("Checkbox", "Composed on ui.Control — click, or Tab then Space / Enter.")}

    <Checkbox label="Unchecked — click to toggle" />
    <Checkbox label="Checked (controlled signal)" checked={zi.signal(true)} />
    <Checkbox label="Indeterminate — accent box + 横杠" indeterminate={zi.signal(true)} />
    <Checkbox label="Disabled (unchecked)" disabled />
    <Checkbox label="Disabled (checked)" checked={zi.signal(true)} disabled />
    <Checkbox label="Error" error={true} />
    <Checkbox label="With hint" hint="inline hint" />
    <Checkbox label="Hint below" hint="Shown under the label" hintPosition="below" />

    {sectionLabel("INDETERMINATE — 三态「全选」:子项部分勾选时表头呈半选")}
    {(function () {
      var kids = ["Render proxy", "Anti-alias", "Mipmaps"].map(function (l) {
        return { label: l, sig: zi.signal(l === "Anti-alias") };
      });
      var allOn  = function () { return kids.every(function (k) { return k.sig(); }); };
      var someOn = function () { return kids.some(function (k) { return k.sig(); }); };
      // Header needs a WRITABLE checked source (headless `toggle()` calls
      // `.set`), kept in sync with the children. Click sets all children;
      // the effect then reconciles the header back from them.
      var headerSig = zi.signal(allOn());
      zi.createEffect(function () { headerSig.set(allOn()); });
      return <Column gap={8}>
        <Checkbox label="Select all"
                  checked={headerSig}
                  indeterminate={function () { return someOn() && !allOn(); }}
                  onChange={function (on) { kids.forEach(function (k) { k.sig.set(on); }); }} />
        <Column gap={8} style={{ padding: { left: 20, top: 0, right: 0, bottom: 0 } }}>
          {kids.map(function (k) { return <Checkbox label={k.label} checked={k.sig} />; })}
        </Column>
      </Column>;
    })()}

    <Checkbox label="Custom style — rounded box, pink label"
              checked={zi.signal(true)}
              partStyles={{ box: { radius: 999 }, label: { color: "#e0218a" } }} />

    <CheckboxGroup value={zi.signal(["aa"])} options={[
      { label: "CheckboxGroup — Render proxy", value: "proxy" },
      { label: "CheckboxGroup — Anti-alias",   value: "aa" },
      { label: "CheckboxGroup — Mipmaps",      value: "mip" },
      { label: "CheckboxGroup — VSync (option disabled)", value: "vsync", disabled: true },
    ]} onChange={function (values) { console.log(values); }} />

    {sectionLabel("HEADLESS — 直接用 zi.headless.Checkbox 自绘「滤镜标签」芯片,无 preset")}
    {(function () {
      var tags = [
        { label: "GPU",  sig: zi.signal(true)  },
        { label: "CPU",  sig: zi.signal(false) },
        { label: "内存", sig: zi.signal(true)  },
        { label: "网络", sig: zi.signal(false) },
        { label: "存储", sig: zi.signal(false) },
      ];

      var statusLbl = <Text/>;
      zi.createEffect(function () {
        var selected = tags.filter(function (item) { return item.sig(); })
                           .map(function (item) { return item.label; });
        zi.setText(statusLbl, selected.length ? "已选: " + selected.join(", ") : "（未选）");
      });
      zi.createEffect(function () {
        var t = tk();
        if (!t.text) return;
        __zi_set_style(statusLbl, { color: t.text.secondary, font_size: 11 });
      });

      var chips = tags.map(function (item) {
        return headlessTagChip(item.label, item.sig);
      });

      return <Column gap={8}>
        {zi.h(Row, { gap: 6, align: "center" }, chips)}
        {statusLbl}
      </Column>;
    })()}
  </Column>;
}

export {};
