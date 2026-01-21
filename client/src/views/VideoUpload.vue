<template>
  <div class="upload-container">
    <el-container>
      <el-header class="header">
        <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
        <h2>上传视频</h2>
      </el-header>

      <el-main class="main-content">
        <el-card class="upload-card">
          <div class="upload-area" @click="selectVideo" @dragover.prevent @drop.prevent="handleDrop">
            <el-upload
              ref="uploadRef"
              class="upload-component"
              :auto-upload="false"
              :show-file-list="false"
              accept="video/mp4,video/webm,video/ogg,video/mov,video/avi"
              :on-change="handleFileChange"
              :before-upload="beforeUpload"
              drag
            >
              <div class="upload-placeholder">
                <el-icon class="upload-icon" :size="60"><UploadFilled /></el-icon>
                <div class="upload-text">
                  <p>点击或拖拽视频到此处上传</p>
                  <p class="upload-tip">支持 MP4、WebM、OGG、MOV、AVI 格式，最大 500MB</p>
                </div>
              </div>
            </el-upload>
          </div>

          <div v-if="selectedFile" class="file-info">
            <el-icon :size="24"><VideoCamera /></el-icon>
            <div class="file-details">
              <div class="file-name">{{ selectedFile.name }}</div>
              <div class="file-size">{{ formatFileSize(selectedFile.size) }}</div>
            </div>
            <el-button type="danger" :icon="Delete" circle @click="removeFile" />
          </div>

          <div v-if="uploadProgress > 0" class="progress-container">
            <el-progress :percentage="uploadProgress" :status="uploadStatus" />
            <div class="progress-text">{{ uploadProgress }}%</div>
          </div>

          <div v-if="videoPreview" class="video-preview">
            <video
              ref="videoPreviewRef"
              :src="videoPreview"
              controls
              class="preview-video"
            ></video>
            <div class="video-info">
              <div class="info-item">
                <span class="label">时长:</span>
                <span class="value">{{ videoDuration }}</span>
              </div>
              <div class="info-item">
                <span class="label">分辨率:</span>
                <span class="value">{{ videoResolution }}</span>
              </div>
            </div>
          </div>

          <div class="upload-actions">
            <el-button
              type="primary"
              :loading="uploading"
              :disabled="!selectedFile"
              @click="uploadVideo"
              size="large"
            >
              {{ uploading ? '上传中...' : '开始上传' }}
            </el-button>
            <el-button @click="goBack" size="large">取消</el-button>
          </div>
        </el-card>

        <el-card v-if="uploadedVideos.length > 0" class="videos-list-card">
          <template #header>
            <span>已上传的视频</span>
          </template>
          <div class="videos-list">
            <div
              v-for="video in uploadedVideos"
              :key="video.id"
              class="video-item"
            >
              <div class="video-thumbnail" @click="playVideo(video)">
                <el-icon :size="40"><VideoPlay /></el-icon>
                <div class="video-title">{{ video.title }}</div>
              </div>
              <div class="video-actions">
                <el-button
                  type="primary"
                  size="small"
                  @click="playVideo(video)"
                >
                  播放
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="deleteVideo(video)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-main>
    </el-container>

    <el-dialog v-model="playDialogVisible" title="视频播放" width="800px" fullscreen>
      <div class="video-player-container">
        <video
          ref="playerRef"
          :src="currentVideoUrl"
          controls
          autoplay
          class="player-video"
        ></video>
        <div class="player-controls">
          <div class="control-item">
            <el-icon @click="toggleFullscreen"><FullScreen /></el-icon>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  ArrowLeft, 
  UploadFilled, 
  VideoCamera, 
  Delete, 
  VideoPlay,
  FullScreen
} from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const uploadRef = ref(null);
const videoPreviewRef = ref(null);
const playerRef = ref(null);

const selectedFile = ref(null);
const videoPreview = ref('');
const uploading = ref(false);
const uploadProgress = ref(0);
const uploadStatus = ref('success');
const videoDuration = ref('');
const videoResolution = ref('');

const uploadedVideos = ref([]);
const playDialogVisible = ref(false);
const currentVideoUrl = ref('');

const roomId = ref(route.params.id);

const selectVideo = () => {
  uploadRef.value.$el.querySelector('input[type="file"]').click();
};

const handleFileChange = (file) => {
  if (!file.raw) return;
  
  const maxSize = 500 * 1024 * 1024;
  if (file.raw.size > maxSize) {
    ElMessage.error('视频大小不能超过 500MB');
    return;
  }

  selectedFile.value = file.raw;
  createVideoPreview(file.raw);
};

const beforeUpload = (file) => {
  const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/mov', 'video/avi'];
  const isAllowed = allowedTypes.includes(file.type);
  
  if (!isAllowed) {
    ElMessage.error('只支持 MP4、WebM、OGG、MOV、AVI 格式的视频');
  }
  
  return isAllowed;
};

const handleDrop = (e) => {
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleFileChange({ raw: files[0] });
  }
};

const createVideoPreview = (file) => {
  const url = URL.createObjectURL(file);
  videoPreview.value = url;

  const video = document.createElement('video');
  video.src = url;
  
  video.onloadedmetadata = () => {
    const duration = video.duration;
    const width = video.videoWidth;
    const height = video.videoHeight;
    
    videoDuration.value = formatDuration(duration);
    videoResolution.value = `${width}x${height}`;
  };
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const removeFile = () => {
  selectedFile.value = null;
  videoPreview.value = '';
  videoDuration.value = '';
  videoResolution.value = '';
};

const uploadVideo = async () => {
  if (!selectedFile.value) {
    ElMessage.warning('请选择视频文件');
    return;
  }

  uploading.value = true;
  uploadProgress.value = 0;
  uploadStatus.value = 'success';

  const formData = new FormData();
  formData.append('video', selectedFile.value);

  try {
    const response = await axios.post(
      `/api/video/rooms/${roomId.value}/upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${userStore.token}`
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          uploadProgress.value = percentCompleted;
        }
      }
    );

    if (response.data.code === 200) {
      ElMessage.success('视频上传成功');
      await loadUploadedVideos();
      removeFile();
    } else {
      ElMessage.error(response.data.message || '上传失败');
      uploadStatus.value = 'exception';
    }
  } catch (error) {
    console.error('上传失败:', error);
    ElMessage.error('上传失败，请重试');
    uploadStatus.value = 'exception';
  } finally {
    uploading.value = false;
  }
};

const loadUploadedVideos = async () => {
  try {
    const response = await axios.get(`/api/room/${roomId.value}`);
    
    if (response.data.code === 200 && response.data.data.stream_url) {
      uploadedVideos.value = [{
        id: roomId.value,
        title: response.data.data.title,
        url: response.data.data.stream_url
      }];
    }
  } catch (error) {
    console.error('加载视频列表失败:', error);
  }
};

const playVideo = (video) => {
  currentVideoUrl.value = `http://localhost:3000${video.url}`;
  playDialogVisible.value = true;
};

const deleteVideo = async (video) => {
  try {
    await ElMessageBox.confirm('确定要删除这个视频吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    const response = await axios.delete(`/api/video/rooms/${video.id}/video`, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.code === 200) {
      ElMessage.success('删除成功');
      await loadUploadedVideos();
    } else {
      ElMessage.error(response.data.message || '删除失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
      ElMessage.error('删除失败，请重试');
    }
  }
};

const toggleFullscreen = () => {
  if (playerRef.value) {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      playerRef.value.requestFullscreen();
    }
  }
};

const goBack = () => {
  router.back();
};

onMounted(async () => {
  await loadUploadedVideos();
});
</script>

<style scoped>
.upload-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  display: flex;
  align-items: center;
  gap: 20px;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
}

.header h2 {
  margin: 0;
  font-size: 20px;
}

.main-content {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.upload-card {
  margin-bottom: 20px;
}

.upload-area {
  min-height: 300px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.upload-area:hover {
  border-color: #667eea;
  background: #f0f0ff;
}

.upload-component {
  width: 100%;
  height: 100%;
}

.upload-placeholder {
  text-align: center;
  padding: 40px;
}

.upload-icon {
  color: #667eea;
  margin-bottom: 20px;
}

.upload-text p {
  margin: 5px 0;
}

.upload-tip {
  color: #999;
  font-size: 14px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
  margin-top: 20px;
}

.file-details {
  flex: 1;
}

.file-name {
  font-weight: bold;
  margin-bottom: 5px;
}

.file-size {
  color: #666;
  font-size: 14px;
}

.progress-container {
  margin-top: 20px;
  position: relative;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-weight: bold;
  color: #667eea;
}

.video-preview {
  margin-top: 20px;
  border-radius: 8px;
  overflow: hidden;
}

.preview-video {
  width: 100%;
  max-height: 400px;
  background: #000;
}

.video-info {
  display: flex;
  gap: 30px;
  padding: 15px;
  background: #f9f9f9;
}

.info-item {
  display: flex;
  gap: 10px;
}

.info-item .label {
  color: #666;
  font-weight: bold;
}

.info-item .value {
  color: #333;
}

.upload-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  justify-content: center;
}

.videos-list-card {
  margin-top: 20px;
}

.videos-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.video-item {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.video-thumbnail {
  padding: 20px;
  background: #f9f9f9;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
}

.video-thumbnail:hover {
  background: #f0f0ff;
}

.video-title {
  font-weight: bold;
  text-align: center;
}

.video-actions {
  padding: 15px;
  display: flex;
  gap: 10px;
  justify-content: center;
}

.video-player-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000;
}

.player-video {
  width: 100%;
  height: 100%;
  max-height: 80vh;
}

.player-controls {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
}

.control-item {
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.control-item:hover {
  background: rgba(102, 126, 234, 0.8);
}
</style>
