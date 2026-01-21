<template>
  <div class="ai-recommendation-container">
    <el-container>
      <el-header class="header">
        <h2>AI智能推荐</h2>
        <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="4">
            <el-card class="filter-card">
              <template #header>
                <span>推荐设置</span>
              </template>
              <div class="filter-options">
                <div class="filter-item">
                  <label>推荐算法</label>
                  <el-select v-model="algorithmType" @change="loadRecommendations">
                    <el-option label="混合推荐" value="hybrid" />
                    <el-option label="协同过滤" value="collaborative" />
                    <el-option label="内容推荐" value="content" />
                    <el-option label="社交推荐" value="social" />
                  </el-select>
                </div>
                <div class="filter-item">
                  <label>推荐数量</label>
                  <el-slider v-model="limit" :min="10" :max="50" :step="5" @change="loadRecommendations" />
                </div>
                <div class="filter-item">
                  <el-button type="primary" @click="trainModel" :loading="training">
                    训练模型
                  </el-button>
                </div>
              </div>

              <el-divider>我的兴趣</el-divider>
              <div class="interests-list">
                <el-tag
                  v-for="interest in userInterests"
                  :key="interest.category"
                  type="info"
                  size="small"
                >
                  {{ interest.category }} ({{ interest.interaction_count }})
                </el-tag>
                <el-empty v-if="userInterests.length === 0" description="暂无兴趣数据" :image-size="40" />
              </div>
            </el-card>
          </el-col>

          <el-col :span="20">
            <div class="recommendations-grid">
              <el-card
                v-for="room in recommendations"
                :key="room.id"
                class="room-card"
                :body-style="{ padding: '0' }"
              >
                <div class="room-cover" @click="goToRoom(room.id)">
                  <img v-if="room.cover" :src="room.cover" :alt="room.title" />
                  <div v-else class="no-cover">暂无封面</div>
                  <div class="ai-badge">
                    <el-tag type="success" size="small">AI推荐</el-tag>
                    <span class="ai-score">{{ room.ai_score?.toFixed(2) || 0 }}</span>
                  </div>
                </div>
                <div class="room-info">
                  <div class="room-header">
                    <div class="room-title">{{ room.title }}</div>
                    <div class="room-actions">
                      <el-button
                        size="small"
                        @click.stop="submitFeedback(room)"
                        :icon="Star"
                      >
                        评分
                      </el-button>
                    </div>
                  </div>
                  <div class="room-meta">
                    <div class="meta-item">
                      <el-icon><User /></el-icon>
                      <span>{{ room.host_nickname || room.host_username }}</span>
                    </div>
                    <div class="meta-item">
                      <el-icon><View /></el-icon>
                      <span>{{ room.viewer_count || 0 }} 观看</span>
                    </div>
                    <div class="meta-item">
                      <el-icon><Star /></el-icon>
                      <span>{{ room.like_count || 0 }} 点赞</span>
                    </div>
                  </div>
                </div>
              </el-card>
              <el-empty v-if="recommendations.length === 0" description="暂无推荐" :image-size="100" />
            </div>
          </el-col>
        </el-row>
      </el-main>
    </el-container>

    <el-dialog v-model="feedbackDialogVisible" title="推荐反馈" width="400px">
      <el-form :model="feedbackForm" label-width="80px">
        <el-form-item label="评分">
          <el-rate v-model="feedbackForm.rating" :max="5" />
        </el-form-item>
        <el-form-item label="是否点击">
          <el-switch v-model="feedbackForm.clicked" />
        </el-form-item>
        <el-form-item label="是否观看">
          <el-switch v-model="feedbackForm.watched" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="feedbackDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitFeedback" :loading="submitting">
          提交
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft, User, View, Star } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const userStore = useUserStore();

const algorithmType = ref('hybrid');
const limit = ref(20);
const recommendations = ref([]);
const userInterests = ref([]);
const training = ref(false);
const feedbackDialogVisible = ref(false);
const submitting = ref(false);
const selectedRoom = ref(null);

const feedbackForm = ref({
  rating: 5,
  clicked: false,
  watched: false
});

const loadRecommendations = async () => {
  try {
    const response = await axios.get('/api/ai-recommendation/', {
      params: {
        type: algorithmType.value,
        limit: limit.value
      },
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      recommendations.value = response.data.data;
    }
  } catch (error) {
    console.error('加载推荐失败:', error);
    ElMessage.error('加载推荐失败');
  }
};

const loadUserInterests = async () => {
  try {
    const response = await axios.get('/api/ai-recommendation/interests', {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      userInterests.value = response.data.data;
    }
  } catch (error) {
    console.error('加载兴趣失败:', error);
  }
};

const trainModel = async () => {
  training.value = true;
  try {
    const response = await axios.post('/api/ai-recommendation/train', {}, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success(`模型训练完成，使用 ${response.data.data.trainingSamples} 个样本`);
      await loadRecommendations();
    }
  } catch (error) {
    console.error('训练模型失败:', error);
    ElMessage.error('训练模型失败');
  } finally {
    training.value = false;
  }
};

const submitFeedback = async () => {
  if (!selectedRoom.value) return;

  submitting.value = true;
  try {
    const response = await axios.post('/api/ai-recommendation/feedback', {
      roomId: selectedRoom.value.id,
      ...feedbackForm.value
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success('反馈提交成功');
      feedbackDialogVisible.value = false;
      feedbackForm.value = {
        rating: 5,
        clicked: false,
        watched: false
      };
    }
  } catch (error) {
    console.error('提交反馈失败:', error);
    ElMessage.error('提交反馈失败');
  } finally {
    submitting.value = false;
  }
};

const goToRoom = (roomId) => {
  router.push(`/room/${roomId}`);
};

const goBack = () => {
  router.back();
};

onMounted(() => {
  loadRecommendations();
  loadUserInterests();
});
</script>

<style scoped>
.ai-recommendation-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
}

.header h2 {
  margin: 0;
  font-size: 24px;
}

.main-content {
  padding: 20px;
}

.filter-card {
  position: sticky;
  top: 20px;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-item label {
  font-weight: bold;
  color: #333;
}

.interests-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.recommendations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.room-card {
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
}

.room-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.room-cover {
  position: relative;
  height: 180px;
  background: #f5f5f5;
  overflow: hidden;
}

.room-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  font-size: 14px;
}

.ai-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ai-score {
  font-size: 12px;
  color: #67C23A;
  font-weight: bold;
}

.room-info {
  padding: 15px;
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.room-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.room-actions {
  display: flex;
  gap: 10px;
}

.room-meta {
  display: flex;
  gap: 15px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #666;
}
</style>
