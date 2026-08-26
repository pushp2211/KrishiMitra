import { Router } from 'express';
import { diagnosePlant } from '../controllers/predict.controller.js';
import { upload } from '../middlewares/multer.middleware.js';
import { optionalAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.route('/diagnose').post(optionalAuth, upload.single('leafImage'), diagnosePlant);

export default router;
