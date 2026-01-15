<template>
	<div>
		<!-- 搜索和工具栏 -->
		<div class="flex items-center gap-3 flex-wrap mb-4">
			<el-input
				v-model="searchKeyword"
				placeholder="按关键字、标签搜索，或上传图片以图搜图"
				class="flex-1 min-w-[300px]"
				clearable
				@clear="handleSearch"
				@keyup.enter="handleSearch"
			>
				<template #prefix>
					<el-icon class="text-gray-400"><Search /></el-icon>
				</template>
				<template #append>
					<el-upload
						:action="uploadAction"
						:show-file-list="false"
						:before-upload="handleBeforeImageSearch"
						accept="image/*"
					>
						<el-button icon="PictureFilled">以图搜图</el-button>
					</el-upload>
				</template>
			</el-input>

			<div class="flex items-center gap-2">
				<!-- 文件类型筛选 -->
				<el-select
					v-model="fileTypeFilter"
					placeholder="类型"
					clearable
					@change="handleSearch"
					class="w-[120px]"
				>
					<el-option label="全部" value="" />
					<el-option label="图片" value="image">
						<el-icon class="mr-1"><Picture /></el-icon>
						图片
					</el-option>
					<el-option label="视频" value="video">
						<el-icon class="mr-1"><VideoCamera /></el-icon>
						视频
					</el-option>
					<el-option label="文档" value="document">
						<el-icon class="mr-1"><Document /></el-icon>
						文档
					</el-option>
					<el-option label="音频" value="audio">
						<el-icon class="mr-1"><Headset /></el-icon>
						音频
					</el-option>
				</el-select>

				<!-- 排序 -->
				<el-select v-model="sortBy" @change="handleSearch" class="w-[120px]">
					<el-option label="最新" value="create_time" />
					<el-option label="名称" value="file_name" />
					<el-option label="大小" value="file_size" />
				</el-select>

				<!-- 批量操作 -->
				<el-button
					v-if="selectedCount > 0"
					icon="FolderOpened"
					@click="emit('batchMove')"
				>
					移动({{ selectedCount }})
				</el-button>
				<el-button
					v-if="selectedCount > 0"
					icon="Delete"
					type="danger"
					@click="emit('batchDelete')"
				>
					删除({{ selectedCount }})
				</el-button>
			</div>
		</div>

		<!-- 选择提示 -->
		<div v-if="selectedCount > 0" class="flex items-center justify-between px-4 py-2.5 mb-4 bg-blue-50 dark:bg-[var(--next-color-disabled)] rounded-md">
			<span class="text-sm text-blue-600 dark:text-[#1d9bf0]">
				<el-icon class="mr-1"><Select /></el-icon>
				已选择 <strong>{{ selectedCount }}</strong> 个文件
			</span>
			<el-button link type="primary" @click="emit('cancelSelect')">取消选择</el-button>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

// Props
interface Props {
	selectedCount: number;
	uploadAction?: string;
}

withDefaults(defineProps<Props>(), {
	uploadAction: '/admin/sys-file/upload'
});

// Emits
const emit = defineEmits<{
	search: [params: { keyword: string; fileType: string; sortBy: string }];
	imageSearch: [file: File];
	batchMove: [];
	batchDelete: [];
	cancelSelect: [];
}>();

// 状态
const searchKeyword = ref('');
const fileTypeFilter = ref('');
const sortBy = ref('create_time');

// 搜索
const handleSearch = () => {
	emit('search', {
		keyword: searchKeyword.value,
		fileType: fileTypeFilter.value,
		sortBy: sortBy.value
	});
};

// 以图搜图
const handleBeforeImageSearch = (file: File) => {
	emit('imageSearch', file);
	return false; // 阻止自动上传
};

// 监听排序变化
watch(sortBy, () => {
	handleSearch();
});
</script>
