<template>
  <div class="analytics-container">
    <el-container>
      <el-header class="header">
        <h2>数据分析</h2>
        <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="4">
            <el-card class="filter-card">
              <template #header>
                <span>筛选</span>
              </template>
              <div class="filter-options">
                <div class="filter-item">
                  <label>日期范围</label>
                  <el-date-picker
                    v-model="dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    @change="loadAnalytics"
                  />
                </div>
                <div class="filter-item">
                  <label>数据类型</label>
                  <el-select v-model="selectedType" placeholder="选择类型" @change="loadAnalytics">
                    <el-option label="全部" value="" />
                    <el-option label="观看人数" value="viewer" />
                    <el-option label="礼物" value="gift" />
                    <el-option label="评论" value="comment" />
                    <el-option label="分享" value="share" />
                    <el-option label="关注" value="follow" />
                  </el-select>
                </div>
                <div class="filter-item">
                  <label>统计周期</label>
                  <el-radio-group v-model="period" @change="loadAnalytics">
                    <el-radio-button label="daily">日</el-radio-button>
                    <el-radio-button label="weekly">周</el-radio-button>
                    <el-radio-button label="monthly">月</el-radio-button>
                  </el-radio-group>
                </div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="20">
            <el-card class="summary-card">
              <template #header>
                <span>数据概览</span>
              </template>
              <el-row :gutter="20">
                <el-col :span="6">
                  <div class="stat-item">
                    <div class="stat-icon viewer">
                      <el-icon :size="32"><View /></el-icon>
                    </div>
                    <div class="stat-content">
                      <div class="stat-value">{{ summary.viewer?.total_count || 0 }}</div>
                      <div class="stat-label">总观看人数</div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="6">
                  <div class="stat-item">
                    <div class="stat-icon gift">
                      <el-icon :size="32"><Present /></el-icon>
                    </div>
                    <div class="stat-content">
                      <div class="stat-value">{{ summary.gift?.total_count || 0 }}</div>
                      <div class="stat-label">礼物数量</div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="6">
                  <div class="stat-item">
                    <div class="stat-icon comment">
                      <el-icon :size="32"><ChatDotRound /></el-icon>
                    </div>
                    <div class="stat-content">
                      <div class="stat-value">{{ summary.comment?.total_count || 0 }}</div>
                      <div class="stat-label">评论数量</div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="6">
                  <div class="stat-item">
                    <div class="stat-icon income">
                      <el-icon :size="32"><Money /></el-icon>
                    </div>
                    <div class="stat-content">
                      <div class="stat-value">¥{{ summary.gift?.total_amount || 0 }}</div>
                      <div class="stat-label">礼物收益</div>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-card>

            <el-card class="trends-card">
              <template #header>
                <span>趋势分析</span>
              </template>
              <div class="trends-chart">
                <div v-if="trends.length === 0" class="no-data">
                  暂无数据
                </div>
                <div v-else class="trends-list">
                  <div
                    v-for="trend in trends"
                    :key="trend.date"
                    class="trend-item"
                  >
                    <div class="trend-date">{{ formatDate(trend.date) }}</div>
                    <div class="trend-stats">
                      <div class="trend-stat">
                        <span class="label">观看:</span>
                        <span class="value">{{ trend.viewers || 0 }}</span>
                      </div>
                      <div class="trend-stat">
                        <span class="label">礼物:</span>
                        <span class="value">{{ trend.gifts || 0 }}</span>
                      </div>
                      <div class="trend-stat">
                        <span class="label">评论:</span>
                        <span class="value">{{ trend.comments || 0 }}</span>
                      </div>
                      <div class="trend-stat">
                        <span class="label">分享:</span>
                        <span class="value">{{ trend.shares || 0 }}</span>
                      </div>
                      <div class="trend-stat">
                        <span class="label">关注:</span>
                        <span class="value">{{ trend.follows || 0 }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </el-card>

            <el-card class="distribution-card">
              <template #header>
                <span>时段分布</span>
              </template>
              <div class="distribution-chart">
                <div v-if="distribution.length === 0" class="no-data">
                  暂无数据
                </div>
                <div v-else class="distribution-list">
                  <div
                    v-for="item in distribution"
                    :key="item.hour"
                    class="distribution-item"
                  >
                    <div class="hour-label">{{ item.hour }}:00</div>
                    <div class="hour-bar">
                      <div
                        class="bar-fill"
                        :style="{ width: `${(item.viewers / maxViewers) * 100}%` }"
                      ></div>
                    </div>
                    <div class="hour-value">{{ item.viewers }}</div>
                  </div>
                </div>
              </div>
            </el-card>

            <el-card class="demographics-card">
              <template #header>
                <span>用户画像</span>
              </template>
              <div class="demographics-content">
                <el-row :gutter="20">
                  <el-col :span="6">
                    <div class="demo-item">
                      <div class="demo-label">总观看者</div>
                      <div class="demo-value">{{ demographics.total_viewers || 0 }}</div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="demo-item">
                      <div class="demo-label">送礼用户</div>
                      <div class="demo-value">{{ demographics.total_gifters || 0 }}</div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="demo-item">
                      <div class="demo-label">评论用户</div>
                      <div class="demo-value">{{ demographics.total_commenters || 0 }}</div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="demo-item">
                      <div class="demo-label">关注用户</div>
                      <div class="demo-value">{{ demographics.total_followers || 0 }}</div>
                    </div>
                  </el-col>
                </el-row>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { 
  ArrowLeft, 
  View, 
  Present, 
  ChatDotRound, 
  Money 
} from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const roomId = ref(route.params.roomId);
const dateRange = ref([]);
const selectedType = ref('');
const period = ref('daily');
const summary = ref({});
const trends = ref([]);
const distribution = ref([]);
const demographics = ref({});

const maxViewers = computed(() => {
  if (distribution.value.length === 0) return 1;
  return Math.max(...distribution.value.map(d => d.viewers));
});

const loadAnalytics = async () => {
  if (!roomId.value) return;

  try {
    const [startDate, endDate] = dateRange.value || [];
    const params = {};
    
    if (startDate) {
      params.startDate = startDate.toISOString().split('T')[0];
    }
    
    if (endDate) {
      params.endDate = endDate.toISOString().split('T')[0];
    }
    
    if (selectedType.value) {
      params.type = selectedType.value;
    }

    const [summaryRes, trendsRes, distributionRes, demographicsRes] = await Promise.all([
      axios.get(`/api/analytics/rooms/${roomId.value}/summary`, { params }),
      axios.get(`/api/analytics/rooms/${roomId.value}/trends`, { params: { days: period.value === 'daily' ? 7 : period.value === 'weekly' ? 30 : 90 } }),
      axios.get(`/api/analytics/rooms/${roomId.value}/hourly`, { params: { date: new Date().toISOString().split('T')[0] } }),
      axios.get(`/api/analytics/rooms/${roomId.value}/demographics`, { params })
    ]);

    if (summaryRes.data.success) {
      summary.value = summaryRes.data.data.reduce((acc, item) => {
        acc[item.type] = item;
        return acc;
      }, {});
    }

    if (trendsRes.data.success) {
      trends.value = trendsRes.data.data;
    }

    if (distributionRes.data.success) {
      distribution.value = distributionRes.data.data;
    }

    if (demographicsRes.data.success) {
      demographics.value = demographicsRes.data.data;
    }
  } catch (error) {
    console.error('加载分析数据失败:', error);
    ElMessage.error('加载失败，请重试');
  }
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit'
  });
};

const goBack = () => {
  router.back();
};

onMounted(() => {
  loadAnalytics();
});
</script>

<style scoped>
.analytics-container {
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

.summary-card,
.trends-card,
.distribution-card,
.demographics-card {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon.viewer {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.gift {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.comment {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.income {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.trends-chart,
.distribution-chart {
  min-height: 300px;
}

.no-data {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
  font-size: 14px;
}

.trends-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.trend-item {
  display: flex;
  gap: 20px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
  align-items: center;
}

.trend-date {
  min-width: 80px;
  font-weight: bold;
  color: #667eea;
}

.trend-stats {
  flex: 1;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.trend-stat {
  display: flex;
  gap: 5px;
  font-size: 14px;
}

.trend-stat .label {
  color: #999;
}

.trend-stat .value {
  font-weight: bold;
  color: #333;
}

.distribution-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px 0;
}

.hour-label {
  min-width: 50px;
  font-size: 14px;
  color: #666;
}

.hour-bar {
  flex: 1;
  height: 30px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s;
}

.hour-value {
  min-width: 60px;
  text-align: right;
  font-weight: bold;
  color: #667eea;
}

.demographics-content {
  padding: 20px 0;
}

.demo-item {
  text-align: center;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
}

.demo-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.demo-value {
  font-size: 32px;
  font-weight: bold;
  color: #667eea;
}
</style>
