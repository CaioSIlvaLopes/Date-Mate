import { Router } from 'express';
import { searchGooglePlaces } from '../controllers/places.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/search', searchGooglePlaces);

export default router;