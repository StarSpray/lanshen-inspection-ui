<template>
	<div class="min-h-screen bg-base-200 p-4">
		<!-- 顶部工具栏 -->
		<div class="flex justify-between items-center mb-6">
			<h1 class="text-2xl font-bold text-base-content">AI使用情况看板</h1>

			<!-- 时间范围选择器 -->
			<div class="flex gap-2">
				<div class="join">
					<button
						v-for="preset in datePresets"
						:key="preset.value"
						class="btn btn-sm join-item"
						:class="{ 'btn-primary': selectedPreset === preset.value }"
						@click="handlePresetChange(preset.value)"
					>
						{{ preset.label }}
					</button>
				</div>

				<button class="btn btn-sm btn-circle" @click="refreshAll" :disabled="loading">
					<span class="loading loading-spinner" v-if="loading"></span>
					<svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
						/>
					</svg>
				</button>
			</div>
		</div>

		<!-- 核心指标卡片 -->
		<StatCards :data="overviewData" class="mb-6" />

		<!-- 主图表区域 -->
		<div class="grid grid-cols-1 xl:grid-cols-5 gap-4 mb-4">
			<!-- 第一行左侧: Token使用趋势 (60%) -->
			<div class="card bg-base-100 shadow-md xl:col-span-3">
				<div class="card-body">
					<h2 class="card-title text-lg">Token使用趋势</h2>
					<TokenTrendChart :data="tokenTrendData" />
				</div>
			</div>

			<!-- 第一行右侧: LLM调用状态 (40%) -->
			<div class="card bg-base-100 shadow-md xl:col-span-2">
				<div class="card-body">
					<h2 class="card-title text-lg">LLM调用状态</h2>
					<LLMStatusChart :data="llmStatusData" />
				</div>
			</div>

			<!-- 第二行左侧: 用户活跃度排行 (60%) -->
			<div class="card bg-base-100 shadow-md xl:col-span-3">
				<div class="card-body">
					<h2 class="card-title text-lg">用户活跃度排行</h2>
					<UserRankingChart :data="userRankingData" />
				</div>
			</div>

			<!-- 第二行右侧: 模型使用分布 (40%) -->
			<div class="card bg-base-100 shadow-md xl:col-span-2">
				<div class="card-body">
					<h2 class="card-title text-lg">模型使用分布</h2>
					<ModelDistChart :data="modelDistData" />
				</div>
			</div>
		</div>

		<!-- 中层图表 2列 -->
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
			<div class="card bg-base-100 shadow-md">
				<div class="card-body">
					<h2 class="card-title text-lg">知识库使用统计</h2>
					<DatasetUsageChart :data="datasetUsageData" />
				</div>
			</div>

			<div class="card bg-base-100 shadow-md">
				<div class="card-body">
					<h2 class="card-title text-lg">网络搜索使用</h2>
					<WebSearchGauge :data="webSearchData" />
				</div>
			</div>
		</div>

		<!-- 底部图表 2列 -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
			<div class="card bg-base-100 shadow-md">
				<div class="card-body">
					<h2 class="card-title text-lg">响应时间分布</h2>
					<ResponseTimeBox :data="responseTimeData" />
				</div>
			</div>

			<div class="card bg-base-100 shadow-md">
				<div class="card-body">
					<h2 class="card-title text-lg">时段活跃度热力图</h2>
					<HeatmapChart :data="heatmapData" />
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts" name="ai-dashboard">
import { ref, onMounted } from 'vue';
import { useDashboard } from './composables/useDashboard';
import type { DateRangePreset } from './types/dashboard';

// 组件导入
import StatCards from './components/StatCards.vue';
import TokenTrendChart from './components/TokenTrendChart.vue';
import UserRankingChart from './components/UserRankingChart.vue';
import ModelDistChart from './components/ModelDistChart.vue';
import DatasetUsageChart from './components/DatasetUsageChart.vue';
import LLMStatusChart from './components/LLMStatusChart.vue';
import WebSearchGauge from './components/WebSearchGauge.vue';
import ResponseTimeBox from './components/ResponseTimeBox.vue';
import HeatmapChart from './components/HeatmapChart.vue';

// 状态管理
const {
	loading,
	overviewData,
	tokenTrendData,
	userRankingData,
	modelDistData,
	llmStatusData,
	datasetUsageData,
	heatmapData,
	responseTimeData,
	webSearchData,
	setDateRangePreset,
	refreshAll,
} = useDashboard();

// 时间预设选项
const datePresets = [
	{ label: '今日', value: 'today' as DateRangePreset },
	{ label: '近7天', value: 'last7days' as DateRangePreset },
	{ label: '近30天', value: 'last30days' as DateRangePreset },
	{ label: '近90天', value: 'last90days' as DateRangePreset },
];

const selectedPreset = ref<DateRangePreset>('last7days');

// 处理预设变化
function handlePresetChange(preset: DateRangePreset) {
	selectedPreset.value = preset;
	setDateRangePreset(preset);
}

// 初始化加载
onMounted(() => {
	refreshAll();
});
</script>
