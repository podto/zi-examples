import { Box, Column, For, Match, Row, Scrollable, Switch, Text } from "zi";
import { Badge, Button, NavItem, Spacer, setTheme, useTokens } from "zi/ui";
import darkTheme from "zi/ui/themes/dark";
import defaultTheme from "zi/ui/themes/default";
import { CATALOG_SECTIONS, type SectionId } from "./snippets.tsx";

export default function Root() {
  const isDark = zi.signal(false);
  const current = zi.signal<SectionId>("layout");
  zi.createEffect(() => setTheme(isDark() ? darkTheme : defaultTheme));

  const insets = zi.platform.titlebarInsets;
  const topBar = (
    <Row windowDrag style={{ height: 40, gap: 10 }}>
      <Text text="zi/ui 组件目录与运行样例" style={{ fontSize: 13, fontWeight: 600 }} />
      <Badge tone="primary" text="89 Components" />
      <Spacer />
      <Button
        text={() => (isDark() ? "浅色主题" : "深色主题")}
        size="slim"
        onClick={() => isDark.set(!isDark())}
      />
    </Row>
  );

  const sidebar = (
    <Column style={{ width: 210, flexShrink: 0, padding: 8, gap: 4 }}>
      <For each={() => [...CATALOG_SECTIONS]} keyFn={(s) => s.id}>
        {(sec) => (
          <NavItem
            label={() => sec().label}
            count={() => sec().count}
            active={() => current() === sec().id}
            onClick={() => current.set(sec().id)}
          />
        )}
      </For>
    </Column>
  );

  const stage = (
    <Scrollable style={{ flex: 1 }}>
      <Box style={{ padding: 16 }}>
        <Switch fallback={<Text text="未找到分组" />}>
          {...CATALOG_SECTIONS.map((sec) => (
            <Match when={() => current() === sec.id}>{() => sec.build()}</Match>
          ))}
        </Switch>
      </Box>
    </Scrollable>
  );

  const body = (
    <Row style={{ flex: 1, alignItems: "stretch" }}>
      {sidebar}
      {stage}
    </Row>
  );

  const shell = (
    <Column style={{ flex: 1 }}>
      {topBar}
      {body}
    </Column>
  );

  zi.createEffect(() => {
    const vp = zi.viewport();
    const k = useTokens();
    const ins = insets();
    zi.patchStyle(shell, {
      width: vp.w,
      height: vp.h,
      background: k.surface ? k.surface.window : "#ffffff",
    });
    zi.patchStyle(topBar, {
      padding: {
        left: ins.left + 14,
        right: ins.right + 14,
        top: 0,
        bottom: 0,
      },
      background: k.surface ? k.surface.panel : "#f5f7fa",
      borderBottom: k.line ? { width: 1, color: k.line.divider } : undefined,
    });
    zi.patchStyle(sidebar, {
      background: k.surface ? k.surface.panel : "#f5f7fa",
      borderRight: k.line ? { width: 1, color: k.line.divider } : undefined,
    });
  });

  return shell;
}
