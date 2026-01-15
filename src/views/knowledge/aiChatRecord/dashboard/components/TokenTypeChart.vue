<template>
	<div class="w-full h-64">
		<v-chart v-if="data?.data?.length" :option="chartOption" autoresize />
		<div v-else class="flex items-center justify-center h-full text-base-content/50">暂无数据</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { TokenTypeData } from '../types/dashboard';

use([BarChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);

interface Props {
	data: TokenTypeData | null;
}

const props = defineProps<Props>();

const chartOption = computed(() => {
	if (!props.data?.data?.length) return {};

	const dates = props.data.data.map((item) => item.date);
	const systemTokens = props.data.data.map((item) => item.systemTokens);
	const userTokens = props.data.data.map((item) => item.userTokens);

	return {
		tooltip: {
			trigger: 'axis',
			axisPointer: { type: 'shadow' },
			backgroundColor: 'rgba(255, 255, 255, 0.95)',
			borderRadius: 8,
			padding: 12,
			textStyle: { color: '#333' },
		},
		legend: {
			data: ['系统配额', '用户配额'],
			top: 5,
		},
		grid: {
			left: '3%',
			right: '4%',
			bottom: '3%',
			top: '15%',
			containLabel: true,
		},
		xAxis: {
			type: 'category',
			data: dates,
			axisLine: { show: false },
			axisTick: { show: false },
		},
		yAxis: {
			type: 'value',
			splitLine: {
				lineStyle: { color: '#ebeef5', type: 'dashed' },
			},
		},
		series: [
			{
				name: '系统配额',
				type: 'bar',
				stack: 'total',
				data: systemTokens,
				itemStyle: {
					color: '#3B82F6',
				},
			},
			{
				name: '用户配额',
				type: 'bar',
				stack: 'total',
				data: userTokens,
				itemStyle: {
					color: '#8B5CF6',
				},
			},
		],
	};
});
</script>
