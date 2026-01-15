<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    direction="rtl"
    size="50%"
    :before-close="handleClose"
    destroy-on-close
  >
    <!-- 步骤导航 -->
    <div class="px-6 py-6 border-b border-gray-200 dark:border-gray-700">
      <div class="max-w-2xl mx-auto">
        <!-- 简化的步骤组件 -->
        <div class="flex items-center justify-center space-x-12">
          <!-- 步骤 1 -->
          <div class="flex flex-col items-center">
            <!-- 步骤图标 -->
            <div :class="[
              'w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-medium transition-all duration-200',
              currentStep >= 0 
                ? 'bg-blue-500 border-blue-500 text-white' 
                : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
            ]">
              <span v-if="currentStep > 0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </span>
              <span v-else>1</span>
            </div>
            
            <!-- 步骤标题 -->
            <div class="mt-2 text-center">
              <div :class="[
                'font-medium text-sm',
                currentStep >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
              ]">选择数据源</div>
              <div class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">选择数据源类型</div>
            </div>
          </div>
          
          <!-- 连接线 -->
          <div class="relative flex-1 h-px">
            <div class="h-full bg-gray-300 dark:bg-gray-600">
              <div :class="[
                'h-full bg-blue-500 transition-all duration-500 ease-out',
                currentStep >= 1 ? 'w-full' : 'w-0'
              ]"></div>
            </div>
          </div>
          
          <!-- 步骤 2 -->
          <div class="flex flex-col items-center">
            <!-- 步骤图标 -->
            <div :class="[
              'w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-medium transition-all duration-200',
              currentStep >= 1 
                ? 'bg-blue-500 border-blue-500 text-white' 
                : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
            ]">
              2
            </div>
            
            <!-- 步骤标题 -->
            <div class="mt-2 text-center">
              <div :class="[
                'font-medium text-sm',
                currentStep >= 1 ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
              ]">配置信息</div>
              <div class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">填写连接配置</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 步骤内容 -->
    <div class="h-full px-4 py-4 overflow-auto" v-loading="loading">
      <!-- 步骤1: 选择数据源类型 -->
      <div v-show="currentStep === 0" class="min-h-[500px]">
        <div class="grid grid-cols-2 gap-4">
          <div 
            v-for="dbType in dbTypes" 
            :key="dbType.value"
            class="transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-lg"
            @click="selectDatabaseType(dbType.value)"
          >
            <div 
              class="relative flex items-center p-4 transition-colors border-2 rounded-lg cursor-pointer"
              :class="[
                form.dsType === dbType.value 
                  ? 'border-blue-500 bg-blue-50 dark:bg-[var(--next-color-hover)] dark:border-[#1d9bf0]' 
                  : 'border-gray-200 hover:border-blue-400'
              ]"
            >
              <!-- 选中标记 -->
              <div 
                v-if="form.dsType === dbType.value"
                class="absolute flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-blue-500 rounded-full -top-2 -right-2"
              >
                ✓
              </div>
              <div class="flex-shrink-0 mr-4">
                <img 
                  :src="getDatabaseIcon(dbType.value)" 
                  :alt="dbType.label"
                  class="object-contain w-12 h-12"
                  style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));"
                />
              </div>
              <div class="flex-1">
                <h4 class="font-medium text-gray-900 dark:text-gray-100">{{ dbType.label }}</h4>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ dbType.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 步骤2: 配置连接信息 -->
      <div v-show="currentStep === 1" class="min-h-[500px]">
        <!-- 标题和测试连接区域 -->
        <div class="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-[var(--next-color-disabled)] dark:to-[var(--next-color-hover)] border border-blue-200 dark:border-[var(--next-border-color)] rounded-xl shadow-sm">
          <!-- 标题和按钮在同一行 -->
          <div class="flex items-center justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-gray-800 dark:text-[var(--next-color-white)] mb-1">
                配置 {{ getSelectedDbTypeLabel() }} 连接信息
              </h3>
              <p class="text-sm text-gray-600 dark:text-[var(--next-text-color-regular)]">
                请填写数据库连接相关信息
              </p>
            </div>
            <div class="flex-shrink-0 ml-6">
              <el-button 
                @click="testConnection" 
                :loading="testingConnection"
                type=""
                link
                size="large"
                class="flex items-center px-4 py-2 space-x-2 text-blue-600 transition-all duration-200 border border-transparent rounded-lg group dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-200 dark:hover:border-blue-700"
              >
                <svg 
                  v-if="!testingConnection"
                  class="w-5 h-5 transition-transform duration-200 group-hover:scale-110" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.102m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
                </svg>
                <svg 
                  v-else
                  class="w-5 h-5 animate-spin" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
                <span class="font-medium">
                  {{ testingConnection ? '测试中...' : '测试连接' }}
                </span>
              </el-button>
            </div>
          </div>
          
          <!-- 连接结果显示 -->
          <div v-if="connectionResult" class="transition-all duration-300">
            <div v-if="connectionResult.success" class="flex items-center p-3 space-x-2 border border-green-200 rounded-lg bg-green-50 dark:bg-green-900/20 dark:border-green-700">
              <div class="flex-shrink-0">
                <svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-green-800 dark:text-green-200">连接成功！</p>
                <p class="text-xs text-green-600 dark:text-green-300">数据库连接配置正确，可以正常访问。</p>
              </div>
            </div>
            
            <div v-else class="flex items-center p-3 space-x-2 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-700">
              <div class="flex-shrink-0">
                <svg class="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
                </svg>
              </div>
              <div class="flex-1">
                <p class="text-sm font-medium text-red-800 dark:text-red-200">连接失败</p>
                <p class="mt-1 text-xs text-red-600 dark:text-red-300">{{ connectionResult.message }}</p>
                <p class="mt-1 text-xs text-red-500 dark:text-red-400">请检查JDBC URL、用户名和密码是否正确。</p>
              </div>
            </div>
          </div>
        </div>

        <el-form ref="dataFormRef" :model="form" :rules="dataRules" label-width="100px" class="space-y-1">
          <!-- 数据源别名 -->
          <el-form-item label="数据源别名" prop="name" class="mb12">
            <el-input v-model="form.name" placeholder="请输入数据源别名，用于标识该数据源" />
          </el-form-item>

          <!-- 配置模式切换 -->
          <el-form-item label="配置方式" class="mb12">
            <el-radio-group v-model="form.configMode" @change="handleConfigModeChange">
              <el-radio-button value="form">
                <span class="flex items-center">
                  <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
                  </svg>
                  表单配置
                </span>
              </el-radio-button>
              <el-radio-button value="url">
                <span class="flex items-center">
                  <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
                  </svg>
                  手动输入
                </span>
              </el-radio-button>
            </el-radio-group>
          </el-form-item>

          <!-- 表单配置模式 -->
          <template v-if="form.configMode === 'form'">
            <!-- 主机地址和端口 -->
            <el-row :gutter="16" class="mb12">
              <el-col :span="16">
                <el-form-item label="主机地址" prop="host" class="!mb-0">
                  <el-input
                    v-model="form.host"
                    placeholder="例如：localhost 或 192.168.1.100"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="端口" prop="port" class="!mb-0">
                  <el-input-number
                    v-model="form.port"
                    :min="1"
                    :max="65535"
                    controls-position="right"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <!-- 数据库名和 Oracle 连接方式 -->
            <el-row :gutter="16" class="mb12">
              <el-col :span="form.dsType === 'oracle' ? 16 : 24">
                <el-form-item
                  :label="form.dsType === 'oracle' ? (form.oracleConnType === 'sid' ? 'SID' : '服务名') : '数据库名'"
                  prop="dbName"
                  class="!mb-0"
                >
                  <el-input
                    v-model="form.dbName"
                    :placeholder="getDbNamePlaceholder()"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8" v-if="form.dsType === 'oracle'">
                <el-form-item label="连接方式" class="!mb-0">
                  <el-select v-model="form.oracleConnType" class="w-full">
                    <el-option value="sid" label="SID 方式" />
                    <el-option value="service" label="服务名方式" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <!-- 生成的 URL 预览 -->
            <el-form-item label="JDBC URL" class="mb12">
              <el-input
                :model-value="form.url"
                type="textarea"
                :rows="2"
                readonly
                class="bg-gray-50 dark:bg-[var(--next-color-disabled)]"
              />
              <div class="flex items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                URL 根据上方配置自动生成
              </div>
            </el-form-item>
          </template>

          <!-- 手动输入 URL 模式 -->
          <template v-else>
            <el-form-item label="JDBC URL" prop="url" class="mb12">
              <el-input
                v-model="form.url"
                placeholder="请输入JDBC连接字符串，例如：jdbc:mysql://localhost:3306/database"
                type="textarea"
                :rows="3"
              />
              <div class="mt-2 text-xs text-gray-500 dark:text-gray-400">
                请根据数据库类型填写对应的JDBC URL格式
              </div>
            </el-form-item>
          </template>

          <!-- 用户名 -->
          <el-form-item label="用户名" prop="username" class="mb12">
            <el-input v-model="form.username" placeholder="请输入数据库用户名" />
          </el-form-item>

          <!-- 密码 -->
          <el-form-item label="密码" prop="password" class="mb12">
            <el-input
              v-model="form.password"
              type="password"
              show-password
              placeholder="请输入数据库密码"
            />
          </el-form-item>
        </el-form>
      </div>

    </div>

    <!-- 抽屉底部操作按钮 -->
    <template #footer>
      <div class="flex justify-between px-4 py-3 border-t">
        <div>
          <el-button v-if="currentStep > 0" @click="prevStep">
            上一步
          </el-button>
        </div>
        <div>
          <el-button @click="handleClose">取消</el-button>
          <el-button 
            v-if="currentStep < 1" 
            type="primary" 
            @click="nextStep"
            :disabled="!canNextStep"
          >
            下一步
          </el-button>
          <el-button 
            v-else 
            type="primary" 
            @click="onSubmit" 
            :disabled="loading"
          >
            完成配置
          </el-button>
        </div>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="AiDatasourceDialog">
// ========== 1. 导入语句 ==========
import { rule } from '/@/utils/validate';
import { useMessage } from "/@/hooks/message";
import { getObj, addObj, putObj, validateExist, validateConnection } from '/@/api/knowledge/aiDatasource';
// 导入数据库图标静态资源
import mysqlIcon from '/@/assets/databases/mysql.svg?url';
import postgresqlIcon from '/@/assets/databases/postgresql.svg?url';
import oracleIcon from '/@/assets/databases/oracle.svg?url';
import dmIcon from '/@/assets/databases/dm.svg?url';
import kingbaseIcon from '/@/assets/databases/kingbase.svg?url';
import sqlserverIcon from '/@/assets/databases/sqlserver.svg?url';
import tdengineIcon from '/@/assets/databases/tdengine.svg?url';
import clickhouseIcon from '/@/assets/databases/clickhouse.svg?url';

// ========== 2. 组件定义 ==========
// 定义组件事件
const emit = defineEmits(['refresh']);

// ========== 3. 响应式数据定义 ==========
// 基础响应式变量
const dataFormRef = ref(); // 表单引用
const visible = ref(false); // 抽屉显示状态
const loading = ref(false); // 加载状态
const currentStep = ref(0); // 当前步骤
const advancedConfig = ref([]); // 高级配置折叠面板

// 类型定义
interface ConnectionResult {
  success: boolean;
  message: string;
}

interface JdbcConfig {
  host: string;
  port: number;
  dbName: string;
  oracleConnType?: 'sid' | 'service';
}

interface ParsedJdbcUrl extends JdbcConfig {
  dsType: string;
  valid: boolean;
}

interface DatabaseType {
  value: string;
  label: string;
  description: string;
  icon: string;
  defaultPort: number;
}

// 测试连接相关
const testingConnection = ref(false);
const connectionResult = ref<ConnectionResult | null>(null);


// 表单数据对象
const form = reactive({
  id: '', // 主键
  name: '', // 别名
  url: '', // jdbcurl
  username: '', // 用户名
  password: '', // 密码
  dsType: '', // 数据库类型
  confType: '', // 配置类型
  // 图形化配置字段
  configMode: 'form' as 'form' | 'url', // 配置模式：form=表单配置, url=手动输入
  host: '', // 主机地址
  port: 3306, // 端口号
  dbName: '', // 数据库名
  oracleConnType: 'sid' as 'sid' | 'service', // Oracle连接类型
});

// 数据库类型配置
const dbTypes = ref<DatabaseType[]>([
  {
    value: 'mysql',
    label: 'MySQL',
    description: '流行的开源关系型数据库',
    icon: 'Monitor',
    defaultPort: 3306
  },
  {
    value: 'oracle',
    label: 'Oracle',
    description: '企业级关系型数据库系统',
    icon: 'Grid',
    defaultPort: 1521
  },
  {
    value: 'postgresql',
    label: 'PostgreSQL',
    description: '功能强大的开源对象关系型数据库',
    icon: 'Monitor',
    defaultPort: 5432
  },
  {
    value: 'sqlserver',
    label: 'SQL Server',
    description: 'Microsoft 的关系型数据库管理系统',
    icon: 'Setting',
    defaultPort: 1433
  },
  {
    value: 'dm',
    label: '达梦',
    description: '国产关系型数据库管理系统',
    icon: 'Monitor',
    defaultPort: 5236
  },
  {
    value: 'kingbase',
    label: '人大金仓',
    description: '国产关系型数据库管理系统',
    icon: 'Grid',
    defaultPort: 5432
  },
  {
    value: 'tdengine',
    label: 'TDengine',
    description: '高性能时序数据库',
    icon: 'Monitor',
    defaultPort: 6401
  },
  {
    value: 'clickhouse',
    label: 'ClickHouse',
    description: '高性能列式数据库',
    icon: 'Monitor',
    defaultPort: 812
  }
]);

// ========== 4. 监听器 ==========
// 监听表单字段变化，自动生成 JDBC URL
watch(
  () => [form.host, form.port, form.dbName, form.oracleConnType, form.dsType],
  () => {
    if (form.configMode === 'form' && form.host && form.port && form.dbName && form.dsType) {
      const generatedUrl = generateJdbcUrl(form.dsType, {
        host: form.host,
        port: form.port,
        dbName: form.dbName,
        oracleConnType: form.oracleConnType,
      });
      if (generatedUrl) {
        form.url = generatedUrl;
      }
    }
  }
);

// 监听 URL 变化，尝试解析并同步到表单字段（仅在 url 模式下）
watch(
  () => form.url,
  (newUrl) => {
    if (form.configMode === 'url' && newUrl && form.dsType) {
      const parsed = parseJdbcUrl(newUrl, form.dsType);
      if (parsed) {
        form.host = parsed.host;
        form.port = parsed.port;
        form.dbName = parsed.dbName;
        if (parsed.oracleConnType) {
          form.oracleConnType = parsed.oracleConnType;
        }
      }
    }
  }
);

// ========== 5. 计算属性 ==========
const drawerTitle = computed(() => {
  if (currentStep.value === 0) return '新建数据源 - 选择类型';
  if (currentStep.value === 1) return '新建数据源 - 配置连接';
  return form.id ? '编辑数据源' : '新建数据源';
});

const canNextStep = computed(() => {
  if (currentStep.value === 0) return !!form.dsType;
  if (currentStep.value === 1) {
    // 根据配置模式判断必填项
    if (form.configMode === 'form') {
      return !!(form.name && form.host && form.port && form.dbName && form.username);
    } else {
      return !!(form.name && form.url && form.username);
    }
  }
  return true;
});

// ========== 6. 表单校验规则 ==========
const dataRules = ref({
  name: [
    { required: true, message: '请输入数据源别名', trigger: 'blur' },
    { validator: rule.validatorLowercase, trigger: 'blur' },
    {
      validator: (rule: any, value: any, callback: any) => {
        validateExist(rule, value, callback, form.id !== '');
      },
      trigger: 'blur',
    },
  ],
  url: [
    {
      validator: (_rule: any, value: any, callback: any) => {
        // URL 模式下必填，表单模式下由系统生成
        if (form.configMode === 'url' && !value) {
          callback(new Error('请输入JDBC URL'));
        } else if (value && !value.startsWith('jdbc:')) {
          callback(new Error('JDBC URL必须以jdbc:开头'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { validator: rule.overLength, trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { validator: rule.overLength, trigger: 'blur' },
  ],
  // 表单模式下的字段验证
  host: [
    {
      validator: (_rule: any, value: any, callback: any) => {
        if (form.configMode === 'form' && !value) {
          callback(new Error('请输入主机地址'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
  port: [
    {
      validator: (_rule: any, value: any, callback: any) => {
        if (form.configMode === 'form' && (!value || value <= 0)) {
          callback(new Error('请输入有效的端口号'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
  dbName: [
    {
      validator: (_rule: any, value: any, callback: any) => {
        if (form.configMode === 'form' && !value) {
          callback(new Error('请输入数据库名称'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
});

// ========== 6. 方法定义 ==========

/**
 * 根据数据库类型获取对应的 SVG 图标组件
 * @param dsType 数据库类型
 */
const getDatabaseIcon = (dsType: string) => {
  // 使用导入的静态资源
  const iconMap: Record<string, string> = {
    'mysql': mysqlIcon,
    'postgresql': postgresqlIcon,
    'oracle': oracleIcon,
    'dm': dmIcon,
    'kingbase': kingbaseIcon,
    'sqlserver': sqlserverIcon,
    'tdengine': tdengineIcon,
    'clickhouse': clickhouseIcon,
  };

  return iconMap[dsType?.toLowerCase()] || iconMap['mysql'];
};

/**
 * 根据数据库类型和配置生成 JDBC URL
 * @param dsType 数据库类型
 * @param config JDBC 配置
 */
const generateJdbcUrl = (dsType: string, config: JdbcConfig): string => {
  const { host, port, dbName, oracleConnType } = config;

  if (!host || !port || !dbName) return '';

  const urlGenerators: Record<string, string | (() => string)> = {
    mysql: `jdbc:mysql://${host}:${port}/${dbName}?characterEncoding=utf8&zeroDateTimeBehavior=convertToNull&useSSL=false&useJDBCCompliantTimezoneShift=true&useLegacyDatetimeCode=false&allowMultiQueries=true&allowPublicKeyRetrieval=true`,
    postgresql: `jdbc:postgresql://${host}:${port}/${dbName}`,
    oracle: () => oracleConnType === 'service'
      ? `jdbc:oracle:thin:@//${host}:${port}/${dbName}`
      : `jdbc:oracle:thin:@${host}:${port}:${dbName}`,
    sqlserver: `jdbc:sqlserver://${host}:${port};database=${dbName}`,
    dm: `jdbc:dm://${host}:${port}/${dbName}`,
    kingbase: `jdbc:kingbase8://${host}:${port}/${dbName}`,
    tdengine: `jdbc:TAOS-RS://${host}:${port}/${dbName}`,
    clickhouse: `jdbc:ch://${host}:${port}/${dbName}`,
  };

  const generator = urlGenerators[dsType];
  if (!generator) return '';

  return typeof generator === 'function' ? generator() : generator;
};

/**
 * 解析 JDBC URL 为配置对象
 * @param url JDBC URL
 * @param dsType 数据库类型
 */
const parseJdbcUrl = (url: string, dsType: string): ParsedJdbcUrl | null => {
  if (!url || !url.startsWith('jdbc:')) {
    return null;
  }

  const patterns: Record<string, RegExp[]> = {
    mysql: [/jdbc:mysql:\/\/([^:\/]+):(\d+)\/([^?]+)/],
    postgresql: [/jdbc:postgresql:\/\/([^:\/]+):(\d+)\/([^?]+)/],
    oracle: [
      /jdbc:oracle:thin:@\/\/([^:\/]+):(\d+)\/([^?]+)$/,  // Service name 格式
      /jdbc:oracle:thin:@([^:]+):(\d+):([^?]+)$/,          // SID 格式
    ],
    sqlserver: [/jdbc:sqlserver:\/\/([^:\/]+):(\d+);database=([^;]+)/],
    dm: [/jdbc:dm:\/\/([^:\/]+):(\d+)\/([^?]+)/],
    kingbase: [/jdbc:kingbase8:\/\/([^:\/]+):(\d+)\/([^?]+)/],
    tdengine: [/jdbc:TAOS-RS:\/\/([^:\/]+):(\d+)\/([^?]+)/i],
    clickhouse: [/jdbc:ch:\/\/([^:\/]+):(\d+)\/([^?]+)/],
  };

  const dsPatterns = patterns[dsType];
  if (!dsPatterns) return null;

  for (let i = 0; i < dsPatterns.length; i++) {
    const match = url.match(dsPatterns[i]);
    if (match) {
      const result: ParsedJdbcUrl = {
        host: match[1],
        port: parseInt(match[2], 10),
        dbName: match[3],
        dsType,
        valid: true,
      };

      // 识别 Oracle 连接类型
      if (dsType === 'oracle') {
        result.oracleConnType = i === 0 ? 'service' : 'sid';
      }

      return result;
    }
  }

  return null;
};

/**
 * 获取数据库名称输入框的占位符
 */
const getDbNamePlaceholder = (): string => {
  const placeholders: Record<string, string> = {
    mysql: '请输入MySQL数据库名称',
    postgresql: '请输入PostgreSQL数据库名称',
    oracle: form.oracleConnType === 'sid' ? '请输入Oracle SID' : '请输入Oracle服务名',
    sqlserver: '请输入SQL Server数据库名称',
    dm: '请输入达梦数据库名称',
    kingbase: '请输入金仓数据库名称',
    tdengine: '请输入TDengine数据库名称',
    clickhouse: '请输入ClickHouse数据库名称',
  };
  return placeholders[form.dsType] || '请输入数据库名称';
};

/**
 * 处理配置模式切换
 * @param newMode 新的配置模式
 */
const handleConfigModeChange = (newMode: 'form' | 'url') => {
  if (newMode === 'form' && form.url) {
    // 解析现有 URL 并填充表单字段
    const parsed = parseJdbcUrl(form.url, form.dsType);
    if (parsed) {
      form.host = parsed.host;
      form.port = parsed.port;
      form.dbName = parsed.dbName;
      if (parsed.oracleConnType) {
        form.oracleConnType = parsed.oracleConnType;
      }
    } else {
      // 无法解析 URL，使用默认值
      const dbType = dbTypes.value.find(db => db.value === form.dsType);
      form.host = '';
      form.port = dbType?.defaultPort || 3306;
      form.dbName = '';
    }
  }
};

// 选择数据库类型
const selectDatabaseType = (type: string) => {
  form.dsType = type;
  form.confType = type; // 设置配置类型与数据库类型一致

  // 设置默认端口
  const dbType = dbTypes.value.find(db => db.value === type);
  if (dbType) {
    form.port = dbType.defaultPort;
  }

  // 重置 Oracle 连接类型
  if (type !== 'oracle') {
    form.oracleConnType = 'sid';
  }

  // 如果在表单模式下，清空并重新生成 URL
  if (form.configMode === 'form') {
    form.url = '';
  }
};

// 获取选中的数据库类型标签
const getSelectedDbTypeLabel = () => {
  const dbType = dbTypes.value.find(db => db.value === form.dsType);
  return dbType ? dbType.label : '';
};

// 步骤导航
const nextStep = () => {
  if (currentStep.value < 1) {
    currentStep.value++;
  }
};

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
};


// 测试连接
const testConnection = async () => {
  // 先校验表单
  const valid = await dataFormRef.value.validate().catch(() => {});
  if (!valid) {
    return;
  }
  
  testingConnection.value = true;
  connectionResult.value = null;
  
  try {
    // 准备连接测试数据
    const connectionData = {
      url: form.url,
      username: form.username,
      password: form.password,
      dsType: form.dsType,
      name: form.name
    };
    
    // 调用后台验证连接接口
    const { ok,msg } = await validateConnection(connectionData);
    
    // 根据返回结果设置连接状态
    if (ok) {
      connectionResult.value = {
        success: true,
        message: '连接成功'
      };
      useMessage().success('数据库连接测试成功！');
    } else {
      connectionResult.value = {
        success: false,
        message: msg || '连接失败'
      };
      useMessage().error('数据库连接测试失败：' + (msg || '未知错误'));
    }
  } catch (error: any) {
    // 处理API调用异常
    const errorMessage = error?.response?.data?.msg || error?.message || '网络错误，连接测试失败';
    connectionResult.value = {
      success: false,
      message: errorMessage
    };
    useMessage().error('连接测试失败：' + errorMessage);
  } finally {
    testingConnection.value = false;
  }
};


// 关闭抽屉前的处理
const handleClose = () => {
  // 重置所有状态
  currentStep.value = 0;
  connectionResult.value = null;
  advancedConfig.value = [];

  // 重置图形化配置字段
  form.configMode = 'form';
  form.host = '';
  form.port = 3306;
  form.dbName = '';
  form.oracleConnType = 'sid';

  visible.value = false;
};

// 获取详情数据
const getAiDatasourceData = async (id: string) => {
  try {
    loading.value = true;
    const { data } = await getObj({ id: id });
    // 直接将第一条数据赋值给表单
    Object.assign(form, data[0]);

    // 尝试解析现有 URL 填充表单字段
    if (form.url && form.dsType) {
      const parsed = parseJdbcUrl(form.url, form.dsType);
      if (parsed && parsed.valid) {
        form.configMode = 'form';
        form.host = parsed.host;
        form.port = parsed.port;
        form.dbName = parsed.dbName;
        if (parsed.oracleConnType) {
          form.oracleConnType = parsed.oracleConnType;
        }
      } else {
        // 无法解析，使用 URL 模式
        form.configMode = 'url';
      }
    }
  } catch (error) {
    useMessage().error('获取数据失败');
  } finally {
    loading.value = false;
  }
};

// 打开抽屉方法
const openDialog = (id: string) => {
  visible.value = true;
  form.id = '';
  currentStep.value = 0;

  // 重置表单数据
  nextTick(() => {
    dataFormRef.value?.resetFields();
  });

  // 获取AiDatasource信息
  if (id) {
    form.id = id;
    getAiDatasourceData(id);
    // 编辑模式直接跳到配置步骤
    currentStep.value = 1;
  }
};

// 提交表单方法
const onSubmit = async () => {
  loading.value = true; // 防止重复提交
  
  // 表单校验
  const valid = await dataFormRef.value.validate().catch(() => {});
  if (!valid) {
    loading.value = false;
    return false;
  }

  try {
    // 根据是否有ID判断是新增还是修改
    form.id ? await putObj(form) : await addObj(form);
    useMessage().success(form.id ? '修改成功' : '添加成功');
    
    handleClose(); // 关闭抽屉
    emit('refresh'); // 通知父组件刷新列表
  } catch (err: any) {
    useMessage().error(err?.msg || '操作失败');
  } finally {
    loading.value = false;
  }
};

// ========== 7. 对外暴露 ==========
// 暴露方法给父组件
defineExpose({
  openDialog
});
</script>