// HomePage.tsx — counter page.
import { formatCount } from "./counter-helpers.tsx";
import { Column, Text } from "zi";
import { Button } from "zi/ui";

export default function HomePage() {
  const n = zi.signal(0);

  const label = <Text/>;
  zi.createEffect(() => {
    zi.setText(label, formatCount(n()));
  });

  const inc = zi.h(Button, {
    text: "  +1  ",
    onClick: () => n.set(n() + 1),
  });

  const goAbout = zi.h(Button, {
    text: "About →",
    onClick: () => {
      const nav = (globalThis as any).__zi_navigate;
      if (nav) nav("about");
    },
  });

  return zi.h(Column, { gap: 8, padding: 16 }, label, inc, goAbout);
}
