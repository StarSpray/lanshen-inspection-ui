import { Node } from '../types/node';

interface NodeType extends Partial<Node> {
	type: string;
	name: string;
	canBeSource: boolean;
	canBeTarget: boolean;
	category?: string; // 节点分组类别
	icon?: string; // 节点图标
	description?: string; // 节点描述
	panel?: string;
	switchParams?: {
		code: string;
		cases: Array<{
			name: string;
			value: number;
		}>;
	};
	questionParams?: {
		modelConfig: {
			model: string;
			max_tokens: number;
			temperature: number;
			top_p: number;
			frequency_penalty: number;
			presence_penalty: number;
			stream: boolean;
		};
		categories: Array<{
			name: string;
			value: string;
		}>;
	};
	codeParams?: {
		code: string;
	};
	noticeParams?: {
		message: string;
	};
	httpParams?: {
		url: string;
		method: string;
		contentType: string;
		bodyParams: any[];
		paramsParams: any[];
		headerParams: any[];
	};
	dbParams?: {
		sql: string;
		dbId: string;
		dbName: string;
	};
	llmParams?: {
		messages: Array<{
			role: string;
			content: string;
		}>;
		modelConfig: {
			model: string;
			isVision: string;
			max_tokens: number;
			temperature: number;
			top_p: number;
			frequency_penalty: number;
			presence_penalty: number;
			stream: boolean;
		};
	};
	mcpParams?: {
		mcpId: string;
		mcpName: string;
		prompt: string;
	};
	ocrParams?: {
		ocrId: string;
		ocrTitle: string;
		higherAnalyze: string;
		chatModelName: string;
		visionModelName: string;
	};
	documentParserParams?: {
		parseStrategy: string;
	};
	textParams?: {
		content: string;
	};
	structuredParams?: {
		messages: Array<{
			role: string;
			content: string;
		}>;
		modelConfig: {
			model: string;
			isVision: string;
			max_tokens: number;
			temperature: number;
			top_p: number;
			frequency_penalty: number;
			presence_penalty: number;
			stream: boolean;
		};
		jsonFields: Array<{
			name: string;
			type: string;
			description?: string;
		}>;
	};
	loopParams?: {
		maxIterations: number;
		childNodes: Node[];
		childConnections: Array<{
			sourceId: string;
			targetId: string;
			portIndex?: number;
		}>;
		iterationVarName?: string;
	};
	difyParams?: {
		baseUrl: string;
		apiKey: string;
		inputs: Array<{
			key: string;
			value: string;
		}>;
		userId: string;
		timeoutSeconds: number;
		fileMappings: string[];
	};
	cozeParams?: {
		baseUrl: string;
		apiKey: string;
		botId: string;
		userId: string;
		conversationId: string;
		timeoutSeconds: number;
		inputs: Array<{
			key: string;
			value: string;
		}>;
		outputKey: string;
	};
	imageGenParams?: {
		prompt: string;
		negativePrompt: string;
		imageSize: string;
		batchSize: number;
		seed: number;
		numInferenceSteps: number;
		guidanceScale: number;
		model: string;
	};
	voiceGenParams?: {
		model: string;
		voice: string;
		speed: number;
		gain: number;
	};
}

// 节点分组配置
export const nodeCategories = {
	FLOW_CONTROL: {
		key: 'flow-control',
		label: '流程控制',
		order: 1,
		defaultCollapsed: false, // 默认展开状态
	},
	AI_CAPABILITY: {
		key: 'ai-capability',
		label: 'AI能力',
		order: 2,
		defaultCollapsed: false,
	},
	MULTIMODAL: {
		key: 'multimodal',
		label: '多模态',
		order: 3,
		defaultCollapsed: false,
	},
	DATA_PROCESSING: {
		key: 'data-processing',
		label: '数据处理',
		order: 4,
		defaultCollapsed: false,
	},
	EXTERNAL_INTEGRATION: {
		key: 'external-integration',
		label: '外部集成',
		order: 5,
		defaultCollapsed: false,
	},
} as const;

export const nodeTypes: NodeType[] = [
	// 流程控制
	{
		type: 'start',
		name: '开始',
		category: nodeCategories.FLOW_CONTROL.key,
		icon: 'Play',
		description: '工作流的起始节点',
		canBeSource: true,
		canBeTarget: false,
		panel: 'StartPanel',
	},
	{
		type: 'end',
		name: '结束',
		category: nodeCategories.FLOW_CONTROL.key,
		icon: 'CircleStop',
		description: '工作流的结束节点',
		canBeSource: false,
		canBeTarget: true,
	},
	{
		type: 'switch',
		name: '分支节点',
		category: nodeCategories.FLOW_CONTROL.key,
		icon: 'GitBranch',
		description: '根据条件选择不同的执行分支',
		canBeSource: true,
		canBeTarget: true,
		switchParams: {
			code: 'function main(args) {\n  // 根据参数，选择执行分支0 ，还是分支1\n  return args.arg1 === "xxx" ? 0 : 1;\n}',
			cases: [
				{
					name: '分支1',
					value: 0,
				},
				{
					name: '分支2',
					value: 1,
				}
			],
		},
		outputParams: [
			{
				name: 'index',
				type: 'String',
			},
		],
	},
	{
		type: 'loop',
		name: '循环节点',
		category: nodeCategories.FLOW_CONTROL.key,
		icon: 'RefreshCw',
		description: '重复执行子流程，支持迭代控制',
		canBeSource: true,
		canBeTarget: true,
		loopParams: {
			maxIterations: 10,
			childNodes: [],
			childConnections: [],
			iterationVarName: 'index',
		},
		inputParams: [],
		outputParams: [
			{
				name: 'results',
				type: 'Array',
			},
			{
				name: 'iterations',
				type: 'Number',
			},
		],
	},

	// AI能力
	{
		type: 'llm',
		name: 'LLM大模型',
		category: nodeCategories.AI_CAPABILITY.key,
		icon: 'Brain',
		description: '调用大语言模型进行对话和生成',
		canBeSource: true,
		canBeTarget: true,
		llmParams: {
			messages: [
				{
					role: 'user',
					content: '${arg1}',
				},
			],
			modelConfig: {
				model: '',
				isVision: '0',
				max_tokens: 4096,
				temperature: 0.7,
				top_p: 1,
				frequency_penalty: 0,
				presence_penalty: 0,
				stream: true,
			},
		},
		outputParams: [
			{
				name: 'content',
				type: 'String',
			},
		],
	},
	{
		type: 'question',
		name: '问题分类',
		category: nodeCategories.AI_CAPABILITY.key,
		icon: 'ListTodo',
		description: '使用AI对问题进行智能分类',
		canBeSource: true,
		canBeTarget: true,
		questionParams: {
			modelConfig: {
				model: '',
				max_tokens: 4096,
				temperature: 0.7,
				top_p: 1,
				frequency_penalty: 0,
				presence_penalty: 0,
				stream: true,
			},
			categories: [
				{
					name: '1',
					value: '1',
				},
				{
					name: '2',
					value: '2',
				},
			],
		},
		outputParams: [
			{
				name: 'index',
				type: 'String',
			},
		],
	},
	{
		type: 'structured',
		name: '结构化输出',
		category: nodeCategories.AI_CAPABILITY.key,
		icon: 'Table',
		description: '将AI输出转换为结构化JSON格式',
		canBeSource: true,
		canBeTarget: true,
		structuredParams: {
			messages: [
				{
					role: 'user',
					content: '${arg1}',
				},
			],
			modelConfig: {
				model: '',
				isVision: '0',
				max_tokens: 4096,
				temperature: 0.7,
				top_p: 1,
				frequency_penalty: 0,
				presence_penalty: 0,
				stream: true,
			},
			jsonFields: [
				{
					name: 'name',
					type: 'String',
					description: '姓名',
				},
				{
					name: 'age',
					type: 'Number',
					description: '年龄',
				},
			],
		},
		inputParams: [
			{
				name: 'arg1',
				type: '',
			},
		],
		outputParams: [
			{
				name: 'result',
				type: 'Object',
			},
		],
	},
	{
		type: 'rag',
		name: 'RAG知识库',
		category: nodeCategories.AI_CAPABILITY.key,
		icon: 'BookOpen',
		description: '检索增强生成，从知识库获取相关信息',
		canBeSource: true,
		canBeTarget: true,
		ragParams: {
			datasetId: 0,
			datasetName: '',
			prompt: '${arg1}',
			onlyRecall: '1',
		},
		outputParams: [
			{
				name: 'result',
				type: 'String',
			},
			{
				name: 'ragSearched',
				type: 'String',
			},
		],
	},
	{
		type: 'mcp',
		name: 'MCP服务',
		category: nodeCategories.AI_CAPABILITY.key,
		icon: 'Puzzle',
		description: '调用模型上下文协议服务',
		canBeSource: true,
		canBeTarget: true,
		mcpParams: {
			mcpId: '',
			mcpName: '',
			prompt: '${arg1}',
		},
		outputParams: [
			{
				name: 'result',
				type: 'Object',
			},
			{
				name: 'status',
				type: 'String',
			},
		],
	},
	{
		type: 'ocr',
		name: 'OCR识别',
		category: nodeCategories.AI_CAPABILITY.key,
		icon: 'ScanText',
		description: '图像文字识别，从图片中提取文本',
		canBeSource: true,
		canBeTarget: true,
		ocrParams: {
			ocrId: '',
			ocrTitle: '',
			higherAnalyze: '0',
			chatModelName: '',
			visionModelName: '',
		},
		inputParams: [],
		outputParams: [
			{
				name: 'result',
				type: 'Object',
			},
		],
	},
	{
		type: 'documentParser',
		name: '文档解析',
		category: nodeCategories.AI_CAPABILITY.key,
		icon: 'FileStack',
		description: '解析Office和PDF文档，提取文本内容',
		canBeSource: true,
		canBeTarget: true,
		documentParserParams: {
			parseStrategy: 'AUTO',
		},
		inputParams: [],
		outputParams: [
			{
				name: 'result',
				type: 'String',
			},
		],
	},

	// 多模态
	{
		type: 'imageGen',
		name: '图片生成',
		category: nodeCategories.MULTIMODAL.key,
		icon: 'Image',
		description: '根据文本描述生成图片',
		canBeSource: true,
		canBeTarget: true,
		imageGenParams: {
			prompt: '',
			negativePrompt: '',
			imageSize: '1024x1024',
			batchSize: 1,
			seed: 0,
			numInferenceSteps: 20,
			guidanceScale: 7.5,
			model: '',
		},
		inputParams: [],
		outputParams: [
			{
				name: 'imageUrl',
				type: 'String',
			},
			{
				name: 'result',
				type: 'Object',
			},
		],
	},
	{
		type: 'voiceGen',
		name: '音频生成',
		category: nodeCategories.MULTIMODAL.key,
		icon: 'Volume2',
		description: '将文本转换为语音',
		canBeSource: true,
		canBeTarget: true,
		voiceGenParams: {
			model: '',
			voice: '',
			speed: 1.0,
			gain: 0,
		},
		inputParams: [],
		outputParams: [
			{
				name: 'audioUrl',
				type: 'String',
			},
			{
				name: 'result',
				type: 'Object',
			},
		],
	},

	// 数据处理
	{
		type: 'code',
		name: '执行代码',
		category: nodeCategories.DATA_PROCESSING.key,
		icon: 'Code',
		description: '执行自定义JavaScript代码',
		canBeSource: true,
		canBeTarget: true,
		codeParams: {
			code: 'function main(args){\n  return ""\n}',
		},
		outputParams: [
			{
				name: 'result',
				type: 'String',
			}
		],
	},
	{
		type: 'text',
		name: '文本节点',
		category: nodeCategories.DATA_PROCESSING.key,
		icon: 'FileText',
		description: '输出固定或动态文本内容',
		canBeSource: true,
		canBeTarget: true,
		textParams: {
			content: '',
		},
		outputParams: [
			{
				name: 'result',
				type: 'String',
			},
		],
	},
	{
		type: 'db',
		name: 'DB数据库',
		category: nodeCategories.DATA_PROCESSING.key,
		icon: 'Database',
		description: '执行数据库SQL查询',
		canBeSource: true,
		canBeTarget: true,
		dbParams: {
			sql: '',
			dbId: '',
			dbName: '',
		},
		outputParams: [
			{
				name: 'result',
				type: 'String',
			},
		],
	},

	// 外部集成
	{
		type: 'http',
		name: 'HTTP请求',
		category: nodeCategories.EXTERNAL_INTEGRATION.key,
		icon: 'Globe',
		description: '发送HTTP/HTTPS请求到外部API',
		canBeSource: true,
		canBeTarget: true,
		httpParams: {
			url: '',
			method: '',
			contentType: 'application/json',
			bodyParams: [],
			paramsParams: [],
			headerParams: [],
		},
		outputParams: [
			{
				name: 'body',
				type: 'Object',
			},
			{
				name: 'status_code',
				type: 'Number',
			},
			{
				name: 'headers',
				type: 'Object',
			},
		],
	},
	{
		type: 'notice',
		name: '消息通知',
		category: nodeCategories.EXTERNAL_INTEGRATION.key,
		icon: 'Bell',
		description: '发送消息通知到外部系统',
		canBeSource: true,
		canBeTarget: true,
		noticeParams: {
			message: '',
		},
		outputParams: [
			{
				name: 'result',
				type: 'Boolean',
			},
		],
	},
	{
		type: 'dify',
		name: 'Dify工作流',
		category: nodeCategories.EXTERNAL_INTEGRATION.key,
		icon: 'Workflow',
		description: '调用外部Dify平台的Workflow能力',
		canBeSource: true,
		canBeTarget: true,
		difyParams: {
			baseUrl: '',
			apiKey: '',
			inputs: [],
			userId: '',
			timeoutSeconds: 60,
			fileMappings: [],
		},
		outputParams: [
			{
				name: 'content',
				type: 'String',
			},
			{
				name: 'result',
				type: 'Object',
			},
			{
				name: 'workflowRunId',
				type: 'String',
			},
		],
	},
	{
		type: 'coze',
		name: 'Coze对话',
		category: nodeCategories.EXTERNAL_INTEGRATION.key,
		icon: 'Promotion',
		description: '调用Coze平台的Bot进行对话',
		canBeSource: true,
		canBeTarget: true,
		cozeParams: {
			baseUrl: 'https://api.coze.cn',
			apiKey: '',
			botId: '',
			userId: '',
			conversationId: '',
			timeoutSeconds: 60,
			inputs: [],
			outputKey: 'content',
		},
		outputParams: [
			{
				name: 'content',
				type: 'String',
			},
			{
				name: 'tokens',
				type: 'Number',
			},
			{
				name: 'conversationId',
				type: 'String',
			},
		],
	},
];

import { deepClone } from '/@/utils/other';

export const getNodeConfig = (type: string): NodeType => {
	const nodeConfig = nodeTypes.find((node) => node.type === type) || nodeTypes[0];
	// 深拷贝节点配置，避免多个节点共享同一个对象引用
	return deepClone(nodeConfig) as NodeType;
};

/**
 * 获取按分组组织的节点列表
 * @returns 分组后的节点对象，key为分组key，value为该分组下的节点数组
 */
export const getGroupedNodeTypes = () => {
	const grouped: Record<string, NodeType[]> = {};

	// 初始化所有分组
	Object.values(nodeCategories).forEach((category) => {
		grouped[category.key] = [];
	});

	// 将节点分配到对应分组
	nodeTypes.forEach((node) => {
		const category = node.category || 'other';
		if (!grouped[category]) {
			grouped[category] = [];
		}
		grouped[category].push(node);
	});

	return grouped;
};

/**
 * 获取按order排序的分组列表
 * @returns 排序后的分组数组
 */
export const getSortedCategories = () => {
	return Object.values(nodeCategories).sort((a, b) => a.order - b.order);
};

/**
 * 根据分组key获取分组信息
 * @param key 分组key
 * @returns 分组配置
 */
export const getCategoryByKey = (key: string) => {
	return Object.values(nodeCategories).find((cat) => cat.key === key);
};

/**
 * 统计每个分组的节点数量
 * @param filterFn 可选的节点过滤函数
 * @returns 分组节点数量映射对象
 */
export const getNodeCountByCategory = (filterFn?: (node: NodeType) => boolean) => {
	const counts: Record<string, number> = {};

	// 初始化所有分组计数为 0
	Object.values(nodeCategories).forEach((category) => {
		counts[category.key] = 0;
	});

	// 统计节点数量
	const filteredNodes = filterFn ? nodeTypes.filter(filterFn) : nodeTypes;
	filteredNodes.forEach((node) => {
		const category = node.category || 'other';
		if (counts[category] !== undefined) {
			counts[category]++;
		}
	});

	return counts;
};

/**
 * 获取默认折叠状态配置
 * @returns 分组折叠状态映射对象
 */
export const getDefaultCollapsedState = () => {
	const state: Record<string, boolean> = {};
	Object.values(nodeCategories).forEach((category) => {
		state[category.key] = category.defaultCollapsed;
	});
	return state;
};

export type { NodeType };
