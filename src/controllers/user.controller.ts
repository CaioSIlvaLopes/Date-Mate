import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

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

    res.json({ user, logs });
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
