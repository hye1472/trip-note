import { Response } from 'express';
import { ImageService } from '../services/image.service';
import { AuthRequest } from '../middlewares/auth.middleware';

/**
 * Image 관련 컨트롤러
 */
export class ImageController {
  private imageService = new ImageService();

  /**
   * 장소 이미지 업로드 API
   *
   * 엔드포인트: POST /api/places/:placeId/images
   *
   * 사용 플로우:
   * 1. 사용자가 에디터에서 이미지 선택
   * 2. POST /api/places/:placeId/images { file }
   * 3. S3 업로드 + DB 저장
   * 4. { imageId, s3Key, cdnUrl } 반환
   * 5. 프론트가 에디터에 {{IMAGE:imageId}} 삽입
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
   * Response (403): 권한 없음 (본인 장소가 아님)
   * Response (404): 장소를 찾을 수 없음
   */
  async uploadImage(req: AuthRequest, res: Response) {
    // 1. 인증 확인
    const user = req.user;
    if (!user) {
      return res.error(401);
    }

    // 어드민 혹은 본인이 맞는지 확인은 서비스 레이어에서 처리

    // 2. placeId 확인 (URL params에서 가져옴)
    const placeId = Number(req.params.placeId);
    if (!placeId || isNaN(placeId)) {
      return res.error(400, '유효하지 않은 장소 ID입니다.');
    }

    // 3. 파일 확인
    if (!req.file) {
      return res.error(400, '이미지 파일이 필요합니다.');
    }

    // 4. 비즈니스 로직 실행
    try {
      const uploadedImage = await this.imageService.uploadPlaceImage(user.id, placeId, req.file);

      return res.success(uploadedImage, '이미지 업로드 성공');
    } catch (e: any) {
      return res.error(e);
    }
  }

  /**
   * 이미지 삭제 API (범용)
   *
   * 엔드포인트: DELETE /api/images/:imageId
   *
   * - 장소 이미지, 댓글 이미지 등 모든 이미지 삭제 가능
   * - imageId만으로 삭제 처리
   *
   * Response (200): 삭제 성공
   * Response (401): 인증 필요
   * Response (403): 권한 없음
   * Response (404): 이미지를 찾을 수 없음
   */
  async deleteImage(req: AuthRequest, res: Response) {
    // 1. 인증 확인
    const user = req.user;
    if (!user) {
      return res.error(401);
    }

    // 2. imageId 파싱
    const imageId = Number(req.params.imageId);
    if (isNaN(imageId)) {
      return res.error(400, '유효하지 않은 이미지 ID입니다.');
    }

    // 3. 비즈니스 로직 실행
    try {
      await this.imageService.deletePlaceImage(user.id, imageId);

      return res.success(null, '이미지 삭제 성공');
    } catch (e: any) {
      return res.error(e);
    }
  }
}
