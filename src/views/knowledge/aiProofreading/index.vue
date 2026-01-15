<template>
  <div class="layout-padding">
    <div class="layout-padding-auto layout-padding-view">
      <div class="w-full h-full overflow-hidden">
        <div class="flex h-full min-h-full gap-4 max-xl:flex-col" @click="closeSolutionMenu">
          <!-- 左侧编辑区域 -->
          <section class="flex flex-col flex-1 h-full min-h-0 overflow-hidden">
            <div class="relative flex flex-col flex-1 h-full min-h-0">
              <div class="flex flex-col flex-1 h-full min-h-0 border rounded-2xl bg-white dark:bg-[var(--next-bg-topBar)]">
                <AiDocumentEditor ref="editorRef" v-model:html="documentHtml" :model-name="activeSolution.label"
                  @init="handleEditorInit" />
              </div>
              <!-- 底部操作栏 -->
              <div
                class="absolute left-1/2 bottom-8 -translate-x-1/2 w-full max-w-[36rem] mx-auto flex justify-between items-center rounded-2xl border border-slate-900/[0.12] dark:border-[var(--next-border-color)] px-6 py-3.5 gap-5 bg-white/95 dark:bg-slate-700/95 backdrop-blur-[10px] shadow-[0_1.5rem_3rem_rgba(15,23,42,0.16)] z-[5] transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:shadow-[0_2rem_3.5rem_rgba(15,23,42,0.22)] group">
                <div class="font-semibold text-[#202d4a] dark:text-white">字数：{{ documentWordCount }}</div>
                <div class="flex gap-2.5 flex-wrap">
                  <el-button plain  :disabled="isExportingDocx" @click.stop="handleExportDocx">
                    {{ isExportingDocx ? "导出中..." : "导出 DOCX" }}
                  </el-button>
                  <el-button plain type="primary" :disabled="!canViewJobStatus" @click="handleViewJobStatus">校对记录</el-button>
                  <el-button type="primary" :disabled="!canStartProofread" @click="handleProofreadStart">{{ proofreadButtonText }}</el-button>
                </div>
              </div>
            </div>
          </section>

          <ProofreadSidebar
            :document-name="documentName"
            :is-uploading-document="isUploadingDocument"
            :summary-cards="summaryCards"
            :summary-label-map="summaryLabelMap"
            :active-summary-tab="activeSummaryTab"
            :issues="filteredIssues"
            :active-issue-id="activeIssueId"
            :issue-occurrence-counts="issueOccurrenceCounts"
            :issue-occurrence-cursor="issueOccurrenceCursor"
            :issue-default-occurrence-index="issueDefaultOccurrenceIndex"
            :tips="tips"
            @upload-click="handleUploadClick"
            @file-change="handleFileChange"
            @custom-dict="handleGoToCustomDict"
            @tab-change="handleSummaryTabChange"
            @issue-click="handleIssueClick"
            @issue-accept="handleIssueAccept"
            @issue-nav="handleIssueOccurrenceNavFromChild"
          />
        </div>
      </div>
    </div>

    <!-- Dialog: 选择校对维度 -->
    <DimensionDialog
      v-model="showDimensionModal"
      :confirm-loading="isStartingProofread"
      @apply="handleDimensionApply"
    />
    <JobStatusDialog
      v-model="jobStatusDialogVisible"
      :job-id="jobStatusTaskIdDisplay"
      :status-label="jobStatusStatusLabel"
      :status-tone="jobStatusStatusTone"
      :progress-text="jobStatusProgressText"
      :start-time="jobStatusStartTime"
      :finish-time="jobStatusFinishTime"
      :job-results-count="jobResultsCount"
      :error-message="jobStatusError"
      :task-error="jobStatusTaskError"
      :is-terminal="jobStatusIsTerminal"
      :steps="proofreadSteps"
      :current-step="jobStatusCurrentStep"
      @close="closeJobStatusDialog"
    />
  </div>
</template>

<script setup lang="ts" name="AiProofread">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessage } from '/@/hooks/message';
import { useIntervalFn, useDateFormat } from '@vueuse/core';
import AiDocumentEditor from '/@/components/AiDocumentEditor/index.vue';
import ProofreadSidebar from './components/ProofreadSidebar.vue';
import DimensionDialog from './components/DimensionDialog.vue';
import JobStatusDialog from './components/JobStatusDialog.vue';
import { convertDocxToHtml, exportDocxFromHtml } from '/@/api/knowledge/documentConvert';
import { fetchProofreadHistoryDetail, fetchProofreadJobResults, fetchProofreadJobStatus, startProofreadCheckJob, fetchProofreadDimensionTree } from '/@/api/knowledge/aiProofreading';
import type { AiProofreadingApi as AiProofreadingNs } from '/@/api/knowledge/aiProofreading';
import {
  summaryCardTemplates,
  summaryLabelMap,
  jobStatusLabelMap,
  jobStatusClassMap,
  solutionOptions,
  HIGHLIGHT_ATTRIBUTE,
  HIGHLIGHT_SELECTOR,
  HIGHLIGHT_CLASS,
  HIGHLIGHT_FORMAT,
  DEFAULT_DOCUMENT_TITLE,
  JOB_STATUS_POLL_INTERVAL,
  tips,
  type SummaryCard,
  type SummaryCardTemplate,
  type SolutionOption,
} from './constants/index';
import type {
  ProofreadingIssue,
  RangeOffsets,
  ProofreadJobStatusSnapshot,
  SelectedDimensionPayload,
} from './types';

const message = useMessage();

const activeSolution = ref<SolutionOption>(solutionOptions[0]);
const showSolutionMenu = ref(false);

const apiBaseUrl = import.meta.env.VITE_API_URL || "";
const route = useRoute();
const router = useRouter();

// ======================== 路由跳转相关 ========================
const handleGoToCustomDict = () => router.push('/knowledge/aiProofreading/customDict');

// ======================== 按钮状态控制 ========================
/**
 * 是否可以查看校对记录
 * 只有当任务状态为"进行中"(1)或"已完成"(2)时才能点击
 */
const canViewJobStatus = computed(() => {
  const status = jobStatusSnapshot.value?.jobStatus;
  return status === '1' || status === '2';
});

/**
 * 是否可以开始校对
 * 当任务状态不是"进行中"(1)时才能校对
 */
const canStartProofread = computed(() => {
  const status = jobStatusSnapshot.value?.jobStatus;
  return status !== '1';
});

/**
 * 校对按钮文案
 * 如果任务已完成(2)或任务错误(3)，显示"重新校对"，否则显示"开始校对"
 */
const proofreadButtonText = computed(() => {
  const status = jobStatusSnapshot.value?.jobStatus;
  return status === '2' || status === '3' ? '重新校对' : '开始校对';
});

const documentName = ref(DEFAULT_DOCUMENT_TITLE);
const documentHtml = ref("");
const documentWordCount = computed(() => {
  const text = documentHtml.value.replace(/<[^>]*>/g, " ").replace(/\s+/g, "");
  return text.length;
});
const proofreadingIssues = ref<ProofreadingIssue[]>([]);
const summaryCards = computed<SummaryCard[]>(() => {
  const counts = proofreadingIssues.value.reduce<Record<string, number>>((acc, issue) => {
    acc[issue.category] = (acc[issue.category] ?? 0) + 1;
    return acc;
  }, {});
  return summaryCardTemplates.map((card) => {
    const value = counts[card.key] ?? 0;
    return {
      ...card,
      value,
      remark: card.remark || (value ? `发现 ${value} 个` : "暂无问题"),
    };
  });
});
const summaryTabs = computed(() =>
  summaryCards.value.map((card) => ({
    key: card.key,
    label: card.label,
    count: card.value,
  })),
);
const activeSummaryTab = ref(summaryTabs.value[0]?.key ?? "");
const filteredIssues = computed(() => {
  if (!activeSummaryTab.value) return [];
  return proofreadingIssues.value.filter((issue) => issue.category === activeSummaryTab.value);
});
const activeIssueId = ref("");
const issueOccurrenceCounts = ref<Record<string, number>>({});
const issueOccurrenceCursor = ref<Record<string, number>>({});
const issueDefaultOccurrenceIndex = ref<Record<string, number>>({});
const issuePositionCache = ref<Record<string, RangeOffsets[]>>({});
type IssueNavPayload = { issue: ProofreadingIssue; step: number };

type AiDocumentEditorExpose = {
  setHtml: (value: string) => void;
  waitForReady?: () => Promise<void>;
  getHtml?: () => string;
  getEditor?: () => any;
  getPlainText?: () => string;
};
const editorRef = ref<AiDocumentEditorExpose | null>(null);
const isUploadingDocument = ref(false);
const isExportingDocx = ref(false);
const isStartingProofread = ref(false);
const jobStatusDialogVisible = ref(false);
const jobStatusCurrentId = ref("");
const jobStatusSnapshot = ref<ProofreadJobStatusSnapshot | null>(null);
const jobStatusStartTime = ref("");
const jobStatusLastUpdated = ref("");
const jobStatusError = ref("");
const jobStatusPolling = ref(false);
const jobStatusAutoRefreshEnabled = ref(true);

// ======================== 步骤进度条相关 ========================
type ProofreadStep = {
  name: string;
  code: string;
  /** 该步骤包含的所有子节点名称（用于匹配 progressText） */
  childNames: string[];
};

/** 一级步骤（parentId === 'ROOT'），包含子节点名称列表 */
const proofreadSteps = ref<ProofreadStep[]>([]);

/**
 * 递归收集节点下所有子节点的名称
 */
const collectAllChildNames = (nodes: AiProofreadingNs.DimensionNode[]): string[] => {
  const names: string[] = [];
  for (const node of nodes) {
    names.push(node.name);
    if (node.children && node.children.length > 0) {
      names.push(...collectAllChildNames(node.children));
    }
  }
  return names;
};

/**
 * 加载校对维度树
 * - 提取一级节点（parentId === 'ROOT'）作为步骤
 * - 为每个步骤收集所有子节点名称
 */
const loadProofreadSteps = async () => {
  try {
    const res = await fetchProofreadDimensionTree();
    if (res.data) {
      const rootNodes = res.data.filter(node => node.parentId === 'ROOT');
      proofreadSteps.value = rootNodes.map(node => {
        // 收集该一级节点下所有子节点的名称
        const childNames = node.children && node.children.length > 0
          ? collectAllChildNames(node.children)
          : [];
        // 同时包含自身名称
        childNames.unshift(node.name);
        return {
          name: node.name,
          code: node.code,
          childNames,
        };
      });
    }
  } catch {
    // 静默处理错误，步骤条非关键功能
  }
};

/**
 * 计算当前步骤索引
 * - 任务完成时，返回步骤总数（所有步骤显示完成）
 * - 任务进行中，根据 progress 文字匹配步骤的子节点名称
 */
const jobStatusCurrentStep = computed(() => {
  // 任务已完成，所有步骤显示完成
  if (jobStatusIsTerminal.value && jobStatusStatusTone.value === 'success') {
    return proofreadSteps.value.length;
  }

  const progress = jobStatusProgressText.value;
  if (!progress || progress === '--') return 0;

  // 遍历每个步骤，检查 progressText 是否匹配该步骤的子节点名称
  const idx = proofreadSteps.value.findIndex(step =>
    step.childNames.some(childName =>
      childName === progress || progress.includes(childName) || childName.includes(progress)
    )
  );

  return idx >= 0 ? idx : 0;
});

// 使用 VueUse 的 useIntervalFn 替代手动定时器管理
const { pause: pauseJobStatusPoll, resume: resumeJobStatusPoll } = useIntervalFn(
  () => {
    if (jobStatusDialogVisible.value && !jobStatusIsTerminal.value && jobStatusAutoRefreshEnabled.value) {
      void pollJobStatus();
    }
  },
  JOB_STATUS_POLL_INTERVAL,
  { immediate: false }
);
const jobResultsLoading = ref(false);
const jobResultsError = ref("");
const jobResultsJobId = ref("");
const jobResultsRecords = ref<AiProofreadingNs.JobResultItem[]>([]);
const jobResultsAutoSynced = ref(false);

const jobStatusDisplay = computed(() => jobStatusSnapshot.value);
const jobStatusStatusLabel = computed(() => {
  const status = jobStatusDisplay.value?.jobStatus;
  if (!status) return "准备中";
  return jobStatusLabelMap[status] ?? `状态 ${status}`;
});
const jobStatusStatusTone = computed(() => {
  const status = jobStatusDisplay.value?.jobStatus;
  if (!status) return "processing";
  return jobStatusClassMap[status] ?? "processing";
});
const jobStatusIsTerminal = computed(() => {
  const status = jobStatusDisplay.value?.jobStatus ?? "";
  return status === "2" || status === "3";
});
const jobStatusTaskIdDisplay = computed(() => jobStatusDisplay.value?.jobId || jobStatusCurrentId.value || "--");
const jobStatusFinishTime = computed(() => jobStatusDisplay.value?.finishTime ?? "");
const jobStatusTaskError = computed(() => jobStatusDisplay.value?.error ?? "");
const jobStatusProgressText = computed(() => jobStatusDisplay.value?.processInfo || "--");
const jobResultsCount = computed(() => jobResultsRecords.value.length);

const showDimensionModal = ref(false);

const handleDimensionApply = async (dimensions: SelectedDimensionPayload[]) => {
  if (isStartingProofread.value) return;
  if (!dimensions.length) {
    message.error("请至少选择一个校对维度");
    return;
  }
  const htmlContent = getDocumentHtml();
  if (!htmlContent) {
    message.error("请先输入或上传需要校对的内容");
    return;
  }
  const sanitizedContent = getDocumentPlainText().trim();
  if (!sanitizedContent) {
    message.error("请先输入或上传需要校对的内容");
    return;
  }
  const requestPayload: AiProofreadingNs.StartCheck["request"] = {
    fileName: documentName.value?.trim() || DEFAULT_DOCUMENT_TITLE,
    htmlContent,
    dimensions,
  };
  try {
    isStartingProofread.value = true;
    const response = await startProofreadCheckJob(requestPayload);
    const jobId = response?.data?.jobId;
    const successText =
      jobId === undefined || jobId === null ? "校对任务已启动" : `校对任务已启动（任务 ID：${jobId}）`;
    message.success(successText);
    showDimensionModal.value = false;
    if (jobId !== undefined && jobId !== null) {
      startJobStatusTracking(jobId);
    }
  } catch (error) {
    const errMsg = (error as { msg?: string })?.msg ?? "启动校对失败，请稍后重试";
    message.error(errMsg);
  } finally {
    isStartingProofread.value = false;
  }
};

const handleProofreadStart = () => {
  showDimensionModal.value = true;
};

/**
 * 点击"校对记录"按钮，打开任务状态对话框
 * 仅当任务状态为"进行中"或"已完成"时可用
 */
const handleViewJobStatus = () => {
  if (!canViewJobStatus.value) {
    message.warning('当前没有可查看的校对任务');
    return;
  }
  if (!jobStatusCurrentId.value) {
    message.warning('当前没有关联的任务ID');
    return;
  }

  // 打开对话框
  jobStatusDialogVisible.value = true;

  // 重新启用自动刷新
  jobStatusAutoRefreshEnabled.value = true;

  // 如果任务未终止，启动轮询
  if (!jobStatusIsTerminal.value) {
    resumeJobStatusPoll();
    void pollJobStatus();
  }
};

// ======================== 校对结果与定位逻辑 ========================
/**
 * 基于匹配索引或文本片段计算问题的默认出现序号，供高亮跳转使用。
 */
const recomputeIssueOccurrenceDefaults = () => {
  const defaults: Record<string, number> = {};
  const seenBySnippet: Record<string, number> = {};
  proofreadingIssues.value.forEach((issue) => {
    if (typeof issue.matchIndex === "number" && Number.isFinite(issue.matchIndex)) {
      defaults[issue.id] = Math.max(0, Math.floor(issue.matchIndex) - 1);
      return;
    }
    const snippet = issue.text?.trim().toLowerCase();
    if (snippet) {
      seenBySnippet[snippet] = (seenBySnippet[snippet] ?? 0) + 1;
      defaults[issue.id] = seenBySnippet[snippet] - 1;
    } else {
      defaults[issue.id] = 0;
    }
  });
  issueDefaultOccurrenceIndex.value = defaults;
  issueOccurrenceCursor.value = { ...defaults };
  issuePositionCache.value = {};
  issueOccurrenceCounts.value = {};
};

watch(
  proofreadingIssues,
  () => {
    recomputeIssueOccurrenceDefaults();
  },
  { deep: true },
);
watch(
  () => documentHtml.value,
  () => {
    issuePositionCache.value = {};
    issueOccurrenceCounts.value = {};
    issueOccurrenceCursor.value = { ...issueDefaultOccurrenceIndex.value };
  },
);
recomputeIssueOccurrenceDefaults();
/**
 * 去除高亮包裹，保证导出/提交使用纯净 HTML。
 * @param html 原始 HTML 字符串
 */
const stripHighlightWrappers = (html: string) => {
  if (!html || typeof window === "undefined" || typeof DOMParser === "undefined") {
    return html;
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<body>${html}</body>`, "text/html");
    doc.body.querySelectorAll(HIGHLIGHT_SELECTOR).forEach((node) => {
      const parent = node.parentNode;
      if (!parent) {
        node.remove();
        return;
      }
      while (node.firstChild) {
        parent.insertBefore(node.firstChild, node);
      }
      parent.removeChild(node);
    });
    return doc.body.innerHTML;
  } catch {
    return html;
  }
};
/**
 * 获取编辑器当前 HTML，自动移除高亮包装。
 */
const getDocumentHtml = () => {
  const raw = (editorRef.value?.getHtml?.() ?? documentHtml.value ?? "").trim();
  if (!raw) return raw;
  return stripHighlightWrappers(raw);
};

/**
 * 从 HTML 文本提取纯文本，支持无 DOM 环境的回退。
 * @param html 原始 HTML
 */
const extractPlainTextFromHtml = (html: string) => {
  if (!html) return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return html.replace(/<[^>]+>/g, " ");
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<body>${html}</body>`, "text/html");
    return doc.body.textContent ?? doc.body.innerText ?? "";
  } catch {
    return html.replace(/<[^>]+>/g, " ");
  }
};

/**
 * 获取文档纯文本，优先走编辑器暴露的接口。
 */
const getDocumentPlainText = () => {
  try {
    const direct = editorRef.value?.getPlainText?.();
    if (typeof direct === "string") {
      return direct;
    }
  } catch {
    /* empty */
  }
  return extractPlainTextFromHtml(getDocumentHtml());
};

// ======================== 任务结果同步与状态轮询 ========================
/**
 * 重置任务结果相关状态。
 */
const resetJobResultsState = () => {
  jobResultsLoading.value = false;
  jobResultsError.value = "";
  jobResultsRecords.value = [];
  jobResultsJobId.value = "";
  jobResultsAutoSynced.value = false;
};

/**
 * 将后端返回的类别映射为前端卡片 key。
 * @param item 任务结果条目
 */
const resolveResultCategoryKey = (item: AiProofreadingNs.JobResultItem): SummaryCardTemplate["key"] => {
  const categoryRaw = typeof item.category === "string" ? item.category.trim() : "";
  if (categoryRaw) {
    const exactKeyMatch = summaryCardTemplates.find((card) => card.key === categoryRaw);
    if (exactKeyMatch) {
      return exactKeyMatch.key;
    }
    const exactLabelMatch = summaryCardTemplates.find((card) => card.label === categoryRaw);
    if (exactLabelMatch) {
      return exactLabelMatch.key;
    }
  }
  return "custom";
};

/**
 * 将任务结果转为页面展示的问题列表。
 * @param records 结果列表
 */
const convertJobResultsToIssues = (records: AiProofreadingNs.JobResultItem[]): ProofreadingIssue[] => {
  return records.map((record, index) => {
    const id = record.id !== undefined && record.id !== null ? String(record.id) : `${record.jobId ?? "job"}-${index + 1}`;
    const title = record.issueType?.trim() || record.category?.trim() || `问题 ${index + 1}`;
    const description =
      record.description?.trim() || record.suggestion?.trim() || "检测到潜在问题，详情请查看后台记录。";
    const suggestion = record.suggestion?.trim();
    const changeTo = record.changeTo?.trim();
    const snippet = record.issueText?.trim() || record.description?.trim() || changeTo;
    return {
      id,
      category: resolveResultCategoryKey(record),
      title,
      description,
      suggestion: suggestion || undefined,
      changeTo: changeTo || undefined,
      text: snippet,
    };
  });
};

/**
 * 应用任务结果到问题列表并处理当前选中标签。
 * @param records 结果列表
 */
const applyJobResultsToIssues = (records: AiProofreadingNs.JobResultItem[]) => {
  const issues = convertJobResultsToIssues(records);
  proofreadingIssues.value = issues;
  activeIssueId.value = "";
  if (!issues.length) {
    activeSummaryTab.value = summaryTabs.value[0]?.key ?? "";
    return;
  }
  const hasActiveCategory = issues.some((issue) => issue.category === activeSummaryTab.value);
  if (!hasActiveCategory) {
    activeSummaryTab.value = issues[0].category;
  }
};
/**
 * 加载历史任务结果并同步问题列表。
 * @param jobId 任务 ID
 */
const loadHistoryJobResults = async (jobId: string) => {
  jobResultsLoading.value = true;
  jobResultsError.value = "";
  try {
    const response = await fetchProofreadJobResults(jobId);
    const records = response?.data ?? [];
    jobResultsRecords.value = records;
    jobResultsJobId.value = jobId;
    jobResultsAutoSynced.value = true;
    applyJobResultsToIssues(records);
  } catch (error: any) {
    jobResultsError.value = error?.msg || "历史问题加载失败";
    applyJobResultsToIssues([]);
    throw error;
  } finally {
    jobResultsLoading.value = false;
  }
};

/**
 * 统一格式化时间，使用 VueUse 的 useDateFormat。
 */
const formatDateTime = (input?: string | number | Date | null) => {
  if (input === undefined || input === null) return "";
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return typeof input === "string" ? input : "";
  }
  return useDateFormat(date, 'YYYY-MM-DD HH:mm:ss').value;
};

// 轮询任务状态
const synchronizeJobResults = async (
  jobId: string | number,
  options: { silent?: boolean; autoSync?: boolean } = {},
) => {
  const normalizedId = String(jobId ?? "").trim();
  if (!normalizedId || jobResultsLoading.value) return;
  const silent = options.silent ?? false;
  jobResultsLoading.value = true;
  if (!silent) jobResultsError.value = "";
  try {
    const response = await fetchProofreadJobResults(normalizedId);
    const records = response?.data ?? [];
    jobResultsRecords.value = records;
    jobResultsJobId.value = normalizedId;
    jobResultsError.value = "";
    applyJobResultsToIssues(records);
    if (options.autoSync) jobResultsAutoSynced.value = true;
    if (!silent) {
      const toastText = records.length ? `已同步 ${records.length} 条校对结果` : "未获取到新的校对结果";
      records.length ? message.success(toastText) : message.info(toastText);
    }
  } catch (error) {
    const errMsg = (error as { msg?: string })?.msg ?? "获取任务结果失败";
    jobResultsError.value = errMsg;
    if (!silent) message.error(errMsg);
  } finally {
    jobResultsLoading.value = false;
  }
};

const pollJobStatus = async () => {
  if (!jobStatusDialogVisible.value || !jobStatusCurrentId.value) return;
  jobStatusPolling.value = true;
  jobStatusError.value = "";
  try {
    const response = await fetchProofreadJobStatus(jobStatusCurrentId.value);
    const data = response?.data;
    if (data) {
      const progressText = typeof data.processInfo === "string" ? data.processInfo : jobStatusSnapshot.value?.processInfo;
      jobStatusSnapshot.value = {
        jobId: String(data.jobId ?? jobStatusCurrentId.value),
        jobStatus: data.jobStatus ?? jobStatusSnapshot.value?.jobStatus ?? "1",
        finishTime: data.finishTime ?? jobStatusSnapshot.value?.finishTime,
        error: data.error ?? jobStatusSnapshot.value?.error,
        processInfo: progressText,
      };
      jobStatusLastUpdated.value = formatDateTime(new Date());
      const shouldSyncResults =
        data.jobStatus === "2" &&
        jobStatusCurrentId.value &&
        (!jobResultsAutoSynced.value || jobResultsJobId.value !== jobStatusCurrentId.value);
      if (shouldSyncResults) {
        void synchronizeJobResults(jobStatusCurrentId.value, { silent: true, autoSync: true });
      }
    }
    if (jobStatusIsTerminal.value) {
      jobStatusAutoRefreshEnabled.value = false;
      pauseJobStatusPoll();
    }
  } catch (error) {
    jobStatusError.value = (error as { msg?: string })?.msg ?? "查询任务状态失败";
  } finally {
    jobStatusPolling.value = false;
  }
};

/**
 * 启动指定任务的状态追踪并弹出状态对话框。
 */
const startJobStatusTracking = (jobId: string | number) => {
  const normalizedId = String(jobId ?? "").trim();
  if (!normalizedId) return;
  jobStatusCurrentId.value = normalizedId;
  jobStatusDialogVisible.value = true;
  jobStatusError.value = "";
  jobStatusAutoRefreshEnabled.value = true;
  jobStatusSnapshot.value = { jobId: normalizedId, jobStatus: "1", processInfo: "" };
  const timestamp = formatDateTime(new Date());
  jobStatusStartTime.value = timestamp;
  jobStatusLastUpdated.value = timestamp;
  resetJobResultsState();
  resumeJobStatusPoll();
  void pollJobStatus();
};

/**
 * 暂停自动刷新。
 */
const pauseJobStatusAutoRefresh = () => {
  jobStatusAutoRefreshEnabled.value = false;
  pauseJobStatusPoll();
};

/**
 * 关闭任务状态弹窗。
 */
const closeJobStatusDialog = () => {
  pauseJobStatusAutoRefresh();
  jobStatusDialogVisible.value = false;
};

onBeforeUnmount(() => {
  pauseJobStatusAutoRefresh();
});

// 处理从历史记录页面跳转过来的情况
onMounted(async () => {
  // 加载步骤数据（用于任务状态弹窗的进度条）
  void loadProofreadSteps();

  const jobId = route.query.jobId as string | undefined;
  if (!jobId) return;

  try {
    const response = await fetchProofreadHistoryDetail(jobId);
    const detail = response?.data;
    if (!detail) throw new Error("未获取到记录详情");
    const htmlContent = typeof detail.fileContent === "string" ? detail.fileContent : "";
    await applyEditorHtml(htmlContent || "");
    documentName.value = detail.fileName?.trim() || DEFAULT_DOCUMENT_TITLE;

    // 设置任务ID和状态，以便按钮状态正确显示
    jobStatusCurrentId.value = String(jobId);
    if (detail.jobStatus) {
      jobStatusSnapshot.value = {
        jobId: String(jobId),
        jobStatus: String(detail.jobStatus),
        finishTime: detail.finishTime ?? "",
        error: detail.error ?? "",
        processInfo: "",
      };
      jobStatusStartTime.value = formatDateTime(detail.createTime);
    }

    await loadHistoryJobResults(jobId);
    message.success("已载入历史记录");
  } catch (error: any) {
    message.error(error?.msg || error?.message || "获取历史详情失败，请稍后再试");
  }
});

// 编辑器相关工具函数
const ensureEditorInstance = async () => {
  if (!editorRef.value) return null;
  try {
    await editorRef.value.waitForReady?.();
  } catch {}
  return editorRef.value.getEditor?.() ?? null;
};

const runWithoutUndo = (editor: any, task: () => void) => {
  if (!editor || typeof task !== "function") return;
  const ignore = editor.undoManager?.ignore;
  typeof ignore === "function" ? ignore.call(editor.undoManager, task) : task();
};

/**
 * 收集某个问题在文档中的出现位置，支持缓存。
 * @param issue 当前问题
 * @param editor 编辑器实例
 */
const collectIssuePositions = (issue: ProofreadingIssue, editor: any): RangeOffsets[] => {
  const cacheKey = issue.id;
  const cached = issuePositionCache.value[cacheKey];
  if (cached) return cached;
  const positions: RangeOffsets[] = [];
  if (typeof issue.startOffset === "number" && (typeof issue.endOffset === "number" || typeof issue.length === "number")) {
    const start = Math.max(0, issue.startOffset);
    const end =
      typeof issue.endOffset === "number"
        ? Math.max(start, issue.endOffset)
        : start + Math.max(0, issue.length ?? 0);
    if (end > start) positions.push({ start, end });
  }
  if (!positions.length) {
    const snippet = issue.text?.trim();
    const body = editor?.getBody?.();
    const bodyText = body?.textContent ?? "";
    if (snippet && bodyText) {
      const lowerBody = bodyText.toLowerCase();
      const lowerSnippet = snippet.toLowerCase();
      let searchFrom = 0;
      const step = Math.max(1, lowerSnippet.length);
      while (searchFrom <= lowerBody.length) {
        const idx = lowerBody.indexOf(lowerSnippet, searchFrom);
        if (idx === -1) break;
        positions.push({ start: idx, end: idx + snippet.length });
        searchFrom = idx + step;
      }
    }
  }
  issuePositionCache.value = { ...issuePositionCache.value, [cacheKey]: positions };
  issueOccurrenceCounts.value = { ...issueOccurrenceCounts.value, [cacheKey]: positions.length };
  return positions;
};

// 高亮清除与格式化
const clearEditorHighlights = (editor?: any) => {
  const ed = editor ?? editorRef.value?.getEditor?.();
  const doc = ed?.getDoc?.();
  if (!ed || !doc) return;
  try {
    ed.formatter?.remove?.(HIGHLIGHT_FORMAT, {}, doc.body);
  } catch {}
  const nodes = Array.from(doc.querySelectorAll(HIGHLIGHT_SELECTOR)) as HTMLElement[];
  if (!nodes.length) return;
  runWithoutUndo(ed, () => {
    nodes.forEach((node) => {
      try {
        ed.dom?.remove?.(node, true);
      } catch {
        const parent = node.parentNode;
        if (!parent) {
          node.remove();
          return;
        }
        while (node.firstChild) parent.insertBefore(node.firstChild, node);
        parent.removeChild(node);
      }
    });
    ed.nodeChanged?.();
  });
};

const ensureHighlightFormat = (editor: any) => {
  if (!editor?.formatter) return;
  const existing = editor.formatter.get?.(HIGHLIGHT_FORMAT);
  if (existing) return;
  try {
    editor.formatter.register(HIGHLIGHT_FORMAT, {
      inline: "span",
      attributes: { [HIGHLIGHT_ATTRIBUTE]: "true", class: HIGHLIGHT_CLASS },
      styles: { backgroundColor: "rgba(250, 204, 21, 0.35)", borderRadius: "2px", padding: "0 1px" },
    });
  } catch {}
};

const createRangeFromOffsets = (editor: any, start: number, end: number): Range | null => {
  const doc = editor?.getDoc?.();
  const body = editor?.getBody?.();
  if (!doc || !body) return null;
  const normalizedStart = Math.max(0, Math.min(start, end));
  const normalizedEnd = Math.max(0, Math.max(start, end));
  const walker = doc.createTreeWalker(body, NodeFilter.SHOW_TEXT, null);
  let consumed = 0;
  let startPoint: { node: Text; offset: number } | null = null;
  let endPoint: { node: Text; offset: number } | null = null;
  let lastNode: Text | null = null;

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const textLength = node.textContent?.length ?? 0;
    const nodeStart = consumed;
    const nodeEnd = consumed + textLength;

    if (!startPoint && normalizedStart <= nodeEnd) {
      startPoint = { node, offset: Math.max(0, normalizedStart - nodeStart) };
    }
    if (!endPoint && normalizedEnd <= nodeEnd) {
      endPoint = { node, offset: Math.max(0, normalizedEnd - nodeStart) };
      break;
    }

    consumed = nodeEnd;
    lastNode = node;
  }

  if (!startPoint && lastNode) {
    startPoint = { node: lastNode, offset: lastNode.textContent?.length ?? 0 };
  }
  if (!endPoint) {
    if (lastNode) {
      endPoint = { node: lastNode, offset: lastNode.textContent?.length ?? 0 };
    } else if (startPoint) {
      endPoint = { node: startPoint.node, offset: startPoint.offset };
    }
  }
  if (!startPoint || !endPoint) return null;

  try {
    const range = doc.createRange();
    range.setStart(startPoint.node, startPoint.offset);
    range.setEnd(endPoint.node, endPoint.offset);
    return range;
  } catch {
    return null;
  }
};

/**
 * 高亮指定问题的某次出现，并滚动至视野。
 * @param issue 当前问题
 * @param occurrenceIndex 指定出现序号（可选）
 * @param editorInstance 复用的编辑器实例（可选）
 */
const highlightIssueRange = async (issue: ProofreadingIssue, occurrenceIndex?: number, editorInstance?: any) => {
  const editor = editorInstance ?? (await ensureEditorInstance());
  if (!editor) {
    message.error("编辑器尚未准备好");
    return false;
  }
  const positions = collectIssuePositions(issue, editor);
  if (!positions.length) {
    message.warning("无法在文档中定位该问题");
    return false;
  }
  const defaultIndex = issueOccurrenceCursor.value[issue.id] ?? issueDefaultOccurrenceIndex.value[issue.id] ?? 0;
  const clampedIndex = Math.max(0, Math.min(typeof occurrenceIndex === "number" ? occurrenceIndex : defaultIndex, positions.length - 1));
  const offsets = positions[clampedIndex];
  if (!offsets || offsets.start === offsets.end) {
    message.warning("无法在文档中定位该问题");
    return false;
  }
  const range = createRangeFromOffsets(editor, offsets.start, offsets.end);
  if (!range || range.collapsed) {
    message.warning("定位到的文本为空，请检查文档内容");
    return false;
  }
  const doc = editor.getDoc?.();
  if (!doc) return false;

  // 将选中范围标记高亮并滚动到视野
  runWithoutUndo(editor, () => {
    clearEditorHighlights(editor);
    ensureHighlightFormat(editor);
    editor.selection?.setRng(range);
    try {
      editor.formatter?.apply?.(HIGHLIGHT_FORMAT);
    } catch {
      /* empty */
    }
    const highlightNode = editor.selection?.getNode?.()?.closest?.(HIGHLIGHT_SELECTOR) ?? doc.querySelector(HIGHLIGHT_SELECTOR);
    if (highlightNode && typeof highlightNode.scrollIntoView === "function") {
      highlightNode.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    if (highlightNode) {
      if (editor.selection?.setCursorLocation) {
        editor.selection.setCursorLocation(highlightNode, 0);
      } else if (editor.selection?.select) {
        editor.selection.select(highlightNode);
      }
    }
    editor.nodeChanged?.();
  });

  issueOccurrenceCursor.value = { ...issueOccurrenceCursor.value, [issue.id]: clampedIndex };
  issueOccurrenceCounts.value = { ...issueOccurrenceCounts.value, [issue.id]: positions.length };

  return true;
};

const replaceHighlightContent = (wrapper: HTMLElement | null, text: string) => {
  if (!wrapper) return false;
  const doc = wrapper.ownerDocument;
  if (!doc) {
    wrapper.textContent = text;
    return true;
  }
  const parent = wrapper.parentNode;
  const textNode = doc.createTextNode(text);
  if (parent) {
    parent.replaceChild(textNode, wrapper);
  } else {
    wrapper.textContent = "";
    wrapper.appendChild(textNode);
  }
  return true;
};

// 问题点击和高亮相关
const clearActiveHighlight = async () => {
  if (!activeIssueId.value) return;
  const editor = await ensureEditorInstance();
  if (editor) clearEditorHighlights(editor);
  activeIssueId.value = "";
};

const handleSummaryTabChange = (tabKey: string) => {
  activeSummaryTab.value = tabKey;
  void clearActiveHighlight();
};

const handleIssueClick = async (issue: ProofreadingIssue) => {
  if (activeIssueId.value === issue.id) {
    await clearActiveHighlight();
    return;
  }
  const targetIndex = issueOccurrenceCursor.value[issue.id] ?? issueDefaultOccurrenceIndex.value[issue.id] ?? 0;
  const success = await highlightIssueRange(issue, targetIndex);
  if (success) activeIssueId.value = issue.id;
};

/**
 * 多次出现的文本问题，按步长切换定位。
 * @param issue 当前问题
 * @param step 步长（1 或 -1）
 */
const handleIssueOccurrenceNav = async (issue: ProofreadingIssue, step: number) => {
  const editor = await ensureEditorInstance();
  if (!editor) {
    message.error("编辑器尚未准备好");
    return;
  }
  const positions = collectIssuePositions(issue, editor);
  if (!positions.length) {
    message.warning("未找到匹配内容");
    return;
  }
  const total = positions.length;
  if (total === 1) {
    await highlightIssueRange(issue, 0, editor);
    activeIssueId.value = issue.id;
    return;
  }
  const current = issueOccurrenceCursor.value[issue.id] ?? issueDefaultOccurrenceIndex.value[issue.id] ?? 0;
  const nextIndex = (current + step + total) % total;
  const success = await highlightIssueRange(issue, nextIndex, editor);
  if (success) {
    activeIssueId.value = issue.id;
  }
};

const handleIssueOccurrenceNavFromChild = ({ issue, step }: IssueNavPayload) => {
  void handleIssueOccurrenceNav(issue, step);
};

/**
 * 接受问题建议，替换对应文本。
 * @param issue 当前问题
 */
const handleIssueAccept = async (issue: ProofreadingIssue) => {
  const replacement = issue.changeTo?.trim();
  if (!replacement) return;
  if (activeIssueId.value !== issue.id) {
    message.warning("请先点击该问题以定位原文");
    return;
  }
  const editor = await ensureEditorInstance();
  if (!editor) {
    message.error("编辑器尚未准备好");
    return;
  }
  const positions = collectIssuePositions(issue, editor);
  if (!positions.length) {
    message.warning("未找到可替换的文本");
    return;
  }
  const targetIndex = issueOccurrenceCursor.value[issue.id] ?? issueDefaultOccurrenceIndex.value[issue.id] ?? 0;
  const offsets = positions[targetIndex];
  if (!offsets) {
    message.warning("未找到可替换的文本");
    return;
  }
  const highlighted = await highlightIssueRange(issue, targetIndex, editor);
  if (!highlighted) return;
  const range = createRangeFromOffsets(editor, offsets.start, offsets.end);
  if (!range || range.collapsed) {
    message.warning("未能选中待替换内容");
    return;
  }
  const doc = editor.getDoc?.();
  const highlightNode =
    editor.selection?.getNode?.()?.closest?.(HIGHLIGHT_SELECTOR) ??
    doc?.querySelector?.(HIGHLIGHT_SELECTOR) ??
    null;
  const applyReplacement = () => {
    const replaced = replaceHighlightContent(highlightNode as HTMLElement | null, replacement);
    if (!replaced) {
      const encoded = editor.dom?.encode?.(replacement) ?? replacement;
      if (doc) {
        try {
          const textNode = doc.createTextNode(replacement);
          range.deleteContents();
          range.insertNode(textNode);
        } catch {
          editor.selection?.setRng(range);
          if (editor.selection?.setContent) {
            editor.selection.setContent(encoded);
          } else if (editor.execCommand) {
            editor.execCommand("mceInsertContent", false, encoded);
          } else {
            editor.insertContent?.(encoded);
          }
        }
      } else {
        editor.selection?.setRng(range);
        if (editor.selection?.setContent) {
          editor.selection.setContent(encoded);
        } else if (editor.execCommand) {
          editor.execCommand("mceInsertContent", false, encoded);
        } else {
          editor.insertContent?.(encoded);
        }
      }
    }
    editor.nodeChanged?.();
    clearEditorHighlights(editor);
    activeIssueId.value = "";
    issuePositionCache.value = {};
    issueOccurrenceCounts.value = {};
  };
  try {
    // 通过 undoManager 保持可撤销，避免直接破坏历史记录
    const transact = editor.undoManager?.transact;
    if (typeof transact === "function") {
      transact.call(editor.undoManager, applyReplacement);
    } else {
      applyReplacement();
    }
    message.success("已接受建议修改");
  } catch (error) {
    message.error("应用建议失败，请手动调整");
  }
};

watch(proofreadingIssues, (issues) => {
  if (!activeIssueId.value) return;
  if (!issues.some((issue) => issue.id === activeIssueId.value)) {
    void clearActiveHighlight();
  }
});

const applyEditorHtml = async (html: string) => {
  clearEditorHighlights();
  activeIssueId.value = "";
  documentHtml.value = html;
  await nextTick();
  try {
    await editorRef.value?.waitForReady?.();
  } catch {}
  editorRef.value?.setHtml(html);
};

const handleResetDocument = async () => {
  await applyEditorHtml("");
  documentName.value = DEFAULT_DOCUMENT_TITLE;
  proofreadingIssues.value = [];
  activeSummaryTab.value = summaryCardTemplates[0]?.key ?? "";
  resetJobResultsState();
};

const handleUploadClick = () => {
  void handleResetDocument();
};

const handleFileChange = async (file: File | null) => {
  if (!file) return;

  const isDocOrDocx = /\.(docx?)$/i.test(file.name);
  if (!isDocOrDocx) {
    message.error("仅支持上传 doc/docx 文档");
    return;
  }

  try {
    isUploadingDocument.value = true;
    const response = await convertDocxToHtml(file);
    await applyEditorHtml(response.data?.content ?? "");
    documentName.value = response.data?.name ?? file.name;
    message.success("上传成功");
  } catch (error) {
    message.error((error as { msg?: string })?.msg ?? "上传失败，请稍后重试");
  } finally {
    isUploadingDocument.value = false;
  }
};

const handleExportDocx = async () => {
  if (isExportingDocx.value) return;
  const htmlContent = getDocumentHtml();
  if (!htmlContent) {
    message.error("暂无可导出的内容");
    return;
  }
  isExportingDocx.value = true;
  try {
    const blob = (await exportDocxFromHtml({
      html: htmlContent,
      baseUrl: apiBaseUrl || undefined,
    })) as unknown as Blob;
    const docName = documentName.value?.trim() || DEFAULT_DOCUMENT_TITLE;
    const fileName = `${docName}-${Date.now()}.docx`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    message.success("DOCX 已导出");
  } catch (error) {
    message.error((error as { msg?: string })?.msg || "导出 DOCX 失败");
  } finally {
    isExportingDocx.value = false;
  }
};

const handleEditorInit = () => editorRef.value?.setHtml(documentHtml.value);

const closeSolutionMenu = () => showSolutionMenu.value = false;
</script>


<style scoped lang="scss">
@use './index.scss' as *;
</style>
