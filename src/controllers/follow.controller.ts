import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const followUser = async (req: AuthRequest, res: Response) => {
  try {
    const follower_id = req.userId!;
    const { following_id } = req.body;

    if (follower_id === following_id) {
      return res.status(400).json({ error: 'Você não pode seguir a si mesmo.' });
    }

    const follow = await prisma.follow.create({
      data: {
        follower_id,
        following_id
      }
    });

    res.status(201).json({ message: 'Usuário seguido com sucesso!', follow });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao seguir usuário. Talvez você já o siga.' });
  }
};

export const unfollowUser = async (req: AuthRequest, res: Response) => {
  try {
    const follower_id = req.userId!;
    const { following_id } = req.body;

    await prisma.follow.delete({
      where: {
        follower_id_following_id: {
          follower_id,
          following_id
        }
      }
    });

    res.json({ message: 'Você deixou de seguir este usuário.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deixar de seguir.' });
  }
};
