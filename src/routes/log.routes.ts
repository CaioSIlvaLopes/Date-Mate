import { Router } from 'express';
import { createLog, listFeed, deleteLog, toggleLike, toggleSave, addComment, getComments } from '../controllers/log.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Protege todas as rotas de logs
router.use(authMiddleware);

router.post('/', createLog);
router.get('/feed', listFeed);
router.delete('/:id', deleteLog);

router.post('/:id/like', toggleLike);
router.post('/:id/save', toggleSave);
router.post('/:id/comments', addComment);
router.get('/:id/comments', getComments);

export default router;