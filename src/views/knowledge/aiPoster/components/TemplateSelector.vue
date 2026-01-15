<template>
	<div class="card bg-white shadow-sm border border-gray-200 h-full">
		<!-- Card Header -->
		<div class="border-b border-gray-200 px-6 py-4">
			<h3 class="text-base font-semibold text-gray-900">{{ $t('poster.templateSelection') }}</h3>
		</div>

		<!-- Card Body -->
		<div class="flex flex-col h-[calc(100%-60px)] p-4">
			<!-- Search Input -->
			<div class="form-control mb-4">
				<input
					type="text"
					v-model="searchQuery"
					placeholder="搜索模板名称"
					class="input input-bordered input-sm w-full bg-gray-50 border-gray-200 focus:border-primary focus:outline-none"
					@input="handleSearch"
				/>
			</div>

			<!-- Templates List -->
			<el-scrollbar class="flex-1">
				<div class="space-y-2 pr-2">
					<el-tooltip
						v-for="template in templates"
						:key="template.id"
						:content="template.templateName"
						placement="right"
						:disabled="template.templateName.length < 10"
					>
						<div
							:class="[
								'group relative rounded-lg border p-3 cursor-pointer transition-all duration-200 flex items-center',
								currentTemplate === template.id
									? 'border-[#2E5CF6] bg-blue-50'
									: 'border-gray-200 hover:border-gray-300 hover:bg-gray-50',
							]"
							@click="selectTemplate(template)"
						>
							<div class="flex-1 min-w-0">
								<p class="text-sm text-gray-900 truncate">{{ template.templateName }}</p>
							</div>
							<el-icon v-if="currentTemplate === template.id" class="ml-2 text-[#2E5CF6] flex-shrink-0"><Check /></el-icon>
						</div>
					</el-tooltip>
				</div>

				<!-- Loading State -->
				<div v-if="isLoading" class="flex justify-center items-center py-8">
					<el-skeleton :rows="3" :loading="isLoading" animated />
				</div>

				<!-- Empty State -->
				<el-empty v-if="templates.length === 0 && !isLoading" :description="$t('poster.noTemplatesFound')" :image-size="80"></el-empty>
			</el-scrollbar>
		</div>
	</div>
</template>

<script setup lang="ts" name="TemplateSelector">
import { useI18n } from 'vue-i18n';
import { fetchList } from '/@/api/knowledge/aiPoster';
import { Check } from '@element-plus/icons-vue';

// Use i18n for internationalization
useI18n();

// Define template interface
interface Template {
	id: string;
	templateName: string;
}

const currentTemplate = ref('');
const templates = ref<Template[]>([]);
const searchQuery = ref('');
const isLoading = ref(false);

const emit = defineEmits<{
	(e: 'select-template', template: Template): void;
}>();

// Fetch templates from API
const getTemplates = async (query?: string) => {
	try {
		isLoading.value = true;
		const params = query ? { templateName: query } : {};
		const { data } = await fetchList(params);
		templates.value = data;

		// If templates are available, select the first one
		if (templates.value.length > 0 && !currentTemplate.value) {
			selectTemplate(templates.value[0]);
		}
	} catch (error) {
		// Error handling without console.error
	} finally {
		isLoading.value = false;
	}
};

// Select template
const selectTemplate = (template: Template) => {
	currentTemplate.value = template.id;
	emit('select-template', template);
};

// Handle search input changes
const handleSearch = () => {
	getTemplates(searchQuery.value);
};

onMounted(() => {
	getTemplates();
});
</script>

<style scoped>
/* Dark mode support */
[data-theme='dark'] .card {
	background-color: var(--next-color-disabled);
	border-color: var(--next-border-color);
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

[data-theme='dark'] .card > div:first-child {
	border-bottom-color: var(--next-border-color);
}

[data-theme='dark'] h3 {
	color: var(--next-color-white);
}

[data-theme='dark'] .input {
	background-color: #273340;
	border-color: #38444d;
	color: var(--next-color-white);
}

[data-theme='dark'] .input:focus {
	border-color: #1d9bf0;
	background-color: #1e2732;
}

[data-theme='dark'] .input::placeholder {
	color: var(--next-text-color-placeholder);
}

[data-theme='dark'] .group {
	border-color: var(--next-border-color);
}

[data-theme='dark'] .group:hover {
	border-color: #8b98a5;
	background-color: var(--next-color-hover);
}

[data-theme='dark'] .group p {
	color: var(--next-color-white);
}

[data-theme='dark'] .border-\[\#2E5CF6\] {
	border-color: #1d9bf0 !important;
	background-color: rgba(29, 155, 240, 0.1) !important;
}

[data-theme='dark'] .text-\[\#2E5CF6\] {
	color: #1d9bf0 !important;
}
</style>
