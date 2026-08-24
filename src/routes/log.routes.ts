import { Router } from 'express';
import { createLog, listFeed } from '../controllers/log.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Protege todas as rotas de logs
router.use(authMiddleware);

router.post('/', createLog);
router.get('/feed', listFeed);

export default router;