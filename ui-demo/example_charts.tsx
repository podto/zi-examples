// examples/ui-demo/example_charts.tsx — LineChart / BarChart / PieChart / Ring 预览页。
//
// 这一页的存在意义不只是"看图好不好看",而是**证明图表已经是组件**:整页没有一次
// `__zi_chart_*` 调用、没有一次手动订阅主题、没有一处 setViewport —— 全是 props。
// 图表在扩展包 `zi-chart` 里时,同样的内容每张图要多写 4 行样板。
//
// 页末的「动态」一段还顺带验证:数据来自 signal accessor 时,推数据的 effect 会自动
// 订阅它 —— 换句话说 `data={() => sig()}` 与别的 zi 组件的响应式写法完全一致。

import { Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { BarChart, LineChart, PieChart, Ring } from "zi/ui";

var CPU = [12, 18, 15, 31, 26, 44, 39, 52, 47, 61, 55, 48, 58, 71, 64, 59, 66, 78, 72, 69];
var REQS = [42, 68, 35, 91, 57, 74, 23, 88];
var SHARE = [63, 24, 10, 4];

/// 小标题 + 图 的一格。图表自身不带标题(那是排版,不是图表能力)。
function cell(label: string, chart: any) {
  var t = <Text/>;
  zi.setText(t, label);
  zi.createEffect(function () {
    var tok = tk();
    if (!tok.surface) return;
    __zi_set_style(t, { color: tok.text.secondary, font_size: tok.fontSize.small });
  });
  var col = <Column gap={6}/>;
  zi.setChildren(col, [t, chart]);
  return col;
}

export function chartsPage() {
  // 动态那一段的数据源 —— 每 700ms 推进一格,验证 accessor 的响应式。
  var live = zi.signal(CPU.slice());
  function tick() {
    var next = live().slice(1);
    next.push(20 + Math.round(Math.random() * 60));
    live.set(next);
    zi.setTimeout(tick, 700);
  }
  zi.setTimeout(tick, 700);

  return <Column gap={14}>
    {pageHeader("Charts", "LineChart · BarChart · PieChart · Ring —— 全部 props 驱动,颜色跟主题")}

    {sectionLabel("LineChart —— smooth / area / threshold 是自绘才有的三项(CSS 表达不了)")}
    <Column gap={10}>
      {cell("基础折线", <LineChart data={CPU} width={480} height={90}/>)}
      {cell("平滑 + 面积渐变", <LineChart data={CPU} width={480} height={90} smooth area/>)}
      {cell("网格 + 阈值虚线(阈值线永远画在数据线之上)",
        <LineChart data={CPU} width={480} height={90} smooth area={0.22} grid={3} min={0} max={100} threshold={65}/>)}
    </Column>

    {sectionLabel("BarChart —— 每根柱按阈值独立配色;基线恒为 0")}
    <Row gap={20}>
      {cell("竖向 + 阈值", <BarChart data={REQS} width={260} height={90} max={100} warn={60} crit={85} radius={2}/>)}
      {cell("横向 + 底槽", <BarChart data={REQS} width={260} height={90} horizontal max={100} track gap={4} radius={2}/>)}
    </Row>

    {sectionLabel("PieChart —— 段内百分比标签;小段自动挪到扇形外")}
    <Row gap={24}>
      {cell("实心饼 + 标签", <PieChart data={SHARE} size={120} labels/>)}
      {cell("环形 + 体积感", <PieChart data={SHARE} size={120} donut labels depth={0.28} shadow={0.16} gap={1.5}/>)}
      {cell("无标签(纯图形)", <PieChart data={SHARE} size={96} donut gap={2}/>)}
    </Row>

    {sectionLabel("Ring / Gauge —— 圆心读数是组件自带的;Gauge 是 270° 弧,缺口在正下方")}
    <Row gap={24} align="center">
      {cell("Ring 36px", <Ring value={72}/>)}
      {cell("Ring 自定尺寸", <Ring value={41} size={64} thickness={7}/>)}
      {cell("Gauge 56px", <Ring value={83} variant="gauge"/>)}
      {cell("Gauge + 标签", <Ring value={26} variant="gauge" label="磁盘"/>)}
    </Row>

    {sectionLabel("动态 —— data 收 accessor,信号一变自动重推(与别的 zi 组件同一套响应式)")}
    <Row gap={24} align="center">
      {cell("实时折线", <LineChart data={function () { return live(); }} width={420} height={80} smooth area grid={2}/>)}
      {cell("实时环", <Ring value={function () { return live()[live().length - 1]; }} variant="gauge"/>)}
    </Row>
  </Column>;
}
