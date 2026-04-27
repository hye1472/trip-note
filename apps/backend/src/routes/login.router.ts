import { Router } from 'express';
import { LoginController } from '../controllers/login.controller';

const router = Router();
const loginController = new LoginController();

router.post('/api/register', (req, res) => loginController.register(req, res));

router.post('/api/login', (req, res) => loginController.emailLogin(req, res));

// sns login
router.get(
  ['/api/auth/google/callback', '/api/auth/kakao/callback', '/api/auth/naver/callback'],
  (req, res) => loginController.snsLogin(req, res),
);

export default router;
