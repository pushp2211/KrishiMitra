import { Router } from 'express';
import {
  getChatSessions,
  getChatHistory,
  sendChatMessage,
  streamChat,
  getChatUsage,
} from '../controllers/chat.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.route('/usage').get(verifyJWT, getChatUsage);
router.route('/sessions').get(verifyJWT, getChatSessions);
router.route('/history/:sessionId').get(verifyJWT, getChatHistory);
router.route('/').post(verifyJWT, sendChatMessage);
router.route('/stream').get(verifyJWT, streamChat);

export default router;
