<template>
	<el-dialog
		v-model="state.isShowDialog"
		:title="dialogTitle"
		:close-on-click-modal="false"
		width="80%"
		draggable
		:destroy-on-close="true"
	>
		<div class="h-[600px]">
			<!-- 主内容区域：左右分栏 -->
			<div class="flex h-full overflow-hidden border border-gray-200 rounded shadow-sm dark:border-gray-600">
				<!-- 左侧面板：数据表树 -->
				<div class="w-[300px] min-w-[250px] border-r border-gray-200 dark:border-gray-600 flex flex-col bg-white dark:bg-gray-900">
					<!-- 左侧标题栏 -->
					<div class="px-4 py-3 border-b border-gray-200 dark:border-gray-600">
						<h4 class="flex items-center m-0 text-base font-bold text-gray-900 dark:text-white">
							<el-icon class="mr-2">
								<Coin />
							</el-icon>
							数据表列表
						</h4>
					</div>
					
					<!-- 数据表列表 -->
					<div class="flex-1 p-4 overflow-auto">
						<div v-if="tableList.length === 0" class="py-8 text-center text-gray-500 dark:text-gray-400">
							<el-icon class="mb-2 text-4xl text-gray-400">
								<FolderOpened />
							</el-icon>
							<p>暂无数据表</p>
						</div>
						<div v-else class="space-y-2">
							<div
								v-for="table in tableList"
								:key="`${table.dsName}_${table.tableName}`"
								:class="[
									'p-3 rounded cursor-pointer transition-colors border',
									selectedTable?.dsName === table.dsName && selectedTable?.tableName === table.tableName
										? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
										: 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
								]"
								@click="handleTableSelect(table)"
							>
								<div class="flex items-center">
									<el-icon class="mr-2">
										<Files />
									</el-icon>
									<div class="flex-1 overflow-hidden">
										<div class="text-sm font-medium text-gray-900 truncate dark:text-white">
											{{ table.tableName }}
										</div>
										<div class="text-xs text-gray-500 truncate dark:text-gray-400">
											{{ table.dsName }}
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- 右侧字段详情组件 -->
				<TableFieldDetailPanel 
					:selected-table="selectedTable"
					:table-style="tableStyle"
					@table-updated="handleTableUpdated"
					@field-count-updated="updateFieldCount"
					ref="fieldDetailRef"
					class="flex-1"
				/>
			</div>
		</div>
		
		<template #footer>
			<div class="flex justify-end">
				<el-button @click="closeDialog">关闭</el-button>
			</div>
		</template>
	</el-dialog>
</template>

<script setup lang="ts" name="FieldDialog">
import { reactive, ref, computed } from 'vue';
import { fetchList } from '/@/api/knowledge/aiDataTable';
import { useMessage } from '/@/hooks/message';
import { 
	Coin, 
	Files, 
	FolderOpened
} from '@element-plus/icons-vue';
import TableFieldDetailPanel from './tableFieldDetail.vue';

// 组件状态
const state = reactive({
	isShowDialog: false,
});

// 响应式数据
const dsName = ref<string>('');
const tableNames = ref<string[]>([]);
const tableList = ref<any[]>([]);
const selectedTable = ref<any>(null);
const fieldDetailRef = ref();

// 计算对话框标题
const dialogTitle = computed(() => {
	return `字段管理 - ${dsName.value || '未选择数据源'}`;
});

// 表格样式配置
const tableStyle = {
	cellStyle: {
		paddingTop: '8px',
		paddingBottom: '8px'
	},
	headerCellStyle: {
		backgroundColor: 'var(--el-fill-color-light)',
		fontWeight: 'bold'
	}
};

// 打开对话框
const openDialog = async (dataSource: string, tableNameList: string[] = [], autoSelectFirst = true) => {
	try {
		dsName.value = dataSource;
		tableNames.value = tableNameList;
		
		// 获取数据表列表
		await loadTableList();
		
		// 如果只有一个表且需要自动选择，则自动选中
		if (autoSelectFirst && tableList.value.length === 1) {
			handleTableSelect(tableList.value[0]);
		}
		
		state.isShowDialog = true;
	} catch (err: any) {
		useMessage().error(err.msg || '获取数据表列表失败');
	}
};

// 加载数据表列表
const loadTableList = async () => {
	try {
		const queryForm: any = {
			dsName: dsName.value
		};
		
		// 如果指定了表名列表，则按表名过滤
		if (tableNames.value.length > 0) {
			queryForm.tableName = tableNames.value.join(',');
		}
		
		const response = await fetchList(queryForm);
		tableList.value = response.data?.records || [];
	} catch (err: any) {
		useMessage().error(err.msg || '获取数据表列表失败');
		tableList.value = [];
	}
};

// 选择数据表
const handleTableSelect = (table: any) => {
	selectedTable.value = table;
};

// 表更新处理
const handleTableUpdated = (table: any) => {
	// 更新本地表信息
	const index = tableList.value.findIndex(t => 
		t.dsName === table.dsName && t.tableName === table.tableName
	);
	if (index !== -1) {
		tableList.value[index] = { ...tableList.value[index], ...table };
	}
};

// 字段数量更新处理
const updateFieldCount = (dsName: string, tableName: string, count: number) => {
	const table = tableList.value.find(t => 
		t.dsName === dsName && t.tableName === tableName
	);
	if (table) {
		table.fieldCount = count;
	}
};

// 关闭对话框
const closeDialog = () => {
	state.isShowDialog = false;
	selectedTable.value = null;
	tableList.value = [];
	dsName.value = '';
	tableNames.value = [];
};

// 暴露方法给父组件
defineExpose({
	openDialog
});
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
	padding: 0 !important;
}
</style>
