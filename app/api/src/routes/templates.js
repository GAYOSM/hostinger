import express from 'express';
import pb from '../utils/pocketbaseClient.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * GET /notifications/templates
 * Fetch notification templates for a school
 * Query: {school_id}
 */
router.get('/notifications/templates', async (req, res) => {
  const { school_id } = req.query;

  if (!school_id) {
    return res.status(400).json({ error: 'school_id is required' });
  }

  const templates = await pb.collection('notification_templates').getFullList({
    filter: `school_id = "${school_id}"`,
    sort: '-created',
  });

  res.json(templates);
});

/**
 * POST /notifications/templates
 * Create a new notification template
 * Body: {school_id, name, description, message, category}
 */
router.post('/notifications/templates', async (req, res) => {
  const { school_id, name, description, message, category } = req.body;

  // Validate required fields
  if (!school_id || !name || !message) {
    return res.status(400).json({
      error: 'Missing required fields: school_id, name, message',
    });
  }

  if (name.trim().length === 0 || message.trim().length === 0) {
    return res.status(400).json({
      error: 'name and message cannot be empty',
    });
  }

  // Validate admin role (assuming req.user has role)
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin role required' });
  }

  // Verify school_id matches user's school
  if (req.user?.school_id !== school_id) {
    return res.status(403).json({ error: 'Cannot create template for different school' });
  }

  const template = await pb.collection('notification_templates').create({
    school_id,
    name: name.trim(),
    description: description?.trim() || null,
    message: message.trim(),
    category: category || 'general',
    created_by: req.user?.id || 'system',
    created: new Date().toISOString(),
  });

  logger.info(`Template created: ${template.id} for school ${school_id}`);

  res.json(template);
});

/**
 * PUT /notifications/templates/:id
 * Update a notification template
 * Body: {name, description, message, category}
 */
router.put('/notifications/templates/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, message, category } = req.body;

  // Validate admin role
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin role required' });
  }

  // Fetch template
  const template = await pb.collection('notification_templates').getOne(id);

  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }

  // Verify school_id matches user's school
  if (req.user?.school_id !== template.school_id) {
    return res.status(403).json({ error: 'Cannot update template from different school' });
  }

  // Build update data
  const updateData = {};
  if (name !== undefined) updateData.name = name.trim();
  if (description !== undefined) updateData.description = description?.trim() || null;
  if (message !== undefined) updateData.message = message.trim();
  if (category !== undefined) updateData.category = category;
  updateData.updated = new Date().toISOString();

  const updated = await pb.collection('notification_templates').update(id, updateData);

  logger.info(`Template updated: ${id}`);

  res.json(updated);
});

/**
 * DELETE /notifications/templates/:id
 * Delete a notification template
 */
router.delete('/notifications/templates/:id', async (req, res) => {
  const { id } = req.params;

  // Validate admin role
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin role required' });
  }

  // Fetch template
  const template = await pb.collection('notification_templates').getOne(id);

  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }

  // Verify school_id matches user's school
  if (req.user?.school_id !== template.school_id) {
    return res.status(403).json({ error: 'Cannot delete template from different school' });
  }

  await pb.collection('notification_templates').delete(id);

  logger.info(`Template deleted: ${id}`);

  res.json({ success: true, message: 'Template deleted' });
});

export default router;