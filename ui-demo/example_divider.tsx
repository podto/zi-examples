// examples/ui-demo/example_divider.tsx — Divider 预览页。
//
// **两个 Divider,别混用**:
//   `import { Divider } from "zi"`      引擎 widget,颜色只在创建期读一次
//   `import { Divider } from "zi/ui"`   主题化 preset,跟随 light/dark 切换
//
// 本页用后者(除了最后那条刻意显式给色的 groove)。引擎那条 native `<Divider>` 的
// 颜色此前只能写死 —— `__zi_divider_set_color` 直到 2026-08-27 才存在,在那之前
// 分隔线一直是它自带的 `#8fa3bf`,dark/light 都不对。切到 Theme 页换主题能看出区别:
// 前四条会跟着变,最后那条 groove 不会(它显式指定了颜色,主题不该抢)。

import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Divider } from "zi/ui";

/// 带文字的分隔线(画廊 `.divider--label`)—— 引擎没有这个形态的组件,它就是
/// 「Row + 两条自增长的线 + 中间一段文字」。这类纯排版的东西不该进 zi:用现成原语
/// 拼出来更短,也不用维护第二套 API。
function labelledDivider(label) {
  var txt = <Text/>;
  zi.setText(txt, label);
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    __zi_set_style(txt, { color: t.text.secondary, font_size: t.fontSize.small });
  });
  return <Row gap={8} align="center" style={{ width: { px: 360 } }}>
    <Box style={{ flexGrow: 1 }}><Divider/></Box>
    {txt}
    <Box style={{ flexGrow: 1 }}><Divider/></Box>
  </Row>;
}

export function dividerPage() {
  return <Column gap={14}>
    {pageHeader("Divider", "1px 分隔线 —— 主题化的 zi/ui 版跟随明暗主题。")}

    {sectionLabel("横线(默认)")}
    <Column gap={10} style={{ width: { px: 360 } }}>
      <Text text="上一段内容" />
      <Divider width={360} />
      <Text text="下一段内容" />
    </Column>

    {sectionLabel("两端内缩 inset —— 列表分组里常用,线不贴到容器边")}
    <Divider width={360} inset={24} />

    {sectionLabel("加粗 thickness")}
    <Column gap={8}>
      <Divider width={360} thickness={1} />
      <Divider width={360} thickness={2} />
      <Divider width={360} thickness={3} />
    </Column>

    {sectionLabel("竖线 —— 工具栏里分隔按钮组")}
    <Row gap={12} align="center" style={{ height: { px: 32 } }}>
      <Text text="左" />
      <Divider direction="vertical" width={12} height={20} />
      <Text text="中" />
      <Divider direction="vertical" width={12} height={20} />
      <Text text="右" />
    </Row>

    {sectionLabel("带标签 —— Row + 两条线拼的,不是新组件")}
    {labelledDivider("或者")}

    {sectionLabel("groove:显式 color + highlight。刻意不跟主题")}
    <Row gap={12} align="center" style={{ height: { px: 32 } }}>
      <Text text="A" />
      <Divider direction="vertical" width={12} height={24} inset={2}
               color="#a4b3c8" highlight="#ffffff" />
      <Text text="B" />
    </Row>
  </Column>;
}

export {};
