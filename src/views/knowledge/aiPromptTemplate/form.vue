<template>
	<el-dialog :title="form.id ? '编辑提示词模板' : '新增提示词模板'" v-model="visible" :close-on-click-modal="false" draggable
		width="70%">
		<el-form ref="dataFormRef" :model="form" :rules="dataRules" label-width="100px" v-loading="loading">
			<el-row :gutter="20">
				<el-col :span="12" class="mb20">
					<el-form-item label="编码" prop="code">
						<el-input v-model="form.code" placeholder="如: knowledge-system.st" :disabled="!!form.id" />
					</el-form-item>
				</el-col>
				<el-col :span="12" class="mb20">
					<el-form-item label="名称" prop="name">
						<el-input v-model="form.name" placeholder="如: 知识库系统提示词" />
					</el-form-item>
				</el-col>
			</el-row>

			<el-row :gutter="20">
				<el-col :span="12" class="mb20">
					<el-form-item label="分类" prop="category">
						<el-select v-model="form.category" placeholder="请选择分类" class="w100">
							<el-option label="RAG" value="RAG" />
							<el-option label="SQL" value="SQL" />
							<el-option label="OCR" value="OCR" />
							<el-option label="MCP" value="MCP" />
							<el-option label="其他" value="OTHER" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="12" class="mb20">
					<el-form-item label="模板类型" prop="templateType">
						<el-select v-model="form.templateType" placeholder="请选择模板类型" class="w100">
							<el-option label="FreeMarker" value="FREEMARKER" />
							<el-option label="StringTemplate" value="STRING_TEMPLATE" />
						</el-select>
					</el-form-item>
				</el-col>
			</el-row>

			<el-row :gutter="20">
				<el-col :span="12" class="mb20">
					<el-form-item label="系统内置" prop="systemFlag">
						<el-radio-group v-model="form.systemFlag">
							<el-radio label="0" border>否</el-radio>
							<el-radio label="1" border>是</el-radio>
						</el-radio-group>
					</el-form-item>
				</el-col>
				<el-col :span="12" class="mb20">
					<el-form-item label="状态" prop="status">
						<el-radio-group v-model="form.status">
							<el-radio label="1" border>启用</el-radio>
							<el-radio label="0" border>禁用</el-radio>
						</el-radio-group>
					</el-form-item>
				</el-col>
			</el-row>

			<el-form-item label="描述说明" prop="description" class="mb20">
				<el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入描述说明" />
			</el-form-item>

			<el-form-item label="变更说明" prop="changeDescription" v-if="form.id" class="mb20">
				<el-input v-model="form.changeDescription" placeholder="请说明本次修改的内容（必填）" />
			</el-form-item>

			<el-form-item label="模板内容" prop="content">
				<code-editor v-model="form.content" :height="'400px'" class="w-full" mode="velocity" />
			</el-form-item>
		</el-form>

		<template #footer>
			<span class="dialog-footer">
				<el-button @click="visible = false">取消</el-button>
				<el-button type="primary" @click="onSubmit" :loading="loading">确认</el-button>
			</span>
		</template>
	</el-dialog>
</template>

<script setup lang="ts" name="AiPromptTemplateDialog">
import { useMessage } from '/@/hooks/message';
import { getObj, addObj, putObj, validateCode, validateName } from '/@/api/knowledge/aiPromptTemplate';
import CodeEditor from '/@/components/CodeEditor/index.vue';

const emit = defineEmits(['refresh']);

// 定义变量
const dataFormRef = ref();
const visible = ref(false);
const loading = ref(false);

// 提交表单数据
const form = reactive({
	id: '',
	code: '',
	name: '',
	category: '',
	templateType: 'FREEMARKER',
	description: '',
	content: '',
	status: '1',
	systemFlag: '0',
	changeDescription: '',
});

// 原始值（用于编辑时比对）
const originalValues = reactive({
	code: '',
	name: '',
});

// 定义校验规则
const dataRules = ref({
	code: [
		{ required: true, message: '请输入编码', trigger: 'blur' },
		{
			validator: (rule: any, value: any, callback: any) => {
				validateCode(rule, value, callback, !!form.id, originalValues.code);
			},
			trigger: 'blur',
		},
	],
	name: [
		{ required: true, message: '请输入名称', trigger: 'blur' },
		{
			validator: (rule: any, value: any, callback: any) => {
				validateName(rule, value, callback, !!form.id, originalValues.name);
			},
			trigger: 'blur',
		},
	],
	content: [{ required: true, message: '请输入模板内容', trigger: 'blur' }],
	templateType: [{ required: true, message: '请选择模板类型', trigger: 'change' }],
	changeDescription: [
		{
			required: true,
			message: '请说明本次修改',
			trigger: 'blur',
		},
	],
});

// 打开弹窗
const openDialog = (id?: string) => {
	visible.value = true;
	form.id = '';
	form.changeDescription = '';

	// 清空原始值
	originalValues.code = '';
	originalValues.name = '';

	// 重置表单数据
	nextTick(() => {
		dataFormRef.value?.resetFields();
		// 设置默认值
		form.templateType = 'FREEMARKER';
		form.status = '1';
		form.systemFlag = '0';
	});

	// 获取详情
	if (id) {
		form.id = id;
		getData(id);
	}
};

// 提交
const onSubmit = async () => {
	const valid = await dataFormRef.value.validate().catch(() => false);
	if (!valid) return;

	try {
		loading.value = true;
		await (form.id ? putObj(form) : addObj(form));
		useMessage().success(form.id ? '修改成功' : '添加成功');
		visible.value = false;
		emit('refresh');
	} catch (err: any) {
		useMessage().error(err.msg || '操作失败');
	} finally {
		loading.value = false;
	}
};

// 初始化表单数据
const getData = async (id: string) => {
	const { data } = await getObj(id);
	Object.assign(form, data[0]);

	// 保存原始值
	originalValues.code = form.code;
	originalValues.name = form.name;
};

// 暴露方法
defineExpose({
	openDialog,
});
</script>
