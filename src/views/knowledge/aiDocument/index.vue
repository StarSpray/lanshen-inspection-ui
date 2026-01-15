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
					<el-form-item label="切片状态" prop="sliceStatus">
						<el-select placeholder="请选择状态" v-model="state.queryForm.sliceStatus">
							<el-option :key="item.value" :label="item.label" :value="item.value" v-for="item in slice_status">
								{{ item.label }}
							</el-option>
						</el-select>
					</el-form-item>
					<el-form-item label="总结状态" prop="summaryStatus">
						<el-select placeholder="请选择状态" v-model="state.queryForm.summaryStatus">
							<el-option :key="item.value" :label="item.label" :value="item.value" v-for="item in summary_status">
								{{ item.label }}
							</el-option>
						</el-select>
					</el-form-item>
					<el-form-item label="文件名" prop="name">
						<el-input placeholder="请输入文件名" v-model="state.queryForm.name" />
					</el-form-item>
					<el-form-item label="文件来源" prop="sourceType">
						<el-select placeholder="请选择状态" v-model="state.queryForm.sourceType">
							<el-option :key="item.value" :label="item.label" :value="item.value" v-for="item in source_type">
								{{ item.label }}
							</el-option>
						</el-select>
					</el-form-item>
					<el-form-item>
						<el-button icon="search" type="primary" @click="getDataList"> 查询</el-button>
						<el-button icon="Refresh" @click="resetQuery">重置</el-button>
					</el-form-item>
				</el-form>
			</el-row>
			<el-row>
				<div class="mb8" style="width: 100%">
					<el-button icon="folder-add" type="primary" class="ml10" @click="formDialogRef.openDialog()" v-auth="'knowledge_aiDocument_add'">
						新 增
					</el-button>
					<el-button plain :disabled="multiple" icon="Delete" type="primary" v-auth="'knowledge_aiDocument_del'" @click="handleDelete(selectObjs)">
						删除
					</el-button>
					<right-toolbar
						v-model:showSearch="showSearch"
						:export="'knowledge_aiDocument_export'"
						@exportExcel="exportExcel"
						class="ml10 mr20"
						style="float: right"
						@queryTable="getDataList"
					></right-toolbar>
				</div>
			</el-row>
			<el-table
				:data="state.dataList"
				v-loading="state.loading"
				border
				@row-dblclick="go2slice"
				:cell-style="tableStyle.cellStyle"
				:header-cell-style="tableStyle.headerCellStyle"
				@selection-change="selectionChangHandle"
				@sort-change="sortChangeHandle"
			>
				<el-table-column type="selection" width="40" align="center" />
				<el-table-column type="index" label="#" width="40" />
				<el-table-column prop="name" label="名称"  show-overflow-tooltip />
				<el-table-column prop="fileType" label="文件类型" width="100" show-overflow-tooltip />
				<el-table-column prop="sourceType" label="文件来源" width="100" show-overflow-tooltip>
					<template #default="scope">
						<dict-tag :options="source_type" :value="scope.row.sourceType"></dict-tag>
					</template>
				</el-table-column>
				<el-table-column prop="sliceCount" label="切片数量" width="100" show-overflow-tooltip />
				<el-table-column prop="hitCount" label="命中次数" width="100" show-overflow-tooltip />
				<el-table-column prop="fileStatus" width="100" show-overflow-tooltip>
					<template #header>
						切片结果
						<tip content="点击【失败】标签可查看失败原因" />
					</template>
					<template #default="scope">
						<template v-if="scope.row.sliceStatus === '9'">
							<el-tooltip placement="top">
								<template #content>{{ scope.row.sliceFailReason }}</template>
								<dict-tag :options="slice_status" :value="scope.row.sliceStatus" />
							</el-tooltip>
						</template>
						<template v-else>
							<dict-tag :options="slice_status" :value="scope.row.sliceStatus" />
						</template>
					</template>
				</el-table-column>
				<el-table-column prop="successSliceCount" width="140" show-overflow-tooltip>
					<template #header>
						整体进度
						<tip content="根据切片向量化后的数量/总切片数量计算进度" />
					</template>
					<template #default="scope">
						<div class="flex items-center justify-center gap-2">
							<!-- 进度显示 -->
							<template v-if="scope.row.sliceCount && scope.row.sliceCount > 0">
								<template v-if="scope.row.successSliceCount === scope.row.sliceCount">
									已完成
								</template>
								<template v-else>
									{{ Math.round((scope.row.successSliceCount / scope.row.sliceCount) * 100) }}%
								</template>
							</template>
							<template v-else>0%</template>

							<!-- 历史记录图标 -->
							<el-popover v-if="scope.row.processStage" placement="left" :width="200" trigger="click">
								<template #reference>
									<el-button :icon="Clock" link type="primary" size="small" />
								</template>
								<div class="process-stage-timeline">
									<div class="flex items-center justify-between mb-3 text-sm font-medium">
										<span>处理阶段</span>
										<span class="text-xs text-gray-500">总耗时: {{ getTotalDuration(scope.row.processStage) }}</span>
									</div>
									<el-timeline>
										<el-timeline-item
											v-for="(stage, idx) in parseProcessStage(scope.row.processStage)"
											:key="idx"
											:type="stage.success ? 'success' : 'danger'"
											:hollow="true"
											:timestamp="stage.duration + 'ms'"
											placement="top"
										>
											{{ getStageLabel(stage.stage) }}
											<el-tag v-if="!stage.success" type="danger" size="small" class="ml-2">失败</el-tag>
										</el-timeline-item>
									</el-timeline>
								</div>
							</el-popover>
						</div>
					</template>
				</el-table-column>
				<el-table-column label="操作" width="400">
					<template #default="scope">
						<el-button v-if="scope.row.graphStatus === '1'" icon="Share" text type="primary" @click="viewKnowledgeGraph(scope.row)" :disabled="scope.row.sliceStatus !== '1'">图谱</el-button>
						<el-button v-if="scope.row.sourceType === '5'" icon="EditPen" text type="primary" v-auth="'knowledge_aiSlice_edit'" @click="openManualQaEdit(scope.row)">问答</el-button>
						<el-button icon="View" v-if="scope.row.sourceType !== '5'" text type="primary" @click="viewDocument(scope.row)" :disabled="scope.row.sliceStatus !== '1'">文档</el-button>
						<el-button icon="Refresh" text type="primary" @click="retry2slice(scope.row)">重试</el-button>
						<el-button icon="edit-pen" text type="primary" v-auth="'knowledge_aiDocument_del'" @click="go2slice(scope.row)">切片</el-button>
						<el-button v-if="scope.row.dataset?.aiTagFlag === '1'" icon="PriceTag" text type="primary" @click="openTagDrawer(scope.row)">标签</el-button>
						<el-button icon="delete" text type="primary" v-auth="'knowledge_aiDocument_del'" @click="handleDelete([scope.row.id])">删除</el-button>
					</template>
				</el-table-column>
			</el-table>
			<pagination @size-change="sizeChangeHandle" @current-change="currentChangeHandle" v-bind="state.pagination" />
		</div>

		<!-- 编辑、新增  -->
		<form-dialog ref="formDialogRef" @refresh="getDataList(false)" />
		
		<!-- 文档查看抽屉 -->
		<document-drawer 
			v-model="documentDrawerVisible" 
			:document-id="selectedDocumentId" 
		/>
		
		<!-- 知识图谱抽屉 -->
		<graph-drawer
			v-model="graphDrawerVisible"
			:document-id="selectedGraphDocumentId"
			:document-name="selectedGraphDocumentName"
		/>

		<!-- 标签编辑抽屉 -->
		<tag-drawer
			v-model="tagDrawerVisible"
			:document-id="selectedTagDocumentId"
			@refresh="getDataList"
		/>

		<!-- 手动问答编辑弹窗 -->
		<manual-qa-edit-dialog ref="manualQaEditRef" @success="getDataList" />
	</div>
</template>

<script setup lang="ts" name="systemAiDocument">
import { BasicTableProps, useTable } from '/@/hooks/table';
import { fetchList, delObjs, retrySlice } from '/@/api/knowledge/aiDocument';
import { useMessage, useMessageBox } from '/@/hooks/message';
import { useDict } from '/@/hooks/dict';
import { fetchDataList } from '/@/api/knowledge/aiDataset';
import DocumentDrawer from '../aiSlice/components/DocumentDrawer.vue';
import GraphDrawer from './sources/KnowledgeGraphDrawer.vue';
import TagDrawer from './tagDrawer.vue';
import ManualQaEditDialog from './sources/ManualQaEditDialog.vue';
import { Clock } from '@element-plus/icons-vue';

const route = useRoute();

// 引入组件
const FormDialog = defineAsyncComponent(() => import('./form.vue'));
// 定义查询字典
const { source_type, slice_status, summary_status } = useDict('yes_no_type', 'source_type', 'slice_status', 'summary_status');
const router = useRouter();

// 定义变量内容
const formDialogRef = ref();
const manualQaEditRef = ref();
// 搜索变量
const queryRef = ref();
const showSearch = ref(true);
// 多选变量
const selectObjs = ref([]) as any;
const multiple = ref(true);

const state: BasicTableProps = reactive<BasicTableProps>({
	createdIsNeed: false,
	queryForm: {},
	pageList: fetchList,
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
	downBlobFile('/knowledge/aiDocument/export', Object.assign(state.queryForm, { ids: selectObjs }), 'aiDocument.xlsx');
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

const datasetList = ref<Array<{id: string; name: string}>>([]);
/**
 * 获取知识库列表数据
 * 通过API调用获取所有可用的知识库
 */
const getDatasetList = async () => {
	const { data } = await fetchDataList();
	datasetList.value = data;
};

onMounted(async () => {
	await getDatasetList();
	if (route.query.datasetId) {
		state.queryForm.datasetId = route.query.datasetId;
	}

	// 查询表格数据
	await getDataList();
});

/**
 * 重新执行文档切片
 * @param document 需要重新切片的文档对象
 */
const retry2slice = async (document: any) => {
	try {
		await useMessageBox().confirm('此操作将重新切片，删除原有切片数据');
	} catch {
		return;
	}

	try {
		await retrySlice(document);
		useMessage().success('操作成功，稍后请刷新列表查看');
	} catch (err: any) {
		useMessage().error(err.msg);
	}
};

// 文档查看抽屉
const documentDrawerVisible = ref(false);
const selectedDocumentId = ref('');

// 知识图谱抽屉
const graphDrawerVisible = ref(false);
const selectedGraphDocumentId = ref('');
const selectedGraphDocumentName = ref('');

// 标签编辑抽屉
const tagDrawerVisible = ref(false);
const selectedTagDocumentId = ref('');

/**
 * 跳转到文档切片页面
 * @param document 要查看/编辑切片的文档对象
 */
const go2slice = (document: any) => {
	router.push({
		path: '/knowledge/aiSlice/index',
		query: {
			documentId: document.id,
		},
	});
};

/**
 * 查看完整文档
 * @param document 要查看的文档对象
 */
const viewDocument = (document: any) => {
	// 只有切片成功的文档才能查看
	if (document.sliceStatus !== '1') {
		useMessage().warning('只有切片成功的文档才能查看');
		return;
	}
	
	selectedDocumentId.value = document.id;
	documentDrawerVisible.value = true;
};

/**
 * 查看知识图谱
 * @param document 要查看图谱的文档对象
 */
const viewKnowledgeGraph = (document: any) => {
	// 只有切片成功的文档才能查看图谱
	if (document.sliceStatus !== '1') {
		useMessage().warning('只有切片成功的文档才能查看知识图谱');
		return;
	}

	selectedGraphDocumentId.value = document.id;
	selectedGraphDocumentName.value = document.name;
	graphDrawerVisible.value = true;
};

/**
 * 打开标签编辑抽屉
 * @param document 要编辑标签的文档对象
 */
const openTagDrawer = (document: any) => {
	selectedTagDocumentId.value = document.id;
	tagDrawerVisible.value = true;
};

/**
 * 打开手动问答编辑弹窗
 * @param document 要编辑的问答文档对象
 */
const openManualQaEdit = (document: any) => {
	manualQaEditRef.value?.open(document.id);
};

// ==================== 处理阶段时间线相关 ====================

/** 阶段名称中文映射 */
const stageLabels: Record<string, string> = {
	ingest: '文件接收',
	parse: '文档解析',
	applyResult: '应用结果',
	chunk: '文档切片',
	createQaSlices: '创建问答切片',
	embed: '向量化',
	summary: '摘要生成',
	tag: '标签生成',
	updateSlice: '更新切片',
};

/**
 * 解析处理阶段JSON
 * @param json JSON字符串
 */
const parseProcessStage = (json: string) => {
	if (!json) return [];
	try {
		return JSON.parse(json);
	} catch {
		return [];
	}
};

/**
 * 获取阶段中文标签
 * @param stage 阶段英文名
 */
const getStageLabel = (stage: string) => {
	return stageLabels[stage] || stage;
};

/**
 * 获取总耗时（格式化）
 * @param json JSON字符串
 */
const getTotalDuration = (json: string) => {
	const stages = parseProcessStage(json);
	if (!stages.length) return '0s';
	const total = stages.reduce((sum: number, s: any) => sum + (s.duration || 0), 0);
	return (total / 1000).toFixed(2) + 's';
};
</script>
