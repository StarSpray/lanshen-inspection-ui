<template>
	<!-- 右侧字段详情 -->
	<div class="flex flex-col flex-1 bg-white dark:bg-gray-900">
		<!-- 右侧标题栏 -->
		<div class="px-5 py-4 border-b border-gray-200 dark:border-gray-600">
			<div class="flex items-center justify-between">
				<div class="flex items-center">
					<el-icon class="mr-2" v-if="selectedTable">
						<Grid />
					</el-icon>
					<el-icon class="mr-2" v-else>
						<Document />
					</el-icon>
					<h3 v-if="selectedTable" class="m-0 text-lg font-bold text-gray-900 dark:text-white">
						{{ selectedTable.tableName }}
						<span class="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">字段信息</span>
					</h3>
					<h3 v-else class="m-0 text-lg font-medium text-gray-500 dark:text-gray-400">
						请选择数据表查看字段信息
					</h3>
				</div>
				<div class="flex gap-2" v-if="selectedTable">
					<el-button 
						size="small" 
						icon="Refresh" 
						@click="handleSyncFields" 
						:loading="syncLoading"
						type="info"
					>
						同步字段
					</el-button>
					<el-button 
						size="small" 
						icon="Connection" 
						type="success" 
						@click="handleAssessFields" 
						:loading="assessLoading"
					>
						评估字段
					</el-button>
				</div>
			</div>
		</div>
		
		<!-- 右侧内容区域 -->
		<div class="flex-1 overflow-auto" v-if="selectedTable">
			<!-- 表基本信息卡片 -->
			<div class="p-5">
				<div class="p-5 mb-6 border border-gray-200 rounded-lg dark:border-gray-600">
					<div class="flex items-center mb-4">
						<el-icon class="mr-2">
							<InfoFilled />
						</el-icon>
						<h4 class="m-0 text-base font-semibold text-gray-900 dark:text-white">表基本信息</h4>
					</div>
					<el-row :gutter="24">
						<el-col :span="12" :xs="24">
							<div class="mb-3">
								<label class="block mb-1 text-sm font-medium text-gray-600 dark:text-gray-300">数据源</label>
								<div class="px-3 py-2 text-gray-900 border rounded dark:text-white">
									{{ selectedTable.dsName }}
								</div>
							</div>
						</el-col>
						<el-col :span="12" :xs="24">
							<div class="mb-3">
								<label class="block mb-1 text-sm font-medium text-gray-600 dark:text-gray-300">表名称</label>
								<div class="px-3 py-2 text-gray-900 border rounded dark:text-white">
									{{ selectedTable.tableName }}
								</div>
							</div>
						</el-col>
						<el-col :span="24">
							<div class="mb-3">
								<label class="block mb-1 text-sm font-medium text-gray-600 dark:text-gray-300">物理注释</label>
								<div class="px-3 py-2 bg-white dark:bg-gray-800 rounded border text-gray-900 dark:text-white min-h-[40px]">
									{{ selectedTable.tableComment || '暂无' }}
								</div>
							</div>
						</el-col>
						<el-col :span="24">
							<div class="mb-3">
								逻辑注释<tip content="非常重要在多个数据表之间，请输入清晰的描述信息，方便大模型自动区分"/>
								<el-input
									v-model="selectedTable.virtualComment"
									placeholder="请输入逻辑注释"
									type="textarea"
									:rows="2"
									@blur="handleTableVirtualCommentUpdate"
									clearable
								/>
							</div>
						</el-col>
					</el-row>
				</div>

				<!-- 字段列表区域 -->
				<div class="border border-gray-200 rounded-lg dark:border-gray-600" v-loading="fieldLoading">
					<div class="px-5 py-3 border-b border-gray-200 dark:border-gray-600">
						<div class="flex items-center justify-between">
							<div class="flex items-center">
								<el-icon class="mr-2">
									<List />
								</el-icon>
								<h4 class="m-0 text-base font-semibold text-gray-900 dark:text-white">
									字段列表
									<el-badge :value="fieldList.length" class="ml-2" type="primary" />
								</h4>
							</div>
							<div class="text-sm text-gray-500 dark:text-gray-400">
								共 {{ fieldList.length }} 个字段
							</div>
						</div>
					</div>
					<div class="p-0">
						<el-table
							:data="fieldList"
							:cell-style="tableStyle.cellStyle"
							:header-cell-style="tableStyle.headerCellStyle"
							class="w-full"
							max-height="500"
							stripe
						>
							<el-table-column label="主键" prop="primaryPk" width="80" align="center">
								<template #default="{ row }">
									<el-icon v-if="row.primaryPk === '1'" color="#409EFF" size="18">
										<Key />
									</el-icon>
									<span v-else class="text-gray-300">-</span>
								</template>
							</el-table-column>
							<el-table-column label="字段名称" prop="fieldName" width="150" show-overflow-tooltip>
								<template #default="{ row }">
									<div class="font-mono text-sm">{{ row.fieldName }}</div>
								</template>
							</el-table-column>
							<el-table-column label="字段类型" prop="fieldType" width="120" show-overflow-tooltip>
								<template #default="{ row }">
									<el-tag size="small" type="info">{{ row.fieldType }}</el-tag>
								</template>
							</el-table-column>
							<el-table-column label="字段备注" prop="fieldComment" show-overflow-tooltip>
								<template #default="{ row }">
									<span class="text-gray-600 dark:text-gray-300">{{ row.fieldComment || '-' }}</span>
								</template>
							</el-table-column>
							<el-table-column label="虚拟备注" prop="virtualComment" show-overflow-tooltip>
								<template #default="{ row }">
									<el-input 
										v-model="row.virtualComment" 
										placeholder="请输入虚拟备注"
										@blur="handleFieldUpdate(row)"
										@change="handleFieldUpdate(row)"
										size="small"
										clearable
									/>
								</template>
							</el-table-column>
							<el-table-column label="修正状态" width="100" prop="modifyStatus" align="center">
								<template #default="{ row }">
									<dict-tag :options="yes_no_type" :value="row.modifyStatus"></dict-tag>
								</template>
							</el-table-column>
						</el-table>
					</div>
				</div>
			</div>
		</div>
		
		<!-- 空状态显示 -->
		<div class="flex items-center justify-center flex-1 p-4 overflow-auto" v-else>
			<div class="text-center">
				<el-icon class="mb-4 text-6xl text-gray-400">
					<DocumentCopy />
				</el-icon>
				<h3 class="mb-2 text-lg font-medium text-gray-500 dark:text-gray-400">未选择数据表</h3>
				<p class="mb-4 text-gray-400 dark:text-gray-500">请从左侧数据源树中选择一个数据表来查看字段信息</p>
				<el-button type="primary" @click="$emit('sync')" v-if="showSyncButton">
					开始同步数据表
				</el-button>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="TableFieldDetailPanel">
import { fetchByTableId, syncByTableId, batchUpdateObj, assessByTableId } from '/@/api/knowledge/aiDataField';
import { putObj } from '/@/api/knowledge/aiDataTable';
import { useMessage } from '/@/hooks/message';
import { useDict } from '/@/hooks/dict';
import { ElMessage } from 'element-plus';
import { onBeforeUnmount } from 'vue';
import { 
	Key, 
	Grid, 
	Document, 
	InfoFilled, 
	List, 
	DocumentCopy
} from '@element-plus/icons-vue';

// 定义 Props
interface Props {
	selectedTable?: any;
	tableStyle: any;
	showSyncButton?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	selectedTable: null,
	showSyncButton: false
});

// 定义 Emits
const emit = defineEmits<{
	sync: [];
	tableUpdated: [table: any];
	fieldCountUpdated: [dsName: string, tableName: string, count: number];
}>();

// 响应式数据
const fieldList = ref<any[]>([]);
const fieldLoading = ref(false);
const syncLoading = ref(false);
const assessLoading = ref(false);

// 字典
const { yes_no_type } = useDict('yes_no_type');

// 防抖字典，用于存储每个字段的防抖计时器
const fieldUpdateTimers = ref<{ [key: string]: number }>({});

// 监听选中表的变化
watch(() => props.selectedTable, async (newTable) => {
	if (newTable) {
		await loadFieldList(newTable.dsName, newTable.tableName);
	} else {
		fieldList.value = [];
	}
}, { immediate: true });

// 加载字段列表
const loadFieldList = async (dsName: string, tableName: string) => {
	try {
		fieldLoading.value = true;
		const response = await fetchByTableId(dsName, tableName);
		fieldList.value = response.data || [];
		
		// 通知父组件更新字段数量
		emit('fieldCountUpdated', dsName, tableName, fieldList.value.length);
	} catch (err: any) {
		useMessage().error(err.msg || '获取字段列表失败');
		fieldList.value = [];
	} finally {
		fieldLoading.value = false;
	}
};

// 同步字段
const handleSyncFields = async () => {
	if (!props.selectedTable) return;
	
	try {
		syncLoading.value = true;
		await syncByTableId(props.selectedTable.dsName, props.selectedTable.tableName);
		await loadFieldList(props.selectedTable.dsName, props.selectedTable.tableName);
		useMessage().success('字段同步成功');
	} catch (err: any) {
		useMessage().error(err.msg || '字段同步失败');
	} finally {
		syncLoading.value = false;
	}
};

// 评估字段
const handleAssessFields = async () => {
	if (!props.selectedTable) return;
	
	try {
		assessLoading.value = true;
		await assessByTableId(props.selectedTable.dsName, props.selectedTable.tableName);
		useMessage().success('字段评估已开始，请稍后刷新查看结果');
		// 延迟刷新字段列表
		setTimeout(() => {
			loadFieldList(props.selectedTable.dsName, props.selectedTable.tableName);
		}, 2000);
	} catch (err: any) {
		useMessage().error(err.msg || '字段评估失败');
	} finally {
		assessLoading.value = false;
	}
};

// 字段更新 - 添加防抖和用户反馈
const handleFieldUpdate = async (field: any) => {
	const fieldKey = `${field.dsName}_${field.tableName}_${field.fieldName}`;
	
	// 清除之前的计时器
	if (fieldUpdateTimers.value[fieldKey]) {
		clearTimeout(fieldUpdateTimers.value[fieldKey]);
	}
	
	// 设置新的防抖计时器（500ms）
	fieldUpdateTimers.value[fieldKey] = setTimeout(async () => {
		try {
			await batchUpdateObj([field]);
			// 显示简短的保存成功提示
			ElMessage({
				message: '字段已保存',
				type: 'success',
				duration: 1500,
				showClose: false,
				grouping: true
			});
		} catch (err: any) {
			useMessage().error(err.msg || '字段更新失败');
			// 恢复原值 - 重新获取字段列表
			await loadFieldList(props.selectedTable.dsName, props.selectedTable.tableName);
		} finally {
			// 清理计时器
			delete fieldUpdateTimers.value[fieldKey];
		}
	}, 500);
};

// 表逻辑注释更新
const handleTableVirtualCommentUpdate = async () => {
	if (!props.selectedTable) return;
	
	try {
		await putObj(props.selectedTable);
		// 通知父组件表已更新
		emit('tableUpdated', props.selectedTable);
		useMessage().success('逻辑注释更新成功');
	} catch (err: any) {
		useMessage().error(err.msg || '逻辑注释更新失败');
	}
};

// 刷新字段列表
const refreshFieldList = async () => {
	if (props.selectedTable) {
		await loadFieldList(props.selectedTable.dsName, props.selectedTable.tableName);
	}
};

// 组件卸载时清理所有防抖计时器
onBeforeUnmount(() => {
	Object.values(fieldUpdateTimers.value).forEach(timer => {
		if (timer) clearTimeout(timer);
	});
	fieldUpdateTimers.value = {};
});

// 暴露方法给父组件
defineExpose({
	refreshFieldList,
	loadFieldList
});
</script>
