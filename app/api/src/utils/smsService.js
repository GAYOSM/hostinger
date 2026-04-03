import 'dotenv/config';
import pb from './pocketbaseClient.js';
import logger from './logger.js';

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

class SMSService {
  constructor() {
    this.accountSid = TWILIO_ACCOUNT_SID;
    this.authToken = TWILIO_AUTH_TOKEN;
    this.fromNumber = TWILIO_PHONE_NUMBER;

    if (!this.accountSid || !this.authToken || !this.fromNumber) {
      logger.warn('SMS Service: Missing Twilio credentials in environment variables');
    }
  }

  /**
   * Validates a phone number format
   * @param {string} phoneNumber - Phone number to validate
   * @returns {boolean} - True if valid, false otherwise
   */
  validatePhoneNumber(phoneNumber) {
    if (!phoneNumber || typeof phoneNumber !== 'string') {
      return false;
    }

    // International phone number validation pattern
    // Validates: +[country code (1-3 digits)][phone number (6-14 digits)]
    // Examples: +1234567890, +44123456789, +33612345678
    const phoneRegex = /^\+\d{1,3}\d{6,14}$/;

    return phoneRegex.test(phoneNumber.trim());
  }

  /**
   * Sends an SMS message
   * @param {string} toNumber - Recipient phone number
   * @param {string} message - Message content
   * @returns {Promise<Object>} - Response from Twilio API
   */
  async sendSMS(toNumber, message) {
    if (!this.validatePhoneNumber(toNumber)) {
      throw new Error(`Invalid phone number format: ${toNumber}. Expected format: +[country code][number]`);
    }

    if (!message || typeof message !== 'string') {
      throw new Error('Message must be a non-empty string');
    }

    if (!this.accountSid || !this.authToken || !this.fromNumber) {
      throw new Error('SMS Service is not properly configured. Missing Twilio credentials.');
    }

    try {
      const auth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64');

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            From: this.fromNumber,
            To: toNumber,
            Body: message,
          }).toString(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Twilio API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }

      const data = await response.json();
      logger.info(`SMS sent successfully to ${toNumber}. SID: ${data.sid}`);
      return data;
    } catch (error) {
      logger.error(`Failed to send SMS to ${toNumber}:`, error.message);
      throw error;
    }
  }
}

const smsService = new SMSService();

/**
 * Validates a phone number format
 * @param {string} phoneNumber - Phone number to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const validatePhoneNumber = (phoneNumber) => {
  return smsService.validatePhoneNumber(phoneNumber);
};

/**
 * Sends an SMS notification and logs it to PocketBase
 * @param {string} toNumber - Recipient phone number
 * @param {string} message - Message content
 * @param {string} schoolId - School ID for tracking
 * @param {string} studentId - Student ID (optional)
 * @param {string} userId - User ID who initiated the send
 * @returns {Promise<Object>} - Result with success status and notification record
 */
export const sendSMS = async (toNumber, message, schoolId, studentId = null, userId = 'system') => {
  try {
    // Send SMS via Twilio
    const twilioResponse = await smsService.sendSMS(toNumber, message);

    // Log notification to PocketBase
    const notification = await pb.collection('notifications').create({
      school_id: schoolId,
      student_id: studentId,
      phone_number: toNumber,
      message,
      status: 'sent',
      twilio_sid: twilioResponse.sid,
      created_by: userId,
      created: new Date().toISOString(),
    });

    return {
      success: true,
      notification_id: notification.id,
      twilio_sid: twilioResponse.sid,
      message: 'SMS sent successfully',
    };
  } catch (error) {
    logger.error(`Failed to send SMS to ${toNumber}:`, error.message);

    // Log failed notification to PocketBase
    try {
      const failedNotification = await pb.collection('notifications').create({
        school_id: schoolId,
        student_id: studentId,
        phone_number: toNumber,
        message,
        status: 'failed',
        error_message: error.message,
        created_by: userId,
        created: new Date().toISOString(),
      });

      return {
        success: false,
        notification_id: failedNotification.id,
        error: error.message,
      };
    } catch (dbError) {
      logger.error('Failed to log notification to database:', dbError.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }
};

/**
 * Retries a failed SMS notification (up to 3 times)
 * @param {string} notificationId - Notification ID to retry
 * @param {string} userId - User ID who initiated the retry
 * @returns {Promise<Object>} - Result with retry status
 */
export const retrySMS = async (notificationId, userId = 'system') => {
  try {
    // Fetch the notification
    const notification = await pb.collection('notifications').getOne(notificationId);

    if (!notification) {
      throw new Error('Notification not found');
    }

    // Check retry count
    const retryCount = notification.retry_count || 0;
    if (retryCount >= 3) {
      return {
        success: false,
        error: 'Maximum retry attempts (3) exceeded',
      };
    }

    // Retry sending SMS
    const twilioResponse = await smsService.sendSMS(
      notification.phone_number,
      notification.message
    );

    // Update notification
    const updated = await pb.collection('notifications').update(notificationId, {
      status: 'sent',
      twilio_sid: twilioResponse.sid,
      retry_count: retryCount + 1,
      last_retry: new Date().toISOString(),
      retried_by: userId,
    });

    logger.info(`Notification ${notificationId} retried successfully`);

    return {
      success: true,
      notification_id: updated.id,
      twilio_sid: twilioResponse.sid,
      retry_count: retryCount + 1,
      message: 'SMS retried successfully',
    };
  } catch (error) {
    logger.error(`Failed to retry notification ${notificationId}:`, error.message);

    // Update notification with retry failure
    try {
      const retryCount = (await pb.collection('notifications').getOne(notificationId)).retry_count || 0;
      await pb.collection('notifications').update(notificationId, {
        retry_count: retryCount + 1,
        last_retry: new Date().toISOString(),
        retried_by: userId,
      });
    } catch (updateError) {
      logger.error('Failed to update notification retry count:', updateError.message);
    }

    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Checks if school has exceeded SMS rate limit (100 SMS per minute)
 * @param {string} schoolId - School ID to check
 * @returns {Promise<boolean>} - True if rate limit exceeded, false otherwise
 */
export const checkRateLimit = async (schoolId) => {
  try {
    // Get current time and 1 minute ago
    const now = new Date();
    const oneMinuteAgo = new Date(now.getTime() - 60000);

    // Count SMS sent in the last minute
    const records = await pb.collection('notifications').getFullList({
      filter: `school_id = "${schoolId}" && created >= "${oneMinuteAgo.toISOString()}" && status = "sent"`,
    });

    // Rate limit: 100 SMS per minute per school
    const rateLimitThreshold = 100;
    return records.length >= rateLimitThreshold;
  } catch (error) {
    logger.error(`Error checking rate limit for school ${schoolId}:`, error.message);
    // On error, allow the request to proceed (fail open)
    return false;
  }
};

export default smsService;