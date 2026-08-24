import { Router } from 'express';
import { createActivity, listActivities } from '../controllers/activity.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Todas as rotas abaixo deste middleware exigirão um Token JWT válido
router.use(authMiddleware);

router.post('/', createActivity);
router.get('/', listActivities);

export default router;