<template>
	<div class="panel-content">
		<!-- 输入变量部分 -->
		<div class="mb-2 panel-section">
			<div class="flex items-center justify-between panel-header">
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

		<!-- Dify 服务配置 -->
		<div class="mb-2 panel-section">
			<div class="panel-header">
				<span>Dify 服务配置</span>
			</div>
			<div class="param-item">
				<el-form label-width="100px" label-position="left">
					<el-form-item label="服务地址">
						<el-input v-model="node.difyParams.baseUrl" placeholder="https://api.dify.ai" />
					</el-form-item>
					<el-form-item label="API Key">
						<el-input v-model="node.difyParams.apiKey" placeholder="app-xxxxx" type="password" show-password />
					</el-form-item>
					<el-form-item label="用户标识">
						<el-input v-model="node.difyParams.userId" placeholder="用户ID（可选）" />
					</el-form-item>
					<el-form-item label="超时时间">
						<el-input-number v-model="node.difyParams.timeoutSeconds" :min="10" :max="300" :step="10" />
					</el-form-item>
					<el-form-item label="输出字段">
						<el-input v-model="node.difyParams.outputKey" placeholder="text" />
						<div class="mt-1 text-xs text-gray-400">Dify Workflow 输出中提取的字段名，默认 text</div>
					</el-form-item>
				</el-form>
			</div>
		</div>

		<!-- 输入参数配置 -->
		<div class="mb-2 panel-section">
			<div class="flex items-center justify-between panel-header">
				<span>Workflow 输入参数</span>
				<el-button type="primary" size="small" @click="addDifyInput">
					<el-icon>
						<Plus />
					</el-icon>
					添加
				</el-button>
			</div>

			<div class="mb-2 text-sm text-gray-500">映射 Dify Workflow 输入变量</div>
			<div class="params-list">
				<div v-for="(input, index) in node.difyParams.inputs" :key="index" class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="input.key" placeholder="Dify变量名" />
							</el-col>
							<el-col :span="12">
								<el-select v-model="input.value" placeholder="变量值" class="w-full">
									<el-option v-for="param in inputParams" :key="param.name" :label="param.name" :value="`\${${param.name}}`" />
								</el-select>
							</el-col>
							<el-col :span="3">
								<el-button @click="removeDifyInput(index)">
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

		<!-- 文件映射配置 -->
		<div class="mb-2 panel-section">
			<div class="flex items-center justify-between panel-header">
				<span>文件映射</span>
				<el-button type="primary" size="small" @click="addFileMapping">
					<el-icon>
						<Plus />
					</el-icon>
					添加
				</el-button>
			</div>
			<div class="mb-2 text-sm text-gray-500">映射文件URL到Dify Workflow的文件输入参数</div>
			<div class="params-list">
				<div v-for="(fileMapping, index) in node.difyParams.fileMappings" :key="index" class="mb-2">
					<div class="param-item">
						<el-row :gutter="8">
							<el-col :span="6">
								<el-input v-model="fileMapping.key" placeholder="Dify变量名" />
							</el-col>
							<el-col :span="9">
								<el-select v-model="fileMapping.value" placeholder="文件URL变量" class="w-full">
									<el-option v-for="param in inputParams" :key="param.name" :label="param.name" :value="`\${${param.name}}`" />
								</el-select>
							</el-col>
							<el-col :span="6">
								<el-select v-model="fileMapping.type" placeholder="类型" class="w-full">
									<el-option label="文档" value="document" />
									<el-option label="图片" value="image" />
								</el-select>
							</el-col>
							<el-col :span="3">
								<el-button @click="removeFileMapping(index)">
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

		<!-- 输出变量 -->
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
import { Plus, Delete } from '@element-plus/icons-vue';
import common from './common.ts';

export default {
	name: 'DifyPanel',
	components: {
		Plus,
		Delete,
	},
	mixins: [common],
	methods: {
		addDifyInput() {
			if (!this.node.difyParams.inputs) {
				this.node.difyParams.inputs = [];
			}
			this.node.difyParams.inputs.push({
				key: '',
				value: '',
			});
		},
		removeDifyInput(index) {
			this.node.difyParams.inputs.splice(index, 1);
		},
		addFileMapping() {
			if (!this.node.difyParams.fileMappings) {
				this.node.difyParams.fileMappings = [];
			}
			this.node.difyParams.fileMappings.push({
				key: '',
				value: '',
				type: 'document',
			});
		},
		removeFileMapping(index) {
			this.node.difyParams.fileMappings.splice(index, 1);
		},
	},
};
</script>
