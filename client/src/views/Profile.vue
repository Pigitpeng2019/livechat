<template>
  <div class="profile-container">
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
          <h2>个人中心</h2>
        </div>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card class="profile-card">
              <div class="profile-info">
                <el-avatar :src="userStore.user?.avatar" :size="100" />
                <h3>{{ userStore.user?.nickname }}</h3>
                <p>@{{ userStore.user?.username }}</p>
                <p class="bio">{{ userStore.user?.bio || '这个人很懒，什么都没写' }}</p>
                
                <div class="stats">
                  <div class="stat-item">
                    <span class="stat-value">{{ userStore.user?.followers_count || 0 }}</span>
                    <span class="stat-label">粉丝</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ userStore.user?.following_count || 0 }}</span>
                    <span class="stat-label">关注</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ userStore.user?.coins || 0 }}</span>
                    <span class="stat-label">金币</span>
                  </div>
                </div>
              </div>
            </el-card>

            <el-card class="level-card">
              <div class="level-info">
                <div class="level-badge">Lv.{{ userStore.user?.level || 1 }}</div>
                <div class="exp-bar">
                  <div class="exp-progress" :style="{ width: expProgress + '%' }"></div>
                </div>
                <div class="exp-text">
                  经验值: {{ userStore.user?.exp || 0 }} / {{ nextLevelExp }}
                </div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="16">
            <el-card class="settings-card">
              <template #header>
                <span>个人设置</span>
              </template>
              
              <el-form :model="form" label-width="100px" class="settings-form">
                <el-form-item label="头像">
                  <el-input v-model="form.avatar" placeholder="请输入头像URL" />
                  <div class="avatar-preview">
                    <el-avatar :src="form.avatar || userStore.user?.avatar" :size="80" />
                  </div>
                </el-form-item>
                
                <el-form-item label="昵称">
                  <el-input v-model="form.nickname" placeholder="请输入昵称" />
                </el-form-item>
                
                <el-form-item label="个人简介">
                  <el-input
                    v-model="form.bio"
                    type="textarea"
                    :rows="4"
                    placeholder="介绍一下自己吧"
                  />
                </el-form-item>
                
                <el-form-item label="性别">
                  <el-radio-group v-model="form.gender">
                    <el-radio label="male">男</el-radio>
                    <el-radio label="female">女</el-radio>
                    <el-radio label="other">其他</el-radio>
                  </el-radio-group>
                </el-form-item>
                
                <el-form-item label="生日">
                  <el-date-picker
                    v-model="form.birthday"
                    type="date"
                    placeholder="选择生日"
                  />
                </el-form-item>
                
                <el-form-item>
                  <el-button type="primary" @click="handleSave" :loading="saving">
                    保存修改
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>

            <el-card class="account-card">
              <template #header>
                <span>账号安全</span>
              </template>
              
              <div class="account-info">
                <div class="info-item">
                  <span class="label">用户名:</span>
                  <span class="value">{{ userStore.user?.username }}</span>
                </div>
                <div class="info-item">
                  <span class="label">手机号:</span>
                  <span class="value">{{ userStore.user?.phone || '未绑定' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">邮箱:</span>
                  <span class="value">{{ userStore.user?.email || '未绑定' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">注册时间:</span>
                  <span class="value">{{ formatDate(userStore.user?.created_at) }}</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const userStore = useUserStore();

const saving = ref(false);

const form = reactive({
  avatar: '',
  nickname: '',
  bio: '',
  gender: '',
  birthday: ''
});

const nextLevelExp = computed(() => {
  const level = userStore.user?.level || 1;
  return level * 1000;
});

const expProgress = computed(() => {
  const exp = userStore.user?.exp || 0;
  return (exp / nextLevelExp.value) * 100;
});

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN');
};

const handleSave = async () => {
  saving.value = true;
  try {
    const response = await axios.put('/api/user/profile', form, {
      headers: {
        Authorization: `Bearer ${userStore.token}`
      }
    });

    if (response.data.code === 200) {
      userStore.setUser(response.data.data);
      ElMessage.success('保存成功');
    } else {
      ElMessage.error(response.data.message);
    }
  } catch (error) {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.back();
};

onMounted(() => {
  if (userStore.user) {
    form.avatar = userStore.user.avatar || '';
    form.nickname = userStore.user.nickname || '';
    form.bio = userStore.user.bio || '';
    form.gender = userStore.user.gender || '';
    form.birthday = userStore.user.birthday ? new Date(userStore.user.birthday) : '';
  }
});
</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  display: flex;
  align-items: center;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-left h2 {
  margin: 0;
  font-size: 20px;
}

.main-content {
  padding: 20px;
}

.profile-card {
  margin-bottom: 20px;
}

.profile-info {
  text-align: center;
}

.profile-info h3 {
  margin: 15px 0 5px 0;
  font-size: 20px;
}

.profile-info > p {
  margin: 5px 0;
  color: #666;
}

.profile-info .bio {
  margin: 15px 0;
  font-size: 14px;
  color: #999;
}

.stats {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #667eea;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.level-card {
  margin-bottom: 20px;
}

.level-info {
  text-align: center;
}

.level-badge {
  display: inline-block;
  padding: 10px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20px;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.exp-bar {
  height: 10px;
  background: #eee;
  border-radius: 5px;
  overflow: hidden;
  margin-bottom: 10px;
}

.exp-progress {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s;
}

.exp-text {
  font-size: 14px;
  color: #666;
}

.settings-card {
  margin-bottom: 20px;
}

.settings-form {
  max-width: 600px;
}

.avatar-preview {
  margin-top: 10px;
  display: flex;
  justify-content: center;
}

.account-card {
  margin-bottom: 20px;
}

.account-info {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.info-item .label {
  color: #666;
  font-weight: bold;
}

.info-item .value {
  color: #333;
}
</style>
