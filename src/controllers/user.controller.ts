import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const toggleFollow = async (req: AuthRequest, res: Response) => {
  try {
    const following_id = req.params.id;
    const follower_id = req.userId!;

    if (follower_id === following_id) {
      return res.status(400).json({ error: 'Você não pode seguir a si mesmo.' });
    }

    const existingFollow = await prisma.follow.findUnique({
      where: {
        follower_id_following_id: { follower_id, following_id }
      }
    });

    if (existingFollow) {
      await prisma.follow.delete({
        where: {
          follower_id_following_id: { follower_id, following_id }
        }
      });
      return res.json({ isFollowing: false });
    } else {
      await prisma.follow.create({
        data: { follower_id, following_id }
      });
      return res.json({ isFollowing: true });
    }
  } catch (error) {
    console.error('[toggleFollow Error]:', error);
    res.status(500).json({ error: 'Erro ao processar o follow.' });
  }
};

export const getPublicProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, username: true, avatar_url: true, bio: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    const logs = await prisma.log.findMany({
      where: { user_id: id, is_public: true },
      orderBy: { created_at: 'desc' },
      include: {
        user: { select: { id: true, name: true, username: true, avatar_url: true, bio: true } },
        activity: true,
        likes: true,
        saves: true,
      }
    });

    let isFollowing = false;
    if (req.userId) {
      const follow = await prisma.follow.findUnique({
        where: {
          follower_id_following_id: { follower_id: req.userId, following_id: id }
        }
      });
      isFollowing = !!follow;
    }

    res.json({ user, logs, isFollowing });
  } catch (error) {
    console.error('[getPublicProfile Error]:', error);
    res.status(500).json({ error: 'Erro ao carregar perfil público' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    console.log('[updateProfile] req.body:', req.body);
    console.log('[updateProfile] req.file:', req.file);

    const { name, username, bio } = req.body;
    const userId = req.userId;

    const dataToUpdate: any = {};
    if (name) dataToUpdate.name = name;
    if (username) dataToUpdate.username = username;
    if (bio !== undefined) dataToUpdate.bio = bio;

    if (req.file) {
      dataToUpdate.avatar_url = `/uploads/${req.file.filename}`;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
      select: { id: true, name: true, username: true, email: true, avatar_url: true, bio: true }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error('[updateProfile Error]:', error);
    res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
};
