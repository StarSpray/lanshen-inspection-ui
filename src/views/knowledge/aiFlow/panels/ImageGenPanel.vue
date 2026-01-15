<template>
	<div class="panel-content">
		<!-- 变量输入部分 -->
		<div class="mb-2 panel-section">
			<div class="flex items-center justify-between panel-header">
				<span>变量输入</span>
			</div>

			<div class="params-list">
				<!-- prompt 参数绑定 -->
				<div class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="promptParam.name" disabled />
							</el-col>
							<el-col :span="15">
								<el-select v-model="promptParam.type" placeholder="请选择提示词来源" class="w-full">
									<el-option-group v-for="item in previousOutputParams" :key="item.name" :label="item.name">
										<el-option v-for="param in item.list" :key="param.name" :label="param.name" :value="`${item.id}.${param.name}`" />
									</el-option-group>
								</el-select>
							</el-col>
						</el-row>
					</div>
				</div>
				<!-- image 参数绑定 (可选，用于图生图) -->
				<div class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="imageParam.name" disabled />
							</el-col>
							<el-col :span="15">
								<el-select v-model="imageParam.type" placeholder="可选，用于图生图" class="w-full" clearable>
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

		<!-- 图片生成配置部分 -->
		<div class="mb-2 panel-section">
			<div class="panel-header">
				<span>生成配置</span>
			</div>

			<el-form label-position="top">
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">模型选择：</span>
						<model-select v-model="node.imageGenParams.model" :type="['Image']" class="flex-1" placeholder="请选择图像生成模型" />
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex flex-col w-full">
						<span class="mb-2">正向提示词：</span>
						<el-input
							v-model="node.imageGenParams.prompt"
							type="textarea"
							:rows="3"
							placeholder="描述想要生成的图像内容（当未绑定变量时使用）"
						/>
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex flex-col w-full">
						<span class="mb-2">负向提示词：</span>
						<el-input
							v-model="node.imageGenParams.negativePrompt"
							type="textarea"
							:rows="2"
							placeholder="描述不希望出现的内容"
						/>
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">图像尺寸：</span>
						<el-select v-model="node.imageGenParams.imageSize" class="flex-1" placeholder="请选择图像尺寸">
							<el-option label="512x512" value="512x512" />
							<el-option label="768x768" value="768x768" />
							<el-option label="1024x1024" value="1024x1024" />
							<el-option label="1024x768" value="1024x768" />
							<el-option label="768x1024" value="768x1024" />
						</el-select>
					</div>
				</div>

				<!-- 高级参数 -->
				<el-collapse class="mt-2">
					<el-collapse-item title="高级参数">
						<div class="param-item param-item-margin">
							<div class="flex items-center">
								<span class="mr-2">批次大小：</span>
								<el-input-number v-model="node.imageGenParams.batchSize" :min="1" :max="4" class="flex-1" />
							</div>
						</div>
						<div class="param-item param-item-margin">
							<div class="flex items-center">
								<span class="mr-2">随机种子：</span>
								<el-input-number v-model="node.imageGenParams.seed" :min="0" class="flex-1" />
							</div>
						</div>
						<div class="param-item param-item-margin">
							<div class="flex items-center">
								<span class="mr-2">推理步数：</span>
								<el-input-number v-model="node.imageGenParams.numInferenceSteps" :min="1" :max="100" class="flex-1" />
							</div>
						</div>
						<div class="param-item param-item-margin">
							<div class="flex items-center">
								<span class="mr-2">引导系数：</span>
								<el-slider v-model="node.imageGenParams.guidanceScale" :min="1" :max="20" :step="0.5" show-input class="flex-1" />
							</div>
						</div>
					</el-collapse-item>
				</el-collapse>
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
								<el-input value="imageUrl" disabled />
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
	name: 'ImageGenPanel',
	mixins: [common],
	components: {
		ModelSelect,
	},
	computed: {
		promptParam() {
			return this.inputParams.find((p) => p.name === 'prompt') || { name: 'prompt', type: '' };
		},
		imageParam() {
			return this.inputParams.find((p) => p.name === 'image') || { name: 'image', type: '' };
		},
	},
	methods: {
		validate() {
			const errors = [];
			// 校验模型选择
			if (!this.node.imageGenParams?.model) {
				errors.push({ field: 'model', message: '请选择图像生成模型' });
			}
			// 校验提示词来源（prompt必须绑定或填写静态值）
			if (!this.promptParam.type && !this.node.imageGenParams?.prompt?.trim()) {
				errors.push({ field: 'prompt', message: '请绑定提示词来源或填写正向提示词' });
			}
			return { valid: errors.length === 0, errors };
		},
	},
	async mounted() {
		// 确保 imageGenParams 对象存在
		if (!this.node.imageGenParams) {
			this.$set(this.node, 'imageGenParams', {
				prompt: '',
				negativePrompt: '',
				imageSize: '1024x1024',
				batchSize: 1,
				seed: 0,
				numInferenceSteps: 20,
				guidanceScale: 7.5,
				model: '',
			});
		}

		// 确保 inputParams 中有 prompt 参数
		if (!this.inputParams.find((p) => p.name === 'prompt')) {
			this.inputParams.push({ name: 'prompt', type: '' });
		}

		// 确保 inputParams 中有 image 参数（用于图生图）
		if (!this.inputParams.find((p) => p.name === 'image')) {
			this.inputParams.push({ name: 'image', type: '' });
		}

		// 固定输出参数
		this.outputParams.splice(0, this.outputParams.length,
			{ name: 'imageUrl', type: 'String' },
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
