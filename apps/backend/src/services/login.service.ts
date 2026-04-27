import axios from 'axios';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../data-source';
import { User } from '../entities/users.entity';
import { USER_ROLE, userInsertObj, userToken } from '../constants/users.constant';
import bcrypt from 'bcrypt';
import { CustomError } from '../utils/customError';

export class LoginService {
  private userRepo = AppDataSource.getRepository(User);

  private generateTokens(user: userToken) {
    return jwt.sign({ ...user }, process.env.JWT_SECRET!, {
      expiresIn: '7d',
    });
  }

  async register({ email, password, nickname }: userInsertObj) {
    const existingUser = await this.userRepo.findOne({ where: { email } });
    if (existingUser) throw new Error('이미 등록된 이메일입니다.');

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userRepo.create({
      email,
      password: hashedPassword,
      nickname,
      role: USER_ROLE.USER,
    });
    await this.userRepo.save(user);

    return {
      accessToken: this.generateTokens({
        id: user.id,
        role: user.role!,
        email: user.email,
        nickname: user.nickname,
      }),
    };
  }

  async emailLogin({ email, password }: { email: string; password: string }) {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) throw new CustomError(404, '존재하지 않는 사용자입니다.');

    if (!user.password) throw new CustomError(400, '소셜 로그인 사용자입니다.');

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) throw new CustomError(401, '비밀번호가 일치하지 않습니다.');

    return {
      accessToken: this.generateTokens({
        id: user.id,
        role: user.role!,
        email: user.email,
        nickname: user.nickname,
      }),
    };
  }

  private async getGoogleTokens(code: string) {
    const res = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code',
    });

    return res.data;
  }

  private async getKakaoTokens(code: string) {
    const res = await axios.post(
      'https://kauth.kakao.com/oauth/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env.KAKAO_CLIENT_ID!,
        client_secret: process.env.KAKAO_CLIENT_SECRET!,
        redirect_uri: process.env.KAKAO_REDIRECT_URI!,
        code,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );

    return res.data;
  }

  private async getNaverTokens(code: string, state?: string) {
    const res = await axios.get('https://nid.naver.com/oauth2.0/token', {
      params: {
        grant_type: 'authorization_code',
        client_id: process.env.NAVER_CLIENT_ID!,
        client_secret: process.env.NAVER_CLIENT_SECRET!,
        redirect_uri: process.env.NAVER_REDIRECT_URI!,
        code,
        state,
      },
    });

    return res.data;
  }

  private async getGoogleUserInfo(access_token: string) {
    const res = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
  }

  private async getKakaoUserInfo(access_token: string) {
    const res = await axios.get('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
  }

  private async getNaverUserInfo(access_token: string) {
    const res = await axios.get('https://openapi.naver.com/v1/nid/me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data.response;
  }

  async googleLogin(code: string) {
    // 1. code → 구글 토큰 교환
    const { access_token } = await this.getGoogleTokens(code);

    // 2. 유저 정보 가져오기
    const profile = await this.getGoogleUserInfo(access_token);

    // 3. DB에서 사용자 확인
    let user = await this.userRepo.findOne({
      where: { provider: 'google', providerId: profile.id },
    });

    if (!user) {
      user = this.userRepo.create({
        email: profile.email,
        nickname: profile.name,
        provider: 'google',
        providerId: profile.id,
        profileImage: profile.picture,
        role: USER_ROLE.USER,
      });
      await this.userRepo.save(user);
    }

    // 4. JWT 발급
    return {
      accessToken: this.generateTokens({
        id: user.id,
        role: user.role!,
        email: user.email,
        nickname: user.nickname,
      }),
    };
  }

  async kakaoLogin(code: string) {
    // 1. code →  카카오 토큰 교환
    const tokens = await this.getKakaoTokens(code);

    // 2. 유저 정보 가져오기
    const profile = await this.getKakaoUserInfo(tokens.access_token);

    // 3. DB에서 사용자 확인
    let user = await this.userRepo.findOne({
      where: { provider: 'kakao', providerId: profile.id.toString() },
    });

    if (!user) {
      user = this.userRepo.create({
        email: profile.kakao_account?.email,
        nickname: profile.kakao_account?.profile?.nickname,
        provider: 'kakao',
        providerId: profile.id.toString(),
        profileImage: profile.kakao_account?.profile?.profile_image_url,
        role: USER_ROLE.USER,
      });
      await this.userRepo.save(user);
    }

    // 4. JWT 발급
    return {
      accessToken: this.generateTokens({
        id: user.id,
        role: user.role!,
        email: user.email,
        nickname: user.nickname,
      }),
    };
  }

  async naverLogin(code: string, state?: string) {
    // 1. code →  네이버 토큰 교환
    const tokens = await this.getNaverTokens(code, state);

    // 2. 유저 정보 가져오기
    const profile = await this.getNaverUserInfo(tokens.access_token);

    // 3. DB에서 사용자 확인
    let user = await this.userRepo.findOne({
      where: { provider: 'naver', providerId: profile.id },
    });

    if (!user) {
      user = this.userRepo.create({
        email: profile.email,
        nickname: profile.name,
        provider: 'naver',
        providerId: profile.id,
        profileImage: profile.profile_image,
        role: USER_ROLE.USER,
      });
      await this.userRepo.save(user);
    }

    // 4. JWT 발급
    return {
      accessToken: this.generateTokens({
        id: user.id,
        role: user.role!,
        email: user.email,
        nickname: user.nickname,
      }),
    };
  }
}
