<template>
	<!-- daisyUI Dropdown 组件 -->
	<div class="dropdown dropdown-end w-full">
		<!-- 触发按钮 - 显示当前选中的模型 -->
		<label
			tabindex="0"
			class="btn btn-sm w-full justify-between gap-2 bg-base-100 border-base-300 hover:bg-base-200 hover:border-base-400 transition-colors normal-case"
		>
			<div class="flex items-center gap-2 flex-1 min-w-0">
				<!-- 模型芯片图标 -->
				<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 opacity-60 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
				</svg>

				<!-- 当前选中的模型名称 -->
				<span class="text-sm truncate flex-1 text-left">{{ selectedModel?.name || '请选择模型' }}</span>
			</div>

			<!-- 下拉箭头 -->
			<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 opacity-60 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
			</svg>
		</label>

		<!-- 下拉菜单内容 -->
		<ul
			tabindex="0"
			class="dropdown-content z-[9999] menu menu-compact p-2 shadow-xl bg-base-100 rounded-box w-64 mt-2 border border-base-300/50 max-h-80 overflow-y-auto"
		>
			<!-- 模型列表项 -->
			<li v-for="model in models" :key="model.id">
				<a
					@click="selectModel(model)"
					:class="{
						'active bg-primary/10 text-primary font-medium': selectedModel?.id === model.id
					}"
					class="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-base-200 transition-colors"
				>
					<!-- 模型芯片图标 -->
					<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 opacity-60 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
					</svg>

					<!-- 模型名称 -->
					<span class="flex-1 text-sm truncate">{{ model.name }}</span>

					<!-- 选中标记 -->
					<svg v-if="selectedModel?.id === model.id" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
					</svg>
				</a>
			</li>

			<!-- 无模型时的提示 -->
			<li v-if="models.length === 0">
				<div class="px-3 py-4 text-sm text-base-content/60 text-center pointer-events-none">
					暂无可用模型
				</div>
			</li>
		</ul>
	</div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { list } from '/@/api/knowledge/aiModel';
import { Local } from '/@/utils/storage';
import { providerModels } from '/@/views/knowledge/aiModel/model';

interface AiModel {
	id: string;
	modelName: string;
	name: string; // 保留 name 属性以兼容现有代码
	modelType: string;
	provider: string;
	// 其他属性...
}

interface ModelEntry {
	type: string;
	model: string;
	json?: boolean;
	dimensions?: number[];
	image?: boolean;
}

type ProviderModelMap = Record<string, ModelEntry[]>;

interface Props {
	modelType: ('Image' | 'Reason' | 'Chat' | 'Video' | 'Voice' | 'Vision')[];
	supportJson?: boolean;
}

const props = defineProps<Props>();
const models = ref<AiModel[]>([]);
const selectedModel = ref<AiModel | null>(null);

// Add emit definition
const emit = defineEmits(['update:model', 'change', 'model-change']);

// 选择模型
const selectModel = (model: AiModel) => {
	selectedModel.value = model;
	Local.set(`selectedAiModel:${props.modelType.join('-')}`, model);

	// 触发所有相关事件
	emit('update:model', model);
	emit('change', model);
	emit('model-change', model);
};

// 当组件挂载或modelType变更时加载模型
const loadModels = async () => {
	try {
		const res = await list({});
		// 按modelType过滤模型
		let filteredModels = res.data.filter((model: AiModel) => props.modelType.some((type) => type === model.modelType));

		// 如果supportJson为true，过滤支持图表的模型
		if (props.supportJson) {
			filteredModels = filteredModels.filter((model: AiModel) => {
				const provider = model.provider || '';
				const name = model.modelName || '';

				// 查找匹配的模型配置
				const modelEntries = (providerModels as ProviderModelMap)[provider];
				const matchingModel =
					modelEntries && Array.isArray(modelEntries)
						? modelEntries.find((entry: ModelEntry) => entry.model === name && entry.json === true)
						: undefined;

				return !!matchingModel;
			});
		}

		models.value = filteredModels;

		// 如果supportJson为true，直接使用第一个模型
		if (props.supportJson) {
			selectedModel.value = models.value[0];
		} else {
			// 否则从本地存储获取选定的模型或使用第一个模型作为默认值
			const storedModel = Local.get(`selectedAiModel:${props.modelType.join('-')}`);
			selectedModel.value = storedModel ? models.value.find((m) => m.id === storedModel.id) || models.value[0] : models.value[0];
		}

		// 将选定的模型保存到本地存储
		if (selectedModel.value) {
			Local.set(`selectedAiModel:${props.modelType.join('-')}`, selectedModel.value);
		}
	} catch (error) {
		console.error('获取模型列表失败', error);
		// 静默失败并设置空模型列表
		models.value = [];
	}
};

// 使用 VueUse 的防抖函数包装 loadModels
const debouncedLoadModels = useDebounceFn(loadModels, 300);

// 监听modelType变化
watch(
	() => props.modelType,
	() => {
		debouncedLoadModels();
	},
	{ immediate: true, deep: true }
);

// Add watch to emit when selectedModel changes initially
watch(
	() => selectedModel.value,
	(newVal) => {
		if (newVal) {
			emit('update:model', newVal);
			emit('change', newVal);
		}
	},
	{ immediate: true }
);

onMounted(() => {
	debouncedLoadModels();
});
</script>

<style scoped>
.el-dropdown-menu__item.is-active {
	color: var(--el-color-primary);
	font-weight: bold;
}
</style>
