import Application, { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  escapeRegex,
  isValidObjectId,
  validateApplicationInput,
} from '../utils/validators.js';

const SORT_OPTIONS = {
  newest: { applicationDate: -1, createdAt: -1 },
  '-applicationDate': { applicationDate: -1, createdAt: -1 },
  oldest: { applicationDate: 1, createdAt: 1 },
  applicationDate: { applicationDate: 1, createdAt: 1 },
};

function buildApplicationFilter(userId, query) {
  const filter = { user: userId };

  if (query.status && query.status !== 'All') {
    if (!APPLICATION_STATUSES.includes(query.status)) {
      throw new ApiError(
        400,
        `Invalid status filter. Allowed values: ${APPLICATION_STATUSES.join(', ')}.`
      );
    }
    filter.status = query.status;
  }

  if (query.jobType && query.jobType !== 'All') {
    if (!JOB_TYPES.includes(query.jobType)) {
      throw new ApiError(
        400,
        `Invalid job type filter. Allowed values: ${JOB_TYPES.join(', ')}.`
      );
    }
    filter.jobType = query.jobType;
  }

  if (typeof query.search === 'string' && query.search.trim()) {
    const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ companyName: pattern }, { jobRole: pattern }];
  }

  return filter;
}

function resolveSortOption(sortParam) {
  if (!sortParam) {
    return SORT_OPTIONS.newest;
  }

  const sortOption = SORT_OPTIONS[sortParam];
  if (!sortOption) {
    throw new ApiError(
      400,
      'Invalid sort parameter. Allowed values: newest, oldest, -applicationDate, applicationDate.'
    );
  }

  return sortOption;
}

/**
 * @route   POST /api/applications
 * @access  Private
 */
export const createApplication = asyncHandler(async (req, res) => {
  const validation = validateApplicationInput(req.body, { isUpdate: false });
  if (!validation.isValid) {
    throw new ApiError(400, validation.errors[0], validation.errors);
  }

  // Always derive ownership from the authenticated session, never from req.body.
  const application = await Application.create({
    ...validation.payload,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Application created successfully.',
    data: { application },
  });
});

/**
 * @route   GET /api/applications
 * @access  Private
 */
export const getApplications = asyncHandler(async (req, res) => {
  const filter = buildApplicationFilter(req.user._id, req.query);
  const sortOption = resolveSortOption(req.query.sort);

  const applications = await Application.find(filter).sort(sortOption);

  res.status(200).json({
    success: true,
    count: applications.length,
    data: { applications },
  });
});

/**
 * @route   GET /api/applications/stats
 * @access  Private
 */
export const getApplicationStats = asyncHandler(async (req, res) => {
  const groupedStats = await Application.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const stats = {
    total: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  };

  for (const item of groupedStats) {
    if (Object.hasOwn(stats, item._id)) {
      stats[item._id] = item.count;
      stats.total += item.count;
    }
  }

  const recentApplications = await Application.find({ user: req.user._id })
    .sort({ applicationDate: -1, createdAt: -1 })
    .limit(5);

  res.status(200).json({
    success: true,
    data: {
      stats,
      recentApplications,
    },
  });
});

/**
 * @route   GET /api/applications/:id
 * @access  Private
 */
export const getApplicationById = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid application ID format.');
  }

  // Scope lookup by both _id and user so non-existent and unauthorized records both return 404.
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  res.status(200).json({
    success: true,
    data: { application },
  });
});

/**
 * @route   PUT /api/applications/:id
 * @access  Private
 */
export const updateApplication = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid application ID format.');
  }

  const validation = validateApplicationInput(req.body, { isUpdate: true });
  if (!validation.isValid) {
    throw new ApiError(400, validation.errors[0], validation.errors);
  }

  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: validation.payload },
    { new: true, runValidators: true }
  );

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Application updated successfully.',
    data: { application },
  });
});

/**
 * @route   DELETE /api/applications/:id
 * @access  Private
 */
export const deleteApplication = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid application ID format.');
  }

  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully.',
    data: { id: application._id },
  });
});
