import { Router } from 'express';
import {
  getChatSessions,
  getChatHistory,
  sendChatMessage,
  streamChat,
} from '../controllers/chat.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.route('/sessions').get(verifyJWT, getChatSessions);
router.route('/history/:sessionId').get(verifyJWT, getChatHistory);
router.route('/').post(verifyJWT, sendChatMessage);
router.route('/stream').get(verifyJWT, streamChat);

export default router;
