import request from '/@/utils/request';

// 文件信息接口
export interface FileInfo {
	id: number;
	fileName: string;
	fileType: string;
	fileSize: number;
	fileUrl: string;
	thumbnailUrl?: string;
	groupId?: number;
	userId: number;
	storagePath?: string;
	md5?: string;
	width?: number;
	height?: number;
	duration?: number;
	extInfo?: any;
	aiContent?: string;
	aiAnalyzed?: boolean;
	viewCount?: number;
	createTime?: string;
	updateTime?: string;
}

// 搜索参数接口
export interface SearchParams {
	keyword?: string;
	groupId?: number;
	fileType?: string;
	current?: number;
	size?: number;
	descs?: string[];
}

// 获取文件列表 (普通列表查询,支持按分组、类型过滤)
export const fetchFileList = (query?: SearchParams) => {
	return request({
		url: '/knowledge/storage/files',
		method: 'get',
		params: query,
	});
};

// 保存文件信息
export const saveFileInfo = (data: any) => {
	return request({
		url: '/knowledge/storage/file',
		method: 'post',
		data,
	});
};

// 更新文件信息
export const updateFileInfo = (data: any) => {
	return request({
		url: `/knowledge/storage/file/${data.id}`,
		method: 'put',
		data,
	});
};

// 删除文件
export const delFile = (id: number) => {
	return request({
		url: `/knowledge/storage/file/${id}`,
		method: 'delete',
	});
};

// 批量删除文件
export const batchDelFile = (ids: number[]) => {
	return request({
		url: '/knowledge/storage/files/batch',
		method: 'delete',
		data: { ids },
	});
};

// 移动文件到分组
export const moveFile = (id: number, groupId: number) => {
	return request({
		url: `/knowledge/storage/file/${id}/move`,
		method: 'put',
		data: { groupId },
	});
};

// 批量移动文件
export const batchMoveFile = (ids: number[], groupId: number) => {
	return request({
		url: '/knowledge/storage/files/batch-move',
		method: 'put',
		data: { ids, groupId },
	});
};

// 文本搜索 (AI 语义搜索 - 基于关键字、标签的智能搜索)
export const searchFiles = (query: SearchParams) => {
	return request({
		url: '/knowledge/storage/search',
		method: 'get',
		params: query,
	});
};

// 以图搜图 (AI 图片相似度搜索 - 基于图片特征向量的相似图片检索)
export const searchByImage = (data: any, params?: { current?: number; size?: number }) => {
	return request({
		url: '/knowledge/storage/search/image',
		method: 'post',
		data,
		params,
	});
};

// 触发 AI 分析
export const analyzeFile = (id: number) => {
	return request({
		url: `/knowledge/storage/file/${id}/analyze`,
		method: 'post',
	});
};

// 获取文件详情
export const getFileDetail = (id: number) => {
	return request({
		url: `/knowledge/storage/file/${id}`,
		method: 'get',
	});
};

// 获取相似文件
export const getSimilarFiles = (id: number, limit: number = 10) => {
	return request({
		url: `/knowledge/storage/file/${id}/similar`,
		method: 'get',
		params: { limit },
	});
};
