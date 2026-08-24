import { Router } from 'express';
import { followUser, unfollowUser } from '../controllers/follow.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/', followUser);
router.delete('/', unfollowUser);

export default router;