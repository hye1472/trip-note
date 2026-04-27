import { IsString, IsInt, IsBoolean, IsOptional, IsNumber } from 'class-validator';

/**
 * 장소 업데이트 DTO
 *
 * 사용 시나리오:
 * - 사용자가 "저장" 버튼 클릭 시 호출
 * - 임시저장 상태(isPublished: false)에서 게시 상태(isPublished: true)로 변경
 *
 * Request Body:
 * {
 *   "title": "맛집",
 *   "content": "여기 좋아요 {{IMAGE:123}}",
 *   "thumbnailImageId": 123,
 *   "category": 1,
 *   "latitude": 37.123,
 *   "longitude": 127.456,
 *   "isPublished": true,
 *   "isPublic": true,
 *   "type": 0
 * }
 */
export class UpdatePlaceRequest {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsInt()
  thumbnailImageId?: number;

  @IsOptional()
  @IsInt()
  category?: number;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsInt()
  type?: number;
}
