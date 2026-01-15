<template>
	<div class="layout-padding">
		<div class="layout-padding-auto layout-padding-view">
			<!-- 统计面板 -->
			<section class="mb-4">
				<!-- 4个卡片在一行 -->
				<div class="grid grid-cols-4 gap-3 xl:grid-cols-4 lg:grid-cols-2 md:grid-cols-1">
					<div
						v-for="card in historySummaryCards"
						:key="card.key"
						class="flex items-center gap-2.5 px-3 py-2.5 transition-all duration-300 bg-white border dark:bg-slate-800 rounded-lg border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600"
					>
						<!-- 图标 -->
						<div class="flex items-center justify-center text-white rounded-lg shadow-sm w-9 h-9 shrink-0" :class="card.iconClass">
							<el-icon :size="18">
								<component :is="card.icon" />
							</el-icon>
						</div>

						<!-- 内容 -->
						<div class="flex-1 min-w-0">
							<div class="flex items-baseline gap-1">
								<span class="text-xl font-bold leading-none tabular-nums" :class="card.valueClass">
									{{ card.value }}
								</span>
								<span class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ card.label }}</span>
							</div>
							<p class="m-0 mt-0.5 text-xs leading-tight text-slate-400 dark:text-slate-500 truncate">{{ card.hint }}</p>
						</div>

						<!-- 进度指示器 -->
						<div class="w-1 overflow-hidden rounded-full h-9 bg-slate-100 dark:bg-slate-900 shrink-0">
							<div
								class="w-full transition-all duration-1000 ease-out"
								:class="card.progressClass"
								:style="{ height: card.progress + '%' }"
							></div>
						</div>
					</div>
				</div>
			</section>


			<!-- 搜索表单 -->
			<el-row class="ml10" v-show="showSearch">
				<el-form :inline="true" :model="state.queryForm" @keyup.enter="getDataList" ref="queryRef">
					<el-form-item label="文件名" prop="fileName">
						<el-input
							v-model="state.queryForm.fileName"
							placeholder="请输入文件名"
							clearable
							style="max-width: 180px"
						/>
					</el-form-item>
					<el-form-item label="任务状态" prop="jobStatus">
						<el-select
							v-model="state.queryForm.jobStatus"
							placeholder="请选择状态"
							clearable
							style="max-width: 150px"
						>
							<el-option label="全部状态" value="" />
							<el-option label="进行中" value="1" />
							<el-option label="已完成" value="2" />
							<el-option label="任务错误" value="3" />
						</el-select>
					</el-form-item>
					<el-form-item>
						<el-button @click="getDataList" icon="search" type="primary">查询</el-button>
						<el-button @click="resetQuery" icon="Refresh">重置</el-button>
					</el-form-item>
				</el-form>
			</el-row>

			<!-- 工具栏 -->
			<el-row>
				<div class="mb8" style="width: 100%">
					<el-button @click="handleRefresh" class="ml10" icon="Refresh" type="primary">刷新</el-button>
					<right-toolbar
						:export="'sys_proofread_export'"
						@exportExcel="exportExcel"
						@queryTable="getDataList"
						class="ml10"
						style="float: right; margin-right: 20px"
						v-model:showSearch="showSearch"
					></right-toolbar>
				</div>
			</el-row>

			<!-- 数据表格 -->
			<el-table
				:data="state.dataList"
				v-loading="state.loading"
				border
				style="width: 100%"
				row-key="id"
				:cell-style="tableStyle?.cellStyle"
				:header-cell-style="tableStyle?.headerCellStyle"
			>
				<el-table-column label="序号" type="index" width="60" align="center" />
				<el-table-column label="任务ID" prop="id" width="120" show-overflow-tooltip align="center" />
				<el-table-column label="文件名" prop="fileName" min-width="200" show-overflow-tooltip />
				<el-table-column label="状态" prop="jobStatus" width="100" align="center">
					<template #default="scope">
						<el-tag :type="getStatusType(scope.row.jobStatus)">
							{{ getStatusLabel(scope.row.jobStatus) }}
						</el-tag>
					</template>
				</el-table-column>
				<el-table-column label="创建人" prop="createBy" width="120" show-overflow-tooltip />
				<el-table-column label="创建时间" prop="createTime" width="160" show-overflow-tooltip>
					<template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
				</el-table-column>
				<el-table-column label="完成时间" prop="finishTime" width="160" show-overflow-tooltip>
					<template #default="scope">{{ parseTime(scope.row.finishTime) }}</template>
				</el-table-column>
				<el-table-column label="更新时间" prop="updateTime" width="160" show-overflow-tooltip>
					<template #default="scope">{{ parseTime(scope.row.updateTime) }}</template>
				</el-table-column>
				<el-table-column label="错误信息" prop="error" min-width="150" show-overflow-tooltip />
				<el-table-column label="操作" width="160" fixed="right" align="center">
					<template #default="scope">
						<el-button
							icon="View"
							@click="handleView(scope.row)"
							text
							type="primary"
							:loading="viewingId === String(scope.row.id)"
							:disabled="String(scope.row.jobStatus) !== '2'"
						>
							查看
						</el-button>
						<el-button
							icon="Delete"
							@click="handleDelete([scope.row.id])"
							text
							type="danger"
							v-auth="'knowledge_proofreadJob_del'"
						>
							删除
						</el-button>
					</template>
				</el-table-column>
			</el-table>

			<!-- 分页组件 -->
			<pagination @current-change="currentChangeHandle" @size-change="sizeChangeHandle" v-bind="state.pagination" />
		</div>
	</div>
</template>

<script lang="ts" setup name="aiProofreadingHistory">
import { BasicTableProps, useTable } from '/@/hooks/table';
import { fetchProofreadHistoryPage, deleteProofreadJob } from '/@/api/knowledge/aiProofreading';
import { useRouter } from 'vue-router';
import { useMessage, useMessageBox } from '/@/hooks/message';
import { Clock, Loading, SuccessFilled, CircleCloseFilled } from '@element-plus/icons-vue';

// 定义变量
const router = useRouter();
const queryRef = ref();
const showSearch = ref(true);
const viewingId = ref('');

// 统计数据
const historyStats = reactive({
	total: 0,
	inProgress: 0,
	completed: 0,
	error: 0,
});

// 统计卡片配置
const historySummaryCards = computed(() => {
	const total = historyStats.total || 1; // 避免除零
	return [
		{
			key: 'inProgress',
			label: '进行中',
			value: historyStats.inProgress,
			hint: '正在执行校对任务',
			icon: Loading,
			progress: Math.round((historyStats.inProgress / total) * 100),
			iconClass: 'bg-gradient-to-br from-amber-400 to-amber-500 shadow-amber-500/25',
			valueClass: 'text-amber-600 dark:text-amber-400',
			progressClass: 'bg-amber-500',
		},
		{
			key: 'completed',
			label: '已完成',
			value: historyStats.completed,
			hint: '任务成功完成',
			icon: SuccessFilled,
			progress: Math.round((historyStats.completed / total) * 100),
			iconClass: 'bg-gradient-to-br from-emerald-400 to-emerald-500 shadow-emerald-500/25',
			valueClass: 'text-emerald-600 dark:text-emerald-400',
			progressClass: 'bg-emerald-500',
		},
		{
			key: 'error',
			label: '任务错误',
			value: historyStats.error,
			hint: '需要人工介入处理',
			icon: CircleCloseFilled,
			progress: Math.round((historyStats.error / total) * 100),
			iconClass: 'bg-gradient-to-br from-red-400 to-red-500 shadow-red-500/25',
			valueClass: 'text-red-600 dark:text-red-400',
			progressClass: 'bg-red-500',
		},
		{
			key: 'total',
			label: '累计任务',
			value: historyStats.total,
			hint: '所有任务总数',
			icon: Clock,
			progress: 100,
			iconClass: 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-indigo-500/25',
			valueClass: 'text-transparent bg-gradient-to-br from-indigo-500 to-purple-600 bg-clip-text',
			progressClass: 'bg-gradient-to-t from-indigo-500 to-purple-600',
		},
	];
});

// 状态映射
const statusLabelMap: Record<string, string> = {
	'1': '进行中',
	'2': '已完成',
	'3': '任务错误',
};

// Table hook
const state: BasicTableProps = reactive<BasicTableProps>({
	queryForm: {
		fileName: '',
		jobStatus: '',
	},
	pageList: fetchProofreadHistoryPage,
});

const { getDataList, currentChangeHandle, sizeChangeHandle, downBlobFile, tableStyle } = useTable(state);

// 获取统计数据
const fetchStats = async () => {
	try {
		// 并行获取各状态的统计数据
		const [allRes, inProgressRes, completedRes, errorRes] = await Promise.all([
			fetchProofreadHistoryPage({ current: 1, size: 1 }),
			fetchProofreadHistoryPage({ current: 1, size: 1, jobStatus: '1' }),
			fetchProofreadHistoryPage({ current: 1, size: 1, jobStatus: '2' }),
			fetchProofreadHistoryPage({ current: 1, size: 1, jobStatus: '3' }),
		]);

		historyStats.total = allRes.data?.total || 0;
		historyStats.inProgress = inProgressRes.data?.total || 0;
		historyStats.completed = completedRes.data?.total || 0;
		historyStats.error = errorRes.data?.total || 0;
	} catch (error) {
		console.error('获取统计数据失败:', error);
	}
};

// 获取状态标签
const getStatusLabel = (status?: string | number) => {
	const key = String(status ?? '');
	return statusLabelMap[key] || '未知';
};

// 获取状态类型（Element Plus Tag type）
const getStatusType = (status?: string | number) => {
	const key = String(status ?? '');
	if (key === '2') return 'success'; // 已完成
	if (key === '3') return 'danger'; // 错误
	if (key === '1') return 'warning'; // 进行中
	return 'info';
};

// 重置查询
const resetQuery = () => {
	queryRef.value.resetFields();
	getDataList();
};

// 刷新列表
const handleRefresh = () => {
	getDataList();
	fetchStats();
	useMessage().success('刷新成功');
};

// 导出Excel
const exportExcel = () => {
	downBlobFile('/admin/aiProofreadCheckJob/export', state.queryForm, 'proofread-history.xlsx');
};

// 查看详情（跳转到编辑页）
const handleView = async (record: any) => {
	try {
		// 验证并标准化 jobId
		const jobId = record.id;

		viewingId.value = jobId;

		// 跳转到校对页面，携带jobId参数
		await router.push({
			path: '/knowledge/aiProofreading',
			query: { jobId },
		});
	} catch (error: any) {
		useMessage().error(error?.message || '任务ID格式错误');
		viewingId.value = '';
	}
};

// 删除任务
const handleDelete = async (ids: (string | number)[]) => {
	try {
		await useMessageBox().confirm('此操作将永久删除该校对任务及其所有结果，是否继续？');
	} catch {
		return;
	}

	try {
		await deleteProofreadJob(ids);
		getDataList();
		fetchStats();
		useMessage().success('删除成功');
	} catch (err: any) {
		useMessage().error(err.msg || '删除失败');
	}
};

// 初始化加载
onMounted(() => {
	getDataList();
	fetchStats();
});
</script>
