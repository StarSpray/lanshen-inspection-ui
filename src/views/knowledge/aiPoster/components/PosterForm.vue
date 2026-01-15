<template>
	<div class="card bg-white shadow-sm border border-gray-200 h-full">
		<!-- Card Header -->
		<div class="border-b border-gray-200 px-6 py-4">
			<div class="flex justify-between items-center">
				<h3 class="text-base font-semibold text-gray-900">{{ t('poster.promptSettings') }}</h3>
				<el-select v-model="formData.modelName" class="w-60" size="default">
					<el-option v-for="model in modelOptions" :key="model.id" :label="model.name" :value="model.id" />
				</el-select>
			</div>
		</div>

		<!-- Card Body -->
		<div class="p-6">
			<!-- Prompt input -->
			<el-form @submit.prevent :model="formData" label-position="top" ref="formRef" :rules="rules">
				<!-- QR Code upload -->
				<el-form-item :label="t('poster.qrcode')" prop="qrCode">
					<UploadImage v-model:imageUrl="formData.qrCode" :width="'120px'" :height="'120px'" :border-radius="'4px'" :file-size="2" dir="poster" />
				</el-form-item>

				<el-form-item :label="t('poster.content')" prop="content">
					<ai-editor v-model="formData.content" :placeholder="t('poster.placeholder')" :minHeight="400" />
				</el-form-item>

				<el-form-item class="mb-0">
					<div class="flex items-center gap-3">
						<button
							type="button"
							class="btn btn-primary btn-sm text-white"
							@click="onGeneratePoster"
							:disabled="generating"
						>
							<span v-if="generating" class="loading loading-spinner loading-xs"></span>
							{{ t('poster.generate') }}
						</button>
						<button
							type="button"
							class="btn btn-ghost btn-sm"
							@click="onResetForm"
							:disabled="generating"
						>
							{{ t('common.resetBtn') }}
						</button>
						<span v-if="generating" class="text-sm text-gray-500">{{ t('poster.generatingTip') }}</span>
					</div>
				</el-form-item>
			</el-form>
		</div>
	</div>
</template>

<script setup lang="ts" name="PosterForm">
import UploadImage from '/@/components/Upload/Image.vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { useI18n } from 'vue-i18n';
import { list } from '/@/api/knowledge/aiModel';

interface FormData {
	content: string;
	qrCode: string;
	modelName: string;
}

interface ModelOption {
	id: string;
	name: string;
}

const props = defineProps<{
	formData: FormData;
	generating: boolean;
}>();

const emit = defineEmits<{
	(e: 'generate-poster'): void;
	(e: 'reset-form'): void;
	(e: 'update:formData', formData: FormData): void;
}>();

const formRef = ref<FormInstance>();
const modelOptions = ref<ModelOption[]>([]);

const { t } = useI18n();

const rules = ref<FormRules>({
	content: [
		{ required: true, message: t('poster.contentRequired'), trigger: 'blur' },
		{ min: 50, max: 3000, message: t('poster.contentLength'), trigger: 'blur' },
	],
	qrCode: [{ required: true, message: t('poster.qrCodeRequired'), trigger: 'change' }],
	modelName: [{ required: true, message: t('poster.modelRequired'), trigger: 'change' }],
});

const loadModels = async () => {
	try {
		const { data } = await list({ modelType: 'Chat' });
		if (data && Array.isArray(data)) {
			modelOptions.value = data;
			// Set first model as default if available and no model is currently selected
			if (modelOptions.value.length > 0 && !props.formData.modelName) {
				props.formData.modelName = data[0].modelName;
			}
		}
	} catch (error) {
		ElMessage.error(t('poster.loadModelFailed'));
	}
};

onMounted(() => {
	loadModels();
});

const onGeneratePoster = () => {
	if (!formRef.value) return;

	formRef.value.validate((valid) => {
		if (valid) {
			ElMessage.info({ message: t('poster.waitingMessage'), duration: 5000 });
			emit('generate-poster');
		}
	});
};

const onResetForm = () => {
	if (formRef.value) {
		formRef.value.resetFields();
	}
	emit('reset-form');
};
</script>

<style scoped>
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
	--tw-bg-opacity: 1;
	background-color: #1d9bf0;
	border-color: #1d9bf0;
	color: #ffffff;
}

[data-theme='dark'] .btn-primary:hover:not(:disabled) {
	background-color: #1a8cd8;
	border-color: #1a8cd8;
}

[data-theme='dark'] .btn-primary:disabled {
	background-color: var(--next-color-disabled);
	border-color: var(--next-border-color);
	color: var(--next-text-color-placeholder);
	opacity: 0.5;
}

[data-theme='dark'] .btn-ghost {
	background-color: transparent;
	border-color: var(--next-border-color);
	color: var(--next-color-white);
}

[data-theme='dark'] .btn-ghost:hover:not(:disabled) {
	background-color: var(--next-color-hover);
	border-color: #8b98a5;
}

[data-theme='dark'] .btn-ghost:disabled {
	color: var(--next-text-color-placeholder);
	opacity: 0.5;
}

[data-theme='dark'] .text-gray-500 {
	color: var(--next-text-color-regular);
}

[data-theme='dark'] .loading {
	color: #ffffff;
}
</style>
