import request, { CommonHeaderEnum } from '/@/utils/request';

export interface ExportDocxPayload {
	html: string;
	baseUrl?: string;
}

export const exportDocxFromHtml = (payload: ExportDocxPayload) => {
	return request({
		url: '/knowledge/html/convert/html',
		method: 'post',
		data: payload,
		responseType: 'blob',
		headers: {
			[CommonHeaderEnum.ENC_FLAG]: true,
			'Content-Type': 'application/json',
		},
	}) as Promise<Blob>;
};

export const convertDocxToHtml = (file: File) => {
	const formData = new FormData();
	formData.append('file', file);

	return request({
		url: '/knowledge/html/convert/docx/html',
		method: 'post',
		data: formData,
		headers: {
			'Content-Type': 'multipart/form-data',
			[CommonHeaderEnum.ENC_FLAG]: true,
		},
	}) as Promise<any>;
};
