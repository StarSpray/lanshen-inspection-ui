<template>
	<div
		v-if="visible"
		:style="menuStyle"
		class="fixed bg-white rounded-lg shadow-lg border border-slate-200 py-2 min-w-[200px] z-[1000] animate-[menuFadeIn_0.15s_ease-out] overflow-x-hidden overflow-y-auto scrollbar-thin"
	>
		<!-- 禁用状态提示 -->
		<div
			v-if="!canAddRight && addPosition === 'right'"
			class="flex items-center gap-2 px-4 py-3 text-sm bg-slate-50 text-slate-500"
		>
			<el-icon class="w-4 h-4"><WarningFilled /></el-icon>
			<span>该节点已有子节点</span>
		</div>

		<!-- 节点列表 - 按分组显示 -->
		<div v-else-if="hasAvailableNodes">
			<template v-for="(category, index) in categories" :key="category.key">
				<!-- 只显示有节点的分组 -->
				<template v-if="groupedNodeTypes[category.key]">
					<!-- 分组标题 -->
					<div
						v-if="index > 0 || true"
						class="px-4 pt-3 pb-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide"
					>
						{{ category.label }}
					</div>

					<!-- 节点项 -->
					<div
						v-for="item in groupedNodeTypes[category.key]"
						:key="item.type"
						@click="handleAddNode(item.type)"
						class="px-4 py-2.5 flex items-center gap-3 cursor-pointer transition-all duration-200 text-slate-700 text-sm hover:bg-blue-50 hover:text-blue-600 hover:translate-x-0.5"
					>
						<svg-icon
							:size="20"
							:class="['shrink-0', 'node-icon', 'node-icon--' + item.type]"
							:name="`local-${item.type}`"
						/>
						<span class="whitespace-nowrap">{{ item.name }}</span>
					</div>

					<!-- 分组分隔线 (不是最后一个分组时显示) -->
					<div
						v-if="index < categories.length - 1 && hasNextVisibleCategory(index)"
						class="h-px mx-2 my-2 bg-slate-200"
					></div>
				</template>
			</template>
		</div>

		<!-- 无可用节点 -->
		<div v-else class="px-4 py-3 text-sm text-center text-slate-400">
			暂无可用节点
		</div>
	</div>
</template>

<script>
import { getGroupedNodeTypes, getSortedCategories } from './nodes/nodeTypes.ts';
import { WarningFilled } from '@element-plus/icons-vue';

export default {
	name: 'NodeContextMenu',
	components: {
		WarningFilled,
	},
	props: {
		visible: {
			type: Boolean,
			default: false,
		},
		position: {
			type: Object,
			default: () => ({ x: 0, y: 0 }),
		},
		node: {
			type: Object,
			default: null,
		},
		addPosition: {
			type: String,
			default: '',
		},
		portIndex: {
			type: Number,
			default: 0,
		},
	},
	inject: ['parent'],
	computed: {
		menuStyle() {
			const viewportHeight = window.innerHeight;
			const viewportWidth = window.innerWidth;
			const menuMinHeight = 200; // 菜单最小高度
			const menuWidth = 200; // 菜单宽度
			const padding = 16; // 距离视口边缘的安全距离

			let top = this.position.y;
			let left = this.position.x;

			// 计算菜单可用的最大高度
			let maxHeight = viewportHeight - top - padding;

			// 如果剩余空间不足，尝试向上显示或调整位置
			if (maxHeight < menuMinHeight) {
				// 向上显示：调整顶部位置
				top = Math.max(padding, this.position.y - menuMinHeight);
				maxHeight = this.position.y - padding;
			}

			// 确保不超出右边界
			if (left + menuWidth > viewportWidth - padding) {
				left = viewportWidth - menuWidth - padding;
			}

			// 限制最大高度
			maxHeight = Math.min(maxHeight, viewportHeight - 2 * padding);

			return {
				left: `${left}px`,
				top: `${top}px`,
				maxHeight: `${maxHeight}px`,
			};
		},
		canAddNode() {
			return this.addPosition && this.node;
		},
		// 检查是否可以向右添加节点
		canAddRight() {
			if (this.addPosition !== 'right' || !this.node || !this.parent) {
				return true;
			}

			// 获取当前节点已有的连接数量
			const existingConnections = this.parent.connections?.filter((conn) => conn.sourceId === this.node.id) || [];

			// 如果不是分支节点且已经有连接，则不能向右添加
			if (!['switch', 'question'].includes(this.node.type) && existingConnections.length > 0) {
				return false;
			}

			return true;
		},
		// 获取排序后的分组列表
		categories() {
			return getSortedCategories();
		},
		// 获取按分组组织的节点类型
		groupedNodeTypes() {
			// 如果不能向右添加，返回空对象
			if (!this.canAddRight) {
				return {};
			}

			const grouped = getGroupedNodeTypes();
			const result = {};

			// 过滤每个分组中的节点
			Object.keys(grouped).forEach((categoryKey) => {
				let types = grouped[categoryKey].map((config) => ({
					type: config.type,
					name: config.name,
				}));

				// 根据添加位置过滤节点
				if (this.addPosition === 'replace') {
					types = types.filter((node) => node.type !== 'start' && node.type !== this.node?.type);
				} else {
					types = types.filter((node) => node.type !== 'start');
				}

				// 只保留有节点的分组
				if (types.length > 0) {
					result[categoryKey] = types;
				}
			});

			return result;
		},
		// 检查是否有可用节点
		hasAvailableNodes() {
			return Object.keys(this.groupedNodeTypes).length > 0;
		},
	},
	methods: {
		handleAddNode(type) {
			this.$emit('add', type);
			this.$emit('update:visible', false);
		},
		handleClickOutside(e) {
			if (!this.$el.contains(e.target)) {
				this.$emit('update:visible', false);
			}
		},
		// 检查是否有下一个可见的分组
		hasNextVisibleCategory(currentIndex) {
			for (let i = currentIndex + 1; i < this.categories.length; i++) {
				if (this.groupedNodeTypes[this.categories[i].key]) {
					return true;
				}
			}
			return false;
		},
	},
	watch: {
		visible(val) {
			if (!val) {
				this.$emit('update:visible', false);
			}
		},
	},
	mounted() {
		// 点击外部关闭菜单
		document.addEventListener('click', this.handleClickOutside);
	},
	beforeUnmount() {
		document.removeEventListener('click', this.handleClickOutside);
	},
};
</script>

<style scoped>
@keyframes menuFadeIn {
	from {
		opacity: 0;
		transform: scale(0.95);
	}
	to {
		opacity: 1;
		transform: scale(1);
	}
}

/* 自定义滚动条 */
.scrollbar-thin::-webkit-scrollbar {
	width: 6px;
}
.scrollbar-thin::-webkit-scrollbar-track {
	background: transparent;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
	background-color: #d1d5db;
	border-radius: 3px;
}
.scrollbar-thin::-webkit-scrollbar-thumb:hover {
	background-color: #9ca3af;
}
</style>
