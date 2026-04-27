import { AppDataSource } from '../data-source';
import { Place } from '../entities/places.entity';
import { City } from '../entities/cities.entity';
import { CreatePlaceRequest } from '../dto/request/CreatePlaceRequest.dto';
import { UpdatePlaceRequest } from '../dto/request/UpdatePlaceRequest.dto';
import { CreatePlaceResponse } from '../dto/response/CreatePlaceResponse.dto';
import { CustomError } from '../utils/customError';
import { USER_ROLE } from '../constants/users.constant';

/**
 * Place 관련 비즈니스 로직을 처리하는 서비스
 *
 * 주요 역할:
 * - 장소 생성/수정/삭제
 * - 장소 조회 (이미지 포함)
 * - 임시저장 장소 관리
 */
export class PlaceService {
  private placeRepo = AppDataSource.getRepository(Place);
  private cityRepo = AppDataSource.getRepository(City);

  /**
   * 장소 리스트 조회
   * - 로그인 시: 내 장소 + 어드민이 작성한 공개 장소
   * - 비로그인 시: 어드민이 작성한 공개 장소만
   * @param userId - 현재 사용자 ID (옵션)
   * @returns Place[] with isMyPlace flag
   */
  async getPlaces(userId?: number) {
    const queryBuilder = this.placeRepo
      .createQueryBuilder('place')
      .leftJoinAndSelect('place.user', 'user')
      .leftJoinAndSelect('place.images', 'images')
      .select(['place', 'images', 'user.id', 'user.nickname', 'user.profileImage', 'user.role']);

    if (userId) {
      // 로그인 시: 어드민 공개 장소 OR 내 장소
      queryBuilder.where(
        '(place.isPublished = true AND user.role = :adminRole) OR place.userId = :userId',
        { adminRole: USER_ROLE.ADMIN, userId },
      );
    } else {
      // 비로그인 시: 어드민 공개 장소만
      queryBuilder.where('place.isPublished = true AND user.role = :adminRole', {
        adminRole: USER_ROLE.ADMIN,
      });
    }

    const places = await queryBuilder.getMany();

    // 각 장소에 isMyPlace 플래그 추가
    return places.map((place) => ({
      ...place,
      isMyPlace: userId ? place.userId === userId : false,
    }));
  }

  /**
   * 장소 상세 조회
   * @param placeId
   * @param userId - 현재 사용자 ID (옵션)
   * @return Place with isMyPlace flag
   */
  async getPlaceDetail(placeId: string, userId?: number) {
    const place = await this.placeRepo
      .createQueryBuilder('place')
      .leftJoinAndSelect('place.user', 'user')
      .leftJoinAndSelect('place.images', 'images')
      .select(['place', 'images', 'user.id', 'user.nickname', 'user.profileImage', 'user.role'])
      .where('place.id = :placeId', { placeId: Number(placeId) })
      .getOne();

    if (!place) throw new CustomError(404, '존재하지 않는 장소입니다.');

    // 권한 체크: 비공개 장소는 본인만 조회 가능
    if (!place.isPublished && place.userId !== userId) {
      throw new CustomError(403, '접근 권한이 없습니다.');
    }

    return {
      ...place,
      isMyPlace: userId ? place.userId === userId : false,
    };
  }

  /**
   * 빈 장소 레코드 생성 (사용자용)
   *
   * 사용 시나리오:
   * 1. 프론트엔드가 "장소 작성" 페이지에 진입
   * 2. 즉시 빈 Place 레코드 생성
   * 3. placeId를 반환받아 이후 이미지 업로드에 사용
   * @param userId - 작성자 ID (인증된 사용자)
   * @param dto - 장소 생성 요청 데이터 (cityId 포함)
   * @returns placeId만 포함한 응답 DTO
   * @throws 404 - 도시를 찾을 수 없거나 삭제된 경우
   */
  async createPlace(userId: number, dto: CreatePlaceRequest): Promise<CreatePlaceResponse> {
    // 도시 존재 여부 확인
    const city = await this.cityRepo.findOne({
      where: { id: dto.cityId },
    });

    // 도시가 없거나 삭제된 경우 에러
    if (!city || city.deletedAt) {
      throw new CustomError(404, '존재하지 않는 도시입니다.');
    }

    // 빈 Place 레코드 생성
    // - userId: 작성자 (인증된 사용자)
    // - cityId: 선택한 도시
    // - isPublished: false (임시저장 상태)
    // - 나머지 필드는 모두 null/default 값
    const place = this.placeRepo.create({
      userId,
      cityId: dto.cityId,
      isPublished: false, // 임시저장 상태로 시작
    });

    // DB에 저장하고 생성된 ID 반환
    const savedPlace = await this.placeRepo.save(place);

    return new CreatePlaceResponse(savedPlace.id);
  }

  /**
   * 장소 업데이트
   *
   * 사용 시나리오:
   * 1. 사용자가 "저장" 버튼 클릭
   * 2. 장소 정보 업데이트 및 게시 (isPublished = true)
   *
   * @param userId - 요청한 사용자 ID (권한 확인용)
   * @param placeId - 업데이트할 장소 ID
   * @param dto - 업데이트할 데이터
   * @returns 업데이트된 Place 엔티티
   * @throws 404 - 장소를 찾을 수 없음
   * @throws 403 - 권한 없음 (본인이 작성한 장소가 아님)
   */
  async updatePlace(userId: number, placeId: number, dto: UpdatePlaceRequest): Promise<Place> {
    // 1. 장소 존재 여부 확인
    const place = await this.placeRepo.findOne({
      where: { id: placeId },
    });

    if (!place) {
      throw new CustomError(404, '존재하지 않는 장소입니다.');
    }

    // 2. 권한 확인 (본인이 작성한 장소인지)
    if (place.userId !== userId) {
      throw new CustomError(403, '본인이 작성한 장소만 수정할 수 있습니다.');
    }

    // 3. 업데이트할 필드만 적용
    if (dto.title !== undefined) place.title = dto.title;
    if (dto.content !== undefined) place.content = dto.content;
    if (dto.thumbnailImageId !== undefined) place.thumbnailImageId = dto.thumbnailImageId;
    if (dto.category !== undefined) place.category = dto.category;
    if (dto.latitude !== undefined) place.latitude = dto.latitude;
    if (dto.longitude !== undefined) place.longitude = dto.longitude;
    if (dto.isPublished !== undefined) place.isPublished = dto.isPublished;
    if (dto.isPublic !== undefined) place.isPublic = dto.isPublic;
    if (dto.type !== undefined) place.type = dto.type;

    // 4. DB에 저장
    const updatedPlace = await this.placeRepo.save(place);

    return updatedPlace;
  }

  /**
   * 장소 삭제
   *
   * @param userId - 요청한 사용자 ID
   * @param placeId - 삭제할 장소 ID
   * @param userRole - 사용자 권한
   * @throws 404 - 장소를 찾을 수 없음
   * @throws 403 - 권한 없음
   */
  async deletePlace(userId: number, placeId: number, userRole: number): Promise<void> {
    const place = await this.placeRepo.findOne({
      where: { id: placeId },
    });

    if (!place) {
      throw new CustomError(404, '존재하지 않는 장소입니다.');
    }

    // 권한 확인: 본인 또는 어드민
    const isAdmin = userRole === USER_ROLE.ADMIN;
    const isOwner = place.userId === userId;

    if (!isAdmin && !isOwner) {
      throw new CustomError(403, '삭제 권한이 없습니다.');
    }

    // cascade로 연결된 이미지도 함께 삭제됨
    await this.placeRepo.remove(place);
  }

  /**
   * 장소 수정 (어드민 전용)
   * - 어드민은 모든 사용자의 장소를 수정할 수 있음
   * @param placeId - 수정할 장소 ID
   * @param dto - 수정할 데이터
   * @param userRole - 사용자 권한 (어드민 체크용)
   * @returns 수정된 Place
   */
  async updateAdminPlace(
    placeId: number,
    dto: UpdatePlaceRequest,
    userRole: number,
  ): Promise<Place> {
    // 어드민 권한 체크
    if (userRole !== USER_ROLE.ADMIN) {
      throw new CustomError(403, '어드민 권한이 필요합니다.');
    }

    const place = await this.placeRepo.findOne({
      where: { id: placeId },
    });

    if (!place) {
      throw new CustomError(404, '존재하지 않는 장소입니다.');
    }

    // 업데이트
    if (dto.title !== undefined) place.title = dto.title;
    if (dto.content !== undefined) place.content = dto.content;
    if (dto.thumbnailImageId !== undefined) place.thumbnailImageId = dto.thumbnailImageId;
    if (dto.category !== undefined) place.category = dto.category;
    if (dto.latitude !== undefined) place.latitude = dto.latitude;
    if (dto.longitude !== undefined) place.longitude = dto.longitude;
    if (dto.isPublished !== undefined) place.isPublished = dto.isPublished;
    if (dto.isPublic !== undefined) place.isPublic = dto.isPublic;
    if (dto.type !== undefined) place.type = dto.type;

    return await this.placeRepo.save(place);
  }
}
