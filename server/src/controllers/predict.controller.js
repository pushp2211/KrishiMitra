import axios from 'axios';
import FormData from 'form-data';
import { Diagnosis } from '../models/diagnosis.model.js';
import { uploadBufferToCloudinary } from '../utils/cloudinary.js';
import { apiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://127.0.0.1:8000';
const FASTAPI_TIMEOUT_MS = Number(process.env.FASTAPI_TIMEOUT_MS || 15000);

const getAuthenticatedUserId = (req) => req.user?.userId || req.user?._id;

const getRequestSource = (req) => {
  const sourceHeader = req.headers['x-request-source'];
  const sourceBody = req.body?.source;
  const source = String(sourceHeader || sourceBody || 'dashboard').toLowerCase();

  if (source === 'landing' || source === 'dashboard') {
    return source;
  }

  return 'dashboard';
};

const normalizePrediction = (payload = {}) => {
  const diseaseName = payload.diseaseName || payload.disease || payload.prediction || 'Unknown';
  const rawConfidence = Number(payload.confidence ?? payload.score ?? 0);
  const confidence = rawConfidence > 1 ? rawConfidence / 100 : rawConfidence;

  return {
    diseaseName,
    confidence: Number.isFinite(confidence) ? confidence : 0,
    modelMeta: payload.modelMeta || null,
  };
};

export const diagnosePlant = asyncHandler(async (req, res) => {
  const requestSource = getRequestSource(req);
  const requireAuthForRequest = requestSource !== 'landing';
  const userId = getAuthenticatedUserId(req);

  if (requireAuthForRequest && !userId) {
    throw new apiError(401, 'Unauthorized');
  }

  if (!req.file) {
    throw new apiError(400, 'leafImage is required');
  }

  let imageUrl = '';
  try {
    const cloudinaryResult = await uploadBufferToCloudinary(req.file.buffer, {
      public_id: `diagnosis-${Date.now()}`,
    });
    imageUrl = cloudinaryResult?.secure_url || '';
  } catch (cloudErr) {
    console.warn('Cloudinary upload warning:', cloudErr.message);
    const mime = req.file.mimetype || 'image/jpeg';
    imageUrl = `data:${mime};base64,${req.file.buffer.toString('base64')}`;
  }

  let normalizedPrediction;
  try {
    const form = new FormData();
    form.append('file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const fastApiResponse = await axios.post(`${FASTAPI_URL}/predict`, form, {
      headers: form.getHeaders(),
      timeout: FASTAPI_TIMEOUT_MS,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });

    normalizedPrediction = normalizePrediction(fastApiResponse.data);
  } catch (apiErr) {
    console.error('FastAPI model service error:', apiErr.message);
    throw new apiError(
      503,
      `AI prediction service is currently unavailable (${apiErr.message}). If the AI service is on Render free tier, it may be waking up—please wait a few seconds and try again.`
    );
  }

  let savedDiagnosis = null;
  if (userId) {
    try {
      savedDiagnosis = await Diagnosis.create({
        user: userId,
        imageUrl,
        cloudinaryUrl: imageUrl,
        diseaseName: normalizedPrediction.diseaseName,
        confidence: normalizedPrediction.confidence,
      });
    } catch (dbErr) {
      console.warn('Diagnosis DB save warning:', dbErr.message);
    }
  }

  return res.status(200).json({
    success: true,
    message: 'Diagnosis completed successfully',
    source: requestSource,
    data: savedDiagnosis,
    prediction: normalizedPrediction,
  });
});
