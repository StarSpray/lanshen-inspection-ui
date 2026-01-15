# AI Proofreading Module (智能校对)

## Overview

The `aiProofreading` feature set now consists of a full workspace plus supporting management pages. The main `index.vue` screen handles document editing and AI校对 orchestration, while `history.vue` lists past jobs and `customDict.vue` maintains敏感词与领导人信息 used by the checks.

## Directory Structure

```
pigx-ui-pro/src/views/knowledge/aiProofreading/
├── index.vue            # Proofreading workspace (editor + sidebar + dialogs)
├── index.scss           # Styles for the workspace layout
├── history.vue          # Job history list with quick stats and jump-to-detail
├── customDict.vue       # Custom dictionaries: sensitive words & leader info
├── components/
│   ├── DimensionDialog.vue  # Dimension tree picker for a run
│   ├── JobStatusDialog.vue  # Status/progress display for running jobs
│   └── ProofreadSidebar.vue # Issue list, upload entry, and action buttons
├── constants/index.ts   # Summary cards, status maps, highlight constants, tips
├── types/index.ts       # Shared types for issues, dimensions, and job status
├── utils/               # Reserved for shared helpers (currently empty)
└── README.md
```

## Main Workspace (`index.vue`)

- **Document pipeline**: Uploads `.doc/.docx` → `convertDocxToHtml` → `AiDocumentEditor`; exports via `exportDocxFromHtml`. Word count comes from the current HTML, and export strips inline highlights before sending.
- **Dimension selection**: `DimensionDialog` loads a tree from `fetchProofreadDimensionTree`, persists default selections, and emits the chosen nodes to start a job.
- **Task lifecycle**: `startProofreadCheckJob` kicks off a run; `JobStatusDialog` polls with `fetchProofreadJobStatus` (`useIntervalFn`, 5s) and auto-syncs results through `fetchProofreadJobResults`. A `jobId` query param triggers `fetchProofreadHistoryDetail` + `loadHistoryJobResults` to restore past runs.
- **Issue presentation**: Results are normalized into `ProofreadingIssue` objects with summary cards from `constants`. `ProofreadSidebar` handles tabbed categories, multi-occurrence navigation, accepting suggestions, and linking back to the editor.
- **Highlighting logic**: Offsets or text snippets are mapped to DOM ranges via `collectIssuePositions` and `createRangeFromOffsets`; highlights use `HIGHLIGHT_*` constants and are cleared before export. Accepting a suggestion runs inside TinyMCE’s undo manager to keep history intact.

## Supporting Pages

- **History (`history.vue`)**: Fetches stats and paginated jobs through `fetchProofreadHistoryPage`, provides filters, Excel export, and routes to `index.vue` with `jobId` for in-place replay.
- **Custom dictionaries (`customDict.vue`)**: Two tabs backed by `/@/api/knowledge/aiProofreading`:
  - Sensitive words (`fetchSensitiveWordPage`, `create/update/deleteSensitiveWord`, `matchSensitiveWord`) with batch delete, testing, and export.
  - Leader info (`fetchProofreadLeaderPage`, `create/update/deleteProofreadLeader`) with sorting support and exports.
  Both tabs reuse the `useTable` hook for pagination/filters.

## Usage

The route `/knowledge/aiProofreading` renders `index.vue`; `/knowledge/aiProofreading/history` and `/knowledge/aiProofreading/customDict` render the supporting pages. Importing the main workspace directly also works:

```vue
<template>
  <AiProofreading />
  <!-- optionally pass jobId via the router query to preload history -->
</template>

<script setup lang="ts">
import AiProofreading from '/@/views/knowledge/aiProofreading/index.vue';
</script>
```
