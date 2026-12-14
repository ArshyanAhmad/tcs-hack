import { Router } from 'express';
import { searchApplications } from '../controllers/applications.controller.js';

const router = Router();

router.post('/', searchApplications);

export default router;
