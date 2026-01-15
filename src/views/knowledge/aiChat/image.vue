<template>
	<div class="layout-padding">
		<div class="layout-padding-auto layout-padding-view">
      <div class="flex h-full gap-2">
				<!-- 左侧面板: 控制区域 -->
        <div class="flex-none w-1/4 min-w-[280px] overflow-y-auto custom-scrollbar">
          <div class="h-full border border-gray-100 shadow-md card dark:border-gray-700">
						<div class="p-4 card-body">
							<div class="mb-4">
								<div class="flex items-center justify-between">
									<label class="text-sm font-semibold text-base-content/90">模型</label>
									<div class="flex-grow ml-4">
										<ModelList ref="modelListComponent" :model-type="['Image']" @change="handleModelChange" />
									</div>
								</div>
							</div>

							<!-- 图片尺寸选择区域 -->
							<div class="mb-4">
								<label class="block mb-3 text-sm font-semibold text-base-content/90">图片尺寸</label>
								<div class="grid grid-cols-3 gap-3">
									<div
										v-for="size in imageSizes"
										:key="size.value"
										@click="selectedImageSize = size.value"
										:class="[
											'flex relative justify-center items-center p-2 border rounded-lg cursor-pointer transition-all duration-200',
											selectedImageSize === size.value
												? 'bg-primary/10 border-primary ring-2 ring-primary/30'
												: 'bg-base-100 border-base-300 hover:bg-base-300',
										]"
									>
										<div class="flex flex-col items-center justify-center w-full py-1">
											<div class="relative w-10 h-6 mb-2 overflow-hidden border border-dashed rounded border-base-300">
												<img v-if="size.iconName" :src="getIconUrl(size.iconName)" :alt="size.label" class="object-contain w-full h-full" />
											</div>
											<span class="text-xs font-medium text-base-content/80">{{ size.label }}</span>
										</div>
									</div>
								</div>
							</div>

							<div class="space-y-3">
								<!-- 图片数量滑块 -->
								<div>
									<div class="flex justify-between mb-2">
										<label class="text-sm font-semibold text-base-content/90">图片数量</label>
										<span class="text-sm font-semibold text-primary">{{ numberOfImages }}</span>
									</div>
									<el-slider v-model="numberOfImages" :min="1" :max="4" class="mx-1"></el-slider>
								</div>

								<!-- 随机种子输入框 -->
								<div>
									<label class="block mb-2 text-sm font-semibold text-base-content/90">种子</label>
									<div class="flex items-center">
										<el-input v-model="seed" placeholder="随机种子" class="flex-grow mr-2"></el-input>
										<el-button
											:icon="RefreshRight"
											@click="randomizeSeed"
											class="flex-shrink-0 transition-transform duration-300 hover:rotate-180"
										></el-button>
									</div>
								</div>

								<!-- 推理步数滑块 -->
								<div>
									<div class="flex justify-between mb-2">
										<label class="text-sm font-semibold text-base-content/90">推理步数</label>
										<span class="text-sm font-semibold text-primary">{{ inferenceSteps }}</span>
									</div>
									<el-slider v-model="inferenceSteps" :min="1" :max="100" :step="1" class="mx-1"></el-slider>
								</div>

								<!-- 引导强度滑块 -->
								<div>
									<div class="flex justify-between mb-2">
										<label class="text-sm font-semibold text-base-content/90">引导强度</label>
										<span class="text-sm font-semibold text-primary">{{ guidanceScale }}</span>
									</div>
									<el-slider v-model="guidanceScale" :min="1" :max="20" :step="0.1" class="mx-1"></el-slider>
								</div>

								<!-- 反向提示词输入框 -->
								<div>
									<label class="block mb-2 text-sm font-semibold text-base-content/90">反向提示词</label>
									<el-input type="textarea" :rows="2" v-model="negativePrompt" placeholder="不想在图片中看到的内容" class="w-full rounded-lg"></el-input>
								</div>

								<!-- 上传参考图片 -->
								<div>
									<div class="flex items-center justify-between mb-2">
										<label class="text-sm font-semibold text-base-content/90">
											参考图片
											<span v-if="needsReferenceImage" class="text-error">*</span>
											<span v-else class="ml-1 text-xs text-base-content/50">(可选)</span>
										</label>
										<div v-if="hasUploadedImages" class="flex gap-2">
											<el-tooltip content="清空所有图片" placement="top">
												<el-button type="danger" size="small" plain circle icon="Delete" @click="handleAllImagesRemove" />
											</el-tooltip>
										</div>
									</div>

									<!-- 单图片预览区域 -->
									<div v-if="uploadedImageBase64" class="relative mb-2 group">
										<div class="relative overflow-hidden transition-all duration-300 border-2 shadow-sm bg-base-300 rounded-xl border-base-300">
											<img
												:src="uploadedImageBase64"
												alt="参考图片"
												class="object-cover w-full h-20 transition-transform duration-300 group-hover:scale-105"
											/>
											<!-- 悬浮遮罩 -->
											<div class="absolute inset-0 flex items-center justify-center transition-opacity duration-300 opacity-0 bg-black/40 group-hover:opacity-100">
												<div class="flex gap-2">
													<el-button type="danger" size="small" circle icon="Delete" @click="handleImageRemove" />
													<el-button type="info" size="small" circle icon="ZoomIn" @click="previewImage" />
												</div>
											</div>
											<!-- 图片信息标签 -->
											<div class="absolute top-2 left-2">
												<div class="gap-1 badge badge-primary">
													<el-icon><Picture /></el-icon>
													参考图片
												</div>
											</div>
										</div>
									</div>

									<!-- 上传区域 -->
									<div v-if="!hasUploadedImages" class="p-3 rounded-lg bg-base-300">
										<el-upload
											ref="uploadRef"
											class="flex justify-center"
											:auto-upload="false"
											:limit="1"
											:on-change="handleImageUpload"
											:show-file-list="false"
											accept="image/png,image/jpg,image/jpeg,image/webp,image/gif,image/bmp,image/tiff"
										>
											<template #trigger>
												<el-button type="primary" size="small" :loading="isUploading">
													<el-icon class="mr-1" v-if="!isUploading"><UploadFilled /></el-icon>
													{{ isUploading ? '正在处理...' : '选择图片' }}
												</el-button>
											</template>
										</el-upload>
										<div class="mt-2 text-xs text-center text-base-content/50">
											支持 PNG、JPG、WEBP、GIF 等格式，单文件不超过 2MB
										</div>
									</div>

									<!-- 错误提示 -->
									<div v-if="!hasUploadedImages && needsReferenceImage" class="flex items-center mt-2 text-xs text-error">
										<el-icon class="mr-1"><WarningFilled /></el-icon>
										请上传参考图片
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- 中间面板: 图片显示和提示词输入区域 -->
				<div class="flex-1 min-h-0">
					<div class="h-full border border-gray-100 shadow-md card dark:border-gray-700">
						<div class="relative flex flex-col p-5 overflow-hidden card-body">
							<!-- 图片显示区域 - 固定高度 -->
							<div class="flex overflow-hidden relative flex-col bg-base-300 rounded-xl border border-base-300 h-[400px] flex-shrink-0">
								<div v-if="selectedHistoryImage" class="flex items-center justify-center w-full h-full p-2">
									<img
										:src="baseURL + selectedHistoryImage"
										alt="History Image"
										class="object-contain max-w-full max-h-full rounded-lg shadow-md h-[400px]"
									/>
									<!-- 操作按钮组 -->
									<div class="absolute flex gap-2 top-3 right-3">
										<el-tooltip content="下载图片" placement="top">
											<el-button
												size="small"
												type="primary"
												circle
												@click="downloadSingleImage(selectedHistoryImage)"
												icon="Download"
											></el-button>
										</el-tooltip>
										<el-button
											class="backdrop-blur-sm bg-base-100/80 hover:bg-base-100"
											size="small"
											circle
											@click="selectedHistoryImage = null"
											icon="Close"
										></el-button>
									</div>
								</div>
								<div v-else-if="generatedImageUrls.length > 0" class="relative w-full h-full">
									<!-- 下载按钮组 -->
									<div class="absolute z-10 flex gap-2 top-3 right-3">
										<el-tooltip content="下载当前图片" placement="top">
											<el-button
												size="small"
												type="primary"
												circle
												@click="downloadCurrentImage"
												icon="Download"
											></el-button>
										</el-tooltip>
									</div>

									<el-carousel
										:initial-index="currentImageIndex"
										height="100%"
										arrow="always"
										indicator-position="outside"
										@change="handleCarouselChange"
										class="h-full image-carousel"
									>
										<el-carousel-item v-for="(url, index) in generatedImageUrls" :key="index" class="flex items-center justify-center h-full">
											<div class="flex items-center justify-center w-full h-full p-4 image-container">
												<img :src="baseURL + url" alt="Generated Image" class="object-contain max-w-full max-h-full rounded-lg shadow-md h-[600px]" />
											</div>
										</el-carousel-item>
									</el-carousel>
								</div>
								<div v-else-if="isGenerating" class="flex flex-col items-center justify-center h-full">
									<el-icon class="text-primary animate-spin" size="48"><Loading /></el-icon>
									<span class="mt-4 font-medium text-base-content/70">正在生成图片...</span>
								</div>
								<div v-else class="flex items-center justify-center h-full">
									<div class="p-8 text-center">
										<span class="block mb-2 text-base-content/40">图片将在这里显示</span>
										<span class="text-xs text-base-content/40">输入提示词并点击生成按钮</span>
									</div>
								</div>
							</div>

							<!-- 示例提示词区域 - 固定高度 -->
							<div v-if="!selectedHistoryImage" class="flex-shrink-0 mt-4 mb-4">
								<div class="flex items-center justify-between mb-3">
									<h3 class="text-sm font-semibold text-base-content/90">示例提示词</h3>
									<div class="flex items-center gap-2">
										<el-tooltip content="点击使用示例提示词" placement="top">
											<el-icon class="transition-colors text-base-content/50 cursor-help hover:text-base-content/70"><InfoFilled /></el-icon>
										</el-tooltip>
										<el-tooltip :content="showExamplePrompts ? '隐藏示例提示词' : '显示示例提示词'" placement="top">
											<el-icon
												@click="showExamplePrompts = !showExamplePrompts"
												class="transition-colors cursor-pointer text-base-content/50 hover:text-base-content/70"
											>
												<component :is="showExamplePrompts ? 'ArrowUp' : 'ArrowDown'" />
											</el-icon>
										</el-tooltip>
									</div>
								</div>
								<div v-show="showExamplePrompts" class="grid grid-cols-1 gap-2 pb-1 overflow-y-auto custom-scrollbar">
									<div
										v-for="example in examplePrompts"
										:key="example"
										@click="prompt = example"
										class="flex items-center h-[40px] p-3 bg-base-100 rounded-lg border border-base-300 transition-all duration-200 cursor-pointer hover:bg-base-300 hover:scale-[1.02]"
									>
										<el-icon class="mr-3 text-primary"><ChatLineRound /></el-icon>
										<div class="overflow-hidden">
											<p class="text-sm truncate text-base-content/80">{{ truncateText(example, 60) }}</p>
										</div>
									</div>
								</div>
							</div>

							<!-- 提示词输入区域 - 绝对定位固定在底部 -->
							<div class="absolute z-20 bottom-5 left-5 right-5">
								<div class="flex flex-col items-center p-4 transition-all duration-200 border rounded-lg shadow-lg bg-base-300 border-base-300 backdrop-blur-sm">
									<div v-if="selectedHistoryImage" class="w-full mb-3 text-center">
										<div class="gap-2 badge badge-ghost">
											<el-icon><InfoFilled /></el-icon>
											您正在查看历史图片，可以编辑提示词重新生成
										</div>
									</div>
									<div class="flex items-center w-full">
										<el-input
											v-model="prompt"
											placeholder="请输入你的创意指令... "
											class="flex-grow mr-4 prompt-input"
											@keyup.enter.prevent="handlePromptEnter"
											autosize
											type="textarea"
											:maxlength="500"
											:input-style="{
												border: 'none',
												boxShadow: 'none',
												padding: '12px 0px',
												lineHeight: '1.5',
												resize: 'none',
												backgroundColor: 'transparent',
											}"
											resize="none"
										>
										</el-input>
										<button
											@click="generateImage"
											:disabled="!prompt.trim() || (needsReferenceImage && !uploadedImageBase64)"
											class="transition-all duration-200 shadow-md btn btn-circle btn-primary w-14 h-14 hover:shadow-lg hover:scale-105 disabled:opacity-50"
										>
											<el-icon :size="26" v-if="isGenerating"><Loading /></el-icon>
											<el-icon :size="26" v-else><Promotion /></el-icon>
										</button>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- 右侧面板: 历史记录 -->
				<div class="flex-shrink-0 w-full md:w-1/4">
					<div class="h-full shadow-md card bg-base-200">
						<HistoryPanel
							ref="historyPanelRef"
							title="生成历史"
							material-type="Image"
							thumbnailAlt="Generated Image"
							@item-click="handleHistoryItemClick"
							:default-page-size="pageSize"
							:show-time-column="true"
						/>
					</div>
				</div>
			</div>
		</div>
		
		<!-- 图片预览弹窗 -->
		<el-image-viewer 
			v-if="showImagePreview"
			:url-list="previewImageList"
			:initial-index="0"
			@close="showImagePreview = false"
		/>
	</div>
</template>



<script lang="ts" setup>
import { ref, onMounted, computed, watch } from 'vue';
import { RefreshRight, Promotion, Loading, InfoFilled, ChatLineRound, Close, UploadFilled, Picture, Delete, ZoomIn, WarningFilled, Download, ArrowUp, ArrowDown } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import ModelList from './components/widgets/modelList.vue';
import HistoryPanel, { type HistoryItem } from './components/widgets/historyPanel.vue';
import { genImage } from '/@/api/knowledge/aiGen';
import { Local } from '/@/utils/storage';
import { providerModels } from '/@/views/knowledge/aiModel/model';

// Import SVG icons
import imageSize11 from '/@/assets/ai/images/image-size-1-1.svg';
import imageSize12 from '/@/assets/ai/images/image-size-1-2.svg';
import imageSize32 from '/@/assets/ai/images/image-size-3-2.svg';
import imageSize34 from '/@/assets/ai/images/image-size-3-4.svg';
import imageSize169 from '/@/assets/ai/images/image-size-16-9.svg';
import imageSize916 from '/@/assets/ai/images/image-size-9-16.svg';

// SVG icon mapping
const iconMap: Record<string, string> = {
	'image-size-1-1': imageSize11,
	'image-size-1-2': imageSize12,
	'image-size-3-2': imageSize32,
	'image-size-3-4': imageSize34,
	'image-size-16-9': imageSize169,
	'image-size-9-16': imageSize916,
};

// Get the baseURL from environment variables
const baseURL = import.meta.env.VITE_API_URL || '';

// 获取图标URL的辅助函数
const getIconUrl = (iconName: string) => {
	return iconMap[iconName] || '';
};

// 文本截断的辅助函数
const truncateText = (text: string, maxLength: number) => {
	return text?.length > maxLength ? text.substring(0, maxLength) + '...' : text || '';
};

// 左侧面板: 控制数据
const modelListComponent = ref<any>(null); // 模型选择组件引用

// 尺寸配置 - 默认
const defaultImageSizes = [
	{ label: '1:1', value: '1024x1024', iconName: 'image-size-1-1' }, // 方形图片
	{ label: '1:2', value: '720x1440', iconName: 'image-size-1-2' }, // 长形竖图
	{ label: '3:2', value: '960x1280', iconName: 'image-size-3-2' }, // 电影海报比例
	{ label: '3:4', value: '768x1024', iconName: 'image-size-3-4' }, // 肖像/人像比例
	{ label: '16:9', value: '1024x576', iconName: 'image-size-16-9' }, // 宽屏比例
	{ label: '9:16', value: '720x1280', iconName: 'image-size-9-16' }, // 手机屏幕比例
];

// 尺寸配置 - ARK（字节跳动豆包）
const arkImageSizes = [
	{ label: '1:1', value: '2048x2048', iconName: 'image-size-1-1' }, // 方形图片
	{ label: '4:3', value: '2304x1728', iconName: 'image-size-3-4' }, // 横向海报
	{ label: '3:4', value: '1728x2304', iconName: 'image-size-3-4' }, // 竖向海报
	{ label: '16:9', value: '2560x1440', iconName: 'image-size-16-9' }, // 宽屏比例
	{ label: '9:16', value: '1440x2560', iconName: 'image-size-9-16' }, // 手机屏幕
	{ label: '3:2', value: '2496x1664', iconName: 'image-size-3-2' }, // 横向电影比例
	{ label: '2:3', value: '1664x2496', iconName: 'image-size-3-2' }, // 竖向电影比例
	{ label: '21:9', value: '3024x1296', iconName: 'image-size-16-9' }, // 超宽屏
];

// 尺寸配置 - 硅基流动 Kolor 模型
const kolorImageSizes = [
	{ label: '1:1', value: '1024x1024', iconName: 'image-size-1-1' }, // 方形图片
	{ label: '3:4', value: '960x1280', iconName: 'image-size-3-4' }, // 竖向海报
	{ label: '3:4', value: '768x1024', iconName: 'image-size-3-4' }, // 肖像比例
	{ label: '1:2', value: '720x1440', iconName: 'image-size-1-2' }, // 长形竖图
	{ label: '9:16', value: '720x1280', iconName: 'image-size-9-16' }, // 手机屏幕
];

// 尺寸配置 - 硅基流动 Qwen-Image 模型
const qwenImageSizes = [
	{ label: '1:1', value: '1328x1328', iconName: 'image-size-1-1' }, // 方形图片
	{ label: '16:9', value: '1664x928', iconName: 'image-size-16-9' }, // 宽屏比例
	{ label: '9:16', value: '928x1664', iconName: 'image-size-9-16' }, // 手机屏幕
	{ label: '4:3', value: '1472x1140', iconName: 'image-size-3-4' }, // 横向海报
	{ label: '3:4', value: '1140x1472', iconName: 'image-size-3-4' }, // 竖向海报
	{ label: '3:2', value: '1584x1056', iconName: 'image-size-3-2' }, // 横向电影比例
	{ label: '2:3', value: '1056x1584', iconName: 'image-size-3-2' }, // 竖向电影比例
];

const imageSizes = ref(defaultImageSizes);

const selectedImageSize = ref('1024x1024'); // 默认图片尺寸为1:1
const numberOfImages = ref(1); // 默认生成图片数量
const seed = ref(''); // 随机种子值
const inferenceSteps = ref(25); // 推理步数，步数越大，生成质量越高但耗时更长
const guidanceScale = ref(7.5); // 引导强度，值越高越忠于提示词
const negativePrompt = ref<string | null>(null); // 反向提示词，指定不希望在图像中出现的内容
const uploadedImageBase64 = ref<string | null>(null); // 上传图片的Base64编码（兼容旧版本）
const uploadedImageFile = ref<File | null>(null); // 上传的图片文件对象（兼容旧版本）
const uploadRef = ref(); // 上传组件引用
const isUploading = ref(false); // 上传状态

// 右侧面板: 数据
const generatedImageUrl = ref<string>(''); // 当前显示的生成图片URL
const generatedImageUrls = ref<string[]>([]); // 所有生成的图片URL数组
const currentImageIndex = ref(0); // 当前查看的图片索引
const prompt = ref(''); // 提示词输入
const isGenerating = ref(false); // 是否正在生成图片
const selectedHistoryImage = ref<string | null>(null); // 选中的历史图片URL
const examplePrompts = ref([
	// 示例提示词列表
	'埃菲尔铁塔被包裹在彩色丝绸中，日落时分，高清摄影，逼真细节，金色光芒',
	'场景由三个物体组成：一本古老的书籍，一盏复古油灯和一只沉睡的猫，柔和的光线，写实风格',
	'古老的战场，虽然战争已经结束，但残留的盔甲和武器依然散落，薄雾笼罩，史诗般的氛围，8K渲染',
]);

// 历史记录和分页相关数据
const pageSize = ref(10);

// 定义模型配置的类型
interface ModelConfig {
	type: string;
	model: string;
	json?: boolean;
	dimensions?: number[];
	image?: boolean;
}

// 计算属性：检查当前选中的模型是否需要参考图片
const needsReferenceImage = ref(false)
const showExamplePrompts = ref(true) // 控制示例提示词的显示/隐藏

const checkNeedsReferenceImage = () => {
	const selectedModel = Local.get(`selectedAiModel:Image`);
	if (!selectedModel?.provider || !selectedModel?.modelName) return false;
	
	const providerModelsList = (providerModels as Record<string, ModelConfig[]>)[selectedModel.provider];
	if (!providerModelsList) return false;
	needsReferenceImage.value = providerModelsList.some(
		(model: ModelConfig) => 
			model.model === selectedModel.modelName && 
			model.type === 'Image' && 
			model.image === true
	);
};

// 计算属性：判断是否有上传的图片
const hasUploadedImages = computed(() => {
	return uploadedImageBase64.value !== null;
});

// 根据模型提供商更新图片尺寸选项
const updateImageSizes = () => {
	const selectedModel = Local.get(`selectedAiModel:Image`);
	if (!selectedModel?.provider || !selectedModel?.modelName) {
		imageSizes.value = defaultImageSizes;
		selectedImageSize.value = '1024x1024';
		return;
	}

	// Ark（字节跳动豆包）
	if (selectedModel.provider === 'Ark') {
		imageSizes.value = arkImageSizes;
		selectedImageSize.value = '2048x2048';
		return;
	}

	// 硅基流动 - 根据具体模型设置尺寸
	if (selectedModel.provider === 'Siliconflow') {
		// Kolor 模型
		if (selectedModel.modelName.includes('Kolors')) {
			imageSizes.value = kolorImageSizes;
			selectedImageSize.value = '1024x1024';
			return;
		}
		// Qwen-Image 模型（包括 Qwen-Image 和 Qwen-Image-Edit）
		if (selectedModel.modelName.includes('Qwen-Image')) {
			imageSizes.value = qwenImageSizes;
			selectedImageSize.value = '1328x1328';
			return;
		}
	}

	// 默认尺寸
	imageSizes.value = defaultImageSizes;
	selectedImageSize.value = '1024x1024';
};

// 监听模型变化，自动清理图片
const handleModelChange = (model: any) => {
	// 当模型变化时，清空已上传的图片，因为新模型可能不需要参考图片
	handleImageRemove()
	checkNeedsReferenceImage()
	updateImageSizes() // 更新尺寸选项
};

// 左侧面板: 方法
// 生成随机种子
const randomizeSeed = () => {
	seed.value = String(Math.floor(Math.random() * 1000000000));
};

// 处理图片上传
const handleImageUpload = (file: any) => {
	const rawFile = file.raw;
	
	console.log('上传文件信息:', {
		name: rawFile?.name,
		type: rawFile?.type,
		size: rawFile?.size,
		needsReferenceImage: needsReferenceImage.value
	});
	
	// 验证文件类型 - 支持多种图片格式
	const allowedTypes = [
		'image/png', 
		'image/jpg', 
		'image/jpeg', 
		'image/webp', 
		'image/gif', 
		'image/bmp', 
		'image/tiff'
	];
	
	if (!rawFile || !rawFile.type || !allowedTypes.includes(rawFile.type)) {
		ElMessage.error('请上传支持的图片格式（PNG、JPG、JPEG、WEBP、GIF、BMP、TIFF）');
		return false;
	}
	
	// 验证文件大小（限制为2MB）
	const maxSize = 2 * 1024 * 1024; // 2MB
	if (rawFile.size > maxSize) {
		ElMessage.error('图片文件大小不能超过2MB');
		return false;
	}
	
	// 显示上传状态
	isUploading.value = true;
	
	const reader = new FileReader();
	reader.onload = (e) => {
		if (e.target && e.target.result) {
			const base64Result = e.target.result.toString();
			
			// 统一使用单图片模式
			uploadedImageBase64.value = base64Result;
			uploadedImageFile.value = rawFile;
			ElMessage.success(`图片上传成功！文件大小：${(rawFile.size / 1024 / 1024).toFixed(2)}MB`);
			
			isUploading.value = false;
		}
	};
	
	reader.onerror = () => {
		isUploading.value = false;
		ElMessage.error('图片读取失败，请重试');
	};
	
	reader.readAsDataURL(rawFile);
	return false; // 阻止自动上传
};

// 处理图片移除（兼容旧版本）
const handleImageRemove = () => {
	uploadedImageFile.value = null;
	uploadedImageBase64.value = null;
};

// 处理清空所有图片
const handleAllImagesRemove = () => {
	handleImageRemove();
	ElMessage.success('图片删除成功');
};

// 预览图片状态
const showImagePreview = ref(false);
const previewImageList = ref<string[]>([]);

// 预览图片（兼容旧版本）
const previewImage = () => {
	if (uploadedImageBase64.value) {
		previewImageList.value = [uploadedImageBase64.value];
		showImagePreview.value = true;
	}
};

// 预览单张图片
const previewSingleImage = (base64: string) => {
	previewImageList.value = [base64];
	showImagePreview.value = true;
};

// 右侧面板: 方法
// 处理回车键按下事件
const handlePromptEnter = (event: KeyboardEvent) => {
	if (event.shiftKey) {
		// 允许Shift+Enter换行
		return;
	}
	generateImage(); // 直接回车则生成图片
};

// 历史面板引用
const historyPanelRef = ref<InstanceType<typeof HistoryPanel> | null>(null);

// 处理历史项目点击 - 新方法，适配historyPanel组件
const handleHistoryItemClick = (item: HistoryItem) => {
	if (item.localUrl) {
		// 显示历史图片
		selectedHistoryImage.value = item.localUrl;
		// 应用提示词
		prompt.value = item.prompt || '';
	} else {
		ElMessage.info('该记录没有图片');
	}
};


// 生成图片的核心方法
const generateImage = async () => {
	if (!prompt.value.trim()) {
		ElMessage.warning('请输入提示词!');
		return;
	}
	
	// 根据模型配置验证参考图片
	if (needsReferenceImage.value && !uploadedImageBase64.value) {
		ElMessage.warning('请上传参考图片!');
		return;
	}

	isGenerating.value = true;
	generatedImageUrl.value = ''; // 清除之前的图片
	generatedImageUrls.value = []; // 清除之前的图片数组
	selectedHistoryImage.value = null; // 清除选中的历史图片
	currentImageIndex.value = 0; // 重置索引

	try {
		// 获取本地存储的选中模型
		const selectedModel = Local.get(`selectedAiModel:Image`);

		// 准备API调用参数
		const params: any = {
			model: selectedModel.name, // 选中的AI模型名称
			imageSize: selectedImageSize.value, // 图片尺寸
			batchSize: numberOfImages.value, // 生成图片数量
			seed: seed.value ? Number(seed.value) : undefined, // 随机种子
			numInferenceSteps: inferenceSteps.value, // 推理步数
			guidanceScale: guidanceScale.value, // 引导强度
			negativePrompt: negativePrompt.value || undefined, // 反向提示词
			prompt: prompt.value, // 正向提示词
		};

		// 处理参考图片
		if (uploadedImageBase64.value) {
			params.image = uploadedImageBase64.value;
		}
		// 调用API生成图片
		const { data: imageUrls } = await genImage(params);
		if (imageUrls && imageUrls.length) {
			generatedImageUrls.value = imageUrls;
			generatedImageUrl.value = imageUrls[0]; // 设置第一张图片为当前显示
			currentImageIndex.value = 0; // 设置为第一张图片
			ElMessage.success('图片生成成功!');

			// 生成成功后刷新历史记录
			historyPanelRef.value?.refreshHistory();
		} else {
			ElMessage.error('图片生成失败, 请稍后重试');
		}
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : 'Unknown error';
		ElMessage.error(`生成图片时发生错误，请稍后重试: ${errorMessage}`);
	} finally {
		isGenerating.value = false; // 无论成功或失败，都重置生成状态
	}
};

// 处理轮播图当前图片
const handleCarouselChange = (index: number) => {
	currentImageIndex.value = index;
	generatedImageUrl.value = generatedImageUrls.value[index];
};

// 下载功能相关方法
/**
 * 下载单张图片
 * @param imageUrl 图片URL
 */
const downloadSingleImage = async (imageUrl: string) => {
	try {
		const fullUrl = baseURL + imageUrl;
		const response = await fetch(fullUrl);
		
		if (!response.ok) {
			throw new Error('下载失败');
		}
		
		const blob = await response.blob();
		const url = window.URL.createObjectURL(blob);
		const link = document.createElement('a');
		
		// 生成文件名
		const timestamp = Date.now();
		const fileName = `ai-image-${timestamp}.png`;
		
		link.href = url;
		link.download = fileName;
		document.body.appendChild(link);
		link.click();
		
		// 清理
		document.body.removeChild(link);
		window.URL.revokeObjectURL(url);
		
		ElMessage.success('图片下载成功！');
	} catch (error) {
		console.error('下载图片失败:', error);
		ElMessage.error('下载图片失败，请稍后重试');
	}
};

/**
 * 下载当前轮播图显示的图片
 */
const downloadCurrentImage = () => {
	if (generatedImageUrls.value.length > 0 && currentImageIndex.value >= 0) {
		const currentUrl = generatedImageUrls.value[currentImageIndex.value];
		downloadSingleImage(currentUrl);
	}
};



// 组件初始化
onMounted(() => {
	// 生成随机种子
	randomizeSeed();
	checkNeedsReferenceImage();
	updateImageSizes(); // 初始化图片尺寸选项
});
</script>

<style scoped>
/* 自定义滚动条样式 */
.custom-scrollbar::-webkit-scrollbar {
	width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
	background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
	background: rgba(156, 163, 175, 0.3);
	border-radius: 3px;
	transition: background 0.2s;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
	background: rgba(156, 163, 175, 0.5);
}

/* 深色模式滚动条 */
[data-theme='dark'] .custom-scrollbar::-webkit-scrollbar-thumb {
	background: rgba(75, 85, 99, 0.5);
}

[data-theme='dark'] .custom-scrollbar::-webkit-scrollbar-thumb:hover {
	background: rgba(75, 85, 99, 0.7);
}

/* Firefox 滚动条样式 */
.custom-scrollbar {
	scrollbar-width: thin;
	scrollbar-color: rgba(156, 163, 175, 0.3) transparent;
}

[data-theme='dark'] .custom-scrollbar {
	scrollbar-color: rgba(75, 85, 99, 0.5) transparent;
}
</style>