import { Router } from 'express';
import healthCheck from './health-check.js';
import notificationsRouter from './notifications.js';
import templatesRouter from './templates.js';

const router = Router();

export default () => {
    router.get('/health', healthCheck);
    router.use('/notifications', notificationsRouter);
    router.use('/templates', templatesRouter);

    return router;
};