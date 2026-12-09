import { Column, Row, Text, type ZiWidget } from "zi";
import {
  Button,
  CodeEditor,
  Dialog,
  Input,
  NavItem,
  Pane,
  PaneBody,
  PaneHead,
  Select,
  Splitter,
  StatusBar,
  TabBar,
  Toaster,
  Toolbar,
  ToolbarSep,
  setTheme,
} from "zi/ui";
import defaultTheme from "zi/ui/themes/default";
import darkTheme from "zi/ui/themes/dark";
import {
  DIFF_AFTER,
  DIFF_BEFORE,
  LANGUAGE_OPTIONS,
  WORKSPACE_SAMPLES,
  registerCustomLanguages,
} from "./samples.ts";

// platform.Key letter codes (1-based: a=1..z=26)
const KEY_G = 7;
const KEY_O = 15;
const KEY_S = 19;

type EditorDocument = ReturnType<typeof zi.editor.createDocument>;

interface OpenTab {
  id: string;
  name: string;
  language: string;
  doc: EditorDocument;
  path?: string;
  dirty: boolean;
}

const FONT_OPTIONS = ["monospace", "Menlo", "Monaco", "SF Mono", "Consolas", "JetBrains Mono"];
const WEIGHT_OPTIONS = [
  { label: "400 Regular", value: 400 },
  { label: "500 Medium", value: 500 },
  { label: "600 SemiBold", value: 600 },
];

function inferLanguage(path: string): string {
  const dot = path.lastIndexOf(".");
  if (dot < 0) return "ts";
  const ext = path.slice(dot + 1).toLowerCase();
  if (ext === "yml") return "yaml";
  if (ext === "ini" || ext === "conf" || ext === "env") return "toml";
  if (ext === "md") return "markdown";
  if (ext === "sh" || ext === "zsh") return "bash";
  if (ext === "gql") return "graphql";
  if (ext === "patch") return "diff";
  if (ext === "dns") return "dns-rule";
  return LANGUAGE_OPTIONS.indexOf(ext) >= 0 ? ext : "ts";
}

function baseName(path: string): string {
  const sep = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
  return sep >= 0 ? path.slice(sep + 1) : path;
}

export default function Root() {
  registerCustomLanguages();

  const dark = zi.signal(true);
  zi.createEffect(function () {
    setTheme(dark() ? darkTheme : defaultTheme);
  });

  // ── Workspace & Tab State ────────────────────────────────────────────
  const initialTabs: OpenTab[] = WORKSPACE_SAMPLES.slice(0, 4).map(function (s) {
    const doc = zi.editor.createDocument({ text: s.text });
    zi.editor.markSaved(doc);
    return { id: s.id, name: s.name, language: s.language, doc, dirty: false };
  });

  const tabs = zi.signal<OpenTab[]>(initialTabs);
  const activeId = zi.signal<string | null>(initialTabs[0].id);
  let untitledSeq = 1;

  // ── Editor Display Preferences ───────────────────────────────────────
  const wordWrap = zi.signal(false);
  const insertSpaces = zi.signal(true);
  const renderWs = zi.signal<"none" | "selection" | "all">("none");
  const fontFamily = zi.signal<string>("monospace");
  const fontWeight = zi.signal<number>(400);
  const showDiff = zi.signal(false);
  const showLog = zi.signal(false);

  // ── Status Bar Reactive State ────────────────────────────────────────
  const cursorInfo = zi.signal("Ln 1, Col 1");
  const lineEnding = zi.signal<"lf" | "crlf">("lf");

  // ── Dialogs ──────────────────────────────────────────────────────────
  const gotoOpen = zi.signal(false);
  const gotoInput = zi.signal("1");
  const openFileOpen = zi.signal(false);
  const openFilePath = zi.signal("");

  let activeView: ZiWidget | null = null;

  function currentTab(): OpenTab | null {
    const id = activeId();
    const list = tabs();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list.length > 0 ? list[0] : null;
  }

  function updateTab(id: string, patch: Partial<OpenTab>): void {
    tabs.set(tabs().map(function (t) { return t.id === id ? { ...t, ...patch } : t; }));
  }

  function openSample(sampleId: string): void {
    const existing = tabs().find(function (t) { return t.id === sampleId; });
    if (existing) {
      activeId.set(existing.id);
      return;
    }
    const sample = WORKSPACE_SAMPLES.find(function (s) { return s.id === sampleId; });
    if (!sample) return;
    const doc = zi.editor.createDocument({ text: sample.text });
    zi.editor.markSaved(doc);
    tabs.set(tabs().concat([{ id: sample.id, name: sample.name, language: sample.language, doc, dirty: false }]));
    activeId.set(sample.id);
  }

  function createUntitledTab(): void {
    const n = untitledSeq++;
    const id = "untitled-" + n;
    const doc = zi.editor.createDocument({ text: "" });
    zi.editor.markSaved(doc);
    tabs.set(tabs().concat([{ id, name: "untitled-" + n + ".ts", language: "ts", doc, dirty: false }]));
    activeId.set(id);
  }

  function closeTab(id: string): void {
    const list = tabs();
    const idx = list.findIndex(function (t) { return t.id === id; });
    if (idx < 0) return;
    const target = list[idx];
    const nextList = list.filter(function (t) { return t.id !== id; });
    if (activeId() === id) {
      const fallback = nextList[Math.min(idx, nextList.length - 1)] || null;
      activeId.set(fallback ? fallback.id : null);
    }
    tabs.set(nextList);
    zi.editor.destroyDocument(target.doc);
  }

  function saveCurrentTab(): void {
    const tab = currentTab();
    if (!tab) return;
    if (tab.path) {
      try {
        zi.editor.saveFile(tab.doc, tab.path, { lineEnding: "preserve", markSaved: true });
        updateTab(tab.id, { dirty: false });
        zi.toast.push({ kind: "success", title: "Saved", desc: tab.path });
      } catch (e: any) {
        zi.toast.push({ kind: "danger", title: "Save failed", desc: String(e && e.message ? e.message : e) });
      }
      return;
    }
    zi.editor.markSaved(tab.doc);
    updateTab(tab.id, { dirty: false });
    zi.toast.push({ kind: "info", title: "Save point marked", desc: tab.name });
  }

  function loadDiskFile(path: string): void {
    const trimmed = path.trim();
    if (!trimmed) return;
    const doc = zi.editor.createDocument({});
    try {
      const info = zi.editor.loadFile(doc, trimmed);
      zi.editor.markSaved(doc);
      const id = "file:" + trimmed;
      const existing = tabs().find(function (t) { return t.id === id; });
      if (existing) {
        zi.editor.destroyDocument(doc);
        activeId.set(existing.id);
      } else {
        const name = baseName(trimmed);
        const lang = inferLanguage(name);
        tabs.set(tabs().concat([{ id, name, language: lang, doc, path: trimmed, dirty: false }]));
        activeId.set(id);
      }
      openFileOpen.set(false);
      zi.toast.push({
        kind: "success",
        title: "Opened " + baseName(trimmed),
        desc: `${info.lines} lines · ${info.bytes} bytes · ${info.lineEnding.toUpperCase()}`,
      });
    } catch (e: any) {
      zi.editor.destroyDocument(doc);
      zi.toast.push({ kind: "danger", title: "Open failed", desc: String(e && e.message ? e.message : e) });
    }
  }

  function formatCurrent(minify?: boolean): void {
    const tab = currentTab();
    if (!tab || !activeView) return;
    const changed = zi.editor.format(activeView, { language: tab.language, minify: !!minify });
    zi.toast.push({
      kind: changed ? "success" : "info",
      title: minify ? "Minify" : "Format",
      desc: changed ? "Formatted (press ⌘Z to undo)" : "No changes",
    });
  }

  function cycleWhitespace(): void {
    const cur = renderWs();
    renderWs.set(cur === "none" ? "selection" : cur === "selection" ? "all" : "none");
  }

  function toggleLineEnding(): void {
    const tab = currentTab();
    if (!tab) return;
    const next = lineEnding() === "lf" ? "crlf" : "lf";
    zi.editor.setLineEnding(tab.doc, next);
    lineEnding.set(next);
  }

  // ── Center Editor Host ───────────────────────────────────────────────
  const editorHost = zi.h(Column, { style: { flex: 1, min_height: 0 } }, []);
  let editorRoot: any = null;

  zi.createEffect(function () {
    const tab = currentTab();
    const diffOn = showDiff();
    const ff = fontFamily();
    const fw = fontWeight();
    const ws = renderWs();
    const sp = insertSpaces();

    const next = zi.createRoot(function () {
      if (diffOn) {
        let syncing = false;
        let rightEd: ZiWidget | null = null;
        const leftEd = (
          <CodeEditor
            text={DIFF_BEFORE}
            language="diff"
            style={{ flex: 1, fontFamily: ff, fontWeight: fw }}
            onScroll={(pos) => {
              if (syncing || !rightEd) return;
              syncing = true;
              zi.editor.setScroll(rightEd, { x: pos.scrollX, y: pos.scrollY });
              syncing = false;
            }}
          />
        );
        rightEd = (
          <CodeEditor
            text={DIFF_AFTER}
            language="diff"
            style={{ flex: 1, fontFamily: ff, fontWeight: fw }}
            onScroll={(pos) => {
              if (syncing) return;
              syncing = true;
              zi.editor.setScroll(leftEd, { x: pos.scrollX, y: pos.scrollY });
              syncing = false;
            }}
          />
        );
        zi.editor.setLineDecorations(leftEd, [
          { line: 1, background: "rgba(239,68,68,0.16)", gutterColor: "#ef4444" },
          { line: 3, background: "rgba(239,68,68,0.16)", gutterColor: "#ef4444" },
          { line: 4, background: "rgba(239,68,68,0.16)", gutterColor: "#ef4444" },
        ]);
        zi.editor.setLineDecorations(rightEd, [
          { line: 1, background: "rgba(34,197,94,0.16)", gutterColor: "#22c55e" },
          { line: 3, background: "rgba(34,197,94,0.16)", gutterColor: "#22c55e" },
          { line: 4, background: "rgba(34,197,94,0.16)", gutterColor: "#22c55e" },
        ]);
        activeView = leftEd;
        return (
          <Row gap={4} style={{ flex: 1, min_height: 0 }}>
            {leftEd}
            {rightEd}
          </Row>
        );
      }

      if (!tab) {
        activeView = null;
        return (
          <Column align="center" justify="center" gap={10} style={{ flex: 1 }}>
            <Text>No open file</Text>
            <Button text="New File" variant="primary" size="sm" onClick={createUntitledTab} />
          </Column>
        );
      }

      lineEnding.set(zi.editor.getLineEnding(tab.doc));
      const ed = (
        <CodeEditor
          document={tab.doc}
          language={tab.language}
          editable
          findBar
          placeholder="Start typing or press ⌘O to open a file..."
          highlightActiveLine
          matchBrackets
          autoIndent
          insertSpaces={sp}
          tabSize={sp ? 2 : 4}
          wordWrap={wordWrap}
          renderWhitespace={ws}
          rulers={[80, 100]}
          zoomShortcuts
          style={{ flex: 1, fontFamily: ff, fontWeight: fw }}
          contextMenuItems={[
            { label: "Format Document", onSelect: () => formatCurrent(false) },
            { label: "Toggle Comment", onSelect: () => { if (activeView) zi.editor.toggleComment(activeView); } },
            { label: "Go to Line...", onSelect: () => gotoOpen.set(true) },
          ]}
          onDirtyChange={(d) => updateTab(tab.id, { dirty: d })}
          onCursorChange={() => {
            if (!activeView) return;
            const c = zi.editor.getCursor(activeView);
            if (!c) return;
            const sel = c.selectionEnd - c.selectionStart;
            cursorInfo.set(
              sel > 0
                ? `Ln ${c.line + 1}, Col ${c.column + 1} (${sel} B selected)`
                : `Ln ${c.line + 1}, Col ${c.column + 1}`
            );
          }}
          onKeyDown={(ev) => {
            if (!ev.primary) return false;
            // ⌘S = save, ⌘G = go to line, ⌘O = open file
            if (ev.key === KEY_S) {
              saveCurrentTab();
              return true;
            }
            if (ev.key === KEY_G) {
              gotoOpen.set(true);
              return true;
            }
            if (ev.key === KEY_O) {
              openFileOpen.set(true);
              return true;
            }
            return false;
          }}
        />
      );
      activeView = ed;
      return ed;
    });

    zi.setChildren(editorHost, [next.value]);
    editorRoot?.dispose();
    editorRoot = next;
  });

  // ── Live Log Stream Drawer Host ──────────────────────────────────────
  const logHost = zi.h(Column, { style: { min_height: 0 } }, []);
  let logRoot: any = null;
  let logTimer: any = null;

  function stopLog(): void {
    if (logTimer != null) {
      zi.clearTimeout(logTimer);
      logTimer = null;
    }
  }

  zi.createEffect(function () {
    stopLog();
    if (!showLog()) {
      zi.setChildren(logHost, []);
      logRoot?.dispose();
      logRoot = null;
      return;
    }
    const next = zi.createRoot(function () {
      const logEd = (
        <CodeEditor
          text={"[INFO] Live log stream started (followTail=true, maxLines=300)\n"}
          language="log"
          followTail
          maxLines={300}
          rows={8}
          style={{ height: 170, fontFamily: fontFamily() }}
        />
      );
      let seq = 1;
      function tick(): void {
        const level = seq % 9 === 0 ? "ERROR" : seq % 4 === 0 ? "WARN" : "INFO";
        zi.editor.appendText(
          logEd,
          `[${level}] req=${seq} path=/v1/items status=${level === "ERROR" ? 502 : 200} ms=${10 + (seq * 17) % 88}\n`
        );
        seq += 1;
        logTimer = zi.setTimeout(tick, 300);
      }
      logTimer = zi.setTimeout(tick, 300);
      return (
        <Pane divider="top">
          <PaneHead title="Output Stream (tail -f)" divider>
            <Button text="Clear" variant="ghost" size="sm" onClick={() => zi.editor.setText(logEd, "")} />
            <Button text="Close" variant="ghost" size="sm" onClick={() => showLog.set(false)} />
          </PaneHead>
          <PaneBody>{logEd}</PaneBody>
        </Pane>
      );
    });
    zi.setChildren(logHost, [next.value]);
    logRoot?.dispose();
    logRoot = next;
  });

  // ── TabBar Items Memo ────────────────────────────────────────────────
  const tabBarItems = zi.createMemo(function () {
    return tabs().map(function (t) {
      return { id: t.id, label: t.name, dirty: t.dirty, closable: true };
    });
  });

  return (
    <Column style={{ flex: 1 }}>
      <Toolbar>
        <Button text="Open…" variant="ghost" size="sm" onClick={() => openFileOpen.set(true)} />
        <Button text="Save" variant="ghost" size="sm" onClick={saveCurrentTab} />
        <ToolbarSep />
        <Button text="Format" variant="ghost" size="sm" onClick={() => formatCurrent(false)} />
        <Button text="Minify JSON" variant="ghost" size="sm" onClick={() => formatCurrent(true)} />
        <ToolbarSep />
        <Button text="Fold L1" variant="ghost" size="sm" onClick={() => { if (activeView) zi.editor.foldToLevel(activeView, 1); }} />
        <Button text="Fold All" variant="ghost" size="sm" onClick={() => { if (activeView) zi.editor.foldAll(activeView); }} />
        <Button text="Unfold" variant="ghost" size="sm" onClick={() => { if (activeView) zi.editor.unfoldAll(activeView); }} />
        <ToolbarSep />
        <Button
          text={() => showDiff() ? "Exit Diff" : "Sync Diff"}
          variant={() => showDiff() ? "primary" : "ghost"}
          size="sm"
          onClick={() => showDiff.set(!showDiff())}
        />
        <Button
          text="Log Stream"
          variant={() => showLog() ? "primary" : "ghost"}
          size="sm"
          onClick={() => showLog.set(!showLog())}
        />
        <ToolbarSep />
        <Select
          variant="toolbar"
          label="Font"
          options={FONT_OPTIONS}
          value={fontFamily}
          onChange={(v) => fontFamily.set(String(v))}
        />
        <Select
          variant="toolbar"
          label="Weight"
          options={WEIGHT_OPTIONS}
          value={fontWeight}
          onChange={(v) => fontWeight.set(Number(v))}
        />
        <Button text={() => dark() ? "Light" : "Dark"} variant="ghost" size="sm" onClick={() => dark.set(!dark())} />
      </Toolbar>

      <Splitter.Root direction="row" defaultSizes={[20, 80]} style={{ flex: 1, min_height: 0 }}>
        <Splitter.Panel min={14} max={35}>
          <Pane grow divider="none">
            <PaneHead title="Workspace" divider>
              <Button text="+" variant="ghost" size="sm" onClick={createUntitledTab} />
            </PaneHead>
            <PaneBody scroll>
              <Column gap={2} style={{ padding: { left: 6, top: 6, right: 6, bottom: 6 } }}>
                {WORKSPACE_SAMPLES.map(function (sample) {
                  return (
                    <NavItem
                      label={sample.name}
                      count={sample.language}
                      active={() => !showDiff() && activeId() === sample.id}
                      onClick={() => {
                        showDiff.set(false);
                        openSample(sample.id);
                      }}
                    />
                  );
                })}
              </Column>
            </PaneBody>
          </Pane>
        </Splitter.Panel>

        <Splitter.Handle />

        <Splitter.Panel min={50}>
          <Column style={{ flex: 1, min_height: 0 }}>
            <TabBar
              items={tabBarItems}
              value={activeId}
              onChange={(id) => {
                showDiff.set(false);
                activeId.set(id);
              }}
              onClose={closeTab}
              onAddRequest={createUntitledTab}
            />
            {editorHost}
            {logHost}
          </Column>
        </Splitter.Panel>
      </Splitter.Root>

      <StatusBar
        left={[
          () => {
            const tab = currentTab();
            if (showDiff()) return "Side-by-Side Diff (Synced Scroll)";
            if (!tab) return "No file";
            return (tab.dirty ? "● " : "") + (tab.path || tab.name);
          },
          { text: cursorInfo, onClick: () => gotoOpen.set(true) },
        ]}
        right={[
          { text: () => lineEnding().toUpperCase(), onClick: toggleLineEnding },
          {
            text: () => insertSpaces() ? "Spaces: 2" : "Tabs: 4",
            onClick: () => {
              const next = !insertSpaces();
              insertSpaces.set(next);
              if (activeView) {
                if (next) zi.editor.tabsToSpaces(activeView);
                else zi.editor.spacesToTabs(activeView);
              }
            },
          },
          { text: () => wordWrap() ? "Wrap: ON" : "Wrap: OFF", onClick: () => wordWrap.set(!wordWrap()) },
          { text: () => "WS: " + renderWs(), onClick: cycleWhitespace },
          <Select
            variant="toolbar"
            options={LANGUAGE_OPTIONS}
            value={() => currentTab()?.language || "ts"}
            onChange={(lang) => {
              const tab = currentTab();
              if (!tab) return;
              updateTab(tab.id, { language: String(lang) });
              if (activeView) zi.editor.setLanguage(activeView, String(lang));
            }}
          />,
        ]}
      />

      <Dialog
        open={gotoOpen}
        title="Go to Line"
        actions={[
          { text: "Cancel", onClick: () => gotoOpen.set(false) },
          {
            text: "Jump",
            variant: "primary",
            onClick: () => {
              const line = parseInt(gotoInput(), 10);
              if (activeView && Number.isFinite(line) && line >= 1) {
                zi.editor.goToLine(activeView, line - 1, 0);
              }
              gotoOpen.set(false);
            },
          },
        ]}
      >
        <Input
          value={gotoInput}
          placeholder="1-based line number"
          onChange={(v) => gotoInput.set(v)}
        />
      </Dialog>

      <Dialog
        open={openFileOpen}
        title="Open Local File (zi.editor.loadFile)"
        actions={[
          { text: "Cancel", onClick: () => openFileOpen.set(false) },
          {
            text: "Open",
            variant: "primary",
            onClick: () => loadDiskFile(openFilePath()),
          },
        ]}
      >
        <Input
          value={openFilePath}
          placeholder="/path/to/file.ts (rejects binary NUL in first 8 KiB)"
          onChange={(v) => openFilePath.set(v)}
        />
      </Dialog>

      <Toaster />
    </Column>
  );
}
