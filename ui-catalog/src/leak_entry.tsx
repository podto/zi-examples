import { Column, Scrollable } from "zi";
import { setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";
import { CATALOG_SECTIONS } from "./snippets.tsx";

setTheme(defaultTheme);
zi.mount(
  <Scrollable style={{ flex: 1 }}>
    <Column style={{ padding: 16, gap: 16 }}>
      {...CATALOG_SECTIONS.map((sec) => sec.build())}
    </Column>
  </Scrollable>,
);
