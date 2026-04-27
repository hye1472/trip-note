import { Router } from 'express';
import { PlaceController } from '../controllers/place.controller';
import { PlaceService } from '../services/place.service';

const router = Router();
const placeService = new PlaceService();
const placeController = new PlaceController(placeService);

/**
 * TODO: 공통
 * 1. 장소 리스트 조회 (완료)
 * 2. 장소 상세 조회 (완료)
 */
/**
 * TODO: 어드민 전용
 * 1. 장소 수정 (완료) - 모든 사용자의 장소 수정 가능
 * 2. 장소 삭제 (완료) - 모든 사용자의 장소 삭제 가능
 */
/**
 * TODO: 사용자 전용 (어드민도 동일하게 사용)
 * 1. 장소 추가 (완료) - 빈 레코드 생성
 * 2. 장소 수정 (완료) - 본인 장소만
 * 3. 장소 삭제 (완료) - 본인 장소 또는 어드민
 */

/**
 * Place 관련 라우트
 *
 * 장소 생성 플로우:
 * 1. POST /api/places - 빈 장소 레코드 생성 (임시저장 시작)
 * 2. POST /api/images/upload - 이미지 업로드 (placeId 포함)
 * 3. PUT /api/places/:id - 장소 정보 업데이트 및 게시 (isPublished = true)
 *
 * 임시저장:
 * - isPublished = false인 장소는 7일 후 자동 삭제 (크론잡)
 * - CASCADE 설정으로 연결된 이미지도 함께 삭제
 */

// [START place route]

// 공용
router.get('/api/places', (req, res) => placeController.getPlaces(req, res));
router.get('/api/places/:placeId', (req, res) => placeController.getPlaceDetail(req, res));

// 사용자 전용
/**
 * 장소 생성 (빈 레코드)
 *
 * POST /api/places
 *
 * 사용 시나리오:
 * - 사용자가 "장소 작성" 페이지에 진입할 때 즉시 호출
 * - placeId를 받아서 이후 이미지 업로드에 사용
 *
 * 인증: 필수 (로그인한 사용자)
 *
 * Request Body:
 * {
 *   "cityId": 1  // 필수: 장소가 속한 도시
 * }
 *
 * Response (201):
 * {
 *   "id": 123,
 *   "userId": 1,
 *   "cityId": 1,
 *   "isPublished": false,
 *   "createdAt": "2025-01-15T10:30:00Z",
 *   ...
 * }
 *
 * Response (400): cityId 누락 또는 유효성 검증 실패
 * Response (401): 인증 필요
 * Response (404): 도시를 찾을 수 없음
 */
router.post('/api/places', (req, res) => placeController.createPlace(req, res));

/**
 * 장소 업데이트
 *
 * PUT /api/places/:placeId
 *
 * 사용 시나리오:
 * - 사용자가 장소 정보 입력 후 "저장" 버튼 클릭
 * - 장소 정보 업데이트 및 게시
 *
 * 인증: 필수 (로그인한 사용자, 본인 장소만)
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
 *   "isPublic": true
 * }
 *
 * Response (200): 업데이트 성공
 * Response (400): 유효성 검증 실패
 * Response (401): 인증 필요
 * Response (403): 권한 없음
 * Response (404): 장소를 찾을 수 없음
 */
router.put('/api/places/:placeId', (req, res) => placeController.updatePlace(req, res));

/**
 * 장소 삭제
 *
 * DELETE /api/places/:placeId
 *
 * 권한:
 * - 일반 사용자: 본인이 작성한 장소만 삭제 가능
 * - 어드민: 모든 장소 삭제 가능
 */
router.delete('/api/places/:placeId', (req, res) => placeController.deletePlace(req, res));

// 어드민 전용
/**
 * 장소 수정 (어드민 전용)
 *
 * PUT /api/admin/places/:placeId
 *
 * 어드민은 모든 사용자의 장소를 수정할 수 있음
 * Request Body는 일반 사용자의 updatePlace와 동일
 */
router.put('/api/admin/places/:placeId', (req, res) => placeController.updateAdminPlace(req, res));

// [END place route]

export default router;
