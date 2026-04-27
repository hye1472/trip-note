import { Request, Response } from 'express';
import { LoginService } from '../services/login.service';

export class LoginController {
  private loginService = new LoginService();

  async register(req: Request, res: Response) {
    const { email, password, nickname } = req.body;
    if (!email || !password || !nickname) return res.error(400);

    const result = await this.loginService.register({ email, password, nickname });
    return res.success(result);
  }

  async emailLogin(req: Request, res: Response) {
    const { email, password } = req.body;
    if (!email || !password) return res.error(400);

    try {
      const result = await this.loginService.emailLogin({ email, password });
      return res.success(result);
    } catch (e: any) {
      return res.error({ e });
    }
  }

  async snsLogin(req: Request, res: Response) {
    const code = req.query.code as string;
    const state = req.query.state as string;
    const path = req.path as string;

    if (!code) {
      return res.error(400);
    }

    try {
      let result;
      let serviceName = '';
      if (path.includes('google')) {
        serviceName = 'google';
        result = await this.loginService.googleLogin(code);
      } else if (path.includes('kakao')) {
        serviceName = 'kakao';
        result = await this.loginService.kakaoLogin(code);
      } else if (path.includes('naver')) {
        serviceName = 'naver';
        result = await this.loginService.naverLogin(code, state);
      }
      if (!result) return res.error(400);

      return res.redirect(
        `http://localhost:5173/auth/${serviceName}/callback?accessToken=${result.accessToken}`,
      );
      // return res.redirect(`${process.env.FRONT_URL}/auth/${serviceName}/callback?accessToken=${result.accessToken}`);
    } catch (err: any) {
      return res.error(500);
    }
  }
}
