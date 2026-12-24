<template>
  <div v-if="formState.rules.length" class="modelForm">
    <form-create :key="formState.key" v-model="other" :rule="formState.rules" :option="formOptions" />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import formCreate, { type Options, type Rule } from "@form-create/element-ui";
import {
  ElForm, ElFormItem, ElRow, ElCol, ElInput, ElInputNumber, ElSwitch,
  ElSelect, ElOption, ElCheckbox, ElCheckboxGroup, ElRadio, ElRadioGroup,
} from "element-plus";
import type { NodeMediaModel } from "@toonflow/nodes-scaffold/runtime";
import draftTaskIdSelect from "./draftTaskIdSelect.vue";

const props = defineProps<{ rules?: NodeMediaModel["rules"]; disabled?: boolean }>();
const other = defineModel<Record<string, unknown>>({ required: true });

// 样片任务 ID 使用带候选的输入下拉，其余规则仍交给 form-create 按原样渲染。
function replaceDraftTaskRule(rules: Rule[]) {
  for (const rule of rules) {
    if (rule.field === "draftTaskId" && String(rule.type).toLowerCase() === "input") rule.type = "draftTaskIdSelect";
    const children = (rule as { children?: Rule[] }).children;
    if (Array.isArray(children)) replaceDraftTaskRule(children);
    const controls = (rule as { control?: { rule?: Rule[] }[] }).control;
    if (Array.isArray(controls)) for (const control of controls) if (Array.isArray(control?.rule)) replaceDraftTaskRule(control.rule);
  }
}

const formState = computed(() => {
  const rules = (formCreate.copyRules(props.rules ?? []) as Rule[]).map(rule => ({ ...rule }));
  replaceDraftTaskRule(rules);
  return { rules, key: Symbol() };
});
const formOptions = computed<Options>(() => ({
  form: { labelPosition: "top", size: "small", disabled: props.disabled },
  appendValue: false,
  submitBtn: false,
  resetBtn: false,
}));

formCreate.component("draftTaskIdSelect", draftTaskIdSelect);
for (const [name, component] of Object.entries({
  "el-form": ElForm, "el-form-item": ElFormItem, "el-row": ElRow, "el-col": ElCol,
  "el-input": ElInput, "el-input-number": ElInputNumber, "el-switch": ElSwitch,
  "el-select": ElSelect, "el-option": ElOption, "el-checkbox": ElCheckbox,
  "el-checkbox-group": ElCheckboxGroup, "el-radio": ElRadio, "el-radio-group": ElRadioGroup,
})) formCreate.component(name, component);
</script>

<style scoped lang="scss">
.modelForm {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--el-border-color-lighter);

  :deep(.el-form-item) {
    margin-bottom: 14px;

    .el-form-item__label {
      margin-bottom: 8px;
      padding: 0;
      color: var(--el-text-color-secondary);
      font-size: 12px;
      font-weight: 500;
    }

    .el-select, .el-input-number { width: 100%; }
  }

  :deep(.el-row > .el-col:last-child .el-form-item) { margin-bottom: 0; }
}
</style>
