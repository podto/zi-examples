import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Switch } from "zi/ui";
import { Switch as HeadlessSwitch } from "zi/headless";

// examples/ui-demo/example_switch.tsx — ui-demo 预览页，展示 Switch +
// 纯 headless 自定义开关。
//
// HEADLESS 区：用 HeadlessSwitch.create() 直接驱动「文字标签开关」，
// 视觉完全自定义（彩色背景 + 开/关文字，无 thumb 小部件），
// 与预设 Switch 共用同一套 toggle / disabled / keyboard 逻辑。

// 纯 headless 自定义"文字标签开关"：
//   - 固定宽度胶囊；开 → 绿色背景 + "开"；关 → 灰色背景 + "关"
//   - 无 thumb；s.checked() / s.hovered() 直接驱动颜色和文字
function headlessTextSwitch(sig, onChange) {
  var sw = HeadlessSwitch.create({ checked: sig });

  var stateTxt = <Text/>;
  var pill     = <Box>{stateTxt}</Box>;

  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    var on  = sw.checked();
    var hov = sw.hovered();
    zi.setText(stateTxt, on ? "开" : "关");
    __zi_set_style(pill, {
      background: on  ? (hov ? "#16a34a" : "#22c55e") : (hov ? "#64748b" : "#94a3b8"),
      radius:     999,
      padding:    { left: 14, top: 4, right: 14, bottom: 4 },
      width:      { px: 56 },
      align:      "center",
      justify:    "center",
    });
    __zi_set_style(stateTxt, {
      color:       "#fff",
      font_size:   12,
      font_weight: 600,
    });
  });

  return <sw.Trigger onChange={onChange}>{pill}</sw.Trigger>;
}

export function switchPage() {
  return <Column gap={12}>
    {pageHeader("Switch", "Composed on ui.Control — click, or Tab then Space / Enter.")}

    <Switch label="Off — click to toggle" />
    <Switch label="On (controlled signal)" checked={zi.signal(true)} />
    <Switch label="Notifications" checked={zi.signal(true)} />
    <Switch label="Disabled (off)" disabled />
    <Switch label="Disabled (on)" checked={zi.signal(true)} disabled />

    <Switch label="Custom style — rounded track"
            checked={zi.signal(true)}
            partStyles={{ track: { radius: 999 }, fill: { radius: 999 } }} />

    {sectionLabel("HEADLESS — 直接用 zi.headless.Switch 自绘「文字标签开关」,无 preset")}
    {(function () {
      var items = [
        { label: "深色模式",   sig: zi.signal(false) },
        { label: "推送通知",   sig: zi.signal(true)  },
        { label: "自动更新",   sig: zi.signal(true)  },
        { label: "性能模式",   sig: zi.signal(false) },
      ];

      var statusLbl = <Text/>;
      zi.createEffect(function () {
        var on = items.filter(function (item) { return item.sig(); })
                      .map(function (item) { return item.label; });
        zi.setText(statusLbl, on.length ? "已开: " + on.join(", ") : "全部关闭");
      });
      zi.createEffect(function () {
        var t = tk();
        if (!t.text) return;
        __zi_set_style(statusLbl, { color: t.text.secondary, font_size: 11 });
      });

      var rows = items.map(function (item) {
        var nameTxt = <Text/>;
        zi.setText(nameTxt, item.label);
        zi.createEffect(function () {
          var t = tk();
          if (!t.text) return;
          __zi_set_style(nameTxt, { color: t.text.primary, font_size: 13 });
        });
        var sw = headlessTextSwitch(item.sig, function (on) { item.sig.set(on); });
        return zi.h(Row, { gap: 12, align: "center" }, [nameTxt, sw]);
      });

      return <Column gap={10}>
        {zi.h(Column, { gap: 8 }, rows)}
        {statusLbl}
      </Column>;
    })()}
  </Column>;
}

export {};
