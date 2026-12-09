// examples/ui-demo/example_status.tsx — Tag / Led / Meter / Empty / Breadcrumb /
// Stepper / Toolbar 的预览页。
//
// 这七个是 2026-08-27 那批「设计稿有样式、zi/ui 没有实现」里**判定该收**的部分。
// 判定标准是 `missing-widgets-outline` 立的那条:zi 收 UI 原语,领域/排版形状留应用层。
// 它们各自的收录理由写在组件文件头里,共同点是**契约比样式多** —— 命中区、形状冗余、
// 阈值配色、正圆几何这类东西,手拼时第一个漏掉的就是它们。
//
// 同一批里判定**不收**的(Timeline / StatCard / List / Swatches / Kbd / Pill):
// 纯排版,用 Row/Column/Box/Text 拼更短,也不用维护第二套 API。本页末尾用 Pill 示范
// 这种拼法 —— 它就是 Led + Text 放进一个圆角 Row。

import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import {
  Breadcrumb, Button, Empty, Led, Meter, Stepper, Tag, Toolbar, ToolbarButton, ToolbarSep, icons,
} from "zi/ui";

/// Pill(画廊 `.pill`)—— **刻意不做成组件**:它是 Led + 一段 mono 文字装进圆角 Row。
/// 收进 zi/ui 不会贡献任何原语能力,而应用层想加个第三段(比如耗时)只需再 push 一个
/// Text —— 组件化反而挡路。
function pill(tone, label) {
  var txt = <Text/>;
  zi.setText(txt, label);
  var root = <Row gap={4} align="center"/>;
  zi.setChildren(root, [<Led tone={tone}/>, txt]);
  zi.createEffect(function () {
    var t = tk();
    if (!t.surface) return;
    __zi_set_style(txt, { color: t.text.primary, font_size: t.fontSize.small, font_family: "monospace" });
    __zi_set_style(root, {
      height: { px: t.height.xs },
      padding: { left: t.space[3], top: 0, right: t.space[3], bottom: 0 },
      border: { color: t.line.edge, width: 1 },
      radius: t.radius.base,
      background: t.surface.panel,
      alignItems: "center",
    });
  });
  return root;
}

export function statusPage() {
  var load = zi.signal(18);
  var step = zi.signal(1);

  return <Column gap={14}>
    {pageHeader("Status", "Tag · Led · Meter · Empty · Breadcrumb · Stepper · Toolbar")}

    {sectionLabel("Tag —— 画廊的 .tag / .tag-chip / .chip 合并成一个组件")}
    <Row gap={8} align="center">
      <Tag text="草稿" />
      <Tag text="已选" tone="primary" />
      <Tag text="失败" tone="danger" />
      <Tag text="运行中" dot />
      <Tag text="filter:err" tone="primary" onRemove={function () { console.log("removed"); }} />
    </Row>

    {sectionLabel("Led —— 状态色 + 1px 同族边环 + 形状冗余(warn 是方的)")}
    <Row gap={12} align="center">
      <Led />
      <Led tone="on" />
      <Led tone="warn" />
      <Led tone="rec" />
      <Led tone="info" />
    </Row>

    {sectionLabel("Meter —— 离散段 + 阈值配色。点按钮看它跨过 70 / 90 变色")}
    <Column gap={8} style={{ width: { px: 260 } }}>
      <Meter value={function () { return load(); }} />
      <Row gap={6}>
        <Button text="18%" size="sm" onClick={function () { load.set(18); }} />
        <Button text="75%" size="sm" onClick={function () { load.set(75); }} />
        <Button text="96%" size="sm" onClick={function () { load.set(96); }} />
        <Button text="3%"  size="sm" onClick={function () { load.set(3); }} />
      </Row>
      <Text text="3% 仍亮一段 —— 否则和「没数据」分不清。" />
    </Column>

    {sectionLabel("Breadcrumb —— 最后一项是当前位置,不可点")}
    <Breadcrumb items={[
      { label: "src",     onClick: function () { console.log("src"); } },
      { label: "ui",      onClick: function () { console.log("src/ui"); } },
      { label: "tag.tsx" },
    ]} />

    {sectionLabel("Stepper —— 编号是正圆(宽高都取 height.sm)")}
    <Column gap={8}>
      <Stepper steps={["选择源", "映射字段", "确认"]} current={function () { return step(); }} />
      <Row gap={6}>
        <Button text="← 上一步" size="sm" onClick={function () { if (step() > 0) step.set(step() - 1); }} />
        <Button text="下一步 →" size="sm" onClick={function () { if (step() < 2) step.set(step() + 1); }} />
      </Row>
    </Column>

    {sectionLabel("Toolbar —— Int ActionToolbar:22 图标按钮节距 26 + 1×20 分隔")}
    <Toolbar>
      <ToolbarButton icon={icons.reload} />
      <ToolbarButton icon={icons.download} dropdown />
      <ToolbarSep />
      <ToolbarButton icon={icons.plus} />
      <ToolbarButton icon={icons.settings} checked />
    </Toolbar>

    {sectionLabel("Empty —— 留白是契约的一部分(太小会读成「卡住了」)")}
    <Box style={{ width: { px: 360 } }}>
      <Empty title="没有请求" desc="点左上角 + 新建一个。" />
    </Box>

    {sectionLabel("Pill —— 判定不收:Led + Text 拼的,组件化不贡献原语能力")}
    <Row gap={8} align="center">
      {pill("on", "READY")}
      {pill("warn", "BUSY")}
      {pill("rec", "ERR")}
    </Row>
  </Column>;
}

export {};
