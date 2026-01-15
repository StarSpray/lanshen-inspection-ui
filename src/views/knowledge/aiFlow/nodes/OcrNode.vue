<template>
	<div>
		<div class="output-params">
			<div class="input-params">
				<div class="param-item">
					<svg-icon :size="24" class="param-icon" name="local-var" />
					<span class="param-name">imageUrl</span>
				</div>
			</div>
			<div class="param-item">
				<svg-icon :size="24" class="param-icon" name="local-ocr" />
				<span class="param-value">{{ node.ocrParams?.ocrTitle || node.ocrParams?.ocrId || '未选择模板' }}</span>
			</div>
		</div>
	</div>
</template>

<script>
import common from './common.ts';
export default {
	name: 'OcrNode',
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
