import { Router } from 'express';
import multer from 'multer';
import { ImageController } from '../controllers/image.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const imageController = new ImageController();

// Multer 설정 (메모리 스토리지 사용)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB 제한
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

/**
 * 장소 이미지 업로드
 *
 * POST /api/places/:placeId/images
 *
 * 사용 시나리오:
 * - 사용자가 에디터에서 이미지 선택
 * - S3 업로드 + DB 저장
 * - imageId 반환하여 에디터에 {{IMAGE:imageId}} 삽입
 *
 * 인증: 필수 (로그인한 사용자)
 *
 * Request:
 * - Content-Type: multipart/form-data
 * - placeId: URL 경로에 포함
 * - file: 이미지 파일 (form file)
 *
 * Response (200):
 * {
 *   "id": 123,
 *   "placeId": 1,
 *   "s3Key": "place-images/abc123.jpg",
 *   "cdnUrl": "https://bucket.s3.region.amazonaws.com/place-images/abc123.jpg",
 *   "originalFilename": "photo.jpg",
 *   "fileSize": 12345,
 *   "mimeType": "image/jpeg",
 *   "createdAt": "2025-01-15T10:30:00Z"
 * }
 *
 * Response (400): 파일 누락 또는 유효하지 않은 placeId
 * Response (401): 인증 필요
 * Response (403): 권한 없음
 * Response (404): 장소를 찾을 수 없음
 */
router.post('/api/places/:placeId/images', upload.single('file'), (req, res) =>
  imageController.uploadImage(req, res),
);

/**
 * 이미지 삭제 (범용)
 *
 * DELETE /api/images/:imageId
 *
 * - 장소 이미지, 댓글 이미지 등 모든 이미지 삭제 가능
 * - imageId만으로 삭제 처리
 *
 * Response (200): 삭제 성공
 * Response (401): 인증 필요
 * Response (403): 권한 없음
 * Response (404): 이미지를 찾을 수 없음
 */
router.delete('/api/images/:imageId', authMiddleware, (req, res) =>
  imageController.deleteImage(req, res),
);

export default router;
