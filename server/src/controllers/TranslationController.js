const TranslationService = require('../services/TranslationService');
const logger = require('../utils/logger');

class TranslationController {
  static async translate(req, res) {
    try {
      const { text, targetLang, sourceLang = 'auto' } = req.body;

      if (!text || !targetLang) {
        return res.status(400).json({ error: 'Missing required parameters' });
      }

      const result = await TranslationService.translate(text, targetLang, sourceLang);

      res.json(result);
    } catch (error) {
      logger.error('Translate error:', error);
      res.status(500).json({ error: 'Translation failed' });
    }
  }

  static async translateBatch(req, res) {
    try {
      const { texts, targetLang, sourceLang = 'auto' } = req.body;

      if (!texts || !Array.isArray(texts) || !targetLang) {
        return res.status(400).json({ error: 'Missing required parameters' });
      }

      const result = await TranslationService.translateBatch(texts, targetLang, sourceLang);

      res.json(result);
    } catch (error) {
      logger.error('Batch translate error:', error);
      res.status(500).json({ error: 'Batch translation failed' });
    }
  }

  static async detectLanguage(req, res) {
    try {
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({ error: 'Missing text parameter' });
      }

      const result = await TranslationService.detectLanguage(text);

      res.json(result);
    } catch (error) {
      logger.error('Detect language error:', error);
      res.status(500).json({ error: 'Language detection failed' });
    }
  }

  static async getSupportedLanguages(req, res) {
    try {
      const languages = TranslationService.getSupportedLanguages();

      res.json({
        success: true,
        data: languages
      });
    } catch (error) {
      logger.error('Get supported languages error:', error);
      res.status(500).json({ error: 'Failed to get supported languages' });
    }
  }
}

module.exports = TranslationController;
