import { Node, ParamItem } from '../types/node';
import { PanelComponent, PreviousNodeOutput } from '../types/panel';

// 校验结果类型
export interface ValidationResult {
	valid: boolean;
	errors: { field: string; message: string }[];
}

export default {
	inject: {
		parent: { default: null },
		childNodeParent: { default: null },
	},
	props: {
		node: {
			type: Object as () => Node,
			required: true,
		},
	},
	data() {
		return {
			inputParams: this.node.inputParams || [],
			outputParams: this.node.outputParams || [],
		};
	},
	computed: {
		// 获取实际的 parent 上下文（子节点使用 childNodeParent，普通节点使用 parent）
		actualParent() {
			return (this as any).childNodeParent || (this as any).parent;
		},
		// 获取所有上级节点的输入参数
		previousInputParams(): Array<{ id: string; name: string; list: ParamItem[] }> {
			const previousNodes = this.previousNodes;
			return previousNodes.map((node) => {
				const { id, name, inputParams = [] } = node;
				return {
					id: id,
					name: name,
					list: inputParams || [],
				};
			});
		},
		// 获取所有上级节点的输出参数和全局环境变量
		previousOutputParams(): PreviousNodeOutput[] {
			const previousNodes = this.previousNodes;
			const nodeOutputs = previousNodes.map((node) => {
				const { id, name, outputParams = [] } = node;
				return {
					id: id,
					name: name,
					list: outputParams,
				};
			});

			// 添加全局环境变量
			if ((this as any).actualParent.env && (this as any).actualParent.env.length) {
				nodeOutputs.push({
					id: 'global',
					name: '全局环境变量',
					list: (this as any).actualParent.env.map((env: { name: string; value: any }) => ({
						name: env.name,
						value: 'global',
					})),
				});
			}

			// 如果是在循环节点中配置子节点，添加 loop 变量
			if ((this as any).childNodeParent?.loopNode) {
				const loopVarName = (this as any).childNodeParent.loopVarName || 'index';
				nodeOutputs.push({
					id: 'loop',
					name: '循环变量',
					list: [
						{
							name: loopVarName,
							type: 'Number',
							description: '当前迭代索引（从0开始）',
						},
					],
				});
			}

			return nodeOutputs;
		},
		// 递归获取所有上级节点
		previousNodes(): Node[] {
			const nodes: Node[] = [];
			const findPreviousNodes = (nodeId: string): void => {
				const connection = (this as any).actualParent.connections.find((conn: { targetId: string }) => conn.targetId === nodeId);
				if (!connection) return;

				const node = (this as any).actualParent.nodes.find((node: Node) => node.id === connection.sourceId);
				if (node) {
					nodes.push(node);
					findPreviousNodes(node.id);
				}
			};

			// 如果是子节点，需要从循环节点开始查找上游节点
			const startNodeId = (this as any).childNodeParent?.loopNode?.id || this.node.id;
			findPreviousNodes(startNodeId);
			return nodes;
		},
		nextNode(): Node {
			const connection = (this as any).actualParent.connections.find((conn: { sourceId: string }) => conn.sourceId === this.node.id);
			if (!connection) return {} as Node;
			return (this as any).actualParent.nodes.find((node: Node) => node.id === connection.targetId) || ({} as Node);
		},
	},

	watch: {
		outputParams: {
			deep: true,
			handler(): void {
				this.updateVariables();
				this.updateValidationStatus();
			},
		},
		inputParams: {
			deep: true,
			handler(): void {
				this.updateVariables();
				this.updateValidationStatus();
			},
		},
	},
	mounted() {
		// 组件挂载时立即进行校验
		this.$nextTick(() => {
			this.updateValidationStatus();
		});
	},
	methods: {
		addParam(): void {
			this.inputParams.push({
				name: `arg${this.inputParams.length + 1}`,
				type: '',
			});
		},
		addOutput(): void {
			this.outputParams.push({
				name: `result${this.outputParams.length + 1}`,
				type: '',
			});
		},

		removeParam(index: number): void {
			this.inputParams.splice(index, 1);
		},

		removeOutput(index: number): void {
			this.outputParams.splice(index, 1);
		},
		updateVariables(): void {
			this.node.outputParams = [...this.outputParams];
			this.node.inputParams = [...this.inputParams];
			(this as any).$emit('update:node', this.node);
		},
		// 更新校验状态
		updateValidationStatus(): void {
			const result = this.validate();
			this.node.hasValidationError = !result.valid;
			this.node.validationErrors = result.errors || [];
		},
		// 默认校验方法，子组件可重写
		validate(): ValidationResult {
			return { valid: true, errors: [] };
		},
	},
};
