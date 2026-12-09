// App.tsx — zi.db + zi/data demo: a todo list on embedded SQLite.
//
// The point of the demo is what ISN'T here: no refetch after a write, no
// cache key, no invalidate() call. `createQuery` learns which tables it read
// (sqlite's authorizer tells the engine), the mutation's write reports which
// tables it touched, and the list re-runs itself. Proves the full path
//   zi.db worker → Promise → signal.set → createEffect → widget update.
//
// 运行: zi run --app=examples/db-demo/App.tsx
import { signal, createEffect, h, mount, exit, For, Control, Text, Column, Row, Box } from "zi";
import { Button, Input, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";
import { createQuery, createMutation, migrate } from "zi/data";

setTheme(defaultTheme);

type Todo = { id: number; title: string; done: number };

const draft = signal("");
const ready = signal(false);

// Schema lives in an append-only list; `user_version` tracks how far this
// database got. Editing a step that already ran changes nothing.
migrate([
  "create table todos(id integer primary key autoincrement, title text not null, done integer not null default 0)",
]).then(() => ready.set(true));

// Live list. Reading `ready()` inside the thunk means the query stands down
// (returns null) until the schema exists, then runs by itself.
const todos = createQuery<Todo>(() =>
  ready() ? { sql: "select id, title, done from todos order by id desc" } : null,
);

const addTodo = createMutation((title: string) =>
  zi.db.exec("insert into todos(title) values (?)", [title]),
);
const toggleTodo = createMutation((id: number) =>
  zi.db.exec("update todos set done = 1 - done where id = ?", [id]),
);
const clearDone = createMutation(() => zi.db.exec("delete from todos where done = 1"));

const status = h(Text, {});
createEffect(() => {
  if (todos.error()) return zi.setText(status, "error: " + todos.error()!.message);
  if (todos.loading()) return zi.setText(status, "loading …");
  zi.setText(status, todos.data().length + " todo(s) — click one to toggle");
});

// `<For>` keyed by row id, so toggling one todo doesn't rebuild the others.
// Two contracts to respect:
//   • the child receives an ACCESSOR (`t()`), not the item — `<For>` calls the
//     child once per key and pushes later values through that signal;
//   • `<Button text=…>` sets its label once at creation, so a reused row would
//     never re-render. The row owns a <Text> and an effect instead.
const list = h(
  For,
  {
    each: () => todos.data(),
    keyFn: (t: Todo) => t.id,
  },
  (t: () => Todo) => {
    const label = h(Text, {});
    createEffect(() => zi.setText(label, (t().done ? "[x] " : "[ ] ") + t().title));
    return h(Control, { cursor: "pointer", onClick: () => toggleTodo(t().id) }, label);
  },
);

const input = h(Input, {
  placeholder: "what needs doing?",
  onChange: (v: string) => draft.set(v),
});

function submit() {
  const title = draft().trim();
  if (!title) return;
  addTodo(title);
  draft.set("");
  zi.setInputValue(input, "");
}

mount(
  h(
    Column,
    { gap: 12, padding: 16 },
    h(Text, { style: { fontSize: 18 } }, "zi.db todos"),
    status,
    h(Row, { gap: 8 }, h(Box, { width: 260 }, input), h(Button, { text: "Add", onClick: submit })),
    list,
    h(
      Row,
      { gap: 8 },
      h(Button, { text: "Clear done", onClick: () => clearDone() }),
      h(Button, { text: "Quit", onClick: () => exit(0) }),
    ),
  ),
);
