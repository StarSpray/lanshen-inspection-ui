// Node types for AI Flow

// Basic node interface
export interface Node {
	id: string;
	type: string;
	name?: string;
	inputParams?: ParamItem[];
	outputParams?: ParamItem[];
	bodyParams?: ParamItem[];
	headerParams?: ParamItem[];
	_branchIndex?: number;
	[key: string]: any;
}

// Parameter item interface
export interface ParamItem {
	name?: string;
	type?: string;
	value?: any;
	key?: string;
	[key: string]: any;
}

// Connection between nodes
export interface Connection {
	id?: string;
	sourceId: string;
	targetId: string;
	portIndex?: number;
	[key: string]: any;
}

// Execution node with status
export interface ExecutionNode extends Node {
	status: 'pending' | 'running' | 'success' | 'error' | 'skipped';
	startTime?: number;
	duration?: number;
	tokens?: number;
	input?: any;
	output?: any;
	error?: string;
}

// Context for node execution
export interface ExecutionContext {
	variables: Record<string, any>;
	params: Record<string, any>;
	envs: Record<string, any>;
}

// Loop node parameters
export interface LoopParams {
	maxIterations: number; // 最大循环次数
	childNodes: Node[]; // 子节点数组
	childConnections: Connection[]; // 子节点连接
	iterationVarName?: string; // 迭代变量名（用于访问当前迭代索引）
}

// Result of node execution
export interface NodeExecutionResult {
	result: Record<string, any>;
	tokens?: number;
}

// Options for node execution
export interface ExecutionOptions {
	appId?: string;
	conversationId?: string;
	[key: string]: any;
}

// SSE连接状态类型
export type SSEConnectionState = 'idle' | 'connecting' | 'connected' | 'error' | 'closed';

// Node mixin data interface (使用VueUse优化版本)
export interface NodeData {
	id: string | null;
	form: Record<string, any>;
	env: Array<{ name: string; value: any }>;
	nodes: Node[];
	connections: Connection[];
	startNodeParams?: ParamItem[];
	showExecutionPanel?: boolean;
	isStream?: boolean;
	// VueUse优化的SSE状态
	conversationId: string;
	isRunning: boolean;
	connectionState: SSEConnectionState;
	executionResult: any;
	executionNodes: ExecutionNode[];
	executionTime: string;
	totalTokens: number;
	sseCleanupFn: (() => void) | null;
	throttledConnectionCheck: (() => boolean) | null; // VueUse防抖函数
}
