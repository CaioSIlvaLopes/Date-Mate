import { Router } from 'express';
import { saveActivity, removeSavedActivity, listMyWatchlist } from '../controllers/watchlist.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/', saveActivity);
router.delete('/', removeSavedActivity);
router.get('/', listMyWatchlist);

export default router;