import express from 'express';
import pb from '../utils/pocketbaseClient.js';
import logger from '../utils/logger.js';
import {
  sendSMS,
  retrySMS,
  validatePhoneNumber,
  checkRateLimit,
} from '../utils/smsService.js';

const router = express.Router();

/**
 * POST /send-sms
 * Send SMS to a single parent
 * Body: {student_id, parent_phone, message, school_id}
 */
router.post('/send-sms', async (req, res) => {
  const { student_id, parent_phone, message, school_id } = req.body;

  // Validate required fields
  if (!parent_phone || !message || !school_id) {
    return res.status(400).json({
      error: 'Missing required fields: parent_phone, message, school_id',
    });
  }

  if (!validatePhoneNumber(parent_phone)) {
    return res.status(400).json({
      error: 'Invalid phone number format. Use E.164 format (e.g., +1234567890)',
    });
  }

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  // Get current user (assuming auth middleware sets req.user)
  const userId = req.user?.id || 'system';

  // Send SMS
  const result = await sendSMS(
    parent_phone,
    message,
    school_id,
    student_id,
    userId
  );

  res.json(result);
});

/**
 * POST /send-bulk-sms
 * Send SMS to multiple students with batch processing and rate limiting
 * Body: {student_ids, message, school_id}
 */
router.post('/send-bulk-sms', async (req, res) => {
  const { student_ids, message, school_id } = req.body;

  // Validate required fields
  if (!Array.isArray(student_ids) || student_ids.length === 0) {
    return res.status(400).json({
      error: 'student_ids must be a non-empty array',
    });
  }

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  if (!school_id) {
    return res.status(400).json({ error: 'school_id is required' });
  }

  // Check rate limit before processing
  const rateLimitExceeded = await checkRateLimit(school_id);
  if (rateLimitExceeded) {
    return res.status(429).json({
      error: 'Rate limit exceeded: Maximum 100 SMS per minute per school',
    });
  }

  const userId = req.user?.id || 'system';
  const campaignId = `campaign_${Date.now()}`;
  let sentCount = 0;
  let failedCount = 0;
  const results = [];

  // Process in batches of 10
  const batchSize = 10;
  for (let i = 0; i < student_ids.length; i += batchSize) {
    const batch = student_ids.slice(i, i + batchSize);

    // Process batch in parallel
    const batchPromises = batch.map(async (studentId) => {
      try {
        // Fetch student to get parent phone
        const student = await pb.collection('students').getOne(studentId);
        if (!student || !student.parent_phone) {
          logger.warn(`Student ${studentId} has no parent phone number`);
          failedCount++;
          return { studentId, success: false, error: 'No parent phone' };
        }

        const result = await sendSMS(
          student.parent_phone,
          message,
          school_id,
          studentId,
          userId
        );

        if (result.success) {
          sentCount++;
        } else {
          failedCount++;
        }

        results.push({
          studentId,
          ...result,
        });
      } catch (error) {
        logger.error(`Failed to send SMS to student ${studentId}:`, error.message);
        failedCount++;
        results.push({
          studentId,
          success: false,
          error: error.message,
        });
      }
    });

    await Promise.all(batchPromises);
  }

  // Log campaign
  try {
    await pb.collection('sms_campaigns').create({
      campaign_id: campaignId,
      school_id,
      message,
      total_count: student_ids.length,
      sent_count: sentCount,
      failed_count: failedCount,
      created_by: userId,
      created: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Failed to log campaign:', error.message);
  }

  res.json({
    success: failedCount === 0,
    sent_count: sentCount,
    failed_count: failedCount,
    campaign_id: campaignId,
    results,
  });
});

/**
 * GET /notifications
 * Fetch notifications with filters and pagination
 * Query: {student_id, status, date_from, date_to, school_id, page, limit}
 */
router.get('/notifications', async (req, res) => {
  const {
    student_id,
    status,
    date_from,
    date_to,
    school_id,
    page = 1,
    limit = 20,
  } = req.query;

  if (!school_id) {
    return res.status(400).json({ error: 'school_id is required' });
  }

  // Build filter
  const filters = [`school_id = "${school_id}"`];

  if (student_id) {
    filters.push(`student_id = "${student_id}"`);
  }

  if (status) {
    filters.push(`status = "${status}"`);
  }

  if (date_from) {
    filters.push(`created >= "${date_from}"`);
  }

  if (date_to) {
    filters.push(`created <= "${date_to}"`);
  }

  const filterString = filters.join(' && ');

  const records = await pb.collection('notifications').getList(page, limit, {
    filter: filterString,
    sort: '-created',
  });

  res.json({
    items: records.items,
    page: records.page,
    perPage: records.perPage,
    totalItems: records.totalItems,
    totalPages: records.totalPages,
  });
});

/**
 * POST /notifications/resend
 * Retry failed SMS notification (up to 3 times)
 * Body: {notification_id}
 */
router.post('/notifications/resend', async (req, res) => {
  const { notification_id } = req.body;

  if (!notification_id) {
    return res.status(400).json({ error: 'notification_id is required' });
  }

  const userId = req.user?.id || 'system';

  const result = await retrySMS(notification_id, userId);

  res.json(result);
});

/**
 * PUT /notifications/preferences
 * Create or update notification preferences for a user
 * Body: {user_id, sms_enabled, low_attendance_alert, marks_notification, preferred_phone}
 */
router.put('/notifications/preferences', async (req, res) => {
  const {
    user_id,
    sms_enabled,
    low_attendance_alert,
    marks_notification,
    preferred_phone,
  } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: 'user_id is required' });
  }

  // Check if preferences exist
  let preferences;
  try {
    preferences = await pb
      .collection('notification_preferences')
      .getFirstListItem(`user_id = "${user_id}"`);
  } catch (error) {
    preferences = null;
  }

  const data = {
    user_id,
    sms_enabled: sms_enabled !== undefined ? sms_enabled : true,
    low_attendance_alert: low_attendance_alert !== undefined ? low_attendance_alert : true,
    marks_notification: marks_notification !== undefined ? marks_notification : true,
    preferred_phone: preferred_phone || null,
    updated: new Date().toISOString(),
  };

  if (preferences) {
    // Update existing
    const updated = await pb
      .collection('notification_preferences')
      .update(preferences.id, data);
    res.json(updated);
  } else {
    // Create new
    const created = await pb.collection('notification_preferences').create(data);
    res.json(created);
  }
});

/**
 * GET /notifications/stats
 * Get delivery statistics and charts data
 * Query: {school_id, date_from, date_to}
 */
router.get('/notifications/stats', async (req, res) => {
  const { school_id, date_from, date_to } = req.query;

  if (!school_id) {
    return res.status(400).json({ error: 'school_id is required' });
  }

  // Build filter
  const filters = [`school_id = "${school_id}"`];

  if (date_from) {
    filters.push(`created >= "${date_from}"`);
  }

  if (date_to) {
    filters.push(`created <= "${date_to}"`);
  }

  const filterString = filters.join(' && ');

  // Fetch all notifications for the period
  const records = await pb.collection('notifications').getFullList({
    filter: filterString,
  });

  // Calculate stats
  const totalSent = records.length;
  const sentCount = records.filter((r) => r.status === 'sent').length;
  const failedCount = records.filter((r) => r.status === 'failed').length;
  const pendingCount = records.filter((r) => r.status === 'pending').length;
  const successRate = totalSent > 0 ? ((sentCount / totalSent) * 100).toFixed(2) : 0;

  // Group by date for charts
  const chartData = {};
  records.forEach((record) => {
    const date = record.created.split('T')[0];
    if (!chartData[date]) {
      chartData[date] = { sent: 0, failed: 0, pending: 0 };
    }
    chartData[date][record.status]++;
  });

  res.json({
    summary: {
      total_sent: totalSent,
      success_count: sentCount,
      failed_count: failedCount,
      pending_count: pendingCount,
      success_rate: parseFloat(successRate),
    },
    chart_data: chartData,
  });
});

export default router;