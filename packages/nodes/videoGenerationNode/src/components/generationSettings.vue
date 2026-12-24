<template>
  <el-popover v-model:visible="settingsVisible" trigger="click" placement="top-start" width="min(340px, calc(100vw - 24px))" :disabled="disabled" :showArrow="false" :popperStyle="{ padding: '14px' }">
    <template #reference>
      <el-button class="settingsButton" text size="small" :disabled="disabled" :aria-expanded="settingsVisible" aria-label="视频生成设置">
        <span class="ratioShape" :style="ratioStyle(ratio)" aria-hidden="true" />
        <span>{{ [ratio, resolution, duration && !retake ? `${duration}秒` : ''].filter(Boolean).join(' · ') }}</span>
        <component :is="settingsVisible ? IconChevronDown : IconChevronUp" :size="14" aria-hidden="true" />
      </el-button>
    </template>
    <div class="generationSettings nodrag nopan nowheel" @pointerdown.stop @mousedown.stop @dblclick.stop @keydown.stop @wheel.stop>
      <div v-if="modes.length" class="sectionLabel">生成模式</div>
      <el-select v-if="modes.length" v-model="mode" :disabled="disabled" :teleported="false" aria-label="视频生成模式">
        <el-option v-for="item in modes" :key="item.value" :value="item.value" :label="item.label" />
      </el-select>
      <div v-if="durations.length || resolutions.length" class="outputOptions">
        <div v-if="durations.length" class="outputField">
          <div class="sectionLabel">时长</div>
          <el-select v-model="duration" :disabled="disabled" :teleported="false" aria-label="视频时长">
            <el-option v-for="item in durations" :key="item" :value="item" :label="`${item}秒`" />
          </el-select>
        </div>
        <div v-if="resolutions.length" class="outputField">
          <div class="sectionLabel">分辨率</div>
          <el-select v-model="resolution" :disabled="disabled || resolutionLocked" :teleported="false" aria-label="视频分辨率">
            <el-option v-for="item in resolutions" :key="item" :value="item" :label="item" />
          </el-select>
        </div>
      </div>
      <div v-if="ratios.length && !retake" class="sectionLabel">视频比例</div>
      <div v-if="ratios.length && !retake" class="ratioOptions" role="group" aria-label="视频比例">
        <el-button v-for="item in ratios" :key="item" class="ratioButton" :disabled="disabled" :aria-label="`比例 ${item}`" :aria-pressed="ratio === item" @click="ratio = item">
          <span class="ratioContent">
            <span class="ratioShape" :style="ratioStyle(item)" aria-hidden="true" />
            <span>{{ item }}</span>
          </span>
        </el-button>
      </div>
      <div v-if="model?.audio === 'optional'" class="audioOption">
        <span class="sectionLabel">生成音频</span>
        <el-switch v-model="generateAudio" :disabled="disabled" aria-label="生成音频" />
      </div>
      <modelForm v-model="other" :rules="model?.rules" :disabled="disabled" />
      <div v-if="draftHint" class="draftHint" :class="{ active: draftTaskActive }" role="status">{{ draftHint }}</div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { computed, inject, onScopeDispose, provide, reactive, ref, watch } from "vue";
import { ElButton, ElPopover, ElSelect, ElOption, ElSwitch } from "element-plus";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-vue";
import { nodeFetch } from "@toonflow/nodes-scaffold/nodeFetch";
import type { NodeMediaModel } from "@toonflow/nodes-scaffold/runtime";
import modelForm from "@toonflow/node-shared/modelForm";

// 片段重拍的时长由选区决定、比例跟随原视频，不提供这两项选择。
const props = defineProps<{ model?: NodeMediaModel; disabled?: boolean; ratios: string[]; retake?: boolean }>();
const settingsVisible = ref(false);
const duration = defineModel<number | undefined>("duration", { required: true });
const resolution = defineModel<string>("resolution", { required: true });
const ratio = defineModel<string>("ratio", { required: true });
const mode = defineModel<string>("mode", { required: true });
const generateAudio = defineModel<boolean>("generateAudio", { required: true });
const other = defineModel<Record<string, unknown>>("other", { required: true });
const modeLabels: Record<string, string> = {
  text: "文生视频", singleImage: "单图参考", startEndRequired: "首尾帧必填", endFrameOptional: "尾帧可选", startFrameOptional: "首帧可选",
};
const modes = computed(() => (props.model?.mode ?? []).map(item => ({
  value: JSON.stringify(item),
  label: Array.isArray(item) ? "混合参考" : modeLabels[item] ?? item,
})));
const mappings = computed(() => props.model?.durationResolutionMap ?? []);
const durations = computed(() => props.retake ? [] : [...new Set(mappings.value.flatMap(item => item.duration))].sort((a, b) => a - b));
const resolutions = computed(() => resolutionsFor(duration.value));

type DraftTaskCandidate = { providerTaskId: string; createdAt: number; modelId?: string; duration?: number; ratio?: string };
const draftTaskCandidates = reactive<{ options: DraftTaskCandidate[]; loading: boolean; error: string }>({ options: [], loading: false, error: "" });
provide("draftTaskCandidates", draftTaskCandidates);
const getDirectory = inject<(() => string) | undefined>("workspaceDirectory", undefined);
const draftTaskIdPattern = /^cgt-[A-Za-z0-9._:-]{3,124}$/;
const draftTaskId = computed(() => typeof other.value.draftTaskId === "string" ? other.value.draftTaskId.trim() : "");
const draftTaskActive = computed(() => draftTaskIdPattern.test(draftTaskId.value));
const draftEnabled = computed(() => other.value.draft === true);
const supportsDraft = computed(() => (props.model?.rules ?? []).some(rule => rule.field === "draftTaskId"));
const resolutionLocked = computed(() => draftTaskActive.value && resolutions.value.includes("1080p"));
const draftHint = computed(() => {
  if (!supportsDraft.value) return "";
  if (draftEnabled.value) return "样片固定 480p 生成；完成后在「生成信息」复制供应商任务 ID，关闭样片模式并填入即可生成 1080p 成片。";
  if (draftTaskActive.value) return "将按该样片生成 1080p 成片：沿用样片的提示词、素材、时长和比例，分辨率已锁定为 1080p。";
  if (draftTaskId.value) return "样片任务 ID 格式不正确，应形如 cgt-20261224135348-wejnm。";
  return "";
});

let disposed = false;
let draftTaskRequest: Promise<void> | undefined;
function loadDraftTasks() {
  if (draftTaskRequest) return draftTaskRequest;
  if (!supportsDraft.value) { draftTaskCandidates.options = []; draftTaskCandidates.error = ""; return Promise.resolve(); }
  draftTaskCandidates.loading = true;
  draftTaskCandidates.error = "";
  draftTaskRequest = (async () => {
    try {
      const directory = getDirectory?.();
      if (!directory) throw new Error("请先选择工作目录");
      const response = await nodeFetch("/api/ai/media/tasks/draftCandidates", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-toonflow-workspace": "1" },
        body: JSON.stringify({ directory }),
        signal: AbortSignal.timeout(10000),
      });
      const result = await response.json().catch(() => ({})) as { code?: number; data?: unknown; message?: string };
      if (!response.ok || result.code !== 200) throw new Error(result.message || `读取样片任务失败（HTTP ${response.status}）`);
      if (!Array.isArray(result.data)) throw new Error("样片任务响应格式无效");
      if (!disposed) draftTaskCandidates.options = result.data as DraftTaskCandidate[];
    } catch (error) {
      if (!disposed) draftTaskCandidates.error = error instanceof Error ? error.message : "读取样片任务失败";
    } finally {
      if (!disposed) draftTaskCandidates.loading = false;
      draftTaskRequest = undefined;
    }
  })();
  return draftTaskRequest;
}
onScopeDispose(() => { disposed = true; });

watch(settingsVisible, visible => { if (visible) void loadDraftTasks(); });
watch(() => props.model?.rules, () => {
  draftTaskCandidates.options = [];
  draftTaskCandidates.error = "";
  if (settingsVisible.value) void loadDraftTasks();
});

// 样片模式与样片任务 ID 互斥：开启样片时清空任务 ID，填入任务 ID 时自动关闭样片。
watch(draftTaskId, value => {
  if (value && other.value.draft === true) other.value = { ...other.value, draft: false };
}, { immediate: true, flush: "sync" });
watch(draftEnabled, (enabled, previous) => {
  if (enabled && previous !== true && draftTaskId.value) other.value = { ...other.value, draftTaskId: "" };
});
// 基于样片生成成片时上游只接受 1080p，界面同步锁定并展示实际提交的分辨率。
watch([draftTaskActive, resolutions], ([active, list]) => {
  if (active && list.includes("1080p") && resolution.value !== "1080p") resolution.value = "1080p";
}, { immediate: true, flush: "sync" });

function open() { settingsVisible.value = true; }
defineExpose({ open });

function resolutionsFor(value: number | undefined) {
  return [...new Set(mappings.value.filter(item => value !== undefined && item.duration.includes(value)).flatMap(item => item.resolution))];
}

function ratioStyle(value: string) {
  const [width, height] = value.split(":").map(Number);
  const aspect = width / height;
  if (!Number.isFinite(aspect) || aspect <= 0) return { display: "none" };
  return { width: `${16 * Math.min(aspect, 1)}px`, height: `${16 * Math.min(1 / aspect, 1)}px` };
}
</script>

<style scoped lang="scss">
.ratioShape {
  display: inline-block;
  flex-shrink: 0;
  border: 1px solid currentColor;
  border-radius: 2px;
  box-sizing: border-box;
}

.settingsButton {
  flex-shrink: 0;
  :deep(> span) { gap: 6px; }
}

.generationSettings {
  text-align: left;

  .sectionLabel {
    margin-bottom: 8px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    font-weight: 500;
  }

  > .el-select { margin-bottom: 14px; }

  .outputOptions {
    display: flex;
    gap: 12px;
    margin-bottom: 14px;
    .outputField { flex: 1; min-width: 0; }
  }

  .ratioOptions {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 8px;

    .ratioButton {
      height: 60px;
      margin: 0;
      padding: 8px 4px;
      color: var(--el-text-color-secondary);
      --el-button-bg-color: var(--el-fill-color-light);
      --el-button-hover-bg-color: var(--el-fill-color);
      --el-button-hover-text-color: var(--el-text-color-primary);
      --el-button-hover-border-color: var(--el-border-color-darker);

      &[aria-pressed="true"] {
        color: var(--el-text-color-primary);
        border-color: var(--el-text-color-regular);
        background: var(--el-fill-color);
      }

      .ratioContent {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        font-size: 12px;
      }
    }
  }

  .audioOption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 14px;
    .sectionLabel { margin: 0; }
  }

  .draftHint {
    margin-top: 10px;
    padding: 8px 10px;
    border-radius: var(--el-border-radius-base);
    background: var(--el-fill-color-light);
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.5;

    &.active {
      border: 1px solid var(--el-color-primary-light-5);
      background: var(--el-color-primary-light-9);
      color: var(--el-text-color-regular);
    }
  }
}
</style>
