import { Column, ListView, Text } from "zi";

const count = 1000;
const selected = <Text>Selected: none</Text>;

const list = (
  <ListView
    itemCount={count}
    rowHeight={24}
    viewportHeight={480}
    getText={(index) => `Request ${index + 1}`}
    onSelect={(index) => zi.setText(selected, `Selected: Request ${index + 1}`)}
    style={{ width: 360, height: 480 }}
  />
);

zi.mount(
  <Column style={{ padding: 16, gap: 8 }}>
    <Text>{count} virtualized rows</Text>
    {selected}
    {list}
  </Column>,
);
