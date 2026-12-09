import { Box, Column, Image, Row } from "zi";
import { Form } from "zi/headless";
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  BarChart,
  Breadcrumb,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Carousel,
  Checkbox,
  CheckboxGroup,
  Code,
  CodeEditor,
  Combobox,
  CommandPalette,
  ContextMenu,
  Counters,
  DataTable,
  DatePicker,
  DateRangePicker,
  Dialog,
  Divider,
  Drawer,
  DropZone,
  EditorHint,
  Empty,
  Field,
  FindBar,
  FormError,
  GotIt,
  GroupHeader,
  InlineCode,
  Input,
  Inspector,
  Kbd,
  Led,
  LineChart,
  Link,
  Menu,
  MenuBar,
  MessageDialog,
  Meter,
  MultiSelect,
  NavItem,
  NumberInput,
  Pagination,
  Pane,
  PaneBody,
  PaneFoot,
  PaneHead,
  PaneSpacer,
  PaneToolbar,
  PaneToolbarSep,
  PieChart,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  RangeSlider,
  Ring,
  Search,
  Select,
  Skeleton,
  Slider,
  Spacer,
  Spinner,
  Splitter,
  StatusBar,
  Stepper,
  StripeButton,
  Switch,
  TabBar,
  Table,
  Tabs,
  Tag,
  TagInput,
  Text,
  Textarea,
  Toaster,
  ToggleGroup,
  Toolbar,
  ToolbarButton,
  ToolbarSep,
  ToolWindowStripe,
  Tooltip,
  Tree,
  VirtualList,
  icons,
} from "zi/ui";

function demoBlock(title: string, node: number) {
  return (
    <Column style={{ gap: 8, padding: 12, flexShrink: 0 }}>
      <Text text={title} style={{ fontSize: 13, fontWeight: 600, flexShrink: 0 }} />
      {node}
    </Column>
  );
}

export function buildLayoutExamples() {
  // @example Accordion
  const accordion = (
    <Accordion
      defaultValue="general"
      items={[
        { label: "常规设置", value: "general", content: <Text text="启动时恢复上次会话" /> },
        { label: "网络代理", value: "proxy", content: <Text text="直连或使用系统 HTTP 代理" /> },
      ]}
    />
  );
  // @end

  // @example Card
  const card = (
    <Card
      title="构建节点 #04"
      description="macOS arm64 · 在线"
      variant="panel"
      footer={<Text text="最近心跳: 2 秒前" />}
    >
      <Text text="CPU 占用 34%，剩余磁盘 128 GB" />
    </Card>
  );
  // @end

  // @example Pane, PaneHead, PaneBody, PaneFoot, PaneToolbar, PaneToolbarSep, PaneSpacer
  const pane = (
    <Pane width={360} divider="left" style={{ height: 200 }}>
      <PaneHead title="任务队列" divider>
        <Button text="刷新" size="slim" variant="ghost" />
      </PaneHead>
      <PaneToolbar>
        <ToolbarButton icon={icons.plus} onClick={() => {}} />
        <PaneToolbarSep />
        <PaneSpacer />
        <Text text="运行中" />
      </PaneToolbar>
      <PaneBody>
        <Box style={{ padding: 12 }}>
          <Text text="worker-1: 正在同步索引…" />
        </Box>
      </PaneBody>
      <PaneFoot count={12} note="已就绪" />
    </Pane>
  );
  // @end

  // @example Spacer
  const spacerRow = (
    <Row style={{ width: 280 }}>
      <Text text="左侧标题" />
      <Spacer />
      <Badge tone="primary" text="v1.2" />
    </Row>
  );
  // @end

  // @example Divider
  const divider = (
    <Column style={{ gap: 8, width: 240 }}>
      <Text text="上方分组" />
      <Divider />
      <Text text="下方分组" />
    </Column>
  );
  // @end

  // @example GroupHeader
  const groupOpen = zi.signal(true);
  const groupHeader = (
    <GroupHeader
      title="高级参数"
      collapsible
      open={groupOpen}
      actions={[<Button text="重置" size="slim" variant="ghost" />]}
    />
  );
  // @end

  // @example Splitter
  const sizes = zi.signal([35, 65]);
  const splitter = (
    <Splitter.Root direction="row" value={sizes} style={{ width: 380, height: 110 }}>
      <Splitter.Panel min={20}>
        <Box style={{ padding: 8 }}><Text text="侧栏 35%" /></Box>
      </Splitter.Panel>
      <Splitter.Handle />
      <Splitter.Panel min={30}>
        <Box style={{ padding: 8 }}><Text text="主画布 65%" /></Box>
      </Splitter.Panel>
    </Splitter.Root>
  );
  // @end

  // @example ToolWindowStripe, StripeButton
  const activeTool = zi.signal("explorer");
  const stripe = (
    <ToolWindowStripe
      side="left"
      top={[
        <StripeButton
          icon={icons.settings}
          selected={() => activeTool() === "explorer"}
          onClick={() => activeTool.set("explorer")}
        />,
        <StripeButton
          icon={icons.search}
          selected={() => activeTool() === "search"}
          onClick={() => activeTool.set("search")}
        />,
      ]}
    />
  );
  // @end

  // @example StatusBar
  const branch = zi.signal("main");
  const statusBar = (
    <StatusBar
      left={[() => `分支: ${branch()}`, { text: "0 错误", onClick: () => {} }]}
      right={["UTF-8", "LF", "Zig 0.17"]}
    />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Accordion", accordion),
    demoBlock("Card", card),
    demoBlock("Pane Family", pane),
    demoBlock("Spacer", spacerRow),
    demoBlock("Divider", divider),
    demoBlock("GroupHeader", groupHeader),
    demoBlock("Splitter", splitter),
    demoBlock("ToolWindowStripe & StripeButton", <Box style={{ height: 140 }}>{stripe}</Box>),
    demoBlock("StatusBar", statusBar),
  ]);
}

export function buildActionExamples() {
  // @example Button
  const busy = zi.signal(false);
  const button = (
    <Row style={{ gap: 8 }}>
      <Button text="保存配置" variant="primary" icon={icons.check} onClick={() => busy.set(!busy())} />
      <Button text="提交中" variant="default" loading={busy} />
      <Button text="删除" variant="danger" size="sm" />
    </Row>
  );
  // @end

  // @example ButtonGroup
  const buttonGroup = (
    <ButtonGroup
      items={[
        { text: "日", onClick: () => {} },
        { text: "周", onClick: () => {} },
        { text: "月", onClick: () => {} },
      ]}
      toggle
    />
  );
  // @end

  // @example ToggleGroup
  const viewMode = zi.signal("table");
  const toggleGroup = (
    <ToggleGroup
      value={viewMode}
      options={[
        { label: "表格", value: "table" },
        { label: "时间线", value: "timeline" },
        { label: "JSON", value: "json" },
      ]}
    />
  );
  // @end

  // @example Toolbar, ToolbarButton, ToolbarSep
  const pinned = zi.signal(true);
  const toolbar = (
    <Toolbar variant="floating">
      <ToolbarButton icon={icons.plus} onClick={() => {}} />
      <ToolbarButton icon={icons.check} checked={pinned} onClick={() => pinned.set(!pinned())} />
      <ToolbarSep />
      <ToolbarButton icon={icons.trash} onClick={() => {}} />
    </Toolbar>
  );
  // @end

  // @example Link
  const link = (
    <Link text="查看协议规范" icon="external" onClick={() => {}} />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Button", button),
    demoBlock("ButtonGroup", buttonGroup),
    demoBlock("ToggleGroup", toggleGroup),
    demoBlock("Toolbar", toolbar),
    demoBlock("Link", link),
  ]);
}

export function buildInputExamples() {
  // @example Input
  const host = zi.signal("127.0.0.1");
  const input = (
    <Input
      value={host}
      placeholder="输入监听地址"
      prefix={icons.search}
      error={() => (host().length === 0 ? "监听地址不能为空" : false)}
    />
  );
  // @end

  // @example Textarea
  const notes = zi.signal("第一行备注");
  const textarea = (
    <Textarea
      value={notes}
      placeholder="输入多行说明…"
      minRows={2}
      maxRows={6}
      autoResize
    />
  );
  // @end

  // @example NumberInput
  const port = zi.signal(8080);
  const numberInput = (
    <NumberInput value={port} min={1} max={65535} step={1} width={140} />
  );
  // @end

  // @example Search
  const keyword = zi.signal("");
  const matchCase = zi.signal(false);
  const search = (
    <Search
      value={keyword}
      placeholder="搜索日志…"
      options={[{ icon: icons.check, label: "区分大小写", checked: matchCase }]}
      onSubmit={(q) => keyword.set(q)}
    />
  );
  // @end

  // @example TagInput
  const tags = zi.signal(["zig", "quickjs"]);
  const tagInput = (
    <TagInput value={tags} placeholder="输入标签后回车" maxTags={8} />
  );
  // @end

  // @example Field
  const username = zi.signal("admin");
  const field = (
    <Field label="管理员账号" hint="用于本地控制台登录" labelWidth={96}>
      <Input value={username} />
    </Field>
  );
  // @end

  // @example FormError
  const form = Form.create({
    initialValues: { email: "" },
    validate: (v) => (!v.email.includes("@") ? { email: "请输入合法邮箱地址" } : {}),
    onSubmit: () => {},
  });
  const emailField = form.field("email");
  const formBox = (
    <Column style={{ gap: 6, width: 280 }}>
      <Input field={emailField} placeholder="name@example.com" />
      <FormError field={emailField} />
    </Column>
  );
  // @end

  // @example DropZone
  const dropZone = (
    <DropZone
      accept={[".json", ".yaml"]}
      label="拖入配置文件 (.json / .yaml)"
      height={84}
      onFile={(path, name) => console.log(path, name)}
    />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Input", input),
    demoBlock("Textarea", textarea),
    demoBlock("NumberInput", numberInput),
    demoBlock("Search", search),
    demoBlock("TagInput", tagInput),
    demoBlock("Field", field),
    demoBlock("FormError", formBox),
    demoBlock("DropZone", dropZone),
  ]);
}

export function buildChoiceExamples() {
  // @example Checkbox
  const autoStart = zi.signal(true);
  const checkbox = (
    <Checkbox label="开机自动启动守护进程" checked={autoStart} hint="仅当前用户生效" />
  );
  // @end

  // @example CheckboxGroup
  const protocols = zi.signal(["http2", "grpc"]);
  const checkboxGroup = (
    <CheckboxGroup
      value={protocols}
      direction="x"
      options={[
        { label: "HTTP/1.1", value: "http1" },
        { label: "HTTP/2", value: "http2" },
        { label: "gRPC", value: "grpc" },
      ]}
    />
  );
  // @end

  // @example Radio
  const radioOn = zi.signal(true);
  const radio = (
    <Radio label="使用系统证书库" checked={radioOn} onChange={() => radioOn.set(true)} />
  );
  // @end

  // @example RadioGroup
  const logLevel = zi.signal("info");
  const radioGroup = (
    <RadioGroup
      value={logLevel}
      direction="x"
      options={[
        { label: "Debug", value: "debug" },
        { label: "Info", value: "info" },
        { label: "Warn", value: "warn" },
      ]}
    />
  );
  // @end

  // @example Switch
  const darkEnabled = zi.signal(false);
  const toggle = (
    <Switch label="深色界面模式" checked={darkEnabled} />
  );
  // @end

  // @example Select
  const region = zi.signal("ap-east");
  const select = (
    <Select
      value={region}
      options={[
        { label: "亚太东部", value: "ap-east", secondary: "12ms" },
        { label: "美西硅谷", value: "us-west", secondary: "118ms" },
      ]}
    />
  );
  // @end

  // @example Combobox
  const targetHost = zi.signal("");
  const combobox = (
    <Combobox
      value={targetHost}
      placeholder="选择或输入节点主机"
      options={() => ["edge-01.internal", "edge-02.internal", "db-replica.internal"]}
    />
  );
  // @end

  // @example MultiSelect
  const selectedRoles = zi.signal(["reader", "metrics"]);
  const multiSelect = (
    <MultiSelect
      value={selectedRoles}
      searchable
      placeholder="选择权限角色"
      options={[
        { label: "只读访客", value: "reader" },
        { label: "指标监控", value: "metrics" },
        { label: "集群管理", value: "admin" },
      ]}
    />
  );
  // @end

  // @example Slider
  const volume = zi.signal(65);
  const slider = (
    <Slider value={volume} min={0} max={100} step={5} />
  );
  // @end

  // @example RangeSlider
  const latencyWindow = zi.signal<[number, number]>([20, 80]);
  const rangeSlider = (
    <RangeSlider value={latencyWindow} min={0} max={200} step={10} />
  );
  // @end

  // @example Calendar
  const calDate = zi.signal("2026-12-08");
  const calendar = (
    <Calendar mode="single" value={calDate} weekStartsOn={1} />
  );
  // @end

  // @example DatePicker
  const pickedDate = zi.signal<string | null>("2026-12-08");
  const datePicker = (
    <DatePicker value={pickedDate} clearable placeholder="选择发布日期" />
  );
  // @end

  // @example DateRangePicker
  const dateRange = zi.signal<[string | null, string | null]>(["2026-12-01", "2026-12-08"]);
  const dateRangePicker = (
    <DateRangePicker value={dateRange} presets clearable />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Checkbox", checkbox),
    demoBlock("CheckboxGroup", checkboxGroup),
    demoBlock("Radio", radio),
    demoBlock("RadioGroup", radioGroup),
    demoBlock("Switch", toggle),
    demoBlock("Select", select),
    demoBlock("Combobox", combobox),
    demoBlock("MultiSelect", multiSelect),
    demoBlock("Slider", slider),
    demoBlock("RangeSlider", rangeSlider),
    demoBlock("Calendar", calendar),
    demoBlock("DatePicker", datePicker),
    demoBlock("DateRangePicker", dateRangePicker),
  ]);
}

export function buildNavigationExamples() {
  // @example Tabs
  const activeTab = zi.signal("headers");
  const tabs = (
    <Tabs
      value={activeTab}
      tabs={[
        { label: "请求头", value: "headers", content: <Text text="Content-Type: application/json" /> },
        { label: "响应体", value: "body", content: <Text text='{"ok": true}' /> },
      ]}
    />
  );
  // @end

  // @example TabBar
  const openFiles = zi.signal([
    { id: "app", label: "App.tsx", dirty: true },
    { id: "cfg", label: "zi.yaml" },
  ]);
  const currentFile = zi.signal<string | null>("app");
  const tabBar = (
    <TabBar
      items={openFiles}
      value={currentFile}
      onClose={(id) => openFiles.set(openFiles().filter((f) => f.id !== id))}
    />
  );
  // @end

  // @example MenuBar
  const menuBar = (
    <MenuBar
      menus={[
        {
          label: "文件",
          items: [
            { label: "新建窗口", value: "new", shortcut: "⌘N" },
            { separator: true },
            { label: "退出", value: "quit", danger: true },
          ],
        },
        {
          label: "帮助",
          items: [{ label: "关于", value: "about" }],
        },
      ]}
      onSelect={(val) => console.log("menu:", val)}
    />
  );
  // @end

  // @example Menu
  const menu = (
    <Menu
      items={[
        { label: "复制快照", value: "copy", shortcut: "⌘C" },
        { label: "导出 JSON", value: "export" },
        { separator: true },
        { label: "清空记录", value: "clear", danger: true },
      ]}
      onSelect={(val) => console.log(val)}
    >
      <Button text="更多操作" icon={icons.chevronDown} iconPosition="right" />
    </Menu>
  );
  // @end

  // @example ContextMenu
  const contextMenu = (
    <ContextMenu
      items={[
        { label: "重新连接", value: "reconnect" },
        { label: "复制节点 ID", value: "copy-id" },
      ]}
      onSelect={(val) => console.log(val)}
    >
      <Box style={{ padding: 10, border: { width: 1, color: "#8884" }, radius: 6 }}>
        <Text text="在此区域右键打开上下文菜单" />
      </Box>
    </ContextMenu>
  );
  // @end

  // @example CommandPalette
  const paletteOpen = zi.signal(false);
  const palette = (
    <Row style={{ gap: 8 }}>
      <Button text="打开命令面板" onClick={() => paletteOpen.set(true)} />
      <CommandPalette
        open={paletteOpen}
        hotkey={false}
        placeholder="输入命令名称…"
        items={[
          { id: "reload", label: "重新加载配置", group: "系统", shortcut: "⌘R" },
          { id: "theme", label: "切换深浅色主题", group: "外观" },
        ]}
        onSelect={(item) => console.log(item.id)}
      />
    </Row>
  );
  // @end

  // @example Breadcrumb
  const breadcrumb = (
    <Breadcrumb
      items={[
        { label: "集群", onClick: () => {} },
        { label: "ap-east-1", onClick: () => {} },
        { label: "网关实例" },
      ]}
    />
  );
  // @end

  // @example NavItem
  const activeNav = zi.signal("overview");
  const navList = (
    <Column style={{ gap: 4, width: 200 }}>
      <NavItem
        label="总览监控"
        icon={<Image src={icons.info} vector width={16} height={16} />}
        count={4}
        active={() => activeNav() === "overview"}
        onClick={() => activeNav.set("overview")}
      />
      <NavItem
        label="告警规则"
        count={1}
        active={() => activeNav() === "alerts"}
        onClick={() => activeNav.set("alerts")}
      />
    </Column>
  );
  // @end

  // @example Pagination
  const page = zi.signal(1);
  const pagination = (
    <Pagination page={page} total={120} pageSize={10} />
  );
  // @end

  // @example Stepper
  const step = zi.signal(1);
  const stepper = (
    <Stepper steps={["校验配置", "预检连接", "灰度下发"]} current={step} />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Tabs", tabs),
    demoBlock("TabBar", tabBar),
    demoBlock("MenuBar", menuBar),
    demoBlock("Menu", menu),
    demoBlock("ContextMenu", contextMenu),
    demoBlock("CommandPalette", palette),
    demoBlock("Breadcrumb", breadcrumb),
    demoBlock("NavItem", navList),
    demoBlock("Pagination", pagination),
    demoBlock("Stepper", stepper),
  ]);
}

export function buildOverlayExamples() {
  // @example Dialog
  const dialogOpen = zi.signal(false);
  const dialogDemo = (
    <Row style={{ gap: 8 }}>
      <Button text="打开对话框" onClick={() => dialogOpen.set(true)} />
      <Dialog
        open={dialogOpen}
        title="新建工作区"
        actions={[
          { text: "取消", onClick: () => dialogOpen.set(false) },
          { text: "创建", variant: "primary", onClick: () => dialogOpen.set(false) },
        ]}
      >
        <Text text="确认在当前目录下初始化工程配置？" />
      </Dialog>
    </Row>
  );
  // @end

  // @example MessageDialog
  const msgOpen = zi.signal(false);
  const rememberChoice = zi.signal(false);
  const msgDialogDemo = (
    <Row style={{ gap: 8 }}>
      <Button text="危险确认弹窗" variant="danger" onClick={() => msgOpen.set(true)} />
      <MessageDialog
        open={msgOpen}
        kind="warning"
        title="清空本地缓存？"
        message="清空后下次启动将重新拉取全量远端索引。"
        doNotAsk={{ label: "不再提示", checked: rememberChoice }}
        actions={[
          { text: "取消", onClick: () => msgOpen.set(false) },
          { text: "清空", variant: "danger", onClick: () => msgOpen.set(false) },
        ]}
      />
    </Row>
  );
  // @end

  // @example Drawer
  const drawerOpen = zi.signal(false);
  const drawerDemo = (
    <Row style={{ gap: 8 }}>
      <Button text="打开侧边抽屉" onClick={() => drawerOpen.set(true)} />
      <Drawer open={drawerOpen} title="连接详情" placement="right" size={320}>
        <Box style={{ padding: 12 }}>
          <Text text="TLS 1.3 · ALPN h2" />
        </Box>
      </Drawer>
    </Row>
  );
  // @end

  // @example Popover
  const popOpen = zi.signal(false);
  const popover = (
    <Popover
      open={popOpen}
      placement="bottom"
      content={
        <Column style={{ gap: 6, padding: 8 }}>
          <Text text="采样率: 100 Hz" />
          <Button text="关闭" size="slim" onClick={() => popOpen.set(false)} />
        </Column>
      }
    >
      <Button text="查看过滤参数" onClick={() => popOpen.set(!popOpen())} />
    </Popover>
  );
  // @end

  // @example Tooltip
  const tooltip = (
    <Tooltip tip="立即同步远端分支" shortcut="⌘T" placement="top">
      <Button text="同步仓库" />
    </Tooltip>
  );
  // @end

  // @example EditorHint
  const editorHint = (
    <EditorHint
      status="warning"
      header="检测到未保存更改"
      text="切换分支前建议先提交或暂存工作区修改。"
      hint="按 ⌘S 立即保存"
    />
  );
  // @end

  // @example GotIt
  const gotItOpen = zi.signal(false);
  const gotItAnchor = <Button text="功能引导锚点" onClick={() => gotItOpen.set(!gotItOpen())} />;
  const gotIt = (
    <Row style={{ gap: 8 }}>
      {gotItAnchor}
      <GotIt
        anchor={gotItAnchor}
        open={gotItOpen}
        step="01/02"
        header="实时性能面板"
        text="点击此处可随时查看帧耗时与内存统计。"
        onGotIt={() => gotItOpen.set(false)}
      />
    </Row>
  );
  // @end

  // @example Alert
  const alert = (
    <Alert
      kind="info"
      title="证书即将到期"
      actions={[{ text: "立即续期", onClick: () => {} }]}
    >
      当前节点 mTLS 客户端证书将在 7 天后过期。
    </Alert>
  );
  // @end

  // @example Toaster
  const toasterDemo = (
    <Row style={{ gap: 8 }}>
      <Toaster />
      <Button
        text="推送通知"
        onClick={() => zi.toast.push({ title: "配置已热重载", kind: "success" })}
      />
    </Row>
  );
  // @end

  // @example Progress
  const pct = zi.signal(68);
  const progress = (
    <Progress value={pct} label="正在下载构建产物" hint="68%" tone="primary" />
  );
  // @end

  // @example Spinner
  const spinner = (
    <Row style={{ gap: 8 }}>
      <Spinner size="sm" />
      <Spinner size="md" />
    </Row>
  );
  // @end

  // @example Skeleton
  const skeleton = (
    <Column style={{ gap: 6, width: 220 }}>
      <Skeleton variant="text" width={160} />
      <Skeleton variant="block" width={220} height={36} />
    </Column>
  );
  // @end

  // @example Empty
  const empty = (
    <Empty
      title="暂无活动连接"
      desc="启动本地监听或添加上游节点后将在此显示实时流。"
      action={<Button text="新建连接" variant="primary" size="sm" />}
    />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Dialog", dialogDemo),
    demoBlock("MessageDialog", msgDialogDemo),
    demoBlock("Drawer", drawerDemo),
    demoBlock("Popover", popover),
    demoBlock("Tooltip", tooltip),
    demoBlock("EditorHint", editorHint),
    demoBlock("GotIt", gotIt),
    demoBlock("Alert", alert),
    demoBlock("Toaster", toasterDemo),
    demoBlock("Progress", progress),
    demoBlock("Spinner", spinner),
    demoBlock("Skeleton", skeleton),
    demoBlock("Empty", empty),
  ]);
}

export function buildDataExamples() {
  // @example Text
  const selectableText = (
    <Text text="支持鼠标拖选与右键复制的主题化文本" selectable />
  );
  // @end

  // @example InlineCode
  const inlineCode = (
    <Row style={{ gap: 6 }}>
      <Text text="运行命令:" />
      <InlineCode text="zi test --filter=smoke" />
    </Row>
  );
  // @end

  // @example Kbd
  const kbd = (
    <Kbd keys={["⌘", "Shift", "P"]} />
  );
  // @end

  // @example Badge
  const badge = (
    <Row style={{ gap: 8 }}>
      <Badge dot tone="success">ONLINE</Badge>
      <Badge variant="count" tone="danger" text={3} />
    </Row>
  );
  // @end

  // @example Tag
  const tag = (
    <Tag text="production" tone="primary" dot onRemove={() => {}} />
  );
  // @end

  // @example Avatar
  const avatar = (
    <Row style={{ gap: 8 }}>
      <Avatar name="Ada Lovelace" size="md" status="success" tone="primary" />
      <Avatar name="Grace Hopper" size="sm" shape="circle" />
    </Row>
  );
  // @end

  // @example Led
  const led = (
    <Row style={{ gap: 8 }}>
      <Led tone="ok" />
      <Led tone="warn" />
      <Led tone="rec" />
    </Row>
  );
  // @end

  // @example Meter
  const load = zi.signal(0.72);
  const meter = (
    <Meter value={load} segments={12} warn={0.65} crit={0.85} style={{ width: 180 }} />
  );
  // @end

  // @example Inspector
  const inspector = (
    <Inspector
      rows={() => [
        { sec: "连接属性" },
        { k: "协议", v: "HTTP/2" },
        { k: "往返时延", v: "14.2 ms", mono: true },
      ]}
    />
  );
  // @end

  // @example Counters
  const counters = (
    <Counters
      variant="stat"
      rows={() => [
        { k: "QPS", v: "12,480", d: "+8.2%", tone: "up" },
        { k: "错误率", v: "0.02%", d: "-0.01%", tone: "down" },
      ]}
    />
  );
  // @end

  // @example Table
  const tableRows = [
    { host: "gw-01", rtt: "9 ms", state: "ready" },
    { host: "gw-02", rtt: "15 ms", state: "ready" },
  ];
  const table = (
    <Table
      maxHeight={120}
      columns={[
        { key: "host", label: "节点", width: 120 },
        { key: "rtt", label: "延迟", width: 90, align: "right" },
        { key: "state", label: "状态", width: 90 },
      ]}
      data={tableRows}
    />
  );
  // @end

  // @example DataTable
  const sortKey = zi.signal<string | null>("latency");
  const sortDir = zi.signal<"asc" | "desc" | null>("asc");
  const dataTable = (
    <DataTable
      maxHeight={140}
      zebra
      sortKey={sortKey}
      sortDir={sortDir}
      columns={[
        { key: "id", label: "ID", width: 70 },
        { key: "service", label: "服务名", width: 140, sortable: true },
        { key: "latency", label: "P99 (ms)", width: 100, align: "right", sortable: true },
      ]}
      data={() => [
        { id: 1, service: "auth-api", latency: 11 },
        { id: 2, service: "edge-proxy", latency: 4 },
      ]}
    />
  );
  // @end

  // @example Tree
  const selectedNode = zi.signal<string | null>("src");
  const tree = (
    <Tree
      selectedId={selectedNode}
      roots={() => [
        { id: "src", label: "src", icon: "folder", hasChildren: true },
        { id: "zi.yaml", label: "zi.yaml", icon: "file" },
      ]}
      getChildren={(id) =>
        id === "src" ? [{ id: "src/App.tsx", label: "App.tsx", icon: "file" }] : []
      }
      viewportHeight={110}
      style={{ width: 260 }}
    />
  );
  // @end

  // @example VirtualList
  const logItems = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    text: `[#${i + 1}] 握手完成 10.0.0.${i + 1}`,
  }));
  const virtualList = (
    <VirtualList
      items={logItems}
      maxHeight={120}
      estimatedItemHeight={28}
      renderItem={(item: { id: number; text: string }) => (
        <Row style={{ height: 28, padding: { top: 0, bottom: 0, left: 10, right: 10 } }}>
          <Text text={item.text} />
        </Row>
      )}
    />
  );
  // @end

  // @example Carousel
  const carousel = (
    <Carousel
      style={{ width: 260, height: 100 }}
      slides={[
        <Box style={{ padding: 16 }}><Text text="第一页: 吞吐概览" /></Box>,
        <Box style={{ padding: 16 }}><Text text="第二页: 节点拓扑" /></Box>,
      ]}
    />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Text", selectableText),
    demoBlock("InlineCode", inlineCode),
    demoBlock("Kbd", kbd),
    demoBlock("Badge", badge),
    demoBlock("Tag", tag),
    demoBlock("Avatar", avatar),
    demoBlock("Led", led),
    demoBlock("Meter", meter),
    demoBlock("Inspector", inspector),
    demoBlock("Counters", counters),
    demoBlock("Table", table),
    demoBlock("DataTable", dataTable),
    demoBlock("Tree", <Box style={{ height: 120 }}>{tree}</Box>),
    demoBlock("VirtualList", virtualList),
    demoBlock("Carousel", carousel),
  ]);
}

export function buildCodeChartExamples() {
  // @example Code
  const codeSnippet = (
    <Code
      language="json"
      format
      text='{"service":"zi-gateway","healthy":true,"workers":4}'
    />
  );
  // @end

  // @example CodeEditor
  const editor = (
    <CodeEditor
      language="ts"
      editable
      rows={6}
      lineNumbers
      findBar
      text={"export function ping(): string {\n  return \"pong\";\n}\n"}
      onChange={(next) => console.log("len:", next.length)}
    />
  );
  // @end

  // @example FindBar
  const findQuery = zi.signal("error");
  const matchCase = zi.signal(false);
  const findBar = (
    <FindBar
      value={findQuery}
      count="2 / 7"
      matchCase={matchCase}
      onNext={() => {}}
      onPrev={() => {}}
    />
  );
  // @end

  // @example LineChart
  const cpuSeries = zi.signal([18, 24, 21, 37, 42, 31, 28]);
  const lineChart = (
    <LineChart data={cpuSeries} width={240} height={80} smooth area />
  );
  // @end

  // @example BarChart
  const bucketCounts = zi.signal([12, 28, 45, 19, 8]);
  const barChart = (
    <BarChart data={bucketCounts} width={240} height={80} gap={4} radius={3} />
  );
  // @end

  // @example PieChart
  const ratioData = zi.signal([55, 30, 15]);
  const pieChart = (
    <PieChart data={ratioData} size={96} donut />
  );
  // @end

  // @example Ring
  const memUsage = zi.signal(74);
  const ring = (
    <Ring value={memUsage} size={72} showValue label="MEM" />
  );
  // @end

  return zi.h(Column, { style: { gap: 12 } }, [
    demoBlock("Code", codeSnippet),
    demoBlock("CodeEditor", <Box style={{ height: 180 }}>{editor}</Box>),
    demoBlock("FindBar", findBar),
    demoBlock("LineChart", lineChart),
    demoBlock("BarChart", barChart),
    demoBlock("PieChart", pieChart),
    demoBlock("Ring", ring),
  ]);
}

export const CATALOG_SECTIONS = [
  { id: "layout", label: "布局与窗格", count: 16, build: buildLayoutExamples },
  { id: "actions", label: "按钮与动作", count: 7, build: buildActionExamples },
  { id: "inputs", label: "输入与表单", count: 8, build: buildInputExamples },
  { id: "choices", label: "选择与日期", count: 13, build: buildChoiceExamples },
  { id: "navigation", label: "导航与菜单", count: 10, build: buildNavigationExamples },
  { id: "overlays", label: "弹层与反馈", count: 13, build: buildOverlayExamples },
  { id: "data", label: "数据与展示", count: 15, build: buildDataExamples },
  { id: "code-charts", label: "代码与图表", count: 7, build: buildCodeChartExamples },
] as const;

export type SectionId = (typeof CATALOG_SECTIONS)[number]["id"];
