import { Router } from 'express';
import { saveDiagnosis, getUserHistory } from '../controllers/diagnosis.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.route('/history').get(verifyJWT, getUserHistory);
router.route('/analyze').post(verifyJWT, saveDiagnosis);

export default router;
