// Root.tsx — manual page switching with createRoot for scoped disposal.
import HomePage from "./HomePage.tsx";
import AboutPage from "./AboutPage.tsx";
import { Column } from "zi";
import { Button, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";

export default function Root() {
  setTheme(defaultTheme);

  const page = zi.signal("home");
  let current: any = null;
  (globalThis as any).__zi_navigate = (key: string) => page.set(key);

  const container = zi.h(Column, { gap: 8, padding: 16 });
  zi.createEffect(function () {
    var key = page();
    var builder = key === "about" ? AboutPage : HomePage;
    var next = zi.createRoot(function () { return builder(); });
    zi.setChildren(container, [next.value]);
    current?.dispose();
    current = next;
  });

  const quit = zi.h(Button, {
    text: "Quit",
    onClick: () => zi.exit(0),
  });

  return zi.h(Column, { gap: 8, padding: 16 }, container, quit);
}
