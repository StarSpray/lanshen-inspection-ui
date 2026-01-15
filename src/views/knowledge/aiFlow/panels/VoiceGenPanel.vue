<template>
	<div class="panel-content">
		<!-- 变量输入部分 -->
		<div class="mb-2 panel-section">
			<div class="flex items-center justify-between panel-header">
				<span>变量输入</span>
			</div>

			<div class="params-list">
				<!-- input 参数绑定 -->
				<div class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="inputTextParam.name" disabled />
							</el-col>
							<el-col :span="15">
								<el-select v-model="inputTextParam.type" placeholder="请选择输入文本来源" class="w-full">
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

		<!-- 语音生成配置部分 -->
		<div class="mb-2 panel-section">
			<div class="panel-header">
				<span>生成配置</span>
			</div>

			<el-form label-position="top">
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">TTS模型：</span>
						<model-select v-model="node.voiceGenParams.model" :type="['Voice']" class="flex-1" placeholder="请选择语音合成模型" />
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">音色选择：</span>
						<el-select v-model="node.voiceGenParams.voice" placeholder="请选择音色" class="flex-1">
							<el-option v-for="voice in voiceOptions" :key="voice.value" :label="voice.label" :value="voice.value" />
						</el-select>
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex items-center w-full">
						<span class="mr-2 whitespace-nowrap">语速调节：</span>
						<el-slider v-model="node.voiceGenParams.speed" :min="0.5" :max="2.0" :step="0.1" show-input class="flex-1" />
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex items-center w-full">
						<span class="mr-2 whitespace-nowrap">音量增益：</span>
						<el-slider v-model="node.voiceGenParams.gain" :min="-10" :max="10" :step="1" show-input class="flex-1" />
					</div>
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
								<el-input value="audioUrl" disabled />
							</el-col>
							<el-col :span="12">
								<el-input value="String" disabled />
							</el-col>
						</el-row>
					</div>
				</div>
				<div class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="12">
								<el-input value="result" disabled />
							</el-col>
							<el-col :span="12">
								<el-input value="Object" disabled />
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
import ModelSelect from '../components/ModelSelect.vue';

export default {
	name: 'VoiceGenPanel',
	mixins: [common],
	components: {
		ModelSelect,
	},
	data() {
		return {
			voiceOptions: [
				{ label: 'Alex', value: 'alex' },
				{ label: 'Anna', value: 'anna' },
				{ label: 'Bella', value: 'bella' },
				{ label: 'Benjamin', value: 'benjamin' },
				{ label: 'Charles', value: 'charles' },
				{ label: 'Claire', value: 'claire' },
				{ label: 'David', value: 'david' },
				{ label: 'Diana', value: 'diana' },
			],
		};
	},
	computed: {
		inputTextParam() {
			return this.inputParams.find((p) => p.name === 'input') || { name: 'input', type: '' };
		},
	},
	methods: {
		validate() {
			const errors = [];
			// 校验模型选择
			if (!this.node.voiceGenParams?.model) {
				errors.push({ field: 'model', message: '请选择语音合成模型' });
			}
			// 校验输入文本来源
			if (!this.inputTextParam.type) {
				errors.push({ field: 'input', message: '请选择输入文本来源' });
			}
			return { valid: errors.length === 0, errors };
		},
	},
	async mounted() {
		// 确保 voiceGenParams 对象存在
		if (!this.node.voiceGenParams) {
			this.$set(this.node, 'voiceGenParams', {
				model: '',
				voice: 'alex',
				speed: 1.0,
				gain: 0,
			});
		}

		// 确保 inputParams 中有 input 参数
		if (!this.inputParams.find((p) => p.name === 'input')) {
			this.inputParams.push({ name: 'input', type: '' });
		}

		// 固定输出参数
		this.outputParams.splice(0, this.outputParams.length,
			{ name: 'audioUrl', type: 'String' },
			{ name: 'result', type: 'Object' }
		);
	},
};
</script>

<style scoped>
.w-full {
	margin-right: 15px;
}
.param-item-margin {
	margin-bottom: 12px;
}
</style>
