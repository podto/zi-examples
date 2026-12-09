// App.tsx — zi.http full demo:
//   1. Local callback server (`zi.http.serve`) with JSON, streaming, and OAuth callback routes
//   2. `zi.http.fetch(..., { inspect: true })` with wire-level inspect & phase timing panel
//   3. `zi.http.stream(...)` live chunked streaming
//   4. Live HTTPS fetch (negotiates HTTP/2 via ALPN `h2` when supported by remote server)
//
// Run:  zi run --app=examples/http-demo/App.tsx
import { signal, createEffect, h, mount, http, exit, Text, Column, Row, Box } from "zi";
import { Button, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";

setTheme(defaultTheme);

const status = signal("ready");
const bodyPreview = signal("");
const timingText = signal("—");
const inspectText = signal("—");
const streamText = signal("—");
const callbackLog = signal("waiting for /oauth/callback …");

// 1. Start a local loopback HTTP server for self-contained testing & OAuth callback demo.
const server = http.serve({
  hostname: "127.0.0.1",
  port: 0,
  handler: (req) => {
    if (req.path === "/api/json") {
      return {
        status: 200,
        headers: { "Content-Type": "application/json", "X-Demo-Server": "zi.http.serve" },
        body: JSON.stringify({ ok: true, method: req.method, path: req.path, time: Date.now() }),
      };
    }
    if (req.path === "/api/stream") {
      return {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: "chunk-1: hello from zi.http.serve\nchunk-2: streamed via zi.http.stream\nchunk-3: done!\n",
      };
    }
    if (req.path.startsWith("/oauth/callback")) {
      callbackLog.set(`received ${req.method} ${req.url}`);
      return {
        status: 200,
        headers: { "Content-Type": "text/plain" },
        body: "OAuth callback captured by zi.http.serve",
      };
    }
    return { status: 404, body: "Not Found" };
  },
});

function formatTiming(resp: { httpVersion: string; status: number; timing: { dnsMs: number; tcpMs: number; tlsMs: number; ttfbMs: number; transferMs: number; totalMs: number; reusedConn: boolean } }) {
  const t = resp.timing;
  return `${resp.httpVersion} ${resp.status} | dns=${t.dnsMs}ms tcp=${t.tcpMs}ms tls=${t.tlsMs}ms ttfb=${t.ttfbMs}ms xfer=${t.transferMs}ms total=${t.totalMs}ms reused=${t.reusedConn}`;
}

function formatInspect(inspected?: { requestLine: string; remoteAddress: string; remotePort: number; localPort: number; tls?: { protocol: string; cipherSuite: string; alpn?: string; peerCert?: { subject: string } } }) {
  if (!inspected) return "—";
  const peer = `${inspected.remoteAddress}:${inspected.remotePort} (local:${inspected.localPort})`;
  const tls = inspected.tls
    ? ` | TLS=${inspected.tls.protocol} alpn=${inspected.tls.alpn ?? "none"} cipher=${inspected.tls.cipherSuite}` +
      (inspected.tls.peerCert ? ` cert=${inspected.tls.peerCert.subject}` : "")
    : "";
  return `${inspected.requestLine} -> ${peer}${tls}`;
}

async function runFetch(url: string) {
  status.set(`fetching ${url} …`);
  try {
    const resp = await http.fetch(url, { inspect: true, timeouts: { totalMs: 10000 } });
    timingText.set(formatTiming(resp));
    inspectText.set(formatInspect(resp.inspected));
    const txt = await resp.text();
    status.set(`ok (${resp.httpVersion} ${resp.status})`);
    bodyPreview.set(txt.slice(0, 240));
  } catch (e: any) {
    status.set("error: " + (e && e.message ? e.message : String(e)));
  }
}

async function runStream() {
  const url = `${server.url}/api/stream`;
  streamText.set("streaming …");
  try {
    const s = await http.stream(url, { inspect: true });
    timingText.set(formatTiming(s));
    inspectText.set(formatInspect(s.inspected));
    const dec = new TextDecoder();
    let acc = "";
    for await (const chunk of s) {
      acc += dec.decode(chunk, { stream: true });
      streamText.set(acc.trim());
    }
    status.set(`stream done (${s.httpVersion} ${s.status})`);
  } catch (e: any) {
    streamText.set("stream error: " + (e && e.message ? e.message : String(e)));
  }
}

async function triggerCallback() {
  await runFetch(`${server.url}/oauth/callback?code=demo_42&state=ok`);
}

const serverLabel = h(Text, { text: `Local Server: ${server.url}` });
const statusLabel = h(Text, {});
createEffect(() => zi.setText(statusLabel, "Status: " + status()));

const timingLabel = h(Text, {});
createEffect(() => zi.setText(timingLabel, "Timing: " + timingText()));

const inspectLabel = h(Text, {});
createEffect(() => zi.setText(inspectLabel, "Inspect: " + inspectText()));

const bodyLabel = h(Text, {});
createEffect(() => zi.setText(bodyLabel, "Body: " + (bodyPreview() || "—")));

const streamLabel = h(Text, {});
createEffect(() => zi.setText(streamLabel, "Stream: " + streamText()));

const cbLabel = h(Text, {});
createEffect(() => zi.setText(cbLabel, "Callback: " + callbackLog()));

const controls = h(
  Row,
  { gap: 8 },
  h(Button, { text: "Local JSON (inspect)", onClick: () => void runFetch(`${server.url}/api/json`) }),
  h(Button, { text: "Stream chunks", onClick: () => void runStream() }),
  h(Button, { text: "Trigger OAuth Callback", onClick: () => void triggerCallback() }),
  h(Button, { text: "HTTPS (ALPN h2)", onClick: () => void runFetch("https://jsonplaceholder.typicode.com/todos/1") }),
  h(Button, {
    text: "Quit",
    onClick: () => {
      server.close();
      exit(0);
    },
  }),
);

mount(
  h(
    Column,
    { gap: 10, padding: 16 },
    serverLabel,
    controls,
    h(Box, { style: { padding: 10, radius: 6, background: "#1e293b" } }, statusLabel),
    timingLabel,
    inspectLabel,
    bodyLabel,
    streamLabel,
    cbLabel,
  ),
);

void runFetch(`${server.url}/api/json`);
