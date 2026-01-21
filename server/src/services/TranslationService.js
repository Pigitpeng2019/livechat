const axios = require('axios');

class TranslationService {
  constructor() {
    this.apiKey = process.env.TRANSLATION_API_KEY || '';
    this.apiUrl = process.env.TRANSLATION_API_URL || 'https://api.mymemory.translated.net/v1/translate';
  }

  async translate(text, targetLang, sourceLang = 'auto') {
    try {
      const response = await axios.post(this.apiUrl, {
        q: text,
        source: sourceLang,
        target: targetLang,
        format: 'text',
        api_key: this.apiKey
      });

      if (response.data && response.data.responseData) {
        return {
          success: true,
          translatedText: response.data.responseData.translatedText,
          sourceLang: response.data.responseData.detectedLanguage || sourceLang,
          targetLang: targetLang
        };
      }

      return {
        success: false,
        error: 'Translation failed'
      };
    } catch (error) {
      console.error('Translation error:', error);
      return {
        success: false,
        error: error.message || 'Translation service error'
      };
    }
  }

  async translateBatch(texts, targetLang, sourceLang = 'auto') {
    try {
      const translations = await Promise.all(
        texts.map(text => this.translate(text, targetLang, sourceLang))
      );

      return {
        success: true,
        translations
      };
    } catch (error) {
      console.error('Batch translation error:', error);
      return {
        success: false,
        error: error.message || 'Batch translation failed'
      };
    }
  }

  async detectLanguage(text) {
    try {
      const response = await axios.post(this.apiUrl, {
        q: text,
        format: 'text',
        api_key: this.apiKey
      });

      if (response.data && response.data.responseData) {
        return {
          success: true,
          language: response.data.responseData.detectedLanguage,
          confidence: response.data.responseData.confidence || 0
        };
      }

      return {
        success: false,
        error: 'Language detection failed'
      };
    } catch (error) {
      console.error('Language detection error:', error);
      return {
        success: false,
        error: error.message || 'Language detection service error'
      };
    }
  }

  getSupportedLanguages() {
    return [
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
    ];
  }
}

module.exports = new TranslationService();
