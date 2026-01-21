<template>
  <div class="recommendation-container">
    <el-container>
      <el-header class="header">
        <h2>发现</h2>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="4">
            <el-card class="filter-card">
              <template #header>
                <span>筛选</span>
              </template>
              <div class="filter-options">
                <el-radio-group v-model="recommendationType" @change="loadRecommendations">
                  <el-radio-button label="all">全部</el-radio-button>
                  <el-radio-button label="personalized">个性化</el-radio-button>
                  <el-radio-button label="following">关注</el-radio-button>
                  <el-radio-button label="popular">热门</el-radio-button>
                  <el-radio-button label="new">最新</el-radio-button>
                  <el-radio-button label="trending">趋势</el-radio-button>
                </el-radio-group>
              </div>

              <div class="category-filter" v-if="recommendationType === 'category'">
                <el-select v-model="selectedCategory" placeholder="选择分类" @change="loadRecommendations">
                  <el-option
                    v-for="category in categories"
                    :key="category.category"
                    :label="category.category"
                    :value="category.category"
                  />
                </el-select>
              </div>
            </el-card>
          </el-col>

          <el-col :span="20">
            <div class="rooms-grid">
              <el-card
                v-for="room in recommendations"
                :key="room.id"
                class="room-card"
                :body-style="{ padding: '0' }"
                @click="goToRoom(room.id)"
              >
                <div class="room-cover">
                  <img v-if="room.cover" :src="room.cover" :alt="room.title" />
                  <div v-else class="no-cover">暂无封面</div>
                  <div class="room-overlay">
                    <el-tag type="danger" size="small">直播中</el-tag>
                  </div>
                </div>
                <div class="room-info">
                  <div class="room-header">
                    <div class="room-title">{{ room.title }}</div>
                    <el-button
                      v-if="room.is_following"
                      type="primary"
                      size="small"
                      @click.stop="handleFollow(room)"
                    >
                      已关注
                    </el-button>
                    <el-button
                      v-else
                      type="primary"
                      size="small"
                      @click.stop="handleFollow(room)"
                      :loading="following"
                    >
                      关注
                    </el-button>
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
                  <div class="room-stats">
                    <div class="stat-item">
                      <span>总观看:</span>
                      <span>{{ room.total_views || 0 }}</span>
                    </div>
                    <div class="stat-item">
                      <span>礼物收益:</span>
                      <span>{{ room.gift_income || 0 }} 金币</span>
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
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, View, Star } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const userStore = useUserStore();

const recommendationType = ref('all');
const selectedCategory = ref('');
const recommendations = ref([]);
const categories = ref([]);
const following = ref(false);

const loadRecommendations = async () => {
  try {
    const params = {
      type: recommendationType.value,
      limit: 20
    };

    if (recommendationType.value === 'category' && selectedCategory.value) {
      params.category = selectedCategory.value;
    }

    const response = await axios.get('/api/recommendation/', { params });

    if (response.data.success) {
      recommendations.value = response.data.data;
    }
  } catch (error) {
    console.error('加载推荐失败:', error);
  }
};

const loadCategories = async () => {
  try {
    const response = await axios.get('/api/recommendation/categories');

    if (response.data.success) {
      categories.value = response.data.data;
    }
  } catch (error) {
    console.error('加载分类失败:', error);
  }
};

const handleFollow = async (room) => {
  if (!userStore.token) {
    ElMessage.warning('请先登录');
    return;
  }

  following.value = true;
  try {
    const response = await axios.post(`/api/room/${room.id}/follow`, {}, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      room.is_following = true;
      ElMessage.success('关注成功');
    } else {
      ElMessage.error(response.data.message || '关注失败');
    }
  } catch (error) {
    ElMessage.error('关注失败，请重试');
  } finally {
    following.value = false;
  }
};

const goToRoom = (roomId) => {
  router.push(`/room/${roomId}`);
};

onMounted(() => {
  loadRecommendations();
  loadCategories();
});
</script>

<style scoped>
.recommendation-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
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
  margin-bottom: 20px;
}

.filter-options .el-radio-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-options .el-radio-button {
  width: 100%;
  text-align: left;
}

.category-filter {
  margin-top: 20px;
}

.rooms-grid {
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

.room-overlay {
  position: absolute;
  top: 10px;
  left: 10px;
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
  margin-right: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.room-stats {
  display: flex;
  gap: 15px;
  padding-top: 10px;
  border-top: 1px solid #eee;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  color: #999;
}

.stat-item span:last-child {
  font-weight: bold;
  color: #667eea;
}
</style>
