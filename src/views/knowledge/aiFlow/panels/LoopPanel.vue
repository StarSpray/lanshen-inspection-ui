<template>
	<div class="panel-content">
		<!-- 输入参数配置 -->
		<div class="panel-section mb-2">
			<div class="panel-header flex justify-between items-center">
				<span>输入变量</span>
				<el-button type="primary" size="small" @click="addParam">
					<el-icon>
						<Plus />
					</el-icon>
					添加
				</el-button>
			</div>

			<div class="params-list">
				<div v-for="(param, index) in inputParams" :key="index" class="mb-4">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="9">
								<el-input v-model="param.name" placeholder="变量名" />
							</el-col>
							<el-col :span="12">
								<el-select v-model="param.type" placeholder="变量值" class="w-full">
									<el-option-group v-for="item in previousOutputParams" :key="item.name" :label="item.name">
										<el-option v-for="p in item.list" :key="p.name" :label="p.name" :value="`${item.id}.${p.name}`" />
									</el-option-group>
								</el-select>
							</el-col>
							<el-col :span="3">
								<el-button @click="removeParam(index)">
									<el-icon>
										<Delete />
									</el-icon>
								</el-button>
							</el-col>
						</el-row>
					</div>
				</div>
			</div>
		</div>

		<!-- 循环配置 -->
		<div class="panel-section mb-2">
			<div class="panel-header flex justify-between items-center">
				<span>循环配置</span>
				<!-- 迭代变量快速配置 -->
				<el-popover placement="left" :width="280" trigger="click">
					<template #reference>
						<el-link type="primary" :underline="false" class="text-xs">
							<el-icon><Setting /></el-icon>
							${loop.{{ loopParams.iterationVarName || 'index' }}}
						</el-link>
					</template>
					<div>
						<div class="text-sm text-gray-700 mb-2">迭代变量名</div>
						<el-input v-model="loopParams.iterationVarName" placeholder="index" size="small">
							<template #prepend>loop.</template>
						</el-input>
						<div class="text-xs text-gray-500 mt-2">在子流程中通过 ${loop.{{ loopParams.iterationVarName || 'index' }}} 访问当前迭代索引（从0开始）</div>
					</div>
				</el-popover>
			</div>

			<!-- 最大循环次数（仅滑块） -->
			<div class="mt-4">
				<div class="flex justify-between items-center mb-3">
					<span class="text-sm text-gray-700">重复执行次数</span>
					<el-tag size="large" type="primary">{{ loopParams.maxIterations }} 次</el-tag>
				</div>
				<el-slider
					v-model="loopParams.maxIterations"
					:min="1"
					:max="10"
					:show-tooltip="true"
				/>
			</div>
		</div>

		<!-- 子流程配置 -->
		<div class="panel-section mb-2">
			<div class="panel-header flex justify-between items-center">
				<span>子流程节点</span>
				<div class="flex items-center gap-2">
					<el-dropdown @command="addChildNode" trigger="click">
						<el-button type="primary" size="small">
							<el-icon>
								<Plus />
							</el-icon>
							添加节点
						</el-button>
						<template #dropdown>
							<el-dropdown-menu>
								<el-dropdown-item v-for="nodeType in availableNodeTypes" :key="nodeType.type" :command="nodeType.type">
									<svg-icon :size="16" :name="`local-${nodeType.type}`" class="mr-2" />
									{{ nodeType.name }}
								</el-dropdown-item>
							</el-dropdown-menu>
						</template>
					</el-dropdown>
				</div>
			</div>

			<div v-if="childNodesCount === 0" class="mt-4 p-6 bg-gray-50 rounded">
				<div class="flex flex-col items-center justify-center text-gray-500 text-sm">
					<el-icon class="mb-2" :size="32">
						<InfoFilled />
					</el-icon>
					<span>暂无子节点，点击"添加节点"开始配置</span>
					<div class="mt-2 text-xs text-gray-400">子流程将重复执行 {{ loopParams.maxIterations }} 次</div>
				</div>
			</div>

			<!-- 子节点列表 -->
			<div v-else class="mt-4">
				<div class="mb-2 text-xs text-gray-600">执行顺序（从上到下）：</div>
				<div class="space-y-2">
					<div
						v-for="(childNode, idx) in loopParams.childNodes"
						:key="childNode.id || idx"
						class="flex items-center p-2 bg-white rounded border border-gray-200 hover:border-blue-300 transition-colors"
					>
						<!-- 节点图标和名称 -->
						<svg-icon :size="20" :name="`local-${childNode.type || 'node'}`" class="mr-2" />
						<span class="flex-1 text-sm truncate">{{ childNode.name || childNode.type }}</span>

						<!-- 操作按钮 -->
						<div class="flex items-center gap-1">
							<!-- 上移 -->
							<el-button :disabled="idx === 0" size="small" text @click="moveChildNode(idx, 'up')">
								<el-icon>
									<ArrowUp />
								</el-icon>
							</el-button>
							<!-- 下移 -->
							<el-button :disabled="idx === loopParams.childNodes.length - 1" size="small" text @click="moveChildNode(idx, 'down')">
								<el-icon>
									<ArrowDown />
								</el-icon>
							</el-button>
							<!-- 编辑 -->
							<el-button type="primary" size="small" text @click="editChildNode(childNode, idx)">
								<el-icon>
									<Edit />
								</el-icon>
								编辑
							</el-button>
							<!-- 删除 -->
							<el-button type="danger" size="small" text @click="deleteChildNode(idx)">
								<el-icon>
									<Delete />
								</el-icon>
							</el-button>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- 输出参数 -->
		<div class="panel-section">
			<div class="panel-header">
				<span>输出变量（固定）</span>
			</div>
			<div class="params-list">
				<div v-for="(output, index) in outputParams" :key="index" class="mb-2">
					<div class="param-item">
						<el-row :gutter="12">
							<el-col :span="10">
								<el-text> 变量名： </el-text>
								<el-tag>{{ output.name }}</el-tag>
							</el-col>
							<el-col :span="2">
								<el-text>|</el-text>
							</el-col>
							<el-col :span="11">
								<el-text> 变量类型： </el-text>
								<el-tag>{{ output.type }}</el-tag>
							</el-col>
						</el-row>
					</div>
				</div>
			</div>
		</div>

		<!-- 子节点配置 Dialog -->
		<el-dialog
			v-model="showChildNodeDialog"
			:title="`配置子节点: ${editingChildNode?.name || editingChildNode?.type || ''}`"
			width="600px"
			append-to-body
			destroy-on-close
			@close="handleChildNodeDialogClose"
		>
			<div v-if="editingChildNode && childNodePanelComponent" class="child-node-panel">
				<component :is="childNodePanelComponent" :node="editingChildNode" />
			</div>
			<template #footer>
				<el-button @click="showChildNodeDialog = false">关闭</el-button>
			</template>
		</el-dialog>
	</div>
</template>

<script>
import { Plus, Delete, InfoFilled, ArrowUp, ArrowDown, Edit, Setting } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import common from './common.ts';
import { getNodeConfig, nodeTypes } from '../nodes/nodeTypes';
import './panel.css';

// 导入所有面板组件用于动态加载
const panelModules = import.meta.glob('./*.vue', { eager: true });

export default {
	name: 'LoopPanel',
	components: {
		Plus,
		Delete,
		InfoFilled,
		ArrowUp,
		ArrowDown,
		Edit,
		Setting,
	},
	mixins: [common],
	// 为子节点配置提供特殊的 parent 上下文
	provide() {
		return {
			// 提供访问父画布上下文的能力
			childNodeParent: {
				// 主画布的节点和连接（包含循环节点的上游节点）
				nodes: this.parent?.nodes || [],
				connections: this.parent?.connections || [],
				env: this.parent?.env || [],
				// 循环节点自身
				loopNode: this.node,
				// 迭代变量名
				get loopVarName() {
					return this.loopNode?.loopParams?.iterationVarName || 'index';
				},
			},
		};
	},
	data() {
		return {
			loopParams: this.node.loopParams || {
				maxIterations: 10,
				childNodes: [],
				childConnections: [],
				iterationVarName: 'index',
			},
			// 子节点配置 Dialog 状态
			showChildNodeDialog: false,
			editingChildNode: null,
			editingChildNodeIndex: -1,
		};
	},
	computed: {
		childNodesCount() {
			return this.loopParams.childNodes?.length || 0;
		},
		// 可选的节点类型（排除 start、end、loop）
		availableNodeTypes() {
			return nodeTypes.filter((type) => !['start', 'end', 'loop'].includes(type.type));
		},
		// 子节点配置面板组件
		childNodePanelComponent() {
			if (!this.editingChildNode?.type) return null;

			// 构建面板组件名称
			const panelName = `${this.editingChildNode.type.charAt(0).toUpperCase()}${this.editingChildNode.type.slice(1)}Panel`;

			// 查找对应的面板组件
			const panel = Object.values(panelModules).find((module) => module.default?.name === panelName);

			return panel?.default || null;
		},
	},
	watch: {
		loopParams: {
			deep: true,
			handler(val) {
				this.node.loopParams = val;
			},
		},
	},
	methods: {
		/**
		 * 添加子节点
		 * @param {string} type - 节点类型
		 */
		addChildNode(type) {
			// 获取节点默认配置
			const nodeConfig = getNodeConfig(type);

			// 生成唯一 ID（使用 slice 代替已弃用的 substr）
			const childNodeId = `${this.node.id}_child_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

			// 创建子节点
			const childNode = {
				...nodeConfig,
				id: childNodeId,
				name: nodeConfig.name || type,
			};

			// 添加到子节点列表
			this.loopParams.childNodes.push(childNode);

			ElMessage.success(`已添加 ${childNode.name} 节点`);
		},

		/**
		 * 删除子节点
		 * @param {number} index - 子节点索引
		 */
		deleteChildNode(index) {
			ElMessageBox.confirm('确定要删除这个子节点吗？', '确认删除', {
				confirmButtonText: '删除',
				cancelButtonText: '取消',
				type: 'warning',
			})
				.then(() => {
					this.loopParams.childNodes.splice(index, 1);
					ElMessage.success('删除成功');
				})
				.catch(() => {
					// 取消删除
				});
		},

		/**
		 * 移动子节点
		 * @param {number} index - 当前索引
		 * @param {string} direction - 'up' 或 'down'
		 */
		moveChildNode(index, direction) {
			const targetIndex = direction === 'up' ? index - 1 : index + 1;

			// 边界检查
			if (targetIndex < 0 || targetIndex >= this.loopParams.childNodes.length) {
				return;
			}

			// 交换位置
			const temp = this.loopParams.childNodes[index];
			this.loopParams.childNodes[index] = this.loopParams.childNodes[targetIndex];
			this.loopParams.childNodes[targetIndex] = temp;

			// 触发响应式更新
			this.loopParams.childNodes = [...this.loopParams.childNodes];
		},

		/**
		 * 编辑子节点
		 * @param {object} childNode - 子节点对象
		 * @param {number} index - 子节点索引
		 */
		editChildNode(childNode, index) {
			this.editingChildNode = childNode;
			this.editingChildNodeIndex = index;
			this.showChildNodeDialog = true;
		},

		/**
		 * 子节点配置 Dialog 关闭回调
		 */
		handleChildNodeDialogClose() {
			// 清空编辑状态
			this.editingChildNode = null;
			this.editingChildNodeIndex = -1;
		},
	},
};
</script>

<style scoped>
.space-y-2 > * + * {
	margin-top: 0.5rem;
}
</style>
