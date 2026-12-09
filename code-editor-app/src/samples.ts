// Built-in workspace samples showcasing all 13 `.stx` languages + custom `registerLanguage`.

export interface SampleFile {
  id: string;
  name: string;
  language: string;
  text: string;
  path?: string;
}

export const LANGUAGE_OPTIONS: string[] = [
  "ts", "js", "json", "html", "xml", "css",
  "yaml", "toml", "sql", "bash", "markdown",
  "graphql", "diff", "log", "dns-rule",
];

export function registerCustomLanguages(): void {
  zi.editor.registerLanguage("dns-rule", {
    delimiters: " \t:=,",
    lineComment: "#",
    colonIsProperty: true,
    keywords: [
      [1, "ALLOW DENY REDIRECT PROXY BLOCK"],
      [11, "DOMAIN IP-CIDR GEOIP FINAL"],
    ],
  }, ["dns"]);
}

export function makeMinifiedJson(count: number): string {
  const items: string[] = [];
  for (let i = 0; i < count; i++) {
    items.push(
      `{"id":${i},"service":"edge-${i % 12}","region":"us-west-${i % 3}","latencyMs":${12 + (i * 7) % 85},"healthy":${i % 5 !== 0}}`
    );
  }
  return `{"total":${count},"generatedAt":"2026-12-07T19:00:00Z","items":[${items.join(",")}]}`;
}

export const WORKSPACE_SAMPLES: SampleFile[] = [
  {
    id: "server.ts",
    name: "server.ts",
    language: "ts",
    text: [
      'import { CodeEditor } from "zi/ui";',
      "",
      "export interface RequestMeta {",
      "  id: number;",
      "  method: string;",
      "  path: string;",
      "}",
      "",
      "export function dispatch(meta: RequestMeta, body: string) {",
      "  // Try: ⌘F find, ⌘H replace, ⌘/ toggle comment, ⌥↑/⌥↓ move line",
      "  if (!meta.path.startsWith(\"/\")) {",
      "    throw new Error(`Invalid path: ${meta.path}`);",
      "  }",
      "  return {",
      "    ok: true,",
      "    id: meta.id,",
      "    bytes: body.length,",
      "  };",
      "}",
    ].join("\n"),
  },
  {
    id: "response.json",
    name: "response.json",
    language: "json",
    text: makeMinifiedJson(300),
  },
  {
    id: "deploy.yaml",
    name: "deploy.yaml",
    language: "yaml",
    text: [
      "service: zi-gateway",
      "replicas: 4",
      "tls:",
      "  enabled: true",
      '  min_version: "1.3"',
      "env:",
      '  LOG_LEVEL: "info"',
      "  KEEPALIVE_SECONDS: 65",
    ].join("\n"),
  },
  {
    id: "config.toml",
    name: "config.toml",
    language: "toml",
    text: [
      "# Runtime configuration",
      "[server]",
      'host = "127.0.0.1"',
      "port = 8443",
      "http2 = true",
      "",
      "[limits]",
      "max_header_bytes = 65536",
      "idle_timeout_ms = 30000",
    ].join("\n"),
  },
  {
    id: "query.sql",
    name: "query.sql",
    language: "sql",
    text: [
      "# Top active customers (click Format to pretty-print, ⌘Z to undo)",
      "select u.id, u.email, count(o.id) as order_count, sum(o.total) as spend from users u left join orders o on o.user_id = u.id where u.active = true and o.status = 'paid' group by u.id, u.email order by spend desc limit 25;",
    ].join("\n"),
  },
  {
    id: "request.sh",
    name: "request.sh",
    language: "bash",
    text: [
      "#!/usr/bin/env bash",
      "set -euo pipefail",
      "",
      'curl --silent --show-error \\',
      '  --header "Authorization: Bearer $API_TOKEN" \\',
      '  --header "Content-Type: application/json" \\',
      '  -X POST "https://api.example.com/v1/deploy" \\',
      '  --data \'{"service":"zi-gateway","canary":true}\'',
    ].join("\n"),
  },
  {
    id: "schema.graphql",
    name: "schema.graphql",
    language: "graphql",
    text: [
      "type Query {",
      "  deployment(id: ID!): Deployment",
      "}",
      "",
      "type Deployment {",
      "  id: ID!",
      "  service: String!",
      "  healthy: Boolean!",
      "}",
      "",
      "query GetDeployment($id: ID!) {",
      "  deployment(id: $id) @include(if: true) {",
      "    id",
      "    service",
      "    healthy",
      "  }",
      "}",
    ].join("\n"),
  },
  {
    id: "README.md",
    name: "README.md",
    language: "markdown",
    text: [
      "# zi Code Editor",
      "",
      "> EditPlus-grade desktop editor powered by Zig + Impeller.",
      "",
      "- Press `⌘F` / `⌘H` for native search & atomic Replace All",
      "- Press `⌘G` to jump to any line, `⌘S` to save",
      "- Press `⌘=` / `⌘-` / `⌘0` to zoom font size",
      "",
      "```json",
      '{ "fast": true, "zeroAllocSteadyFrame": true }',
      "```",
    ].join("\n"),
  },
  {
    id: "rules.dns",
    name: "rules.dns",
    language: "dns-rule",
    text: [
      "# Custom language registered via zi.editor.registerLanguage",
      "ALLOW DOMAIN: api.example.com",
      "PROXY IP-CIDR: 10.0.0.0/8",
      "DENY DOMAIN: tracker.invalid",
      "REDIRECT FINAL: 127.0.0.1",
    ].join("\n"),
  },
];

export const DIFF_BEFORE = [
  "server {",
  "  listen 8080;",
  "  server_name api.example.com;",
  "  keepalive_timeout 30s;",
  "  gzip off;",
  "  proxy_pass http://127.0.0.1:9000;",
  "}",
].join("\n");

export const DIFF_AFTER = [
  "server {",
  "  listen 8443 ssl http2;",
  "  server_name api.example.com;",
  "  keepalive_timeout 65s;",
  "  gzip on;",
  "  proxy_pass http://127.0.0.1:9000;",
  "}",
].join("\n");
