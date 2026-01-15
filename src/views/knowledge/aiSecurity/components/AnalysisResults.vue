<template>
	<div class="flex flex-col gap-4 h-full overflow-y-auto p-4 sm:p-6">
		<!-- 非工地场景提示 -->
		<div v-if="!analysisData.isConstructionScene" class="alert alert-warning shadow-lg">
			<div>
				<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current flex-shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
				</svg>
				<div>
					<h3 class="font-bold">非目标图片</h3>
					<div class="text-sm mt-1">{{ analysisData.caption }}</div>
					<div class="text-xs mt-2 opacity-70">当前图片不是工地场景，无法进行安全风险分析。请上传工地相关的工作场所照片。</div>
				</div>
			</div>
		</div>

		<!-- 工地场景分析结果 -->
		<div v-else>
			<!-- 图像描述 -->
			<div class="alert shadow-sm bg-base-200">
				<div>
					<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current flex-shrink-0 h-5 w-5 opacity-70" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
					<div>
						<h3 class="font-semibold text-sm">工地场景识别</h3>
						<div class="text-xs mt-1 opacity-70">{{ analysisData.caption }}</div>
					</div>
				</div>
			</div>

			<!-- 已识别的风险列表 -->
			<div>
				<div class="flex flex-col gap-2 mt-1">
					<div
						v-for="hazard in filteredHazards"
						:key="hazard.id"
						class="collapse collapse-arrow bg-base-200 shadow-sm hover:shadow-md transition-all duration-200"
						:class="{
							'collapse-open': expandedRisks.includes(hazard.id),
							'ring-2 ring-error': highlightedRiskId === hazard.id && hazard.risk.severity === 'HIGH',
							'ring-2 ring-base-content/20': highlightedRiskId === hazard.id && hazard.risk.severity !== 'HIGH'
						}"
					>
						<input
							type="checkbox"
							:checked="expandedRisks.includes(hazard.id)"
							@change="toggleRiskExpansion(hazard.id)"
						/>
						<div
							class="collapse-title pr-12"
							@mouseenter="onCardHover(hazard.id, true)"
							@mouseleave="onCardHover(hazard.id, false)"
						>
							<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
								<div class="flex-1">
									<div class="flex items-center gap-2 mb-2">
										<span class="badge badge-ghost badge-sm">{{ hazard.id }}</span>
										<span class="text-sm font-medium">{{ hazard.hazard }}</span>
									</div>
									<div class="flex gap-2">
										<span
											class="badge badge-sm"
											:class="{
												'badge-error': hazard.risk.severity === 'HIGH',
												'badge-ghost': hazard.risk.severity !== 'HIGH'
											}"
										>
											{{ getRiskLevelText(hazard.risk.severity) }}
										</span>
									</div>
								</div>
								<button
									class="btn btn-xs btn-circle btn-ghost"
									:class="{ 'btn-error': highlightedRiskId === hazard.id && hazard.risk.severity === 'HIGH' }"
									@click.stop="highlightRisk(hazard)"
									title="在图片中高亮显示"
								>
									<el-icon><View /></el-icon>
								</button>
							</div>
						</div>
						<div class="collapse-content">
							<div class="divider my-2"></div>

							<!-- 风险描述 -->
							<div class="mb-4">
								<h4 class="text-xs font-semibold mb-2 opacity-70">风险描述</h4>
								<p class="text-sm leading-relaxed">{{ hazard.risk.reason }}</p>
							</div>

							<!-- 风险评估 -->
							<div class="mb-4">
								<h4 class="text-xs font-semibold mb-2 opacity-70">风险评估</h4>
								<div class="flex items-center gap-2">
									<span class="text-sm">严重程度:</span>
									<span
										class="badge"
										:class="{
											'badge-error': hazard.risk.severity === 'HIGH',
											'badge-ghost': hazard.risk.severity !== 'HIGH'
										}"
									>
										{{ getRiskLevelText(hazard.risk.severity) }}
									</span>
								</div>
							</div>

							<!-- 建议的控制措施 -->
							<div>
								<h4 class="text-xs font-semibold mb-2 opacity-70">建议的控制措施</h4>
								<ul class="space-y-2">
									<li
										v-for="(measure, idx) in hazard.decide_controls"
										:key="idx"
										class="flex items-start gap-2 text-sm"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-success flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
										</svg>
										<span class="leading-snug">{{ measure }}</span>
									</li>
								</ul>
							</div>
						</div>
					</div>
				</div>

				<!-- 无风险提示 -->
				<div v-if="filteredHazards.length === 0" class="flex flex-col items-center justify-center py-12 text-center">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-success mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
					<p class="text-sm opacity-70">没有找到符合条件的风险项</p>
				</div>
			</div>

			<!-- 分析统计信息 -->
			<div class="card bg-base-200 shadow-sm mt-1">
				<div class="card-body p-4">
					<div class="grid grid-cols-2 gap-3">
						<div class="stat bg-base-100 rounded-lg p-3 shadow-sm">
							<div class="stat-title text-xs">总风险数</div>
							<div class="stat-value text-lg">{{ analysisData.hazards.length }}</div>
						</div>
						<div class="stat bg-base-100 rounded-lg p-3 shadow-sm">
							<div class="stat-title text-xs">高风险</div>
							<div class="stat-value text-lg text-error">{{ highRiskCount }}</div>
						</div>
						<div class="stat bg-base-100 rounded-lg p-3 shadow-sm">
							<div class="stat-title text-xs">中风险</div>
							<div class="stat-value text-lg">{{ mediumRiskCount }}</div>
						</div>
						<div class="stat bg-base-100 rounded-lg p-3 shadow-sm">
							<div class="stat-title text-xs">低风险</div>
							<div class="stat-value text-lg">{{ lowRiskCount }}</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="AnalysisResults">
import { View } from '@element-plus/icons-vue'
import type { BackendAnalysisResult } from '/@/api/knowledge/aiSecurity'

interface Props {
	analysisData: BackendAnalysisResult
	analysisId?: string
	highlightedRiskId?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
	riskHighlight: [hazard: any | null]
	reportExport: [format: 'pdf' | 'json']
}>()

// 响应式数据
const selectedRiskLevel = ref('')
const expandedRisks = ref<string[]>([])

// 计算属性
const filteredHazards = computed(() => {
	if (!selectedRiskLevel.value) return props.analysisData.hazards
	return props.analysisData.hazards.filter(hazard => hazard.risk.severity === selectedRiskLevel.value)
})

const highRiskCount = computed(() => 
	props.analysisData.hazards.filter(hazard => hazard.risk.severity === 'HIGH').length
)

const mediumRiskCount = computed(() => 
	props.analysisData.hazards.filter(hazard => hazard.risk.severity === 'MEDIUM').length
)

const lowRiskCount = computed(() => 
	props.analysisData.hazards.filter(hazard => hazard.risk.severity === 'LOW').length
)

// 方法
const getRiskTagType = (level: string) => {
	switch (level?.toUpperCase()) {
		case 'HIGH':
			return 'danger'
		case 'MEDIUM':
			return 'warning'
		case 'LOW':
			return 'success'
		default:
			return 'info'
	}
}

const getRiskLevelText = (level: string) => {
	switch (level?.toUpperCase()) {
		case 'HIGH':
			return '高风险'
		case 'MEDIUM':
			return '中风险'
		case 'LOW':
			return '低风险'
		default:
			return level || '未知'
	}
}

const highlightRisk = (hazard: any) => {
	const isCurrentlyHighlighted = props.highlightedRiskId === hazard.id
	emit('riskHighlight', isCurrentlyHighlighted ? null : hazard)
}

const toggleRiskExpansion = (riskId: string) => {
	const index = expandedRisks.value.indexOf(riskId)
	if (index > -1) {
		expandedRisks.value.splice(index, 1)
	} else {
		expandedRisks.value.push(riskId)
	}
}

const onCardHover = (hazardId: string, isHovering: boolean) => {
	// 保留此方法以便未来扩展悬停效果
}
</script>

