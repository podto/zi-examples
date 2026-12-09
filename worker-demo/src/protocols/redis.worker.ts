export type RespValue =
  | string
  | number
  | null
  | { error: string }
  | RespValue[];

export interface QueryParams {
  host?: string;
  port?: number;
  command: string[];
}

export interface QueryResult {
  source: "redis" | "fallback";
  value: RespValue;
  rawBytes: number;
  note?: string;
}

export interface ParseBufferResult {
  count: number;
  values: RespValue[];
  summaryBuf: ArrayBuffer;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function findCrlf(buf: Uint8Array, start: number): number {
  for (let i = start; i + 1 < buf.length; i++) {
    if (buf[i] === 13 && buf[i + 1] === 10) return i;
  }
  return -1;
}

function encodeCommand(args: string[]): Uint8Array {
  let out = `*${args.length}\r\n`;
  for (let i = 0; i < args.length; i++) {
    const raw = encoder.encode(args[i]);
    out += `$${raw.byteLength}\r\n${args[i]}\r\n`;
  }
  return encoder.encode(out);
}

function parseResp(
  buf: Uint8Array,
  offset = 0,
): { value: RespValue; nextOffset: number } | null {
  if (offset >= buf.length) return null;
  const prefix = buf[offset];
  const lineEnd = findCrlf(buf, offset + 1);
  if (lineEnd < 0) return null;
  const line = decoder.decode(buf.subarray(offset + 1, lineEnd));
  const afterLine = lineEnd + 2;

  if (prefix === 43) return { value: line, nextOffset: afterLine };
  if (prefix === 45) return { value: { error: line }, nextOffset: afterLine };
  if (prefix === 58) return { value: Number(line), nextOffset: afterLine };

  if (prefix === 36) {
    const len = Number(line);
    if (len < 0) return { value: null, nextOffset: afterLine };
    if (afterLine + len + 2 > buf.length) return null;
    const text = decoder.decode(buf.subarray(afterLine, afterLine + len));
    return { value: text, nextOffset: afterLine + len + 2 };
  }

  if (prefix === 42) {
    const count = Number(line);
    if (count < 0) return { value: null, nextOffset: afterLine };
    const items: RespValue[] = [];
    let pos = afterLine;
    for (let i = 0; i < count; i++) {
      const parsed = parseResp(buf, pos);
      if (!parsed) return null;
      items.push(parsed.value);
      pos = parsed.nextOffset;
    }
    return { value: items, nextOffset: pos };
  }

  throw new Error(`Invalid RESP2 prefix byte: 0x${prefix.toString(16)}`);
}

function parseAllResp(buf: Uint8Array): RespValue[] {
  const values: RespValue[] = [];
  let offset = 0;
  while (offset < buf.length) {
    const parsed = parseResp(buf, offset);
    if (!parsed) break;
    values.push(parsed.value);
    offset = parsed.nextOffset;
  }
  return values;
}

function concatChunks(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (let i = 0; i < chunks.length; i++) total += chunks[i].byteLength;
  const out = new Uint8Array(total);
  let pos = 0;
  for (let i = 0; i < chunks.length; i++) {
    out.set(chunks[i], pos);
    pos += chunks[i].byteLength;
  }
  return out;
}

function mockRespStream(args: string[]): Uint8Array {
  const op = (args[0] ?? "PING").toUpperCase();
  if (op === "PING") {
    return encoder.encode(args[1] ? `$${args[1].length}\r\n${args[1]}\r\n` : "+PONG\r\n");
  }
  if (op === "INFO") {
    const body = "# Server\r\nredis_version:7.2.0-mock\r\nos:zi.worker\r\ntcp_port:6379\r\n";
    return encoder.encode(`$${encoder.encode(body).byteLength}\r\n${body}\r\n`);
  }
  if (op === "LRANGE") {
    return encoder.encode(
      "*3\r\n$11\r\norder:10042\r\n$11\r\norder:10043\r\n$11\r\norder:10044\r\n",
    );
  }
  if (op === "GET") {
    const val = `cached:${args[1] ?? "demo"}`;
    return encoder.encode(`$${encoder.encode(val).byteLength}\r\n${val}\r\n`);
  }
  return encoder.encode(`*2\r\n+MOCK_OK\r\n$${encoder.encode(op).byteLength}\r\n${op}\r\n`);
}

zi.worker.handle({
  async query(params: QueryParams, ctx): Promise<QueryResult> {
    const host = params.host || "127.0.0.1";
    const port = params.port || 6379;
    const command = params.command && params.command.length > 0 ? params.command : ["PING"];

    let sock: Awaited<ReturnType<typeof zi.net.tcp.connect>> | null = null;
    ctx.onCancel(() => {
      if (sock) sock.close();
    });

    try {
      sock = await zi.net.tcp.connect(host, port, { timeout: 600 });
      if (ctx.aborted) {
        sock.close();
        throw new Error("Query aborted");
      }
      await sock.write(encodeCommand(command));

      const chunks: Uint8Array[] = [];
      let total = 0;
      while (!ctx.aborted) {
        const chunk = await sock.read(65536);
        if (!chunk) break;
        chunks.push(new Uint8Array(chunk));
        total += chunk.byteLength;
        const merged = concatChunks(chunks);
        const parsed = parseResp(merged, 0);
        if (parsed) {
          sock.close();
          sock = null;
          return { source: "redis", value: parsed.value, rawBytes: total };
        }
      }
      sock.close();
      sock = null;
      throw new Error("Connection closed before a complete RESP2 frame arrived");
    } catch (err: any) {
      if (sock) sock.close();
      if (ctx.aborted) throw err;
      const fake = mockRespStream(command);
      const parsed = parseResp(fake, 0);
      return {
        source: "fallback",
        value: parsed ? parsed.value : null,
        rawBytes: fake.byteLength,
        note: `Redis (${host}:${port}) unavailable, parsed synthetic RESP2 stream`,
      };
    }
  },

  parseBuffer(params: { buf: ArrayBuffer }, ctx): ParseBufferResult {
    const view = new Uint8Array(params.buf);
    const values = parseAllResp(view);
    const summaryBytes = encoder.encode(JSON.stringify(values, null, 2));
    const summaryBuf = zi.worker.allocBuffer(summaryBytes.byteLength);
    new Uint8Array(summaryBuf).set(summaryBytes);
    return ctx.transfer({ count: values.length, values, summaryBuf }, [summaryBuf]);
  },
});
