import { Router } from 'express';
import multer from 'multer';
import { UserController } from '../controllers/user.controller';
import { UserService } from '../services/user.service';
import { S3Service } from '../services/s3.service';
import { s3Client } from '../config/s3';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const s3Service = new S3Service(s3Client);
const userService = new UserService(s3Service);
const userController = new UserController(userService);

// Multer 설정 (메모리 스토리지)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB 제한
  },
  fileFilter: (req, file, cb) => {
    // 이미지 파일만 허용
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('이미지 파일만 업로드 가능합니다.'));
    }
  },
});

router.get('/api/userinfo', authMiddleware, (req, res) =>
  userController.getUserInfo(req, res),
);

router.patch(
  '/api/userinfo',
  authMiddleware,
  upload.single('profileImage'),
  (req, res) => userController.updateUserInfo(req, res),
);

export default router;
