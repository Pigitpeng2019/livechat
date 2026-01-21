<template>
  <div class="home-container">
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <div class="logo">
            <span class="logo-icon">🎬</span>
            <h1>LiveChat</h1>
          </div>
        </div>
        <div class="header-right">
          <el-button type="primary" class="create-btn" @click="handleCreateRoom">
            <el-icon><Plus /></el-icon>
            创建直播间
          </el-button>
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-avatar :src="userStore.user?.avatar" :size="40" />
              <span class="username">{{ userStore.user?.nickname }}</span>
              <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="24">
          <el-col :span="5">
            <div class="category-card">
              <div class="category-header">
                <el-icon><Menu /></el-icon>
                <span>直播分类</span>
              </div>
              <div class="category-list">
                <div 
                  v-for="category in categories" 
                  :key="category.name"
                  class="category-item"
                  :class="{ active: selectedCategory === category.name }"
                  @click="selectCategory(category.name)"
                >
                  <span class="category-icon">{{ category.icon }}</span>
                  <span class="category-name">{{ category.name || '全部' }}</span>
                  <el-icon v-if="selectedCategory === category.name" class="check-icon"><Check /></el-icon>
                </div>
              </div>
            </div>
          </el-col>

          <el-col :span="19">
            <div class="room-card">
              <div class="room-header">
                <div class="room-title">
                  <el-icon><VideoCamera /></el-icon>
                  <span>{{ selectedCategory || '全部' }}直播</span>
                  <span class="room-count">({{ total }})</span>
                </div>
                <div class="search-box">
                  <el-input
                    v-model="searchKeyword"
                    placeholder="搜索直播间..."
                    prefix-icon="Search"
                    class="search-input"
                    @keyup.enter="handleSearch"
                  >
                    <template #append>
                      <el-button @click="handleSearch">
                        <el-icon><Search /></el-icon>
                      </el-button>
                    </template>
                  </el-input>
                </div>
              </div>

              <div class="room-list" v-loading="loading">
                <div 
                  v-for="room in rooms" 
                  :key="room.id"
                  class="room-item"
                  @click="enterRoom(room.id)"
                >
                  <div class="room-cover">
                    <img :src="room.cover || 'https://via.placeholder.com/300x200'" alt="cover" />
                    <div class="room-overlay">
                      <div class="room-status" :class="room.status">
                        <span class="status-dot"></span>
                        {{ room.status === 'live' ? '直播中' : '已结束' }}
                      </div>
                      <div class="room-viewers">
                        <el-icon><User /></el-icon>
                        <span>{{ room.viewer_count }}</span>
                      </div>
                      <div class="room-category">
                        <el-icon><Collection /></el-icon>
                        <span>{{ room.category }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="room-info">
                    <h3 class="room-title-text">{{ room.title }}</h3>
                    <div class="room-host">
                      <el-avatar :src="room.host?.avatar" :size="32" />
                      <div class="host-info">
                        <span class="host-name">{{ room.host?.nickname }}</span>
                        <span class="host-time">{{ formatTime(room.created_at) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <el-empty v-if="rooms.length === 0" description="暂无直播间" />
              </div>

              <div class="pagination-wrapper" v-if="total > 0">
                <el-pagination
                  class="pagination"
                  :current-page="page"
                  :page-size="limit"
                  :total="total"
                  :background="true"
                  layout="prev, pager, next"
                  @current-change="handlePageChange"
                />
              </div>
            </div>
          </el-col>
        </el-row>
      </el-main>
    </el-container>

    <el-dialog v-model="createRoomVisible" title="创建直播间" width="500px" class="create-dialog">
      <el-form :model="roomForm" :rules="roomRules" ref="roomFormRef" label-width="100px">
        <el-form-item label="直播标题" prop="title">
          <el-input v-model="roomForm.title" placeholder="请输入直播标题" />
        </el-form-item>
        <el-form-item label="直播封面" prop="cover">
          <el-input v-model="roomForm.cover" placeholder="请输入封面图片URL" />
        </el-form-item>
        <el-form-item label="直播分类" prop="category">
          <el-select v-model="roomForm.category" placeholder="请选择分类">
            <el-option
              v-for="category in categories"
              :key="category.name"
              :label="category.name"
              :value="category.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="私密直播">
          <el-switch v-model="roomForm.is_private" />
        </el-form-item>
        <el-form-item v-if="roomForm.is_private" label="直播密码" prop="password">
          <el-input v-model="roomForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createRoomVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateRoomSubmit" :loading="createLoading">
          创建
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { User, Plus, ArrowDown, Menu, VideoCamera, Search, Check, Collection, SwitchButton } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const createLoading = ref(false);
const createRoomVisible = ref(false);
const rooms = ref([]);
const page = ref(1);
const limit = ref(12);
const total = ref(0);
const searchKeyword = ref('');
const selectedCategory = ref('');

const categories = ref([
  { name: '', icon: '🎯' },
  { name: '游戏', icon: '🎮' },
  { name: '聊天', icon: '💬' },
  { name: '音乐', icon: '🎵' },
  { name: '舞蹈', icon: '💃' }
]);

const roomFormRef = ref(null);
const roomForm = reactive({
  title: '',
  cover: '',
  category: '',
  is_private: false,
  password: ''
});

const roomRules = {
  title: [
    { required: true, message: '请输入直播标题', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择直播分类', trigger: 'change' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
};

const formatTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString();
};

const loadRooms = async () => {
  loading.value = true;
  try {
    const params = {
      page: page.value,
      limit: limit.value
    };
    
    if (selectedCategory.value) {
      params.category = selectedCategory.value;
    }
    
    const response = await axios.get('/api/room/list', { params });
    
    if (response.data.code === 200) {
      rooms.value = response.data.data.list;
      total.value = response.data.data.list.length;
    }
  } catch (error) {
    ElMessage.error('加载直播间失败');
  } finally {
    loading.value = false;
  }
};

const selectCategory = (category) => {
  selectedCategory.value = category;
  page.value = 1;
  loadRooms();
};

const handleSearch = async () => {
  if (!searchKeyword.value) {
    loadRooms();
    return;
  }
  
  loading.value = true;
  try {
    const response = await axios.get('/api/room/search', {
      params: {
        keyword: searchKeyword.value,
        page: page.value,
        limit: limit.value
      }
    });
    
    if (response.data.code === 200) {
      rooms.value = response.data.data.list;
      total.value = response.data.data.list.length;
    }
  } catch (error) {
    ElMessage.error('搜索失败');
  } finally {
    loading.value = false;
  }
};

const handlePageChange = (newPage) => {
  page.value = newPage;
  loadRooms();
};

const handleCreateRoom = () => {
  createRoomVisible.value = true;
};

const handleCreateRoomSubmit = async () => {
  if (!roomFormRef.value) return;
  
  await roomFormRef.value.validate(async (valid) => {
    if (valid) {
      createLoading.value = true;
      try {
        const response = await axios.post('/api/room/create', roomForm, {
          headers: {
            Authorization: `Bearer ${userStore.token}`
          }
        });
        
        if (response.data.code === 200) {
          ElMessage.success('创建成功');
          createRoomVisible.value = false;
          router.push(`/room/${response.data.data.id}`);
        } else {
          ElMessage.error(response.data.message);
        }
      } catch (error) {
        ElMessage.error('创建失败');
      } finally {
        createLoading.value = false;
      }
    }
  });
};

const enterRoom = (roomId) => {
  router.push(`/room/${roomId}`);
};

const handleCommand = async (command) => {
  if (command === 'profile') {
    router.push('/profile');
  } else if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      });
      
      userStore.logout();
      router.push('/login');
      ElMessage.success('已退出登录');
    } catch (error) {
      
    }
  }
};

onMounted(() => {
  loadRooms();
});
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 0 30px;
}

.header-left .logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 32px;
}

.header-left h1 {
  margin: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 24px;
  font-weight: 700;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.create-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  padding: 12px 24px;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s;
}

.create-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s;
  background: #f5f7fa;
}

.user-info:hover {
  background: #e4e7ed;
}

.username {
  font-weight: 500;
  color: #303133;
}

.dropdown-icon {
  color: #909399;
}

.main-content {
  padding: 30px;
}

.category-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 20px;
}

.category-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f2f5;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  background: #f5f7fa;
  color: #606266;
}

.category-item:hover {
  background: #e4e7ed;
  transform: translateX(5px);
}

.category-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.category-icon {
  font-size: 20px;
}

.category-name {
  flex: 1;
  font-weight: 500;
}

.check-icon {
  opacity: 0.8;
}

.room-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0f2f5;
}

.room-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.room-count {
  color: #909399;
  font-size: 14px;
  font-weight: 400;
}

.search-input {
  width: 300px;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.room-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 30px;
  min-height: 400px;
}

.room-item {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #f0f2f5;
}

.room-item:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}

.room-cover {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
}

.room-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.room-item:hover .room-cover img {
  transform: scale(1.05);
}

.room-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7) 0%, transparent 50%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12px;
}

.room-status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  align-self: flex-start;
  backdrop-filter: blur(4px);
}

.room-status.live {
  background: rgba(245, 108, 108, 0.9);
  box-shadow: 0 2px 8px rgba(245, 108, 108, 0.3);
}

.room-status.offline {
  background: rgba(144, 147, 153, 0.9);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: white;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.room-viewers {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 12px;
  font-weight: 500;
  backdrop-filter: blur(4px);
  align-self: flex-start;
  margin-top: 8px;
}

.room-category {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  background: rgba(102, 126, 234, 0.9);
  color: white;
  font-size: 12px;
  font-weight: 500;
  backdrop-filter: blur(4px);
  align-self: flex-start;
  margin-top: 8px;
}

.room-info {
  padding: 16px;
}

.room-title-text {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}

.room-host {
  display: flex;
  align-items: center;
  gap: 12px;
}

.host-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.host-name {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.host-time {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding-top: 20px;
  border-top: 2px solid #f0f2f5;
}

.pagination :deep(.el-pagination.is-background .el-pager li:not(.disabled).is-active) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.pagination :deep(.el-pagination.is-background .el-pager li:not(.disabled):hover) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.create-dialog :deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
}

.create-dialog :deep(.el-dialog__title) {
  color: white;
  font-weight: 600;
}
</style>
