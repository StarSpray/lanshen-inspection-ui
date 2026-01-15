<template>
	<div>
		<div class="output-params">
			<div class="input-params">
				<div v-for="(param, index) in inputParams" :key="index" class="param-item">
					<svg-icon :size="24" class="param-icon" name="local-var" />
					<span class="param-name">{{ param.name }}</span>
				</div>
			</div>
			<div v-if="node.imageGenParams?.model" class="param-item">
				<svg-icon :size="24" class="param-icon" name="local-llm" />
				<span class="param-value">{{ node.imageGenParams.model || '未选择模型' }}</span>
			</div>
			<div v-if="node.imageGenParams?.imageSize" class="param-item">
				<svg-icon :size="24" class="param-icon" name="local-var" />
				<span class="param-value">{{ node.imageGenParams.imageSize }}</span>
			</div>
		</div>
	</div>
</template>

<script>
import common from './common.ts';
export default {
	name: 'ImageGenNode',
	mixins: [common],
};
</script>

<style scoped>
.output-params {
	padding: 8px 12px;
}

.param-item {
	display: flex;
	align-items: center;
	margin-bottom: 4px;
	padding: 3px 10px;
	font-size: 12px;
	color: #333;
	border-radius: 4px;
	background-color: rgb(242, 244, 247);
}
.param-icon {
	color: rgb(41 112 255);
	font-weight: bold;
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
}
</style>
