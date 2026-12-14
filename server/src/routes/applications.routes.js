import { Router } from 'express';
import {
  getApplications,
  createApplication,
} from '../controllers/applications.controller.js';

const router = Router();

router.get('/', getApplications);
router.post('/', createApplication);

export default router;
