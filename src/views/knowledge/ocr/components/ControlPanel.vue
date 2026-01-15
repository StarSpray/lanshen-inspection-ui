<template>
	<div class="flex flex-col gap-3 w-full">
		<button class="btn btn-primary btn-block" v-if="!isPreview" @click="$emit('saveData')">
			<el-icon><Document /></el-icon>
			保存数据
		</button>
		<button
			class="btn btn-success btn-block"
			v-if="isPreview"
			@click="$emit('parseData')"
			:disabled="isParsing || !hasImage"
		>
			<span v-if="isParsing" class="loading loading-spinner loading-sm"></span>
			<el-icon v-else><Connection /></el-icon>
			{{ isParsing ? '解析中...' : '解析数据' }}
		</button>
		<button class="btn btn-warning btn-block" @click="$emit('clearAll')">
			<el-icon><Delete /></el-icon>
			清空图片
		</button>
	</div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue';
defineProps({
	isPreview: Boolean,
	isParsing: Boolean,
	hasImage: Boolean,
});
</script>
