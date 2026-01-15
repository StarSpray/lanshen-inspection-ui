<template>
	<div class="layout-padding">
		<div class="layout-padding-auto layout-padding-view">
			<div class="flex overflow-hidden h-screen bg-base-200 dark:bg-base-100">
				<!-- Left sidebar panel container -->
				<div
					:class="[
						'relative bg-base-100 dark:bg-base-200/50 backdrop-blur-sm border-r border-base-300/50 dark:border-base-300/30 transition-all duration-300 ease-in-out',
						isLeftPanelCollapsed ? 'w-16' : 'w-1/4'
					]"
				>
					<!-- Collapse/Expand button -->
					<button
						@click="toggleLeftPanel"
						class="btn btn-ghost btn-sm btn-circle absolute top-4 -right-3 z-10 bg-base-100 dark:bg-base-200 border border-base-300/50 dark:border-base-300/30 shadow-lg dark:shadow-xl hover:shadow-xl dark:hover:shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300"
						:class="{ 'rotate-180': isLeftPanelCollapsed }"
						:title="isLeftPanelCollapsed ? '展开侧边栏' : '收起侧边栏'"
					>
						<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
						</svg>
					</button>

					<!-- Left sidebar content -->
					<div v-show="!isLeftPanelCollapsed">
						<!-- Left sidebar (only shown when no datasetId in URL) -->
						<div v-if="!isDirectChat">
							<knowlegeslist @refresh="selectKnowledge" :initial-knowledge-id="selectedKnowledgeId" />
						</div>

						<!-- When direct chat mode, use the chat history sidebar component -->
						<chat-history-sidebar v-else :knowledge-id="selectedKnowledgeId" @conversation-selected="loadMessage" />
					</div>

					<!-- Collapsed state - icon navigation -->
					<div v-show="isLeftPanelCollapsed" class="flex flex-col items-center py-4 space-y-4">
						<div class="avatar placeholder" v-if="selectedKnowledge?.avatarUrl">
							<div class="w-10 h-10 rounded-full bg-primary text-primary-content flex items-center justify-center">
								<span class="text-xs">AI</span>
							</div>
						</div>
					</div>
				</div>

				<!-- Right chat window -->
				<div class="flex-1 bg-base-100 dark:bg-base-100/95 backdrop-blur-sm">
					<chat-window
						ref="chatWindowRef"
						:knowledge-id="selectedKnowledgeId"
						:knowledge-data="selectedKnowledge"
						:flow-id="props.flowId || (route.query.flowId as string) || ''"
					/>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import type { Dataset } from './ts/index';
import { defaultWelcomeMessage } from './ts/gpt';
import knowlegeslist from './components/knowleges.vue';
import ChatWindow from './components/chat-window.vue';
import ChatHistorySidebar from './components/chat-history-sidebar.vue';
import { useRoute } from 'vue-router';
import { ref, watch, nextTick, onBeforeMount } from 'vue';

// Define props
const props = defineProps({
	datasetId: {
		type: String,
		default: '',
	},
	mcpId: {
		type: String,
		default: '',
	},
	// 新增flowId prop，支持流程编排对话
	flowId: {
		type: String,
		default: '',
	},
});

// Get route to access query parameters
const route = useRoute();

// Selected knowledge
const selectedKnowledgeId = ref('0');
const selectedKnowledge = ref<Dataset>(defaultWelcomeMessage[0]);
const chatWindowRef = ref();

// Direct chat mode state
const isDirectChat = ref(false);

// Left panel collapse state
const isLeftPanelCollapsed = ref(false);

// Toggle left panel collapse
const toggleLeftPanel = () => {
	isLeftPanelCollapsed.value = !isLeftPanelCollapsed.value;
};

// Load a specific message
const loadMessage = (conversationId: string) => {
	if (chatWindowRef.value) {
		chatWindowRef.value.setConversationId(conversationId);
	}
};

// Handle knowledge selection from the sidebar
const selectKnowledge = (knowledge: Dataset) => {
	selectedKnowledgeId.value = knowledge.id;
	selectedKnowledge.value = knowledge;
};

// Check if there are query parameters to auto-select a knowledge dataset
onBeforeMount(() => {
	// Check for datasetId from URL first
	if (props.datasetId && props.datasetId !== '') {
		// Try to find matching dataset or handle it as needed
		const dataset = defaultWelcomeMessage.find((item) => item.id === props.datasetId);

		if (dataset) {
			selectedKnowledgeId.value = props.datasetId;
			selectedKnowledge.value = dataset;
			isDirectChat.value = true;
		}
	}
	// If no datasetId in path, check for query parameters as before
	else if (route.query.datasetId) {
		// Find the dataset in the default welcome messages
		const datasetId = route.query.datasetId as string;
		const dataset = defaultWelcomeMessage.find((item) => item.id === datasetId);

		isDirectChat.value = true;

		if (dataset) {
			// If we have additional data from aiData page
			if (route.query.dataId || route.query.mcpId || route.query.flowId) {
				const enhancedDataset = {
					...dataset,
					dataId: route.query.dataId as string,
					mcpId: props.mcpId || (route.query.mcpId as string) || '',
					flowId: route.query.flowId as string,
				};
				selectedKnowledgeId.value = datasetId;
				selectedKnowledge.value = enhancedDataset;
			} else {
				// Just select the dataset
				selectedKnowledgeId.value = datasetId;
				selectedKnowledge.value = dataset;
			}
		} else {
			selectedKnowledgeId.value = datasetId;
			selectedKnowledge.value = {id: datasetId};
		}
	}
});

// Reset chat for a new conversation while preserving dataset configuration
const resetChat = () => {
	if (chatWindowRef.value) {
		chatWindowRef.value.clearStoreMessageList();
		// Ensure the chat window is scrolled to the starting position
		nextTick(() => {
			if (chatWindowRef.value) {
				chatWindowRef.value.scrollToBottom();
			}
		});
	}
};

// Watch for changes in the route to handle new chat creation
watch(
	() => route.query._t,
	(newTimestamp, oldTimestamp) => {
		if (newTimestamp && newTimestamp !== oldTimestamp) {
			resetChat();
		}
	}
);
</script>
