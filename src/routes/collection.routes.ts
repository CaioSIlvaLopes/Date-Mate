import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { 
  createCollection, 
  getUserCollections, 
  addActivityToCollection 
} from '../controllers/collection.controller';

const collectionRoutes = Router();

collectionRoutes.post('/', authMiddleware, createCollection);
collectionRoutes.get('/user/:userId', authMiddleware, getUserCollections);
collectionRoutes.post('/:id/add-activity', authMiddleware, addActivityToCollection);

export { collectionRoutes };
