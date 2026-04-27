import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { userToken } from '../constants/users.constant';

export interface AuthRequest extends Request {
  user?: userToken | undefined;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    req.user = undefined;
    return next();
  }

  const [type, token] = authHeader.split(' ');

  if (type !== 'Bearer' || !token) return res.error(401);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as userToken;
    req.user = decoded;
  } catch (err) {
    return res.error(401);
  }

  next();
};
