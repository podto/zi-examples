import { Column, Row, Box, Text, Scrollable } from "zi";
import { Badge, Button, Input, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";
import type { ParseBufferResult, QueryResult } from "./protocols/redis.worker.ts";

export default function Root() {
  setTheme(defaultTheme);

  const worker = zi.worker.spawn("protocols/redis", { heapMb: 32 });
  const command = zi.signal("PING");
  const mode = zi.signal<"idle" | "redis" | "fallback" | "buffer" | "error">("idle");
  const status = zi.signal("Ready — click Run or Parse Buffer");
  const output = zi.signal("");

  worker.onError((err) => {
    mode.set("error");
    status.set(`${err.name}: ${err.message}`);
  });

  async function runQuery(rawCmd: string) {
    const parts = rawCmd.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return;
    status.set(`Running ${parts.join(" ")}...`);
    try {
      const res = await worker.call<QueryResult>(
        "query",
        { host: "127.0.0.1", port: 6379, command: parts },
        { timeout: 2000 },
      );
      mode.set(res.source);
      const detail = res.note ? ` — ${res.note}` : "";
      status.set(`${res.source} (${res.rawBytes} B)${detail}`);
      output.set(JSON.stringify(res.value, null, 2));
    } catch (err: any) {
      mode.set("error");
      status.set(`${err.name || "Error"}: ${err.message || String(err)}`);
    }
  }

  async function runZeroCopyParse() {
    const sample =
      "+OK\r\n:42\r\n$10\r\nzi.worker!\r\n*2\r\n$4\r\nzero\r\n$4\r\ncopy\r\n";
    const encoded = new TextEncoder().encode(sample);
    const buf = zi.worker.allocBuffer(encoded.byteLength);
    new Uint8Array(buf).set(encoded);

    try {
      const res = await worker.call<ParseBufferResult>(
        "parseBuffer",
        { buf },
        { transfer: [buf], timeout: 2000 },
      );
      const summary = new TextDecoder().decode(new Uint8Array(res.summaryBuf));
      mode.set("buffer");
      status.set(
        `Parsed ${res.count} RESP2 frames via zero-copy transfer (sender detached: ${buf.byteLength === 0})`,
      );
      output.set(summary);
    } catch (err: any) {
      mode.set("error");
      status.set(`${err.name || "Error"}: ${err.message || String(err)}`);
    }
  }

  zi.onMount(() => {
    void runQuery(command());
  });

  const statusLabel = <Text style={{ fontSize: 13 }} />;
  const outputLabel = <Text style={{ fontSize: 13, color: "#e5e7eb" }} />;
  zi.createEffect(() => zi.setText(statusLabel, status()));
  zi.createEffect(() => zi.setText(outputLabel, output()));

  const badgeTone = () => {
    const m = mode();
    if (m === "redis") return "success";
    if (m === "fallback" || m === "buffer") return "info";
    if (m === "error") return "danger";
    return "neutral";
  };

  return (
    <Column style={{ gap: 12, padding: 20 }}>
      <Row style={{ gap: 8, alignItems: "center" }}>
        <Text text="zi.worker — Redis RESP2 Demo" style={{ fontSize: 18, fontWeight: "bold" }} />
        <Badge text={() => mode()} tone={badgeTone} />
      </Row>

      <Row style={{ gap: 8 }}>
        <Box style={{ flex: 1 }}>
          <Input
            value={command}
            placeholder="PING / INFO / LRANGE demo 0 3"
            onSubmit={() => void runQuery(command())}
          />
        </Box>
        <Button text="Run" variant="primary" onClick={() => void runQuery(command())} />
      </Row>

      <Row style={{ gap: 8 }}>
        <Button text="PING" onClick={() => { command.set("PING"); void runQuery("PING"); }} />
        <Button text="INFO" onClick={() => { command.set("INFO"); void runQuery("INFO"); }} />
        <Button
          text="LRANGE"
          onClick={() => { command.set("LRANGE demo 0 3"); void runQuery("LRANGE demo 0 3"); }}
        />
        <Button text="Parse Buffer (Zero-Copy)" onClick={() => void runZeroCopyParse()} />
      </Row>

      <Box style={{ padding: 10, radius: 6, background: "#f3f4f6" }}>
        {statusLabel}
      </Box>

      <Box style={{ height: 280, padding: 12, radius: 6, background: "#111827" }}>
        <Scrollable style={{ flex: 1 }}>
          {outputLabel}
        </Scrollable>
      </Box>
    </Column>
  );
}
