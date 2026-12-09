// breathing-light — the IoT "呼吸灯" stress example from the declarative-
// transitions design (docs/design/declarative-transitions.md §4.6).
//
// Validates the headline performance contract: a continuous, infinite
// animation runs entirely on the COMPOSITOR FAST PATH. Each light breathes
// via `opacity` + `scale` (fast channels → only `compositor_dirty`, zero
// DisplayList rebuild, zero relayout, no per-frame JS — the player ticks
// in Zig). The cyan glow is a static CSS box-shadow string; staggered
// `delay` per light gives an out-of-phase wave.
//
// Run:  zi run --app=examples/breathing-light/App.tsx

import { Box, Column, Row, Text } from "zi";
import { Button, setTheme } from "zi/ui";
import defaultTheme from "zi/ui/themes/default";

// Default theme so <Button> renders with hover/press states.
setTheme(defaultTheme);

// One breathing cycle: dim+small → bright+large, eased both ways, forever,
// reversing each iteration (CSS `ease-in-out infinite alternate`).
function breatheSpec(delay: number) {
  return {
    keyframes: {
      "0%": { opacity: 0.35, scale: 0.82 },
      "100%": { opacity: 1.0, scale: 1.12 },
    },
    duration: 1500,
    easing: "ease-in-out" as const,
    iteration: "infinite" as const,
    direction: "alternate" as const,
    delay,
  };
}

// A single circular light. `ref` hands back the int element id at construct
// time; we start its infinite breathe animation right there.
function light(delay: number) {
  return zi.h(Box, {
    style: {
      width: 96,
      height: 96,
      radius: 48,
      background: "#22d3ee",
      // CSS box-shadow STRING (paren-safe rgba) — the cyan glow halo.
      boxShadow: "0 0 32px 10px rgba(34, 211, 238, 0.65)",
    },
    ref: (id: number) => {
      zi.animate(id, breatheSpec(delay), { fireAndForget: true });
    },
  });
}

const title = <Text text="呼吸灯 · opacity + scale (compositor fast path, infinite alternate)" style={{ color: "#e2e8f0", font_size: 18 }} />;

// Three lights, phase-shifted by 400 ms each → a gentle left-to-right wave.
const lights = zi.h(
  Row,
  { gap: 40, align: "center", justify: "center" },
  light(0),
  light(400),
  light(800),
);

const quit = zi.h(Button, {
  text: "Quit",
  onClick: () => zi.exit(0),
});

zi.mount(
  zi.h(
    Column,
    {
      gap: 48,
      padding: 56,
      align: "center",
      justify: "center",
      style: { background: "#0b1020" },
    },
    title,
    lights,
    quit,
  ),
);
