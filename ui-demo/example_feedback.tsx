import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Alert, Button, Progress, Skeleton, Spinner, Toaster } from "zi/ui";

Toaster();

// examples/ui-demo/example_feedback.zui — feedback primitives showcase.
//
// All four loading / notification components on one page so the
// reader can compare visual weight in context.

export function feedbackPage() {
  var progressValue = zi.signal(0);

  function row(label, content) {
    return <Row gap={16} align="center">
      <Box style={{ width: { px: 140 } }}><Text text={label}/></Box>
      <Box flex>{content}</Box>
    </Row>;
  }

  // 示例里的动作 / 工具钮统一回执到 toast —— 页面上就能看到点击生效
  function fn(label: string) {
    return function () { zi.toast.push({ title: label + " clicked" }); };
  }

  return <Column gap={20}>
    {pageHeader("Feedback", "Loading + notification primitives — Spinner, Progress, Skeleton, Toast, Alert.")}

    {sectionLabel("SPINNER")}
    {row("Small (12px)",   <Spinner size="sm"/>)}
    {row("Default (16px)", <Spinner/>)}
    {row("Large (32px)",   <Spinner size="lg"/>)}

    {sectionLabel("PROGRESS")}
    {row("Determinate", <Column gap={8}>
      <Progress value={progressValue}/>
      <Row gap={8}>
        <Button text="0%"   variant="ghost" size="sm" onClick={function () { progressValue.set(0); }}/>
        <Button text="33%"  variant="ghost" size="sm" onClick={function () { progressValue.set(33); }}/>
        <Button text="73%"  variant="ghost" size="sm" onClick={function () { progressValue.set(73); }}/>
        <Button text="100%" variant="ghost" size="sm" onClick={function () { progressValue.set(100); }}/>
      </Row>
    </Column>)}
    {row("Indeterminate", <Progress indeterminate={true}/>)}

    {sectionLabel("SKELETON")}
    {row("Text lines", <Column gap={6}>
      <Skeleton/>
      <Skeleton width={{ pct: 80 }}/>
      <Skeleton width={{ pct: 60 }}/>
    </Column>)}
    {row("Card block", <Skeleton variant="block" height={80}/>)}
    {row("Avatar circle", <Row gap={12} align="center">
      <Skeleton variant="circle" size={32}/>
      <Skeleton variant="circle" size={48}/>
      <Skeleton variant="circle" size={64}/>
    </Row>)}
    {row("Static (no shimmer)", <Skeleton shimmer={false}/>)}

    {sectionLabel("TOAST")}
    {row("Trigger from API", <Row gap={8}>
      <Button text="Info"    variant="default" size="sm"
              onClick={function () { zi.toast.push({
                title: "渲染已加入队列", desc: "nightly-bake-04 · 位于队列第 3 位",
                time: "now" }); }}/>
      <Button text="Success" variant="primary" size="sm"
              onClick={function () { zi.toast.push({
                title: "导出完成", desc: "output.mov · 1.2 GB · /vol/out",
                kind: "success", closable: true }); }}/>
      <Button text="Warning" variant="outline" size="sm"
              onClick={function () { zi.toast.push({
                title: "node-07 温度偏高", desc: "CPU 91% · 已自动降频",
                kind: "warning", time: "2m" }); }}/>
      <Button text="Danger"  variant="danger"  size="sm"
              onClick={function () { zi.toast.push({
                title: "stage-02 渲染失败", desc: "exit code 137 · 内存不足",
                kind: "danger", closable: true }); }}/>
      {/* `msg` 是 title 的别名 —— v1 的调用方式,留一颗按钮当活的回归样本 */}
      <Button text="Legacy msg" variant="ghost" size="sm"
              onClick={function () { zi.toast.push({ msg: "Just so you know." }); }}/>
      <Button text="Clear all" variant="ghost" size="sm"
              onClick={function () { zi.toast.clear(); }}/>
    </Row>)}

    {sectionLabel("ALERT")}
    {/* 单行(画廊 `.note-banner`)—— 省掉 title 就是这个形态 */}
    <Alert kind="info">新版本 v2.4 可用。包含 GPU 调度优化与 12 项修复。</Alert>
    {/* 双色单行:前半句深色、后半句淺色,但仍在**同一段**里,长句换行不会断在接缝上 */}
    <Alert kind="warning" lead="磁盘空间不足 10%。">建议清理缓存或更换输出卷。</Alert>
    <Alert kind="danger"  lead="与渲染农场的连接已断开。">正在尝试重连…</Alert>
    {/* 标题在上、正文在下(画廊 `.alert`) */}
    <Alert kind="success" title="渲染完成">output.mov 已导出至 /vol/out。</Alert>

    {/* 链接动作 + 关闭 —— inline 标准形态(设计稿:Update / Release notes) */}
    <Alert kind="info"
      actions={[{ text: "Update", onClick: fn("Update") }, { text: "Release notes", onClick: fn("Release notes") }]}
      onClose={fn("Close")}>
      新版本 v2.4 可用。重启以应用更新。
    </Alert>
    {/* actions + More ▾ + tools 全家(settings · ⋮ 菜单 · close)—— warning 的完整装备 */}
    <Alert kind="warning"
      actions={[{ text: "Setup SDK", onClick: fn("Setup SDK") }, { text: "Use embedded", onClick: fn("Use embedded") }]}
      more={{ items: [
        { label: "Download JDK…", value: "dl" },
        { label: "Add SDK…", value: "add" },
        { separator: true },
        { label: "Don't show again", value: "mute" },
      ], onSelect: function (v: any) { zi.toast.push({ title: "More → " + v }); } }}
      onSettings={fn("Settings")}
      menu={{ items: [
        { label: "Copy problem description", value: "copy" },
        { label: "Report to tracker", value: "report" },
      ], onSelect: function (v: any) { zi.toast.push({ title: "⋮ → " + v }); } }}
      onClose={fn("Close")}>
      Project JDK is not defined.
    </Alert>
    {/* 全宽 banner(编辑器顶部通知条):40 高、直角、只画底边、单行 */}
    <Alert kind="info" variant="banner"
      actions={[{ text: "Download", onClick: fn("Download") }, { text: "Always download", onClick: fn("Always") }]}
      onSettings={fn("Settings")} onClose={fn("Close")}>
      共享索引可用于本项目。下载它们以加速索引。
    </Alert>
  </Column>;
}

export {};
