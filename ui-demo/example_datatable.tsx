import { Column, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { DataTable, type DataTableColumn } from "zi/ui";

// examples/ui-demo/example_datatable.zui — DataTable preview page.
//
// 1000 fake render-queue rows showing virtualised scroll: only the
// pool of ~22 row widgets is ever materialised, and the Scrollable
// thumb tracks the full 1000-row content range.

export function datatablePage() {
  var statuses = ["DONE", "RENDER", "QUEUE", "WARN", "ERROR"];
  var codecs = ["ProRes 422", "ProRes 4444", "DNxHR HQX", "H.264", "EXR seq", "AV1"];
  var data = [];
  for (var i = 0; i < 1000; i++) {
    data.push({
      id: i + 1,
      job: "job_" + (i + 1).toString().padStart(4, "0") + ".mov",
      codec: codecs[i % codecs.length],
      fps: (i % 3 === 0) ? 23.976 : (i % 3 === 1 ? 29.97 : 24),
      size: ((i * 137) % 5000 / 10).toFixed(1) + " MB",
      status: statuses[i % statuses.length],
      eta: (i % 7 === 0) ? "—" : ((i % 60).toString().padStart(2, "0") + ":" + ((i * 13) % 60).toString().padStart(2, "0")),
    });
  }

  var cols: DataTableColumn[] = [
    { key: "id",     label: "#",      width: 60,  align: "right",  sortable: true,
      render: function (v) { return v.toString().padStart(4, "0"); } },
    { key: "job",    label: "JOB",    width: 220, sortable: true },
    { key: "codec",  label: "CODEC",  width: 130, sortable: true },
    { key: "fps",    label: "FPS",    width: 80,  align: "right",  sortable: true },
    { key: "size",   label: "SIZE",   width: 100, align: "right" },
    { key: "status", label: "STATUS", width: 110, sortable: true },
    { key: "eta",    label: "ETA",    width: 80,  align: "right" },
  ];

  var sortKey  = zi.signal(null);
  var sortDir  = zi.signal(null);
  var selected = zi.signal(new Set());

  var selLbl = <Text/>;
  zi.createEffect(function () {
    var sel = selected();
    var n = sel.size;
    var text;
    if (n === 0) {
      text = "Selected: (none) — scroll the 1000-row list and click any row.";
    } else if (n === 1) {
      var r = sel.values().next().value;
      text = "Selected: #" + r.id.toString().padStart(4, "0") + " — " + r.job;
    } else {
      text = "Selected: " + n + " rows";
    }
    zi.setText(selLbl, text);
    var t = tk(); if (!t.text) return;
    __zi_set_style(selLbl, { color: t.text.secondary, font_size: t.fontSize.base });
  });

  return <Column gap={12}>
    {pageHeader("DataTable", "1000-row virtualised grid — only ~22 row widgets in memory; wheel + thumb scroll the full range.")}
    {sectionLabel("RENDER QUEUE — 1000 rows")}
    <DataTable columns={cols} data={data} rowHeight={24} maxHeight={400}
               sortKey={sortKey} sortDir={sortDir}
               selected={selected}/>
    {selLbl}
  </Column>;
}

export {};
