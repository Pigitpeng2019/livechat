<template>
  <div class="game-container">
    <el-card class="game-card">
      <template #header>
        <div class="game-header">
          <span>🎮 互动游戏</span>
          <el-tag :type="gameActive ? 'danger' : 'success'">
            {{ gameActive ? '进行中' : '未开始' }}
          </el-tag>
        </div>
      </template>

      <div v-if="!gameActive" class="game-menu">
        <div class="game-item" @click="startLuckyDraw">
          <div class="game-icon">🎁</div>
          <div class="game-info">
            <h3>幸运抽奖</h3>
            <p>随机抽取幸运观众获得奖励</p>
          </div>
        </div>
        <div class="game-item" @click="startQuiz">
          <div class="game-icon">❓</div>
          <div class="game-info">
            <h3>答题挑战</h3>
            <p>回答问题赢取金币</p>
          </div>
        </div>
      </div>

      <div v-else-if="currentGame === 'luckyDraw'" class="lucky-draw">
        <div class="draw-timer">
          <el-progress :percentage="timerProgress" :color="timerColor" />
          <div class="timer-text">{{ timer }}s</div>
        </div>
        
        <div v-if="!drawn" class="draw-button">
          <el-button
            type="primary"
            size="large"
            @click="participateDraw"
            :disabled="hasParticipated"
            :loading="participating"
          >
            {{ hasParticipated ? '已参与' : '参与抽奖' }}
          </el-button>
        </div>

        <div v-else class="draw-result">
          <div class="result-icon">🎉</div>
          <div class="result-text">
            <h3>恭喜中奖！</h3>
            <p>获得 {{ drawResult }} 金币</p>
          </div>
        </div>

        <div class="participants-list">
          <h4>参与人数: {{ participants.length }}</h4>
          <div class="participants">
            <el-avatar
              v-for="participant in participants"
              :key="participant.id"
              :src="participant.avatar"
              :size="32"
            />
          </div>
        </div>
      </div>

      <div v-else-if="currentGame === 'quiz'" class="quiz-game">
        <div class="quiz-question">
          <h3>{{ currentQuestion.question }}</h3>
          <div class="quiz-options">
            <el-button
              v-for="(option, index) in currentQuestion.options"
              :key="index"
              :type="selectedAnswer === index ? 'primary' : 'default'"
              @click="selectAnswer(index)"
              :disabled="answered"
              size="large"
            >
              {{ option }}
            </el-button>
          </div>
        </div>

        <div v-if="answered" class="quiz-result">
          <el-alert
            :type="isCorrect ? 'success' : 'error'"
            :title="isCorrect ? '回答正确！' : '回答错误'"
            :closable="false"
          >
            <template v-if="isCorrect">
              <p>正确答案是：{{ currentQuestion.correctAnswer }}</p>
              <p>获得 {{ currentQuestion.reward }} 金币</p>
            </template>
            <template v-else>
              <p>正确答案是：{{ currentQuestion.correctAnswer }}</p>
            </template>
          </el-alert>
        </div>

        <div class="quiz-stats">
          <div class="stat-item">
            <span>当前题号:</span>
            <span>{{ currentQuestionIndex + 1 }} / {{ questions.length }}</span>
          </div>
          <div class="stat-item">
            <span>正确率:</span>
            <span>{{ correctRate }}%</span>
          </div>
        </div>
      </div>

      <div class="game-actions">
        <el-button v-if="gameActive" @click="endGame" :icon="Close">
          结束游戏
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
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

const userStore = useUserStore();

const gameActive = ref(false);
const currentGame = ref('');
const timer = ref(30);
const timerInterval = ref(null);
const drawn = ref(false);
const drawResult = ref(0);
const hasParticipated = ref(false);
const participating = ref(false);
const participants = ref([]);

const currentQuestionIndex = ref(0);
const selectedAnswer = ref(-1);
const answered = ref(false);
const isCorrect = ref(false);
const correctCount = ref(0);

const questions = ref([
  {
    question: '1 + 1 = ?',
    options: ['1', '2', '3', '4'],
    correctAnswer: 1,
    reward: 10
  },
  {
    question: '中国的首都是哪里？',
    options: ['上海', '北京', '广州', '深圳'],
    correctAnswer: 1,
    reward: 20
  },
  {
    question: '一年有多少个月？',
    options: ['10', '11', '12', '13'],
    correctAnswer: 2,
    reward: 15
  }
]);

const currentQuestion = computed(() => questions.value[currentQuestionIndex.value]);
const correctRate = computed(() => {
  if (currentQuestionIndex.value === 0) return 0;
  return Math.round((correctCount.value / currentQuestionIndex.value) * 100);
});

const timerProgress = computed(() => ((30 - timer.value) / 30 * 100));
const timerColor = computed(() => {
  if (timer.value > 20) return '#67C23A';
  if (timer.value > 10) return '#E6A23C';
  return '#F56C6C';
});

const startLuckyDraw = async () => {
  if (!props.isHost) {
    ElMessage.warning('只有主播可以开始游戏');
    return;
  }

  gameActive.value = true;
  currentGame.value = 'luckyDraw';
  timer.value = 30;
  drawn.value = false;
  hasParticipated.value = false;
  participants.value = [];

  timerInterval.value = setInterval(() => {
    timer.value--;
    if (timer.value <= 0) {
      clearInterval(timerInterval.value);
      performDraw();
    }
  }, 1000);

  ElMessage.success('幸运抽奖已开始！');
};

const startQuiz = async () => {
  if (!props.isHost) {
    ElMessage.warning('只有主播可以开始游戏');
    return;
  }

  gameActive.value = true;
  currentGame.value = 'quiz';
  currentQuestionIndex.value = 0;
  correctCount.value = 0;
  resetQuestion();
};

const resetQuestion = () => {
  selectedAnswer.value = -1;
  answered.value = false;
  isCorrect.value = false;
};

const selectAnswer = (index) => {
  if (answered.value) return;

  selectedAnswer.value = index;
  answered.value = true;
  isCorrect.value = index === currentQuestion.value.correctAnswer;

  if (isCorrect.value) {
    correctCount.value++;
    ElMessage.success('回答正确！');
  } else {
    ElMessage.error('回答错误！');
  }

  setTimeout(() => {
    if (currentQuestionIndex.value < questions.value.length - 1) {
      currentQuestionIndex.value++;
      resetQuestion();
    } else {
      endGame();
    }
  }, 2000);
};

const participateDraw = async () => {
  if (hasParticipated.value) return;

  participating.value = true;
  try {
    const response = await axios.post(`/api/game/${props.roomId}/participate`, {}, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      hasParticipated.value = true;
      participants.value.push({
        id: userStore.user?.userId,
        avatar: userStore.user?.avatar
      });
      ElMessage.success('参与成功！');
    } else {
      ElMessage.error(response.data.message || '参与失败');
    }
  } catch (error) {
    ElMessage.error('参与失败，请重试');
  } finally {
    participating.value = false;
  }
};

const performDraw = () => {
  if (participants.value.length === 0) {
    ElMessage.warning('没有人参与抽奖');
    endGame();
    return;
  }

  const winnerIndex = Math.floor(Math.random() * participants.value.length);
  const winner = participants.value[winnerIndex];
  const reward = Math.floor(Math.random() * 100) + 10;

  drawn.value = true;
  drawResult.value = reward;

  ElMessage.success(`恭喜 ${winner.username} 中奖，获得 ${reward} 金币！`);
};

const endGame = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value);
  }

  gameActive.value = false;
  currentGame.value = '';
  timer.value = 30;
  participants.value = [];
  currentQuestionIndex.value = 0;
  correctCount.value = 0;
  resetQuestion();

  ElMessage.info('游戏已结束');
};
</script>

<style scoped>
.game-container {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  z-index: 1000;
}

.game-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.game-menu {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.game-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border: 2px solid #eee;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.game-item:hover {
  border-color: #667eea;
  background: #f0f0ff;
}

.game-icon {
  font-size: 40px;
}

.game-info h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
}

.game-info p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.lucky-draw {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.draw-timer {
  position: relative;
  padding: 20px 0;
}

.timer-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 48px;
  font-weight: bold;
  color: #667eea;
}

.draw-button {
  text-align: center;
}

.draw-result {
  text-align: center;
  padding: 20px;
}

.result-icon {
  font-size: 60px;
  margin-bottom: 10px;
}

.result-text h3 {
  margin: 0 0 10px 0;
  color: #67C23A;
}

.result-text p {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.participants-list {
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.participants-list h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
}

.participants {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.quiz-game {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quiz-question h3 {
  margin: 0 0 15px 0;
  font-size: 18px;
}

.quiz-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quiz-options .el-button {
  width: 100%;
}

.quiz-result {
  margin-top: 15px;
}

.quiz-stats {
  display: flex;
  justify-content: space-around;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: center;
}

.stat-item span:first-child {
  color: #666;
  font-size: 12px;
}

.stat-item span:last-child {
  font-weight: bold;
  font-size: 16px;
  color: #667eea;
}

.game-actions {
  margin-top: 20px;
  text-align: center;
}
</style>
