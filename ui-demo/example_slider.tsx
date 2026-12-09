import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { NumberInput, Slider } from "zi/ui";

// examples/ui-demo/example_slider.zui — Slider + NumberInput showcase.
//
// Two related "set-a-number" controls together: the Slider for
// continuous tweaking and the NumberInput for keyboard-precise entry.
// A shared signal demonstrates that they're interchangeable form
// inputs writing into the same value.

export function sliderPage() {
  var vol      = zi.signal(35);
  var fineVal  = zi.signal(0.6);
  var stepVal  = zi.signal(20);
  var shared   = zi.signal(50);
  var qty      = zi.signal(1);

  function row(label, content) {
    return <Row gap={16} align="center">
      <Box style={{ width: { px: 160 } }}><Text text={label}/></Box>
      <Box flex>{content}</Box>
    </Row>;
  }

  var volLabel  = <Text/>;
  zi.createEffect(function () { zi.setText(volLabel,  "value: " + vol());     });
  var fineLabel = <Text/>;
  zi.createEffect(function () { zi.setText(fineLabel, "value: " + fineVal()); });
  var stepLabel = <Text/>;
  zi.createEffect(function () { zi.setText(stepLabel, "value: " + stepVal()); });
  var sharedLabel = <Text/>;
  zi.createEffect(function () { zi.setText(sharedLabel, "value: " + shared()); });
  var qtyLabel = <Text/>;
  zi.createEffect(function () { zi.setText(qtyLabel, "qty: " + qty()); });

  return <Column gap={20}>
    {pageHeader("Slider · NumberInput", "Drag, click-to-jump, or type. All three bind via `value={signal}` or `field={form.field}`.")}

    {sectionLabel("SLIDER")}
    {row("0..100, step 1",      <Column gap={4}><Slider value={vol}/>{volLabel}</Column>)}
    {row("0..1, step 0.01",     <Column gap={4}><Slider min={0} max={1} step={0.01} value={fineVal}/>{fineLabel}</Column>)}
    {row("0..100, step 10",     <Column gap={4}><Slider min={0} max={100} step={10} value={stepVal}/>{stepLabel}</Column>)}
    {row("Disabled",            <Slider value={zi.signal(70)} disabled/>)}

    {sectionLabel("NUMBER INPUT")}
    {row("0..100, step 1",      <NumberInput value={qty} min={0} max={100}/>)}
    {row("Width override",      <NumberInput value={zi.signal(42)} min={0} max={999} width={120}/>)}
    {row("Fractional (step 0.5)", <NumberInput value={zi.signal(3.5)} min={0} max={10} step={0.5}/>)}

    {sectionLabel("SHARED SIGNAL — Slider + NumberInput WRITE the same value")}
    {row("Slider",      <Slider value={shared} min={0} max={100}/>)}
    {row("NumberInput", <NumberInput value={shared} min={0} max={100}/>)}
    {row("Current",     sharedLabel)}
  </Column>;
}

export {};
