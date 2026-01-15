<template>
	<div class="layout-padding">
		<div class="layout-padding-auto layout-padding-view">
			<el-row v-show="showSearch">
				<el-form :model="state.queryForm" ref="queryRef" :inline="true" @keyup.enter="getDataList">
					<el-form-item label="知识库名" prop="title">
						<el-select placeholder="请选择知识库" v-model="state.queryForm.datasetId">
							<el-option :key="index" :label="item.name" :value="item.id" v-for="(item, index) in datasetList">
								{{ item.name }}
							</el-option>
						</el-select>
					</el-form-item>

					<el-form-item label="文件名" prop="name">
						<el-input placeholder="请输入文件名" v-model="state.queryForm.name" />
					</el-form-item>
					<el-form-item label="内容" prop="content">
						<el-input placeholder="请输入文件内容" v-model="state.queryForm.content" />
					</el-form-item>
					<el-form-item label="已训练" prop="fileStatus">
						<el-radio-group v-model="state.queryForm.sliceStatus">
							<el-radio :key="index" :label="item.value" border v-for="(item, index) in yes_no_type">{{ item.label }} </el-radio>
						</el-radio-group>
					</el-form-item>
					<el-form-item>
						<el-button icon="search" type="primary" @click="getDataList"> 查询</el-button>
						<el-button icon="Refresh" @click="resetQuery">重置</el-button>
					</el-form-item>
				</el-form>
			</el-row>

			<el-row>
				<div class="mb8" style="width: 100%">
					<right-toolbar
						v-model:showSearch="showSearch"
						:export="'knowledge_aiSlice_export'"
						@exportExcel="exportExcel"
						class="ml10 mr20"
						style="float: right"
						@queryTable="getDataList"
					></right-toolbar>
				</div>
			</el-row>

			<el-scrollbar>
				<div class="mx-auto mt-4">
					<div class="px-4">
						<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
							<div
								class="group relative overflow-hidden bg-white rounded-2xl border border-gray-200/60
									   shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)]
									   transition-all duration-300 ease-out
									   hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)]
									   hover:border-primary/30 hover:-translate-y-1
									   dark:bg-gray-800/90 dark:border-gray-700/50
									   dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3)]
									   dark:hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)]
									   dark:hover:border-primary/40"
								v-for="(slice, index) in state.dataList"
								:key="slice.id"
								:style="{ animationDelay: `${Math.min(index * 50, 600)}ms` }"
							>
								<!-- 已训练徽章 - 丝带样式 -->
								<div
									v-if="slice.sliceStatus === '1'"
									class="absolute z-10 px-10 py-1 text-xs font-bold text-white rotate-45 shadow-lg -right-8 top-4 bg-gradient-to-r from-primary to-primary/10 shadow-primary/30"
								>
									已训练
								</div>

								<!-- 卡片内容区 -->
								<div class="p-5">
									<!-- 头部：文件名 + 命中次数 -->
									<div class="flex items-center justify-between mb-4">
										<div class="flex items-center flex-1 min-w-0 gap-2">
											<div
												class="flex items-center justify-center flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/10 to-primary/10"
											>
												<svg class="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
													<path
														stroke-linecap="round"
														stroke-linejoin="round"
														stroke-width="1.5"
														d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
													/>
												</svg>
											</div>
											<div class="flex-1 min-w-0">
												<h3 class="text-sm font-semibold text-gray-900 truncate dark:text-gray-100" :title="slice.name">
													{{ slice.name }}
												</h3>
											</div>
										</div>
										<!-- 命中次数徽章 -->
										<div
											class="flex-shrink-0 ml-3 px-2.5 py-1 rounded-full
												   bg-amber-50 dark:bg-amber-900/30
												   text-xs font-medium text-amber-600 dark:text-amber-400
												   flex items-center gap-1"
										>
											<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
												<path
													d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
												/>
											</svg>
											{{ slice.hitCount }}
										</div>
									</div>

									<!-- 内容区域 - 双击编辑 -->
									<div
										class="relative overflow-hidden transition-all duration-200 rounded-xl bg-gray-50/80 dark:bg-gray-900/50 ring-1 ring-gray-200/50 dark:ring-gray-700/50 group-hover:ring-primary/20"
									>
										<!-- 阅读模式 -->
										<div
											v-if="!editingSlice || editingSlice.id !== slice.id"
											@dblclick="startEditing(slice)"
											class="h-56 overflow-y-auto transition-colors duration-200 cursor-text scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent dark:scrollbar-thumb-gray-600 hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
										>
											<MdRenderer :source="slice.content" />
											<!-- 底部渐隐遮罩 -->
											<div
												class="absolute bottom-0 left-0 right-0 h-8 pointer-events-none bg-gradient-to-t from-gray-50/90 to-transparent dark:from-gray-900/90"
											></div>
										</div>
										<!-- 编辑模式 -->
										<el-input
											v-else
											type="textarea"
											v-model="editingContent"
											class="slice-editor"
											:autosize="{ minRows: 8, maxRows: 12 }"
											@blur="saveContent(slice)"
											ref="editInputRef"
										/>
									</div>

									<!-- 底部操作栏 -->
									<div class="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700/50">
										<!-- 字符数统计 -->
										<div class="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
											<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path
													stroke-linecap="round"
													stroke-linejoin="round"
													stroke-width="1.5"
													d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
												/>
											</svg>
											<span>{{ slice.charCount }} 字符</span>
										</div>
										<!-- 操作按钮 -->
										<div class="flex items-center gap-1">
											<el-button
												text
												size="small"
												class="!px-2 !text-gray-500 hover:!text-primary hover:!bg-primary/5
													   dark:!text-gray-400 dark:hover:!text-primary"
												@click="handleRetrain(slice)"
												v-auth="'knowledge_aiSlice_del'"
											>
												<template #icon>
													<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
														<path
															stroke-linecap="round"
															stroke-linejoin="round"
															stroke-width="1.5"
															d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
														/>
													</svg>
												</template>
												重新训练
											</el-button>
											<el-button
												text
												size="small"
												class="!px-2 !text-gray-500 hover:!text-red-500 hover:!bg-red-50
													   dark:!text-gray-400 dark:hover:!text-red-400 dark:hover:!bg-red-900/20"
												@click="handleDelete([slice.id])"
												v-auth="'knowledge_aiSlice_del'"
											>
												<template #icon>
													<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
														<path
															stroke-linecap="round"
															stroke-linejoin="round"
															stroke-width="1.5"
															d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
														/>
													</svg>
												</template>
												删除
											</el-button>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</el-scrollbar>

			<pagination @size-change="sizeChangeHandle" @current-change="currentChangeHandle" v-bind="state.pagination" />
		</div>

		<!-- 编辑、新增  -->
		<form-dialog ref="formDialogRef" @refresh="getDataList(false)" />
	</div>
</template>

<script setup lang="ts" name="systemAiSlice">
import { BasicTableProps, useTable } from '/@/hooks/table';
import { fetchList, delObjs, putObj } from '/@/api/knowledge/aiSlice';
import { useMessage, useMessageBox } from '/@/hooks/message';
import { useDict } from '/@/hooks/dict';
import { useI18n } from 'vue-i18n';
import { fetchDataList } from '/@/api/knowledge/aiDataset';
import MdRenderer from '/@/components/MdRenderer/MdRenderer.vue';

// 引入组件
const FormDialog = defineAsyncComponent(() => import('./form.vue'));
// 定义查询字典
const { yes_no_type } = useDict('yes_no_type');
const route = useRoute();

// 定义变量内容
const formDialogRef = ref();
const editingSlice = ref<any>(null);
const editingContent = ref('');
const editInputRef = ref<HTMLElement | null>(null);
// 搜索变量
const queryRef = ref();
const showSearch = ref(true);
// 多选变量
const selectObjs = ref([]) as any;
const multiple = ref(true);
const { t } = useI18n();

const datasetList = ref([]);
const getDatasetList = async () => {
	const { data } = await fetchDataList();
	datasetList.value = data;
};

const state: BasicTableProps = reactive<BasicTableProps>({
	queryForm: {},
	createdIsNeed: false,
	pageList: fetchList,
	pagination: {
		size: 8,
		pageSizes: [4, 8, 12, 16],
	},
});

//  table hook
const { getDataList, currentChangeHandle, sizeChangeHandle, sortChangeHandle, downBlobFile, tableStyle } = useTable(state);

// 清空搜索条件
const resetQuery = () => {
	// 清空搜索条件
	queryRef.value?.resetFields();
	state.queryForm = {};
	// 清空多选
	selectObjs.value = [];
	getDataList();
};

// 导出excel
const exportExcel = () => {
	downBlobFile('/knowledge/aiSlice/export', Object.assign(state.queryForm, { ids: selectObjs }), 'aiSlice.xlsx');
};

// 多选事件
const selectionChangHandle = (objs: { id: string }[]) => {
	selectObjs.value = objs.map(({ id }) => id);
	multiple.value = !objs.length;
};

// 删除操作
const handleDelete = async (ids: string[]) => {
	try {
		await useMessageBox().confirm('此操作将永久删除');
	} catch {
		return;
	}

	try {
		await delObjs(ids);
		getDataList();
		useMessage().success('删除成功');
	} catch (err: any) {
		useMessage().error(err.msg);
	}
};

// 开始编辑
const startEditing = (slice: any) => {
	editingSlice.value = slice;
	editingContent.value = slice.content;
	nextTick(() => {
		editInputRef.value?.focus();
	});
};

// 保存编辑内容
const saveContent = async (slice: any) => {
	// 内容没有变动
	if (editingContent.value === slice.content) {
		editingSlice.value = null;
		return;
	}

	// 内容为空
	if (!editingContent.value.trim()) {
		useMessage().error('内容不能为空');
		editingContent.value = slice.content;
		editingSlice.value = null;
		return;
	}

	try {
		await putObj({
			...slice,
			content: editingContent.value
		});
		useMessage().success('修改成功');
		getDataList();
	} catch (err: any) {
		useMessage().error(err.msg);
	} finally {
		editingSlice.value = null;
	}
};

// 重新训练操作
const handleRetrain = async (slice: any) => {
	try {
		await useMessageBox().confirm('确认要重新训练该切片吗？');
	} catch {
		return;
	}

	try {
		await putObj({ ...slice, sliceStatus: '0' });
		useMessage().success('已提交重新训练');
		getDataList();
	} catch (err: any) {
		useMessage().error(err.msg);
	}
};

onMounted(async () => {
	if (route.query.documentId) {
		state.queryForm.documentId = route.query.documentId;
	}

	// 查询表格数据
	await getDataList();
	//  查询知识库列表
	getDatasetList();
});
</script>

<style scoped>
.group {
	animation: slideUp 0.4s ease-out backwards;
}

/* 编辑器聚焦样式 */
.slice-editor :deep(.el-textarea__inner) {
	@apply h-56 p-4 bg-white rounded-xl;
	@apply border-2 transition-all duration-200;
	border-color: rgba(var(--el-color-primary-rgb), 0.5);
}
.slice-editor :deep(.el-textarea__inner):focus {
	border-color: var(--el-color-primary);
	box-shadow: 0 0 0 4px rgba(var(--el-color-primary-rgb), 0.1);
}
[data-theme='dark'] .slice-editor :deep(.el-textarea__inner) {
	@apply bg-gray-800;
}

/* 自定义滚动条 */
.scrollbar-thin {
	scrollbar-width: thin;
}
.scrollbar-thin::-webkit-scrollbar {
	width: 4px;
}
.scrollbar-thin::-webkit-scrollbar-track {
	background: transparent;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
	@apply bg-gray-300 rounded-full;
}
[data-theme='dark'] .scrollbar-thin::-webkit-scrollbar-thumb {
	@apply bg-gray-600;
}
</style>
