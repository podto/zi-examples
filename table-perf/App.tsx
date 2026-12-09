// examples/table-perf — 表的帧预算基线。
//
// 形状照 lewdns 的查询日志屏(`lewdns/DEFECTS.md` L40):N 行 × 6 列,每 250ms
// **全量换一批新对象**(后端推日志的形状,不是改字段 —— 换对象才会让细粒度
// 更新真的重跑)。四个档位可以现场切,一次跑完拿到全部数字。
//
// 怎么量:
//   ZI_PERF=20 zi run --app=examples/table-perf/App.tsx --width=1200 --height=800
//   ZI_LAYOUT_PROBE=1 zi run --app=examples/table-perf/App.tsx   # 一帧的 layout 明细
//
// 2026-09-03 基线,**这个 app 自己量的**(ReleaseFast / 1200×800 / M1;`js` 是
// `driveJsFrame`,在帧总时之外)。修掉 `Scrollable` 每帧把子树重排两遍之前,
// DataTable/400 那一档是 **17.7ms**:
//
//   DataTable 400 行   帧 6.0ms   layout 4.1  paint 1.0  js 6ms
//   Table     400 行   帧 7.5ms   layout 5.4  paint 1.2  js 10ms
//
// **`<Table>` 现在和 `<DataTable>` 同一个量级** —— 它换成永远虚拟的了(本体是
// datatable.tsx,Table 只是 `styleKey: "Table"` 的薄壳)。换之前这一档是
// **帧 110ms + JS 790ms**,即 400 行的 `<Table>` 根本不可用;现在约 15 倍帧提升、
// 80 倍 JS 提升。两者残余的差是字号(title vs base)与 density 带来的行高差。
//
// 注意:`ZI_PERF` 本身会打开每类 widget 的计时(两次 `nowNs` ≈ 44ns × 每帧数千次
// 调用),所以**不带开关跑的生产帧比这里的数字还快约 4%**。要的是相对比较,不是
// 绝对值。
//
// 两个档位都留着,是为了守住「合并之后 `<Table>` 不该再比 `<DataTable>` 慢一个
// 量级」这条 —— 一旦某次改动让 Table 档掉回三位数毫秒,这里一跑就看见。
//
// 换档后**等几秒再读数**:`[perf]` 打的是最近一帧,切换那一帧带着重建成本。

import { Box, Column, For, Row, Text } from "zi";
import { Badge, Button, DataTable, Table, ToggleGroup, setTheme, type DataTableColumn } from "zi/ui";
import darkTheme from "zi/ui/themes/dark";

const INGEST_MS = 250;

function mkRow(i: number) {
  return {
    id: i,
    time: "12:" + (i % 60).toString().padStart(2, "0") + ":" + ((i * 7) % 60).toString().padStart(2, "0"),
    d: "host-" + (i % 97) + ".example.com",
    t: "A",
    r: (i % 5 === 0) ? "BLOCK" : "OK",
    c: "192.168.1." + (i % 254),
    src: (i % 3 === 0) ? "cache" : "upstream/1.1.1.1",
    ms: ((i * 13) % 90) + 1,
  };
}

// RESULT 是 **widget 列** —— `render` 返回 widget 句柄而不是字符串。这是 lewdns
// 当年想要而 DataTable 给不了的那一档(只能先摆纯文字)。它也是最贵的一档:
// 每次 slot 换行都要重建这一格的子树,所以基线里专门留着量。
const COLUMNS: DataTableColumn[] = [
  { key: "time", label: "TIME",   width: 92,  align: "right" },
  { key: "d",    label: "DOMAIN", width: 300, render: (v: any, r: any) => v + "  " + r.t },
  // 返回句柄就挂 widget,返回别的当文字 —— 判据是 `zi.isWidget`(#136),列上不用声明。
  { key: "r",    label: "RESULT", width: 96,
    render: (v: any) => <Badge tone={v === "BLOCK" ? "danger" : "success"} text={v} /> },
  { key: "c",    label: "CLIENT", width: 130 },
  { key: "src",  label: "SOURCE", width: 190 },
  { key: "ms",   label: "MS",     width: 60,  align: "right" },
];

function App() {
  setTheme(darkTheme);

  const kind = zi.signal("datatable");
  const cap  = zi.signal(400);
  const rows = zi.signal([]);
  const paused = zi.signal(false);

  let seq = 0;
  function fill(n: number) {
    const next = [];
    for (let i = 0; i < n; i++) next.push(mkRow(i + seq));
    return next;
  }
  // 换档时立刻重填。**`cap()` 必须读在 `untrack` 外面** —— 读在里面这个 effect
  // 就一个依赖都没有,只跑一次,而「切了档立刻变行数」的表象是 250ms 后那个
  // ingest 定时器给的(看着像对的,其实这条 effect 是死的)。
  zi.createEffect(() => {
    const n = cap();
    zi.untrack(() => rows.set(fill(n)));
  });

  const stat = <Text style={{ fontSize: 12, color: "#94a3b8" }} />;
  // 引擎只给 setTimeout —— 自己续期(setInterval 不在公开 API 里)。
  function ingest() {
    if (!paused()) {
      seq++;
      const t0 = Date.now();
      rows.set(fill(cap()));
      zi.setText(stat, "seq " + seq + "  ·  set " + (Date.now() - t0) + "ms  ·  ZI_PERF=20 看帧分解");
    }
    zi.setTimeout(ingest, INGEST_MS);
  }
  zi.setTimeout(ingest, INGEST_MS);

  // `<Table>` / `<DataTable>` 都是**创建期**读 columns / maxHeight 的,换档要
  // 重建整棵表(`<For>` 按档位做 key)—— 与 lewdns L4 / L7 记的同一个模式。
  const table = <For each={() => [kind() + ":" + cap()]}>
    {() => kind() === "table"
      ? <Table columns={COLUMNS} data={rows} key={(r: any) => r.id}
               maxHeight="fill" density="compact" scroll />
      : <DataTable columns={COLUMNS} data={rows} key={(r: any) => r.id}
                   rowHeight={26} maxHeight="fill" />}
  </For>;

  return <Column style={{ padding: 8, gap: 6, background: "#0b1220", width: { pct: 100 }, height: { pct: 100 } }}>
    <Row style={{ gap: 8, alignItems: "center" }}>
      <ToggleGroup variant="flat" value={kind} onChange={(v: string) => kind.set(v)}
                   options={[{ label: "DataTable", value: "datatable" }, { label: "Table", value: "table" }]} />
      <ToggleGroup variant="flat" value={() => String(cap())} onChange={(v: string) => cap.set(Number(v))}
                   options={[{ label: "50", value: "50" }, { label: "400", value: "400" }]} />
      <For each={() => [paused()]}>
        {() => <Button size="sm" text={paused() ? "继续" : "暂停"}
                       onClick={() => paused.set(!paused())} />}
      </For>
      {stat}
    </Row>
    <Box style={{ flexGrow: 1, width: { pct: 100 } }}>{table}</Box>
  </Column>;
}

zi.mount(<App />);
