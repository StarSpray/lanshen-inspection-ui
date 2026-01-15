
<template>
	<div class="w-full h-full flex flex-col  rounded-none overflow-hidden relative">
		<!-- 头部统计和清空按钮 -->
		<div class="flex items-center justify-between px-4">
			<div class="flex items-center gap-2">
				<el-icon class="text-base text-[#1d9bf0] animate-pulse"><Check /></el-icon>
				<span class="text-sm font-semibold">已选</span>
				<el-tag type="primary" size="small" class="!font-semibold !text-xs !h-5 !px-2 !rounded-full">{{ total }}</el-tag>
			</div>
			<el-button 
				type="danger" 
				size="small" 
				text 
				@click="emits('del')"
				:disabled="total === 0"
				class="px-3 py-1.5 h-7 text-xs rounded-md transition-all duration-300 bg-[rgba(244,33,46,0.1)] border border-[rgba(244,33,46,0.3)] text-[#f4212e] hover:bg-[rgba(244,33,46,0.2)] hover:border-[#f4212e] hover:text-[#f4212e] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(244,33,46,0.3)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
			>
				<el-icon class="mr-1 text-xs"><Delete /></el-icon>
				<span>清空</span>
			</el-button>
		</div>

		<!-- 已选项列表 -->
		<div class="flex-1 overflow-hidden flex flex-col">
			<div v-if="total === 0" class="flex-1 flex flex-col items-center justify-center py-10 px-5 text-[var(--next-text-color-placeholder)]">
				<el-icon class="text-5xl mb-4 opacity-60 animate-bounce"><Box /></el-icon>
				<p class="text-sm m-0 text-[var(--next-text-color-placeholder)]">暂无选中项</p>
			</div>
			
			<div v-else class="flex-1 overflow-y-auto py-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[var(--next-border-color)] hover:scrollbar-thumb-[var(--next-text-color-regular)] scrollbar-thumb-rounded">
				<template v-for="{ type, data, cancel } in list" :key="type">
					<!-- 角色 -->
					<div v-if="type === 'role'" class="mb-2">
						<div v-for="item in data" :key="item.id" class="mx-3 my-0.5 rounded-lg transition-all duration-300 relative hover:bg-[var(--next-color-hover)] hover:-translate-x-0.5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.1)] animate-[slideInRight_0.3s_ease-out]">
							<div class="flex items-center p-3 gap-3">
								<div class="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-300 flex-shrink-0 bg-primary text-white">
									<el-icon class="text-base"><Share /></el-icon>
								</div>
								<div class="flex-1 min-w-0">
									<div class="text-sm font-medium mb-0.5 overflow-hidden text-ellipsis whitespace-nowrap">{{ item.name || item.roleName || '未命名角色' }}</div>
									<div class="text-xs opacity-80">角色</div>
								</div>
								<el-button 
									size="small" 
									text 
									@click="cancel(item)" 
									:icon="CircleClose"
									class="p-1 w-7 h-7 rounded-md transition-all duration-300 opacity-60 bg-transparent border-none hover:opacity-100 hover:bg-[rgba(244,33,46,0.1)] hover:text-[#f4212e] hover:scale-110 hover:animate-[shake_0.5s_ease-in-out]"
								/>
							</div>
						</div>
					</div>

					<!-- 岗位 -->
					<div v-if="type === 'post'" class="mb-2">
						<div v-for="item in data" :key="item.id" class="mx-3 my-0.5 rounded-lg transition-all duration-300 relative hover:bg-[var(--next-color-hover)] hover:-translate-x-0.5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.1)] animate-[slideInRight_0.3s_ease-out]">
							<div class="flex items-center p-3 gap-3">
								<div class="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-300 flex-shrink-0 bg-primary text-white">
									<el-icon class="text-base"><Briefcase /></el-icon>
								</div>
								<div class="flex-1 min-w-0">
									<div class="text-sm font-medium mb-0.5 overflow-hidden text-ellipsis whitespace-nowrap">{{ item.name || item.postName || '未命名岗位' }}</div>
									<div class="text-xs opacity-80">岗位</div>
								</div>
								<el-button 
									size="small" 
									text 
									@click="cancel(item)" 
									:icon="CircleClose"
									class="p-1 w-7 h-7 rounded-md transition-all duration-300 opacity-60 bg-transparent border-none hover:opacity-100 hover:bg-[rgba(244,33,46,0.1)] hover:text-[#f4212e] hover:scale-110 hover:animate-[shake_0.5s_ease-in-out]"
								/>
							</div>
						</div>
					</div>

					<!-- 部门 -->
					<div v-if="type === 'dept'" class="mb-2">
						<div v-for="item in data" :key="item.id" class="mx-3 my-0.5 rounded-lg transition-all duration-300 relative hover:bg-[var(--next-color-hover)] hover:-translate-x-0.5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.1)] animate-[slideInRight_0.3s_ease-out]">
							<div class="flex items-center p-3 gap-3">
								<div class="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-300 flex-shrink-0 bg-primary text-white">
									<el-icon class="text-base"><Grid /></el-icon>
								</div>
								<div class="flex-1 min-w-0">
									<div class="text-sm font-medium mb-0.5 overflow-hidden text-ellipsis whitespace-nowrap">{{ item.name }}</div>
									<div class="text-xs opacity-80">部门</div>
								</div>
								<el-button 
									size="small" 
									text 
									@click="cancel(item)" 
									:icon="CircleClose"
									class="p-1 w-7 h-7 rounded-md transition-all duration-300 opacity-60 bg-transparent border-none hover:opacity-100 hover:bg-[rgba(244,33,46,0.1)] hover:text-[#f4212e] hover:scale-110 hover:animate-[shake_0.5s_ease-in-out]"
								/>
							</div>
						</div>
					</div>

					<!-- 用户 -->
					<div v-if="type === 'user'" class="mb-2">
						<div v-for="item in data" :key="item.id" class="mx-3 my-0.5 rounded-lg transition-all duration-300 relative hover:bg-[var(--next-color-hover)] hover:-translate-x-0.5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.1)] animate-[slideInRight_0.3s_ease-out]">
							<div class="flex items-center p-3 gap-3">
								<div class="w-8 h-8 rounded-full overflow-hidden transition-all duration-300 flex-shrink-0 flex items-center justify-center bg-[var(--next-color-hover)] shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
									<upload-img v-model:image-url="item.avatar" disabled width="32px" height="32px" />
								</div>
								<div class="flex-1 min-w-0">
									<div class="text-sm font-medium mb-0.5 overflow-hidden text-ellipsis whitespace-nowrap">{{ item.name }}</div>
									<div class="text-xs opacity-80">用户</div>
								</div>
								<el-button 
									size="small" 
									text 
									@click="cancel(item)" 
									:icon="CircleClose"
									class="p-1 w-7 h-7 rounded-md transition-all duration-300 opacity-60 bg-transparent border-none hover:opacity-100 hover:bg-[rgba(244,33,46,0.1)] hover:text-[#f4212e] hover:scale-110 hover:animate-[shake_0.5s_ease-in-out]"
								/>
							</div>
						</div>
					</div>
				</template>
			</div>
		</div>
	</div>
</template>
<script setup>
import { CircleClose, Grid, Share, Briefcase, Check, Delete, Box } from '@element-plus/icons-vue';
import UploadImg from '/@/components/Upload/Image.vue';

defineProps({
	total: {
		type: Number,
		default: 0,
	},
	list: {
		type: Array,
		default: () => [{ type: 'role', data, cancel }],
	},
});
let emits = defineEmits(['del']);
</script>


