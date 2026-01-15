<template>
	<div
		class="absolute bottom-16 left-0 right-0 mx-auto w-fit z-[100] flex items-center gap-3 px-4 py-2 bg-white rounded-lg shadow-lg"
	>
		<!-- 缩放控制组 -->
		<div class="flex items-center gap-2">
			<!-- 缩放百分比下拉 -->
			<el-dropdown @command="handleZoomSelect" trigger="click">
				<span
					class="min-w-[52px] px-2 py-1 text-center cursor-pointer rounded hover:bg-gray-100 text-sm text-gray-600 flex items-center gap-1"
				>
					{{ zoomPercent }}%
					<el-icon class="text-xs"><ArrowDown /></el-icon>
				</span>
				<template #dropdown>
					<el-dropdown-menu>
						<el-dropdown-item v-for="preset in zoomPresets" :key="preset" :command="preset">
							{{ preset }}%
						</el-dropdown-item>
					</el-dropdown-menu>
				</template>
			</el-dropdown>

			<!-- 工具按钮组 -->
			<el-button-group>
				<el-button @click="handleArrangeNodes" size="small" title="一键整理">
					<el-icon><Grid /></el-icon>
				</el-button>
				<el-button @click="toggleMiniMap" size="small" title="缩略图">
					<el-icon><PictureFilled /></el-icon>
				</el-button>
				<el-button @click="handleZoomIn" size="small" title="放大">
					<el-icon><ZoomIn /></el-icon>
				</el-button>
				<el-button @click="handleZoomOut" size="small" title="缩小">
					<el-icon><ZoomOut /></el-icon>
				</el-button>
			</el-button-group>
		</div>

		<!-- 分隔线 -->
		<el-divider direction="vertical" class="!h-6 !mx-1" />

		<!-- 添加节点按钮 -->
		<el-popover
			v-model:visible="addNodePopoverVisible"
			placement="top"
			:width="520"
			trigger="click"
			:teleported="true"
			:show-arrow="false"
			popper-class="ai-flow-add-node-popper"
		>
			<template #reference>
				<el-button ref="addNodeBtn" type="primary" plain size="small" @click.stop>
					<el-icon class="mr-1"><Plus /></el-icon>
					添加节点
				</el-button>
			</template>

			<div class="p-3">
				<el-input
					ref="searchInput"
					v-model="keyword"
					clearable
					size="small"
					placeholder="搜索节点"
					:prefix-icon="searchIcon"
				/>

				<div class="mt-3 max-h-[520px] overflow-auto pr-1">
					<template v-if="visibleCategories.length">
						<div v-for="category in visibleCategories" :key="category.key" class="mb-4 last:mb-0">
							<div class="px-1 pb-2 text-xs font-semibold text-slate-500 tracking-wide">
								{{ category.label }}
							</div>
							<div class="grid grid-cols-2 gap-x-6">
								<div
									v-for="item in filteredGroupedNodeTypes[category.key]"
									:key="item.type"
									class="px-2 py-2 flex items-center gap-3 cursor-pointer rounded-md transition-colors text-slate-700 text-sm hover:bg-blue-50 hover:text-blue-600"
									@click="handleSelectNodeType(item.type)"
								>
									<svg-icon
										:size="20"
										:class="['shrink-0', 'node-icon', 'node-icon--' + item.type]"
										:name="`local-${item.type}`"
									/>
									<span class="truncate">{{ item.name }}</span>
								</div>
							</div>
						</div>
					</template>
					<div v-else class="py-6 text-sm text-center text-slate-400">暂无可用节点</div>
				</div>
			</div>
		</el-popover>

		<!-- 试运行按钮 -->
		<el-button type="success" size="small" @click="handleRun" :disabled="!canRun">
			<el-icon class="mr-1"><VideoPlay /></el-icon>
			试运行
		</el-button>
	</div>
</template>

<script>
import { markRaw } from 'vue';
import { Grid, PictureFilled, ZoomIn, ZoomOut, Plus, VideoPlay, ArrowDown, Search } from '@element-plus/icons-vue';
import { getGroupedNodeTypes, getSortedCategories } from './nodes/nodeTypes.ts';

export default {
	name: 'BottomToolbar',
	components: {
		Grid,
		PictureFilled,
		ZoomIn,
		ZoomOut,
		Plus,
		VideoPlay,
		ArrowDown,
	},
	inject: ['parent'],
	props: {
		zoom: {
			type: Number,
			default: 1,
		},
		minZoom: {
			type: Number,
			default: 0.1,
		},
		maxZoom: {
			type: Number,
			default: 3,
		},
		zoomStep: {
			type: Number,
			default: 0.1,
		},
		position: {
			type: Object,
			default: () => ({ x: 0, y: 0 }),
		},
		canRun: {
			type: Boolean,
			default: false,
		},
		showMiniMap: {
			type: Boolean,
			default: true,
		},
	},
	emits: ['update:zoom', 'update:position', 'update:showMiniMap', 'run', 'add-node'],
	data() {
		return {
			zoomPresets: [25, 50, 75, 100, 125, 150, 200],
			addNodePopoverVisible: false,
			keyword: '',
			searchIcon: markRaw(Search),
		};
	},
	computed: {
		zoomPercent() {
			return Math.round(this.zoom * 100);
		},
		categories() {
			return getSortedCategories();
		},
		groupedNodeTypes() {
			const grouped = getGroupedNodeTypes();
			const result = {};

			Object.keys(grouped).forEach((categoryKey) => {
				const types = (grouped[categoryKey] || [])
					.map((config) => ({ type: config.type, name: config.name }))
					.filter((node) => node.type !== 'start');
				if (types.length > 0) {
					result[categoryKey] = types;
				}
			});

			return result;
		},
		filteredGroupedNodeTypes() {
			const keyword = (this.keyword || '').trim().toLowerCase();
			if (!keyword) return this.groupedNodeTypes;

			const result = {};
			Object.keys(this.groupedNodeTypes).forEach((categoryKey) => {
				const items = this.groupedNodeTypes[categoryKey].filter((item) => {
					return item.name.toLowerCase().includes(keyword) || item.type.toLowerCase().includes(keyword);
				});
				if (items.length > 0) {
					result[categoryKey] = items;
				}
			});
			return result;
		},
		visibleCategories() {
			return this.categories.filter((cat) => (this.filteredGroupedNodeTypes[cat.key] || []).length > 0);
		},
	},
	watch: {
		addNodePopoverVisible(visible) {
			if (visible) {
				this.$nextTick(() => {
					this.$refs.searchInput?.focus?.();
				});
			} else {
				this.keyword = '';
			}
		},
	},
	methods: {
		// 选择预设缩放值
		handleZoomSelect(percent) {
			const newZoom = percent / 100;
			this.$emit('update:zoom', Math.max(this.minZoom, Math.min(this.maxZoom, newZoom)));
		},

		// 放大
		handleZoomIn() {
			const newZoom = Math.min(this.maxZoom, this.zoom + this.zoomStep);
			this.$emit('update:zoom', newZoom);
		},

		// 缩小
		handleZoomOut() {
			const newZoom = Math.max(this.minZoom, this.zoom - this.zoomStep);
			this.$emit('update:zoom', newZoom);
		},

		// 切换缩略图显示
		toggleMiniMap() {
			this.$emit('update:showMiniMap', !this.showMiniMap);
		},

		handleSelectNodeType(type) {
			this.$emit('add-node', type);
			this.addNodePopoverVisible = false;
		},

		// 试运行
		handleRun() {
			this.$emit('run');
		},

		/**
		 * 一键整理节点
		 * 按照工作流程图从左到右、从上到下的布局方式排列节点
		 */
		handleArrangeNodes() {
			if (!this.parent?.nodes?.length) return;

			const HORIZONTAL_GAP = 300;
			const VERTICAL_GAP = 250;
			const START_X = 200;
			const START_Y = 300;
			const visited = new Set();
			const levels = new Map();
			const positions = new Map();

			// 1. 找到所有起始节点（入度为0的节点）
			const startNodes = this.parent.nodes.filter((node) => !this.parent.connections.some((conn) => conn.targetId === node.id));

			// 2. 使用 BFS 计算每个节点的层级
			const queue = startNodes.map((node) => ({ node, level: 0 }));
			while (queue.length > 0) {
				const { node, level } = queue.shift();
				if (visited.has(node.id)) continue;

				visited.add(node.id);
				if (!levels.has(level)) {
					levels.set(level, []);
				}
				levels.get(level).push(node);

				// 获取当前节点的所有后继节点
				const nextNodes = this.parent.connections
					.filter((conn) => conn.sourceId === node.id)
					.map((conn) => this.parent.nodes.find((n) => n.id === conn.targetId))
					.filter(Boolean);

				nextNodes.forEach((nextNode) => {
					if (!visited.has(nextNode.id)) {
						queue.push({ node: nextNode, level: level + 1 });
					}
				});
			}

			// 3. 计算每个节点的新位置
			let maxNodesInLevel = 0;
			levels.forEach((nodes) => {
				maxNodesInLevel = Math.max(maxNodesInLevel, nodes.length);
			});

			// 4. 为每个层级的节点分配位置
			levels.forEach((nodes, level) => {
				const levelWidth = HORIZONTAL_GAP;
				const levelStartY = START_Y + (maxNodesInLevel * VERTICAL_GAP - nodes.length * VERTICAL_GAP) / 2;

				nodes.forEach((node, index) => {
					const x = START_X + level * levelWidth;
					const y = levelStartY + index * VERTICAL_GAP;
					positions.set(node.id, { x, y });
				});
			});

			// 5. 使用动画更新节点位置
			const duration = 500;
			const startTime = performance.now();
			const startPositions = new Map(this.parent.nodes.map((node) => [node.id, { x: node.x, y: node.y }]));

			const animate = (currentTime) => {
				const elapsed = currentTime - startTime;
				const progress = Math.min(elapsed / duration, 1);
				const easeProgress = this.easeInOutCubic(progress);

				this.parent.nodes.forEach((node) => {
					if (positions.has(node.id)) {
						const startPos = startPositions.get(node.id);
						const targetPos = positions.get(node.id);

						node.x = startPos.x + (targetPos.x - startPos.x) * easeProgress;
						node.y = startPos.y + (targetPos.y - startPos.y) * easeProgress;
					}
				});

				if (progress < 1) {
					requestAnimationFrame(animate);
				} else {
					this.parent.jsPlumbInstance?.repaintEverything();
					setTimeout(() => {
						this.calculateFitZoom();
					}, 100);
				}
			};

			requestAnimationFrame(animate);
		},

		/**
		 * 缓动函数
		 */
		easeInOutCubic(t) {
			return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
		},

		/**
		 * 计算合适的缩放比例，使所有节点都在可视区域内
		 */
		calculateFitZoom() {
			if (!this.parent?.nodes?.length) return 1;

			const container = document.querySelector('.workflow-container');
			if (!container) return 1;

			let minX = Infinity;
			let minY = Infinity;
			let maxX = -Infinity;
			let maxY = -Infinity;

			this.parent.nodes.forEach((node) => {
				minX = Math.min(minX, node.x);
				minY = Math.min(minY, node.y);
				maxX = Math.max(maxX, node.x + 200);
				maxY = Math.max(maxY, node.y + 100);
			});

			const PADDING = 100;
			minX -= PADDING;
			minY -= PADDING;
			maxX += PADDING;
			maxY += PADDING;

			const contentWidth = maxX - minX;
			const contentHeight = maxY - minY;
			const containerWidth = container.clientWidth;
			const containerHeight = container.clientHeight;

			const scaleX = containerWidth / contentWidth;
			const scaleY = containerHeight / contentHeight;
			const scale = Math.min(scaleX, scaleY, 1);

			const centerX = (maxX + minX) / 2;
			const centerY = (maxY + minY) / 2;

			const translateX = containerWidth / 2 - centerX * scale;
			const translateY = containerHeight / 2 - centerY * scale;

			const duration = 500;
			const startTime = performance.now();
			const startZoom = this.zoom;
			const startPos = { ...this.position };
			const targetPos = {
				x: translateX / scale,
				y: translateY / scale,
			};

			const animateView = (currentTime) => {
				const elapsed = currentTime - startTime;
				const progress = Math.min(elapsed / duration, 1);
				const easeProgress = this.easeInOutCubic(progress);

				const currentZoom = startZoom + (scale - startZoom) * easeProgress;
				const currentX = startPos.x + (targetPos.x - startPos.x) * easeProgress;
				const currentY = startPos.y + (targetPos.y - startPos.y) * easeProgress;

				this.$emit('update:zoom', currentZoom);
				this.$emit('update:position', { x: currentX, y: currentY });

				if (progress < 1) {
					requestAnimationFrame(animateView);
				}
			};

			requestAnimationFrame(animateView);
			return scale;
		},
	},
};
</script>

<style scoped>
:deep(.el-button-group .el-button) {
	border-radius: 0;
}

:deep(.ai-flow-add-node-popper) {
	padding: 0 !important;
	border-radius: 12px;
	border: 1px solid rgb(226 232 240);
	box-shadow: 0 12px 30px rgba(15, 23, 42, 0.12);
}
</style>
