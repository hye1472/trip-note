import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { UserService } from '../services/user.service';
import { ApiResponse } from '../utils/apiResponse';

export class UserController {
  constructor(private userService: UserService) {}

  /** 유저 정보 조회 */
  async getUserInfo(req: AuthRequest, res: Response): Promise<Response | void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new Error('인증 정보가 없습니다.');

      const data = await this.userService.getUserInfo(userId);

      return res.success(data, '유저 정보 조회 성공');
    } catch (e: any) {
      return res.error({ e });
    }
  }

  /** 유저 정보 수정
   * - 닉네임, 프로필 이미지 수정
   * - 둘 중 하나라도 있어야 함
   * 1. 닉네임 중복 체크
   * 2. 이미지가 있으면 S3에 업로드 후, URL 받아서 저장
   */
  async updateUserInfo(req: AuthRequest, res: Response): Promise<Response | void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new Error('인증 정보가 없습니다.');

      const { nickname } = req.body;
      const file = req.file;

      const data = await this.userService.updateUserInfo(userId, nickname, file);

      return res.success(data, '유저 정보 수정 성공');
    } catch (e: any) {
      return res.error({ e });
    }
  }
}
