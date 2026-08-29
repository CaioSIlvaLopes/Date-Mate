import { Router } from 'express';
import { getPublicProfile, updateProfile, toggleFollow } from '../controllers/user.controller';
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

router.use(authMiddleware);

router.put('/me', upload.single('avatar'), updateProfile);
router.get('/:id/profile', getPublicProfile);
router.post('/:id/follow', toggleFollow);

export default router;
