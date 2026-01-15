<template>
	<div class="relative flex flex-col flex-1 w-full h-full">
		<!-- 悬浮操作按钮组 -->
		<div class="absolute z-50 flex items-center gap-2 top-4 right-4">
			<!-- 清空对话按钮 -->
			<button
				v-if="showClearButton"
				@click="clearStoreMessageList"
				class="flex items-center justify-center p-0 transition-all duration-200 border shadow-lg btn btn-sm btn-circle bg-base-100/80 backdrop-blur-md border-base-300/50 hover:bg-error/10 hover:text-error hover:border-error hover:scale-105 active:scale-95 tooltip tooltip-left"
				data-tip="清空对话"
			>
				<!-- Heroicons trash icon -->
				<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
				</svg>
			</button>

			<!-- 模型选择器 -->
			<ModelList
				v-if="showModelList"
				:modelType="modelType"
				:support-json="supportJson"
				@model-change="handleModelChange"
				class="min-w-[140px] max-w-[200px]"
			/>
		</div>

		<!-- 聊天内容区 -->
		<chat-content
			:message-list="messageList"
			:prologue-list="prologueList"
			:selected-knowledge="selectedKnowledge"
			:is-finish="isFinish"
			:role-alias="roleAlias"
			:collapse-states="collapseStates"
			@quick-problem="quickProblemHandle"
			@copy-text="copyText"
			@regenerate="regenerateText"
			@stop-generate="stopGenerateText"
			@add-message="handleAddMessage"
			ref="chatContentRef"
		/>

		<!-- 流程参数配置区 -->
		<flow-params-config
			:flow-id="props.flowId"
			:flow-start-params="flowStartParams"
			v-model:selected-chat-field="selectedChatField"
			v-model:is-collapsed="isFlowParamsCollapsed"
			@params-change="handleFlowParamsChange"
			ref="flowParamsConfigRef"
		/>

		<!-- 输入区 -->
		<chat-input
			:selected-knowledge="selectedKnowledge"
			:placeholder="placeholder"
			:is-finish="isFinish"
			v-model:message-content="messageContent"
			v-model:is-reasoning-mode="isReasoningMode"
			@send-message="sendOrSave"
			@open-dialog="openDialog"
			@open-audio="audioRef?.openDialog"
			@open-mcp="mcpsRef?.openDialog"
			@file-uploaded="handleFileUpload"
			@image-uploaded="handleImageUpload"
		/>

		<!-- 提示词抽屉 -->
		<prompts-dialog ref="promptsRef" @refresh="selectPrompt">
			<template #title>
				<span class="dark:text-gray-200">提示词</span>
			</template>
		</prompts-dialog>
		<func-dialog ref="funcsRef" @refresh="selectFunc" />
		<table-dialog ref="tablesRef" @refresh="selectTable" />
		<audio-dialog ref="audioRef" @refresh="selectPrompt" />
		<mcps-dialog ref="mcpsRef" @refresh="selectMcps" />
	</div>
</template>

<script setup lang="ts">
import type { ChatMessage, Dataset, FileBase64 } from '../ts/index';
import { parseTime } from '/@/utils/formatTime';
import { useUserInfo } from '/@/stores/userInfo';
import commonFunction from '/@/utils/commonFunction';
import { Local, Session } from '/@/utils/storage';
import { useMessage } from '/@/hooks/message';
import { useEventSource } from '@vueuse/core';
import { initSseConnection, deleteConversation, defaultWelcomeMessage } from '../ts/gpt';
import { generateConversationKey, withMessageThought, parseWelcomeMessage } from '../ts/message';
import { getConversationMessagesFromLocal } from '../ts/chatStorage';
import { useDebounceFn } from '@vueuse/core';
import ModelList from './widgets/modelList.vue';
import ChatContent from './chat-content.vue';
import ChatInput from './chat-input.vue';
import FlowParamsConfig from './flow-params-config.vue';
import { getDetails } from '/@/api/knowledge/aiDataset';
import other from '/@/utils/other';
// 导入流程编排相关的API和类型
import { executeFlowSSEWithChat, FlowExecutionCallbacks, getObj } from '/@/api/knowledge/aiFlow';
import { generateUUID } from '/@/utils/other';

const { copyText } = commonFunction();
const PromptsDialog = defineAsyncComponent(() => import('./prompts.vue'));
const FuncDialog = defineAsyncComponent(() => import('./functions.vue'));
const TableDialog = defineAsyncComponent(() => import('./tables.vue'));
const AudioDialog = defineAsyncComponent(() => import('./widgets/audio.vue'));
const McpsDialog = defineAsyncComponent(() => import('./mcps.vue'));

const props = defineProps({
	knowledgeId: {
		type: String,
		default: '0', // 默认使用自由模式
	},
	showClearButton: {
		type: Boolean,
		default: true,
	},
	showModelList: {
		type: Boolean,
		default: true,
	},
	roleAlias: {
		type: Object,
		default: () => ({ user: useUserInfo().userInfos.user.avatar, assistant: 'AI 助手', system: 'System' }),
	},
	// 允许外部传入知识库对象，如果不传则根据ID查找
	knowledgeData: {
		type: Object as () => Dataset,
		default: undefined,
	},
	functionName: {
		type: String,
		default: '',
	},
	// 新增flowId prop，支持流程编排对话
	flowId: {
		type: String,
		default: '',
	},
});

/**
 * 根据知识库ID获取知识库信息
 * @param {string} knowledgeId - 知识库ID
 * @param {Dataset} knowledgeData - 可选的知识库数据
 * @returns {Dataset} 知识库信息
 */
const getKnowledgeBaseInfo = async (knowledgeId: string, knowledgeData?: Dataset): Promise<Dataset> => {
	let knowledgeBase = knowledgeData ||
		defaultWelcomeMessage.find((k) => k.id === knowledgeId) || { id: knowledgeId, avatarUrl: defaultWelcomeMessage[0].avatarUrl };

	// 确保每个知识库都有时间戳
	if (knowledgeBase.id !== knowledgeId) {
		await getDetails({ id: knowledgeId }).then((res) => {
			knowledgeBase = res.data;
		});
	}

	return knowledgeBase;
};

let messageContent = ref('');
let placeholder = ref('Your message...');
const promptsRef = ref();
const funcsRef = ref();
const tablesRef = ref();
const audioRef = ref();
const mcpsRef = ref();
const chatContentRef = ref();
const flowParamsConfigRef = ref();
const functionName = ref(props.functionName);
const messageList = ref<ChatMessage[]>([]);
const collapseStates = ref<{ [key: string]: boolean }>({});
const isFinish = ref(true);
const isReasoningMode = ref(false);
const uploadedFiles = ref<FileBase64[]>([]);
const uploadedImages = ref<FileBase64[]>([]);
const eventSourceRef = ref();
const selectedKnowledge = ref<Dataset>({ id: props.knowledgeId, avatarUrl: '' });
const dataId = ref('');
const mcpId = ref('');
// 根据知识库ID生成会话key
const conversationKey = ref('');
const baseURL = import.meta.env.VITE_API_URL;
// 流程开始节点参数配置
const flowStartParams = ref<any[]>([]);
// 对话字段映射 - 存储选择的对话字段名称
const selectedChatField = ref<string>('');
// 流程参数配置区折叠状态
const isFlowParamsCollapsed = ref(false);
// 当前选中的模型名称
const currentModelName = ref<string>('');

const modelType = computed<('Image' | 'Reason' | 'Chat')[]>(() => {
	switch (selectedKnowledge.value?.id) {
		case '-3':
			return ['Image'];
		case '-7':
			return ['Reason'];
		default:
			return ['Chat'];
	}
});

const supportJson = computed(() => {
	return selectedKnowledge.value?.id === '-2' || selectedKnowledge.value?.id === '-6';
});

/**
 * 从流程定义中解析开始节点的参数配置
 * @param {string} flowId - 流程ID
 * @returns {Promise<any[]>} 开始节点的参数配置
 */
const loadFlowStartParams = async (flowId: string): Promise<any[]> => {
	try {
		const { data } = await getObj(flowId);
		if (data) {
			selectedKnowledge.value.welcomeMsg = data.description;
			selectedKnowledge.value.avatarUrl = `<svg t="1721410000000" class="w-12 h-12 rounded-full" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1025" width="256" height="256"><path d="M512 1024C230.4 1024 0 793.6 0 512S230.4 0 512 0s512 230.4 512 512-230.4 512-512 512z m0-928c-204.8 0-368 163.2-368 368s163.2 368 368 368 368-163.2 368-368-163.2-368-368-368z" fill="#000000" p-id="1026"></path><path d="M768 512a256 256 0 1 1-512 0 256 256 0 0 1 512 0z" fill="#000000" p-id="1027"></path></svg>`;
			const dsl = JSON.parse(data.dsl);
			// 查找开始节点
			const startNode = dsl.nodes?.find((node: any) => node.type === 'start');
			if (startNode && startNode.outputParams) {
				// 返回开始节点的输出参数作为流程的输入参数
				return startNode.outputParams.map((param: any) => ({
					...param,
					value: '', // 初始化值为空
				}));
			}
		}
		return [];
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error('加载流程参数失败:', error);
		return [];
	}
};

// 处理模型切换
const handleModelChange = (model: any) => {
	if (model && model.name) {
		currentModelName.value = model.name;
	}
};

onMounted(async () => {
	// 初始化知识库信息
	selectedKnowledge.value = await getKnowledgeBaseInfo(props.knowledgeId, props.knowledgeData);
	dataId.value = selectedKnowledge.value?.dataId || '';
	mcpId.value = selectedKnowledge.value?.mcpId || '';

	// 如果有流程ID，加载流程参数配置
	if (props.flowId) {
		flowStartParams.value = await loadFlowStartParams(props.flowId);
	}

	// 初始化消息历史
	nextTick(() => {
		loadMessageHistory();
	});

	// 初始化当前模型名称
	const selectedModel = Local.get(`selectedAiModel:${modelType.value}`);
	if (selectedModel && selectedModel.name) {
		currentModelName.value = selectedModel.name;
	}
});

const loadMessageHistory = () => {
	placeholder.value = selectedKnowledge.value.placeholder || '请输入您的问题';
	messageList.value = getConversationMessagesFromLocal(conversationKey.value);
};

// Define stopGenerateText before it's used in the watch function
const stopGenerateText = async () => {
	try {
		eventSourceRef?.value?.value?.close();
	} finally {
		isFinish.value = true; // 确保无论成功或失败都将isFinish设置为true
	}
};

const applyConversationId = async (nextConversationId?: string) => {
	// 如果当前有请求，先停止
	if (eventSourceRef?.value?.value) {
		await stopGenerateText();
	}

	uploadedFiles.value = [];
	uploadedImages.value = [];
	messageContent.value = '';

	if (!nextConversationId) {
		conversationKey.value = generateConversationKey(props.knowledgeId, false, mcpId.value, dataId.value);
		messageList.value = [];
	} else {
		conversationKey.value = nextConversationId;
		loadMessageHistory();
	}

	isFinish.value = true;
	placeholder.value = selectedKnowledge.value.placeholder || '请输入您的问题';
};

// 当知识库ID变更时，重新加载消息历史
watch(
	() => props.knowledgeId,
	async () => {
		// 如果当前有请求，先停止
		if (eventSourceRef?.value?.value) {
			stopGenerateText();
			isFinish.value = true;
		}
		// 查找或使用默认知识库
		selectedKnowledge.value = await getKnowledgeBaseInfo(props.knowledgeId, props.knowledgeData);
		dataId.value = selectedKnowledge.value?.dataId || '';
		mcpId.value = selectedKnowledge.value?.mcpId || '';
		// 更新会话key（包含mcpId和dataId）
		conversationKey.value = generateConversationKey(props.knowledgeId, true, mcpId.value, dataId.value);
		loadMessageHistory();
	},
	{ immediate: true }
);

// 当流程ID变更时，重新加载流程参数配置
watch(
	() => props.flowId,
	async (newFlowId) => {
		if (newFlowId) {
			flowStartParams.value = await loadFlowStartParams(newFlowId);
			// 如果加载了参数，默认展开配置区
			if (flowStartParams.value.length > 0) {
				isFlowParamsCollapsed.value = false;
			}
			// 如果有参数且没有选择对话字段，自动选择第一个适合的参数作为对话字段
			if (flowStartParams.value.length > 0 && !selectedChatField.value) {
				// 优先选择名称包含 prompt、message、input、content 的参数
				const preferredField = flowStartParams.value.find(param => 
					/prompt|message|input|content|text/i.test(param.name)
				);
				if (preferredField) {
					selectedChatField.value = preferredField.name;
				} else {
					// 如果没有找到优先字段，选择第一个字符串类型的参数
					const firstStringField = flowStartParams.value.find(param => 
						param.inputType === 'input' || param.inputType === 'textarea'
					);
					if (firstStringField) {
						selectedChatField.value = firstStringField.name;
					}
				}
			}
		} else {
			flowStartParams.value = [];
			selectedChatField.value = '';
		}
	},
	{ immediate: true }
);

// Watch for changes in the functionName prop
watch(
	() => props.functionName,
	(newValue) => {
		if (newValue) {
			functionName.value = newValue;
		}
	}
);

// Define a debounced scroll function to prevent too many scroll events
const debouncedScrollToBottom = useDebounceFn(() => {
	if (chatContentRef.value && isFinish.value === false) {
		// Only scroll when actively generating messages
		chatContentRef.value.scrollToBottom();
	}
}, 300); // Increase debounce time to reduce update frequency

// 流程编排对话方法
const sendFlowChatMessage = async (content: string) => {
	try {
		// 生成conversationId（如果没有的话）
		let flowConversationId = conversationKey.value;
		if (!flowConversationId || flowConversationId === 'default') {
			flowConversationId = generateUUID();
		}

		// 动态构建执行参数，基于流程开始节点的参数配置
		const executeParams: Record<string, any> = {};
		
		if (flowStartParams.value && flowStartParams.value.length > 0) {
			// 根据参数配置构建执行参数
			flowStartParams.value.forEach((param: any) => {
				if (param.name === selectedChatField.value) {
					// 对话字段使用用户输入的内容
					executeParams[param.name] = content;
				} else {
					// 其他类型的参数使用配置的值或空值
					executeParams[param.name] = param.value || '';
				}
			});
		} else {
			// 兜底：如果没有参数配置，使用默认的 prompt 参数
			executeParams.prompt = content;
		}

		// 添加流式消息占位符的索引
		const aiMessageIndex = messageList.value.length - 1;

		// 定义SSE回调
		const callbacks: FlowExecutionCallbacks = {
			onChatMessage: (content: string, isComplete: boolean) => {
				// 实时更新消息内容
				const currentMessage = messageList.value[aiMessageIndex];
				if (currentMessage && currentMessage.role === 'assistant') {
					nextTick(() => {
						// 累积拼接消息内容，而不是替换
						currentMessage.content = (currentMessage.content || '') + content;
						// @ts-ignore - 添加流式标识
						currentMessage.stream = !isComplete;
						// 保存到本地存储
						Local.set(conversationKey.value, JSON.stringify(messageList.value));
					});
				}
				
				// 滚动到底部
				debouncedScrollToBottom();
			},
			onComplete: () => {
				isFinish.value = true;
			},
			onError: (error: string) => {
				isFinish.value = true;
				useMessage().error(error || '流程执行失败');
			}
		};

		// 执行流程SSE聊天
		const chatResult = await executeFlowSSEWithChat(
			{
				id: props.flowId,
				conversationId: flowConversationId,
				params: executeParams,
				envs: {},
				stream: true
			},
			callbacks
		);

		// 处理最终结果
		nextTick(() => {
			const currentMessage = messageList.value[aiMessageIndex];
			if (currentMessage && currentMessage.role === 'assistant') {
				if (chatResult.chatMessage && !currentMessage.content) {
					currentMessage.content = chatResult.chatMessage;
				}
				// @ts-ignore - 流程执行结果
				currentMessage.result = chatResult.result;
				// @ts-ignore - 流式完成标识
				currentMessage.stream = false;
				currentMessage.time = parseTime(new Date());
				
				// 保存到本地存储
				Local.set(conversationKey.value, JSON.stringify(messageList.value));
			}
		});
		
	} catch (error: any) {
		// 更新错误消息
		const aiMessageIndex = messageList.value.length - 1;
		const currentMessage = messageList.value[aiMessageIndex];
		if (currentMessage && currentMessage.role === 'assistant') {
			currentMessage.content = `执行失败: ${error.message || '未知错误'}`;
			// @ts-ignore - 流式完成标识
			currentMessage.stream = false;
			currentMessage.time = parseTime(new Date());
			
			// 保存到本地存储
			Local.set(conversationKey.value, JSON.stringify(messageList.value));
		}
		
		isFinish.value = true;
		useMessage().error(error.message || '流程执行失败');
	}
};

const sendChatMessage = async (content: string = messageContent.value) => {
	isFinish.value = false;

	const selectedModel = Local.get(`selectedAiModel:${modelType.value}`);

	const requestMessage: ChatMessage = {
		modelName: selectedModel?.name,
		conversationId: conversationKey.value,
		role: 'user',
		content,
		time: parseTime(new Date()),
		datasetId: selectedKnowledge.value.id,
		extDetails: {
			// @ts-ignore - 使用可能存在的知识库dataId或者本地dataId
			dataId: dataId.value,
			funcName: functionName.value,
			mcpId: mcpId.value,
			files: uploadedFiles.value.length > 0 ? uploadedFiles.value : undefined,
			images: uploadedImages.value.length > 0 ? uploadedImages.value : undefined,
		},
		websearch: isReasoningMode.value && (selectedKnowledge.value?.id === '-7' || selectedKnowledge.value?.id === '0'),
	};

	try {
		// 通用逻辑：添加用户消息并准备助手响应
		const addMessagesAndPrepareResponse = (requestMessage: ChatMessage) => {
			messageList.value.push(requestMessage);
			clearMessageContent();
			messageList.value.push({
				role: 'assistant',
				content: '',
				// @ts-ignore
				_startThinkTime: Date.now(),
				// 新增：相似问题初始状态
				similarQuestions: [],
				similarStatus: 'loading',
			});

			nextTick(() => {
				debouncedScrollToBottom();
			});
		};

		// 判断是否为流程编排对话
		if (props.flowId) {
			addMessagesAndPrepareResponse(requestMessage);
			await sendFlowChatMessage(content);
		} else {
			// 使用原有的普通聊天方式
			const { data } = await initSseConnection(requestMessage);
			requestMessage.messageKey = data;
			addMessagesAndPrepareResponse(requestMessage);
			sseMessageSend(data);
		}
	} catch (error: any) {
		appendLastMessageContent({ message: '网络通信超时，请稍后再试' });
		isFinish.value = true;
	}
};

/**
 * 从会话存储中获取访问令牌
 * @returns {string} 访问令牌
 */
const token = computed(() => {
	return Session.getToken();
});

const tenant = computed(() => {
	return Session.getTenant();
});

/**
 * 创建websocket 链接
 */
const sseMessageSend = (messageKey: string) => {
	// baseURL
	const { eventSource, error } = useEventSource(
		`${baseURL}${other.adaptationUrl('/knowledge/chat/msg/list')}?access_token=${token.value}&TENANT-ID=${tenant.value}&key=${messageKey}`,
		[],
		{
			autoReconnect: {
				retries: 1,
				delay: 1000,
				onFailed() {
					appendLastMessageContent({ message: '网络通信超时，请稍后再试' });
					isFinish.value = true;
				},
			},
		}
	);

	try {
		eventSourceRef.value = eventSource;
		if (!error.value) {
			let lastScrollTime = 0; // Track last scroll time

			eventSource.value?.addEventListener('message', (result) => {
				let resultData = JSON.parse(result.data);
				if (eventSource.value?.OPEN && resultData.message === '[DONE]') {
					isFinish.value = true;
					eventSource.value?.close();

					// 兜底处理：如果相似问题还在loading状态，设置为error
					const lastMessage = messageList.value[messageList.value.length - 1];
					if (lastMessage?.similarStatus === 'loading') {
						lastMessage.similarStatus = 'error';
						lastMessage.similarQuestions = [];
					}

					Local.set(conversationKey.value, JSON.stringify(messageList.value));
					return;
				}

				if (eventSource.value?.OPEN && resultData.message !== 'pong') {
					appendLastMessageContent(resultData);

					// Only trigger scroll if enough time has passed (throttle scrolling)
					const now = Date.now();
					if (now - lastScrollTime > 500) {
						lastScrollTime = now;
						debouncedScrollToBottom();
					}
				}
			});

			// 添加错误处理监听器
			eventSource.value?.addEventListener('error', () => {
				appendLastMessageContent({ message: '连接已断开，请重试', finish: true });
				isFinish.value = true;

				// 如果相似问题还在loading状态，标记为error
				const lastMessage = messageList.value[messageList.value.length - 1];
				if (lastMessage?.similarStatus === 'loading') {
					lastMessage.similarStatus = 'error';
				}
			});
		} else {
			appendLastMessageContent({ message: '网络通信超时，请稍后再试', finish: true });
			isFinish.value = true; // 确保出错时也将isFinish设为true
		}
	} catch (e) {
		appendLastMessageContent({ message: '网络通信超时，请稍后再试', finish: true });
		isFinish.value = true; // 确保出错时也将isFinish设为true
	}
};

const appendLastMessageContent = (result: any) => {
	if (messageList.value.length === 0) return;

	// Create a copy of the last message to avoid direct reactive updates
	const lastMessageIndex = messageList.value.length - 1;
	const lastMessage = messageList.value[lastMessageIndex];

	// Update properties only if result contains valid data
	if (result.message && result.message !== 'null') {
		lastMessage.content = (lastMessage.content || '') + result.message;
	}

	// Only update these properties if they exist in the result
	lastMessage.time = parseTime(new Date());
	lastMessage.messageKey = result.messageKey;
	
	if (result.extLinks) {
		lastMessage.extLinks = result.extLinks;
	}

	if (result.path) {
		lastMessage.path = result.path;
	}

	if (result.chartId) {
		lastMessage.chartId = result.chartId;
	}

	if (result.chartType) {
		lastMessage.chartType = result.chartType;
	}

	// Add reasoning content if present and not "null"
	if (result.reasoningContent && result.reasoningContent !== 'null') {
		lastMessage.reasoning_content = (lastMessage.reasoning_content || '') + result.reasoningContent;
	}

	// Add tool info if present
	if (result.toolInfo) {
		// 如果还没有toolInfoList，初始化为空数组
		if (!lastMessage.toolInfoList) {
			lastMessage.toolInfoList = [];
		}
		// 将新的toolInfo添加到列表中
		lastMessage.toolInfoList.push(result.toolInfo);
		// 保持向后兼容，同时设置单个toolInfo（用于显示最新的一个）
		lastMessage.toolInfo = result.toolInfo;
	}

	// Add confirmForm if present
	if (result.confirmForm && result.confirmForm !== 'null') {
		lastMessage.confirmForm = result.confirmForm;
	}

	if (result.functionName) {
		lastMessage.functionName = result.functionName;
	}

	// ===== 新增：处理相似问题 =====
	if (result.similarQuestions && result.similarQuestions.length > 0) {
		lastMessage.similarQuestions = result.similarQuestions.slice(0, 5);
		lastMessage.similarStatus = 'success';
	}

	// @ts-ignore - Pass start time to calculate thinking duration
	withMessageThought(lastMessage, lastMessage._startThinkTime);

	// 如果结果中包含finish标志，设置isFinish为true
	if (result.finish) {
		isFinish.value = true;
	}
};

const sendOrSave = async () => {
	if (!messageContent.value.length || !isFinish.value) return;
	
	// 如果是流程编排模式，使用流程参数配置组件进行验证
	if (props.flowId && flowStartParams.value.length > 0 && flowParamsConfigRef.value) {
		const validation = flowParamsConfigRef.value.validateRequiredParams();
		if (!validation.isValid) {
			useMessage().error(`请填写必填参数: ${validation.missingParams.join(', ')}`);
			return;
		}
	}
	
	await sendChatMessage();
};

// 处理流程参数变更
const handleFlowParamsChange = () => {
	// 参数变更时可以在这里执行额外的逻辑
	// 目前参数是通过双向绑定自动更新的，所以这里暂时不需要额外处理
};

const prologueList = computed(() => {
	if (selectedKnowledge.value?.welcomeMsg) {
		return parseWelcomeMessage(selectedKnowledge.value?.welcomeMsg);
	}
	return [];
});

function quickProblemHandle(val: string) {
	messageContent.value = val;
	sendChatMessage(val);
}

const openDialog = () => {
	if (selectedKnowledge.value?.id === '0') {
		promptsRef.value.openDialog();
	} else if (selectedKnowledge.value?.id === '-1' || selectedKnowledge.value?.id === '-6') {
		funcsRef.value.openDialog();
	} else if (selectedKnowledge.value?.id === '-2') {
		tablesRef.value.openDialog();
	} else if (selectedKnowledge.value?.id === '-3' || selectedKnowledge.value?.id === '-7' || selectedKnowledge.value?.id === '-8') {
		mcpsRef.value.openDialog();
	}
};

const selectPrompt = (prompt: string) => {
	messageContent.value = prompt;
};

const selectFunc = (func: { showInfo: string; funcName: string }) => {
	const key = generateConversationKey(props.knowledgeId, false, mcpId.value, dataId.value);
	// 调用后台缓存
	deleteConversation(key);
	placeholder.value = func.showInfo;
	functionName.value = func.funcName;

	// 发送
	sendOrSave();
};

/**
 * 选择数据集
 * @param id 表ID
 */
const selectTable = (id: string) => {
	dataId.value = id;
	sendOrSave();
};

const clearMessageContent = () => (messageContent.value = '');

const clearStoreMessageList = () => {
	// 调用后台缓存
	deleteConversation(conversationKey.value);
	Local.remove(conversationKey.value);

	// Close any active event source
	if (eventSourceRef?.value?.value) {
		eventSourceRef.value.value.close();
	}

	// 清空会话但保留知识库配置
	messageList.value = [];
	clearMessageContent();
	isFinish.value = true;

	// 重置占位符为知识库默认值
	placeholder.value = selectedKnowledge.value.placeholder || '请输入您的问题';
};

const scrollToBottom = () => {
	debouncedScrollToBottom();
};

// 处理添加新消息
const handleAddMessage = (message: ChatMessage) => {
	messageList.value.push(message);
	// 保存到本地存储
	Local.set(conversationKey.value, JSON.stringify(messageList.value));
	// 滚动到底部
	nextTick(() => {
		debouncedScrollToBottom();
	});
};

const regenerateText = async () => {
	try {
		// 获取messageList 最后一个 role: "assistant" 的消息
		const lastAssistantMessage = messageList.value
			.slice()
			.reverse()
			.find((item) => item.role === 'assistant');
		// 获取messageList 最后一个 role: "user" 的消息
		const lastUserMessage = messageList.value
			.slice()
			.reverse()
			.find((item) => item.role === 'user');
		messageContent.value = lastUserMessage?.content || '';
		// 删除最后一个 role: "assistant" 的消息 和 最后一个 role: "user" 的消息
		messageList.value = messageList.value.filter((item) => item !== lastAssistantMessage && item !== lastUserMessage);
		await sendChatMessage();
		Local.set(conversationKey.value, JSON.stringify(messageList.value));
	} catch (error) {
		useMessage().error('重新生成失败，请稍后再试');
		isFinish.value = true; // 确保出错时也将isFinish设为true
	}
};

/**
 * 处理文件上传
 * @param {FileBase64} fileData - 已转换为base64的文件数据
 */
const handleFileUpload = (fileData: FileBase64) => {
	uploadedFiles.value = [fileData];
};

/**
 * 处理图片上传
 * @param {FileBase64} imageData - 已转换为base64的图片数据
 */
const handleImageUpload = (imageData: FileBase64) => {
	// 直接保存转换好的base64图片数据
	uploadedImages.value = [imageData];
};

const selectMcps = (mcp: { mcpId: string; mcpName: string }) => {
	// Optionally add the MCP name to the message content
	placeholder.value = `使用 MCP: ${mcp.mcpName}`;
	mcpId.value = mcp.mcpId;
};

// 对外暴露方法
defineExpose({
	sendChatMessage,
	clearStoreMessageList,
	regenerateText,
	stopGenerateText,
	scrollToBottom,
	setConversationId: (conversationId: string) => applyConversationId(conversationId),
	getMessages: () => messageList.value,
	getSelectedKnowledge: () => selectedKnowledge.value,
	getFlowStartParams: () => flowStartParams.value,
	setFlowParams: (params: any[]) => {
		flowStartParams.value = params;
	},
	getSelectedChatField: () => selectedChatField.value,
	setSelectedChatField: (fieldName: string) => {
		selectedChatField.value = fieldName;
	},
	getFlowParamsCollapsed: () => isFlowParamsCollapsed.value,
	setFlowParamsCollapsed: (collapsed: boolean) => {
		isFlowParamsCollapsed.value = collapsed;
	},
	toggleFlowParamsCollapsed: () => {
		isFlowParamsCollapsed.value = !isFlowParamsCollapsed.value;
	},
});
</script>

<style scoped>
.btn {
	transition: all 0.15s ease-in-out;

	&:active {
		transform: scale(0.95);
	}
}

.dropdown-content {
	animation: slideDown 0.2s ease-in-out;
}

@keyframes slideDown {
	from {
		opacity: 0;
		transform: translateY(-10px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

/* 悬浮按钮容器样式 */
.absolute.top-4.right-4 {
	animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(-10px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
