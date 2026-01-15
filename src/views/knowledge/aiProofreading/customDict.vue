<template>
	<div class="layout-padding">
		<div class="layout-padding-auto layout-padding-view">
			<!-- Tab 选项卡 -->
			<el-tabs v-model="activeTab" class="mb-4" @tab-click="handleTabChange">
				<el-tab-pane label="敏感词库" name="sensitive">
					<!-- 敏感词搜索表单 -->
					<el-row class="ml10" v-show="showSearch">
						<el-form :inline="true" :model="sensitiveQueryForm" @keyup.enter="getSensitiveDataList" ref="sensitiveQueryRef">
							<el-form-item label="敏感词" prop="sensitiveWord">
								<el-input v-model="sensitiveQueryForm.sensitiveWord" placeholder="请输入敏感词关键词" clearable style="max-width: 180px" />
							</el-form-item>
							<el-form-item label="类型" prop="sensitiveType">
								<el-select v-model="sensitiveQueryForm.sensitiveType" placeholder="请选择类型" clearable style="max-width: 150px">
									<el-option label="全部类型" value="" />
									<el-option label="黑名单" value="0" />
									<el-option label="白名单" value="1" />
								</el-select>
							</el-form-item>
							<el-form-item>
								<el-button @click="getSensitiveDataList" icon="search" type="primary">查询</el-button>
								<el-button @click="resetSensitiveQuery" icon="Refresh">重置</el-button>
							</el-form-item>
						</el-form>
					</el-row>

					<!-- 敏感词工具栏 -->
					<el-row>
						<div class="mb8" style="width: 100%">
							<el-button @click="handleSensitiveAdd" class="ml10" icon="Plus" type="primary">新增</el-button>
							<el-button @click="handleSensitiveTest" class="ml10" icon="View" plain type="primary">测试</el-button>
							<el-button @click="handleSensitiveRefresh" class="ml10" icon="Refresh">刷新</el-button>
							<el-button @click="handleSensitiveBatchDelete" class="ml10" icon="Delete" plain type="primary" :disabled="!sensitiveSelectionList.length">
								删除
							</el-button>
							<right-toolbar
								:export="'sys_sensitive_word_export'"
								@exportExcel="exportSensitiveExcel"
								@queryTable="getSensitiveDataList"
								class="ml10"
								style="float: right; margin-right: 20px"
								v-model:showSearch="showSearch"
							></right-toolbar>
						</div>
					</el-row>

					<!-- 敏感词数据表格 -->
					<el-table
						:data="sensitiveState.dataList"
						v-loading="sensitiveState.loading"
						border
						style="width: 100%"
						row-key="sensitiveId"
						@selection-change="handleSensitiveSelectionChange"
						:cell-style="tableStyle?.cellStyle"
						:header-cell-style="tableStyle?.headerCellStyle"
					>
						<el-table-column type="selection" width="55" align="center" />
						<el-table-column label="序号" type="index" width="60" align="center" />
						<el-table-column label="敏感词" prop="sensitiveWord" min-width="200" show-overflow-tooltip />
						<el-table-column label="类型" prop="sensitiveType" width="100" align="center">
							<template #default="scope">
								<el-tag :type="scope.row.sensitiveType === '1' ? 'success' : 'danger'">
									{{ scope.row.sensitiveType === '1' ? '白名单' : '黑名单' }}
								</el-tag>
							</template>
						</el-table-column>
						<el-table-column label="备注" prop="remark" min-width="150" show-overflow-tooltip />
						<el-table-column label="创建时间" prop="createTime" width="160" show-overflow-tooltip>
							<template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
						</el-table-column>
						<el-table-column label="操作" width="150" fixed="right" align="center">
							<template #default="scope">
								<el-button icon="Edit" @click="handleSensitiveEdit(scope.row)" text type="primary">编辑</el-button>
								<el-button icon="Delete" @click="handleSensitiveDelete(scope.row)" text type="danger">删除</el-button>
							</template>
						</el-table-column>
					</el-table>

					<!-- 敏感词分页 -->
					<pagination
						@current-change="sensitiveCurrentChangeHandle"
						@size-change="sensitiveSizeChangeHandle"
						v-bind="sensitiveState.pagination"
					/>
				</el-tab-pane>

				<el-tab-pane label="领导人信息" name="leader">
					<!-- 领导人工具栏 -->
					<el-row>
						<div class="mb8" style="width: 100%">
							<el-button @click="handleLeaderAdd" class="ml10" icon="Plus" type="primary">新增</el-button>
							<el-button @click="handleLeaderRefresh" class="ml10" icon="Refresh">刷新</el-button>
							<el-button @click="handleLeaderBatchDelete" class="ml10" icon="Delete" plain type="primary" :disabled="!leaderSelectionList.length">
								删除
							</el-button>
							<right-toolbar
								:export="'sys_leader_export'"
								@exportExcel="exportLeaderExcel"
								@queryTable="getLeaderDataList"
								class="ml10"
								style="float: right; margin-right: 20px"
								v-model:showSearch="showSearch"
							></right-toolbar>
						</div>
					</el-row>

					<!-- 领导人数据表格 -->
					<el-table
						:data="leaderState.dataList"
						v-loading="leaderState.loading"
						border
						style="width: 100%"
						row-key="id"
						@selection-change="handleLeaderSelectionChange"
						:cell-style="tableStyle?.cellStyle"
						:header-cell-style="tableStyle?.headerCellStyle"
					>
						<el-table-column type="selection" width="55" align="center" />
						<el-table-column label="序号" type="index" width="60" align="center" />
						<el-table-column label="姓名" prop="name" min-width="120" show-overflow-tooltip />
						<el-table-column label="职务" prop="leaderPosition" min-width="200" show-overflow-tooltip />
						<el-table-column label="排序" prop="leaderSort" width="100" align="center">
							<template #default="scope">
								<el-tag>{{ scope.row.leaderSort ?? '--' }}</el-tag>
							</template>
						</el-table-column>
						<el-table-column label="创建时间" prop="createTime" width="160" show-overflow-tooltip>
							<template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
						</el-table-column>
						<el-table-column label="操作" width="150" fixed="right" align="center">
							<template #default="scope">
								<el-button icon="Edit" @click="handleLeaderEdit(scope.row)" text type="primary">编辑</el-button>
								<el-button icon="Delete" @click="handleLeaderDelete(scope.row)" text type="danger">删除</el-button>
							</template>
						</el-table-column>
					</el-table>

					<!-- 领导人分页 -->
					<pagination @current-change="leaderCurrentChangeHandle" @size-change="leaderSizeChangeHandle" v-bind="leaderState.pagination" />
				</el-tab-pane>
			</el-tabs>

			<!-- 敏感词新增/编辑弹窗 -->
			<el-dialog
				v-model="sensitiveFormDialogVisible"
				:title="sensitiveFormMode === 'edit' ? '编辑敏感词' : '新增敏感词'"
				width="600px"
				:close-on-click-modal="false"
			>
				<el-form :model="sensitiveFormData" :rules="sensitiveFormRules" ref="sensitiveFormRef" label-width="100px">
					<el-form-item label="敏感词内容" prop="sensitiveWord">
						<el-input v-model="sensitiveFormData.sensitiveWord" type="textarea" :rows="4" placeholder="一行一个敏感词，批量新增请换行输入" />
						<div class="mt-1 text-xs text-slate-400">支持批量添加，将自动忽略空白行</div>
					</el-form-item>
					<el-form-item label="词库类型" prop="sensitiveType">
						<el-select v-model="sensitiveFormData.sensitiveType" placeholder="请选择类型" style="width: 100%">
							<el-option label="黑名单" value="0" />
							<el-option label="白名单" value="1" />
						</el-select>
					</el-form-item>
					<el-form-item label="备注" prop="remark">
						<el-input v-model="sensitiveFormData.remark" placeholder="备注信息（可选）" />
					</el-form-item>
				</el-form>
				<template #footer>
					<el-button @click="sensitiveFormDialogVisible = false">取消</el-button>
					<el-button type="primary" @click="handleSensitiveSubmit" :loading="sensitiveSubmitLoading">
						{{ sensitiveFormMode === 'edit' ? '保存修改' : '新增词条' }}
					</el-button>
				</template>
			</el-dialog>

			<!-- 敏感词测试弹窗 -->
			<el-dialog v-model="sensitiveTestDialogVisible" title="测试敏感词" width="600px" :close-on-click-modal="false">
				<p class="mb-4 text-sm text-slate-600 dark:text-slate-400">输入敏感词或文本内容，系统将调用敏感词接口实时匹配。</p>
				<el-form>
					<el-form-item label="敏感词内容">
						<el-input
							v-model="sensitiveTestInput"
							type="textarea"
							:rows="3"
							placeholder="请输入要检测的敏感词内容"
							:disabled="sensitiveTestLoading"
						/>
					</el-form-item>
				</el-form>
				<div class="mt-4">
					<div v-if="sensitiveTestError" class="mb-2 text-sm text-red-500">{{ sensitiveTestError }}</div>
					<div v-else>
						<p class="mb-2 text-sm font-medium" :class="sensitiveTestResult.length ? 'text-green-600' : 'text-slate-400'">
							{{ sensitiveTestResult.length ? `匹配到 ${sensitiveTestResult.length} 条敏感词` : '暂无匹配结果，点击「立即测试」获取最新结果' }}
						</p>
						<ul v-if="sensitiveTestResult.length" class="space-y-1 text-sm list-disc list-inside text-slate-600 dark:text-slate-400">
							<li v-for="word in sensitiveTestResult" :key="word">{{ word }}</li>
						</ul>
						<p v-else class="text-sm text-slate-400">等待检测...</p>
					</div>
				</div>
				<template #footer>
					<el-button @click="sensitiveTestDialogVisible = false" :disabled="sensitiveTestLoading">取消</el-button>
					<el-button type="primary" @click="handleSensitiveTestSubmit" :loading="sensitiveTestLoading">
						{{ sensitiveTestLoading ? '检测中...' : '立即测试' }}
					</el-button>
				</template>
			</el-dialog>

			<!-- 敏感词删除确认弹窗 -->
			<el-dialog v-model="sensitiveDeleteDialogVisible" title="删除确认" width="400px" :close-on-click-modal="false">
				<div v-if="sensitiveDeletePreview.preview.length" class="mb-4">
					<p class="mb-2 text-sm font-medium">即将删除以下敏感词：</p>
					<ul class="space-y-1 text-sm list-disc list-inside text-slate-600 dark:text-slate-400">
						<li v-for="word in sensitiveDeletePreview.preview" :key="word">{{ word }}</li>
					</ul>
					<p v-if="sensitiveDeletePreview.extraCount > 0" class="mt-2 text-sm text-slate-400">另含 {{ sensitiveDeletePreview.extraCount }} 条词条</p>
				</div>
				<p class="text-sm text-red-500">删除后不可恢复，是否确认？</p>
				<template #footer>
					<el-button @click="sensitiveDeleteDialogVisible = false" :disabled="sensitiveDeleteLoading">取消</el-button>
					<el-button type="danger" @click="confirmSensitiveDelete" :loading="sensitiveDeleteLoading">
						{{ sensitiveDeleteLoading ? '删除中...' : '确认删除' }}
					</el-button>
				</template>
			</el-dialog>

			<!-- 领导人新增/编辑弹窗 -->
			<el-dialog
				v-model="leaderFormDialogVisible"
				:title="leaderFormMode === 'edit' ? '编辑领导人' : '新增领导人'"
				width="600px"
				:close-on-click-modal="false"
			>
				<el-form :model="leaderFormData" :rules="leaderFormRules" ref="leaderFormRef" label-width="120px">
					<el-form-item label="姓名" prop="name">
						<el-input v-model="leaderFormData.name" placeholder="请输入姓名" />
					</el-form-item>
					<el-form-item label="职务" prop="leaderPosition">
						<el-input v-model="leaderFormData.leaderPosition" type="textarea" :rows="3" placeholder="多个职务请用逗号分隔，例如：市委书记,市长" />
						<div class="mt-1 text-xs text-slate-400">多个职务使用逗号分隔</div>
					</el-form-item>
					<el-form-item label="排序" prop="leaderSort">
						<el-input-number v-model="leaderFormData.leaderSort" :min="0" :step="1" placeholder="排序值（可选）" style="width: 100%" />
						<div class="mt-1 text-xs text-slate-400">数字越大，同时出现时排序越靠前</div>
					</el-form-item>
				</el-form>
				<template #footer>
					<el-button @click="leaderFormDialogVisible = false">取消</el-button>
					<el-button type="primary" @click="handleLeaderSubmit" :loading="leaderSubmitLoading">
						{{ leaderFormMode === 'edit' ? '保存修改' : '新增领导人' }}
					</el-button>
				</template>
			</el-dialog>

			<!-- 领导人删除确认弹窗 -->
			<el-dialog v-model="leaderDeleteDialogVisible" title="删除确认" width="400px" :close-on-click-modal="false">
				<p class="mb-2 text-sm font-medium">即将删除 {{ leaderDeletePreview.total }} 条领导人信息</p>
				<div v-if="leaderDeletePreview.preview.length" class="mb-4">
					<ul class="space-y-1 text-sm list-disc list-inside text-slate-600 dark:text-slate-400">
						<li v-for="name in leaderDeletePreview.preview" :key="name">{{ name }}</li>
					</ul>
					<p v-if="leaderDeletePreview.extraCount > 0" class="mt-2 text-sm text-slate-400">另含 {{ leaderDeletePreview.extraCount }} 条记录</p>
				</div>
				<p class="text-sm text-red-500">删除后不可恢复，是否确认？</p>
				<template #footer>
					<el-button @click="leaderDeleteDialogVisible = false" :disabled="leaderDeleteLoading">取消</el-button>
					<el-button type="danger" @click="confirmLeaderDelete" :loading="leaderDeleteLoading">
						{{ leaderDeleteLoading ? '删除中...' : '确认删除' }}
					</el-button>
				</template>
			</el-dialog>
		</div>
	</div>
</template>

<script lang="ts" setup name="customDict">
import { BasicTableProps, useTable } from '/@/hooks/table';
import {
	fetchSensitiveWordPage,
	createSensitiveWord,
	updateSensitiveWord,
	deleteSensitiveWord,
	matchSensitiveWord,
	fetchProofreadLeaderPage,
	createProofreadLeader,
	updateProofreadLeader,
	deleteProofreadLeader,
	type SensitiveWordApi as SensitiveWordNs,
	type AiProofreadingApi as AiProofreadingNs,
} from '/@/api/knowledge/aiProofreading';
import { useMessage } from '/@/hooks/message';

// Tab 状态
const activeTab = ref<'sensitive' | 'leader'>('sensitive');
const showSearch = ref(true);

// ==================== 敏感词相关 ====================
const sensitiveQueryRef = ref();
const sensitiveFormRef = ref();

// 敏感词表单相关
const sensitiveFormDialogVisible = ref(false);
const sensitiveFormMode = ref<'create' | 'edit'>('create');
const sensitiveFormData = reactive({
	sensitiveId: '',
	sensitiveWord: '',
	sensitiveType: '0',
	remark: '',
});
const sensitiveSubmitLoading = ref(false);
const sensitiveFormRules = {
	sensitiveWord: [{ required: true, message: '请输入敏感词内容', trigger: 'blur' }],
	sensitiveType: [{ required: true, message: '请选择词库类型', trigger: 'change' }],
};

// 敏感词测试相关
const sensitiveTestDialogVisible = ref(false);
const sensitiveTestInput = ref('');
const sensitiveTestLoading = ref(false);
const sensitiveTestResult = ref<string[]>([]);
const sensitiveTestError = ref('');

// 敏感词删除相关
const sensitiveDeleteDialogVisible = ref(false);
const sensitiveDeleteLoading = ref(false);
const sensitiveDeleteIds = ref<string[]>([]);

// 敏感词 Table hook
const sensitiveQueryForm = reactive({
	sensitiveWord: '',
	sensitiveType: '',
});

const sensitiveState: BasicTableProps = reactive<BasicTableProps>({
	queryForm: sensitiveQueryForm,
	pageList: fetchSensitiveWordPage,
});

const {
	getDataList: getSensitiveDataList,
	currentChangeHandle: sensitiveCurrentChangeHandle,
	sizeChangeHandle: sensitiveSizeChangeHandle,
	downBlobFile: sensitivDownBlobFile,
	tableStyle,
} = useTable(sensitiveState);

const sensitiveSelectionList = ref<any[]>([]);

// ==================== 领导人相关 ====================
const leaderFormRef = ref();

// 领导人表单相关
const leaderFormDialogVisible = ref(false);
const leaderFormMode = ref<'create' | 'edit'>('create');
const leaderFormData = reactive({
	id: '',
	name: '',
	leaderPosition: '',
	leaderSort: 10,
});
const leaderSubmitLoading = ref(false);
const leaderFormRules = {
	name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
	leaderPosition: [{ required: true, message: '请输入职务信息', trigger: 'blur' }],
};

// 领导人删除相关
const leaderDeleteDialogVisible = ref(false);
const leaderDeleteLoading = ref(false);
const leaderDeleteIds = ref<string[]>([]);

// 领导人 Table hook
const leaderState: BasicTableProps = reactive<BasicTableProps>({
	queryForm: {},
	pageList: fetchProofreadLeaderPage,
});

const {
	getDataList: getLeaderDataList,
	currentChangeHandle: leaderCurrentChangeHandle,
	sizeChangeHandle: leaderSizeChangeHandle,
	downBlobFile: leaderDownBlobFile,
} = useTable(leaderState);

const leaderSelectionList = ref<any[]>([]);

// ==================== 敏感词方法 ====================
const handleSensitiveSelectionChange = (selection: any[]) => {
	sensitiveSelectionList.value = selection;
};

const resetSensitiveQuery = () => {
	sensitiveQueryRef.value.resetFields();
	getSensitiveDataList();
};

const handleSensitiveRefresh = () => {
	getSensitiveDataList();
	useMessage().success('刷新成功');
};

const exportSensitiveExcel = () => {
	sensitivDownBlobFile('/admin/sensitiveWord/export', sensitiveQueryForm, 'sensitive-word.xlsx');
};

const resetSensitiveForm = () => {
	sensitiveFormData.sensitiveId = '';
	sensitiveFormData.sensitiveWord = '';
	sensitiveFormData.sensitiveType = '0';
	sensitiveFormData.remark = '';
	sensitiveFormRef.value?.resetFields();
};

const handleSensitiveAdd = () => {
	resetSensitiveForm();
	sensitiveFormMode.value = 'create';
	sensitiveFormDialogVisible.value = true;
};

const handleSensitiveEdit = (row: SensitiveWordNs.SensitiveWordRecord) => {
	resetSensitiveForm();
	sensitiveFormMode.value = 'edit';
	sensitiveFormData.sensitiveId = String(row.sensitiveId || '');
	sensitiveFormData.sensitiveWord = row.sensitiveWord || '';
	sensitiveFormData.sensitiveType = String(row.sensitiveType || '0');
	sensitiveFormData.remark = row.remark || '';
	sensitiveFormDialogVisible.value = true;
};

const handleSensitiveSubmit = async () => {
	try {
		await sensitiveFormRef.value.validate();
		sensitiveSubmitLoading.value = true;

		const sanitizedWord = sensitiveFormData.sensitiveWord
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter(Boolean)
			.join('\n');

		if (!sanitizedWord) {
			useMessage().error('请填写敏感词内容');
			return;
		}

		const payload = {
			sensitiveWord: sanitizedWord,
			sensitiveType: sensitiveFormData.sensitiveType,
			remark: sensitiveFormData.remark || undefined,
		};

		if (sensitiveFormMode.value === 'edit') {
			await updateSensitiveWord({ ...payload, sensitiveId: sensitiveFormData.sensitiveId });
			useMessage().success('更新成功');
		} else {
			await createSensitiveWord(payload);
			useMessage().success('新增成功');
		}

		sensitiveFormDialogVisible.value = false;
		resetSensitiveForm();
		await getSensitiveDataList();
	} catch (error: any) {
		if (error !== false) {
			useMessage().error(error?.msg || error?.message || '操作失败');
		}
	} finally {
		sensitiveSubmitLoading.value = false;
	}
};

const sensitiveDeletePreview = computed(() => {
	if (!sensitiveDeleteIds.value.length) {
		return { preview: [] as string[], extraCount: 0, total: 0 };
	}

	const dataList = sensitiveState.dataList || [];
	const recordMap = dataList.reduce<Record<string, SensitiveWordNs.SensitiveWordRecord>>((acc, record) => {
		const id = String(record.sensitiveId || '');
		if (id) acc[id] = record;
		return acc;
	}, {});

	const words = sensitiveDeleteIds.value.map((id) => recordMap[id]?.sensitiveWord?.trim()).filter((word): word is string => Boolean(word));

	const preview = words.slice(0, 3);
	const extraCount = Math.max(words.length - preview.length, 0);
	const total = words.length || sensitiveDeleteIds.value.length;

	return { preview, extraCount, total };
});

const handleSensitiveDelete = (row: SensitiveWordNs.SensitiveWordRecord) => {
	const id = String(row.sensitiveId || '');
	if (!id) {
		useMessage().error('词条 ID 异常');
		return;
	}
	sensitiveDeleteIds.value = [id];
	sensitiveDeleteDialogVisible.value = true;
};

const handleSensitiveBatchDelete = () => {
	if (!sensitiveSelectionList.value.length) {
		useMessage().warning('请先选择需要删除的词条');
		return;
	}
	sensitiveDeleteIds.value = sensitiveSelectionList.value.map((item: any) => String(item.sensitiveId || '')).filter(Boolean);
	sensitiveDeleteDialogVisible.value = true;
};

const confirmSensitiveDelete = async () => {
	if (!sensitiveDeleteIds.value.length) return;

	try {
		sensitiveDeleteLoading.value = true;
		await deleteSensitiveWord(sensitiveDeleteIds.value);
		useMessage().success('删除成功');
		sensitiveDeleteDialogVisible.value = false;
		sensitiveDeleteIds.value = [];
		await getSensitiveDataList();
	} catch (error: any) {
		useMessage().error(error?.msg || error?.message || '删除失败');
	} finally {
		sensitiveDeleteLoading.value = false;
	}
};

const handleSensitiveTest = () => {
	sensitiveTestInput.value = '';
	sensitiveTestResult.value = [];
	sensitiveTestError.value = '';
	sensitiveTestDialogVisible.value = true;
};

const handleSensitiveTestSubmit = async () => {
	if (!sensitiveTestInput.value.trim()) {
		useMessage().warning('请输入需要测试的敏感词内容');
		return;
	}

	try {
		sensitiveTestLoading.value = true;
		sensitiveTestError.value = '';
		sensitiveTestResult.value = [];

		const response = await matchSensitiveWord({ sensitiveWord: sensitiveTestInput.value.trim() });
		const matches = Array.isArray(response?.data) ? response.data : [];
		const normalized = matches.map((word) => (typeof word === 'string' ? word.trim() : '')).filter(Boolean);

		sensitiveTestResult.value = normalized;

		if (normalized.length) {
			useMessage().success(`匹配到 ${normalized.length} 条敏感词`);
		} else {
			useMessage().info('未匹配到敏感词');
		}
	} catch (error: any) {
		const message = error?.msg || error?.message || '敏感词测试失败';
		sensitiveTestError.value = message;
		useMessage().error(message);
	} finally {
		sensitiveTestLoading.value = false;
	}
};

// ==================== 领导人方法 ====================
const handleLeaderSelectionChange = (selection: any[]) => {
	leaderSelectionList.value = selection;
};

const handleLeaderRefresh = () => {
	getLeaderDataList();
	useMessage().success('刷新成功');
};

const exportLeaderExcel = () => {
	leaderDownBlobFile('/admin/proofreadLeader/export', {}, 'leader.xlsx');
};

const resetLeaderForm = () => {
	leaderFormData.id = '';
	leaderFormData.name = '';
	leaderFormData.leaderPosition = '';
	leaderFormData.leaderSort = 10;
	leaderFormRef.value?.resetFields();
};

const handleLeaderAdd = () => {
	resetLeaderForm();
	leaderFormMode.value = 'create';
	leaderFormDialogVisible.value = true;
};

const handleLeaderEdit = (row: AiProofreadingNs.LeaderRecord) => {
	resetLeaderForm();
	leaderFormMode.value = 'edit';
	leaderFormData.id = String(row.id || '');
	leaderFormData.name = row.name || '';
	leaderFormData.leaderPosition = row.leaderPosition || '';
	leaderFormData.leaderSort = Number.isFinite(Number(row.leaderSort)) ? Number(row.leaderSort) : 10;
	leaderFormDialogVisible.value = true;
};

const handleLeaderSubmit = async () => {
	try {
		await leaderFormRef.value.validate();
		leaderSubmitLoading.value = true;

		const name = leaderFormData.name.trim();
		const leaderPosition = leaderFormData.leaderPosition.trim();
		const leaderSort = Number.isFinite(Number(leaderFormData.leaderSort)) ? Number(leaderFormData.leaderSort) : undefined;

		if (!name) {
			useMessage().error('请填写领导人姓名');
			return;
		}

		if (!leaderPosition) {
			useMessage().error('请填写职务信息');
			return;
		}

		if (leaderFormMode.value === 'edit') {
			await updateProofreadLeader({ id: leaderFormData.id, name, leaderPosition, leaderSort });
			useMessage().success('更新成功');
		} else {
			await createProofreadLeader({ name, leaderPosition, leaderSort });
			useMessage().success('新增成功');
		}

		leaderFormDialogVisible.value = false;
		resetLeaderForm();
		await getLeaderDataList();
	} catch (error: any) {
		if (error !== false) {
			useMessage().error(error?.msg || error?.message || '操作失败');
		}
	} finally {
		leaderSubmitLoading.value = false;
	}
};

const leaderDeletePreview = computed(() => {
	if (!leaderDeleteIds.value.length) {
		return { preview: [] as string[], extraCount: 0, total: 0 };
	}

	const dataList = leaderState.dataList || [];
	const recordMap = dataList.reduce<Record<string, AiProofreadingNs.LeaderRecord>>((acc, record) => {
		const id = String(record.id || '');
		if (id) acc[id] = record;
		return acc;
	}, {});

	const names = leaderDeleteIds.value.map((id) => recordMap[id]?.name?.trim()).filter((name): name is string => Boolean(name));

	const preview = names.slice(0, 3);
	const extraCount = Math.max(names.length - preview.length, 0);
	const total = names.length || leaderDeleteIds.value.length;

	return { preview, extraCount, total };
});

const handleLeaderDelete = (row: AiProofreadingNs.LeaderRecord) => {
	const id = String(row.id || '');
	if (!id) {
		useMessage().error('记录 ID 异常');
		return;
	}
	leaderDeleteIds.value = [id];
	leaderDeleteDialogVisible.value = true;
};

const handleLeaderBatchDelete = () => {
	if (!leaderSelectionList.value.length) {
		useMessage().warning('请先选择需要删除的记录');
		return;
	}
	leaderDeleteIds.value = leaderSelectionList.value.map((item: any) => String(item.id || '')).filter(Boolean);
	leaderDeleteDialogVisible.value = true;
};

const confirmLeaderDelete = async () => {
	if (!leaderDeleteIds.value.length) return;

	try {
		leaderDeleteLoading.value = true;
		await deleteProofreadLeader(leaderDeleteIds.value);
		useMessage().success('删除成功');
		leaderDeleteDialogVisible.value = false;
		leaderDeleteIds.value = [];
		await getLeaderDataList();
	} catch (error: any) {
		useMessage().error(error?.msg || error?.message || '删除失败');
	} finally {
		leaderDeleteLoading.value = false;
	}
};

// ==================== Tab 切换 ====================
const handleTabChange = () => {
	if (activeTab.value === 'sensitive') {
		getSensitiveDataList();
	} else {
		getLeaderDataList();
	}
};

// ==================== 初始化 ====================
onMounted(() => {
	getSensitiveDataList();
});
</script>
