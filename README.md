# zi-examples

Standalone example applications for the [zi](https://github.com/millken/zi) UI framework, consuming the published npm packages `@podto/zi` (CLI & runtime) and `@podto/zi-core` (`zi`, `zi/ui`, `zi/headless`, `zi/data`, `zi/testing`).

## Quick Start

```sh
npm install
npx zi dev -C ui-catalog     # Full 89-component zi/ui catalog
npx zi dev -C ui-demo        # Interactive component showcase
npx zi dev -C ts-counter     # Counter + multi-page router
```

Run verification across all examples:

```sh
npm run typecheck   # tsc --noEmit on all 18 examples
npm test            # headless zi test on examples with test suites
npm run verify      # typecheck + test
```

## Examples

| Example | Description | Run |
|---|---|---|
| `ui-catalog` | Full 89-component `zi/ui` typed catalog with automated test | `npx zi dev -C ui-catalog` |
| `ui-demo` | Interactive `zi/ui` & `zi/headless` component showcase | `npx zi dev -C ui-demo` |
| `ts-counter` | SolidJS-style signals, effects, and multi-page navigation | `npx zi dev -C ts-counter` |
| `testing-demo` | Headless UI testing with `zi/testing` (`render`, `click`, `dump`) | `npx zi test -C testing-demo` |
| `code-editor-app` | Multi-file code editor application | `npx zi dev -C code-editor-app` |
| `code-demo` | Syntax-highlighted code block showcase | `npx zi dev -C code-demo` |
| `worker-demo` | Background `zi.worker` thread with Redis RESP2 protocol parsing | `npx zi dev -C worker-demo` |
| `http-demo` | `zi.http` async HTTP client demo | `npx zi dev -C http-demo` |
| `db-demo` | Local SQLite (`zi.db`) + reactive queries (`zi/data`) | `npx zi dev -C db-demo` |
| `dnd-demo` | Drag and drop interactions | `npx zi dev -C dnd-demo` |
| `listview-demo` | Virtualized `ListView` scrolling | `npx zi dev -C listview-demo` |
| `table-perf` | Virtualized `DataTable` large-dataset benchmark | `npx zi dev -C table-perf` |
| `borderless-demo` | Borderless custom-chrome window (`decorations: false`) | `npx zi dev -C borderless-demo` |
| `immersive-demo` | Immersive titlebar with drag region (`titlebar: immersive`) | `npx zi dev -C immersive-demo` |
| `transparent-demo` | Transparent framebuffer window (`transparent: true`) | `npx zi dev -C transparent-demo` |
| `multi-window-demo` | Multiple independent windows | `npx zi dev -C multi-window-demo` |
| `breathing-light` | Animation / `zi.tween` breathing effect | `npx zi dev -C breathing-light` |
| `ffi-demo` | Native Rust `cdylib` interop via `zi.ffi` | `npx zi dev -C ffi-demo` |
