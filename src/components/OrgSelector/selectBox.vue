<template>
  <div class="w-full h-full flex flex-col  rounded-none overflow-hidden relative font-sans antialiased subpixel-antialiased">
    <!-- 搜索框 -->
    <div v-if="(type || 'user') === 'user'" class="p-4 bg-[var(--next-color-disabled)]">
      <el-input
        v-model="searchVal"
        :placeholder="$t('orgSelecotr.search')"
        @input="getDebounceData($event)"
        :prefix-icon="Search"
        clearable
        class="[&_.el-input__wrapper]:bg-white/90 [&_.el-input__wrapper]:border-0 [&_.el-input__wrapper]:rounded-lg [&_.el-input__wrapper]:shadow-md [&_.el-input__wrapper]:transition-all [&_.el-input__wrapper]:duration-300 hover:[&_.el-input__wrapper]:shadow-[0_4px_12px_rgba(29,155,240,0.2)] focus:[&_.el-input__wrapper]:shadow-[0_0_0_2px_rgba(29,155,240,0.2)]"
      />
    </div>

    <!-- 面包屑导航 -->
    <div v-if="!searchVal && (type || 'user') !== 'role' && (type || 'user') !== 'post'" class="px-5 py-3x">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item 
          @click="queryData(0)" 
          class="cursor-pointer transition-all duration-300 hover:[&_span]:!text-[#1d9bf0] flex items-center gap-1"
        >
          <el-icon class="text-sm mr-2"><House /></el-icon>
          <span class="text-sm font-medium  antialiased subpixel-antialiased transition-colors duration-300">根节点</span>
        </el-breadcrumb-item>
        <el-breadcrumb-item 
          v-for="(item, index) in departments.titleDepartments" 
          :key="index + 'a'" 
          @click="queryData(item.id)"
          class="cursor-pointer transition-all duration-300 hover:[&_span]:!text-[#1d9bf0]"
        >
          <span class="text-sm font-medium  antialiased subpixel-antialiased transition-colors duration-300">{{ item.name }}</span>
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 列表内容 -->
    <div class="flex-1 overflow-hidden relative">
      <div class="h-full overflow-y-auto py-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[var(--next-border-color)] hover:scrollbar-thumb-[var(--next-text-color-regular)] scrollbar-thumb-rounded">
        <!-- 空状态显示 -->
        <div v-if="!hasData" class="flex flex-col items-center justify-center h-48 text-[var(--next-text-color-placeholder)]">
          <el-icon class="text-5xl mb-4 opacity-60"><Box /></el-icon>
          <p class="text-sm m-0">暂无数据</p>
        </div>
        
        <template v-for="(elem, i) in dataList" :key="i">
          <!-- 角色和岗位 -->
          <template v-if="(elem.type === 'role' && ((type || 'user') === 'role' || (type || 'user') === 'org' || (type || 'user') === 'user')) || (elem.type === 'post' && ((type || 'user') === 'post' || (type || 'user') === 'org' || (type || 'user') === 'user'))">
            <div v-for="item in elem.data" :key="item.id" class="mx-3 my-0.5 rounded-lg transition-all duration-300 relative hover:bg-[var(--next-color-hover)] hover:translate-x-0.5 has-[.el-checkbox.is-checked]:bg-[rgba(29,155,240,0.1)] has-[.el-checkbox.is-checked]:border has-[.el-checkbox.is-checked]:border-[rgba(29,155,240,0.3)] has-[.el-checkbox.is-disabled]:opacity-60 overflow-hidden before:content-[''] before:absolute before:top-0 before:-left-full before:w-full before:h-full before:bg-gradient-to-r before:from-transparent before:via-[rgba(29,155,240,0.1)] before:to-transparent before:transition-[left] before:duration-500 before:ease-in-out hover:before:left-full">
              <el-checkbox 
                v-model="item.selected" 
                @change="changeEvent(item)" 
                :disabled="item.status === 0"
                class="w-full [&_.el-checkbox__input_.el-checkbox__inner]:border-2 [&_.el-checkbox__input_.el-checkbox__inner]:border-[var(--next-border-color)] [&_.el-checkbox__input_.el-checkbox__inner]:bg-transparent [&_.el-checkbox__input_.el-checkbox__inner]:rounded [&_.el-checkbox__input_.el-checkbox__inner]:w-4 [&_.el-checkbox__input_.el-checkbox__inner]:h-4 [&_.el-checkbox__input_.el-checkbox__inner]:transition-all [&_.el-checkbox__input_.el-checkbox__inner]:duration-300 hover:[&_.el-checkbox__input_.el-checkbox__inner]:border-[#1d9bf0] [&_.el-checkbox__input_.el-checkbox__inner]:after:border-2 [&_.el-checkbox__input_.el-checkbox__inner]:after:border-white [&_.el-checkbox__input_.el-checkbox__inner]:after:border-l-0 [&_.el-checkbox__input_.el-checkbox__inner]:after:border-t-0 [&_.el-checkbox__input_.el-checkbox__inner]:after:h-2 [&_.el-checkbox__input_.el-checkbox__inner]:after:left-1 [&_.el-checkbox__input_.el-checkbox__inner]:after:top-0.5 [&_.el-checkbox__input_.el-checkbox__inner]:after:w-1 [&_.el-checkbox__input.is-checked_.el-checkbox__inner]:bg-[#1d9bf0] [&_.el-checkbox__input.is-checked_.el-checkbox__inner]:border-[#1d9bf0] [&_.el-checkbox__input.is-disabled_.el-checkbox__inner]:bg-[var(--next-color-disabled)] [&_.el-checkbox__input.is-disabled_.el-checkbox__inner]:border-[var(--next-border-color)] [&_.el-checkbox__input.is-disabled_.el-checkbox__inner]:opacity-50 [&_.el-checkbox__label]:text-transparent [&_.el-checkbox__label]:pl-2"
              >
                <div class="flex items-center w-full min-h-10 py-2 gap-3">
                  <div class="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-300 flex-shrink-0 bg-primary text-white">
                    <el-icon class="text-base">
                      <Share v-if="elem.type === 'role'" />
                      <Briefcase v-else />
                    </el-icon>
                  </div>
                  <div class="flex-1 text-base font-medium  antialiased subpixel-antialiased transition-colors duration-300 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap has-[.el-checkbox.is-checked]:text-[#1d9bf0] has-[.el-checkbox.is-disabled]:text-[var(--next-text-color-placeholder)]">{{ item.name || item.roleName || item.postName || '未命名' }}</div>
                </div>
              </el-checkbox>
            </div>
          </template>

          <!-- 部门 -->
          <template v-if="elem.type === 'dept' && ((type || 'user') === 'org' || (type || 'user') === 'dept' || (type || 'user') === 'user')">
            <div v-for="item in elem.data" :key="item.id" class="mx-3 my-0.5 rounded-lg transition-all duration-300 relative hover:bg-[var(--next-color-hover)] hover:translate-x-0.5 has-[.el-checkbox.is-checked]:bg-[rgba(29,155,240,0.1)] has-[.el-checkbox.is-checked]:border has-[.el-checkbox.is-checked]:border-[rgba(29,155,240,0.3)] has-[.el-checkbox.is-disabled]:opacity-60">
              <div class="flex items-center justify-between py-1">
                <el-checkbox 
                  v-model="item.selected" 
                  @change="changeEvent(item)" 
                  :disabled="!((type || 'user') === 'org' || (type || 'user') === 'dept') || item.status == 0"
                  class="flex-1 w-full [&_.el-checkbox__input_.el-checkbox__inner]:border-2 [&_.el-checkbox__input_.el-checkbox__inner]:border-[var(--next-border-color)] [&_.el-checkbox__input_.el-checkbox__inner]:bg-transparent [&_.el-checkbox__input_.el-checkbox__inner]:rounded [&_.el-checkbox__input_.el-checkbox__inner]:w-4 [&_.el-checkbox__input_.el-checkbox__inner]:h-4 [&_.el-checkbox__input_.el-checkbox__inner]:transition-all [&_.el-checkbox__input_.el-checkbox__inner]:duration-300 hover:[&_.el-checkbox__input_.el-checkbox__inner]:border-[#1d9bf0] [&_.el-checkbox__input_.el-checkbox__inner]:after:border-2 [&_.el-checkbox__input_.el-checkbox__inner]:after:border-white [&_.el-checkbox__input_.el-checkbox__inner]:after:border-l-0 [&_.el-checkbox__input_.el-checkbox__inner]:after:border-t-0 [&_.el-checkbox__input_.el-checkbox__inner]:after:h-2 [&_.el-checkbox__input_.el-checkbox__inner]:after:left-1 [&_.el-checkbox__input_.el-checkbox__inner]:after:top-0.5 [&_.el-checkbox__input_.el-checkbox__inner]:after:w-1 [&_.el-checkbox__input.is-checked_.el-checkbox__inner]:bg-[#1d9bf0] [&_.el-checkbox__input.is-checked_.el-checkbox__inner]:border-[#1d9bf0] [&_.el-checkbox__input.is-disabled_.el-checkbox__inner]:bg-[var(--next-color-disabled)] [&_.el-checkbox__input.is-disabled_.el-checkbox__inner]:border-[var(--next-border-color)] [&_.el-checkbox__input.is-disabled_.el-checkbox__inner]:opacity-50 [&_.el-checkbox__label]:text-transparent [&_.el-checkbox__label]:pl-2"
                >
                  <div class="flex items-center w-full min-h-10 py-2 gap-3">
                    <div class="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-300 flex-shrink-0 bg-primary text-white">
                      <el-icon class="text-base"><Grid /></el-icon>
                    </div>
                    <div class="flex-1 text-base font-medium antialiased subpixel-antialiased transition-colors duration-300 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap has-[.el-checkbox.is-checked]:text-[#1d9bf0] has-[.el-checkbox.is-disabled]:text-[var(--next-text-color-placeholder)]">{{ item.name }}</div>
                  </div>
                </el-checkbox>
                <el-button 
                  type="primary" 
                  size="small" 
                  text 
                  @click="queryData(item.id)"
                  class="px-3 py-1.5 h-7 text-sm font-medium antialiased subpixel-antialiased rounded-md transition-all duration-300 bg-[rgba(29,155,240,0.1)] border border-[rgba(29,155,240,0.3)] text-[#1d9bf0] hover:bg-[rgba(29,155,240,0.2)] hover:border-[#1d9bf0] hover:text-[#1d9bf0] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(29,155,240,0.3)]"
                >
                  <el-icon class="mr-1 text-xs"><ArrowRight /></el-icon>
                  <span class="font-medium antialiased subpixel-antialiased">下级</span>
                </el-button>
              </div>
            </div>
          </template>

          <!-- 用户 -->
          <template v-if="elem.type === 'user' && ((type || 'user') === 'org' || (type || 'user') === 'user')">
            <div v-for="item in elem.data" :key="item.id" class="mx-3 my-0.5 rounded-lg transition-all duration-300 relative hover:bg-[var(--next-color-hover)] hover:translate-x-0.5 has-[.el-checkbox.is-checked]:bg-[rgba(29,155,240,0.1)] has-[.el-checkbox.is-checked]:border has-[.el-checkbox.is-checked]:border-[rgba(29,155,240,0.3)] has-[.el-checkbox.is-disabled]:opacity-60 hover:[&_.w-8]:border-[#1d9bf0] hover:[&_.w-8]:shadow-[0_0_0_2px_rgba(29,155,240,0.2)]">
              <el-checkbox
                v-model="item.selected"
                :disabled="item.status === 0 || (!selectSelf && currentUserId === item.id)"
                @change="changeEvent(item)"
              >
                <div class="flex items-center w-full min-h-10 py-2 gap-3">
                  <div class="w-8 h-8 rounded-full overflow-hidden transition-all duration-300 flex-shrink-0 flex items-center justify-center bg-[var(--next-color-hover)]">
                    <upload-img v-model:image-url="item.avatar" disabled width="32px" height="32px"/>
                  </div>
                  <div class="flex-1 text-base font-medium  antialiased subpixel-antialiased transition-colors duration-300 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap has-[.el-checkbox.is-checked]:text-[#1d9bf0] has-[.el-checkbox.is-disabled]:text-[var(--next-text-color-placeholder)]">{{ item.name }}</div>
                </div>
              </el-checkbox>
            </div>
          </template>
        </template>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, onMounted, watch, getCurrentInstance } from 'vue';
import {useUserInfo} from '/@/stores/userInfo';

import {departments, getDebounceData, getDepartmentList, searchVal} from './common';
import other from '/@/utils/other';
import UploadImg from "/@/components/Upload/Image.vue";
import {Grid, Search, Share, Briefcase, House, ArrowRight, Box} from '@element-plus/icons-vue';

var props = defineProps({
  selectedList: {
    type: Array,
    default: () => [],
  },
  type: {
    type: String,
  },
  multiple: {
    type: Boolean,
    default: true,
  },
  selectSelf: {
    type: Boolean,
    default: true,
  },
});
const currentUserId = computed(() => {
  return useUserInfo().userInfos.user.userId;
});


const queryData = (pid) => {
  const type = props.type || 'user';
  getDepartmentList(pid, type).then((res) => {
    let selectedList = props.selectedList;

    for (const it of dataList.value) {
      for (const item of it.data) {
        item.selected = selectedList.filter((res) => res.id === item.id && res.type === item.type).length > 0;
      }
    }
  });
};

let deptList = computed(() => {
  return departments.value.childDepartments;
});

let userList = computed(() => {
  return departments.value.employees;
});
let roleList = computed(() => {
  return departments.value.roleList;
});
let postList = computed(() => {
  return departments.value.postList;
});

const dataList = computed(() => {
  return [
    {
      type: 'dept',
      data: deptList.value,
    },
    {
      type: 'user',
      data: userList.value,
    },
    {
      type: 'role',
      data: roleList.value,
    },
    {
      type: 'post',
      data: postList.value,
    }
  ];
});

// 检查是否有数据
const hasData = computed(() => {
  const currentType = props.type || 'user';
  return dataList.value.some(elem => {
    if (elem.type === currentType || currentType === 'org' || currentType === 'user') {
      return elem.data && elem.data.length > 0;
    }
    return false;
  });
});

const { proxy } = getCurrentInstance();


let emits = defineEmits(['update:selectedList']);

// 监听类型变化，只在类型匹配时加载数据
watch(
  () => props.type,
  (newType) => {
    if (newType) {
      queryData(0);
    }
  },
  { immediate: true }
);

onMounted(() => {
  // 只在组件首次挂载且没有指定类型时加载数据
  if (!props.type) {
    queryData(0);
  }
});

const changeEvent = (e) => {
  let selectedList = other.deepClone(props.selectedList);

  if (e.selected) {
    if (!props.multiple) {
      userList.value.forEach((res) => (res.selected = false));
      selectedList = [];
    }
    e.selected = true;
    selectedList.push(e);
  } else {
    for (const it of dataList.value) {
      let filter = it.data?.filter((res) => res.id === e.id && res.type === e.type);
      if (filter.length > 0) {
        filter[0].selected = false;
      }
    }
    selectedList = selectedList.filter((res) => !(res.id === e.id && res.type === e.type));
  }
  emits('update:selectedList', selectedList);
};

const refreshData = () => {
  let selectedList = props.selectedList;

  for (var it of dataList.value) {
    for (var item of it?.data) {
      var b = selectedList.filter((res) => res.id === item.id && res.type === item.type).length > 0;
      item.selected = b;
    }
  }
};
defineExpose({ queryData, changeEvent, refreshData });

watch(
    () => props.selectedList,
    (val) => {
      refreshData();
    }
);
</script>

