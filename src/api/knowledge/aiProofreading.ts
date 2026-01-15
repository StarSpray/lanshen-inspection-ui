import request from '/@/utils/request';

export interface ResultData<T = any> {
	code: number;
	data?: T;
	obj?: T;
	msg?: string;
}

export namespace AiProofreadingApi {
	export interface DimensionNode {
		id: string;
		parentId: string | null;
		name: string;
		code: string;
		description?: string;
		defaultEnabled?: number | string | boolean;
		weight?: number;
		dimensionId: string; // Snowflake ID - use string to avoid precision loss
		parentCode?: string | null;
		dimensionLevel?: number;
		sortOrder?: number;
		category?: string;
		dimensionStatus?: string;
		createTime?: string;
		updateTime?: string;
		extra?: {
			dimensionId?: string;
			code?: string;
			parentCode?: string | null;
			level?: number;
			category?: string;
			description?: string;
			defaultEnabled?: number | string | boolean;
			status?: string;
			sortOrder?: number;
		};
		children?: DimensionNode[];
	}

	export interface DimensionTree {
		response: ResultData<DimensionNode[]>;
	}

	export interface DimensionCreate {
		request: {
			parentCode?: string | null;
			name: string;
			code: string;
			description?: string;
			category?: string;
			weight?: number;
			sortOrder?: number;
			defaultEnabled?: number;
			dimensionStatus?: string;
		};
		response: ResultData<boolean>;
	}

	export interface DimensionUpdate {
		request: DimensionCreate['request'] & {
			id: string; // Snowflake ID - use string to avoid precision loss
		};
		response: ResultData<boolean>;
	}

	export interface DimensionDelete {
		request: Array<string | number>;
		response: ResultData<boolean>;
	}

	export interface DimensionDetails {
		request: {
			id?: string; // Snowflake ID - use string to avoid precision loss
		};
		response: ResultData<DimensionNode[]>;
	}

	export interface DimensionSelection {
		code: string;
		name: string;
		enabled: boolean;
		children?: DimensionSelection[];
	}

	export interface StartCheck {
		request: {
			fileName: string;
			htmlContent: string;
			dimensions: DimensionSelection[];
		};
		response: ResultData<{
			jobId: string | number;
		}>;
	}

	export interface JobStatus {
		request: {
			jobId: string | number;
		};
		response: ResultData<{
			jobId: string | number;
			jobStatus: string;
			finishTime?: string;
			error?: string;
			processInfo?: string;
		}>;
	}

	export interface JobResultItem {
		id: string | number;
		category?: string;
		issueType?: string;
		description?: string;
		issueText?: string;
		suggestion?: string;
		changeTo?: string;
		jobId?: string | number;
		createTime?: string;
		startOffset?: number;
		endOffset?: number;
		length?: number;
		matchIndex?: number;
	}

	export interface JobResults {
		request: {
			jobId: string | number;
		};
		response: ResultData<JobResultItem[]>;
	}

	export interface CheckJobHistoryRecord {
		id: string | number;
		fileName: string;
		fileContent?: string;
		jobStatus?: string;
		finishTime?: string | null;
		createBy?: string;
		createTime?: string;
		updateTime?: string;
		error?: string | null;
	}

	export interface HistoryPage {
		request: {
			current: number;
			size: number;
			fileName?: string;
			jobStatus?: string | number;
		};
		response: ResultData<{
			records: CheckJobHistoryRecord[];
			total: number;
			size: number;
			current: number;
			pages?: number;
			[key: string]: any;
		}>;
	}

	export interface HistoryDetail {
		request: {
			jobId: string | number;
		};
		response: ResultData<CheckJobHistoryRecord>;
	}

	export interface LeaderRecord {
		id: string | number;
		name: string;
		leaderPosition: string;
		leaderSort?: number | string | null;
	}

	export interface LeaderPage {
		request: {
			current: number;
			size: number;
		};
		response: ResultData<{
			records: LeaderRecord[];
			total: number;
			size: number;
			current: number;
			pages?: number;
		}>;
	}

	export interface LeaderCreate {
		request: {
			name: string;
			leaderPosition: string;
			leaderSort?: number | string | null;
		};
		response: ResultData<boolean>;
	}

	export interface LeaderUpdate {
		request: LeaderCreate['request'] & {
			id: string | number;
		};
		response: ResultData<boolean>;
	}

	export interface LeaderDelete {
		request: Array<string | number>;
		response: ResultData<boolean>;
	}
}

export namespace SensitiveWordApi {
	export interface SensitiveWordRecord {
		sensitiveId: string;
		sensitiveWord: string;
		sensitiveType: '0' | '1' | string;
		remark?: string | null;
		createTime?: string;
	}

	export interface Page {
		request: {
			current: number;
			size: number;
			sensitiveWord?: string;
			sensitiveType?: string;
			descs?: string;
			ascs?: string;
		};
		response: ResultData<{
			records: SensitiveWordRecord[];
			total: number;
			size: number;
			current: number;
			pages?: number;
		}>;
	}

	export interface Create {
		request: {
			sensitiveWord: string;
			sensitiveType: '0' | '1' | string;
			remark?: string;
		};
		response: ResultData<boolean>;
	}

	export interface Update {
		request: {
			sensitiveId: string | number;
			sensitiveWord: string;
			sensitiveType: '0' | '1' | string;
			remark?: string;
		};
		response: ResultData<boolean>;
	}

	export interface Delete {
		request: Array<string | number>;
		response: ResultData<boolean>;
	}

	export interface Match {
		request: {
			sensitiveWord: string;
		};
		response: ResultData<string[]>;
	}
}

export const fetchProofreadDimensionTree = () => {
	return request({
		url: '/knowledge/aiProofreadCheckDimension/tree',
		method: 'get',
	}) as Promise<AiProofreadingApi.DimensionTree['response']>;
};

export const startProofreadCheckJob = (params: AiProofreadingApi.StartCheck['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckJob/start-check',
		method: 'post',
		data: params,
	}) as Promise<AiProofreadingApi.StartCheck['response']>;
};

export const fetchProofreadJobStatus = (jobId: AiProofreadingApi.JobStatus['request']['jobId']) => {
	const normalizedId = String(jobId ?? '').trim();
	if (!normalizedId) {
		return Promise.reject({ msg: '缺少任务 ID' });
	}
	return request({
		url: `/knowledge/aiProofreadCheckJob/${encodeURIComponent(normalizedId)}/status`,
		method: 'get',
	}) as Promise<AiProofreadingApi.JobStatus['response']>;
};

export const fetchProofreadJobResults = (jobId: AiProofreadingApi.JobResults['request']['jobId']) => {
	const normalizedId = String(jobId ?? '').trim();
	if (!normalizedId) {
		return Promise.reject({ msg: '缺少任务 ID' });
	}
	return request({
		url: `/knowledge/aiProofreadCheckJob/${encodeURIComponent(normalizedId)}/results`,
		method: 'get',
	}) as Promise<AiProofreadingApi.JobResults['response']>;
};

export const fetchProofreadHistoryPage = (params: AiProofreadingApi.HistoryPage['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckJob/page',
		method: 'get',
		params,
	}) as Promise<AiProofreadingApi.HistoryPage['response']>;
};

export const fetchProofreadHistoryDetail = (jobId: AiProofreadingApi.HistoryDetail['request']['jobId']) => {
	const normalizedId = String(jobId ?? '').trim();
	if (!normalizedId) {
		return Promise.reject({ msg: '缺少任务 ID' });
	}
	return request({
		url: `/knowledge/aiProofreadCheckJob/${encodeURIComponent(normalizedId)}`,
		method: 'get',
	}) as Promise<AiProofreadingApi.HistoryDetail['response']>;
};

export const deleteProofreadJob = (ids: (string | number)[]) => {
	return request({
		url: '/knowledge/aiProofreadCheckJob',
		method: 'delete',
		data: ids,
	});
};

export const fetchSensitiveWordPage = (params: SensitiveWordApi.Page['request']) => {
	return request({
		url: '/knowledge/sysSensitiveWord/page',
		method: 'get',
		params,
	}) as Promise<SensitiveWordApi.Page['response']>;
};

export const createSensitiveWord = (params: SensitiveWordApi.Create['request']) => {
	return request({
		url: '/knowledge/sysSensitiveWord',
		method: 'post',
		data: params,
	}) as Promise<SensitiveWordApi.Create['response']>;
};

export const updateSensitiveWord = (params: SensitiveWordApi.Update['request']) => {
	return request({
		url: '/knowledge/sysSensitiveWord',
		method: 'put',
		data: params,
	}) as Promise<SensitiveWordApi.Update['response']>;
};

export const deleteSensitiveWord = (ids: SensitiveWordApi.Delete['request']) => {
	return request({
		url: '/knowledge/sysSensitiveWord',
		method: 'delete',
		data: ids,
	}) as Promise<SensitiveWordApi.Delete['response']>;
};

export const matchSensitiveWord = (params: SensitiveWordApi.Match['request']) => {
	return request({
		url: '/knowledge/sysSensitiveWord/match',
		method: 'post',
		data: params,
	}) as Promise<SensitiveWordApi.Match['response']>;
};

export const fetchProofreadLeaderPage = (params: AiProofreadingApi.LeaderPage['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckLeader/page',
		method: 'get',
		params,
	}) as Promise<AiProofreadingApi.LeaderPage['response']>;
};

export const createProofreadLeader = (params: AiProofreadingApi.LeaderCreate['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckLeader',
		method: 'post',
		data: params,
	}) as Promise<AiProofreadingApi.LeaderCreate['response']>;
};

export const updateProofreadLeader = (params: AiProofreadingApi.LeaderUpdate['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckLeader',
		method: 'put',
		data: params,
	}) as Promise<AiProofreadingApi.LeaderUpdate['response']>;
};

export const deleteProofreadLeader = (ids: AiProofreadingApi.LeaderDelete['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckLeader',
		method: 'delete',
		data: ids,
	}) as Promise<AiProofreadingApi.LeaderDelete['response']>;
};

// ==================== 维度管理 CRUD ====================

export const getDimensionDetails = (params: AiProofreadingApi.DimensionDetails['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckDimension/details',
		method: 'get',
		params,
	}) as Promise<AiProofreadingApi.DimensionDetails['response']>;
};

export const addDimension = (data: AiProofreadingApi.DimensionCreate['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckDimension',
		method: 'post',
		data,
	}) as Promise<AiProofreadingApi.DimensionCreate['response']>;
};

export const updateDimension = (data: AiProofreadingApi.DimensionUpdate['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckDimension',
		method: 'put',
		data,
	}) as Promise<AiProofreadingApi.DimensionUpdate['response']>;
};

export const deleteDimension = (ids: AiProofreadingApi.DimensionDelete['request']) => {
	return request({
		url: '/knowledge/aiProofreadCheckDimension',
		method: 'delete',
		data: ids,
	}) as Promise<AiProofreadingApi.DimensionDelete['response']>;
};

// ==================== 提示词管理 CRUD ====================

export namespace PromptBlockApi {
	export interface PromptBlock {
		id?: string; // Snowflake ID
		dimensionCode: string;
		promptContent: string;
		blockStatus?: string; // '1'=启用, '0'=禁用
		blockVersion?: number; // INT 类型，从1开始递增
		createTime?: string;
		updateTime?: string;
	}

	export interface VersionMap {
		[dimensionCode: string]: number; // 维度编码 -> 版本号的映射
	}

	export interface DetailsRequest {
		dimensionCode?: string;
		id?: string;
	}

	export interface DetailsResponse {
		response: ResultData<PromptBlock[]>;
	}

	export interface AllVersionsResponse {
		response: ResultData<PromptBlock[]>;
	}

	export interface SaveRequest {
		id?: string; // 有 id 则更新，无 id 则创建
		dimensionCode: string;
		promptContent: string;
		blockStatus?: string;
		blockVersion?: number; // INT 类型，从1开始递增
	}

	export interface SaveResponse {
		response: ResultData<boolean>;
	}
}

/**
 * 获取指定维度的提示词详情
 * 注意：虽然后端可能返回数组，但业务上一个维度只对应一个提示词
 */
export const fetchPromptBlockDetails = (params: PromptBlockApi.DetailsRequest) => {
	return request({
		url: '/knowledge/aiProofreadPromptBlock/details',
		method: 'get',
		params,
	}) as Promise<PromptBlockApi.DetailsResponse['response']>;
};

/**
 * 保存提示词（新增或更新）
 * 逻辑：前端先查询，如果有记录则用 id 更新，否则创建新记录
 */
export const savePromptBlock = (data: PromptBlockApi.SaveRequest) => {
	const method = data.id ? 'put' : 'post';
	return request({
		url: '/knowledge/aiProofreadPromptBlock',
		method,
		data,
	}) as Promise<PromptBlockApi.SaveResponse['response']>;
};

/**
 * 获取所有提示词的版本信息（用于维度列表显示）
 */
export const fetchAllPromptBlockVersions = () => {
	return request({
		url: '/knowledge/aiProofreadPromptBlock/details',
		method: 'get',
		params: {}, // 不传参数，返回所有记录
	}) as Promise<PromptBlockApi.AllVersionsResponse['response']>;
};

/**
 * 将提示词列表转换为版本号映射
 * @param blocks - 提示词列表
 * @returns 维度编码 -> 版本号的映射对象
 */
export const buildVersionMap = (blocks: PromptBlockApi.PromptBlock[]): PromptBlockApi.VersionMap => {
	const map: PromptBlockApi.VersionMap = {};
	blocks.forEach((block) => {
		if (block.dimensionCode && block.blockVersion) {
			map[block.dimensionCode] = block.blockVersion;
		}
	});
	return map;
};

