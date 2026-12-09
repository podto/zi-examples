import { Column, Row, Text, Input, Textarea } from "zi";
import { pageHeader, sectionLabel } from "./_shared.tsx";
import { Button, Checkbox, CheckboxGroup, FormError, RadioGroup, Select, Switch, Toaster } from "zi/ui";
import { Form as FormHeadless } from "zi/headless";

Toaster();

// examples/ui-demo/example_form.tsx — Form 验证示例。
//
// 演示所有 input 原语与 Form field 绑定：
//   - Input / Textarea  — text
//   - RadioGroup        — 单选 (string)
//   - Select            — 下拉 (string|null)
//   - Switch            — boolean toggle
//   - Checkbox          — boolean toggle (与 Switch 相同语义)
//   - CheckboxGroup     — 多选 (string[])
//
// 绑定方式：field={form.field("name")}，无隐式 context，
// form.field() 返回 { value, set, error, touched, markTouched }，
// 组件各自读写，不涉及 Provider/Consumer。

export function formPage() {
  var form = FormHeadless.create({
    initialValues: {
      email:    "",
      password: "",
      role:     "user",
      country:  null,
      agree:    false,
      notify:   false,
      features: [],
      bio:      "",
    },
    validate: function (v) {
      var e: any = {};
      if (!v.email)                        e.email    = "Required";
      else if (!/.+@.+\..+/.test(v.email)) e.email    = "Invalid email";
      if (!v.password)                     e.password = "Required";
      else if (v.password.length < 6)      e.password = "Min 6 characters";
      if (!v.country)                      e.country  = "Pick a country";
      if (!v.agree)                        e.agree    = "Must accept terms";
      if (v.bio && v.bio.length > 200)     e.bio      = "Max 200 characters";
      return e;
    },
    onSubmit: function (values) {
      zi.toast.push({
        msg:  "Submitted: " + values.email + " (" + values.role + ") features=" + values.features.join(","),
        kind: "success",
      });
    },
  });

  var countryOpts = [
    { label: "China",         value: "cn" },
    { label: "United States", value: "us" },
    { label: "Japan",         value: "jp" },
    { label: "Germany",       value: "de" },
  ];
  var roleOpts = [
    { label: "User",  value: "user"  },
    { label: "Admin", value: "admin" },
  ];
  var featureOpts = [
    { label: "Render proxy", value: "proxy" },
    { label: "Anti-alias",   value: "aa"    },
    { label: "Mipmaps",      value: "mip"   },
  ];

  function fieldRow(label, control, name) {
    return <Column gap={4}>
      <Text text={label}/>
      {control}
      <FormError field={form.field(name)}/>
    </Column>;
  }

  return <Column gap={20}>
    {pageHeader("Form", "Schema-free validation: pure validate(values) → errors, blur-then-change feedback, <FormError> per field.")}

    {sectionLabel("LOGIN")}
    <Column gap={14} style={{ max_width: { px: 420 } }}>
      {fieldRow("Email",    <Input field={form.field("email")}    placeholder="you@example.com"/>, "email")}
      {fieldRow("Password", <Input field={form.field("password")} password={true} placeholder="••••••"/>, "password")}
      {fieldRow("Role",     <RadioGroup field={form.field("role")} options={roleOpts} direction="x"/>, "role")}
      {fieldRow("Country",  <Select field={form.field("country")} options={countryOpts} placeholder="Pick a country"/>, "country")}
      {fieldRow("Bio",      <Textarea field={form.field("bio")} rows={3} placeholder="Optional, max 200 chars"/>, "bio")}

      {/* Switch — boolean 绑定：与 Checkbox 完全对等，只是视觉不同 */}
      <Column gap={4}>
        <Switch field={form.field("agree")} label="I accept the terms"/>
        <FormError field={form.field("agree")}/>
      </Column>

      {/* Checkbox — 同样是 boolean field，field.value 是 signal(bool) */}
      <Column gap={4}>
        <Checkbox field={form.field("notify")} label="Email me about updates"/>
        <FormError field={form.field("notify")}/>
      </Column>

      {/* CheckboxGroup — 多选 string[] field；field.value 是 signal(string[]) */}
      {fieldRow("Features", <CheckboxGroup field={form.field("features")} options={featureOpts} direction="x"/>, "features")}

      <Row gap={8}>
        <Button text="Submit" variant="primary" onClick={form.handleSubmit}/>
        <Button text="Reset"  variant="ghost"   onClick={form.reset}/>
      </Row>
    </Column>
  </Column>;
}

export {};
