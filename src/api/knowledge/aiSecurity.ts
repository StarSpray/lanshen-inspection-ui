import request from '/@/utils/request';

// 安全分析请求参数接口
export interface AnalyzeImageRequest {
	imageUrl?: string;
	imageBase64?: string;
	modelName: string;
	visualizationMode?: 'area' | 'heatmap';
	securityLevel?: string;
}

// 风险项接口
export interface RiskItem {
	id: string;
	title: string;
	description: string;
	level: 'HIGH' | 'MEDIUM' | 'LOW';
	severity: 'HIGH' | 'MEDIUM' | 'LOW';
	likelihood: 'HIGH' | 'MEDIUM' | 'LOW';
	controlMeasures: string[];
	position?: {
		x: number;
		y: number;
		width: number;
		height: number;
	};
}

// 后台返回的原始数据结构
export interface BackendAnalysisResult {
	caption: string;
	isConstructionScene: boolean;
	hazards: Array<{
		id: string;
		hazard: string;
		risk: {
			severity: 'HIGH' | 'MEDIUM' | 'LOW';
			likelihood: 'HIGH' | 'MEDIUM' | 'LOW';
			reason: string;
		};
		decide_controls: string[];
	}>;
	regions: Array<{
		id: string;
		shape: 'rect' | 'poly';
		x?: number;
		y?: number;
		w?: number;
		h?: number;
		points?: number[][];
	}>;
}

// 总体风险评估接口
export interface OverallRisk {
	level: 'HIGH' | 'MEDIUM' | 'LOW';
	description: string;
	summary: string;
}

// 安全分析结果接口
export interface AnalysisResult {
	id: string;
	imageUrl: string;
	overallRisk: OverallRisk;
	risks: RiskItem[];
	analysisTime: string;
	aiService: string;
}

// 报告生成请求参数接口
export interface GenerateReportRequest {
	analysisId: string;
	format: 'pdf' | 'json';
}

/**
 * 分析图像中的安全风险
 * @param params 分析参数
 * @returns 分析结果
 */
export function analyzeImage(params: AnalyzeImageRequest) {
	return request({
		url: '/knowledge/completions/image/analyze',
		method: 'post',
		data: params,
	});
}

/**
 * 生成安全分析报告
 * @param params 报告生成参数
 * @returns 报告文件
 */
export function generateReport(params: GenerateReportRequest) {
	return request({
		url: '/knowledge/ai-security/report',
		method: 'post',
		data: params,
		responseType: 'blob',
	});
}

/**
 * 获取分析历史记录
 * @param query 查询参数
 * @returns 历史记录列表
 */
export function getAnalysisHistory(query?: any) {
	return request({
		url: '/knowledge/ai-security/history',
		method: 'get',
		params: query,
	});
}

/**
 * 删除分析记录
 * @param id 记录ID
 * @returns 删除结果
 */
export function deleteAnalysis(id: string) {
	return request({
		url: `/knowledge/ai-security/${id}`,
		method: 'delete',
	});
}

/**
 * 获取分析详情
 * @param id 记录ID
 * @returns 分析详情
 */
export function getAnalysisDetail(id: string) {
	return request({
		url: `/knowledge/ai-security/${id}`,
		method: 'get',
	});
}

/**
 * 批量分析图像
 * @param params 批量分析参数
 * @returns 批量分析结果
 */
export function batchAnalyze(params: {
	imageUrls: string[];
	aiService: string;
	visualizationMode: 'area' | 'heatmap';
}) {
	return request({
		url: '/knowledge/ai-security/batch-analyze',
		method: 'post',
		data: params,
	});
}

/**
 * 获取AI服务配置
 * @returns AI服务配置列表
 */
export function getAiServices() {
	return request({
		url: '/knowledge/ai-security/ai-services',
		method: 'get',
	});
}

/**
 * 更新AI服务配置
 * @param params 服务配置参数
 * @returns 更新结果
 */
export function updateAiServiceConfig(params: {
	serviceName: string;
	config: any;
}) {
	return request({
		url: '/knowledge/ai-security/ai-service-config',
		method: 'put',
		data: params,
	});
}
