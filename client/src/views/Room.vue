<template>
  <div class="room-container">
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
          <h2>{{ room?.title }}</h2>
        </div>
        <div class="header-right">
          <el-button @click="toggleGiftPanel" :icon="Present">礼物</el-button>
          <el-button @click="toggleShare" :icon="Share">分享</el-button>
          <el-button @click="goToReplays" :icon="VideoPlay">回放</el-button>
          <el-button @click="openMultiUserPanel" :icon="User">连麦</el-button>
          <el-button @click="openShopPanel" :icon="ShoppingCart">带货</el-button>
          <el-button @click="openGamePanel" :icon="Trophy">游戏</el-button>
          <el-button @click="handleFollow" :type="isFollowing ? 'default' : 'primary'">
            {{ isFollowing ? '已关注' : '关注' }}
          </el-button>
        </div>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="18">
            <div class="video-container">
              <div class="video-player">
                <video
                  ref="videoRef"
                  class="video-element"
                  :src="streamUrl"
                  autoplay
                  playsinline
                  muted
                ></video>
                <div class="video-overlay" v-if="!isLive">
                  <div v-if="isHost">
                    <el-space :size="20">
                      <el-button v-if="isHost" type="primary" size="large" @click="showDeviceSelect">
                        开始直播
                      </el-button>
                      <el-button v-if="isHost" type="success" size="large" @click="goToUpload">
                        上传视频
                      </el-button>
                    </el-space>
                  </div>
                  <el-empty v-else description="直播未开始" />
                </div>
              </div>
              
              <div class="room-stats">
                <div class="stat-item">
                  <el-icon><User /></el-icon>
                  <span>{{ viewerCount }}</span>
                </div>
                <div class="stat-item">
                  <el-icon><Star /></el-icon>
                  <span>{{ likeCount }}</span>
                </div>
              </div>
            </div>

            <div class="chat-container">
              <div class="chat-messages" ref="chatMessagesRef">
                <div
                  v-for="message in messages"
                  :key="message.id"
                  class="chat-message"
                >
                  <el-avatar :src="message.avatar" :size="32" />
                  <div class="message-content">
                    <span class="username">{{ message.username }}:</span>
                    <span class="message">{{ message.message }}</span>
                  </div>
                </div>
                <div v-if="messages.length === 0" class="empty-message">
                  暂无消息，快来聊天吧~
                </div>
              </div>
              
              <div class="chat-input">
                <el-input
                  v-model="inputMessage"
                  placeholder="发送消息..."
                  @keyup.enter="sendMessage"
                >
                  <template #append>
                    <el-button @click="sendMessage" :icon="Promotion">发送</el-button>
                  </template>
                </el-input>
              </div>
            </div>
          </el-col>

          <el-col :span="6">
            <el-card class="host-card">
              <div class="host-info">
                <el-avatar :src="room?.host?.avatar" :size="80" />
                <div class="host-details">
                  <h3>{{ room?.host?.nickname }}</h3>
                  <p>{{ room?.host?.bio || '这个人很懒，什么都没写' }}</p>
                  <div class="host-stats">
                    <span>粉丝: {{ room?.host?.followers_count || 0 }}</span>
                    <span>关注: {{ room?.host?.following_count || 0 }}</span>
                  </div>
                </div>
              </div>
            </el-card>

            <el-card class="gift-records-card">
              <template #header>
                <span>礼物记录</span>
              </template>
              <div class="gift-records">
                <div
                  v-for="record in giftRecords"
                  :key="record.id"
                  class="gift-record"
                >
                  <el-avatar :src="record.sender_avatar" :size="24" />
                  <span class="sender-name">{{ record.sender_name }}</span>
                  <span class="gift-icon">{{ record.gift_icon }}</span>
                  <span class="gift-count">x{{ record.count }}</span>
                </div>
                <el-empty v-if="giftRecords.length === 0" description="暂无礼物" :image-size="60" />
              </div>
            </el-card>

            <el-card class="online-users-card">
              <template #header>
                <span>在线观众 ({{ onlineUsers.length }})</span>
              </template>
              <div class="online-users">
                <el-avatar
                  v-for="user in onlineUsers"
                  :key="user.id"
                  :src="user.avatar"
                  :size="32"
                  :title="user.username"
                />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>

    <el-drawer v-model="giftPanelVisible" title="礼物" size="400px">
      <div class="gift-list">
        <div
          v-for="gift in gifts"
          :key="gift.id"
          class="gift-item"
          @click="selectGift(gift)"
          :class="{ selected: selectedGift?.id === gift.id }"
        >
          <div class="gift-icon">{{ gift.icon }}</div>
          <div class="gift-info">
            <div class="gift-name">{{ gift.name }}</div>
            <div class="gift-price">{{ gift.price }} 金币</div>
          </div>
        </div>
      </div>
      
      <div class="gift-actions">
        <el-input-number v-model="giftCount" :min="1" :max="99" />
        <el-button type="primary" @click="sendGift" :loading="sendingGift">
          发送 ({{ selectedGift ? selectedGift.price * giftCount : 0 }} 金币)
        </el-button>
      </div>
    </el-drawer>

    <el-dialog v-model="shareVisible" title="分享直播间" width="400px">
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

    <el-dialog v-model="deviceSelectVisible" title="选择直播设备" width="500px">
      <div class="device-select-content">
        <div class="device-select-item">
          <label>直播类型</label>
          <el-radio-group v-model="liveType" style="width: 100%">
            <el-radio label="camera">摄像头直播</el-radio>
            <el-radio label="screen">屏幕共享</el-radio>
          </el-radio-group>
        </div>
        <div class="device-select-item" v-if="liveType === 'camera'">
          <label>摄像头</label>
          <el-select v-model="selectedVideoDevice" placeholder="请选择摄像头" style="width: 100%">
            <el-option
              v-for="device in videoDevices"
              :key="device.deviceId"
              :label="device.label || `摄像头 ${device.deviceId.slice(0, 8)}`"
              :value="device.deviceId"
            />
          </el-select>
        </div>
        <div class="device-select-item">
          <label>麦克风</label>
          <el-select v-model="selectedAudioDevice" placeholder="请选择麦克风" style="width: 100%">
            <el-option
              v-for="device in audioDevices"
              :key="device.deviceId"
              :label="device.label || `麦克风 ${device.deviceId.slice(0, 8)}`"
              :value="device.deviceId"
            />
          </el-select>
        </div>
      </div>
      <template #footer>
        <el-button @click="deviceSelectVisible = false">取消</el-button>
        <el-button type="primary" @click="startLive">开始直播</el-button>
      </template>
    </el-dialog>

    <MultiUserPanel ref="multiUserPanelRef" :room-id="roomId" :is-host="isHost" />
    <ShopPanel ref="shopPanelRef" :room-id="roomId" :is-host="isHost" />
    <GamePanel ref="gamePanelRef" :room-id="roomId" :is-host="isHost" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { 
  ArrowLeft, 
  Present, 
  Share, 
  User, 
  Star, 
  Promotion,
  VideoPlay,
  ShoppingCart,
  Trophy
} from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import { io } from 'socket.io-client';
import axios from 'axios';
import MultiUserPanel from '@/components/MultiUserPanel.vue';
import ShopPanel from '@/components/ShopPanel.vue';
import GamePanel from '@/components/GamePanel.vue';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const videoRef = ref(null);
const multiUserPanelRef = ref(null);
const shopPanelRef = ref(null);
const gamePanelRef = ref(null);
const roomId = ref(route.params.id);
const room = ref(null);
const isHost = ref(false);
const isLive = ref(false);
const streamUrl = ref('');
const viewerCount = ref(0);
const likeCount = ref(0);
const isFollowing = ref(false);

const messages = ref([]);
const inputMessage = ref('');
const chatMessagesRef = ref(null);

const gifts = ref([]);
const giftRecords = ref([]);
const giftPanelVisible = ref(false);
const selectedGift = ref(null);
const giftCount = ref(1);
const sendingGift = ref(false);

const onlineUsers = ref([]);

const shareVisible = ref(false);
const shareUrl = ref('');

const mediaStream = ref(null);
const videoDevices = ref([]);
const audioDevices = ref([]);
const selectedVideoDevice = ref('');
const selectedAudioDevice = ref('');
const deviceSelectVisible = ref(false);
const liveType = ref('camera');

let socket = null;

const loadRoom = async () => {
  try {
    const response = await axios.get(`/api/room/${roomId.value}`);
    
    if (response.data.code === 200) {
      room.value = response.data.data;
      isHost.value = room.value.host_id === userStore.user?.userId;
      isLive.value = room.value.status === 'live';
      streamUrl.value = `http://localhost:3000${room.value.stream_url || room.value.replay_url}`;
      viewerCount.value = room.value.viewer_count;
      
      if (isHost.value) {
        await loadDevices();
      }
    }
  } catch (error) {
    ElMessage.error('加载直播间失败');
  }
};

const loadDevices = async () => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    videoDevices.value = devices.filter(device => device.kind === 'videoinput');
    audioDevices.value = devices.filter(device => device.kind === 'audioinput');
    
    if (videoDevices.value.length > 0) {
      selectedVideoDevice.value = videoDevices.value[0].deviceId;
    }
    if (audioDevices.value.length > 0) {
      selectedAudioDevice.value = audioDevices.value[0].deviceId;
    }
  } catch (error) {
    console.error('获取设备列表失败:', error);
  }
};

const loadGifts = async () => {
  try {
    const response = await axios.get('/api/gift/list');
    
    if (response.data.code === 200) {
      gifts.value = response.data.data;
    }
  } catch (error) {
    ElMessage.error('加载礼物列表失败');
  }
};

const loadGiftRecords = async () => {
  try {
    const response = await axios.get(`/api/gift/records/${roomId.value}`);
    
    if (response.data.code === 200) {
      giftRecords.value = response.data.data;
    }
  } catch (error) {
    console.error('加载礼物记录失败:', error);
  }
};

const initSocket = () => {
  socket = io('http://localhost:3000', {
    auth: {
      token: userStore.token
    }
  });

  socket.on('connect', () => {
    console.log('Connected to server');
    
    socket.emit('join_room', {
      room_id: roomId.value,
      user_id: userStore.user?.userId,
      username: userStore.user?.nickname,
      avatar: userStore.user?.avatar
    });
  });

  socket.on('user_join', (data) => {
    onlineUsers.value.push({
      id: data.user_id,
      username: data.username,
      avatar: userStore.user?.avatar
    });
    viewerCount.value++;
    
    messages.value.push({
      id: Date.now(),
      username: '系统',
      avatar: '',
      message: `${data.username} 加入了直播间`,
      message_type: 'system'
    });
    
    scrollToBottom();
  });

  socket.on('user_leave', (data) => {
    const index = onlineUsers.value.findIndex(u => u.id === data.user_id);
    if (index > -1) {
      onlineUsers.value.splice(index, 1);
    }
    viewerCount.value--;
    
    messages.value.push({
      id: Date.now(),
      username: '系统',
      avatar: '',
      message: `${data.username} 离开了直播间`,
      message_type: 'system'
    });
    
    scrollToBottom();
  });

  socket.on('receive_message', (data) => {
    messages.value.push(data);
    scrollToBottom();
  });

  socket.on('receive_gift', (data) => {
    giftRecords.value.unshift(data);
    if (giftRecords.value.length > 20) {
      giftRecords.value.pop();
    }
    
    messages.value.push({
      id: Date.now(),
      username: '系统',
      avatar: '',
      message: `${data.sender_name} 送出了 ${data.gift_name} x${data.count}`,
      message_type: 'system'
    });
    
    scrollToBottom();
  });

  socket.on('like_update', () => {
    likeCount.value++;
  });

  socket.on('disconnect', () => {
    console.log('Disconnected from server');
  });
};

const sendMessage = () => {
  if (!inputMessage.value.trim()) {
    return;
  }

  socket.emit('send_message', {
    room_id: roomId.value,
    user_id: userStore.user?.userId,
    username: userStore.user?.nickname,
    avatar: userStore.user?.avatar,
    message: inputMessage.value,
    message_type: 'text'
  });

  inputMessage.value = '';
};

const scrollToBottom = async () => {
  await nextTick();
  if (chatMessagesRef.value) {
    chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight;
  }
};

const toggleGiftPanel = () => {
  giftPanelVisible.value = !giftPanelVisible.value;
};

const selectGift = (gift) => {
  selectedGift.value = gift;
};

const sendGift = async () => {
  if (!selectedGift.value) {
    ElMessage.warning('请选择礼物');
    return;
  }

  sendingGift.value = true;
  try {
    const response = await axios.post('/api/gift/send', {
      room_id: roomId.value,
      gift_id: selectedGift.value.id,
      count: giftCount.value
    }, {
      headers: {
        Authorization: `Bearer ${userStore.token}`
      }
    });

    if (response.data.code === 200) {
      ElMessage.success('发送成功');
      giftPanelVisible.value = false;
      selectedGift.value = null;
      giftCount.value = 1;
      
      socket.emit('send_gift', {
        room_id: roomId.value,
        sender_id: userStore.user?.userId,
        sender_name: userStore.user?.nickname,
        sender_avatar: userStore.user?.avatar,
        receiver_id: room.value.host_id,
        gift_id: selectedGift.value.id,
        gift_name: selectedGift.value.name,
        gift_icon: selectedGift.value.icon,
        count: giftCount.value,
        total_coins: response.data.data.record.total_coins
      });
    } else {
      ElMessage.error(response.data.message);
    }
  } catch (error) {
    ElMessage.error('发送失败');
  } finally {
    sendingGift.value = false;
  }
};

const handleFollow = () => {
  isFollowing.value = !isFollowing.value;
  ElMessage.success(isFollowing.value ? '关注成功' : '已取消关注');
};

const toggleShare = () => {
  shareUrl.value = `${window.location.origin}/room/${roomId.value}`;
  shareVisible.value = true;
};

const copyShareUrl = () => {
  navigator.clipboard.writeText(shareUrl.value);
  ElMessage.success('已复制到剪贴板');
};

const startLive = async () => {
  try {
    let constraints;
    
    if (liveType.value === 'screen') {
      try {
        mediaStream.value = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false
        });
      } catch (screenError) {
        console.error('屏幕共享失败:', screenError);
        ElMessage.error('屏幕共享失败，请重试');
        return;
      }
      
      if (mediaStream.value.getVideoTracks().length > 0) {
        mediaStream.value.getVideoTracks()[0].onended = () => {
          endLive();
        };
      }
    } else {
      if (!selectedVideoDevice.value) {
        ElMessage.error('请选择摄像头');
        return;
      }
      
      constraints = {
        video: {
          deviceId: { exact: selectedVideoDevice.value }
        },
        audio: selectedAudioDevice.value ? {
          deviceId: { exact: selectedAudioDevice.value }
        } : false
      };
      
      try {
        mediaStream.value = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (cameraError) {
        console.error('摄像头访问失败:', cameraError);
        ElMessage.error('摄像头访问失败，请检查权限');
        return;
      }
    }
    
    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream.value;
      await videoRef.value.play();
    }
    
    deviceSelectVisible.value = false;
    
    const response = await axios.post(`/api/room/${roomId.value}/start`, {
      stream_url: 'rtmp://your-stream-server/live/stream'
    }, {
      headers: {
        Authorization: `Bearer ${userStore.token}`
      }
    });

    if (response.data.code === 200) {
      isLive.value = true;
      streamUrl.value = response.data.data.stream_url;
      ElMessage.success('直播开始');
    } else {
      ElMessage.error(response.data.message || '开始直播失败');
    }
  } catch (error) {
    console.error('开始直播失败:', error);
    if (error.response) {
      ElMessage.error(error.response.data.message || '开始直播失败');
    } else {
      ElMessage.error('开始直播失败，请检查网络连接');
    }
  }
};

const endLive = async () => {
  if (!isLive.value || !isHost.value) return;
  
  try {
    if (mediaStream.value) {
      mediaStream.value.getTracks().forEach(track => track.stop());
      mediaStream.value = null;
    }
    
    if (videoRef.value) {
      videoRef.value.srcObject = null;
    }
    
    const response = await axios.post(`/api/room/${roomId.value}/end`, {}, {
      headers: {
        Authorization: `Bearer ${userStore.token}`
      }
    });

    if (response.data.code === 200) {
      isLive.value = false;
      streamUrl.value = '';
    }
  } catch (error) {
    console.error('结束直播失败:', error);
  }
};

const goBack = () => {
  router.back();
};

const showDeviceSelect = async () => {
  await loadDevices();
  deviceSelectVisible.value = true;
};

const goToUpload = () => {
  router.push(`/room/${roomId.value}/upload`);
};

const goToReplays = () => {
  router.push(`/room/${roomId.value}/replay`);
};

const openMultiUserPanel = () => {
  if (multiUserPanelRef.value) {
    multiUserPanelRef.value.openDrawer();
  }
};

const openShopPanel = () => {
  if (shopPanelRef.value) {
    shopPanelRef.value.openDrawer();
  }
};

const openGamePanel = () => {
  if (gamePanelRef.value) {
    gamePanelRef.value.openDrawer();
  }
};

onMounted(async () => {
  await loadRoom();
  await loadGifts();
  await loadGiftRecords();
  initSocket();
});

onUnmounted(async () => {
  if (isHost.value && isLive.value) {
    await endLive();
  }
  
  if (socket) {
    socket.emit('leave_room', { room_id: roomId.value });
    socket.disconnect();
  }
});
</script>

<style scoped>
.room-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  display: flex;
  justify-content: space-between;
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

.header-right {
  display: flex;
  gap: 10px;
}

.main-content {
  padding: 20px;
}

.video-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}

.video-player {
  position: relative;
  width: 100%;
  background: #000;
}

.video-element {
  width: 100%;
  height: 500px;
  object-fit: contain;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
}

.room-stats {
  display: flex;
  gap: 20px;
  padding: 15px;
  background: #f9f9f9;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 16px;
}

.chat-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.chat-messages {
  height: 300px;
  overflow-y: auto;
  padding: 15px;
  background: #f9f9f9;
}

.chat-message {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.message-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.username {
  font-weight: bold;
  color: #667eea;
}

.message {
  color: #333;
}

.empty-message {
  text-align: center;
  color: #999;
  padding: 50px 0;
}

.chat-input {
  padding: 15px;
  border-top: 1px solid #eee;
}

.host-card {
  margin-bottom: 20px;
}

.host-info {
  display: flex;
  gap: 15px;
}

.host-details {
  flex: 1;
}

.host-details h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
}

.host-details p {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}

.host-stats {
  display: flex;
  gap: 15px;
  color: #999;
  font-size: 14px;
}

.gift-records-card {
  margin-bottom: 20px;
}

.gift-records {
  max-height: 300px;
  overflow-y: auto;
}

.gift-record {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.sender-name {
  flex: 1;
  font-size: 14px;
}

.gift-icon {
  font-size: 20px;
}

.gift-count {
  color: #f56c6c;
  font-weight: bold;
}

.online-users-card {
  margin-bottom: 20px;
}

.online-users {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.gift-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.gift-item {
  padding: 15px;
  border: 2px solid #eee;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.gift-item:hover {
  border-color: #667eea;
}

.gift-item.selected {
  border-color: #667eea;
  background: #f0f0ff;
}

.gift-icon {
  font-size: 40px;
  text-align: center;
  margin-bottom: 10px;
}

.gift-info {
  text-align: center;
}

.gift-name {
  font-size: 14px;
  margin-bottom: 5px;
}

.gift-price {
  color: #f56c6c;
  font-weight: bold;
}

.gift-actions {
  display: flex;
  gap: 10px;
}

.gift-actions .el-input-number {
  flex: 1;
}

.gift-actions .el-button {
  flex: 2;
}

.share-content {
  padding: 20px 0;
}

.device-select-content {
  padding: 20px 0;
}

.device-select-item {
  margin-bottom: 20px;
}

.device-select-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}
</style>
