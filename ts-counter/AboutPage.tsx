// AboutPage.tsx — second page.
import { Column, Text } from "zi";
import { Button } from "zi/ui";

export default function AboutPage() {
  const text = <Text text="About — click 'Break!' to test source maps" />;

  const breaker = zi.h(Button, {
    text: "Break!",
    onClick: () => {
      throw new Error("debug from AboutPage button");
    },
  });

  const goHome = zi.h(Button, {
    text: "← Home",
    onClick: () => {
      const nav = (globalThis as any).__zi_navigate;
      if (nav) nav("home");
    },
  });

  return zi.h(Column, { gap: 8, padding: 16 }, text, breaker, goHome);
}
