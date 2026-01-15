import request from '/@/utils/request';

// 分组信息接口
export interface GroupInfo {
	id: number;
	groupName: string;
	parentId?: number;
	userId: number;
	icon?: string;
	sortOrder?: number;
	isSystem?: boolean;
	description?: string;
	children?: GroupInfo[];
	createTime?: string;
	updateTime?: string;
}

// 获取分组列表（树形结构）
export const fetchGroupList = (query?: any) => {
	return request({
		url: '/knowledge/storage/groups',
		method: 'get',
		params: query,
	});
};

// 创建分组
export const addGroup = (data: Partial<GroupInfo>) => {
	return request({
		url: '/knowledge/storage/group',
		method: 'post',
		data,
	});
};

// 更新分组
export const updateGroup = (data: Partial<GroupInfo>) => {
	return request({
		url: `/knowledge/storage/group/${data.id}`,
		method: 'put',
		data,
	});
};

// 删除分组
export const delGroup = (id: number) => {
	return request({
		url: `/knowledge/storage/group/${id}`,
		method: 'delete',
	});
};

// 获取分组详情
export const getGroupDetail = (id: number) => {
	return request({
		url: `/knowledge/storage/group/${id}`,
		method: 'get',
	});
};

// 获取分组统计信息
export const getGroupStats = (id?: number) => {
	return request({
		url: '/knowledge/storage/group/stats',
		method: 'get',
		params: { id },
	});
};
