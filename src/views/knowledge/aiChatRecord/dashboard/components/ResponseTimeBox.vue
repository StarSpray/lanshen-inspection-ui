<template>
	<div class="w-full h-80">
		<v-chart v-if="data?.models?.length" :option="chartOption" autoresize />
		<div v-else class="flex items-center justify-center h-full text-base-content/50">暂无数据</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { BoxplotChart, ScatterChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, DatasetComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { ResponseTimeData } from '../types/dashboard';

use([BoxplotChart, ScatterChart, GridComponent, TooltipComponent, DatasetComponent, CanvasRenderer]);

interface Props {
	data: ResponseTimeData | null;
}

const props = defineProps<Props>();

const chartOption = computed(() => {
	if (!props.data?.models?.length) return {};

	const models = props.data.models;
	const modelNames = models.map((m) => m.model);
	// 将毫秒转换为秒,保留两位小数
	const boxData = models.map((m) => [
		Number((m.min / 1000).toFixed(2)),
		Number((m.q1 / 1000).toFixed(2)),
		Number((m.median / 1000).toFixed(2)),
		Number((m.q3 / 1000).toFixed(2)),
		Number((m.max / 1000).toFixed(2)),
	]);
	const outliers = models.flatMap((m, index) => m.outliers.map((value) => [index, Number((value / 1000).toFixed(2))]));

	return {
		tooltip: {
			trigger: 'item',
			axisPointer: { type: 'shadow' },
			backgroundColor: 'rgba(255, 255, 255, 0.95)',
			borderRadius: 8,
			padding: 12,
			textStyle: { color: '#333' },
		},
		grid: {
			left: '10%',
			right: '10%',
			bottom: '15%',
			top: '5%',
			containLabel: true,
		},
		xAxis: {
			type: 'category',
			data: modelNames,
			axisLine: { show: false },
			axisTick: { show: false },
		},
		yAxis: {
			type: 'value',
			name: '响应时间(s)',
			splitLine: {
				lineStyle: { color: '#ebeef5', type: 'dashed' },
			},
		},
		series: [
			{
				name: '箱线图',
				type: 'boxplot',
				data: boxData,
				itemStyle: {
					color: '#3B82F6',
					borderColor: '#1E40AF',
				},
				tooltip: {
					formatter: (params: any) => {
						const data = params.data;
						return `
                ${params.name}<br/>
                最大值: ${data[5]}s<br/>
                上四分位: ${data[4]}s<br/>
                中位数: ${data[3]}s<br/>
                下四分位: ${data[2]}s<br/>
                最小值: ${data[1]}s
              `;
					},
				},
			},
			{
				name: '异常值',
				type: 'scatter',
				data: outliers,
				itemStyle: {
					color: '#EF4444',
				},
			},
		],
	};
});
</script>
