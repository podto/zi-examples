import { expect, render, test } from "zi/testing";
import Root from "./Root.tsx";

test("renders Pulse sidebar, connections header, and table rows matching screenshot", () => {
  const s = render(() => <Root />);

  // Sidebar items & host footer
  for (const label of ["概览", "硬件", "CPU", "内存", "GPU", "磁盘", "网络", "能耗", "系统", "App", "清理", "关于本机"]) {
    expect(s.getByText(label)).toBeTruthy();
  }
  expect(s.getAllByText("进程").length >= 2).toBeTruthy();
  expect(s.getAllByText("连接").length >= 2).toBeTruthy();
  expect(s.getByText("Mac mini")).toBeTruthy();
  expect(s.getByText("Apple M1 · 已运行 6天7小时")).toBeTruthy();

  // Main connections header & table content
  expect(s.getByText("61 个打开 · 0 个已关闭")).toBeTruthy();
  expect(s.getAllByText("171.43.251.75").length >= 1).toBeTruthy();
  expect(s.getAllByText("kitten.anibase.store").length >= 1).toBeTruthy();
  expect(s.getByText("13.4 KB/s")).toBeTruthy();
});

test("search filters connection rows live", () => {
  const s = render(() => <Root />);
  const searchInput = s.getByKind("input", "搜索");
  s.click(searchInput);
  s.type("1.12.12.12");

  expect(s.getByText("61 个打开 · 0 个已关闭 · 已筛选 1/61")).toBeTruthy();
  expect(s.getAllByText("1.12.12.12").length >= 2).toBeTruthy();
  expect(s.getAllByText("Hearth").length >= 1).toBeTruthy();
});

test("switches across sidebar views cleanly", () => {
  const s = render(() => <Root />);

  s.click(s.getByText("概览"));
  expect(s.getByText("CPU 使用率")).toBeTruthy();
  expect(s.getByText("内存压力")).toBeTruthy();

  s.click(s.getAllByText("进程")[0]);
  expect(s.getByText("WindowServer")).toBeTruthy();

  s.click(s.getByText("CPU"));
  expect(s.getByText("处理器负载")).toBeTruthy();
  expect(s.getByText("8 个逻辑处理器")).toBeTruthy();
  expect(s.getByText("CPU 占用最多")).toBeTruthy();
  const canvasEl = s.getByKind("canvas_2d");
  const rCanvas = s.rect(canvasEl)!;
  const tickLeft = s.getByText("-60分");
  const tickNow = s.getAllByText("现在")[0]!;
  const rLeft = s.rect(tickLeft)!;
  const rNow = s.rect(tickNow)!;
  // Ticks row spans full card width strictly beneath the dot-matrix Canvas2D (not pushed side-by-side).
  expect(rCanvas.w >= 400).toBeTruthy();
  expect(rLeft.y >= rCanvas.y + rCanvas.h).toBeTruthy();
  expect(Math.abs(rNow.y - rLeft.y) <= 2).toBeTruthy();
  expect(rNow.x - rLeft.x >= 380).toBeTruthy();
  s.click(s.getByText("1 分钟"));
  expect(s.getByText("-60秒")).toBeTruthy();

  s.click(s.getByText("清理"));
  expect(s.getByText("系统与用户应用缓存")).toBeTruthy();

  s.click(s.getByText("关于本机"));
  expect(s.getByText("Apple M1 · 16.0 GB")).toBeTruthy();
  expect(s.getByText("Macmini9,1")).toBeTruthy();
  expect(s.getByText("4608 × 2592 @2x")).toBeTruthy();
  expect(s.getByText("106 GB 可用, 共 494 GB")).toBeTruthy();
  s.click(s.getByText("显示"));
  expect(s.getByText("C07G41XAQ6NV")).toBeTruthy();

  s.click(s.getAllByText("连接")[0]);
  expect(s.getByText("61 个打开 · 0 个已关闭")).toBeTruthy();
});
