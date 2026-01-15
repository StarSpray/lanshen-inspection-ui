<template>
  <el-dialog v-model="visible" title="校对任务状态" width="800px" :close-on-click-modal="false" @close="handleClose">
    <template #header>
      <div>
        <p class="m-0 text-base font-bold">校对任务状态</p>
        <p class="mt-1 mb-0 text-sm text-gray-500">任务 ID：{{ jobId || '--' }}</p>
      </div>
    </template>

    <!-- 步骤进度条 -->
    <el-steps v-if="steps.length" :active="currentStep" finish-status="success">
      <el-step v-for="step in steps" :key="step.code" :title="step.name" />
    </el-steps>

    <div v-loading="isLoading" :element-loading-text="loadingText">
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-gray-600 dark:text-gray-400">当前状态</span>
          <el-tag :type="statusTone === 'success' ? 'success' : statusTone === 'error' ? 'danger' : 'primary'">
            {{ statusLabel }}
          </el-tag>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-gray-600 dark:text-gray-400">当前进度</span>
          <span class="font-semibold">{{ progressText }}</span>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-gray-600 dark:text-gray-400">启动时间</span>
          <span>{{ startTime || '--' }}</span>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-gray-600 dark:text-gray-400">完成时间</span>
          <span>{{ finishTime || '--' }}</span>
        </div>

        <el-alert v-if="jobResultsCount" type="success" :closable="false" class="mt-4">
          <template #title>
            <span class="font-semibold">结果同步</span>
          </template>
          已同步 {{ jobResultsCount }} 条校对结果
        </el-alert>
      </div>
    </div>

    <el-alert v-if="errorMessage" type="error" :closable="false" class="mt-4">
      {{ errorMessage }}
    </el-alert>

    <el-alert v-if="taskError" type="error" :closable="false" class="mt-2">
      <template #title>错误信息</template>
      {{ taskError }}
    </el-alert>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';

type ProofreadStep = { name: string; code: string };

const props = defineProps<{
  modelValue: boolean;
  jobId: string;
  statusLabel: string;
  statusTone: 'success' | 'error' | 'processing';
  progressText: string;
  startTime: string;
  finishTime: string;
  jobResultsCount: number;
  errorMessage: string;
  taskError: string;
  isTerminal: boolean;
  steps: ProofreadStep[];
  currentStep: number;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const isLoading = computed(() => !props.isTerminal);

const loadingText = computed(() => `正在处理${props.progressText}`);

const handleClose = () => {
  emit('close');
  emit('update:modelValue', false);
};

watch(
  () => props.isTerminal,
  (isTerminalNow, previous) => {
    if (isTerminalNow && !previous && visible.value) {
      handleClose();
    }
  },
);
</script>
