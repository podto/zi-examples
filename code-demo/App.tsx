// examples/code-demo — 只读 <Code>:高亮 + 格式化 + 行号 + 折叠。
//
//   运行: zi run --app=examples/code-demo/App.tsx
//
// • "Toggle theme" 换整套 token 调色板(亮/暗)。
// • "Format" 把压缩成一行的 JSON 重排(块以 `format` 开/关重建)—— 看行号涨。
// • 行号右边的 `-` / `+` 点一下折叠/展开那个块,片段高度跟着收缩。
//
// `<Code>` 是 `<CodeEditor>` 的薄包装(高度贴合内容),高亮跑在引擎的表驱动
// 行扫描器里 —— 这个 demo 的包因此从 184KB 降到 99KB。

import { Column, Row, Text } from "zi";
import { Button, Code, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";
import darkTheme from "zi/ui/themes/dark";

// Deliberately un-indented, single-line JSON so "Format" has a visible effect.
const MESSY_JSON =
  '{"name":"zi","version":"0.1.0","private":true,"keywords":["ui","zig","gpu"],"engines":{"zig":"0.16.0"}}';

const TSX = [
  "// fine-grained signals",
  "function Counter() {",
  "  const n = zi.signal(0);",
  "  return <Button onClick={() => n.set(n() + 1)}",
  "                 text={`count ${n()}`} />;",
  "}",
].join("\n");

function App() {
  const dark = zi.signal(false);
  zi.createEffect(function () {
    setTheme(dark() ? darkTheme : defaultTheme);
  });

  // The JSON block is rebuilt whenever `fmt` flips, so the headless formatter
  // re-runs and the line model (numbers) updates with it.
  const fmt = zi.signal(false);
  const jsonHost = zi.h(Column, {}, []);
  let cur: any = null;
  zi.createEffect(function () {
    const on = fmt();
    const next = zi.createRoot(function () {
      return zi.h(Code, { text: MESSY_JSON, language: "json", format: on });
    });
    zi.setChildren(jsonHost, [next.value]);
    cur?.dispose();
    cur = next;
  });

  const heading = <Text/>;
  zi.setText(heading, "zi <Code> — highlight · format · line numbers");
  const jsonLabel = <Text/>;
  zi.setText(jsonLabel, "Messy JSON (click Format):");

  return (
    <Column gap={14} style={{ padding: { left: 24, top: 24, right: 24, bottom: 24 } }}>
      <Row gap={12} align="center">
        {heading}
        <Button text="Toggle theme" variant="outline" size="sm" onClick={() => dark.set(!dark())} />
      </Row>
      <Row gap={12} align="center">
        {jsonLabel}
        <Button text="Format" variant="primary" size="sm" onClick={() => fmt.set(!fmt())} />
      </Row>
      {jsonHost}
      <Code text={TSX} language="tsx" />
    </Column>
  );
}

zi.mount(zi.h(App, {}));
