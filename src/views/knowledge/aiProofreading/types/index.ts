import type { AiProofreadingApi as AiProofreadingNs } from '/@/api/knowledge/aiProofreading';
import type { SummaryCardTemplate } from '../constants';

export type ProofreadingIssue = {
  id: string;
  category: SummaryCardTemplate['key'];
  title: string;
  description: string;
  changeTo?: string;
  suggestion?: string;
  text?: string;
  startOffset?: number;
  endOffset?: number;
  length?: number;
  matchIndex?: number;
};

export type RangeOffsets = { start: number; end: number };

export type ProofreadDimensionNode = AiProofreadingNs.DimensionNode;
export type DimensionCheckState = Record<string, boolean>;
export type DimensionSelectionState = 'checked' | 'indeterminate' | 'unchecked';

export type ProofreadJobStatusSnapshot = {
  jobId: string;
  jobStatus: string;
  finishTime?: string;
  error?: string;
  processInfo?: string;
};

export type SelectedDimensionPayload = AiProofreadingNs.DimensionSelection;

