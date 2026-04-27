import { IsInt, IsOptional } from 'class-validator';

/**
 * 장소 생성 요청 DTO
 *
 * 사용 시나리오:
 * 1. 프론트엔드가 "장소 작성" 페이지에 진입하면 즉시 호출
 * 2. 빈 Place 레코드를 생성하여 placeId를 발급받음
 * 3. 이후 이미지 업로드 시 이 placeId를 사용
 *
 * 생성 시점:
 * - 사용자가 장소 작성 페이지 진입 시 (페이지 로드)
 * - 실제 데이터 입력 전에 먼저 Place 레코드가 생성됨
 *
 * 생성 후:
 * - isPublished = false (임시저장 상태)
 * - 7일 후에도 게시되지 않으면 크론잡이 자동 삭제
 */
export class CreatePlaceRequest {
  /**
   * 도시 ID (필수)
   * - 장소가 속한 도시
   * - cities 테이블의 id 참조
   */
  @IsInt()
  cityId!: number;
}
