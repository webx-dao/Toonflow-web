<template>
  <div class="draftTaskIdSelect">
    <el-autocomplete
      :modelValue="value"
      :disabled="disabled"
      :placeholder="placeholder || '粘贴或选择样片任务 ID'"
      :fetchSuggestions="fetchSuggestions"
      :triggerOnFocus="true"
      :debounce="0"
      :fitInputWidth="true"
      clearable
      aria-label="样片任务 ID"
      @update:modelValue="updateValue">
      <template #default="{ item }">
        <div class="draftTaskOption">
          <span class="draftTaskId">{{ item.value }}</span>
          <span v-if="item.meta" class="draftTaskMeta">{{ item.meta }}</span>
        </div>
      </template>
    </el-autocomplete>
    <div class="draftTaskHint" :class="{ invalid: invalid }" role="status">{{ hint }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from "vue";
import { ElAutocomplete } from "element-plus";

defineOptions({ inheritAttrs: false });
type DraftTaskCandidate = { providerTaskId: string; createdAt: number; modelId?: string; duration?: number; ratio?: string };
type DraftTaskState = { options: DraftTaskCandidate[]; loading: boolean; error: string };
type DraftTaskSuggestion = DraftTaskCandidate & { value: string; meta?: string };

const props = defineProps<{ modelValue?: unknown; disabled?: boolean; placeholder?: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const state = inject<DraftTaskState>("draftTaskCandidates", { options: [], loading: false, error: "" });
const draftTaskIdPattern = /^cgt-[A-Za-z0-9._:-]{3,124}$/;
const value = computed(() => typeof props.modelValue === "string" ? props.modelValue : "");
const invalid = computed(() => !!value.value && !draftTaskIdPattern.test(value.value));

function formatMeta(candidate: DraftTaskCandidate) {
  const date = new Date(candidate.createdAt);
  const pad = (number: number) => String(number).padStart(2, "0");
  const time = `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return [time, candidate.ratio, candidate.duration ? `${candidate.duration}秒` : ""].filter(Boolean).join(" · ");
}

function fetchSuggestions(query: string, callback: (items: DraftTaskSuggestion[]) => void) {
  const keyword = query.trim().toLowerCase();
  callback(state.options
    .filter(item => !keyword || item.providerTaskId.toLowerCase().includes(keyword))
    .map(item => ({ ...item, value: item.providerTaskId, meta: formatMeta(item) })));
}

function updateValue(next: unknown) {
  emit("update:modelValue", next === null || next === undefined ? "" : String(next).trim());
}

const hint = computed(() => {
  if (state.loading) return "正在读取最近的样片任务…";
  if (state.error) return `${state.error}（仍可直接粘贴任务 ID）`;
  if (invalid.value) return "样片任务 ID 格式不正确，应形如 cgt-20261224135348-wejnm";
  if (value.value) return "将按该样片生成 1080p 成片，分辨率已锁定为 1080p";
  if (!state.options.length) return "近 7 天暂无已完成的样片任务，可直接粘贴「生成信息」中的供应商任务 ID";
  return "可从近 7 天已完成的样片中选择，或直接粘贴供应商任务 ID";
});
</script>

<style scoped lang="scss">
.draftTaskIdSelect {
  width: 100%;

  :deep(.el-autocomplete) { width: 100%; }

  .draftTaskHint {
    margin-top: 4px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;

    &.invalid { color: var(--el-color-danger); }
  }
}

.draftTaskOption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;

  .draftTaskId {
    overflow: hidden;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .draftTaskMeta {
    flex-shrink: 0;
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }
}
</style>
