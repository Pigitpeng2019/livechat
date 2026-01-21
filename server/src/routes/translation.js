const express = require('express');
const router = express.Router();
const TranslationController = require('../controllers/TranslationController');

router.post('/translate', TranslationController.translate);

router.post('/translate/batch', TranslationController.translateBatch);

router.post('/detect', TranslationController.detectLanguage);

router.get('/languages', TranslationController.getSupportedLanguages);

module.exports = router;
