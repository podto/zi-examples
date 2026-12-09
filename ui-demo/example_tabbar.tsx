import { Column, Row, Text } from "zi";
import { pageHeader, sectionLabel, tk } from "./_shared.tsx";
import { TabBar, Button } from "zi/ui";

// examples/ui-demo/example_tabbar.tsx — TabBar preview page.
// Browser/VSCode-style dynamic strip: add via ＋, close via × / middle-click,
// right-click menu (close others/right/all — pinned tabs survive), ←→ walk
// when the strip is focused, overflow scrolls horizontally with the active
// tab scrolled into view.

function muted(label: any) {
  var t = <Text/>;
  zi.createEffect(function () {
    zi.setText(t, label());
    var tok = tk(); if (!tok.text) return;
    __zi_set_style(t, { color: tok.text.secondary, font_size: tok.fontSize.base });
  });
  return t;
}

let seq = 0;

export function tabbarPage() {
  // ---- basic: add / close / succession ------------------------------------
  var tabs = zi.signal([
    { id: "r1", label: "GET /users" },
    { id: "r2", label: "POST /login" },
    { id: "r3", label: "GET /orders?page=2", dirty: true },
  ]);
  var active = zi.signal("r1");

  function addTab() {
    seq += 1;
    globalThis["__tabbar_seq"] = seq;
    var id = "n" + seq;
    tabs.set(tabs().concat([{ id: id, label: "请求 #" + seq }]));
    active.set(id);
  }

  // ---- pinned + menu demo ---------------------------------------------------
  var pinnedTabs = zi.signal([
    { id: "home", label: "🏠 Home", closable: false },
    { id: "a", label: "api.json", dirty: true },
    { id: "b", label: "har-export.har" },
    { id: "c", label: "scratchpad" },
    { id: "d", label: "openapi.spec" },
    { id: "e", label: "notes.md", dirty: true },
  ]);
  var pinnedActive = zi.signal("home");

  return <Column gap={12}>
    {pageHeader("TabBar", "Dynamic browser-style strip — ＋ adds, × / middle-click closes, right-click for close-others/right/all (pinned survive), ←→ walk when focused, overflow scrolls with the active tab in view.")}

    {sectionLabel("BASIC（＋ 新增、× 关闭、VSCode 继任）")}
    <Column gap={6}>
      {TabBar({ items: tabs, value: active, onAddRequest: addTab })}
      {muted(function () { return "active → " + (active() || "(none)"); })}
    </Column>

    {sectionLabel("PINNED + DIRTY + RIGHT-CLICK MENU（home 钉住；脏点 = 未保存）")}
    <Column gap={6}>
      {TabBar({ items: pinnedTabs, value: pinnedActive, onAddRequest: function () {} })}
      {muted(function () { return "active → " + (pinnedActive() || "(none)") + "；右键 tab 试试菜单；中键关闭"; })}
    </Column>

    {sectionLabel("OVERFLOW（20 个 tab，活动项滚入视距；←→ 走查）")}
    {(function () {
      var many: any[] = [];
      for (var i = 1; i <= 20; i++) many.push({ id: "t" + i, label: "tab-" + i });
      many[7].dirty = true;
      var v = zi.signal("t8");
      return <Column gap={6}>
        {TabBar({ items: zi.signal(many), value: v, onAddRequest: function () {} })}
        {muted(function () { return "active → " + (v() || "(none)") + "；点击被滚走的 tab 看条带对齐"; })}
      </Column>;
    })()}

    {sectionLabel("LONG LABEL + LIVE MUTATION（超长截断；不改 id 的字段更新即时生效——行复用不重建）")}
    {(function () {
      var lt = zi.signal([
        { id: "l1", label: "GET /api/v2/users?include=profile&fields=name,avatar,createdAt&page=1&sort=-createdAt" },
        { id: "l2", label: "short", dirty: true },
      ]);
      var lv = zi.signal("l1");
      function mutate() {
        // 同 id、只改字段：For 行复用，effect 重读 acc() 即时生效。
        lt.set(lt().map(function (t) {
          return t.id === "l1"
            ? { id: "l1", label: "GET /items/" + Math.floor(Math.random() * 1000), dirty: !t.dirty }
            : t;
        }));
      }
      return <Column gap={6}>
        {TabBar({ items: lt, value: lv, onAddRequest: function () {} })}
        <Row gap={8} align="center">
          <Button text="mutate l1（换 label / 切 dirty）" variant="default" size="sm" onClick={mutate}/>
          {muted(function () { return "l1 超长截断于 160px；l2 脏点 ●"; })}
        </Row>
      </Column>;
    })()}

    {sectionLabel("KEYBOARD（点击条带后 ←→ / Home / End）")}
    {(function () {
      var ktabs = zi.signal([
        { id: "k1", label: "one" }, { id: "k2", label: "two" },
        { id: "k3", label: "three" }, { id: "k4", label: "four" },
      ]);
      var kv = zi.signal("k1");
      return <Column gap={6}>
        {TabBar({ items: ktabs, value: kv, onAddRequest: function () {} })}
        {muted(function () { return "active → " + (kv() || "(none)") + "；点击任意 tab 后按 ←→（mods≠0 透传给应用 keymap）"; })}
      </Column>;
    })()}
  </Column>;
}

export {};
