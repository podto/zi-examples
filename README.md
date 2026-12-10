# zi-examples

Standalone example applications for the [zi](https://github.com/millken/zi) UI framework, consuming the published npm packages `@podto/zi` (CLI & runtime) and `@podto/zi-core` (`zi`, `zi/ui`, `zi/headless`, `zi/data`, `zi/testing`).

## Quick Start

```sh
npm install
npx zi dev -C=pulse            # macOS-style system & connections monitor
npx zi dev -C=ui-catalog       # Full 89-component zi/ui catalog
npx zi dev -C=code-editor-app  # Multi-file code editor application
```

Run verification across all examples:

```sh
npm run typecheck   # tsc --noEmit on all examples
npm test            # headless zi test on examples with test suites
npm run verify      # typecheck + test
```

## Examples

| Example | Description | Run |
|---|---|---|
| `pulse` | macOS-style system & network connections monitor (`DataTable`, `Search`, `LineChart`, `Ring`, `Meter`, immersive titlebar) | `npx zi dev -C=pulse` |
| `ui-catalog` | Full 89-component `zi/ui` typed catalog with automated test | `npx zi dev -C=ui-catalog` |
| `code-editor-app` | Multi-file code editor application | `npx zi dev -C=code-editor-app` |
| `testing-demo` | Headless UI testing with `zi/testing` (`render`, `click`, `dump`) | `npx zi test -C=testing-demo` |
| `worker-demo` | Background `zi.worker` thread with Redis RESP2 protocol parsing | `npx zi dev -C=worker-demo` |
