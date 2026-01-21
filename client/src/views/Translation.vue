<template>
  <div class="translation-container">
    <el-container>
      <el-header class="header">
        <h2>实时翻译</h2>
        <el-button @click="goBack" :icon="ArrowLeft">返回</el-button>
      </el-header>

      <el-main class="main-content">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card class="translation-card">
              <template #header>
                <span>翻译</span>
              </template>
              <div class="translation-form">
                <el-form :model="translationForm" label-width="80px">
                  <el-form-item label="源语言">
                    <el-select v-model="translationForm.sourceLang" placeholder="自动检测">
                      <el-option label="自动检测" value="auto" />
                      <el-option
                        v-for="lang in supportedLanguages"
                        :key="lang.code"
                        :label="lang.name"
                        :value="lang.code"
                      />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="目标语言">
                    <el-select v-model="translationForm.targetLang" placeholder="选择目标语言">
                      <el-option
                        v-for="lang in supportedLanguages"
                        :key="lang.code"
                        :label="lang.name"
                        :value="lang.code"
                      />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="文本内容">
                    <el-input
                      v-model="translationForm.text"
                      type="textarea"
                      :rows="4"
                      placeholder="请输入要翻译的文本..."
                      maxlength="5000"
                      show-word-limit
                    />
                  </el-form-item>
                  <el-form-item>
                    <el-button
                      type="primary"
                      @click="translate"
                      :loading="translating"
                      :icon="Position"
                    >
                      翻译
                    </el-button>
                    <el-button
                      @click="detectLanguage"
                      :loading="detecting"
                      :icon="Search"
                    >
                      检测语言
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>

              <el-divider>翻译结果</el-divider>
              <div class="translation-result">
                <el-empty v-if="!translationResult" description="暂无翻译结果" :image-size="60" />
                <div v-else class="result-content">
                  <div class="result-header">
                    <div class="source-lang">
                      <span class="lang-label">源语言:</span>
                      <span class="lang-value">{{ getLangName(translationResult.sourceLang) }}</span>
                    </div>
                    <div class="target-lang">
                      <span class="lang-label">目标语言:</span>
                      <span class="lang-value">{{ getLangName(translationResult.targetLang) }}</span>
                    </div>
                  </div>
                  <div class="result-text">
                    <div class="original-text">
                      <div class="text-label">原文:</div>
                      <div class="text-content">{{ translationForm.text }}</div>
                    </div>
                    <div class="translated-text">
                      <div class="text-label">译文:</div>
                      <div class="text-content">{{ translationResult.translatedText }}</div>
                    </div>
                  </div>
                  <div class="result-actions">
                    <el-button
                      size="small"
                      @click="copyTranslation"
                      :icon="DocumentCopy"
                    >
                      复制译文
                    </el-button>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>

          <el-col :span="16">
            <el-card class="history-card">
              <template #header>
                <div class="history-header">
                  <span>翻译历史</span>
                  <el-button size="small" @click="clearHistory" :icon="Delete">
                    清空
                  </el-button>
                </div>
              </template>
              <div class="history-list">
                <div
                  v-for="(item, index) in translationHistory"
                  :key="index"
                  class="history-item"
                >
                  <div class="history-content">
                    <div class="history-meta">
                      <span class="lang-badge">{{ getLangName(item.sourceLang) }} → {{ getLangName(item.targetLang) }}</span>
                      <span class="time">{{ formatTime(item.timestamp) }}</span>
                    </div>
                    <div class="history-text">
                      <div class="original">{{ item.originalText }}</div>
                      <div class="translated">{{ item.translatedText }}</div>
                    </div>
                  </div>
                </div>
                <el-empty v-if="translationHistory.length === 0" description="暂无翻译历史" :image-size="60" />
              </div>
            </el-card>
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
import { ArrowLeft, Position, Search, DocumentCopy, Delete } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const router = useRouter();
const userStore = useUserStore();

const translationForm = ref({
  text: '',
  sourceLang: 'auto',
  targetLang: 'en'
});

const translationResult = ref(null);
const translationHistory = ref([]);
const translating = ref(false);
const detecting = ref(false);

const supportedLanguages = ref([
  { code: 'zh', name: '中文' },
  { code: 'en', name: '英语' },
  { code: 'ja', name: '日语' },
  { code: 'ko', name: '韩语' },
  { code: 'es', name: '西班牙语' },
  { code: 'fr', name: '法语' },
  { code: 'de', name: '德语' },
  { code: 'ru', name: '俄语' },
  { code: 'pt', name: '葡萄牙语' },
  { code: 'ar', name: '阿拉伯语' },
  { code: 'hi', name: '印地语' },
  { code: 'th', name: '泰语' },
  { code: 'vi', name: '越南语' },
  { code: 'id', name: '印尼语' }
]);

const translate = async () => {
  if (!translationForm.value.text.trim()) {
    ElMessage.warning('请输入要翻译的文本');
    return;
  }

  translating.value = true;
  try {
    const response = await axios.post('/api/translation/translate', translationForm.value);

    if (response.data.success) {
      translationResult.value = response.data;
      
      addToHistory({
        originalText: translationForm.value.text,
        translatedText: response.data.translatedText,
        sourceLang: response.data.sourceLang,
        targetLang: translationForm.value.targetLang,
        timestamp: new Date()
      });
    } else {
      ElMessage.error(response.data.error || '翻译失败');
    }
  } catch (error) {
    console.error('翻译失败:', error);
    ElMessage.error('翻译失败，请重试');
  } finally {
    translating.value = false;
  }
};

const detectLanguage = async () => {
  if (!translationForm.value.text.trim()) {
    ElMessage.warning('请输入要检测的文本');
    return;
  }

  detecting.value = true;
  try {
    const response = await axios.post('/api/translation/detect', {
      text: translationForm.value.text
    });

    if (response.data.success) {
      translationForm.value.sourceLang = response.data.language;
      ElMessage.success(`检测到语言: ${getLangName(response.data.language)}`);
    } else {
      ElMessage.error(response.data.error || '检测失败');
    }
  } catch (error) {
    console.error('检测失败:', error);
    ElMessage.error('检测失败，请重试');
  } finally {
    detecting.value = false;
  }
};

const addToHistory = (item) => {
  translationHistory.value.unshift(item);
  if (translationHistory.value.length > 50) {
    translationHistory.value = translationHistory.value.slice(0, 50);
  }
  saveHistory();
};

const clearHistory = () => {
  translationHistory.value = [];
  saveHistory();
  ElMessage.success('翻译历史已清空');
};

const saveHistory = () => {
  localStorage.setItem('translationHistory', JSON.stringify(translationHistory.value));
};

const loadHistory = () => {
  const saved = localStorage.getItem('translationHistory');
  if (saved) {
    translationHistory.value = JSON.parse(saved);
  }
};

const copyTranslation = () => {
  if (translationResult.value && translationResult.value.translatedText) {
    navigator.clipboard.writeText(translationResult.value.translatedText);
    ElMessage.success('译文已复制到剪贴板');
  }
};

const getLangName = (code) => {
  const lang = supportedLanguages.value.find(l => l.code === code);
  return lang ? lang.name : code;
};

const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const goBack = () => {
  router.back();
};

onMounted(() => {
  loadHistory();
});
</script>

<style scoped>
.translation-container {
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

.translation-card {
  margin-bottom: 20px;
}

.translation-form {
  padding: 20px 0;
}

.translation-result {
  min-height: 200px;
  padding: 20px 0;
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.result-header {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.source-lang,
.target-lang {
  display: flex;
  gap: 10px;
  align-items: center;
}

.lang-label {
  color: #999;
  font-size: 14px;
}

.lang-value {
  font-weight: bold;
  color: #667eea;
}

.result-text {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.text-label {
  font-size: 14px;
  color: #999;
  margin-bottom: 5px;
}

.text-content {
  font-size: 16px;
  color: #333;
  line-height: 1.6;
}

.original-text {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
}

.translated-text {
  background: #e8f4f8;
  padding: 15px;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.result-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 15px;
}

.history-card {
  position: sticky;
  top: 20px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-list {
  max-height: 600px;
  overflow-y: auto;
}

.history-item {
  padding: 15px;
  border-bottom: 1px solid #eee;
  transition: all 0.3s;
}

.history-item:hover {
  background: #f9f9f9;
}

.history-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.lang-badge {
  background: #667eea;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.time {
  color: #999;
  font-size: 12px;
}

.history-text {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-text .original {
  color: #666;
  font-size: 14px;
}

.history-text .translated {
  color: #333;
  font-weight: bold;
  font-size: 15px;
}
</style>
