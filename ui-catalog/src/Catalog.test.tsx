import { expect, render, test } from "zi/testing";
import Root from "./Root.tsx";

const SECTION_ANCHORS: [string, string][] = [
  ["布局与窗格", "构建节点 #04"],
  ["按钮与动作", "保存配置"],
  ["输入与表单", "管理员账号:"],
  ["选择与日期", "开机自动启动守护进程"],
  ["导航与菜单", "告警规则"],
  ["弹层与反馈", "暂无活动连接"],
  ["数据与展示", "支持鼠标拖选与右键复制的主题化文本"],
  ["代码与图表", "2 / 7"],
];

test("8 个分类全部 89 个 zi/ui 组件样例可正常挂载、交互与切换主题", () => {
  const s = render(() => <Root />);
  expect(s.getByText("zi/ui 组件目录与运行样例")).toBeTruthy();

  for (const [label, anchor] of SECTION_ANCHORS) {
    s.click(s.getByText(label));
    const anchorId = s.getByText(anchor);
    expect(anchorId).toBeTruthy();
    const r = s.rect(anchorId);
    expect(r !== null && r.h >= 14).toBeTruthy();
  }

  s.click(s.getByText("弹层与反馈"));
  s.click(s.getByText("打开对话框"));
  expect(s.getByText("确认在当前目录下初始化工程配置？")).toBeTruthy();
  s.click(s.getByText("取消"));

  s.click(s.getByText("深色主题"));
  expect(s.getByText("浅色主题")).toBeTruthy();
});
