import { Column, Text } from "zi";
import { Button } from "zi/ui";

/** 被测组件 —— 故意做成最小形状:一个计数 + 一个加一按钮。 */
export function Counter() {
  const n = zi.signal(0);
  const label = <Text/>;
  zi.createEffect(() => zi.setText(label, `Count = ${n()}`));
  return (
    <Column style={{ padding: 16, gap: 8 }}>
      {label}
      <Button text="+1" onClick={() => n.set(n() + 1)} />
    </Column>
  );
}
