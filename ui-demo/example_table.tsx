import { Box, Column, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { Table, type DataTableColumn, type DataTableSortDir } from "zi/ui";

// examples/ui-demo/example_table.zui — Table preview page.

export function tablePage() {
  // Mirrors theme-preview's `.dt` demo — a render-queue snapshot.
  var jobs = [
    { id: 1, job: "opening_v3.mov",        codec: "ProRes 422", fps: 23.976, size: "3.4 GB", status: "DONE",       eta: "—"     },
    { id: 2, job: "scene_07_master.mov",   codec: "DNxHR HQX",  fps: 29.97,  size: "—",      status: "RENDER 65%", eta: "02:14" },
    { id: 3, job: "scene_07_proxy.mp4",    codec: "H.264",      fps: 29.97,  size: "—",      status: "QUEUE",      eta: "—"     },
    { id: 4, job: "credits_v2.exr",        codec: "EXR seq",    fps: 23.976, size: "—",      status: "WARN",       eta: "—"     },
    { id: 5, job: "lower_third.mov",       codec: "ProRes 4444",fps: 29.97,  size: "—",      status: "ERROR",      eta: "—"     },
    { id: 6, job: "intro_anim.mov",        codec: "ProRes 422", fps: 24,     size: "1.2 GB", status: "DONE",       eta: "—"     },
    { id: 7, job: "outro_anim.mov",        codec: "ProRes 422", fps: 24,     size: "780 MB", status: "DONE",       eta: "—"     },
  ];

  // Status tag — mirrors `.tag` + `.tag--{accent,success,warning,danger}`
  // in theme-preview. Outline chip in the status color, transparent
  // background. Falls back to `bg.active` + `text.muted` for unknown
  // statuses (QUEUE etc.). Theme-reactive via createEffect.
  function statusTag(status) {
    var variant = "default";
    if (status === "DONE") variant = "success";
    else if (status.indexOf("RENDER") === 0) variant = "accent";
    else if (status === "WARN") variant = "warning";
    else if (status === "ERROR") variant = "danger";
    var lbl = <Text text={status}/>;
    var chip = <Box>{lbl}</Box>;
    zi.createEffect(function () {
      var th = tk(); if (!th.status) return;
      var palette = {
        success: th.status.okFg,
        accent:  th.accent.base,
        warning: th.status.warnFg,
        danger:  th.status.errorFg,
      };
      var col = palette[variant];
      var pad = { left: 6, top: 1, right: 6, bottom: 1 };
      if (col) {
        __zi_set_style(chip, {
          background: "transparent",
          border:     { color: col, width: 1 },
          padding:    pad, radius: 2,
        });
        __zi_set_style(lbl, { color: col, font_size: 10, font_weight: th.fontWeight.medium });
      } else {
        __zi_set_style(chip, {
          background: th.derived.neutral,
          border:     { color: "transparent", width: 1 },
          padding:    pad, radius: 2,
        });
        __zi_set_style(lbl, { color: th.text.secondary, font_size: 10, font_weight: th.fontWeight.medium });
      }
    });
    return chip;
  }

  var cols: DataTableColumn[] = [
    { key: "id",     label: "#",      width: 66,  align: "right",  sortable: true,
      render: function (v) { return v.toString().padStart(3, "0"); } },
    { key: "job",    label: "JOB",    width: 220, sortable: true },
    { key: "codec",  label: "CODEC",  width: 130, sortable: true },
    { key: "fps",    label: "FPS",    width: 88,  align: "right",  sortable: true },
    { key: "size",   label: "SIZE",   width: 96,  align: "right" },
    // widget 单元格:`render` 返回句柄就挂 widget,返回别的当文字(判据是
    // `zi.isWidget`,不用在列上声明 —— #136)。
    { key: "status", label: "STATUS", width: 140, sortable: true,
      render: statusTag },
    { key: "eta",    label: "ETA",    width: 88,  align: "right" },
  ];

  var sortKey = zi.signal("id");
  var sortDir = zi.signal<DataTableSortDir>("asc");
  var selected = zi.signal(null);

  var selLbl = <Text/>;
  zi.createEffect(function () {
    var r = selected();
    zi.setText(selLbl, r == null ? "Selected: (none)" : "Selected: #" + r.id + " — " + r.job);
    var t = tk(); if (!t.text) return;
    __zi_set_style(selLbl, { color: t.text.secondary, font_size: t.fontSize.base });
  });

  return <Column gap={12}>
    {pageHeader("Table", "Dense lined grid — click a sortable header to cycle asc → desc → off, click a row to select.")}
    {sectionLabel("RENDER QUEUE")}
    <Table columns={cols} data={jobs}
           sortKey={sortKey} sortDir={sortDir}
           selected={selected}/>
    {selLbl}
  </Column>;
}

export {};
