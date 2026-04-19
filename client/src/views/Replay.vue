<template>
  <div class="replay-container">
    <el-container>
      <el-header class="header">
        <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
        <h2>直播回放</h2>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="18">
            <div class="video-player-container">
              <video
                ref="videoRef"
                class="video-player"
                :src="currentReplay?.video_url"
                controls
                autoplay
                @play="onPlay"
                @pause="onPause"
                @timeupdate="onTimeUpdate"
              ></video>
              
              <div class="video-info">
                <h3>{{ currentReplay?.title }}</h3>
                <div class="stats">
                  <div class="stat-item">
                    <el-icon><User /></el-icon>
                    <span>{{ currentReplay?.viewer_count || 0 }}</span>
                  </div>
                  <div class="stat-item">
                    <el-icon><Star /></el-icon>
                    <span>{{ currentReplay?.like_count || 0 }}</span>
                  </div>
                  <div class="stat-item">
                    <el-icon><Clock /></el-icon>
                    <span>{{ formatDuration(currentReplay?.duration) }}</span>
                  </div>
                </div>
              </div>

              <div class="video-controls">
                <el-button @click="toggleLike" :type="isLiked ? 'primary' : 'default'">
                  <el-icon><Star /></el-icon>
                  {{ isLiked ? '已点赞' : '点赞' }}
                </el-button>
                <el-button @click="shareReplay" :icon="Share">分享</el-button>
              </div>
            </div>

            <div class="comments-section">
              <div class="comments-header">
                <h3>评论 ({{ comments.length }})</h3>
                <el-button @click="showCommentDialog" :icon="Edit">发表评论</el-button>
              </div>
              
              <div class="comments-list">
                <div
                  v-for="comment in comments"
                  :key="comment.id"
                  class="comment-item"
                >
                  <el-avatar :src="comment.avatar" :size="40" />
                  <div class="comment-content">
                    <div class="comment-header">
                      <span class="username">{{ comment.username }}</span>
                      <span class="time">{{ formatTime(comment.created_at) }}</span>
                    </div>
                    <p class="comment-text">{{ comment.comment }}</p>
                  </div>
                </div>
                <el-empty v-if="comments.length === 0" description="暂无评论" :image-size="60" />
              </div>

              <div class="pagination">
                <el-pagination
                  v-model:current-page="currentPage"
                  :page-size="pageSize"
                  :total="totalComments"
                  layout="prev, pager, next"
                  @current-change="loadComments"
                />
              </div>
            </div>
          </el-col>

          <el-col :span="6">
            <el-card class="replay-list-card">
              <template #header>
                <span>回放列表</span>
              </template>
              <div class="replay-list">
                <div
                  v-for="replay in replays"
                  :key="replay.id"
                  class="replay-item"
                  @click="selectReplay(replay)"
                  :class="{ active: currentReplay?.id === replay.id }"
                >
                  <div class="replay-thumbnail">
                    <el-icon :size="30"><VideoPlay /></el-icon>
                    <div class="replay-info">
                      <div class="replay-title">{{ replay.title }}</div>
                      <div class="replay-meta">
                        <span>{{ formatTime(replay.created_at) }}</span>
                        <span>{{ replay.viewer_count || 0 }} 次观看</span>
                      </div>
                    </div>
                  </div>
                </div>
                <el-empty v-if="replays.length === 0" description="暂无回放" :image-size="60" />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>

    <el-dialog v-model="commentDialogVisible" title="发表评论" width="500px">
      <el-input
        v-model="newComment"
        type="textarea"
        :rows="4"
        placeholder="请输入评论内容..."
        maxlength="500"
        show-word-limit
      />
      <template #footer>
        <el-button @click="commentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitComment" :loading="submittingComment">
          发表
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="shareDialogVisible" title="分享回放" width="400px">
      <div class="share-content">
        <el-input
          v-model="shareUrl"
          readonly
        >
          <template #append>
            <el-button @click="copyShareUrl">复制</el-button>
          </template>
        </el-input>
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
  User, 
  Star, 
  Clock, 
  Edit, 
  Share, 
  VideoPlay 
} from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const videoRef = ref(null);
const roomId = ref(route.params.roomId);
const replayId = ref(route.params.id);
const currentReplay = ref(null);
const replays = ref([]);
const comments = ref([]);
const isLiked = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const totalComments = ref(0);

const commentDialogVisible = ref(false);
const newComment = ref('');
const submittingComment = ref(false);

const shareDialogVisible = ref(false);
const shareUrl = ref('');

const loadReplays = async () => {
  try {
    const response = await axios.get(`/api/replay/rooms/${roomId.value}/replays`, {
      params: { page: 1, limit: 20 }
    });

    if (response.data.code === 200) {
      replays.value = response.data.data;
      
      if (replayId.value) {
        const replay = replays.value.find(r => r.id === parseInt(replayId.value));
        if (replay) {
          selectReplay(replay);
        }
      } else if (replays.value.length > 0) {
        selectReplay(replays.value[0]);
      }
    }
  } catch (error) {
    ElMessage.error('加载回放列表失败');
  }
};

const loadComments = async (page = 1) => {
  if (!currentReplay.value) return;

  try {
    const response = await axios.get(`/api/replay/replays/${currentReplay.value.id}/comments`, {
      params: { page, limit: pageSize.value }
    });

    if (response.data.success) {
      comments.value = response.data.data;
      totalComments.value = response.data.total || comments.value.length;
    }
  } catch (error) {
    console.error('加载评论失败:', error);
  }
};

const selectReplay = async (replay) => {
  currentReplay.value = replay;
  replayId.value = replay.id;
  await loadComments(1);
  
  if (videoRef.value) {
    videoRef.value.load();
  }
};

const onPlay = () => {
  console.log('Video started playing');
};

const onPause = () => {
  console.log('Video paused');
};

const onTimeUpdate = () => {
  if (videoRef.value && currentReplay.value) {
    const currentTime = videoRef.value.currentTime;
    const duration = videoRef.value.duration;
    const progress = (currentTime / duration) * 100;
    console.log(`Video progress: ${progress.toFixed(2)}%`);
  }
};

const toggleLike = async () => {
  if (!userStore.token) {
    ElMessage.warning('请先登录');
    return;
  }

  try {
    const response = await axios.post(`/api/replay/replays/${currentReplay.value.id}/like`, {}, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      isLiked.value = !isLiked.value;
      ElMessage.success(isLiked.value ? '点赞成功' : '取消点赞');
    }
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const showCommentDialog = () => {
  if (!userStore.token) {
    ElMessage.warning('请先登录');
    return;
  }
  commentDialogVisible.value = true;
};

const submitComment = async () => {
  if (!newComment.value.trim()) {
    ElMessage.warning('请输入评论内容');
    return;
  }

  submittingComment.value = true;
  try {
    const response = await axios.post(`/api/replay/replays/${currentReplay.value.id}/comments`, {
      comment: newComment.value
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success('评论发表成功');
      newComment.value = '';
      commentDialogVisible.value = false;
      await loadComments(1);
    } else {
      ElMessage.error(response.data.message || '发表失败');
    }
  } catch (error) {
    ElMessage.error('发表失败，请重试');
  } finally {
    submittingComment.value = false;
  }
};

const shareReplay = () => {
  shareUrl.value = `${window.location.origin}/room/${roomId.value}/replay/${currentReplay.value.id}`;
  shareDialogVisible.value = true;
};

const copyShareUrl = () => {
  navigator.clipboard.writeText(shareUrl.value);
  ElMessage.success('已复制到剪贴板');
};

const formatDuration = (seconds) => {
  if (!seconds) return '0:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  
  if (diff < 60000) {
    return '刚刚';
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`;
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`;
  } else {
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
};

const goBack = () => {
  router.back();
};

onMounted(async () => {
  await loadReplays();
});
</script>

<style scoped>
.replay-container {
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
}

.video-player-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}

.video-player {
  width: 100%;
  height: 500px;
  background: #000;
}

.video-info {
  padding: 20px;
  background: #f9f9f9;
}

.video-info h3 {
  margin: 0 0 15px 0;
  font-size: 20px;
}

.stats {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #666;
}

.video-controls {
  display: flex;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid #eee;
}

.comments-section {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}

.comments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.comments-header h3 {
  margin: 0;
  font-size: 18px;
}

.comments-list {
  max-height: 500px;
  overflow-y: auto;
  padding: 15px 20px;
}

.comment-item {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.comment-content {
  flex: 1;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.username {
  font-weight: bold;
  color: #667eea;
}

.time {
  color: #999;
  font-size: 12px;
}

.comment-text {
  margin: 0;
  color: #333;
  line-height: 1.6;
}

.pagination {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.replay-list-card {
  position: sticky;
  top: 20px;
}

.replay-list {
  max-height: 600px;
  overflow-y: auto;
}

.replay-item {
  padding: 15px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  transition: all 0.3s;
}

.replay-item:hover {
  background: #f9f9f9;
}

.replay-item.active {
  background: #f0f0ff;
  border-left: 3px solid #667eea;
}

.replay-thumbnail {
  display: flex;
  align-items: center;
  gap: 15px;
}

.replay-info {
  flex: 1;
}

.replay-title {
  font-weight: bold;
  margin-bottom: 5px;
}

.replay-meta {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #999;
}

.share-content {
  padding: 20px 0;
}
</style>
