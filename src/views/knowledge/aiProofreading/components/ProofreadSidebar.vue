<template>
  <aside class="flex-[0_0_32rem] flex flex-col h-full min-h-0 max-xl:w-full max-xl:flex-1 max-xl:h-auto max-xl:max-h-none">
    <header class="flex items-center justify-between px-4 py-3 mb-4 bg-white dark:bg-[var(--next-bg-topBar)] rounded-xl shadow-sm">
      <h2 class="m-0 text-base font-semibold text-gray-900 truncate dark:text-white">{{ documentName }}</h2>
      <div class="flex items-center gap-2 shrink-0">
        <el-button type="primary" plain size="small" :disabled="isUploadingDocument" @click="handleUploadClick">
          {{ isUploadingDocument ? '上传中...' : '+ 上传文档' }}
        </el-button>
        <input
          ref="fileInputRef"
          type="file"
          accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          class="hidden"
          @change="onFileChange"
        />
        <el-button plain size="small" @click="$emit('custom-dict')">自定义词库</el-button>
      </div>
    </header>

    <div class="flex flex-col flex-1 min-h-0 overflow-hidden bg-white dark:bg-[var(--next-bg-topBar)] rounded-xl shadow-sm">
      <div class="px-4 pt-4 border-b border-gray-100 dark:border-gray-700/50">
        <el-tabs :model-value="activeSummaryTab" @tab-change="onTabChange">
          <el-tab-pane v-for="card in summaryCards" :key="card.key" :name="card.key">
            <template #label>
              <div class="flex items-center gap-2">
                <span>{{ card.label }}</span>
                <el-badge
                  :value="card.value"
                  :type="card.tone === 'danger' ? 'danger' : card.tone === 'warning' ? 'warning' : card.tone === 'success' ? 'success' : 'primary'"
                  :hidden="card.value === 0"
                />
              </div>
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>

      <div class="flex flex-col flex-1 min-h-0 p-4 overflow-hidden">
        <div v-if="issues.length" class="flex-1 min-h-0 pr-1 space-y-3 overflow-y-auto">
          <div
            v-for="issue in issues"
            :key="issue.id"
            :class="[
              'group bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4',
              'cursor-pointer transition-all duration-200',
              'hover:shadow-sm',
              activeIssueId === issue.id
                ? 'bg-blue-50 dark:bg-blue-900/30 ring-1 ring-blue-200 dark:ring-blue-700'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'
            ]"
            @click="$emit('issue-click', issue)"
          >
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ issue.title }}
              </span>
              <el-tag size="small" type="primary">
                {{ summaryLabelMap[issue.category] }}
              </el-tag>
            </div>

            <div class="space-y-2">
              <p class="m-0 text-xs text-gray-600 dark:text-gray-400">
                {{ issue.description }}
              </p>

              <div v-if="issue.text" class="p-2 text-xs bg-gray-100 rounded dark:bg-gray-700/70">
                "{{ issue.text }}"
              </div>

              <div v-if="issue.suggestion" class="text-xs text-gray-700 dark:text-gray-300">
                <span class="font-semibold">建议：</span>
                {{ issue.suggestion }}
              </div>

              <div v-if="issue.changeTo" class="text-xs text-gray-700 dark:text-gray-300">
                <span class="font-semibold">建议修改为：</span>
                {{ issue.changeTo }}
              </div>

              <div class="flex items-center justify-end gap-2 pt-2 mt-2 border-t border-gray-200/50 dark:border-gray-600/50">
                <span class="text-xs text-gray-400">
                  {{ activeIssueId === issue.id ? '已高亮' : '点击跳转并高亮' }}
                </span>

                <el-button
                  v-if="issue.changeTo"
                  type="primary"
                  size="small"
                  :disabled="activeIssueId !== issue.id"
                  @click.stop="$emit('issue-accept', issue)"
                >
                  接受建议
                </el-button>

                <div v-if="issueOccurrenceCounts[issue.id] > 1" class="flex items-center gap-1">
                  <el-button size="small" icon="ArrowLeft" @click.stop="emitIssueNav(issue, -1)" />
                  <span class="text-xs min-w-[3rem] text-center text-gray-500">
                    {{
                      (issueOccurrenceCursor[issue.id] ?? issueDefaultOccurrenceIndex[issue.id] ?? 0) + 1
                    }}/{{ issueOccurrenceCounts[issue.id] }}
                  </span>
                  <el-button size="small" icon="ArrowRight" @click.stop="emitIssueNav(issue, 1)" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <el-empty v-else description="当前类型暂未发现问题" :image-size="60" class="flex-1">
          <template #description>
            <p class="m-0 text-sm font-semibold text-gray-500 dark:text-gray-400">当前类型暂未发现问题</p>
            <p class="m-0 mt-1 text-xs text-gray-400">尝试切换其他类别或重新发起校对</p>
          </template>
        </el-empty>
      </div>
    </div>

    <div class="p-4 mt-4 shadow-sm bg-blue-50 dark:bg-blue-900/20 rounded-xl">
      <div class="flex items-start gap-2">
        <el-icon class="mt-0.5 text-blue-600 dark:text-blue-400" :size="16">
          <InfoFilled />
        </el-icon>
        <div class="flex-1">
          <div class="mb-2 text-sm font-semibold text-blue-900 dark:text-blue-100">
            校对小贴士
          </div>
          <ul class="pl-4 m-0 space-y-1 text-xs text-blue-800 list-disc dark:text-blue-200">
            <li v-for="tip in tips" :key="tip">{{ tip }}</li>
          </ul>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { InfoFilled } from '@element-plus/icons-vue';
import type { SummaryCard } from '../constants';
import type { ProofreadingIssue } from '../types';

type IssueNavPayload = { issue: ProofreadingIssue; step: number };

const props = defineProps<{
  documentName: string;
  isUploadingDocument: boolean;
  summaryCards: SummaryCard[];
  summaryLabelMap: Record<string, string>;
  activeSummaryTab: string;
  issues: ProofreadingIssue[];
  activeIssueId: string;
  issueOccurrenceCounts: Record<string, number>;
  issueOccurrenceCursor: Record<string, number>;
  issueDefaultOccurrenceIndex: Record<string, number>;
  tips: string[];
}>();

const emit = defineEmits<{
  (e: 'upload-click'): void;
  (e: 'file-change', file: File | null): void;
  (e: 'custom-dict'): void;
  (e: 'tab-change', tabKey: string): void;
  (e: 'issue-click', issue: ProofreadingIssue): void;
  (e: 'issue-accept', issue: ProofreadingIssue): void;
  (e: 'issue-nav', payload: IssueNavPayload): void;
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);

const handleUploadClick = () => {
  emit('upload-click');
  fileInputRef.value?.click();
};

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  emit('file-change', file);
  if (input) input.value = '';
};

const onTabChange = (tabKey: string | number) => emit('tab-change', String(tabKey));

const emitIssueNav = (issue: ProofreadingIssue, step: number) =>
  emit('issue-nav', { issue, step });
</script>
