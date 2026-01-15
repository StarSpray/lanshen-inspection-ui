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

			<!-- 模型信息 -->
			<div class="param-item">
				<svg-icon :size="24" class="param-icon" name="local-llm" />
				<span class="param-value">{{ node.structuredParams.modelConfig.model || '未配置模型' }}</span>
			</div>

			<!-- JSON 字段列表 -->
			<div v-if="node.structuredParams.jsonFields && node.structuredParams.jsonFields.length > 0" class="json-fields">
				<div class="param-item json-header">
					<svg-icon :size="20" class="param-icon" name="local-code" />
					<span class="param-value">JSON Schema</span>
				</div>
				<div v-for="(field, index) in node.structuredParams.jsonFields" :key="index" class="field-item">
					<span class="field-name">{{ field.name }}</span>
					<span class="field-type">{{ field.type }}</span>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import common from './common.ts';
export default {
	name: 'StructuredNode',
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
}

.json-fields {
	margin-top: 6px;
	border-top: 1px solid #e4e7ed;
	padding-top: 6px;
}

.json-header {
	background-color: #ecf5ff;
	color: #409eff;
	margin-bottom: 6px;
}

.field-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 4px 10px;
	margin-bottom: 2px;
	font-size: 11px;
	background-color: #f5f7fa;
	border-radius: 3px;
}

.field-name {
	font-weight: 600;
	color: #333;
}

.field-type {
	color: #909399;
	font-size: 10px;
	background-color: #e4e7ed;
	padding: 2px 6px;
	border-radius: 2px;
}
</style>
