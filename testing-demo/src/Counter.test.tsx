import { test, expect, render } from "zi/testing";
import { Counter } from "./Counter";
import { Column, Text } from "zi";
import { Button, Dialog, Input } from "zi/ui";

test("counts up when +1 is clicked", () => {
  const s = render(() => <Counter/>);
  expect(s.getByText("Count = 0")).toBeTruthy();

  s.click(s.getByText("+1"));
  s.click(s.getByText("+1"));
  s.click(s.getByText("+1"));

  expect(s.getByText("Count = 3")).toBeTruthy();
});

test("starts at zero", () => {
  const s = render(() => <Counter/>);
  expect(s.text()).toContain("Count = 0");
});

test("dump shows the tree with geometry; rect is this frame's", () => {
  const s = render(() => <Counter/>);
  const lines = s.dump().split("\n");
  expect(lines[0]).toContain("column");
  // 按钮文字挂在 Control 下面 —— dump 要和 getByText 走同一条下降路径。
  const btnLine = lines.findIndex((l) => l.trim().startsWith("control [click]"));
  expect(btnLine > 0).toBeTruthy();
  expect(lines[btnLine + 1]).toContain('text "+1"');
  expect(lines[btnLine + 1].search(/\S/) > lines[btnLine].search(/\S/)).toBeTruthy();

  const label = s.rect(s.getByText("Count = 0"))!;
  const btn = s.rect(s.getByText("+1"))!;
  expect(label.y < btn.y).toBeTruthy();
  expect(label.x).toBe(16);
});

test("overlay content (an open Dialog) is visible to queries and dump", () => {
  const open = zi.signal(false);
  const s = render(() => (
    <Column>
      <Button text="Open" onClick={() => open.set(true)} />
      <Dialog open={open} title="Delete it?" actions={<Button text="Yes" onClick={() => open.set(false)} />} />
    </Column>
  ));
  expect(s.queryByText("Delete it?")).toBe(null);
  s.click(s.getByText("Open"));
  expect(s.getByText("Delete it?")).toBeTruthy();
  expect(s.dump()).toContain("— overlay —");
  s.click(s.getByText("Yes"));
  expect(s.queryByText("Delete it?")).toBe(null);
});

test("click() with a non-id says what went wrong", () => {
  const s = render(() => <Counter/>);
  let msg = "";
  try { s.click(s.queryByText("nope") as any); } catch (e: any) { msg = e.message; }
  expect(msg).toContain("expected a slot id");
});

test("press() sends real keys: Enter submits the focused Input", () => {
  const got = zi.signal("");
  let draft = "";
  const out = <Text />;
  zi.createEffect(() => zi.setText(out, `got=${got()}`));
  const s = render(() => (
    <Column>
      <Input placeholder="name" onChange={(v: string) => (draft = v)} onSubmit={() => got.set(draft)} />
      {out}
    </Column>
  ));
  s.click(s.getByKind("input", "name"));
  s.type("zi");
  s.press("Enter");
  expect(s.getByText("got=zi")).toBeTruthy();
  let msg = "";
  try { s.press("Nope"); } catch (e: any) { msg = e.message; }
  expect(msg).toContain("unknown key");
});
