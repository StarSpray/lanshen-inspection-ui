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
								<el-input v-model="imageUrlParam.name" disabled />
							</el-col>
							<el-col :span="15">
								<el-select v-model="imageUrlParam.type" placeholder="请选择图片字段" class="w-full">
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

		<!-- OCR 配置部分 -->
		<div class="mb-2 panel-section">
			<div class="panel-header">
				<span>OCR 配置</span>
			</div>

			<el-form label-position="top">
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">OCR 模板：</span>
						<el-select v-model="node.ocrParams.ocrId" placeholder="请选择 OCR 模板" class="flex-1" @change="onOcrChange">
							<el-option v-for="ocr in ocrList" :key="ocr.id" :label="ocr.ocrTitle" :value="String(ocr.id)">
								<span style="float: left">{{ ocr.ocrTitle }}</span>
							</el-option>
						</el-select>
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">高阶解析：</span>
						<el-radio-group v-model="node.ocrParams.higherAnalyze">
							<el-radio label="0">关闭</el-radio>
							<el-radio label="1">开启</el-radio>
						</el-radio-group>
					</div>
				</div>
				<div v-if="node.ocrParams.higherAnalyze === '1'" class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">聊天模型：</span>
						<model-select v-model="node.ocrParams.chatModelName" class="flex-1" placeholder="请选择聊天模型" />
					</div>
				</div>
				<div class="param-item param-item-margin">
					<div class="flex items-center">
						<span class="mr-2">视觉模型：</span>
						<model-select v-model="node.ocrParams.visionModelName" :type="['Vision']" class="flex-1" placeholder="请选择视觉模型" />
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
import { fetchList } from '/@/api/knowledge/ocr';
import ModelSelect from '../components/ModelSelect.vue';

export default {
	name: 'OcrPanel',
	mixins: [common],
	components: {
		ModelSelect,
	},
	data() {
		return {
			ocrList: [],
		};
	},
	computed: {
		selectedOcr() {
			return this.ocrList.find((ocr) => String(ocr.id) === this.node.ocrParams?.ocrId);
		},
		imageUrlParam() {
			// 从 inputParams 中查找 imageUrl 参数
			return this.inputParams.find((p) => p.name === 'imageUrl') || { name: 'imageUrl', type: '' };
		},
	},
	async mounted() {
		// 确保 ocrParams 对象存在
		if (!this.node.ocrParams) {
			this.$set(this.node, 'ocrParams', {
				ocrId: '',
				ocrTitle: '',
				higherAnalyze: '0',
				chatModelName: '',
				visionModelName: '',
			});
		}

		// 确保 inputParams 中有 imageUrl 参数
		if (!this.inputParams.find((p) => p.name === 'imageUrl')) {
			this.inputParams.push({ name: 'imageUrl', type: '' });
		}

		await this.fetchOcrList();

		// 确保输出参数固定为 result
		this.outputParams.splice(0, this.outputParams.length, {
			name: 'result',
			type: 'Object',
		});
	},
	methods: {
		async fetchOcrList() {
			try {
				const { data } = await fetchList({ size: 100 });
				this.ocrList = data?.records || [];
			} catch (error) {
				console.error('获取 OCR 模板列表失败:', error);
			}
		},
		onOcrChange() {
			const selectedOcr = this.selectedOcr;
			if (selectedOcr) {
				this.node.ocrParams.ocrTitle = selectedOcr.ocrTitle;
			}
		},
	},
};
</script>

<style scoped>
.w-full {
	margin-right: 15px;
}
</style>
