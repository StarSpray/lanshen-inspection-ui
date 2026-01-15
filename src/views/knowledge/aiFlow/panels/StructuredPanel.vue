<template>
	<div class="panel-content">
		<!-- 变量输入部分 -->
		<div class="mb-2 panel-section">
			<div class="flex justify-between items-center panel-header">
				<span>变量输入</span>
				<el-button type="primary" size="small" @click="addParam">
					<el-icon>
						<Plus />
					</el-icon>
					添加
				</el-button>
			</div>

			<div class="params-list">
				<div v-for="(param, index) in inputParams" :key="index" class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="param.name" placeholder="变量名" />
							</el-col>
							<el-col :span="12">
								<el-select v-model="param.type" placeholder="变量值" class="w-full">
									<el-option-group v-for="item in previousOutputParams" :key="item.name" :label="item.name">
										<el-option v-for="p in item.list" :key="p.name" :label="p.name" :value="`${item.id}.${p.name}`" />
									</el-option-group>
								</el-select>
							</el-col>
							<el-col :span="3">
								<el-button @click="removeParam(index)">
									<el-icon>
										<Delete />
									</el-icon>
								</el-button>
							</el-col>
						</el-row>
					</div>
				</div>
			</div>
		</div>

		<!-- 对话消息部分 -->
		<div class="mb-2 panel-section">
			<div class="flex justify-between items-center panel-header">
				<span>对话消息</span>
				<el-button type="primary" size="small" @click="addMessage">
					<el-icon>
						<Plus />
					</el-icon>
					添加
				</el-button>
			</div>
			<div class="param-item">
				<el-draggable v-model="messages" :animation="200" item-key="index" handle=".drag-handle" class="w-full">
					<template #item="{ element: message, index }">
						<div class="mb-2">
							<div style="display: flex; align-items: center; margin-bottom: 5px">
								<el-icon class="cursor-move drag-handle">
									<Rank />
								</el-icon>
								<el-select v-model="message.role" class="w-full">
									<el-option v-for="option in roleOptions" :key="option.value" :label="option.label" :value="option.value" />
								</el-select>
								<el-button v-if="index !== 0" @click="removeMessage(index)">
									<el-icon>
										<Delete />
									</el-icon>
								</el-button>
							</div>
							<el-input
								v-model="message.content"
								type="textarea"
								:rows="3"
								placeholder="你是一个问题总结助手。&#10;&#10;任务：根据用户提问 ${arg1}，生成一个标准的问题答案。"
							/>
						</div>
					</template>
				</el-draggable>
			</div>
		</div>

		<!-- 模型参数配置 -->
		<div class="mb-2 panel-section">
			<div class="panel-header">
				<span>模型配置</span>
			</div>

			<el-form label-position="top">
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">多模态：</span>
						<el-radio-group v-model="modelConfig.isVision" @change="onVisionChange">
							<el-radio label="0">否</el-radio>
							<el-radio label="1">是</el-radio>
						</el-radio-group>
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">大模型：</span>
						<model-select
							v-model="modelConfig.model"
							:key="modelSelectKey"
							:type="modelConfig.isVision === '1' ? ['Vision'] : undefined"
							class="flex-1"
						/>
					</div>
				</div>
			</el-form>
		</div>

		<!-- 输出字段定义部分（新增） -->
		<div class="mb-2 panel-section">
			<div class="flex justify-between items-center panel-header">
				<span>输出字段定义</span>
				<el-button type="primary" size="small" @click="addJsonField">
					<el-icon>
						<Plus />
					</el-icon>
					添加字段
				</el-button>
			</div>

			<div class="params-list">
				<div v-for="(field, index) in jsonFields" :key="index" class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="7">
								<el-input v-model="field.name" placeholder="字段名 (如: name)" />
							</el-col>
							<el-col :span="6">
								<el-select v-model="field.type" placeholder="类型" class="w-full">
									<el-option label="String" value="String" />
									<el-option label="Number" value="Number" />
									<el-option label="Boolean" value="Boolean" />
									<el-option label="Object" value="Object" />
									<el-option label="Array" value="Array" />
								</el-select>
							</el-col>
							<el-col :span="8">
								<el-input v-model="field.description" placeholder="描述 (可选)" />
							</el-col>
							<el-col :span="3">
								<el-button @click="removeJsonField(index)">
									<el-icon>
										<Delete />
									</el-icon>
								</el-button>
							</el-col>
						</el-row>
					</div>
				</div>
			</div>

			<!-- JSON Schema 预览 -->
			<div v-if="jsonFields.length > 0" class="json-schema-preview">
				<div class="preview-header">
					<el-icon><Document /></el-icon>
					<span>JSON Schema 预览</span>
				</div>
				<el-scrollbar max-height="200px">
					<pre class="schema-code">{{ generatedSchema }}</pre>
				</el-scrollbar>
			</div>
		</div>

		<!-- 输出变量部分 -->
		<div class="panel-section">
			<div class="panel-header">
				<span>输出变量</span>
			</div>

			<div class="params-list">
				<div v-for="(output, index) in outputParams" :key="index" class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-text> 变量名： </el-text>
								<el-tag>{{ output.name }}</el-tag>
							</el-col>
							<el-col :span="2">
								<el-text>|</el-text>
							</el-col>
							<el-col :span="11">
								<el-text> 变量类型： </el-text>
								<el-tag>{{ output.type }}</el-tag>
							</el-col>
						</el-row>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import { Plus, Delete, Rank, Document } from '@element-plus/icons-vue';
import common from './common';
import draggable from 'vuedraggable';
import ModelSelect from '../components/ModelSelect.vue';

export default {
	name: 'StructuredPanel',
	mixins: [common],
	components: {
		Plus,
		Delete,
		Rank,
		Document,
		'el-draggable': draggable,
		ModelSelect,
	},
	data() {
		return {
			messages: this.node.structuredParams?.messages || [
				{
					role: 'user',
					content: '${arg1}',
				},
			],
			modelConfig: this.node.structuredParams?.modelConfig || {
				model: '',
				isVision: '0',
				max_tokens: 4096,
				temperature: 0.7,
				top_p: 1,
				frequency_penalty: 0,
				presence_penalty: 0,
				stream: true,
			},
			jsonFields: this.node.structuredParams?.jsonFields || [
				{
					name: 'name',
					type: 'String',
					description: '姓名',
				},
				{
					name: 'age',
					type: 'Number',
					description: '年龄',
				},
			],
			roleOptions: [
				{ value: 'user', label: 'user' },
				{ value: 'system', label: 'system' },
				{ value: 'assistant', label: 'assistant' },
			],
			modelSelectKey: 0,
		};
	},
	computed: {
		// 生成 JSON Schema
		generatedSchema() {
			const schema = {};
			this.jsonFields.forEach((field) => {
				if (field.name) {
					let typeValue;
					switch (field.type) {
						case 'String':
							typeValue = 'string';
							break;
						case 'Number':
							typeValue = 'number';
							break;
						case 'Boolean':
							typeValue = 'boolean';
							break;
						case 'Object':
							typeValue = 'object';
							break;
						case 'Array':
							typeValue = 'array';
							break;
						default:
							typeValue = 'string';
					}

					schema[field.name] = typeValue;
					if (field.description) {
						schema[`${field.name}_description`] = field.description;
					}
				}
			});
			return JSON.stringify(schema, null, 2);
		},
	},
	watch: {
		messages: {
			deep: true,
			handler(val) {
				if (!this.node.structuredParams) {
					this.node.structuredParams = {};
				}
				this.node.structuredParams.messages = val;
			},
		},
		modelConfig: {
			deep: true,
			handler(val) {
				if (!this.node.structuredParams) {
					this.node.structuredParams = {};
				}
				this.node.structuredParams.modelConfig = val;
			},
		},
		jsonFields: {
			deep: true,
			handler(val) {
				if (!this.node.structuredParams) {
					this.node.structuredParams = {};
				}
				this.node.structuredParams.jsonFields = val;
			},
		},
	},
	methods: {
		// 校验必填字段
		validate() {
			const errors = [];
			if (!this.modelConfig.model) {
				errors.push({ field: 'model', message: '请选择大模型' });
			}
			if (!this.jsonFields || this.jsonFields.length === 0) {
				errors.push({ field: 'jsonFields', message: '请至少定义一个输出字段' });
			}
			return { valid: errors.length === 0, errors };
		},
		addMessage() {
			this.messages.push({
				role: 'user',
				content: '',
			});
		},
		removeMessage(index) {
			if (this.messages.length > 1) {
				this.messages.splice(index, 1);
			}
		},
		onVisionChange() {
			this.modelConfig.model = '';
			this.modelSelectKey++;
		},
		addJsonField() {
			this.jsonFields.push({
				name: `field${this.jsonFields.length + 1}`,
				type: 'String',
				description: '',
			});
		},
		removeJsonField(index) {
			this.jsonFields.splice(index, 1);
		},
	},
};
</script>

<style scoped>
.cursor-move {
	margin-right: 10px;
}

.w-full {
	margin-right: 15px;
}

.json-schema-preview {
	margin-top: 16px;
	padding: 12px;
	background-color: #f5f7fa;
	border-radius: 4px;
	border: 1px solid #e4e7ed;
}

.preview-header {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 8px;
	font-weight: 600;
	color: #409eff;
	font-size: 13px;
}

.schema-code {
	margin: 0;
	padding: 8px;
	background-color: #fff;
	border-radius: 4px;
	font-family: 'Courier New', monospace;
	font-size: 12px;
	line-height: 1.6;
	color: #333;
	overflow-x: auto;
}
</style>
