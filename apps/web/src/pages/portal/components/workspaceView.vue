<template>
  <section v-if="lab.workspaceOpen" class="app-view" aria-label="实验室线上创作平台">
    <aside class="app-sidebar">
      <a
        class="brand app-brand"
        href="#/portal"
        @click.prevent="lab.onAction('back-home')"
      >
        <span class="brand-mark">
          <i />
          <i />
        </span>
        <span>
          元镜 <b>AI</b>
        </span>
      </a>
      <nav>
        <button
          v-for="item in WORKSPACE_NAV"
          :key="item.id"
          type="button"
          :class="{ active: lab.panel === item.id }"
          @click="lab.setPanel(item.id)"
        >
          <span>{{ item.icon }}</span>
          {{ item.label }}
        </button>
      </nav>
      <div class="sidebar-bottom">
        <button type="button" @click="lab.onAction('back-home')">
          <span>⌂</span>
          返回官网
        </button>
        <button type="button" @click="showToast('如需帮助请联系实验室值班导师')">
          <span>?</span>
          帮助中心
        </button>
      </div>
    </aside>

    <div class="app-main">
      <header class="app-header">
        <div>
          <h2>{{ lab.panelTitle }}</h2>
          <p>实验室 AI 创作平台</p>
        </div>
        <div class="account-box">
          <div class="credit-pill">
            <span>⌁</span>
            <div>
              <small>可用积分</small>
              <b>{{ lab.credits }}</b>
            </div>
            <button type="button" @click="lab.onAction('buy')">
              充值
            </button>
          </div>
          <button
            class="user-avatar"
            type="button"
            title="个人中心"
            @click="lab.setPanel('membership')"
          >
            林
          </button>
        </div>
      </header>

      <!-- Panel: Create -->
      <div :class="['app-content', 'panel', { active: lab.panel === 'create' }]">
        <div class="tool-tabs">
          <button
            v-for="item in WORKSPACE_TOOLS"
            :key="item.name"
            type="button"
            :class="{ active: lab.tool === item.name }"
            @click="lab.setTool(item.name)"
          >
            <span>{{ item.icon }}</span>
            {{ item.name }}
          </button>
        </div>
        <div class="studio-layout">
          <div class="creation-form">
            <div class="form-head">
              <div>
                <h3>{{ lab.tool }}</h3>
                <p>描述你想创作的画面，AI 将为你完成视觉表达。</p>
              </div>
              <button
                class="history-btn"
                type="button"
                @click="showToast('已加载最近 3 条创作历史')"
              >
                历史记录
              </button>
            </div>
            <label>
              创作描述 <span>灵感助手</span>
            </label>
            <div class="prompt-input">
              <textarea
                :value="lab.prompt"
                maxlength="500"
                :placeholder="lab.toolPlaceholder"
                @input="lab.setPrompt(($event.target as HTMLTextAreaElement).value)"
              />
              <div>
                <button type="button" @click="lab.randomPrompt">
                  换个灵感
                </button>
                <small>
                  <b>{{ lab.prompt.length }}</b> / 500
                </small>
              </div>
            </div>
            <label>选择模型</label>
            <div class="model-select-grid">
              <button
                type="button"
                :class="{ active: lab.selectedModel === 0 }"
                @click="lab.setSelectedModel(0)"
              >
                <i class="model-purple">YJ</i>
                <span>
                  <b>元镜 Vision</b>
                  <small>综合效果最佳</small>
                </span>
                <em>推荐</em>
              </button>
              <button
                type="button"
                :class="{ active: lab.selectedModel === 1 }"
                @click="lab.setSelectedModel(1)"
              >
                <i class="model-blue">KL</i>
                <span>
                  <b>可灵 2.1</b>
                  <small>光影表现出色</small>
                </span>
              </button>
              <button
                type="button"
                :class="{ active: lab.selectedModel === 2 }"
                @click="lab.setSelectedModel(2)"
              >
                <i class="model-orange">JM</i>
                <span>
                  <b>即梦 3.0</b>
                  <small>中文理解优秀</small>
                </span>
              </button>
            </div>
            <div class="settings-row">
              <div>
                <label>画面比例</label>
                <select value="16:9 横屏">
                  <option>16:9 横屏</option>
                  <option>9:16 竖屏</option>
                  <option>1:1 方形</option>
                  <option>4:3 经典</option>
                </select>
              </div>
              <div>
                <label>生成数量</label>
                <select value="2 张">
                  <option>2 张</option>
                  <option>1 张</option>
                  <option>4 张</option>
                </select>
              </div>
              <div>
                <label>创意强度</label>
                <select value="均衡">
                  <option>均衡</option>
                  <option>精准</option>
                  <option>自由</option>
                </select>
              </div>
            </div>
            <button
              class="generate-button"
              type="button"
              :disabled="lab.generating"
              @click="lab.generate"
            >
              <span>✦</span>
              {{
                lab.resultMode === 'done'
                  ? '再次生成'
                  : lab.generating
                  ? 'AI 正在创作...'
                  : '立即生成'
              }}
              <small>{{ lab.generating ? '预计需要 3 秒' : '预计消耗 12 积分' }}</small>
            </button>
          </div>

          <div class="result-area">
            <div class="result-head">
              <h3>生成结果</h3>
              <span>{{ lab.resultStatus }}</span>
            </div>
            <div class="result-grid">
              <div v-if="lab.resultMode === 'empty'" class="empty-result">
                <div>✦</div>
                <b>你的作品将在这里呈现</b>
                <span>输入创作描述，开启第一次生成</span>
              </div>
              <div v-else-if="lab.resultMode === 'loading'" class="empty-result">
                <div>✦</div>
                <b>正在理解创作描述</b>
                <span>模型调度与画面生成中...</span>
              </div>
              <template v-else-if="lab.resultMode === 'done'">
                <div class="generated-art one">
                  <div class="art-actions">
                    <button
                      type="button"
                      title="收藏"
                      @click="showToast('已收藏到个人资产库')"
                    >
                      ♡
                    </button>
                    <button
                      type="button"
                      title="下载"
                      @click="showToast('演示版本暂不导出源文件')"
                    >
                      ↓
                    </button>
                  </div>
                </div>
                <div class="generated-art two">
                  <div class="art-actions">
                    <button
                      type="button"
                      title="收藏"
                      @click="showToast('已收藏到个人资产库')"
                    >
                      ♡
                    </button>
                    <button
                      type="button"
                      title="下载"
                      @click="showToast('演示版本暂不导出源文件')"
                    >
                      ↓
                    </button>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel: Works -->
      <div :class="['app-content', 'panel', { active: lab.panel === 'works' }]">
        <div class="workspace-page-head">
          <div>
            <h3>我的作品</h3>
            <p>管理创作版本，并提交老师点评或发起团队共创。</p>
          </div>
          <button
            class="primary-button"
            type="button"
            @click="lab.setPanel('create')"
          >
            ＋ 新建作品
          </button>
        </div>
        <div class="work-list">
          <article class="work-card">
            <div class="work-cover cover-one">
              <span>AI 短片</span>
            </div>
            <div class="work-info">
              <small>更新于今天 14:30</small>
              <h4>云端城市概念短片</h4>
              <p>分镜 12 · 素材 28 · 团队成员 3</p>
              <div class="work-status review">王老师点评中</div>
            </div>
            <div class="work-actions">
              <button type="button" @click="lab.onAction('invite-teacher')">
                提交老师点评
              </button>
              <button type="button" @click="lab.onAction('invite-classmate')">
                邀请同学共创
              </button>
            </div>
          </article>
          <article class="work-card">
            <div class="work-cover cover-two">
              <span>视觉设计</span>
            </div>
            <div class="work-info">
              <small>更新于昨天 19:12</small>
              <h4>非遗数字角色设定</h4>
              <p>图像 16 · 版本 5 · 个人作品</p>
              <div class="work-status done">已收到 2 条点评</div>
            </div>
            <div class="work-actions">
              <button type="button" @click="lab.onAction('invite-teacher')">
                再次提交点评
              </button>
              <button type="button" @click="lab.onAction('invite-classmate')">
                邀请同学共创
              </button>
            </div>
          </article>
        </div>
      </div>

      <!-- Panel: Teacher -->
      <div :class="['app-content', 'panel', { active: lab.panel === 'teacher' }]">
        <div class="workspace-page-head">
          <div>
            <h3>老师点评</h3>
            <p>邀请校内教师或项目导师查看作品、批注版本并给出评价。</p>
          </div>
          <button
            class="primary-button"
            type="button"
            @click="lab.onAction('invite-teacher')"
          >
            邀请老师 →
          </button>
        </div>
        <div class="collab-grid">
          <article class="review-panel">
            <div class="review-author">
              <i>王</i>
              <div>
                <b>王晓明老师</b>
                <span>数字媒体艺术系 · 已认证教师</span>
              </div>
              <em>刚刚</em>
            </div>
            <p>“整体视觉方向已经成立。建议第 3 至第 5 镜头加强人物动机，并统一冷暖色关系。”</p>
            <div class="review-tags">
              <span>#叙事节奏</span>
              <span>#色彩统一</span>
              <span>#镜头调整</span>
            </div>
            <button type="button" @click="lab.setPanel('works')">
              查看对应版本 →
            </button>
          </article>
          <article class="invite-explain">
            <span>◫</span>
            <h4>让指导随时发生</h4>
            <p>老师无需安装软件，通过邀请链接即可查看指定作品版本、逐帧批注并留下评价。</p>
            <ul>
              <li>控制作品查看权限</li>
              <li>保留每次修改与点评记录</li>
              <li>支持校内教师和企业导师</li>
            </ul>
          </article>
        </div>
      </div>

      <!-- Panel: Team -->
      <div :class="['app-content', 'panel', { active: lab.panel === 'team' }]">
        <div class="workspace-page-head">
          <div>
            <h3>团队共创</h3>
            <p>邀请同学加入作品，分配导演、设计、剪辑等角色并共享素材。</p>
          </div>
          <button
            class="primary-button"
            type="button"
            @click="lab.onAction('invite-classmate')"
          >
            邀请同学 →
          </button>
        </div>
        <div class="team-board">
          <div class="team-project">
            <div class="team-project-title">
              <span class="team-cover" />
              <div>
                <small>当前团队项目</small>
                <h4>云端城市概念短片</h4>
              </div>
              <em>3 / 6 人</em>
            </div>
            <div class="member-row">
              <i>林</i>
              <div>
                <b>林同学（我）</b>
                <span>导演 / 发起人</span>
              </div>
              <em>在线</em>
            </div>
            <div class="member-row">
              <i>陈</i>
              <div>
                <b>陈雨</b>
                <span>视觉设计</span>
              </div>
              <em>10 分钟前</em>
            </div>
            <div class="member-row">
              <i>周</i>
              <div>
                <b>周辰</b>
                <span>剪辑与声音</span>
              </div>
              <em>昨天</em>
            </div>
            <button type="button" @click="lab.onAction('invite-classmate')">
              ＋ 添加团队成员
            </button>
          </div>
          <div class="activity-panel">
            <h4>协作动态</h4>
            <p>
              <b>陈雨</b> 上传了 6 张角色概念图 <span>12:30</span>
            </p>
            <p>
              <b>林同学</b> 更新了第 3 版分镜 <span>11:45</span>
            </p>
            <p>
              <b>周辰</b> 对镜头 08 添加了评论 <span>昨天</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Panel: Projects -->
      <div :class="['app-content', 'panel', { active: lab.panel === 'projects' }]">
        <div class="placeholder-panel">
          <span>◇</span>
          <h3>校企共研与商业项目</h3>
          <p>认证学生可参与真实命题、成果孵化与团队招募。</p>
        </div>
      </div>

      <!-- Panel: Membership -->
      <div :class="['app-content', 'panel', { active: lab.panel === 'membership' }]">
        <div class="placeholder-panel">
          <span>◉</span>
          <h3>会员中心</h3>
          <p>管理套餐、积分明细和订单记录。</p>
          <button
            class="primary-button"
            type="button"
            @click="lab.onAction('buy')"
          >
            升级会员
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { WORKSPACE_NAV, WORKSPACE_TOOLS } from '../data/portalData';
import type { LabState } from '../hooks/useLabState';

defineProps<{
  lab: LabState;
  showToast: (msg: string) => void;
}>();
</script>
