import express from 'express';
import * as routingController from './routing.controller.js';
import { verifyToken, checkRole } from '../../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);

router.post('/configure', checkRole(['admin']), routingController.configureRoute);
router.post('/verify', routingController.verifyRoute);
router.delete('/delete', checkRole(['admin']), routingController.deleteRoute);

export default router;
