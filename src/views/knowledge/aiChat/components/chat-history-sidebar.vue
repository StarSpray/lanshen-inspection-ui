<template>
	<!-- 侧边栏容器 -->
	<div class="w-full border-r bg-base-100 border-base-300">
		<!-- 带有新建聊天按钮的头部 -->
		<div class="flex items-center justify-between p-4 border-b border-base-300 bg-base-100">
			<button
				@click="createNewChat"
				class="gap-2 btn btn-primary btn-sm"
			>
				<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
				</svg>
				新建聊天
			</button>

			<div class="dropdown dropdown-end">
				<label tabindex="0" class="btn btn-ghost btn-sm btn-circle">
					<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
					</svg>
				</label>
				<ul tabindex="0" class="z-50 p-2 shadow-lg dropdown-content menu bg-base-100 rounded-box w-52">
					<li><a @click="clearAllChats">
						<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
						</svg>
						清空所有记录
					</a></li>
				</ul>
			</div>
		</div>

		<!-- 聊天历史列表 -->
		<div class="max-h-screen p-2 overflow-y-auto">
			<!-- 空状态 -->
			<div v-if="recentConversations.length === 0" class="flex flex-col items-center justify-center py-12">
				<svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
				</svg>
				<p class="text-sm opacity-60">暂无历史记录</p>
			</div>

			<!-- 历史记录卡片 -->
			<div
				v-for="conversation in recentConversations"
				:key="conversation.conversationId"
				class="mb-2 transition-all duration-200 bg-transparent border card card-compact border-base-300 hover:bg-base-100/50 hover:border-primary/30 group"
			>
				<div class="card-body">
					<div
						@click="handleConversationClick(conversation.conversationId)"
						class="flex items-start justify-between cursor-pointer"
					>
						<div class="flex-1 min-w-0">
							<!-- 标题 -->
							<h3 class="text-sm font-medium truncate transition-colors text-base-content group-hover:text-primary">
								{{ conversation.title }}
							</h3>
							<!-- 时间 -->
							<p v-if="conversation.time" class="mt-1 text-xs opacity-60">
								{{ conversation.time }}
							</p>
						</div>

						<!-- 删除按钮 -->
						<button
							@click.stop="deleteChat(conversation.conversationId)"
							class="transition-opacity opacity-0 btn btn-ghost btn-xs btn-circle group-hover:opacity-100"
						>
							<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
							</svg>
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { Local } from '/@/utils/storage';
import { useUserInfo } from '/@/stores/userInfo';
import { generateConversationKey } from '../ts/message';
import { getConversationMessagesFromLocal, stripLocalStorageKeyPrefix } from '../ts/chatStorage';
import { ElMessageBox } from 'element-plus';

// 定义对话接口
interface Conversation {
	conversationId: string; // 对话ID
	title: string; // 对话标题
	time?: string; // 对话时间
	datasetId: string; // 知识库ID
}

// 组件属性定义
const props = defineProps({
	knowledgeId: {
		type: String,
		required: true, // 必需的知识库ID
	},
});

// 定义组件事件
const emit = defineEmits(['conversation-selected']);

const router = useRouter();
// 最近对话列表
const recentConversations = ref<Conversation[]>([]);

const userId = computed(() => useUserInfo().userInfos?.user?.userId);

const toSortableTime = (time?: string) => {
	if (!time) return 0;
	const ms = new Date(time.replace(/-/g, '/')).getTime();
	return Number.isFinite(ms) ? ms : 0;
};

// 从本地存储加载最近对话
const loadRecentConversations = () => {
	if (!userId.value) {
		recentConversations.value = [];
		return;
	}
	// 基于知识库ID和用户ID生成存储键前缀
	const baseKey = `chat-${props.knowledgeId}-${userId.value}`;
	// 查找所有匹配模式的键
	const allKeys = Object.keys(localStorage)
		.map(stripLocalStorageKeyPrefix)
		.filter((key) => key.startsWith(baseKey));

	if (allKeys.length > 0) {
		// 获取对话数据
		const conversations: Conversation[] = [];

		for (const key of allKeys) {
			const messageList = getConversationMessagesFromLocal(key);
			if (!messageList.length) continue;

			// 找到第一条用户消息作为标题
			const userMessage = messageList.find((m) => m.role === 'user');
			if (!userMessage) continue;

			conversations.push({
				conversationId: key,
				title: userMessage.content,
				time: userMessage.time || undefined,
				datasetId: props.knowledgeId,
			});
		}

		// 按时间戳排序（最新的在前）
		conversations.sort((a: Conversation, b: Conversation) => {
			return toSortableTime(b.time) - toSortableTime(a.time);
		});

		// 只保留10个最近的对话，删除其余的
		if (conversations.length > 10) {
			const conversationsToKeep = conversations.slice(0, 10);
			const conversationsToDelete = conversations.slice(10);

			// 从本地存储中删除较旧的对话
			conversationsToDelete.forEach((conversation: Conversation) => {
				Local.remove(conversation.conversationId);
			});

			recentConversations.value = conversationsToKeep;
		} else {
			recentConversations.value = conversations;
		}
	} else {
		recentConversations.value = [];
	}
};

// 处理对话点击事件
const handleConversationClick = (conversationId: string) => {
	emit('conversation-selected', conversationId);
};

// 删除特定聊天记录
const deleteChat = async (conversationId: string) => {
	if (conversationId) {
		try {
			// 确认删除提示
			await ElMessageBox.confirm('确定要删除该聊天记录吗？', '提示', {
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning',
			});

			// 从本地存储中移除
			Local.remove(conversationId);

			// 从显示列表中移除
			recentConversations.value = recentConversations.value.filter((conv) => conv.conversationId !== conversationId);

			// 如果这是当前选中的对话，创建一个新的
			emit('conversation-selected', '');
		} catch {
			// 用户取消操作
		}
	}
};

// 清空所有聊天记录
const clearAllChats = async () => {
	try {
		// 确认清空提示
		await ElMessageBox.confirm('确定要清空所有聊天记录吗？此操作不可撤销。', '警告', {
			confirmButtonText: '确定',
			cancelButtonText: '取消',
			type: 'warning',
		});

		// 获取此知识库的基本键模式
		const baseKey = `chat-${props.knowledgeId}-${userId.value}`;

		// 查找所有匹配的键
		const allKeys = Object.keys(localStorage)
			.map(stripLocalStorageKeyPrefix)
			.filter((key) => key.startsWith(baseKey));

		// 逐个移除
		for (const key of allKeys) {
			Local.remove(key);
		}

		// 清空显示列表
		recentConversations.value = [];

		// 创建新对话
		createNewChat();
	} catch {
		// 用户取消操作
	}
};

// 创建新聊天，同时保留必要的查询参数
const createNewChat = () => {
	// 获取当前路由
	const currentRoute = router.currentRoute.value;

	// 从路由查询参数中获取mcpId和dataId
	const mcpId = currentRoute.query.mcpId as string || '';
	const dataId = currentRoute.query.dataId as string || '';

	// 格式化当前日期和时间作为标题
	const now = new Date();
	const dateStr = now.toLocaleDateString();
	const timeStr = now.toLocaleTimeString();
	const chatTitle = `新对话 (${dateStr} ${timeStr})`;
	const conversationId = generateConversationKey(props.knowledgeId, false, mcpId, dataId);

	// 添加到最近对话列表
	const newConversation: Conversation = {
		conversationId: conversationId,
		title: chatTitle,
		time: now.toLocaleString(),
		datasetId: props.knowledgeId,
	};

	recentConversations.value = [newConversation, ...recentConversations.value];

	// 发送对话ID
	emit('conversation-selected', conversationId);

	// 构建查询参数
	const query: Record<string, any> = {
		datasetId: props.knowledgeId,
		_t: Date.now(), // 时间戳防止缓存
	};

	// 保留原有的dataId参数（如果存在）
	if (currentRoute.query.dataId) {
		query.dataId = currentRoute.query.dataId;
	}

	// 保留原有的mcpId参数（如果存在）
	if (currentRoute.query.mcpId) {
		query.mcpId = currentRoute.query.mcpId;
	}

	// 保留原有的datasetName参数（如果存在）
	if (currentRoute.query.datasetName) {
		query.datasetName = currentRoute.query.datasetName;
	}
};

// 组件挂载时初始加载
onMounted(() => {
	loadRecentConversations();
});

// 监听知识库ID变化以重新加载消息
watch(() => props.knowledgeId, loadRecentConversations);

// 等待用户信息加载完成后再加载历史记录
watch(userId, loadRecentConversations, { immediate: true });
</script>
