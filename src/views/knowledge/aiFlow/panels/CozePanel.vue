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

		<!-- Coze 服务配置 -->
		<div class="mb-2 panel-section">
			<div class="panel-header">
				<span>Coze 服务配置</span>
			</div>
			<div class="param-item">
				<el-form label-width="100px" label-position="left">
					<el-form-item label="服务地址">
						<el-select v-model="node.cozeParams.baseUrl" placeholder="选择服务区域">
							<el-option label="国内 (api.coze.cn)" value="https://api.coze.cn" />
							<el-option label="国际 (api.coze.com)" value="https://api.coze.com" />
						</el-select>
					</el-form-item>
					<el-form-item label="API Key">
						<el-input v-model="node.cozeParams.apiKey" placeholder="pat_xxxxxx" type="password" show-password />
					</el-form-item>
					<el-form-item label="Bot ID">
						<el-input v-model="node.cozeParams.botId" placeholder="Bot ID" />
					</el-form-item>
					<el-form-item label="用户标识">
						<el-input v-model="node.cozeParams.userId" placeholder="用户ID（可选）" />
					</el-form-item>
					<el-form-item label="超时时间">
						<el-input-number v-model="node.cozeParams.timeoutSeconds" :min="10" :max="300" :step="10" />
					</el-form-item>
					<el-form-item label="输出字段">
						<el-input v-model="node.cozeParams.outputKey" placeholder="content" />
						<div class="mt-1 text-xs text-gray-400">从 Coze 响应中提取的字段名，默认 content</div>
					</el-form-item>
				</el-form>
			</div>
		</div>

		<!-- Bot 输入参数配置 -->
		<div class="mb-2 panel-section">
			<div class="flex items-center justify-between panel-header">
				<span>对话输入参数</span>
				<el-button type="primary" size="small" @click="addCozeInput">
					<el-icon>
						<Plus />
					</el-icon>
					添加
				</el-button>
			</div>

			<div class="mb-2 text-sm text-gray-500">映射变量到 Bot 对话消息</div>
			<div class="params-list">
				<div v-for="(input, index) in node.cozeParams.inputs" :key="index" class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="input.key" placeholder="参数名" />
							</el-col>
							<el-col :span="12">
								<el-select v-model="input.value" placeholder="变量值" class="w-full">
									<el-option v-for="param in inputParams" :key="param.name" :label="param.name" :value="`\${${param.name}}`" />
								</el-select>
							</el-col>
							<el-col :span="3">
								<el-button @click="removeCozeInput(index)">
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
	name: 'CozePanel',
	components: {
		Plus,
		Delete,
	},
	mixins: [common],
	methods: {
		addCozeInput() {
			if (!this.node.cozeParams.inputs) {
				this.node.cozeParams.inputs = [];
			}
			this.node.cozeParams.inputs.push({
				key: this.node.cozeParams.inputs.length === 0 ? 'content' : '',
				value: '',
			});
		},
		removeCozeInput(index) {
			this.node.cozeParams.inputs.splice(index, 1);
		},
	},
};
</script>
