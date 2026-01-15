<template>
	<div class="layout-padding">
		<div class="layout-padding-auto layout-padding-view">
			<!-- 主内容区域：左右分栏 -->
			<div class="flex max-md:flex-col h-[calc(100vh-120px)] max-md:h-auto border border-gray-200 dark:border-gray-600 rounded overflow-hidden shadow-sm">
				<!-- 左侧面板：搜索、操作按钮和数据表树 -->
				<div class="w-[380px] min-w-[350px] xl:w-[320px] xl:min-w-[300px] max-md:w-full max-md:h-[400px] max-md:border-r-0 max-md:border-b border-r border-gray-200 dark:border-gray-600 flex flex-col bg-white dark:bg-gray-900 max-md:flex-none">
					<!-- 左侧标题栏 -->
					<div class="px-4 py-3 border-b border-gray-200 dark:border-gray-600">
						<div class="flex items-center justify-between">
							<h3 class="flex items-center m-0 text-lg font-bold text-gray-900 dark:text-white">
								<el-icon class="mr-2">
									<Coin />
								</el-icon>
								数据表管理
							</h3>
							<el-select 
								v-model="selectedDatasource" 
								placeholder="选择数据源"
								size="small"
								@change="handleDatasourceChange"
								clearable
								class="w-32"
							>
								<el-option
									v-for="ds in datasourceOptions"
									:key="ds.value"
									:label="ds.label"
									:value="ds.value"
								/>
							</el-select>
						</div>
					</div>
					
					<!-- 搜索区域 -->
					<div class="p-4 border-b border-gray-200 dark:border-gray-600">
						<el-form :model="searchForm" ref="queryRef">
							<el-form-item class="mb-3">
									<el-input 
										placeholder="请输入数据源或表名称" 
										v-model="searchForm.keyword" 
										@input="filterTableData"
										clearable
										prefix-icon="Search"
										size="default"
										class="flex-1"
									/>
							</el-form-item>
						</el-form>
					</div>
					
					<!-- 操作按钮区域 -->
					<div class="p-4 border-b border-gray-200 dark:border-gray-600">
						<div class="flex gap-2">
							<el-button 
							  plain
								icon="Refresh" 
								:loading="state.loading" 
								type="primary" 
								v-auth="'knowledge_aiDataTable_add'" 
								@click="handleSync"
								size="small"
								class="flex-1"
							>
								<span v-if="!state.loading">同步数据表</span>
								<span v-else>同步中...</span>
							</el-button>
							<el-button 
								:disabled="!selectedTable" 
								icon="Delete" 
								type="danger" 
								v-auth="'knowledge_aiDataTable_del'" 
								@click="handleDeleteSelected"
								size="small"
								class="flex-1"
								plain
							>
								删除选中表
							</el-button>
						</div>
					</div>
					
					<!-- 数据表树 -->
					<div class="flex-1 p-4 overflow-auto" v-loading="state.loading">
						<div v-if="treeData.length === 0 && !state.loading" class="py-8 text-center text-gray-500 dark:text-gray-400">
							<el-icon class="mb-2 text-4xl text-gray-400">
								<FolderOpened />
							</el-icon>
							<p>暂无数据表</p>
							<el-button type="primary" size="small" @click="handleSync" class="mt-2">
								立即同步
							</el-button>
						</div>
						<el-tree
							v-else
							ref="tableTreeRef"
							:data="treeData"
							:props="treeProps"
							node-key="id"
							:expand-on-click-node="false"
							:highlight-current="true"
							@node-click="handleNodeClick"
							class="bg-transparent"
						>
							<template #default="{ node, data }">
								<div class="flex items-center w-full px-2 py-1 overflow-hidden transition-colors rounded hover:bg-gray-100 dark:hover:bg-gray-700">
									<el-icon v-if="data.type === 'datasource'" class="mr-2">
										<Folder />
									</el-icon>
									<el-icon v-else class="mr-2">
										<Files />
									</el-icon>
									<span class="flex-1 mr-2 overflow-hidden text-ellipsis whitespace-nowrap" :title="data.label">{{ data.label }}</span>
									<el-badge 
										v-if="data.type === 'table' && data.fieldCount" 
										:value="data.fieldCount" 
										class="ml-auto"
										type="info"
									/>
								</div>
							</template>
						</el-tree>
					</div>
				</div>

				<!-- 右侧字段详情组件 -->
				<TableFieldDetailPanel 
					:selected-table="selectedTable"
					:table-style="tableStyle"
					:show-sync-button="treeData.length === 0"
					@sync="handleSync"
					@table-updated="handleTableUpdated"
					@field-count-updated="updateFieldCount"
					ref="fieldDetailRef"
				/>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="systemAiDataTable">
import { BasicTableProps, useTable } from '/@/hooks/table';
import { fetchList, delObjs, syncObj } from '/@/api/knowledge/aiDataTable';
import { useMessage, useMessageBox } from '/@/hooks/message';
import { getDatasourceList } from '/@/api/knowledge/aiDatasource';
import { 
	Folder, 
	Files,
	FolderOpened
} from '@element-plus/icons-vue';
import TableFieldDetailPanel from './tableFieldDetail.vue';


// 定义变量内容
const tableTreeRef = ref();
const fieldDetailRef = ref();
// 搜索变量
const queryRef = ref();
// 树形数据和选中状态
const treeData = ref<any[]>([]);
const selectedTable = ref<any>(null);
// 搜索表单
const searchForm = reactive({
	keyword: ''
});
// 原始数据
const originalTableData = ref<any[]>([]);
const datasourceList = ref<any[]>([]);
// 数据源选择
const selectedDatasource = ref<string>('');
const datasourceOptions = ref<any[]>([]);


// 树形结构配置
const treeProps = {
	children: 'children',
	label: 'label',
	disabled: 'disabled'
};

const state: BasicTableProps = reactive<BasicTableProps>({
	queryForm: {
		tableName: '',
		dsName: '',
	},
	pageList: fetchList,
});

// 加载数据源列表
const loadDatasourceList = async () => {
	try {
		const { data } = await getDatasourceList();
		datasourceList.value = data?.map((item: any) => item.name) || [];
		
		// 构建数据源选项
		datasourceOptions.value = [
			...datasourceList.value.map((name: string) => ({
				label: name === 'master' ? '默认数据源(master)' : name,
				value: name
			}))
		];
		
		// 默认选中第一个数据源（不是"全部数据源"）
		if (datasourceList.value.length > 0) {
			selectedDatasource.value = datasourceList.value[0];
		}
	} catch (err) {
		// Error handling
	}
};

//  table hook
const { downBlobFile, tableStyle } = useTable(state);

// 获取数据表列表并构建树形结构
const buildTreeData = async () => {
	try {
		state.loading = true;
		const response = await fetchList({
			current: 1,
			size: 1000, // 获取所有数据
			...state.queryForm
		});
		
		originalTableData.value = response.data.records || [];
		updateTreeData();
	} catch (err: any) {
		useMessage().error(err.msg || '获取数据表列表失败');
		originalTableData.value = [];
		treeData.value = [];
	} finally {
		state.loading = false;
	}
};

// 更新树形数据结构
const updateTreeData = () => {
	// 过滤数据表
	let filteredTableData = originalTableData.value;
	
	// 如果选择了特定数据源，则过滤
	if (selectedDatasource.value) {
		filteredTableData = originalTableData.value.filter((table: any) => {
			const dsName = table.dsName || 'master';
			return dsName === selectedDatasource.value;
		});
	}
	
	// 如果有搜索关键字，则进一步过滤
	if (searchForm.keyword.trim()) {
		const keyword = searchForm.keyword.toLowerCase();
		filteredTableData = filteredTableData.filter((table: any) => {
			const tableName = table.tableName.toLowerCase();
			const tableComment = table.tableComment?.toLowerCase() || '';
			return tableName.includes(keyword) || tableComment.includes(keyword);
		});
	}
	
	const datasourceMap = new Map();
	
	// 将表添加到对应的数据源下
	filteredTableData.forEach((table: any) => {
		const dsName = table.dsName || 'master';
		
		if (!datasourceMap.has(dsName)) {
			datasourceMap.set(dsName, {
				id: `ds_${dsName}`,
				label: dsName === 'master' ? '默认数据源(master)' : dsName,
				type: 'datasource',
				children: []
			});
		}
		
		const tableNode = {
			id: `table_${table.tableId}`,
			label: `${table.tableName}${table.tableComment ? ` (${table.tableComment})` : ''}`,
			type: 'table',
			tableData: table,
			fieldCount: 0 // 字段数量，后续可以通过API获取
		};
		
		datasourceMap.get(dsName).children.push(tableNode);
	});
	
	// 如果选择了特定数据源，则只显示表，不显示数据源节点
	if (selectedDatasource.value) {
		const selectedDs = datasourceMap.get(selectedDatasource.value);
		treeData.value = selectedDs ? selectedDs.children : [];
	} else {
		treeData.value = Array.from(datasourceMap.values()).filter(ds => ds.children.length > 0);
	}
};

// 树节点点击事件
const handleNodeClick = (data: any) => {
	if (data.type === 'table') {
		selectedTable.value = data.tableData;
	}
};


// 更新字段数量显示
const updateFieldCount = (dsName: string, tableName: string, count: number) => {
	const datasource = treeData.value.find(ds => ds.label === dsName || ds.label === `默认数据源(${dsName})`);
	if (datasource) {
		const table = datasource.children.find((t: any) => t.tableData.tableName === tableName);
		if (table) {
			table.fieldCount = count;
		}
	}
};

// 处理表更新事件（从子组件传来）
const handleTableUpdated = (table: any) => {
	// 更新原始数据中的对应表信息
	const tableIndex = originalTableData.value.findIndex(t => t.tableId === table.tableId);
	if (tableIndex !== -1) {
		originalTableData.value[tableIndex].virtualComment = table.virtualComment;
	}
};

// 删除选中的表
const handleDeleteSelected = async () => {
	if (!selectedTable.value) return;
	
	try {
		await useMessageBox().confirm('此操作将永久删除选中的数据表，是否继续？');
		await delObjs([selectedTable.value.tableId]);
		useMessage().success('删除成功');
		selectedTable.value = null;
		await buildTreeData(); // 重新构建树数据
	} catch (err: any) {
		if (err !== 'cancel') {
			useMessage().error(err.msg || '删除失败');
		}
	}
};

// 同步数据表
const handleSync = async () => {
	// 验证是否选择了数据源
	if (!selectedDatasource.value) {
		useMessage().warning('请先选择要同步的数据源');
		return;
	}

	try {
		state.loading = true;
		await syncObj(selectedDatasource.value);
		await buildTreeData();
		useMessage().success('数据表同步成功');
	} catch (err: any) {
		useMessage().error(err.msg || '数据表同步失败');
	} finally {
		state.loading = false;
	}
};

// 数据源选择变化处理
const handleDatasourceChange = () => {
	// 清空当前选中的表
	selectedTable.value = null;
	// 重新构建树数据
	updateTreeData();
};

// 搜索过滤
const filterTableData = () => {
	updateTreeData();
};


// 刷新数据
const refreshData = async () => {
	await buildTreeData();
	// 如果有选中的表，通知子组件刷新字段信息
	if (selectedTable.value && fieldDetailRef.value) {
		await fieldDetailRef.value.refreshFieldList();
	}
};


// 页面加载时初始化数据
onMounted(async () => {
	const route = useRoute();
	await loadDatasourceList();

	// 如果 URL 带有数据源参数，则自动选中
	const dsNameFromQuery = route.query.dsName as string;
	if (dsNameFromQuery && datasourceList.value.includes(dsNameFromQuery)) {
		selectedDatasource.value = dsNameFromQuery;
	}

	await buildTreeData();
});

// 暴露方法给父组件
defineExpose({
	refreshData,
});
</script>

