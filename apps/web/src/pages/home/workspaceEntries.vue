<template>
  <el-table :data="entries" height="100%" emptyText="当前目录为空"
    :rowClassName="directoryRowClass" @rowClick="openDirectory">
    <el-table-column label="名称" minWidth="120">
      <template #default="{ row }">
        <el-button v-if="row.type === 'directory'" class="entryName" link :icon="IconFolder" :title="row.name" :disabled="disabled"
          @click.stop="openDirectory(row as WorkspaceEntry)">{{ row.name }}</el-button>
        <span v-else class="fileName" :title="row.name"><icon-file :size="18" aria-hidden="true" /><span>{{ row.name }}</span></span>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="130" align="right">
      <template #default="{ row }">
        <el-button link :disabled="disabled" :aria-label="`重命名 ${row.name}`" @click.stop="emit('manage', 'rename', row as WorkspaceEntry)">重命名</el-button>
        <el-button link type="danger" :disabled="disabled" :aria-label="`删除 ${row.name}`" @click.stop="emit('manage', 'remove', row as WorkspaceEntry)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { IconFile, IconFolder } from "@tabler/icons-vue";
import type { WorkspaceEntry } from "@/lib/workspaceFiles";

const props = defineProps<{ entries: WorkspaceEntry[]; disabled: boolean }>();
const emit = defineEmits<{
  open: [path: string];
  manage: [action: "rename" | "remove", entry: WorkspaceEntry];
}>();

function directoryRowClass({ row }: { row: WorkspaceEntry }) {
  return !props.disabled && row.type === "directory" ? "directoryRow" : "";
}

function openDirectory(row: WorkspaceEntry) {
  if (!props.disabled && row.type === "directory") emit("open", row.path);
}
</script>

<style lang="scss" scoped>
:deep(.directoryRow) { cursor: pointer; }

.entryName {
  max-width: 100%;
  color: var(--el-text-color-regular);
  :deep(.el-icon) { font-size: 18px; color: var(--el-text-color-secondary); }
  :deep(> span) { overflow: hidden; text-overflow: ellipsis; }
}

.fileName {
  display: flex;
  align-items: center;
  gap: 6px;
  svg { flex-shrink: 0; color: var(--el-text-color-secondary); }
  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}
</style>
