import { AppDataSource } from '../data-source';
import { PlaceImage } from '../entities/placeImages.entity';
import { Place } from '../entities/places.entity';
import { S3Service } from './s3.service';
import { s3Client } from '../config/s3';
import { S3DIRECTORIES } from '../constants/s3Directory.constant';
import { CustomError } from '../utils/customError';

/**
 * Image 관련 비즈니스 로직을 처리하는 서비스
 *
 * 주요 역할:
 * - 이미지 업로드 (S3 + DB 저장)
 * - 이미지 삭제
 * - CDN URL 생성
 */
export class ImageService {
  private placeImageRepo = AppDataSource.getRepository(PlaceImage);
  private placeRepo = AppDataSource.getRepository(Place);
  private s3Service = new S3Service(s3Client);

  /**
   * 이미지 업로드 (S3 + DB 저장)
   *
   * 플로우:
   * 1. S3에 이미지 업로드
   * 2. place_images 테이블에 저장
   * 3. CDN URL 반환
   *
   * @param userId - 업로드하는 사용자 ID (권한 확인용)
   * @param placeId - 이미지가 속한 장소 ID
   * @param file - Multer 파일 객체
   * @returns 저장된 PlaceImage 엔티티 (imageId, s3Key, cdnUrl 포함)
   * @throws 404 - 장소를 찾을 수 없음
   * @throws 403 - 권한 없음 (본인 장소가 아님)
   */
  async uploadPlaceImage(
    userId: number,
    placeId: number,
    file: Express.Multer.File,
  ): Promise<PlaceImage & { cdnUrl: string }> {
    // 1. 장소 존재 여부 및 권한 확인
    const place = await this.placeRepo.findOne({
      where: { id: placeId },
    });

    if (!place) {
      throw new CustomError(404, '존재하지 않는 장소입니다.');
    }

    if (place.userId !== userId) {
      throw new CustomError(403, '본인이 작성한 장소에만 이미지를 업로드할 수 있습니다.');
    }

    // 2. S3에 업로드
    const cdnUrl = await this.s3Service.uploadFile(file, S3DIRECTORIES.PLACE_IMAGES);

    // 3. S3 키 추출 (URL에서 버킷명 이후 부분)
    const s3Key = this.extractS3KeyFromUrl(cdnUrl);

    // 4. DB에 저장
    const placeImage = this.placeImageRepo.create({
      placeId,
      s3Key,
      originalFilename: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
    });

    const savedImage = await this.placeImageRepo.save(placeImage);

    // 5. CDN URL 추가하여 반환
    return {
      ...savedImage,
      cdnUrl,
    };
  }

  /**
   * URL에서 S3 키 추출
   *
   * 지원 형식:
   * - S3 직접: https://bucket.s3.region.amazonaws.com/place-images/abc.jpg
   * - CloudFront: https://xxx.cloudfront.net/place-images/abc.jpg
   *
   * @returns place-images/abc.jpg
   */
  private extractS3KeyFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      // 경로에서 맨 앞 '/' 제거
      return urlObj.pathname.substring(1);
    } catch {
      throw new CustomError(500, 'CDN URL 파싱에 실패했습니다.');
    }
  }

  /**
   * 이미지 삭제 (S3 + DB)
   *
   * @param userId - 삭제하는 사용자 ID (권한 확인용)
   * @param imageId - 삭제할 이미지 ID
   * @throws 404 - 이미지를 찾을 수 없음
   * @throws 403 - 권한 없음
   */
  async deletePlaceImage(userId: number, imageId: number): Promise<void> {
    // 1. 이미지 조회 (장소 정보 포함)
    const image = await this.placeImageRepo.findOne({
      where: { id: imageId },
      relations: ['place'],
    });

    if (!image) {
      throw new CustomError(404, '존재하지 않는 이미지입니다.');
    }

    // 2. 권한 확인
    if (image.place.userId !== userId) {
      throw new CustomError(403, '본인이 작성한 장소의 이미지만 삭제할 수 있습니다.');
    }

    // 3. DB에서 먼저 삭제
    await this.placeImageRepo.remove(image);

    // 4. S3에서 삭제
    try {
      await this.s3Service.deleteFile(image.s3Key);
    } catch (error) {
      // S3 삭제 실패는 로깅만 하고 무시 (DB는 이미 삭제됨)
      console.error('S3 파일 삭제 실패:', error);
    }
  }
}
