// src/middlewares/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extendendo a tipagem do Request do Express para incluir o userId injetado
export interface AuthRequest extends Request {
  userId?: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'secret_fallback_do_not_use_in_prod';

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido.' });
  }

  // O formato esperado no header é: "Bearer <token>"
  const [, token] = authHeader.split(' ');

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    
    // Injeta o ID do usuário na requisição para usarmos nos controllers
    req.userId = decoded.userId;
    
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido.' });
  }
};