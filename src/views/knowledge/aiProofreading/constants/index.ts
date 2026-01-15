/**
 * AI校对相关常量和字典配置
 */

// ==================== 类型定义 ====================
export type SummaryTone = 'danger' | 'warning' | 'info' | 'success';

export type SummaryCard = {
	key: string;
	label: string;
	value: number;
	tone: SummaryTone;
	remark: string;
};

export type SummaryCardTemplate = Omit<SummaryCard, 'value'>;

export type SolutionOption = {
	label: string;
	value: string;
	desc: string;
};

// ==================== 摘要卡片配置 ====================
export const summaryCardTemplates: SummaryCardTemplate[] = [
	{ key: 'policy', label: '政务性差错', tone: 'danger', remark: '' },
	{ key: 'general', label: '一般性差错', tone: 'warning', remark: '' },
	{ key: 'custom', label: '自定义差错', tone: 'info', remark: '' },
	{ key: 'suspicious', label: '疑似差错', tone: 'success', remark: '' },
];

export const summaryLabelMap = summaryCardTemplates.reduce<Record<string, string>>((acc, card) => {
	acc[card.key] = card.label;
	return acc;
}, {});

// ==================== 任务状态映射 ====================
export const jobStatusLabelMap: Record<string, string> = {
	'1': '进行中',
	'2': '已完成',
	'3': '任务错误',
};

export const jobStatusClassMap: Record<string, 'processing' | 'success' | 'error'> = {
	'1': 'processing',
	'2': 'success',
	'3': 'error',
};

// ==================== 敏感词类型映射 ====================
export const sensitiveTypeLabelMap: Record<string, string> = {
	'0': '黑名单',
	'1': '白名单',
};

// ==================== 校对方案选项 ====================
export const solutionOptions: SolutionOption[] = [
	{ label: '系统方案', value: 'system', desc: '政策术语、政务规范、差错模板' },
	{ label: '敏感词优先', value: 'sensitive', desc: '优先检测涉政、泄密等敏感词' },
	{ label: '知识库联动', value: 'knowledge', desc: '结合组织知识库进行比对' },
	{ label: '自定义词库', value: 'custom', desc: '自由组合多套词库规则' },
];

// ==================== 高亮相关常量 ====================
export const HIGHLIGHT_ATTRIBUTE = 'data-proofreading-highlight';
export const HIGHLIGHT_SELECTOR = `[${HIGHLIGHT_ATTRIBUTE}="true"]`;
export const HIGHLIGHT_CLASS = 'ai-proofreading-highlight';
export const HIGHLIGHT_FORMAT = 'proofreading_highlight';

// ==================== 其他常量 ====================
export const DEFAULT_DOCUMENT_TITLE = '上传文件开始检查';
export const JOB_STATUS_POLL_INTERVAL = 5000;

export const tips = ['校对内容由AI生成', 'AI也会犯错，请务必人工复核', '建议进行多次校对以尽可能排查更多潜在错误'];
