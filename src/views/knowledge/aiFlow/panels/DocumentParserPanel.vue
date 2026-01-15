<template>
	<div class="panel-content">
		<!-- 输入变量部分 -->
		<div class="mb-2 panel-section">
			<div class="flex items-center justify-between panel-header">
				<span>变量输入</span>
			</div>

			<div class="params-list">
				<div class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="fileUrlParam.name" disabled />
							</el-col>
							<el-col :span="15">
								<el-select v-model="fileUrlParam.type" placeholder="请选择文件地址字段" class="w-full">
									<el-option-group v-for="item in previousOutputParams" :key="item.name" :label="item.name">
										<el-option v-for="param in item.list" :key="param.name" :label="param.name" :value="`${item.id}.${param.name}`" />
									</el-option-group>
								</el-select>
							</el-col>
						</el-row>
					</div>
				</div>
			</div>
		</div>

		<!-- 文档解析配置部分 -->
		<div class="mb-2 panel-section">
			<div class="panel-header">
				<span>文档解析配置</span>
			</div>

			<el-form label-position="top">
				<div class="param-item param-item-margin">
					<div class="flex flex-col">
						<span class="mb-2 text-sm font-medium">解析策略：</span>
						<el-radio-group v-model="node.documentParserParams.parseStrategy" class="flex flex-col items-start">
							<el-radio label="AUTO" class="mb-2">
								<span class="font-medium">自动解析</span>
								<span class="ml-2 text-xs text-gray-500">（优先标准解析，失败时降级到AI）</span>
							</el-radio>
							<el-radio label="STANDARD" class="mb-2">
								<span class="font-medium">标准解析</span>
								<span class="ml-2 text-xs text-gray-500">（仅使用Apache POI/PDFBox）</span>
							</el-radio>
							<el-radio label="AI">
								<span class="font-medium">AI解析</span>
								<span class="ml-2 text-xs text-gray-500">（使用AI视觉模型，仅支持PDF）</span>
							</el-radio>
						</el-radio-group>
					</div>
				</div>
				<div class="param-item param-item-margin">
					<el-alert title="支持的文件格式" type="info" :closable="false">
						<template #default>
							<div class="text-xs">
								<div class="mb-1">• Word文档：.doc, .docx</div>
								<div class="mb-1">• Excel表格：.xls, .xlsx</div>
								<div class="mb-1">• PowerPoint：.ppt, .pptx</div>
								<div>• PDF文档：.pdf</div>
							</div>
						</template>
					</el-alert>
				</div>
			</el-form>
		</div>

		<!-- 输出变量部分 -->
		<div class="panel-section">
			<div class="flex items-center justify-between panel-header">
				<span>输出变量</span>
			</div>

			<div class="params-list">
				<div class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="12">
								<el-input value="result" disabled />
							</el-col>
							<el-col :span="12">
								<el-input value="String" disabled />
							</el-col>
						</el-row>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import common from './common';

export default {
	name: 'DocumentParserPanel',
	mixins: [common],
	computed: {
		fileUrlParam() {
			// 从 inputParams 中查找 fileUrl 参数
			return this.inputParams.find((p) => p.name === 'fileUrl') || { name: 'fileUrl', type: '' };
		},
	},
	methods: {
		validate() {
			const errors = [];
			// 校验文件地址来源
			if (!this.fileUrlParam.type) {
				errors.push({ field: 'fileUrl', message: '请选择文件地址字段' });
			}
			return { valid: errors.length === 0, errors };
		},
	},
	mounted() {
		// 确保 documentParserParams 对象存在
		if (!this.node.documentParserParams) {
			this.$set(this.node, 'documentParserParams', {
				parseStrategy: 'AUTO',
			});
		}

		// 确保 inputParams 中有 fileUrl 参数
		if (!this.inputParams.find((p) => p.name === 'fileUrl')) {
			this.inputParams.push({ name: 'fileUrl', type: '' });
		}

		// 确保输出参数固定为 result
		this.outputParams.splice(0, this.outputParams.length, {
			name: 'result',
			type: 'String',
		});
	},
};
</script>

<style scoped>
.w-full {
	margin-right: 15px;
}

.param-item-margin {
	margin-bottom: 16px;
}

:deep(.el-radio) {
	height: auto;
	margin-right: 0;
	white-space: normal;
	line-height: 1.5;
}

:deep(.el-radio__label) {
	white-space: normal;
	line-height: 1.5;
}
</style>
