import mongoose from 'mongoose';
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

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 6));
  const skip = (page - 1) * limit;

  const objectId = mongoose.Types.ObjectId.isValid(userId)
    ? new mongoose.Types.ObjectId(userId)
    : userId;

  const [history, total, statsResult] = await Promise.all([
    Diagnosis.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Diagnosis.countDocuments({ user: userId }),
    Diagnosis.aggregate([
      { $match: { user: objectId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          avgConfidence: { $avg: '$confidence' },
          healthyCount: {
            $sum: {
              $cond: [
                {
                  $regexMatch: {
                    input: '$diseaseName',
                    regex: /healthy/i,
                  },
                },
                1,
                0,
              ],
            },
          },
          infectedCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $not: [{ $regexMatch: { input: '$diseaseName', regex: /healthy/i } }] },
                    { $not: [{ $regexMatch: { input: '$diseaseName', regex: /non[_\s]leaf/i } }] },
                    { $not: [{ $regexMatch: { input: '$diseaseName', regex: /unknown/i } }] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const totalPages = Math.ceil(total / limit) || 1;
  const userStats = statsResult[0] || {
    total: total || 0,
    healthyCount: 0,
    infectedCount: 0,
    avgConfidence: 0,
  };

  const avgConf = Number(userStats.avgConfidence || 0);
  const normalizedAvgConf = avgConf > 1 ? Math.round(avgConf) : Math.round(avgConf * 100);

  return res.status(200).json({
    success: true,
    history,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    stats: {
      total: userStats.total || total,
      healthyCount: userStats.healthyCount || 0,
      infectedCount: userStats.infectedCount || 0,
      avgConfidence: Number.isFinite(normalizedAvgConf) ? normalizedAvgConf : 0,
    },
  });
});
