import { Column, Text } from "zi";
import { Button, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";
// examples/ffi-demo/App.tsx — load a Rust cdylib via `zi.ffi.load`
// and exercise two exported functions from the UI.
//
//   compute_fib(20) → i64 via plain numeric return
//   concat("hello ", "world") → Uint8Array via buffer return
//                               + Rust-side `zi_buffer_free`
//
// `zi.ffi` 只在 `-Dffi=true` 的 CLI 里编进来(默认关):
//   zig build ffi-demo-rust && zig build cli -Dffi=true
//   zig-out/bin/zi run --app=examples/ffi-demo/App.tsx
// Path is relative to the process CWD; run from the repo root so
// `./examples/ffi-demo/...` resolves.

(function () {
  // Apply the default Beacon-light theme so `<Button>` + `<Text>`
  // get themed colours / padding / hover states instead of falling
  // back to engine defaults (invisible on light bg).
  setTheme(defaultTheme);

  // Library handle is filled in once `zi.ffi.load` resolves. Buttons
  // no-op until then. We can't `await` at top level here (zuic wraps
  // this script as a sync function); store the lib on a mutable
  // closure-captured ref instead.
  var libRef = { current: null };
  zi.ffi.load("./examples/ffi-demo/rust/target/release/libffi_demo.so", {
    compute_fib: { args: ["i32"], returns: "i64" },
    concat:      { args: ["string", "string"], returns: "buffer", free: "zi_buffer_free" },
  }).then(function (l) { libRef.current = l; });

  var fib  = zi.signal("press Compute");
  var join = zi.signal("press Concat");

  var fibLabel  = <Text/>;
  var joinLabel = <Text/>;
  zi.createEffect(function () { zi.setText(fibLabel,  "fib(20) = " + fib()); });
  zi.createEffect(function () { zi.setText(joinLabel, "concat = "  + join()); });

  var fibBtn = <Button text="Compute fib(20)" onClick={function () {
    if (!libRef.current) return;
    libRef.current.compute_fib(20).then(function (r) { fib.set(String(r)); });
  }}/>;

  // ArrayBuffer → string. QuickJS has no `TextDecoder` (Web standard,
  // not ECMAScript), and the demo's payload is ASCII anyway, so
  // per-byte `String.fromCharCode` is the smallest correct decoder.
  // For non-ASCII payloads a host should add a TextDecoder polyfill
  // OR have the business side return UTF-16 directly.
  function bufToAscii(ab) {
    var view = new Uint8Array(ab);
    var s = "";
    for (var i = 0; i < view.length; i++) s += String.fromCharCode(view[i]);
    return s;
  }

  var joinBtn = <Button text='Concat "hello " + "world"' onClick={function () {
    if (!libRef.current) return;
    libRef.current.concat("hello ", "world").then(function (r) {
      join.set(bufToAscii(r));
    });
  }}/>;

  // Explicit Quit button → `zi.exit(0)` asks the frame loop to stop; this
  // demo's `main.zig` then calls `App.exitClean`, which routes through
  // `App.exitProcess` — `_exit`, dodging the NVIDIA EGL atexit crash that
  // hits the normal libc shutdown path. Closing via the WM ✕ takes the same
  // route here (both leave the loop and fall through to that call).
  var quitBtn = <Button text="Quit" onClick={function () { zi.exit(0); }}/>;

  zi.mount(<Column gap={12} padding={16}>
    {fibLabel}
    {fibBtn}
    {joinLabel}
    {joinBtn}
    {quitBtn}
  </Column>);
})();
