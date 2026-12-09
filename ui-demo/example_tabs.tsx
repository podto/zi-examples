import { Box, Column, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Tabs, useStyles } from "zi/ui";
import { Tabs as TabsHeadless } from "zi/headless";

// examples/ui-demo/example_tabs.zui — Tabs preview page.
//
// Shows THREE flavours, in order of decreasing convenience and
// increasing flexibility — the spectrum the headless contract gives
// you (see docs/headless.md):
//   1. `<Tabs tabs={[…]}/>`          — themed preset, one line.
//   2. compound + cascade `style`    — own structure, theme-driven visuals.
//   3. compound + `isActive` helper  — own structure, own visuals.

export function tabsPage() {
  // ---- 1. Preset (config-driven) --------------------------------------
  var overview = <Text text="Overview — the themed preset wraps the headless compound primitives." />;
  var details  = <Column gap={6}>
    <Text text="Details — `<Tabs tabs={[…]}/>` is the one-line API." />
    <Text text="Visuals come from `theme.styles.Tabs`; the structure is fixed." />
  </Column>;
  var settings = <Text text="Settings — click a header, or pass a `value` signal to drive it." />;

  // ---- 2. Compound, cascade `style` (90% headless case) ---------------
  // Each Trigger reads a `{base, hover, active}` cascade. We pass a
  // FUNCTION so `useStyles()` stays inside the Trigger's createEffect
  // and re-runs on theme toggle.
  var t2 = TabsHeadless.create({ defaultValue: "account" });
  function tabCascade() { return useStyles().Tabs.tab; }

  // ---- 3. Compound, isActive escape hatch (10% — full control) -------
  // Custom-styled triggers. Each builds its own Box + reacts to active
  // via `t3.isActive(v)` — completely independent of any theme part.
  var t3 = TabsHeadless.create({ defaultValue: "alpha" });
  function customTab(val, label) {
    var active = t3.isActive(val);
    var box = <Box/>;
    var lbl = <Text text={label} />;
    zi.setChildren(box, [lbl]);
    zi.createEffect(function () {
      var on = active();
      __zi_set_style(box, {
        padding:    { left: 12, top: 6, right: 12, bottom: 6 },
        radius:     999,
        background: on ? "#1a7fe8" : "transparent",
        border:     { color: on ? "#1a7fe8" : "#ccd6e5", width: 1 },
      });
      __zi_set_style(lbl, { color: on ? "#ffffff" : "#4a5363", font_size: 11 });
    });
    return <t3.Trigger value={val}>{box}</t3.Trigger>;
  }

  return <Column gap={12}>
    {pageHeader("Tabs", "Preset · compound+cascade · compound+isActive — see docs/headless.md.")}

    {sectionLabel("PRESET — `<Tabs tabs={[…]}/>`")}
    <Tabs tabs={[
      { label: "Overview", value: "overview", content: overview },
      { label: "Details",  value: "details",  content: details  },
      { label: "Settings", value: "settings", content: settings },
    ]} onChange={(value, item)=>{console.log("preset:", value)}} />

    {sectionLabel("COMPOUND + CASCADE — own structure, theme cascade")}
    <Column gap={0}>
      <t2.List>
        <t2.Trigger value="account"   style={tabCascade}><Text text="Account"/></t2.Trigger>
        <t2.Trigger value="documents" style={tabCascade}><Text text="Documents"/></t2.Trigger>
        <t2.Trigger value="settings"  style={tabCascade}><Text text="Settings"/></t2.Trigger>
      </t2.List>
      <Box style={{padding: {left: 0, top: 12, right: 0, bottom: 0}}}>
        <t2.Content value="account"  ><Text text="Make changes to your account." /></t2.Content>
        <t2.Content value="documents"><Text text="Access and update your documents." /></t2.Content>
        <t2.Content value="settings" ><Text text="Edit your profile or contact info." /></t2.Content>
      </Box>
    </Column>

    {sectionLabel("COMPOUND + isActive — own structure, own visuals (pill style)")}
    <Column gap={0}>
      <t3.List gap={6}>
        {customTab("alpha", "Alpha")}
        {customTab("beta",  "Beta")}
        {customTab("gamma", "Gamma")}
      </t3.List>
      <Box style={{padding: {left: 0, top: 12, right: 0, bottom: 0}}}>
        <t3.Content value="alpha"><Text text="Alpha — custom pill triggers wired via `t.isActive(v)`."/></t3.Content>
        <t3.Content value="beta" ><Text text="Beta — each trigger draws itself, no theme part needed."/></t3.Content>
        <t3.Content value="gamma"><Text text="Gamma — `<t.Trigger value=v>{userBox}</t.Trigger>`."/></t3.Content>
      </Box>
    </Column>
  </Column>;
}

export {};
