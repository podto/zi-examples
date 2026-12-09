import { Box, Column, Text } from "zi";
import { pageHeader } from "./_shared.tsx";
import { Accordion } from "zi/ui";

// examples/ui-demo/example_accordion.zui — the ui-demo preview page for
// the Accordion component. zuic concatenates it ahead of Demo.zui (see
// build.zig), so `accordionPage` is in scope for Demo.zui's nav + page
// map. It only declares a function — no top-level side effects.
//
// `<Accordion/>` is a component (src/ui/accordion/), registered in
// `zi.components` and used as JSX like any built-in tag.
//
// The page shows one `<Accordion/>` with three sections; each `content`
// is a small widget (a Text, or a Column of text) swapped in/out as the
// section opens and closes.

export function accordionPage() {
  // Per-section content — any widget id works; Accordion shows it only
  // while that section is open.
  var about = <Text text="Accordion stacks collapsible sections — click a header to expand it." />;
  var howto = <Column gap={6}>
    <Text text="Each header is a ui.Control; clicking it toggles the section." />
    <Text text="The chevron glyph swaps ▸ → ▾ (zi has no rotation transform)." />
  </Column>;
  var modes = <Text text="Single-collapsible by default — opening one closes the rest. Pass multiple={true} to open several." />;

  return <Column gap={12}>
    {pageHeader("Accordion", "Composed on ui.Control — click a header to expand a section.")}

    <Box alignSelf="start" style={{ width: { px: 380 } }}>
      <Accordion items={[
        { label: "About",      value: "about", content: about },
        { label: "How it works", value: "howto", content: howto },
        { label: "Modes",      value: "modes", content: modes },
      ]} onChange={(value)=>{console.log(value)}} />
    </Box>
  </Column>;
}

export {};
