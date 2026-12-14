import { Router } from 'express';
import healthRoutes from './health.routes.js';
import itemsRoutes from './items.routes.js';
import applicationsRoutes from './applications.routes.js';
import searchRoutes from './search.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/items', itemsRoutes);
router.use('/applications', applicationsRoutes);
router.use('/search', searchRoutes);

export default router;
