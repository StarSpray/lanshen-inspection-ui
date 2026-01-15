<template>
	<div class="min-h-screen  p-2">
		<div class="grid grid-cols-1 lg:grid-cols-12 gap-2 max-w-[1800px] mx-auto">
			<!-- Left Column: Template Selection -->
			<div class="lg:col-span-3">
				<TemplateSelector :currentTemplate="currentTemplate" @select-template="selectTemplate" />
			</div>

			<!-- Middle Column: Poster Form -->
			<div class="lg:col-span-5">
				<PosterForm :formData="formData" :generating="generating" @generate-poster="generatePoster" @reset-form="resetForm" />
			</div>

			<!-- Right Column: Poster Preview -->
			<div class="lg:col-span-4">
				<PosterPreview :posterGenerated="posterGenerated" :templateCode="templateCode" @export-poster="exportPoster" ref="posterPreviewRef" />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="AiPost">
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import { EventSourceMessage, fetchEventSource } from '@microsoft/fetch-event-source';

const baseURL = import.meta.env.VITE_API_URL;

// Import components
import TemplateSelector from './components/TemplateSelector.vue';
import PosterForm from './components/PosterForm.vue';
import PosterPreview from './components/PosterPreview.vue';
import { Session } from '/@/utils/storage';
import other from '/@/utils/other';

// Use i18n
const { t } = useI18n();

// Form data
const formData = reactive({
	content: '',
	qrCode: '',
	modelName: '',
});

// Template selection
const currentTemplate = ref<string>('1');
const templateCode = ref<string>('');
const posterGenerated = ref<boolean>(false);
const generating = ref<boolean>(false);
const posterPreviewRef = ref<InstanceType<typeof PosterPreview> | null>(null);

// Select template
const selectTemplate = (template: any) => {
	currentTemplate.value = template.id;
	templateCode.value = template.templateCss + template.templateCode;
};

// SSE生成
const generatePoster = () => {
	if (!formData.content) {
		ElMessage.warning(t('poster.emptyDescription'));
		return;
	}
	generating.value = true;
	templateCode.value = '';
	let data = {
		templateId: currentTemplate.value,
		prompt: formData.content,
		qrCode: baseURL + formData.qrCode,
		modelName: formData.modelName,
	};
	fetchEventSource(`${baseURL}${other.adaptationUrl('/knowledge/aiPoster/generate')}`, {
		method: 'POST',
		headers: {
			Authorization: 'Bearer ' + Session.getToken(),
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(data),
		openWhenHidden: true,
		onmessage(msg: EventSourceMessage) {
			posterGenerated.value = true;
			let json = JSON.parse(msg.data);
			const message = json.message;
			templateCode.value += message;
		},
		onclose() {
			// Remove Markdown code block syntax from final templateCode
			templateCode.value = templateCode.value.replace(/```[\w]*\n?|\n?```/g, '');
			ElMessage.success(t('poster.generateSuccess'));
			generating.value = false;
		},
		onerror(err: any) {
			generating.value = false;
			ElMessage.error(t('poster.generate') + err);
			throw err;
		},
	});
};

// Reset form
const resetForm = () => {
	formData.content = '';
	formData.qrCode = '';
	formData.modelName = '';
	posterGenerated.value = false;
};

// Export poster as image
const exportPoster = () => {
	if (posterPreviewRef.value) {
		posterPreviewRef.value.exportPoster();
	}
};
</script>

<style scoped>
/* Dark mode support */
.min-h-screen {
	transition: background-color 0.3s ease;
}

[data-theme='dark'] .min-h-screen {
	background-color: var(--next-bg-color-page);
}
</style>
