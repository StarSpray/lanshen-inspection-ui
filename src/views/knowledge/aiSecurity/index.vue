<template>
	<div class="layout-padding">
		<div class="layout-padding-auto layout-padding-view">
			<!-- 页面头部 -->
			<div class="mb-6">
				<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					<div>
						<h1 class="text-2xl font-bold mb-1">工作场所安全分析</h1>
						<p class="text-sm opacity-70">使用AI技术识别工作场所中的安全隐患和风险点</p>
					</div>
					<div class="flex items-center gap-2">
						<a
							href="https://minio.inspection.vip/oss/202509/ai-security.png"
							target="_blank"
							class="btn btn-sm btn-outline gap-2"
						>
							<el-icon><Download /></el-icon>
							测试图片
						</a>
					</div>
				</div>
			</div>

			<!-- 主要内容区域 -->
			<div class="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-6 h-auto xl:h-[calc(100vh-180px)]">
				<!-- 左侧：图片上传和分析区域 -->
				<div class="card bg-base-100 shadow-xl overflow-hidden h-full flex flex-col">
					<!-- 卡片头部 - 操作按钮 -->
					<div class="card-body p-4 sm:p-6 flex-none">
						<div class="flex flex-wrap items-center justify-between gap-3">
							<!-- 可视化模式切换 -->
							<div class="tabs tabs-boxed">
								<a
									class="tab gap-2"
									:class="{ 'tab-active': visualizationMode === 'area' }"
									@click="setVisualizationMode('area')"
								>
									<el-icon><PriceTag /></el-icon>
									<span class="hidden sm:inline">区域标记</span>
								</a>
								<a
									class="tab gap-2"
									:class="{ 'tab-active': visualizationMode === 'heatmap' }"
									@click="setVisualizationMode('heatmap')"
								>
									<el-icon><TrendCharts /></el-icon>
									<span class="hidden sm:inline">热力图</span>
								</a>
							</div>

							<!-- 主要操作按钮 -->
							<div class="btn-group">
								<button
									class="btn btn-primary gap-2 mr-2"
									:class="{ 'loading': isAnalyzing }"
									@click="analyzeImage"
									:disabled="!uploadedImage || isAnalyzing"
								>
									<el-icon v-if="!isAnalyzing"><Search /></el-icon>
									{{ isAnalyzing ? '分析中...' : '分析风险' }}
								</button>
								<button
									v-if="uploadedImage"
									class="btn btn-outline gap-2"
									@click="reuploadImage"
									:disabled="isAnalyzing"
								>
									<el-icon><Upload /></el-icon>
									<span class="hidden sm:inline">重新上传</span>
								</button>
							</div>
						</div>
					</div>

					<div class="divider my-0"></div>

					<!-- 图片上传和可视化区域 -->
					<div class="flex-1 overflow-y-auto p-4 sm:p-6">
						<!-- 上传区域 -->
						<div v-if="!uploadedImage" class="h-full min-h-[400px]">
							<el-upload
								ref="uploadRef"
								:file-list="fileList"
								:auto-upload="false"
								:accept="acceptedFormats"
								:limit="1"
								:on-change="handleFileChange"
								class="w-full h-full"
								drag
							>
								<div class="flex flex-col items-center justify-center h-full min-h-[400px] px-4">
									<div class="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
										<el-icon class="text-primary" size="48">
											<Upload />
										</el-icon>
									</div>
									<div class="text-center">
										<p class="text-lg font-semibold mb-2">上传工作场所照片</p>
										<p class="text-base mb-4 opacity-70">点击浏览或拖拽文件到此处上传</p>
										<div class="flex flex-wrap gap-2 justify-center">
											<span class="badge badge-outline">PNG</span>
											<span class="badge badge-outline">JPG</span>
											<span class="badge badge-outline">WEBP</span>
											<span class="badge badge-outline">最大 5MB</span>
										</div>
									</div>
								</div>
							</el-upload>
						</div>

						<!-- 图片预览区域 -->
						<div v-else class="relative w-full rounded-lg overflow-hidden border-2 border-base-300 bg-base-200 min-h-[400px]">
							<ImageVisualizer
								:image-url="uploadedImage"
								:hazards="analysisResult?.hazards || []"
								:regions="analysisResult?.regions || []"
								:visualization-mode="visualizationMode"
								:highlighted-risk-id="highlightedRisk?.id"
								:is-loading="isAnalyzing"
								:full-size="true"
								@risk-click="onRiskClick"
								@risk-hover="onRiskHighlight"
							/>
						</div>
					</div>
				</div>

				<!-- 右侧：配置和分析结果区域 -->
				<div class="flex flex-col gap-1 h-full overflow-hidden border border-gray-100 dark:border-gray-700 rounded-lg">
					<!-- 配置卡片 - 只在没有分析结果时显示 -->
					<div v-if="!analysisResult" class="card bg-base-100 shadow-xl flex-none">
						<div class="card-body p-4 sm:p-6">
							<h2 class="card-title text-base mb-4">分析配置</h2>

							<!-- 模型选择 -->
							<div class="form-control mb-4">
								<label class="label">
									<span class="label-text font-medium">AI模型</span>
								</label>
								<ModelList :model-type="['Vision']" />
							</div>

							<div class="divider my-2"></div>

							<!-- 安全级别选择 -->
							<div class="form-control">
								<label class="label">
									<span class="label-text font-medium">安全级别</span>
									<span class="label-text-alt">检测灵敏度</span>
								</label>
								<el-select
									v-model="securityLevel"
									placeholder="选择安全级别"
									class="w-full"
									@change="onSecurityLevelChange"
								>
									<el-option
										v-for="level in securityLevels"
										:key="level.value"
										:label="level.label"
										:value="level.value"
									/>
								</el-select>
								<label class="label">
									<span class="label-text-alt">
										级别越高，检测越严格
									</span>
								</label>
							</div>
						</div>
					</div>

					<!-- 统计卡片 - 只在有分析结果时显示 -->
					<div v-if="analysisResult" class="stats stats-vertical shadow-xl flex-none">
						<div class="stat">
							<div class="stat-figure opacity-50">
								<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="w-8 h-8 stroke-current">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
								</svg>
							</div>
							<div class="stat-title">总风险数</div>
							<div class="stat-value">{{ analysisResult.hazards?.length || 0 }}</div>
							<div class="stat-desc">已识别的安全隐患</div>
						</div>

						<div class="stat">
							<div class="stat-figure text-error">
								<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="w-8 h-8 stroke-current">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
								</svg>
							</div>
							<div class="stat-title">高风险</div>
							<div class="stat-value text-error">{{ getHighRiskCount() }}</div>
							<div class="stat-desc">需要立即处理</div>
						</div>
					</div>

					<!-- 安全分析结果区域 -->
					<div class="card bg-base-100 shadow-xl flex-1 min-h-0 overflow-hidden">
						<div class="card-body p-0 h-full flex flex-col">
							<div class="flex-1 overflow-y-auto">
								<div v-if="!analysisResult" class="flex flex-col items-center justify-center h-full p-8 text-center">
									<div class="w-20 h-20 rounded-full bg-base-300 flex items-center justify-center mb-4">
										<el-icon class="text-base-content/50" size="40">
											<Document />
										</el-icon>
									</div>
									<p class="text-base font-medium mb-2">暂无分析结果</p>
									<p class="text-sm opacity-70">上传图片并点击"分析风险"开始检测</p>
								</div>

								<AnalysisResults
									v-else
									:analysis-data="analysisResult"
									:analysis-id="analysisId"
									:highlighted-risk-id="highlightedRisk?.id"
									@risk-highlight="onRiskHighlight"
									@report-export="onReportExport"
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="AiSecurity">
import { nextTick } from 'vue'
import { useMessage } from '/@/hooks/message'
import { Local } from '/@/utils/storage'
import {
	Upload,
	Search,
	Document,
	PriceTag,
	TrendCharts,
	Download
} from '@element-plus/icons-vue'
import ImageVisualizer from '/@/views/knowledge/aiSecurity/components/ImageVisualizer.vue'
import AnalysisResults from '/@/views/knowledge/aiSecurity/components/AnalysisResults.vue'
import { NextLoading } from '/@/utils/loading'
import type { BackendAnalysisResult, AnalyzeImageRequest } from '/@/api/knowledge/aiSecurity'
import  { analyzeImage as analyzeImageApi } from '/@/api/knowledge/aiSecurity'
import ModelList from '/@/views/knowledge/aiChat/components/widgets/modelList.vue'

// 响应式数据
const visualizationMode = ref<'area' | 'heatmap'>('area')
const uploadedImage = ref('')
const fileList = ref([])
const isAnalyzing = ref(false)
const analysisResult = ref<BackendAnalysisResult | null>(null)
const highlightedRisk = ref<any | null>(null)
const analysisId = ref<string>('')

// 配置相关数据
const selectedModel = ref('standard')
const securityLevel = ref<'1' | '3' | '5'>('1')

// 安全级别列表
const securityLevels = ref([
	{ value: '1', label: '低 (宽松检测)' },
	{ value: '3', label: '中 (标准检测)' },
	{ value: '5', label: '高 (严格检测)' },
])

// 上传配置

const acceptedFormats = 'image/png,image/jpg,image/jpeg,image/webp'

const setVisualizationMode = (mode: 'area' | 'heatmap') => {
	visualizationMode.value = mode
}


const onSecurityLevelChange = (level: '1' | '3' | '5') => {
	securityLevel.value = level
}

const handleFileChange = (file: any) => {
	// 验证文件类型和大小
	if (!file.raw || !file.raw.type.startsWith('image/')) {
		useMessage().error('只能上传图片文件!')
		return
	}

	if (file.raw.size / 1024 / 1024 > 5) {
		useMessage().error('图片大小不能超过 5MB!')
		return
	}

	// 转换为 base64
	const reader = new FileReader()
	reader.onload = (e) => {
		const result = e.target?.result as string
		if (result) {
			uploadedImage.value = result
			useMessage().success('图片加载成功!')
		}
	}
	reader.readAsDataURL(file.raw)
}

const reuploadImage = () => {
	// 清空当前图片和分析结果
	uploadedImage.value = ''
	fileList.value = []
	analysisResult.value = null
	highlightedRisk.value = null
	
	// 触发上传组件的点击事件
	nextTick(() => {
		const uploadRef = document.querySelector('.el-upload__input') as HTMLInputElement
		if (uploadRef) {
			uploadRef.click()
		}
	})
}

const analyzeImage = async () => {
	if (!uploadedImage.value) {
		useMessage().warning('请先上传图片!')
		return
	}

	isAnalyzing.value = true
	try {
		const requestParams: AnalyzeImageRequest = {
			imageBase64: uploadedImage.value,
			modelName: Local.get('selectedAiModel:Vision')?.name || selectedModel.value,
			securityLevel: securityLevel.value,
		}
		const { data } = await analyzeImageApi(requestParams)

		// 解析 JSON 字符串，直接使用后台数据结构
		const backendData: BackendAnalysisResult = JSON.parse(data)
		
		// 生成分析ID
		analysisId.value = `analysis_${Date.now()}`
		
		// 直接使用后台数据
		analysisResult.value = backendData
		useMessage().success('安全分析完成!')
	} catch (error) {
		useMessage().error('分析失败，请重试!')
		console.error('Analysis error:', error)
	} finally {
		isAnalyzing.value = false
	}
}

// 事件处理方法
const onRiskClick = (hazard: any) => {
	if (hazard) {
		highlightedRisk.value = highlightedRisk.value?.id === hazard.id ? null : hazard
	} else {
		highlightedRisk.value = null
	}
}

const onRiskHighlight = (hazard: any | null) => {
	highlightedRisk.value = hazard
}

const onReportExport = (format: 'pdf' | 'json') => {
	useMessage().info(`正在导出${format.toUpperCase()}报告...`)
}

// 计算高风险数量
const getHighRiskCount = () => {
	if (!analysisResult.value?.hazards) return 0
	return analysisResult.value.hazards.filter(hazard => {
		const severity = hazard.risk.severity.toLowerCase()
		return severity === 'high' || severity === '高' || severity === '高风险'
	}).length
}

onMounted(() => {
  // 初始化逻辑
  NextLoading.done()
})
</script>

