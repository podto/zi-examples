import { Box, Column, Image, Row, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Button, Carousel } from "zi/ui";
import { Carousel as CarouselHeadless } from "zi/headless";

// examples/ui-demo/example_carousel.tsx — Carousel preview page.
//
// 三档,与 Tabs 那页同一个谱系(见 docs/headless.md):
//   1. `<Carousel slides={[…]}/>`            —— 主题预设,一行
//   2. `mode="fade"` + 自动播放               —— 同一个预设,换个切换方式
//   3. headless `Viewport` + 自己画控制条     —— 结构与视觉全自己来
//
// 幻灯片用**内联 data: URL 的 SVG**,不往仓库塞二进制素材(矢量还是同步解析
// 的,一挂上就有像素,不受后台解码时序影响)。

// 第 n 张:一块底色 + n 个白点(**不用 `<text>`** —— 光栅器不画文字,数点比认
// 数字更可靠,也顺带说明「这一张确实换了」)。
function slideSvg(from: string, to: string, n: number) {
  var dots = "";
  for (var i = 0; i < n; i++) {
    dots += '<circle cx="' + (160 - (n - 1) * 26 + i * 52) + '" cy="80" r="16" fill="#ffffff" opacity="0.92"/>';
  }
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="' + from + '"/>' +
    '<stop offset="100%" stop-color="' + to + '"/></linearGradient></defs>' +
    '<rect width="320" height="160" fill="url(#g)"/>' + dots + '</svg>';
  // 逗号之后的部分被引擎当**原文**取(没有 `;base64` 就不解码,也不做 URL 解码),
  // 所以这里不能 encodeURIComponent —— 编码过的 `%3Csvg` 到不了 SVG 解析器。
  return "data:image/svg+xml;utf8," + svg;
}

var SLIDES = [
  { from: "#1e3a8a", to: "#38bdf8" },
  { from: "#7c2d12", to: "#fbbf24" },
  { from: "#14532d", to: "#4ade80" },
  { from: "#4c1d95", to: "#f472b6" },
];

function slideImages(w, h) {
  return SLIDES.map(function (s, i) {
    return <Image src={slideSvg(s.from, s.to, i + 1)} width={w} height={h} fit="cover"/>;
  });
}

export function carouselPage() {
  // ---- 1. 预设:滑动 + 箭头 + 指示点 + 拖拽 -------------------------
  var basic = <Carousel style={{ width: 320, height: 160 }} slides={slideImages(320, 160)}/>;

  // ---- 2. 预设:淡入淡出 + 自动播放 ---------------------------------
  var fading = <Carousel
    style={{ width: 320, height: 160 }}
    mode="fade"
    autoplay={2200}
    showArrows={false}
    slides={slideImages(320, 160)}/>;

  // ---- 3. headless:自己画控制条 ------------------------------------
  // 状态与手势照旧交给 headless,只是控制条换成「上一张 / 第 n 张 / 下一张」。
  var c = CarouselHeadless.create({ loop: false });
  var status = <Text/>;
  zi.createEffect(function () {
    zi.setText(status, "第 " + (c.index() + 1) + " / " + SLIDES.length + " 张");
  });
  var custom = <Column gap={8}>
    <c.Viewport style={{ width: 320, height: 160, radius: 8, overflow: "hidden" }}>
      {slideImages(320, 160)}
    </c.Viewport>
    <Row gap={10} align="center">
      <Button text="‹ 上一张" onClick={function () { c.prev(); }}/>
      {status}
      <Button text="下一张 ›" onClick={function () { c.next(); }}/>
    </Row>
  </Column>;

  return <Column gap={14}>
    {pageHeader("Carousel", "幻灯 / 淡入淡出 · 拖拽与轻扫换页 · 全程走 compositor fast path")}
    {sectionLabel("PRESET(滑动 · 箭头 · 指示点 · 可拖拽)")}
    {basic}
    {sectionLabel("PRESET(淡入淡出 · 自动播放 2.2s · 悬停暂停)")}
    {fading}
    {sectionLabel("HEADLESS(自带控制条 · loop 关闭)")}
    {custom}
  </Column>;
}
