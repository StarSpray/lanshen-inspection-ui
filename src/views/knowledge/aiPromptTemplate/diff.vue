<template>
	<el-dialog title="版本对比" v-model="visible" width="90%" draggable>
		<el-row :gutter="20" class="mb-4">
			<el-col :span="12">
				<el-select v-model="leftVersion" placeholder="选择旧版本" style="width: 100%">
					<el-option
						v-for="item in props.historyList"
						:key="item.version"
						:label="`版本 v${item.version} - ${item.createTime}`"
						:value="item.version"
					/>
				</el-select>
			</el-col>
			<el-col :span="12">
				<el-select v-model="rightVersion" placeholder="选择新版本" style="width: 100%">
					<el-option
						label="当前版本"
						:value="props.currentTemplate.version"
					/>
					<el-option
						v-for="item in props.historyList"
						:key="item.version"
						:label="`版本 v${item.version} - ${item.createTime}`"
						:value="item.version"
					/>
				</el-select>
			</el-col>
		</el-row>

		<!-- Diff 对比视图 -->
		<Diff
			:prev="leftContent"
			:current="rightContent"
			:folding="false"
			language="plaintext"
			mode="split"
			:virtual-scroll="{ height: 500 }"
		/>

		<!-- 统计信息 -->
		<div class="mt-4 diff-stats">
			<el-tag type="info">左侧：版本 v{{ leftVersion }}</el-tag>
			<el-tag type="success" class="ml-2">右侧：版本 v{{ rightVersion }}</el-tag>
		</div>
	</el-dialog>
</template>

<script setup lang="ts" name="AiPromptTemplateDiff">
import { Diff } from 'vue-diff';
import 'vue-diff/dist/index.css';

const props = defineProps<{
	historyList: any[];
	currentTemplate: any;
}>();

// 定义变量
const visible = ref(false);
const leftVersion = ref<number>();
const rightVersion = ref<number>();

// 根据选择的版本获取内容
const leftContent = computed(() => {
	const item = props.historyList.find((h) => h.version === leftVersion.value);
	return item?.content || '';
});

const rightContent = computed(() => {
	// 如果是当前版本，从 currentTemplate 获取
	if (rightVersion.value === props.currentTemplate.version) {
		return props.currentTemplate.content || '';
	}
	// 否则从历史列表获取
	const item = props.historyList.find((h) => h.version === rightVersion.value);
	return item?.content || '';
});

// 打开对话框
const openDialog = (oldVersion?: number) => {
	// 默认对比：选中版本 vs 当前版本
	leftVersion.value = oldVersion || props.historyList[0]?.version;
	rightVersion.value = props.currentTemplate.version;
	visible.value = true;
};

// 暴露方法
defineExpose({
	openDialog,
});
</script>

<style scoped>
.diff-stats {
	display: flex;
	align-items: center;
}
</style>
