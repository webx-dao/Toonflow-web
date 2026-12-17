<template>
  <el-dialog :modelValue="true" title="Token 消耗明细" width="min(960px, 96vw)" appendToBody alignCenter @close="emit('close')">
    <section class="usageDetails">
      <div class="filters">
        <el-select v-if="users" v-model="accountId" clearable filterable placeholder="全部用户" ariaLabel="用户" @change="modelKey = ''">
          <el-option v-for="user in users" :key="user.id" :label="user.userName" :value="user.id" />
        </el-select>
        <el-date-picker v-model="dates" type="daterange" startPlaceholder="开始日期" endPlaceholder="结束日期"
          rangeSeparator="至" :editable="false" :unlinkPanels="true" />
        <el-select v-model="modelKey" clearable filterable placeholder="全部模型" ariaLabel="模型">
          <el-option v-for="model in models" :key="model.key" :label="model.modelId + ' · ' + model.providerId" :value="model.key" />
        </el-select>
        <el-select v-model="kind" clearable placeholder="全部类型" ariaLabel="生成类型">
          <el-option v-for="(name, key) in kinds" :key="key" :label="name" :value="key" />
        </el-select>
        <el-button :loading="loading" @click="refresh++">刷新</el-button>
      </div>
      <div class="summary" aria-live="polite">
        <div>已计量 token<strong>{{ format(result?.summary.tokens) }}</strong></div>
        <div>生成次数<strong>{{ format(result?.summary.requests) }}</strong></div>
        <div>未计量次数<strong>{{ format(result?.summary.unknown) }}</strong></div>
      </div>
      <el-segmented v-model="view" :options="views" ariaLabel="统计方式" />
      <el-alert v-if="failure" type="error" :title="failure" :closable="false" />
      <div v-else class="tableArea" :aria-busy="loading">
        <table aria-label="Token 消耗明细">
          <thead>
            <tr>
              <template v-if="view === 'detail'">
                <th>结算时间</th><th v-if="users">用户</th><th>模型 / 供应商</th><th>生成类型</th>
              </template>
              <template v-else>
                <th>{{ view === "day" ? "日期" : view === "model" ? "模型 / 供应商" : "生成类型" }}</th>
                <th class="number">生成次数</th><th class="number">未计量次数</th>
              </template>
              <th class="number">已计量 token</th>
            </tr>
          </thead>
          <tbody v-if="result?.rows.length">
            <tr v-for="row in result.rows" :key="'id' in row ? row.id : JSON.stringify([row.label, row.providerId])">
              <template v-if="'id' in row">
                <td>{{ time.format(row.occurredAt) }}</td>
                <td v-if="users">{{ row.userName }}</td>
                <td>{{ row.modelId }}<small>{{ row.providerId }}</small></td>
                <td>{{ kinds[row.kind] }}</td>
              </template>
              <template v-else>
                <td>{{ view === "kind" ? kinds[row.label as Kind] : row.label }}<small v-if="row.providerId">{{ row.providerId }}</small></td>
                <td class="number">{{ format(row.requests) }}</td><td class="number">{{ format(row.unknown) }}</td>
              </template>
              <td class="number">{{ row.tokens === null ? "未计量" : format(row.tokens) }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="!result?.rows.length" role="status">{{ loading ? "正在加载…" : "暂无符合条件的消耗记录" }}</p>
      </div>
      <footer>
        <span>明细从升级后开始记录，历史用量保留在账号累计值中。</span>
        <el-pagination v-if="result && result.total > result.pageSize" v-model:currentPage="page" size="small"
          :pageSize="result.pageSize" :total="result.total" :pagerCount="5" layout="prev, pager, next" />
      </footer>
    </section>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import http from "@/lib/http";
import type { LocalAccount } from "@/stores/localAccount";

const props = defineProps<{ users?: LocalAccount[]; accountId: string }>();
const emit = defineEmits<{ close: [] }>();
const kinds = { text: "文字", image: "图片", video: "视频", audio: "音频" };
const views = [
  { label: "逐笔明细", value: "detail" }, { label: "按日", value: "day" },
  { label: "按模型", value: "model" }, { label: "按生成类型", value: "kind" },
];
type Kind = keyof typeof kinds;
type Model = { providerId: string; modelId: string };
type Summary = { requests: number; tokens: number; unknown: number };
type Detail = Model & { id: number; userName: string; occurredAt: number; kind: Kind; tokens: number | null };
type Group = Summary & { label: string; providerId: string | null };
type Usage = { models: Model[]; summary: Summary; rows: (Detail | Group)[]; total: number; pageSize: number };

const accountId = ref(props.accountId);
const dates = ref<[Date, Date] | null>(null);
const models = ref<(Model & { key: string })[]>([]);
const modelKey = ref("");
const kind = ref<Kind>();
const view = ref("detail");
const page = ref(1);
const refresh = ref(0);
const loading = ref(false);
const failure = ref("");
const result = ref<Usage>();
const format = (value?: number) => value?.toLocaleString("zh-CN") ?? "—";
const time = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "medium", hour12: false });

const filters = [accountId, dates, modelKey, kind, view];
watch(filters, () => { page.value = 1; });
watch([...filters, page, refresh], async (_, __, onCleanup) => {
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  loading.value = true;
  failure.value = "";
  result.value = undefined;
  const model = models.value.find(item => item.key === modelKey.value);
  const range = dates.value;
  try {
    const data = await http<Usage>({
      method: "GET", url: "/api/localAccounts/usage", signal: controller.signal,
      params: {
        accountId: accountId.value || undefined, kind: kind.value || undefined, view: view.value, page: page.value,
        providerId: model?.providerId, modelId: model?.modelId,
        start: range ? new Date(range[0]).setHours(0, 0, 0, 0) : undefined,
        end: range ? new Date(range[1]).setHours(24, 0, 0, 0) : undefined,
      },
    });
    if (controller.signal.aborted) return;
    result.value = data;
    models.value = data.models.map(item => ({ ...item, key: JSON.stringify([item.providerId, item.modelId]) }));
  } catch (error) {
    if (!controller.signal.aborted) failure.value = error instanceof Error ? error.message : "读取消耗明细失败";
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}, { immediate: true });
</script>

<style lang="scss" scoped>
.usageDetails {
  display: flex; flex-direction: column; gap: 16px; max-height: 78vh; overflow: auto;
  .filters {
    display: flex; align-items: center; flex-wrap: wrap; gap: 8px;
    :deep(.el-select) { flex: 1 1 132px; min-width: 0; }
    :deep(.el-date-editor) { flex: 1 1 250px; min-width: 0; }
  }
  .summary {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
    div {
      padding: 12px 14px; border-radius: 8px; background: var(--el-fill-color-light); font-size: 13px;
      strong { display: block; margin-top: 5px; font-size: 20px; color: var(--el-text-color-primary); overflow-wrap: anywhere; }
      &:first-child strong { color: var(--el-color-primary); }
    }
  }
  .tableArea {
    min-height: 150px; overflow: auto; border: 1px solid var(--el-border-color-lighter); border-radius: 8px;
    table {
      border-spacing: 0; width: 100%; font-size: 13px; text-align: left;
      th, td { padding: 10px 14px; }
      th { position: sticky; top: 0; background: var(--el-fill-color-light); white-space: nowrap; }
      td { border-top: 1px solid var(--el-border-color-lighter); overflow-wrap: anywhere; }
      small { display: block; margin-top: 3px; font-size: 12px; color: var(--el-text-color-secondary); }
      .number { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    }
    p { margin: 40px auto; text-align: center; color: var(--el-text-color-secondary); }
  }
  footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; color: var(--el-text-color-secondary); }
}
</style>
