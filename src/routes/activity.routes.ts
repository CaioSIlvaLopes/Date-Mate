import { Router } from 'express';
import { createActivity, listActivities } from '../controllers/activity.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = path.resolve(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + '-' + file.originalname);
    }
  })
});

const router = Router();

// Todas as rotas abaixo deste middleware exigirão um Token JWT válido
router.use(authMiddleware);

router.post('/', upload.single('image'), createActivity);
router.get('/', listActivities);

export default router;