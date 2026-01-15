<template>
	<div>
		<div class="output-params">
			<!-- 输入参数 -->
			<div class="input-params">
				<div v-for="(param, index) in inputParams" :key="index" class="param-item">
					<svg-icon :size="24" class="param-icon" name="local-var" />
					<span class="param-name">{{ param.name }}</span>
				</div>
			</div>

			<!-- 循环次数 -->
			<div class="param-item">
				<svg-icon :size="24" class="param-icon" name="local-loop" />
				<span class="param-value">最大循环: {{ node.loopParams?.maxIterations || 10 }}次</span>
			</div>

			<!-- 子节点数量 -->
			<div class="param-item">
				<svg-icon :size="20" class="param-icon" name="local-node" />
				<span class="param-value">子节点: {{ childNodesCount }}个</span>
			</div>
		</div>
	</div>
</template>

<script>
import common from './common.ts';
export default {
	name: 'LoopNode',
	mixins: [common],
	computed: {
		childNodesCount() {
			return this.node.loopParams?.childNodes?.length || 0;
		},
	},
};
</script>

<style scoped>
/* 添加样式 */
.output-params {
	padding: 8px 12px;
}

.param-item {
	display: flex;
	align-items: center;
	margin-bottom: 4px;
	padding: 3px 10px;
	font-size: 13px;
	color: #333;
	border-radius: 4px;
	font-size: 12px;
	background-color: rgb(242, 244, 247);
}

.param-icon {
	color: rgb(41 112 255);
	font-weight: bold;
	margin-right: 6px;
}

.param-name {
	padding: 2px 5px;
	box-sizing: border-box;
	margin-right: 4px;
	font-size: 10px;
	font-weight: bold;
	border-radius: 4px;
}

.param-value {
	color: #666;
	font-weight: 500;
	font-size: 12px;
}

.input-params {
	margin-bottom: 4px;
}
</style>
