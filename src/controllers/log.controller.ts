import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createLog = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId; // Injetado pelo authMiddleware
    const { activity_id, rating, review_text, date_visited, company_type, is_public } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Usuário não autenticado.' });
    }

    const log = await prisma.log.create({
      data: {
        user_id: userId,
        activity_id,
        rating,
        review_text,
        date_visited: new Date(date_visited), // Converte a string de data para o formato do banco
        company_type, // Deve ser 'DATE', 'FRIENDS' ou 'SOLO'
        is_public: is_public !== undefined ? is_public : true,
      }
    });

    res.status(201).json({ message: 'Log registrado com sucesso!', log });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar o log.' });
  }
};

export const listFeed = async (req: AuthRequest, res: Response) => {
  try {
    // Busca os logs públicos, incluindo as informações do usuário e do local/ideia
    const logs = await prisma.log.findMany({
      where: { is_public: true },
      orderBy: { created_at: 'desc' },
      include: {
        user: {
          select: { id: true, username: true, name: true, avatar_url: true } // Não retorna a senha
        },
        activity: true
      }
    });
    
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar o feed.' });
  }
};