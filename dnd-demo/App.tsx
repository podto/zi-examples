// examples/dnd-demo — file drag-and-drop demo.
// Demonstrates onDragOver (hover highlight) + onDrop (list dropped files).
//
// Run: zi run --app=examples/dnd-demo/App.tsx      (先 zig build cli)
//      onDragOver hover highlight requires a -Dsdl3 CLI; GLFW = drop only

import { signal, createEffect, h, mount, exit, Text, Control, Column } from "zi";
import { Button, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";

setTheme(defaultTheme);

// ── signals ────────────────────────────────────────────────────────────────
const dragOver = signal(false);
const dropped = signal<string>("");

// ── drop-zone visual constants ──────────────────────────────────────────────
const baseStyle = {
  width: 400,
  height: 200,
  radius: 12,
  background: "#1e293b",
  padding: 24,
};
const hoverStyle = {
  width: 400,
  height: 200,
  radius: 12,
  background: "#1e40af",
  padding: 24,
};

// ── widgets ────────────────────────────────────────────────────────────────
const title = h(Text, {
  text: "拖文件/文件夹到下面的方框 (drag files/folders onto the box below)",
  style: { font_size: 16, color: "#e2e8f0" },
});

// The drop-zone: a Control so onDragOver + onDrop work.
const dropZone = h(Control, {
  style: baseStyle,
  onDragOver: (isOver: boolean) => {
    dragOver.set(isOver);
  },
  onDrop: (entries: any[], _x: number, _y: number) => {
    dragOver.set(false);
    if (entries.length === 0) {
      dropped.set("(no files received)");
      return;
    }
    const lines = entries.map((e: any) =>
      (e.isDir ? "📁 " : "📄 ") + e.name + "  — " + e.path,
    );
    dropped.set(lines.join("\n"));
  },
});

const dropLabel = h(Text, {
  style: { color: "#94a3b8", font_size: 15 },
});

const statusLabel = h(Text, {
  style: { color: "#cbd5e1", font_size: 14 },
});

const note = h(Text, {
  text: "悬停高亮仅 -Dsdl3 (SDL3) 后端生效；GLFW 仅落点 onDrop (hover needs -Dsdl3; GLFW = drop only)",
  style: { font_size: 12, color: "#64748b" },
});

const quit = h(Button, { text: "Quit", onClick: () => exit(0) });

// ── reactive effects ───────────────────────────────────────────────────────

// Style the drop-zone based on dragOver signal.
createEffect(() => {
  zi.setStyle(dropZone, dragOver() ? hoverStyle : baseStyle);
});

// Update drop-zone label text based on hover state.
createEffect(() => {
  zi.setText(dropLabel, dragOver() ? "⬇  释放以投放 (release to drop)" : "将文件拖到此处 (drop files here)");
});

// Update status text with the dropped file list.
createEffect(() => {
  const result = dropped();
  zi.setText(statusLabel, result ? result : "等待拖入… (waiting for drop)");
});

// ── mount ──────────────────────────────────────────────────────────────────
mount(
  h(
    Column,
    { gap: 16, padding: 32, style: { background: "#0f172a" } },
    title,
    dropZone,
    dropLabel,
    statusLabel,
    note,
    quit,
  ),
);
