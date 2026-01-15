<template>
	<div class="card bg-white shadow-sm border border-gray-200 h-full">
		<!-- Card Header -->
		<div class="border-b border-gray-200 px-6 py-4">
			<div class="flex justify-between items-center">
				<h3 class="text-base font-semibold text-gray-900">{{ $t('poster.preview') }}</h3>
				<button class="btn btn-primary btn-sm text-white gap-2" @click="exportPoster">
					<el-icon><Download /></el-icon>
					{{ $t('poster.export') }}
				</button>
			</div>
		</div>

		<!-- Card Body -->
		<div class="p-4">
			<div class="poster-preview" ref="posterRef">
				<div class="poster-content" contenteditable="true" v-html="posterContent"></div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="PosterPreview">
import { ElMessage } from 'element-plus';
import { Download } from '@element-plus/icons-vue';
import { toPng } from 'html-to-image';
import { useI18n } from 'vue-i18n';
import { useDebounceFn } from '@vueuse/core';

// Use i18n
const { t } = useI18n();

// eslint-disable-next-line
const props = defineProps<{
	posterGenerated: boolean;
	templateCode?: string;
}>();

const posterRef = ref<HTMLElement | null>(null);

const posterContent = computed(() => {
	return props.templateCode;
});

// Original export logic
const _exportPoster = async () => {
	try {
		// Safe access to posterRef
		if (!posterRef.value) {
			ElMessage.error(t('poster.export') + '失败，请重试');
			return;
		}

		const futuristicCard = posterRef.value.querySelector('.poster-content') as HTMLElement;
		if (!futuristicCard) {
			ElMessage.error(t('poster.export') + '失败，未找到海报内容');
			return;
		}

		// New logic using html-to-image
		toPng(futuristicCard, { cacheBust: true, pixelRatio: 2 }) // Use toPng and options
			.then((dataUrl) => {
				const link = document.createElement('a');
				link.download = `poster-${Date.now()}.png`;
				link.href = dataUrl;
				link.click();
				ElMessage.success(t('poster.export') + '成功');
			})
			.catch((err) => {
				ElMessage.error(`${t('poster.export')}失败`);
			});
	} catch (error) {
		ElMessage.error(`${t('poster.export')}失败`);
	}
};

// Debounced export function
const exportPoster = useDebounceFn(_exportPoster, 500);

// Expose methods to parent component
defineExpose({
	exportPoster,
});
</script>

<style scoped>
.poster-preview {
	width: 100%;
	min-height: 400px;
	display: flex;
	justify-content: center;
	align-items: center;
}

.poster-content {
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
}

/* Dark mode support */
[data-theme='dark'] .card {
	background-color: var(--next-color-disabled);
	border-color: var(--next-border-color);
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

[data-theme='dark'] .card > div:first-child {
	border-bottom-color: var(--next-border-color);
}

[data-theme='dark'] h3 {
	color: var(--next-color-white);
}

[data-theme='dark'] .btn-primary {
	background-color: #1d9bf0;
	border-color: #1d9bf0;
	color: #ffffff;
}

[data-theme='dark'] .btn-primary:hover {
	background-color: #1a8cd8;
	border-color: #1a8cd8;
}

[data-theme='dark'] .poster-preview {
	background-color: transparent;
}
</style>
