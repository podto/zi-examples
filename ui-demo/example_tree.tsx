// examples/ui-demo/example_tree.tsx — Tree 预览页。
//
// `<Tree>`(`src/ui/tree/tree.ts`)是 headless `zi.headless.Tree` + 引擎 ListView
// 行装饰接缝的主题化 preset —— 行由**引擎**画(虚拟化 + 命中分段),不是每行一个
// widget 树。所以长列表不会随节点数变慢。
//
// 看点:**选中行左缘那条 2px accent 立边**。它到 2026-08-27 才存在 —— 在那之前
// ListView 的行高亮是两个半透明字面量、不跟主题,而表格早就有同一个语言的
// `selectedStrip`。切到 Theme 页换明暗主题:hover / 选中底 / 立边都会跟着变。
//
// 节点形状:`{ id, label, hasChildren? }`。`getChildren(id)` 惰性给子节点 ——
// 树只在展开时问,所以可以接大树甚至异步数据源。

import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Tree } from "zi/ui";

// 一棵小文件树。`hasChildren` 决定有没有展开三角 —— 它和 `getChildren` 是两件事:
// 前者是「显示上有没有箭头」,后者是「真的问它要孩子」。声明式数据里两者都给,
// 免得展开一个空目录时箭头凭空消失。
var N = {
  src:      { id: "src",      label: "src",           hasChildren: true },
  ui:       { id: "ui",       label: "ui",            hasChildren: true },
  reactive: { id: "reactive", label: "reactive",      hasChildren: true },
  layout:   { id: "layout",   label: "layout",        hasChildren: true },
  button:   { id: "button",   label: "button.tsx" },
  tree:     { id: "tree",     label: "tree.ts" },
  divider:  { id: "divider",  label: "divider.tsx" },
  element:  { id: "element",  label: "element.zig" },
  signal:   { id: "signal",   label: "signal.zig" },
  flex:     { id: "flex",     label: "flex.zig" },
  types:    { id: "types",    label: "types.zig" },
  readme:   { id: "readme",   label: "README.md" },
};

var KIDS = {
  src:      [N.ui, N.reactive, N.layout, N.readme],
  ui:       [N.button, N.tree, N.divider],
  reactive: [N.element, N.signal],
  layout:   [N.flex, N.types],
};

function childrenOf(id) {
  return KIDS[id] || [];
}

export function treePage() {
  var checked = zi.signal(new Set<string>());

  // 选中/勾选的回显 —— 证明回调真的带出了节点,而不只是行号。
  var selTxt = <Text/>;
  var chkTxt = <Text/>;
  zi.setText(selTxt, "选中:(未选)");
  zi.setText(chkTxt, "勾选:0 项");
  zi.createEffect(function () {
    var t = tk();
    if (!t.text) return;
    var s = { color: t.text.secondary, font_size: t.fontSize.small };
    __zi_set_style(selTxt, s);
    __zi_set_style(chkTxt, s);
  });
  // 勾选集合是个 signal —— 读它的 effect 会在每次勾选后重跑。
  zi.createEffect(function () {
    zi.setText(chkTxt, "勾选:" + checked().size + " 项");
  });

  return <Column gap={14}>
    {pageHeader("Tree", "headless 状态机 + 引擎 ListView 行装饰 —— 行是虚拟化的。")}

    {sectionLabel("点行选中(看左缘那条 2px accent 立边)· 点三角展开 · ↑↓ ←→ 键盘导航")}
    <Row gap={16} align="start">
      <Box style={{ width: { px: 300 } }}>
        <Tree
          roots={function () { return [N.src]; }}
          getChildren={childrenOf}
          checked={checked}
          rowHeight={24}
          viewportHeight={260}
          style={{ height: 260 }}
          onSelect={function (n) { zi.setText(selTxt, "选中:" + n.label); }}
          onCheckedChange={function () { /* checked signal 自己会通知 */ }}
        />
      </Box>
      <Column gap={6}>
        {selTxt}
        {chkTxt}
      </Column>
    </Row>

    {sectionLabel("不带勾选框 —— 省掉 checked prop,check 列宽直接归零")}
    <Box style={{ width: { px: 300 } }}>
      <Tree
        roots={function () { return [N.ui, N.layout]; }}
        getChildren={childrenOf}
        rowHeight={24}
        viewportHeight={140}
        style={{ height: 140 }}
      />
    </Box>

    {sectionLabel("空树 —— emptyText 占位")}
    <Box style={{ width: { px: 300 } }}>
      <Tree
        roots={function () { return []; }}
        getChildren={childrenOf}
        emptyText="没有可显示的节点"
        rowHeight={24}
        viewportHeight={60}
        style={{ height: 60 }}
      />
    </Box>
  </Column>;
}

export {};
