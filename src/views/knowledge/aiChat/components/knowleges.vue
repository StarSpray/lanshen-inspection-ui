<template>
	<div class="overflow-y-auto h-[90vh] p-2.5 space-y-2">
		<!-- 默认知识库 -->
		<div class="mb-3">
			<h3 class="px-2.5 mb-2 text-xs font-semibold uppercase opacity-60">预设模式</h3>
			<div
				v-for="knowledge in defaultWelcomeMessage"
				:key="knowledge.id"
				@click="selectKnowledge(knowledge)"
				:class="[
					'card cursor-pointer transition-all duration-200 mb-2 p-3',
					selectedKnowledge?.id === knowledge.id
						? 'border border-primary bg-primary/5 shadow-sm'
						: 'border border-base-300/60 hover:border-primary/40 hover:bg-base-100/50'
				]"
			>
		<div class="flex items-center gap-2.5">
					<!-- 头像 -->
					<div class="avatar flex-shrink-0">
						<div class="w-9 h-9 rounded-full flex items-center justify-center">
							<div v-html="knowledge.avatarUrl" class="flex justify-center items-center w-full h-full" />
						</div>
					</div>

					<!-- 信息 -->
					<div class="flex-1 min-w-0">
						<div class="flex justify-between items-center mb-0.5">
							<h2 class="font-semibold text-sm text-base-content truncate">
								{{ knowledge.name }}
							</h2>
							<!-- 选中标识 -->
							<div
								v-if="selectedKnowledge?.id === knowledge.id"
								class="badge badge-primary badge-xs"
							>
								使用中
							</div>
						</div>
						<p class="text-xs text-base-content/60 line-clamp-1 leading-relaxed">
							{{ knowledge.description }}
						</p>
					</div>
				</div>
			</div>
		</div>

		<!-- 自定义知识库 -->
		<div v-if="knowledges && knowledges.length > 0">
			<div class="divider text-xs opacity-60 my-2">自定义知识库</div>
			<div
				v-for="knowledge in knowledges"
				:key="knowledge.id"
				@click="selectKnowledge(knowledge)"
				:class="[
					'card cursor-pointer transition-all duration-200 mb-2 p-3',
					selectedKnowledge?.id === knowledge.id
						? 'border border-primary bg-primary/5 shadow-sm'
						: 'border border-base-300/60 hover:border-primary/40 hover:bg-base-100/50'
				]"
			>
				<div class="flex items-center gap-2.5">
					<!-- 头像 -->
					<div class="avatar flex-shrink-0">
						<div class="w-9 h-9 rounded-full">
							<img :src="baseURL + knowledge.avatarUrl" alt="Avatar" class="object-cover w-full h-full" />
						</div>
					</div>

					<!-- 信息 -->
					<div class="flex-1 min-w-0">
						<div class="flex justify-between items-center mb-0.5">
							<h2 class="font-semibold text-sm text-base-content truncate">
								{{ knowledge.name }}
							</h2>
							<!-- 选中标识 -->
							<div
								v-if="selectedKnowledge?.id === knowledge.id"
								class="badge badge-primary badge-xs"
							>
								使用中
							</div>
						</div>
						<p class="text-xs text-base-content/60 line-clamp-1 leading-relaxed">
							{{ knowledge.description }}
						</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
<script setup lang="ts" name="AiPromptsDialog">
import { fetchDataList } from '/@/api/knowledge/aiDataset';
import type { Dataset } from '/@/views/knowledge/aiChat/ts';
import { defaultWelcomeMessage } from '/@/views/knowledge/aiChat/ts/gpt';

const emit = defineEmits(['refresh']);

// Accept initialKnowledgeId as prop
const props = defineProps({
	initialKnowledgeId: {
		type: String,
		default: '0',
	},
});

const knowledges = ref<Dataset[]>([]);
// 默认选择第一个【自由模式】或根据props初始化
const selectedKnowledge = ref<Dataset>(defaultWelcomeMessage[0]);

const selectKnowledge = (knowledge: Dataset) => {
	selectedKnowledge.value = knowledge;
	emit('refresh', knowledge);
};

// Initialize the selected knowledge based on the ID
const initializeSelectedKnowledge = (knowledgeId: string) => {
	// Find in default welcome messages
	const knowledge = defaultWelcomeMessage.find((item) => item.id === knowledgeId);
	if (knowledge) {
		selectedKnowledge.value = knowledge;
		// Also emit the refresh event to update the parent component
		emit('refresh', knowledge);
	}
};

const fetchKnowledges = async () => {
	try {
		const { data } = await fetchDataList();
		knowledges.value = data || [];
	} catch (error) {
		console.error('Failed to fetch knowledges:', error);
		knowledges.value = [];
	}
};

onMounted(() => {
	fetchKnowledges();

	// Set initial selection based on props
	if (props.initialKnowledgeId !== '0') {
		initializeSelectedKnowledge(props.initialKnowledgeId);
	}
});

// Watch for changes to the initialKnowledgeId prop
watch(
	() => props.initialKnowledgeId,
	(newValue) => {
		if (newValue && newValue !== '0') {
			initializeSelectedKnowledge(newValue);
		}
	},
	{ immediate: true }
);
</script>
