<template>
	<button
		@click="togglePlayPause"
		class="btn btn-ghost btn-xs btn-circle tooltip"
		:data-tip="isPlaying ? '暂停' : '播放'"
	>
		<!-- 播放图标 -->
		<svg v-if="!isPlaying" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
		</svg>
		<!-- 暂停图标 -->
		<svg v-else xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
		</svg>
	</button>
	<audio ref="audioElement" preload="auto" style="display: none"></audio>
</template>

<script setup>
import {genTts} from "/@/api/knowledge/aiGen";
import {useMessage} from '/@/hooks/message';

// 接收传入的文本属性
const props = defineProps({
  text: {
    type: String,
    required: true
  }
});

// 定义状态变量
const isPlaying = ref(false); // 控制音频是否正在播放
const audioElement = ref(null); // 引用 audio 元素
const audioSrc = ref(null); // 存储生成的音频 URL
const isLocked = ref(false); // 按钮锁控制，防止重复点击
const isAudioReady = ref(false); // 音频是否已准备就绪

// 定义事件处理函数，避免重复绑定
const handleAudioEnded = () => {
  isPlaying.value = false;
  isLocked.value = false;
  // 播放结束后重置音频到开始位置，以便重新播放
  audioElement.value.currentTime = 0;
  // 确保音频准备状态保持为 true，以便重新播放
  isAudioReady.value = true;
};

const handleAudioPlay = () => {
  isPlaying.value = true;
};

const handleAudioPause = () => {
  isPlaying.value = false;
};

const handleAudioError = (e) => {
  console.error('音频播放错误:', e);
  isPlaying.value = false;
  isLocked.value = false;
  useMessage().error('音频播放失败');
};

const handleAudioLoadedData = () => {
  isAudioReady.value = true;
};

// 初始化音频事件监听器
const initAudioEventListeners = () => {
  if (audioElement.value) {
    // 先移除可能存在的旧事件监听器
    audioElement.value.removeEventListener('ended', handleAudioEnded);
    audioElement.value.removeEventListener('play', handleAudioPlay);
    audioElement.value.removeEventListener('pause', handleAudioPause);
    audioElement.value.removeEventListener('error', handleAudioError);
    audioElement.value.removeEventListener('loadeddata', handleAudioLoadedData);
    
    // 添加新的事件监听器
    audioElement.value.addEventListener('ended', handleAudioEnded);
    audioElement.value.addEventListener('play', handleAudioPlay);
    audioElement.value.addEventListener('pause', handleAudioPause);
    audioElement.value.addEventListener('error', handleAudioError);
    audioElement.value.addEventListener('loadeddata', handleAudioLoadedData);
  }
};

// 切换播放/暂停的主函数
const togglePlayPause = () => {
  if (isLocked.value) return; // 如果按钮已锁定，直接返回
  isLocked.value = true; // 锁定按钮，防止重复点击

  if (isPlaying.value) {
    pauseAudio(); // 如果正在播放，则暂停
  } else {
    playAudio(props.text); // 如果未播放，则生成或播放���频
  }
};

// 播放音频的函数
const playAudio = (text) => {
  if (audioSrc.value && audioElement.value.src && isAudioReady.value) {
    // 如果音频已生成且已设置源且准备就绪，直接播放
    audioElement.value.play().then(() => {
      isPlaying.value = true;
    }).catch(error => {
      console.error("播放音频时出错:", error);
      useMessage().error('播放失败');
    }).finally(() => {
      isLocked.value = false;
    });
  } else {
    // 生成新的音频
    genTts(text).then((res) => {
      const audioBlob = base64ToBlob(res.data, 'audio/wav');
      const audioUrl = URL.createObjectURL(audioBlob);
      audioSrc.value = audioUrl; // 存储生成的音频 URL
      
      // 设置音频源并播放
      audioElement.value.src = audioUrl;
      audioElement.value.load();
      
      // 使用一次性事件监听器，避免重复触发
      const handleCanPlayThrough = () => {
        isAudioReady.value = true; // 标记音频已准备就绪
        audioElement.value.play().then(() => {
          isPlaying.value = true;
        }).catch(error => {
          console.error("播放音频时出错:", error);
          useMessage().error('播放失败');
        }).finally(() => {
          isLocked.value = false;
        });
        // 移除事件监听器，避免重复触发
        audioElement.value.removeEventListener('canplaythrough', handleCanPlayThrough);
      };
      
      // 添加一次性事件监听器
      audioElement.value.addEventListener('canplaythrough', handleCanPlayThrough);
    }).catch((error) => {
      if (typeof error === 'object' && error !== null && 'msg' in error) {
        useMessage().error(error.msg);
      } else {
        useMessage().error('音频生成失败');
      }
      isLocked.value = false;
    });
  }
};

// 暂停音频的函数
const pauseAudio = () => {
  if (audioElement.value && !audioElement.value.paused) {
    audioElement.value.pause(); // 暂停音频
    isPlaying.value = false; // 更新状态为暂停
    isLocked.value = false; // 释放锁
  }
};

// 将 base64 编码转换为 Blob 对象的辅助函数
function base64ToBlob(base64, fileType) {
  const byteCharacters = atob(base64); // 解码 base64 字符串
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i); // 将字符转换为字节
  }
  const byteArray = new Uint8Array(byteNumbers); // 创建字节数组
  return new Blob([byteArray], {type: fileType}); // 创建并返回 Blob 对象
}

// 清理音频资源
const cleanupAudio = () => {
  if (audioSrc.value) {
    URL.revokeObjectURL(audioSrc.value);
    audioSrc.value = null;
  }
  if (audioElement.value) {
    // 移除所有事件监听器
    audioElement.value.removeEventListener('ended', handleAudioEnded);
    audioElement.value.removeEventListener('play', handleAudioPlay);
    audioElement.value.removeEventListener('pause', handleAudioPause);
    audioElement.value.removeEventListener('error', handleAudioError);
    audioElement.value.removeEventListener('loadeddata', handleAudioLoadedData);
    
    // 停止播放并清理
    audioElement.value.pause();
    audioElement.value.src = '';
    audioElement.value.load();
  }
  isPlaying.value = false;
  isAudioReady.value = false;
  isLocked.value = false;
};

// 组件挂载时初始化事件监听器
onMounted(() => {
  initAudioEventListeners();
});

// 组件卸载时清理资源
onUnmounted(() => {
  cleanupAudio();
});
</script>
