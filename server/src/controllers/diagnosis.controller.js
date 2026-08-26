import { Diagnosis } from '../models/diagnosis.model.js';
import { apiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const getAuthenticatedUserId = (req) => req.user?.userId || req.user?._id;

export const saveDiagnosis = asyncHandler(async (req, res) => {
  const { imageurl, cloudinaryUrl, diseaseName, confidence } = req.body || {};
  const userId = getAuthenticatedUserId(req);

  if (!userId) {
    throw new apiError(401, 'Unauthorized');
  }

  const resolvedImageUrl = cloudinaryUrl || imageurl;
  const numericConfidence = Number(confidence);

  if (!resolvedImageUrl || !diseaseName?.trim()) {
    throw new apiError(400, 'imageUrl and diseaseName are required');
  }

  if (!Number.isFinite(numericConfidence) || numericConfidence < 0 || numericConfidence > 1) {
    throw new apiError(400, 'confidence must be a number between 0 and 1');
  }

  const newDiagnosis = await Diagnosis.create({
    user: userId,
    imageUrl: resolvedImageUrl,
    cloudinaryUrl: resolvedImageUrl,
    diseaseName: diseaseName.trim(),
    confidence: numericConfidence,
  });

  return res.status(201).json(newDiagnosis);
});

export const getUserHistory = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  if (!userId) {
    throw new apiError(401, 'Unauthorized');
  }

  const history = await Diagnosis.find({ user: userId }).sort({ createdAt: -1 });
  return res.status(200).json(history);
});
