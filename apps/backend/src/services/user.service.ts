import { AppDataSource } from '../data-source';
import { User } from '../entities';
import { S3Service } from './s3.service';
import { UserInfoData } from '../dto/response/UserInfoResponse.dto';
import { S3DIRECTORIES } from '../constants/s3Directory.constant';

export class UserService {
  private userRepo = AppDataSource.getRepository(User);

  constructor(private s3Service: S3Service) {}

  /**
   * 유저 조회 (공통 메서드)
   * @param userId
   * @returns User
   */
  private async findUserById(userId: number): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
    });
    if (!user) throw new Error('존재하지 않는 회원입니다.');
    return user;
  }

  /**
   * 유저 정보 조회
   * @param userId
   * @returns UserInfoData
   */
  async getUserInfo(userId: number): Promise<UserInfoData> {
    const user = await this.findUserById(userId);
    return new UserInfoData(user);
  }

  /**
   * 유저 정보 수정
   * - 닉네임, 프로필 이미지 수정
   * @param userId
   * @param nickname
   * @param file 프로필 이미지 파일
   * @return UserInfoData
   */
  async updateUserInfo(
    userId: number,
    nickname?: string,
    file?: Express.Multer.File,
  ): Promise<UserInfoData> {
    const user = await this.findUserById(userId);

    // 1. 닉네임 중복 체크
    if (nickname) {
      const existUserNickname = await this.userRepo.findOne({ where: { nickname } });
      if (existUserNickname && existUserNickname.id !== userId) {
        throw new Error('이미 사용 중인 닉네임입니다.');
      }
      user.nickname = nickname;
    }

    // 2. 프로필 이미지 업로드 - 기존 이미지가 default가 아닐 경우만 삭제
    if (file) {
      // 기존 이미지가 있고, 기본 이미지가 아니면 삭제
      if (user.profileImage && !user.profileImage.includes('profile-default.png')) {
        const oldKey = user.profileImage.split('.com/')[1];
        await this.s3Service.deleteFile(oldKey);
      }

      const imageUrl = await this.s3Service.uploadFile(file, S3DIRECTORIES.PROFILE_IMAGES);
      user.profileImage = imageUrl;
    }

    // 3. 저장
    await this.userRepo.save(user);

    return new UserInfoData(user);
  }
}
