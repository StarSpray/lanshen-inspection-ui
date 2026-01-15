<template>
	<el-dialog title="版本历史" v-model="visible" width="80%" draggable>
		<div class="mb-4">
			<el-tag type="info">当前模板：{{ currentTemplate.name }}</el-tag>
			<el-tag type="success" class="ml-2">当前版本：v{{ currentTemplate.version }}</el-tag>
		</div>

		<el-table
			:data="historyList"
			v-loading="loading"
			border
			row-key="version"
			style="width: 100%"
			:cell-style="tableStyle?.cellStyle"
			:header-cell-style="tableStyle?.headerCellStyle"
		>
			<el-table-column type="index" label="序号" width="60" />
			<el-table-column prop="version" label="版本号" width="100" align="center">
				<template #default="scope">
					<el-tag type="primary">v{{ scope.row.version }}</el-tag>
				</template>
			</el-table-column>
			<el-table-column prop="changeType" label="变更类型" width="120" align="center">
				<template #default="scope">
					<el-tag v-if="scope.row.changeType === 'CREATE'" type="success">新建</el-tag>
					<el-tag v-else-if="scope.row.changeType === 'UPDATE'" type="primary">更新</el-tag>
					<el-tag v-else type="warning">回滚</el-tag>
				</template>
			</el-table-column>
			<el-table-column prop="changeDescription" label="变更说明" show-overflow-tooltip />
			<el-table-column prop="createBy" label="变更人" width="120" />
			<el-table-column prop="createTime" label="变更时间" width="160" />
			<el-table-column label="操作" width="240" align="center">
				<template #default="scope">
					<el-button link type="primary" icon="Sort" @click="openDiff(scope.row)"> 版本对比 </el-button>
					<el-button
						link
						type="warning"
						icon="RefreshLeft"
						@click="handleRollback(scope.row)"
						:disabled="scope.row.version === currentTemplate.version"
					>
						回滚
					</el-button>
				</template>
			</el-table-column>
		</el-table>

		<!-- 版本对比组件 -->
		<DiffDialog ref="diffDialogRef" :current-template="currentTemplate" :history-list="historyList" />
	</el-dialog>
</template>

<script setup lang="ts" name="AiPromptTemplateHistory">
import { useMessage, useMessageBox } from '/@/hooks/message';
import { fetchHistory, rollback } from '/@/api/knowledge/aiPromptTemplate';
import { useTable } from '/@/hooks/table';
import DiffDialog from './diff.vue';

// 定义变量
const visible = ref(false);
const loading = ref(false);
const historyList = ref([]) as any;
const currentTemplate = ref({}) as any;
const diffDialogRef = ref();

// 获取表格样式
const { tableStyle } = useTable({});

// 打开对话框
const openDialog = (row: any) => {
	visible.value = true;
	currentTemplate.value = row;
	loadHistory(row.code);
};

// 加载历史
const loadHistory = async (code: string) => {
	loading.value = true;
	try {
		const { data } = await fetchHistory(code);
		historyList.value = data || [];
	} catch (err: any) {
		useMessage().error(err.msg || '加载历史失败');
	} finally {
		loading.value = false;
	}
};

// 打开版本对比
const openDiff = (row: any) => {
	diffDialogRef.value.openDialog(row.version);
};

// 回滚
const handleRollback = async (row: any) => {
	try {
		await useMessageBox().confirm(`确认回滚到版本 v${row.version}？`);
		const changeDescription = await useMessageBox().prompt('请输入回滚说明');

		await rollback({
			templateId: currentTemplate.value.id,
			targetVersion: row.version,
			changeDescription: changeDescription || `回滚到版本 v${row.version}`,
		});

		useMessage().success('回滚成功');
		visible.value = false;
	} catch (err: any) {
		if (err !== 'cancel') {
			useMessage().error(err.msg || '回滚失败');
		}
	}
};

// 暴露方法
defineExpose({
	openDialog,
});
</script>
