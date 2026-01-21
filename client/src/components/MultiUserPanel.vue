<template>
  <div class="multi-user-container">
    <el-drawer v-model="drawerVisible" title="多人连麦" size="500px">
      <div class="participants-list">
        <div
          v-for="participant in participants"
          :key="participant.id"
          class="participant-item"
        >
          <div class="participant-info">
            <el-avatar :src="participant.avatar" :size="40" />
            <div class="participant-details">
              <div class="participant-name">{{ participant.nickname || participant.username }}</div>
              <div class="participant-role">
                <el-tag :type="participant.role === 'host' ? 'danger' : 'primary'" size="small">
                  {{ participant.role === 'host' ? '主播' : '连麦' }}
                </el-tag>
              </div>
            </div>
          </div>
          <div class="participant-controls">
            <el-button
              v-if="participant.user_id !== currentUserId && isHost"
              type="danger"
              size="small"
              @click="kickUser(participant.user_id)"
            >
              踢出
            </el-button>
          </div>
        </div>
        <el-empty v-if="participants.length === 0" description="暂无连麦用户" :image-size="60" />
      </div>

      <div class="my-controls">
        <el-divider>我的控制</el-divider>
        <div class="control-buttons">
          <el-button
            @click="toggleMute"
            :type="isMuted ? 'danger' : 'default'"
            :icon="isMuted ? MuteNotification : Microphone"
          >
            {{ isMuted ? '取消静音' : '静音' }}
          </el-button>
          <el-button
            @click="toggleVideo"
            :type="!isVideoOn ? 'danger' : 'default'"
            :icon="isVideoOn ? VideoCamera : VideoCameraFilled"
          >
            {{ isVideoOn ? '关闭视频' : '开启视频' }}
          </el-button>
          <el-button
            @click="toggleAudio"
            :type="!isAudioOn ? 'danger' : 'default'"
            :icon="isAudioOn ? Headset : Headset"
          >
            {{ isAudioOn ? '关闭音频' : '开启音频' }}
          </el-button>
        </div>
      </div>

      <div class="action-buttons">
        <el-button
          v-if="!isInRoom"
          type="primary"
          @click="joinRoom"
          :loading="joining"
          :icon="Position"
        >
          申请连麦
        </el-button>
        <el-button
          v-else
          type="danger"
          @click="leaveRoom"
          :loading="leaving"
          :icon="Close"
        >
          退出连麦
        </el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  MuteNotification, 
  Microphone, 
  VideoCamera, 
  VideoCameraFilled,
  Headset,
  Position,
  Close
} from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const props = defineProps({
  roomId: {
    type: String,
    required: true
  },
  isHost: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['participant-join', 'participant-leave']);

const userStore = useUserStore();

const drawerVisible = ref(false);
const participants = ref([]);
const isMuted = ref(false);
const isVideoOn = ref(true);
const isAudioOn = ref(true);
const joining = ref(false);
const leaving = ref(false);
const isInRoom = ref(false);

const currentUserId = computed(() => userStore.user?.userId);

const loadParticipants = async () => {
  try {
    const response = await axios.get(`/api/multiuser/rooms/${props.roomId}/participants`);
    
    if (response.data.success) {
      participants.value = response.data.data;
      const myParticipant = participants.value.find(p => p.user_id === currentUserId.value);
      isInRoom.value = !!myParticipant;
      if (myParticipant) {
        isMuted.value = myParticipant.is_muted;
        isVideoOn.value = myParticipant.is_video_on;
        isAudioOn.value = myParticipant.is_audio_on;
      }
    }
  } catch (error) {
    console.error('加载参与者失败:', error);
  }
};

const joinRoom = async () => {
  joining.value = true;
  try {
    const response = await axios.post(`/api/multiuser/rooms/${props.roomId}/join`, {}, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success('申请连麦成功');
      isInRoom.value = true;
      await loadParticipants();
      emit('participant-join', {
        userId: currentUserId.value,
        username: userStore.user?.nickname,
        avatar: userStore.user?.avatar
      });
    } else {
      ElMessage.error(response.data.message || '申请失败');
    }
  } catch (error) {
    ElMessage.error('申请失败，请重试');
  } finally {
    joining.value = false;
  }
};

const leaveRoom = async () => {
  try {
    await ElMessageBox.confirm('确定要退出连麦吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    leaving.value = true;
    try {
      const response = await axios.delete(`/api/multiuser/rooms/${props.roomId}/leave`, {
        headers: {
          'Authorization': `Bearer ${userStore.token}`
        }
      });

      if (response.data.success) {
        ElMessage.success('已退出连麦');
        isInRoom.value = false;
        participants.value = participants.value.filter(p => p.user_id !== currentUserId.value);
        emit('participant-leave', {
          userId: currentUserId.value
        });
      } else {
        ElMessage.error(response.data.message || '退出失败');
      }
    } catch (error) {
      ElMessage.error('退出失败，请重试');
    } finally {
      leaving.value = false;
    }
  } catch (error) {
  }
};

const toggleMute = async () => {
  if (!isInRoom.value) {
    ElMessage.warning('请先加入连麦');
    return;
  }

  try {
    const response = await axios.put(`/api/multiuser/rooms/${props.roomId}/mute`, {
      isMuted: !isMuted.value
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      isMuted.value = !isMuted.value;
      ElMessage.success(isMuted.value ? '已静音' : '已取消静音');
    }
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const toggleVideo = async () => {
  if (!isInRoom.value) {
    ElMessage.warning('请先加入连麦');
    return;
  }

  try {
    const response = await axios.put(`/api/multiuser/rooms/${props.roomId}/video`, {
      isVideoOn: !isVideoOn.value
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      isVideoOn.value = !isVideoOn.value;
      ElMessage.success(isVideoOn.value ? '已开启视频' : '已关闭视频');
    }
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const toggleAudio = async () => {
  if (!isInRoom.value) {
    ElMessage.warning('请先加入连麦');
    return;
  }

  try {
    const response = await axios.put(`/api/multiuser/rooms/${props.roomId}/audio`, {
      isAudioOn: !isAudioOn.value
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      isAudioOn.value = !isAudioOn.value;
      ElMessage.success(isAudioOn.value ? '已开启音频' : '已关闭音频');
    }
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const kickUser = async (userId) => {
  try {
    await ElMessageBox.confirm('确定要踢出该用户吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    try {
      const response = await axios.delete(`/api/multiuser/rooms/${props.roomId}/kick/${userId}`, {
        headers: {
          'Authorization': `Bearer ${userStore.token}`
        }
      });

      if (response.data.success) {
        ElMessage.success('已踢出用户');
        participants.value = participants.value.filter(p => p.user_id !== userId);
        emit('participant-leave', { userId });
      } else {
        ElMessage.error(response.data.message || '操作失败');
      }
    } catch (error) {
      ElMessage.error('操作失败，请重试');
    }
  } catch (error) {
  }
};

const openDrawer = () => {
  drawerVisible.value = true;
  loadParticipants();
};

defineExpose({
  openDrawer
});

onMounted(() => {
  loadParticipants();
});
</script>

<style scoped>
.multi-user-container {
  display: inline;
}

.participants-list {
  max-height: 400px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.participant-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  border-bottom: 1px solid #eee;
  transition: all 0.3s;
}

.participant-item:hover {
  background: #f9f9f9;
}

.participant-info {
  display: flex;
  align-items: center;
  gap: 15px;
  flex: 1;
}

.participant-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.participant-name {
  font-weight: bold;
  font-size: 14px;
}

.participant-role {
  margin-top: 5px;
}

.my-controls {
  margin: 20px 0;
}

.control-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.control-buttons .el-button {
  flex: 1;
  min-width: 100px;
}

.action-buttons {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.action-buttons .el-button {
  flex: 1;
}
</style>
