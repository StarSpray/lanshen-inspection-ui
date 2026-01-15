<template>
	<div class="manual-qa-form">
		<el-row :gutter="24" class="mb-4">
			<el-col :span="24">
				<el-form-item label="问题" prop="manualQa.question" class="dark:text-gray-300" required>
					<el-input
						v-model="form.question"
						type="textarea"
						:rows="2"
						maxlength="500"
						show-word-limit
						placeholder="请输入问题"
					/>
				</el-form-item>
			</el-col>
		</el-row>

		<el-row :gutter="24" class="mb-4">
			<el-col :span="24">
				<el-form-item label="答案" prop="manualQa.answer" class="dark:text-gray-300" required>
					<el-input
						v-model="form.answer"
						type="textarea"
						:rows="4"
						maxlength="5000"
						show-word-limit
						placeholder="请输入答案"
					/>
				</el-form-item>
			</el-col>
		</el-row>

		<el-row :gutter="24" class="mb-4">
			<el-col :span="24">
				<el-form-item class="dark:text-gray-300">
					<template #label>
						相似问法
						<tip content="添加不同的问法表达，可提高问题的召回率" />
					</template>
					<div class="w-full">
						<!-- 相似问法列表 -->
						<div v-for="(item, index) in form.similarQuestions" :key="index" class="flex items-center gap-2 mb-2">
							<el-input
								v-model="form.similarQuestions[index]"
								placeholder="请输入相似问法"
								maxlength="500"
							/>
							<el-button
								type="danger"
								:icon="Delete"
								circle
								size="small"
								@click="removeSimilarQuestion(index)"
							/>
						</div>

						<!-- 添加按钮和AI生成按钮 -->
						<div class="flex items-center gap-2 mt-2">
							<el-button
								type="primary"
								plain
								size="small"
								:icon="Plus"
								@click="addSimilarQuestion"
								:disabled="form.similarQuestions?.length >= 5"
							>
								添加问法
							</el-button>
							<el-button
								type="success"
								plain
								size="small"
								:icon="MagicStick"
								:loading="generating"
								@click="generateSimilarQuestions"
								:disabled="!form.question || form.similarQuestions?.length >= 5"
							>
								AI 生成
							</el-button>
						</div>
					</div>
				</el-form-item>
			</el-col>
		</el-row>

		<el-row :gutter="24" class="mb-4">
			<el-col :span="24">
				<el-form-item class="dark:text-gray-300">
					<template #label>
						答案附图
						<tip content="可上传与答案相关的图片，支持多张" />
					</template>
					<upload-img-paste v-model="imagesString" :limit="5" />
				</el-form-item>
			</el-col>
		</el-row>
	</div>
</template>

<script setup lang="ts">
import { PropType } from 'vue';
import { Delete, Plus, MagicStick } from '@element-plus/icons-vue';
import { generateSimilar } from '/@/api/knowledge/aiSlice';
import { useMessage } from '/@/hooks/message';

interface ManualQaForm {
	question: string;
	answer: string;
	similarQuestions: string[];
	images: string[];
}

const props = defineProps({
	modelValue: {
		type: Object as PropType<ManualQaForm>,
		required: true,
	},
	datasetId: {
		type: [String, Number],
		required: true,
	},
});

const emit = defineEmits(['update:modelValue']);

const generating = ref(false);

const form = computed({
	get: () => props.modelValue,
	set: (val) => emit('update:modelValue', val),
});

// 图片 URL 字符串（用于与上传组件绑定，处理 string[] 与 string 的转换）
const imagesString = computed({
	get: () => (form.value.images || []).join(','),
	set: (val: string) => {
		form.value.images = val ? val.split(',').filter(Boolean) : [];
	},
});

// 添加相似问法
const addSimilarQuestion = () => {
	if (!form.value.similarQuestions) {
		form.value.similarQuestions = [];
	}
	if (form.value.similarQuestions.length >= 5) {
		useMessage().warning('最多添加5个相似问法');
		return;
	}
	form.value.similarQuestions.push('');
};

// 删除相似问法
const removeSimilarQuestion = (index: number) => {
	form.value.similarQuestions.splice(index, 1);
};

// AI生成相似问法
const generateSimilarQuestions = async () => {
	if (!form.value.question) {
		useMessage().warning('请先输入问题');
		return;
	}

	const currentCount = form.value.similarQuestions?.length || 0;
	if (currentCount >= 5) {
		useMessage().warning('已达到最大数量限制(5个)');
		return;
	}

	try {
		generating.value = true;
		const { data } = await generateSimilar({
			datasetId: props.datasetId,
			question: form.value.question,
			answer: form.value.answer || '',
			count: 5 - currentCount,
		});

		if (data && data.length > 0) {
			// 合并生成的问法，去重
			const existing = new Set(form.value.similarQuestions || []);
			const newQuestions = data.filter((q: string) => q && !existing.has(q));

			if (!form.value.similarQuestions) {
				form.value.similarQuestions = [];
			}

			// 限制不超过5个
			const remainingSlots = 5 - form.value.similarQuestions.length;
			const questionsToAdd = newQuestions.slice(0, remainingSlots);
			form.value.similarQuestions.push(...questionsToAdd);

			useMessage().success(`成功生成 ${questionsToAdd.length} 个相似问法`);
		} else {
			useMessage().warning('未生成相似问法，请稍后重试');
		}
	} catch (err: any) {
		useMessage().error(err.msg || 'AI生成失败');
	} finally {
		generating.value = false;
	}
};
</script>

<style scoped>
.manual-qa-form {
	padding: 0 12px;
}
</style>
