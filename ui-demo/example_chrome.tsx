import { Box, Column, Row, Text } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Avatar, Badge, Button, Card, Pagination } from "zi/ui";

// examples/ui-demo/example_chrome.zui — Badge / Avatar / Card /
// Pagination showcase. Four small "page chrome" primitives in one
// place so the reader can compare visual weight + interactions.

export function chromePage() {
  var qty   = zi.signal(1);
  var page  = zi.signal(1);
  var page2 = zi.signal(7);

  function row(label, content) {
    return <Row gap={16} align="center">
      <Box style={{ width: { px: 160 } }}><Text text={label}/></Box>
      <Box flex>{content}</Box>
    </Row>;
  }

  return <Column gap={20}>
    {pageHeader("Chrome", "Page-shell primitives — Badge, Avatar, Card, Pagination.")}

    {sectionLabel("BADGE")}
    {row("Count",        <Row gap={8} align="center"><Badge>3</Badge><Badge>27</Badge><Badge>99+</Badge></Row>)}
    {row("Tones",        <Row gap={8} align="center">
      <Badge tone="default">default</Badge>
      <Badge tone="primary">primary</Badge>
      <Badge tone="success">success</Badge>
      <Badge tone="warning">warning</Badge>
      <Badge tone="danger">danger</Badge>
    </Row>)}
    {row("Status dots",  <Row gap={10} align="center">
      <Badge variant="dot" tone="default"/>
      <Badge variant="dot" tone="primary"/>
      <Badge variant="dot" tone="success"/>
      <Badge variant="dot" tone="warning"/>
      <Badge variant="dot" tone="danger"/>
    </Row>)}
    {row("Small",        <Row gap={8} align="center"><Badge size="sm">NEW</Badge><Badge size="sm" tone="danger">BETA</Badge></Row>)}

    {sectionLabel("AVATAR")}
    {row("Sizes (square)", <Row gap={10} align="center">
      <Avatar name="SM" size="sm"/>
      <Avatar name="MD"/>
      <Avatar name="LG" size="lg"/>
      <Avatar name="Custom" size={48}/>
    </Row>)}
    {row("Tones",        <Row gap={10} align="center">
      <Avatar name="AL" tone="primary"/>
      <Avatar name="GH" tone="success"/>
      <Avatar name="AT" tone="warning" size="lg"/>
      <Avatar name="JD" tone="danger"/>
    </Row>)}
    {row("Circle",       <Row gap={10} align="center">
      <Avatar name="Ada Lovelace" size="md" shape="circle"/>
      <Avatar name="Grace Hopper" size="lg" shape="circle"/>
    </Row>)}
    {row("With status",  <Row gap={14} align="center">
      <Avatar name="Ada Lovelace" size="lg" status="success"/>
      <Avatar name="Grace Hopper" size="lg" status="warning"/>
      <Avatar name="Offline User" size="lg" status="danger"/>
    </Row>)}

    {sectionLabel("CARD")}
    <Row gap={12} align="start">
      <Box flex><Card title="Panel" description="default — outlined flat surface">
        <Text text="Mirrors theme-preview's section.panel. Body uses tokens.bg.subtle and a 1 px border-default."/>
      </Card></Box>
      <Box flex><Card title="Elevated" variant="elevated" description="+ drop shadow">
        <Text text="Same chrome, lifted off the page with a shadow."/>
      </Card></Box>
      <Box flex><Card title="Filled" variant="filled" description="surface bg, no border">
        <Text text="Quietest variant — good for embedded panels."/>
      </Card></Box>
    </Row>
    <Card
      title="With footer"
      description="action bar via the footer prop"
      footer={<Row gap={8} justify="end"><Button variant="ghost">Cancel</Button><Button variant="primary">Save</Button></Row>}>
      <Text text="Cards with a footer are good for editable forms or confirmations."/>
    </Card>

    {sectionLabel("PAGINATION")}
    {row("Small (12 pages)",  <Pagination page={page}  total={120}  pageSize={10}/>)}
    {row("Large (50 pages)",  <Pagination page={page2} total={1000} pageSize={20} siblingCount={1}/>)}
    {row("Tight (no siblings)", <Pagination page={zi.signal(5)} total={1000} pageSize={50} siblingCount={0}/>)}
  </Column>;
}

export {};
