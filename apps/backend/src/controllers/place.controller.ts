import { Request, Response } from 'express';
import { PlaceService } from '../services/place.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { CreatePlaceRequest } from '../dto/request/CreatePlaceRequest.dto';
import { UpdatePlaceRequest } from '../dto/request/UpdatePlaceRequest.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { USER_ROLE } from '../constants/users.constant';

export class PlaceController {
  constructor(private placeService: PlaceService) {}

  /**
   * 장소 리스트 조회
   * - 로그인: 내 장소 + 어드민 공개 장소
   * - 비로그인: 어드민 공개 장소만
   */
  async getPlaces(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id; // 로그인 안 했으면 undefined
      const data = await this.placeService.getPlaces(userId);

      return res.success(data, '장소 리스트 조회 성공');
    } catch (e: any) {
      return res.error(500, '장소 리스트 조회 실패');
    }
  }

  /**
   * 장소 상세 조회
   */
  async getPlaceDetail(req: AuthRequest, res: Response) {
    // Express 5에서 req.params 값이 string | string[] 타입이라 명시적 캐스팅 필요.
    // 단일 라우트 파라미터는 항상 string이므로 안전.
    const placeId = req.params.placeId as string;

    if (!placeId) return res.error(400, '유효하지 않은 장소 ID입니다.');
    try {
      const userId = req.user?.id;
      const data = await this.placeService.getPlaceDetail(placeId, userId);

      return res.success(data, '장소 상세 조회 성공');
    } catch (e: any) {
      return res.error({ e });
    }
  }

  /**
   * 장소 생성 API (사용자용 - 빈 레코드)
   *
   * 엔드포인트: POST /api/places
   *
   * 사용 플로우:
   * 1. 프론트엔드: 사용자가 "장소 작성" 페이지 진입
   * 2. 프론트엔드: POST /api/places { cityId: 1 } 호출
   * 3. 백엔드: 빈 Place 레코드 생성 (isPublished = false)
   * 4. 백엔드: PlaceId 반환
   * 5. 프론트엔드: placeId = 123 저장
   * 6. 프론트엔드: 이미지 업로드 시 placeId를 함께 전송
   * @param req - Express 요청 객체 (AuthRequest)
   * @param res - Express 응답 객체
   */
  async createPlace(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user) {
      return res.error(401);
    }

    const dto = plainToClass(CreatePlaceRequest, req.body);
    const errors = await validate(dto);

    if (errors.length > 0) {
      return res.error(400, 'Validation failed');
    }

    try {
      const place = await this.placeService.createPlace(user.id, dto);
      return res.created(place, 'created');
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'City not found') {
          return res.error(404);
        }
      }

      console.error('Place 생성 중 에러:', error);
      return res.error(500);
    }
  }

  /**
   * 장소 업데이트 API
   *
   * 엔드포인트: PUT /api/places/:placeId
   *
   * 사용 플로우:
   * 1. 사용자가 장소 정보 입력 완료 후 "저장" 버튼 클릭
   * 2. PUT /api/places/123 호출
   * 3. 장소 정보 업데이트 및 게시 (isPublished = true)
   */
  async updatePlace(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user) {
      return res.error(401);
    }

    const placeId = Number(req.params.placeId);
    if (isNaN(placeId)) {
      return res.error(400, '유효하지 않은 장소 ID입니다.');
    }

    const dto = plainToClass(UpdatePlaceRequest, req.body);
    const errors = await validate(dto);

    if (errors.length > 0) {
      return res.error(400, 'Validation failed');
    }

    try {
      const updatedPlace = await this.placeService.updatePlace(user.id, placeId, dto);

      return res.success(updatedPlace, '장소 업데이트 성공');
    } catch (e: any) {
      return res.error({ e });
    }
  }

  /**
   * 장소 삭제
   * - 본인 장소 또는 어드민 권한 필요
   */
  async deletePlace(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user) {
      return res.error(401);
    }

    const placeId = Number(req.params.placeId);
    if (isNaN(placeId)) {
      return res.error(400, '유효하지 않은 장소 ID입니다.');
    }

    try {
      await this.placeService.deletePlace(user.id, placeId, user.role);
      return res.success(null, '장소 삭제 성공');
    } catch (e: any) {
      return res.error({ e });
    }
  }

  /**
   * 장소 수정 (어드민 전용)
   * - 어드민은 모든 사용자의 장소를 수정할 수 있음
   */
  async updateAdminPlace(req: AuthRequest, res: Response) {
    const user = req.user;
    if (!user || user.role !== USER_ROLE.ADMIN) {
      return res.error(403);
    }

    const placeId = Number(req.params.placeId);
    if (isNaN(placeId)) {
      return res.error(400, '유효하지 않은 장소 ID입니다.');
    }

    const dto = plainToClass(UpdatePlaceRequest, req.body);
    const errors = await validate(dto);

    if (errors.length > 0) {
      return res.error(400, 'Validation failed');
    }

    try {
      const updatedPlace = await this.placeService.updateAdminPlace(placeId, dto, user.role);

      return res.success(updatedPlace, '장소 수정 성공');
    } catch (e: any) {
      return res.error({ e });
    }
  }
}
