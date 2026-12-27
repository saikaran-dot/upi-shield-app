const express = require('express');
const { getChatbotReply } = require('../services/chatbotService');

const router = express.Router();

// POST /api/chatbot/ask
router.post('/ask', (req, res) => {
  const { message } = req.body || {};
  const response = getChatbotReply(message);
  return res.json(response);
});

module.exports = router;
