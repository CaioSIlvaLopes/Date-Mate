import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const saveActivity = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.userId!;
    const { activity_id } = req.body;

    const saved = await prisma.savedActivity.create({
      data: {
        user_id,
        activity_id
      }
    });

    res.status(201).json({ message: 'Adicionado à sua lista de "Quero Ir"!', saved });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar atividade. Talvez já esteja na lista.' });
  }
};

export const removeSavedActivity = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.userId!;
    const { activity_id } = req.body;

    await prisma.savedActivity.delete({
      where: {
        user_id_activity_id: {
          user_id,
          activity_id
        }
      }
    });

    res.json({ message: 'Removido da sua lista.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover atividade.' });
  }
};

export const listMyWatchlist = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.userId!;

    const watchlist = await prisma.savedActivity.findMany({
      where: { user_id },
      include: {
        activity: true // Traz os detalhes do local/ideia salvo
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar lista.' });
  }
};