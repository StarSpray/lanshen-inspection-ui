# AI Flow 工作流编排模块

## 目录
- [模块概述](#模块概述)
- [目录结构](#目录结构)
- [核心架构](#核心架构)
- [数据流与调用链路](#数据流与调用链路)
- [节点类型详解](#节点类型详解)
- [关键技术实现](#关键技术实现)
- [开发指南](#开发指南)

---

## 模块概述

### 功能介绍
AI Flow 是一个基于 Vue 3 的可视化工作流编排系统，用于构建和执行复杂的 AI 处理流程。支持拖拽式节点连接、实时流式执行、多模态处理等功能。

### 核心特性
- **可视化编排**：基于 jsPlumb 的节点连线系统
- **双模式执行**：支持流式 (SSE) 和非流式 (HTTP) 执行
- **节点类型丰富**：11 种内置节点类型（LLM、HTTP、代码执行、数据库、RAG等）
- **实时追踪**：节点执行状态实时可视化
- **分支控制**：支持条件分支和问题分类
- **环境变量**：全局环境变量管理
- **DSL 导入导出**：工作流配置的序列化与反序列化

### 技术栈
- **框架**：Vue 3 (Options API + Composition API)
- **语言**：TypeScript + JavaScript
- **UI 组件**：Element Plus
- **连线库**：jsPlumb
- **工具库**：VueUse
- **通信**：SSE (Server-Sent Events)、Axios

---

## 目录结构

```
aiFlow/
├── index.vue                      # 🎨 主画布 - 工作流设计器核心组件
├── manage/                        # 📁 管理模块
│   ├── index.vue                 #    工作流列表页（卡片式展示）
│   └── form.vue                  #    工作流创建/编辑表单
│
├── nodes/                         # 🎯 节点组件（画布上的视觉元素）
│   ├── common.ts                 #    节点公共 mixin（inputParams/outputParams）
│   ├── nodeTypes.ts              #    节点类型配置（11种节点的默认配置）
│   ├── StartNode.vue             #    开始节点
│   ├── EndNode.vue               #    结束节点
│   ├── LLMNode.vue               #    大语言模型节点
│   ├── HttpNode.vue              #    HTTP 请求节点
│   ├── CodeNode.vue              #    代码执行节点
│   ├── SwitchNode.vue            #    条件分支节点
│   ├── QuestionNode.vue          #    问题分类节点
│   ├── RagNode.vue               #    RAG 知识库节点
│   ├── DbNode.vue                #    数据库查询节点
│   ├── MCPNode.vue               #    MCP 服务节点
│   ├── TextNode.vue              #    文本处理节点
│   └── NoticeNode.vue            #    消息通知节点
│
├── panels/                        # ⚙️ 配置面板（节点双击后的配置UI）
│   ├── common.ts                 #    面板公共 mixin（previousNodes、previousOutputParams）
│   ├── panel.css                 #    面板公共样式
│   ├── StartPanel.vue            #    开始节点配置
│   ├── EndPanel.vue              #    结束节点配置
│   ├── LLMPanel.vue              #    LLM 配置（模型、消息、参数）
│   ├── HttpPanel.vue             #    HTTP 配置（URL、方法、参数）
│   ├── CodePanel.vue             #    代码编辑器配置
│   ├── SwitchPanel.vue           #    分支逻辑配置
│   ├── QuestionPanel.vue         #    分类逻辑配置
│   ├── RagPanel.vue              #    RAG 数据集配置
│   ├── DbPanel.vue               #    数据库连接配置
│   ├── MCPPanel.vue              #    MCP 配置
│   ├── TextPanel.vue             #    文本内容配置
│   └── NoticePanel.vue           #    通知模板配置
│
├── components/                    # 🧩 公共组件
│   ├── ChatDetail.vue            #    聊天详情
│   ├── ChatMessage.vue           #    聊天消息气泡
│   ├── CodeEditor.vue            #    代码编辑器（Monaco Editor）
│   ├── HiLight.vue               #    语法高亮组件
│   ├── LineChart.vue             #    执行时间折线图
│   ├── MainContainer.vue         #    基础容器组件
│   ├── ModelSelect.vue           #    AI 模型选择器
│   ├── NodeList.vue              #    节点执行列表（追踪面板）
│   └── UnpublishedMask.vue       #    未发布遮罩
│
├── types/                         # 📘 TypeScript 类型定义
│   ├── node.ts                   #    节点、连接、执行上下文类型
│   ├── panel.ts                  #    面板组件类型
│   ├── executor.ts               #    执行器类型
│   ├── executors.ts              #    执行器集合类型
│   ├── global.d.ts               #    全局类型声明
│   └── utils.ts                  #    工具类型
│
├── utils/                         # 🛠️ 工具函数
│   ├── flow.ts                   #    工作流工具类（URL、图标）
│   ├── formatter.ts              #    格式化工具
│   ├── validate.ts               #    验证工具（邮箱、手机、JSON等）
│   └── utils.ts                  #    通用工具
│
├── mixins/                        # 🔄 Vue Mixins
│   └── Node.ts                   #    节点核心 mixin（执行逻辑、SSE连接、状态管理）
│
├── styles/                        # 🎨 样式文件
│   └── flow.scss                 #    工作流样式
│
├── ExecutionPanel.vue             # ▶️ 执行面板（调试、结果、追踪三标签页）
├── Toolbar.vue                    # 🔧 工具栏（运行、保存、设置）
├── ZoomControl.vue                # 🔍 缩放控制（放大、缩小、适应）
├── MiniMap.vue                    # 🗺️ 缩略图导航
├── NodeItem.vue                   # 📦 节点容器（拖拽、选中、端口）
├── NodePanel.vue                  # 📝 节点配置面板路由器
├── NodeContextMenu.vue            # 📋 节点右键菜单
├── CanvasContextMenu.vue          # 📋 画布右键菜单
├── NodeMoreMenu.vue               # ⋮ 节点更多菜单
├── ApiPanel.vue                   # 🌐 API 配置面板
├── ChatPanel.vue                  # 💬 聊天面板
├── CheckListPanel.vue             # ✅ 检查清单面板
├── EnvSettingsPanel.vue           # 🌍 环境变量配置面板
├── GreetingEditor.vue             # 👋 欢迎语编辑器
├── JsonPreviewPanel.vue           # 🔍 JSON 预览面板
└── Run.vue                        # ▶️ 运行控制组件
```

---

## 核心架构

### 1. 组件层次结构

```
manage/index.vue (工作流列表)
    ↓ [点击编排]
index.vue (工作流设计器)
    ├── Toolbar (工具栏)
    ├── ZoomControl (缩放控制)
    ├── MiniMap (缩略图)
    ├── NodeItem × N (节点实例)
    │   └── {NodeType}Node.vue (节点组件)
    ├── NodePanel (配置面板)
    │   └── {NodeType}Panel.vue (具体面板)
    ├── ExecutionPanel (执行面板)
    │   ├── 调试标签页 (ChatMessage + Input)
    │   ├── 结果标签页 (CodeEditor + JSON)
    │   └── 追踪标签页 (NodeList)
    ├── NodeContextMenu (节点右键菜单)
    ├── CanvasContextMenu (画布右键菜单)
    └── NodeMoreMenu (更多菜单)
```

### 2. 数据模型

#### Node（节点）
```typescript
interface Node {
  id: string;                    // 唯一标识
  type: string;                  // 节点类型（start/end/llm/http/...）
  name?: string;                 // 节点名称
  x: number;                     // 画布 X 坐标
  y: number;                     // 画布 Y 坐标
  inputParams?: ParamItem[];     // 输入参数
  outputParams?: ParamItem[];    // 输出参数
  _branchIndex?: number;         // 分支索引（用于分支节点）

  // 节点特定参数
  llmParams?: { ... };           // LLM 配置
  httpParams?: { ... };          // HTTP 配置
  codeParams?: { ... };          // 代码配置
  // ...其他节点参数
}
```

#### Connection（连接）
```typescript
interface Connection {
  sourceId: string;              // 源节点 ID
  targetId: string;              // 目标节点 ID
  portIndex?: number;            // 端口索引（用于分支节点）
}
```

#### ExecutionContext（执行上下文）
```typescript
interface ExecutionContext {
  variables: Record<string, any>;  // 变量存储
  params: Record<string, any>;     // 参数值（node.param 格式）
  envs: Record<string, any>;       // 环境变量（global.key 格式）
}
```

### 3. Mixin 系统

#### nodes/common.ts（节点 Mixin）
提供节点的基础数据和方法：
- `inputParams` / `outputParams` 响应式属性
- 节点视觉展示逻辑

#### panels/common.ts（面板 Mixin）
提供面板的数据计算和参数管理：
- `previousNodes`：递归获取所有上游节点
- `previousOutputParams`：获取上游节点输出 + 全局环境变量
- `previousInputParams`：获取上游节点输入
- `addParam()` / `removeParam()`：参数管理方法

#### mixins/Node.ts（核心执行 Mixin）
提供工作流执行的核心逻辑：
- `workflowExecutionOrder`：计算节点执行顺序（DFS遍历）
- `runWorkflow()` / `runWorkflowSSE()`：执行入口
- `executeWithTimeout()`：SSE 流式执行（VueUse优化）
- `executeWithHTTP()`：HTTP 非流式执行
- `resetConversation()` / `safeCleanupSSE()`：连接管理
- 全局环境变量初始化

---

## 数据流与调用链路

### 1. 工作流创建流程

```
用户操作                    组件调用                        数据变化
────────────────────────────────────────────────────────────────────
[新增工作流]
  │
  ├─> manage/index.vue::formRef.openDialog()
  │      │
  │      └─> manage/form.vue (弹窗打开)
  │             │
  │             ├─> 用户填写表单 (name, type, description)
  │             │
  │             └─> submitForm()
  │                   │
  │                   └─> putObj(form) → API: POST /knowledge/aiFlow
  │                          │
  │                          └─> 返回 { id, dsl: "{}" }
  │
  └─> [点击编排按钮]
        │
        └─> router.push(`/aiFlow/process/${id}`)
               │
               └─> index.vue (画布加载)
                      │
                      ├─> mounted() → initJsPlumb()
                      │      │
                      │      ├─> 创建 jsPlumb 实例
                      │      ├─> 绑定连线事件 (beforeDrop, connection)
                      │      └─> loadFromStorage()
                      │             │
                      │             └─> getObj(id) → API: GET /knowledge/aiFlow/:id
                      │                    │
                      │                    └─> 解析 DSL: { nodes, connections, env }
                      │                           │
                      │                           ├─> this.nodes = dsl.nodes
                      │                           ├─> this.connections = dsl.connections
                      │                           └─> 重建连线: createConnection()
                      │
                      └─> initDraggable() (初始化节点拖拽)
```

### 2. 节点添加与配置流程

```
用户操作                    组件调用                        数据变化
────────────────────────────────────────────────────────────────────
[右键节点 → 添加]
  │
  ├─> NodeContextMenu.vue::addNode(type)
  │      │
  │      └─> index.vue::addNode(type)
  │             │
  │             ├─> getNodeConfig(type) (从 nodeTypes.ts 获取默认配置)
  │             │      │
  │             │      └─> deepClone(nodeConfig) → 新节点对象
  │             │
  │             ├─> 计算节点位置 (x, y)
  │             ├─> nodes.push(newNode)
  │             ├─> createConnection(sourceId, targetId, portIndex)
  │             └─> initNodeDraggable(newNode)
  │
  └─> [双击节点]
        │
        └─> NodeItem.vue::handleNodeDblClick()
               │
               └─> index.vue::handleNodeDblClick()
                      │
                      └─> showPanel = true
                             │
                             └─> NodePanel.vue (显示配置面板)
                                    │
                                    ├─> 动态加载对应 Panel 组件
                                    │   (LLMPanel / HttpPanel / ...)
                                    │
                                    └─> Panel组件 (使用 panels/common mixin)
                                           │
                                           ├─> 计算 previousOutputParams
                                           ├─> 用户配置参数
                                           │   (inputParams, outputParams, nodeParams)
                                           │
                                           └─> updateVariables()
                                                  │
                                                  └─> node.inputParams = [...]
                                                      node.outputParams = [...]
                                                      node.{type}Params = { ... }
```

### 3. 工作流执行流程（核心）

```
用户操作                    组件调用                        执行流程
────────────────────────────────────────────────────────────────────
[点击运行]
  │
  ├─> Toolbar.vue::handleRun()
  │      │
  │      └─> index.vue::handleRunClick()
  │             │
  │             ├─> 获取 startNode 的 inputParams
  │             ├─> showExecutionPanel = true
  │             └─> ExecutionPanel.vue (显示执行面板)
  │
  └─> ExecutionPanel.vue::sendMessage() / handleRun()
         │
         └─> emit('run', startParams)
                │
                └─> index.vue::runWorkflow(params)
                       │
                       └─> runWorkflowSSE(params) [mixins/Node.ts]
                              │
                              ├─> 1. 初始化全局环境变量
                              │      initGlobalEnv() → window.$glob = { ... }
                              │
                              ├─> 2. 计算执行顺序
                              │      workflowExecutionOrder (computed)
                              │         │
                              │         └─> DFS 遍历节点图
                              │                │
                              │                ├─> 从 startNode 开始
                              │                ├─> 跟踪分支索引 (_branchIndex)
                              │                └─> 返回 executionOrder: Node[]
                              │
                              ├─> 3. 构建执行上下文
                              │      context: ExecutionContext
                              │         │
                              │         ├─> params: { "node_123.arg1": "value" }
                              │         └─> envs: { "global.API_KEY": "xxx" }
                              │
                              └─> 4. 执行工作流
                                     │
                                     ├─> if (isStream) → executeWithTimeout()
                                     │      │
                                     │      └─> executeFlowSSEWithChat()
                                     │             │
                                     │             ├─> 建立 SSE 连接
                                     │             │   (EventSource 封装)
                                     │             │
                                     │             ├─> 监听事件:
                                     │             │   ├─> onStart
                                     │             │   ├─> onProgress
                                     │             │   ├─> onChatMessage
                                     │             │   │      └─> 累积流式内容
                                     │             │   │          this.executionResult.chatMessage += chunk
                                     │             │   ├─> onComplete
                                     │             │   └─> onError
                                     │             │
                                     │             └─> 返回 { chatMessage, result, cleanup }
                                     │
                                     └─> else → executeWithHTTP()
                                            │
                                            └─> executeFlow({ id, params, envs })
                                                   │
                                                   └─> POST /knowledge/aiFlow/execute
                                                          │
                                                          └─> 返回 { nodes, result, duration, totalTokens }

```

### 4. 节点间数据传递

```
节点配置阶段:
─────────────────────────────────────────────────────────────
Node A (HTTP)                        Node B (LLM)
  outputParams: [                      inputParams: [
    { name: "body", type: "Object" }     { name: "content", type: "nodeA.body" }
  ]                                    ]
                                       ↓ (panels/common.ts::previousOutputParams)
                                       可选择: [
                                         { id: "nodeA", name: "HTTP", list: [
                                           { name: "body", ... }
                                         ]},
                                         { id: "global", name: "环境变量", list: [...] }
                                       ]

执行阶段 (mixins/Node.ts):
─────────────────────────────────────────────────────────────
1. 执行 Node A
   ├─> resolveNodeInputParams(nodeA, context)
   │      └─> 从 context.params 中提取输入
   ├─> 调用 Node A 执行器 (后端)
   └─> 结果写入 context.params
          context.params["nodeA.body"] = { status: 200, data: {...} }

2. 执行 Node B
   ├─> resolveNodeInputParams(nodeB, context)
   │      └─> 提取 type = "nodeA.body"
   │             inputParams["nodeA.body"] = context.params["nodeA.body"]
   ├─> 替换 LLM 消息模板
   │      messages[0].content = "${nodeA.body}"
   │         → { status: 200, data: {...} }
   └─> 调用 LLM API
```

---

## 节点类型详解

### 1. 控制节点

#### Start（开始节点）
- **用途**：工作流入口，定义输入参数
- **配置**：
  - `inputParams`：可配置多个输入参数（名称、类型、默认值、是否必填）
  - `outputParams`：自动等于 inputParams
- **特点**：
  - 每个工作流必须有且仅有一个开始节点
  - 不可删除
  - 不能作为连接目标

#### End（结束节点）
- **用途**：工作流出口，标记流程结束
- **配置**：
  - `inputParams`：固定为 `{ name: "result", disabled: true }`
- **特点**：
  - 不能作为连接源
  - 可以有多个结束节点（不同分支）

### 2. AI 节点

#### LLM（大语言模型节点）
- **用途**：调用 AI 大模型生成文本
- **配置**（`llmParams`）：
  ```typescript
  {
    messages: [                  // 对话消息
      { role: "system", content: "你是助手" },
      { role: "user", content: "${arg1}" }
    ],
    modelConfig: {
      model: "gpt-4",           // 模型名称
      isVision: "0",            // 是否多模态（0/1）
      picUrl: "",               // 图片URL（多模态时）
      max_tokens: 4096,         // 最大token数
      temperature: 0.7,         // 温度参数
      top_p: 1,                 // 采样参数
      frequency_penalty: 0,     // 频率惩罚
      presence_penalty: 0,      // 存在惩罚
      stream: true              // 是否流式输出
    }
  }
  ```
- **输出**：`{ name: "content", type: "String" }`
- **特点**：
  - 支持多轮对话（可拖拽调整消息顺序）
  - 支持多模态模型（图片输入）
  - 支持变量替换（`${nodeId.paramName}`）

#### RAG（知识库检索节点）
- **用途**：从向量数据库检索相关内容
- **配置**（`ragParams`）：
  ```typescript
  {
    datasetId: 123,             // 数据集ID
    datasetName: "知识库A",      // 数据集名称
    prompt: "${arg1}",          // 查询文本
    onlyRecall: "1"             // 是否仅召回（不生成）
  }
  ```
- **输出**：
  - `{ name: "result", type: "String" }`：生成的答案
  - `{ name: "ragSearched", type: "String" }`：检索的原始文档

#### Question（问题分类节点）
- **用途**：使用 LLM 对问题进行分类，路由到不同分支
- **配置**（`questionParams`）：
  ```typescript
  {
    modelConfig: { ... },       // LLM配置（同上）
    categories: [               // 分类选项
      { name: "技术问题", value: "0" },
      { name: "售后问题", value: "1" }
    ]
  }
  ```
- **输出**：`{ name: "index", type: "String" }`（分类索引）
- **特点**：
  - 分支节点，每个分类对应一个输出端口
  - LLM 自动判断问题属于哪一类

### 3. 逻辑节点

#### Switch（条件分支节点）
- **用途**：根据代码逻辑决定执行路径
- **配置**（`switchParams`）：
  ```typescript
  {
    code: `function main(args) {
      return args.status === 200 ? 0 : 1;
    }`,
    cases: [
      { name: "成功分支", value: 0 },
      { name: "失败分支", value: 1 }
    ]
  }
  ```
- **输出**：`{ name: "index", type: "String" }`
- **特点**：
  - 代码返回值决定走哪个分支
  - 支持添加/删除分支
  - 每个分支独立的输出端口

#### Code（代码执行节点）
- **用途**：执行自定义 JavaScript 代码
- **配置**（`codeParams`）：
  ```typescript
  {
    code: `function main(args) {
      const result = args.num1 + args.num2;
      return { sum: result };
    }`
  }
  ```
- **输出**：`{ name: "result", type: "String" }`
- **代码环境**：
  - 沙箱执行（后端）
  - 可访问 `args` 对象（上游节点输出）
  - 返回值自动序列化

### 4. 数据节点

#### HTTP（HTTP 请求节点）
- **用途**：调用外部 HTTP API
- **配置**（`httpParams`）：
  ```typescript
  {
    url: "https://api.example.com/data",
    method: "POST",             // GET/POST/PUT/DELETE
    contentType: "application/json",
    bodyParams: [               // 请求体参数
      { name: "key1", type: "nodeA.output1" }
    ],
    paramsParams: [             // URL参数
      { name: "page", type: "1" }
    ],
    headerParams: [             // 请求头
      { name: "Authorization", type: "Bearer xxx" }
    ]
  }
  ```
- **输出**：
  - `{ name: "body", type: "Object" }`：响应体
  - `{ name: "status_code", type: "Number" }`：状态码
  - `{ name: "headers", type: "Object" }`：响应头

#### DB（数据库查询节点）
- **用途**：执行 SQL 查询
- **配置**（`dbParams`）：
  ```typescript
  {
    dbId: "db_123",             // 数据库连接ID
    dbName: "MySQL_Dev",        // 数据库名称
    sql: "SELECT * FROM users WHERE id = ${nodeA.userId}"
  }
  ```
- **输出**：`{ name: "result", type: "String" }`（JSON 数组）
- **特点**：
  - 支持参数化查询（`${}`）
  - 仅支持 SELECT（安全限制）

### 5. 其他节点

#### MCP（MCP 服务节点）
- **用途**：调用 MCP (Model Context Protocol) 服务
- **配置**（`mcpParams`）：
  ```typescript
  {
    mcpId: "mcp_456",
    mcpName: "天气服务",
    prompt: "${arg1}"
  }
  ```
- **输出**：
  - `{ name: "result", type: "Object" }`
  - `{ name: "status", type: "String" }`

#### Text（文本节点）
- **用途**：输出固定文本或模板文本
- **配置**（`textParams`）：
  ```typescript
  {
    content: "你好，${nodeA.name}！今天是 ${global.today}"
  }
  ```
- **输出**：`{ name: "result", type: "String" }`

#### Notice（消息通知节点）
- **用途**：发送消息通知（邮件、短信等）
- **配置**（`noticeParams`）：
  ```typescript
  {
    message: "工作流执行完成: ${nodeA.result}"
  }
  ```
- **输出**：`{ name: "result", type: "Boolean" }`（是否成功）

#### Loop（循环节点）⭐ 新增
- **用途**：重复执行子流程，支持迭代处理
- **配置**（`loopParams`）：
  ```typescript
  {
    maxIterations: 10,              // 最大循环次数（1-100）
    childNodes: [/* 子节点列表 */],  // 循环体中的节点
    childConnections: [/* 连接 */], // 子节点连接关系
    iterationVarName: "index"       // 迭代变量名
  }
  ```
- **输出**：
  - `{ name: "results", type: "Array" }`：所有迭代结果的数组
  - `{ name: "iterations", type: "Number" }`：实际执行的迭代次数
- **特点**：
  - 自动重复执行子流程指定次数
  - 子流程中可通过 `${loop.index}` 访问当前迭代索引（从0开始）
  - 每次迭代结果独立收集到results数组
  - 后端驱动执行，确保稳定性
- **使用场景**：
  - 批量数据处理（如批量调用API）
  - 迭代优化（如多轮对话优化）
  - 重复任务执行（如定期检查状态）

---

## 关键技术实现

### 1. jsPlumb 连线系统

#### 初始化配置
```javascript
// index.vue::initJsPlumb()
this.jsPlumbInstance = jsPlumb.getInstance({
  Connector: ['Bezier', {
    curviness: 20,              // 曲线弧度
    stub: [40, 40],             // 起始/结束直线长度
    gap: 5                      // 与端点间隙
  }],
  Endpoint: ['Dot', {
    radius: 4,
    fill: '#3B82F6'
  }],
  Anchors: [['Right'], ['Left']],  // 右出左入
  PaintStyle: {
    stroke: '#6b7280',
    strokeWidth: 2
  },
  RenderMode: 'svg',            // 使用SVG渲染
  Container: document.querySelector('.workflow-canvas')
});
```

#### 动态端口位置（分支节点）
```javascript
// index.vue::createConnection()
if (['switch', 'question'].includes(sourceNode.type)) {
  const portCount = sourceNode.switchParams?.cases.length || 1;
  const portPosition = portCount > 1
    ? (1 / (portCount - 1)) * portIndex
    : 0.5;
  anchorPosition = [1, portPosition];  // [x, y] (0-1范围)
}
```

#### 连线事件监听
```javascript
// 连接前校验
this.jsPlumbInstance.bind('beforeDrop', (params) => {
  // 1. 防止自连接
  if (params.sourceId === params.targetId) return false;

  // 2. 防止重复连接
  const exists = this.connections.find(
    c => c.sourceId === params.sourceId && c.targetId === params.targetId
  );
  if (exists) return false;

  // 3. 非分支节点只能有一个子节点
  const sourceNode = this.nodes.find(n => n.id === params.sourceId);
  if (!['switch', 'question'].includes(sourceNode.type)) {
    const existingConns = this.connections.filter(
      c => c.sourceId === params.sourceId
    );
    if (existingConns.length > 0) return false;
  }

  return true;
});
```

### 2. SSE 流式执行（VueUse 优化）

#### 连接状态管理
```typescript
// mixins/Node.ts
export interface NodeData {
  conversationId: string;
  isRunning: boolean;
  connectionState: SSEConnectionState;  // 'idle' | 'connecting' | 'connected' | 'error' | 'closed'
  sseCleanupFn: (() => void) | null;
  throttledConnectionCheck: (() => boolean) | null;
}
```

#### 带超时的 SSE 执行
```typescript
// mixins/Node.ts::executeWithTimeout()
async executeWithTimeout(params, timeoutMs = 300000) {
  // 1. 节流检查（防止重复连接）
  if (!this.throttledConnectionCheck?.()) {
    throw new Error('无法发起新的SSE连接');
  }

  // 2. 清理旧连接
  this.safeCleanupSSE();
  this.connectionState = 'connecting';

  // 3. 使用 VueUse 超时控制
  const { start: startTimeout, stop: stopTimeout } = useTimeoutFn(() => {
    this.safeCleanupSSE();
    this.executionResult = { error: '执行超时' };
  }, timeoutMs);

  try {
    startTimeout();

    // 4. 建立 SSE 连接
    const callbacks = {
      onStart: () => { this.connectionState = 'connected'; },
      onProgress: (event) => { /* 更新节点状态 */ },
      onChatMessage: (chunk, isComplete) => {
        // 累积流式内容
        this.executionResult.chatMessage += chunk;
      },
      onComplete: (result) => { /* 完成处理 */ },
      onError: (error) => { /* 错误处理 */ }
    };

    const { cleanup } = executeFlowSSEWithChat({ ... }, callbacks);
    this.sseCleanupFn = cleanup;

    // 5. 等待完成
    await chatResult;

  } finally {
    stopTimeout();
  }
}
```

#### 安全清理
```typescript
// mixins/Node.ts::safeCleanupSSE()
safeCleanupSSE() {
  try {
    if (this.sseCleanupFn && typeof this.sseCleanupFn === 'function') {
      this.sseCleanupFn();  // 关闭 EventSource
    }
  } catch (error) {
    console.error('清理SSE连接时出错:', error);
  } finally {
    this.sseCleanupFn = null;
    this.connectionState = 'closed';
  }
}
```

### 3. 执行顺序计算（DFS）

```typescript
// mixins/Node.ts::workflowExecutionOrder (computed)
workflowExecutionOrder(): Node[] {
  const visited = new Set<string>();
  const executionOrder: Node[] = [];

  const startNode = this.nodes.find(n => n.type === 'start');
  if (!startNode) return [];

  // 深度优先搜索
  const dfs = (nodeId: string, path: string[] = [], branchIndex: number | null = null) => {
    // 1. 检测循环依赖
    if (visited.has(nodeId)) {
      if (path.includes(nodeId)) {
        console.warn('检测到循环依赖:', path.slice(path.indexOf(nodeId)));
      }
      return;
    }

    // 2. 获取当前节点
    const currentNode = this.nodes.find(n => n.id === nodeId);
    if (!currentNode) return;

    // 3. 标记已访问
    visited.add(nodeId);
    path.push(nodeId);

    // 4. 记录分支索引
    if (branchIndex !== null) {
      currentNode._branchIndex = branchIndex;
    }

    // 5. 添加到执行顺序
    executionOrder.push(currentNode);

    // 6. 获取所有出边（按端口索引排序）
    const outgoingConnections = this.connections
      .filter(c => c.sourceId === nodeId)
      .sort((a, b) => (a.portIndex || 0) - (b.portIndex || 0));

    // 7. 递归处理子节点
    if (['switch', 'question'].includes(currentNode.type)) {
      // 分支节点：每个端口一个分支索引
      outgoingConnections.forEach(conn => {
        dfs(conn.targetId, [...path], conn.portIndex || 0);
      });
    } else {
      // 普通节点：继承当前分支索引
      outgoingConnections.forEach(conn => {
        dfs(conn.targetId, [...path], branchIndex);
      });
    }
  };

  dfs(startNode.id);
  return executionOrder;
}
```

### 4. 节点拖拽与定位

#### 可拖拽配置
```javascript
// index.vue::initNodeDraggable()
this.jsPlumbInstance.draggable(el, {
  grid: [10, 10],               // 10px 网格对齐
  containment: 'parent',        // 限制在画布内
  scroll: true,                 // 拖拽时滚动
  stop: (event) => {
    // 计算节点相对画布的实际位置
    const nodeEl = event.el;
    const canvasEl = this.$refs.canvas;
    const canvasRect = canvasEl.getBoundingClientRect();
    const nodeRect = nodeEl.getBoundingClientRect();

    // 考虑缩放比例
    const x = (nodeRect.left - canvasRect.left) / this.zoom;
    const y = (nodeRect.top - canvasRect.top) / this.zoom;

    // 更新节点数据
    const nodeIndex = this.nodes.findIndex(n => n.id === node.id);
    this.nodes[nodeIndex] = { ...this.nodes[nodeIndex], x, y };
  }
});
```

#### 画布缩放与平移
```javascript
// index.vue::handleWheel() - 鼠标滚轮缩放
handleWheel(event) {
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault();

    const delta = event.deltaY > 0 ? -this.zoomStep : this.zoomStep;
    const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom + delta));

    // 以鼠标位置为中心缩放
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.position = {
      x: x - (x - this.position.x) * (1 + delta),
      y: y - (y - this.position.y) * (1 + delta)
    };

    this.zoom = newZoom;
    this.jsPlumbInstance.setZoom(newZoom);  // 同步 jsPlumb 缩放
  }
}
```

### 5. 变量替换系统

#### 模板字符串替换
```typescript
// 在执行阶段，后端会处理变量替换
// 前端发送:
{
  llmParams: {
    messages: [
      { role: "user", content: "你好，${nodeA.name}，今天${global.weather}" }
    ]
  },
  context: {
    params: {
      "nodeA.name": "张三"
    },
    envs: {
      "global.weather": "晴天"
    }
  }
}

// 后端替换后:
{
  messages: [
    { role: "user", content: "你好，张三，今天晴天" }
  ]
}
```

#### 面板中的变量选择
```vue
<!-- panels/LLMPanel.vue -->
<el-select v-model="param.type" placeholder="选择变量">
  <el-option-group
    v-for="item in previousOutputParams"
    :key="item.name"
    :label="item.name"
  >
    <el-option
      v-for="param in item.list"
      :key="param.name"
      :label="param.name"
      :value="`${item.id}.${param.name}`"
    />
  </el-option-group>
</el-select>

<!-- previousOutputParams 来自 panels/common.ts -->
<!-- 格式: [
  { id: "nodeA", name: "HTTP节点", list: [{ name: "body" }, { name: "status_code" }] },
  { id: "global", name: "环境变量", list: [{ name: "API_KEY" }, { name: "DB_URL" }] }
] -->
```

---

## 开发指南

### 1. 添加新节点类型

#### Step 1: 定义节点配置（nodes/nodeTypes.ts）
```typescript
export const nodeTypes: NodeType[] = [
  // ...existing nodes
  {
    type: 'custom',                  // 节点类型标识
    name: '自定义节点',               // 显示名称
    canBeSource: true,               // 可以作为连接源
    canBeTarget: true,               // 可以作为连接目标
    customParams: {                  // 节点特有参数
      apiKey: '',
      endpoint: ''
    },
    inputParams: [],
    outputParams: [
      { name: 'result', type: 'String' }
    ]
  }
];
```

#### Step 2: 创建节点组件（nodes/CustomNode.vue）
```vue
<template>
  <div>
    <div class="output-params">
      <!-- 显示输入参数 -->
      <div class="input-params">
        <div v-for="(param, index) in inputParams" :key="index" class="param-item">
          <svg-icon :size="24" class="param-icon" name="local-var" />
          <span class="param-name">{{ param.name }}</span>
        </div>
      </div>

      <!-- 显示节点关键信息 -->
      <div class="param-item">
        <svg-icon :size="24" class="param-icon" name="local-custom" />
        <span class="param-value">{{ node.customParams.endpoint }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import common from './common.ts';
export default {
  name: 'CustomNode',
  mixins: [common]
};
</script>

<style scoped>
/* 复用通用样式或自定义 */
</style>
```

#### Step 3: 创建配置面板（panels/CustomPanel.vue）
```vue
<template>
  <div class="panel-content">
    <!-- 输入变量 -->
    <div class="panel-section">
      <div class="panel-header">
        <span>输入变量</span>
        <el-button type="primary" size="small" @click="addParam">添加</el-button>
      </div>
      <div v-for="(param, index) in inputParams" :key="index">
        <el-input v-model="param.name" placeholder="变量名" />
        <el-select v-model="param.type" placeholder="变量值">
          <el-option-group v-for="item in previousOutputParams" :key="item.name" :label="item.name">
            <el-option v-for="p in item.list" :key="p.name" :label="p.name" :value="`${item.id}.${p.name}`" />
          </el-option-group>
        </el-select>
        <el-button @click="removeParam(index)">删除</el-button>
      </div>
    </div>

    <!-- 节点配置 -->
    <div class="panel-section">
      <div class="panel-header">
        <span>自定义配置</span>
      </div>
      <el-form label-position="top">
        <el-form-item label="API Key">
          <el-input v-model="customParams.apiKey" placeholder="请输入API Key" />
        </el-form-item>
        <el-form-item label="Endpoint">
          <el-input v-model="customParams.endpoint" placeholder="请输入API端点" />
        </el-form-item>
      </el-form>
    </div>

    <!-- 输出变量 -->
    <div class="panel-section">
      <div class="panel-header">
        <span>输出变量</span>
      </div>
      <div v-for="(output, index) in outputParams" :key="index">
        <el-tag>{{ output.name }}</el-tag> : <el-tag>{{ output.type }}</el-tag>
      </div>
    </div>
  </div>
</template>

<script>
import common from './common';
export default {
  name: 'CustomPanel',
  mixins: [common],
  data() {
    return {
      customParams: this.node.customParams || { apiKey: '', endpoint: '' }
    };
  },
  watch: {
    customParams: {
      deep: true,
      handler(val) {
        this.node.customParams = val;
      }
    }
  }
};
</script>
```

#### Step 4: 注册面板路由（NodePanel.vue）
```vue
<script setup>
const panelComponents = {
  // ...existing panels
  custom: defineAsyncComponent(() => import('./panels/CustomPanel.vue'))
};
</script>
```

#### Step 5: 后端实现执行器（可选）
如果需要后端支持，需要实现对应的执行器：
```java
// pigx-knowledge/src/main/java/com/pig4cloud/pigx/knowledge/executor/CustomNodeExecutor.java
@Component
public class CustomNodeExecutor implements NodeExecutor {
    @Override
    public NodeExecutionResult execute(Node node, ExecutionContext context) {
        CustomParams params = node.getCustomParams();
        // 执行自定义逻辑
        String result = callCustomAPI(params.getApiKey(), params.getEndpoint());
        return new NodeExecutionResult(result, 0);
    }
}
```

### 2. 调试技巧

#### 启用调试日志
```javascript
// index.vue::initJsPlumb()
this.jsPlumbInstance = jsPlumb.getInstance({
  // ...其他配置
  LogEnabled: true,  // 开启 jsPlumb 日志
  DoNotThrowErrors: false  // 抛出错误而不是静默
});
```

#### 查看执行上下文
```javascript
// mixins/Node.ts::runWorkflow()
console.log('执行顺序:', this.workflowExecutionOrder);
console.log('执行上下文:', context);
```

#### SSE 连接状态追踪
```vue
<!-- index.vue -->
<div v-if="connectionState !== 'idle'">
  SSE 状态: {{ connectionState }}
  <el-button @click="safeCleanupSSE">强制断开</el-button>
</div>
```

### 3. 常见问题

#### Q1: 节点拖拽后连线错位
**原因**：缩放比例未同步到 jsPlumb
**解决**：
```javascript
watch('zoom', (newZoom) => {
  this.$nextTick(() => {
    if (newZoom > 0) {
      this.jsPlumbInstance.setZoom(newZoom);  // 关键！
    }
  });
});
```

#### Q2: SSE 连接无法关闭
**原因**：cleanup 函数未正确保存或调用
**解决**：
```javascript
// 确保保存 cleanup 函数
const { cleanup } = executeFlowSSEWithChat(...);
this.sseCleanupFn = cleanup;

// 在适当时机调用
onBeforeUnmount(() => {
  this.safeCleanupSSE();
});
```

#### Q3: 分支节点端口位置不准确
**原因**：cases 数组变化后未重建连线
**解决**：
```javascript
// panels/SwitchPanel.vue
watch('switchParams.cases', () => {
  this.$nextTick(() => {
    this.parent.updateNodeConnections(this.node);  // 重建连线
  });
}, { deep: true });
```

#### Q4: 变量替换不生效
**检查清单**：
1. 变量格式是否正确（`${nodeId.paramName}` 或 `${global.key}`）
2. `context.params` 中是否存在对应的键
3. 后端是否正确解析和替换

#### Q5: 工作流执行卡住
**排查步骤**：
1. 检查是否有循环依赖（查看 `workflowExecutionOrder` 警告）
2. 检查是否有节点配置错误（如 LLM 模型不存在）
3. 查看后端日志，确认节点执行器是否报错

### 4. 性能优化建议

#### 大规模工作流（>50节点）
1. **启用连线防抖**：
```javascript
this.repaintTimer = setTimeout(() => {
  this.jsPlumbInstance.repaintEverything();
}, 100);  // 减少重绘频率
```

2. **虚拟滚动节点列表**（ExecutionPanel）：
```vue
<el-virtual-list :data="executionNodes" :item-size="60">
  <template #default="{ item }">
    <node-item :node="item" />
  </template>
</el-virtual-list>
```

3. **按需加载节点组件**：
```javascript
const nodeComponents = {
  llm: () => import('./nodes/LLMNode.vue'),
  http: () => import('./nodes/HttpNode.vue')
  // ...
};
```

#### SSE 流式优化
1. **防抖滚动**：
```javascript
const scrollToBottomForStreaming = useDebounceFn(() => {
  chatScrollbarRef.value.setScrollTop(scrollHeight);
}, 50);
```

2. **批量更新状态**：
```javascript
const updateBuffer = [];
onChatMessage: (chunk) => {
  updateBuffer.push(chunk);
  if (updateBuffer.length >= 10) {
    this.executionResult.chatMessage += updateBuffer.join('');
    updateBuffer.length = 0;
  }
}
```

---

## 附录

### A. 完整类型定义

```typescript
// types/node.ts
export interface Node {
  id: string;
  type: string;
  name?: string;
  x: number;
  y: number;
  inputParams?: ParamItem[];
  outputParams?: ParamItem[];
  _branchIndex?: number;

  // 节点特定参数
  llmParams?: LLMParams;
  httpParams?: HttpParams;
  codeParams?: CodeParams;
  switchParams?: SwitchParams;
  questionParams?: QuestionParams;
  ragParams?: RagParams;
  dbParams?: DbParams;
  mcpParams?: MCPParams;
  textParams?: TextParams;
  noticeParams?: NoticeParams;
}

export interface ParamItem {
  name?: string;
  type?: string;
  value?: any;
  key?: string;
  inputType?: 'input' | 'textarea' | 'number' | 'select' | 'image' | 'file';
  required?: boolean;
  options?: Array<{ label: string; value: any }>;
}

export interface Connection {
  sourceId: string;
  targetId: string;
  portIndex?: number;
}

export interface ExecutionNode extends Node {
  status: 'pending' | 'running' | 'success' | 'error' | 'skipped';
  startTime?: number;
  duration?: number;
  tokens?: number;
  input?: any;
  output?: any;
  error?: string;
}

export interface ExecutionContext {
  variables: Record<string, any>;
  params: Record<string, any>;
  envs: Record<string, any>;
}
```

### B. API 接口文档

```typescript
// src/api/knowledge/aiFlow.ts

// 获取工作流列表
export function fetchList(query?: Object): Promise<{ data: IOrchestrationItem[] }>;

// 获取工作流详情
export function getObj(id: string): Promise<{ data: { dsl: string, ... } }>;

// 创建/更新工作流
export function putObj(data: any): Promise<{ data: any }>;

// 删除工作流
export function delObjs(ids: string[]): Promise<void>;

// 执行工作流（HTTP）
export function executeFlow(params: {
  id: string;
  conversationId: string;
  params: Record<string, any>;
  envs: Record<string, any>;
  stream: false;
}): Promise<{
  data: {
    nodes: ExecutionNode[];
    result: any;
    duration: number;
    totalTokens: number;
  }
}>;

// 执行工作流（SSE）
export function executeFlowSSEWithChat(
  params: {
    id: string;
    conversationId: string;
    params: Record<string, any>;
    envs: Record<string, any>;
    stream: true;
  },
  callbacks: {
    onStart: () => void;
    onProgress: (event: FlowExecutionEvent) => void;
    onChatMessage: (chunk: string, isComplete: boolean, tokens?: number, duration?: number, nodes?: ExecutionNode[]) => void;
    onComplete: (result: FlowExecutionResult) => void;
    onError: (error: string) => void;
  }
): { cleanup: () => void };

// 导出工作流
export function exportFlow(id: string, name: string): Promise<Blob>;

// 复制工作流
export function copyFlow(id: string): Promise<void>;

// 导入工作流
export function importFlow(file: File): Promise<void>;

// 删除对话历史
export function deleteConversation(conversationId: string): Promise<void>;
```

---

## 许可证

本模块是 PIGX 商业平台的一部分，遵循商业许可协议。未经授权不得用于商业用途。

---

## 更新日志

### v1.1.0 (2025-01)
- ⭐ **新增循环节点（Loop Node）**
  - 支持重复执行子流程，可配置最大迭代次数（1-100）
  - 每次迭代结果独立收集到results数组
  - 子流程可通过 `${loop.index}` 访问当前迭代索引
  - 后端驱动执行，确保稳定性和可靠性
- 优化节点类型系统架构
- 完善类型定义（TypeScript）
- 更新文档，添加循环节点详细说明

### v1.0.0 (2024-12)
- 初始版本
- 支持 11 种节点类型
- SSE 流式执行
- 可视化编排界面
