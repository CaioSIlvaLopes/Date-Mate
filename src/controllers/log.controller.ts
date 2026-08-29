import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createLog = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId; // Injetado pelo authMiddleware
    const { activity_id, rating, review_text, date_visited, company_type, is_public, category } = req.body;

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
        category: category ? category.toLowerCase() : 'mate',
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
    const { category, scope } = req.query;
    const whereClause: any = { is_public: true };
    
    if (category && category !== 'todos') {
      whereClause.category = String(category).toLowerCase();
    }

    if (scope === 'following' && req.userId) {
      const following = await prisma.follow.findMany({
        where: { follower_id: req.userId },
        select: { following_id: true }
      });
      const followingIds = following.map(f => f.following_id);
      whereClause.user_id = { in: followingIds };
    }

    // Busca os logs públicos, incluindo as informações do usuário e do local/ideia
    const logs = await prisma.log.findMany({
      where: whereClause,
      orderBy: { created_at: 'desc' },
      include: {
        user: {
          select: { id: true, username: true, name: true, avatar_url: true } // Não retorna a senha
        },
        activity: true,
        likes: true,
        saves: true,
      }
    });
    
    res.json(logs);
  } catch (error) {
    console.error('[listFeed Error]:', error);
    res.status(500).json({ error: 'Erro ao carregar o feed.' });
  }
};

export const getMyLogs = async (req: AuthRequest, res: Response) => {
  try {
    const logs = await prisma.log.findMany({
      where: { user_id: req.userId },
      orderBy: { created_at: 'desc' },
      include: {
        user: {
          select: { id: true, username: true, name: true, avatar_url: true }
        },
        activity: true,
        likes: true,
        saves: true,
      }
    });
    
    res.json(logs);
  } catch (error) {
    console.error('[getMyLogs Error]:', error);
    res.status(500).json({ error: 'Erro ao carregar seu histórico.' });
  }
};

export const getSavedLogs = async (req: AuthRequest, res: Response) => {
  try {
    const savedPosts = await prisma.savedPost.findMany({
      where: { user_id: req.userId },
      orderBy: { created_at: 'desc' },
      include: {
        log: {
          include: {
            user: {
              select: { id: true, username: true, name: true, avatar_url: true }
            },
            activity: true,
            likes: true,
            saves: true,
          }
        }
      }
    });
    
    const logs = savedPosts.map(s => s.log);
    res.json(logs);
  } catch (error) {
    console.error('[getSavedLogs Error]:', error);
    res.status(500).json({ error: 'Erro ao carregar salvos.' });
  }
};

export const deleteLog = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const log = await prisma.log.findUnique({ where: { id } });

    if (!log) {
      return res.status(404).json({ error: 'Post não encontrado.' });
    }

    if (log.user_id !== userId) {
      return res.status(403).json({ error: 'Você não tem permissão para excluir este post.' });
    }

    await prisma.log.delete({ where: { id } });

    res.json({ message: 'Post excluído com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir o post.' });
  }
};

export const updateLog = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { rating, review_text, category } = req.body;

    const log = await prisma.log.findUnique({ where: { id } });

    if (!log) {
      return res.status(404).json({ error: 'Post não encontrado.' });
    }

    if (log.user_id !== userId) {
      return res.status(403).json({ error: 'Você não tem permissão para editar este post.' });
    }

    const dataToUpdate: any = {};
    if (rating !== undefined) dataToUpdate.rating = Number(rating);
    if (review_text !== undefined) dataToUpdate.review_text = review_text;
    if (category !== undefined) dataToUpdate.category = category.toLowerCase();

    const updatedLog = await prisma.log.update({
      where: { id },
      data: dataToUpdate,
    });

    res.json(updatedLog);
  } catch (error) {
    console.error('[updateLog Error]:', error);
    res.status(500).json({ error: 'Erro ao atualizar o post.' });
  }
};

// --- MOTOR SOCIAL ---

export const toggleLike = async (req: AuthRequest, res: Response) => {
  try {
    const { id: log_id } = req.params;
    const user_id = req.userId!;

    const existingLike = await prisma.like.findUnique({
      where: { user_id_log_id: { user_id, log_id } },
    });

    if (existingLike) {
      await prisma.like.delete({ where: { id: existingLike.id } });
      await prisma.log.update({ where: { id: log_id }, data: { likes_count: { decrement: 1 } } });
      return res.json({ liked: false });
    } else {
      await prisma.like.create({ data: { user_id, log_id } });
      await prisma.log.update({ where: { id: log_id }, data: { likes_count: { increment: 1 } } });
      return res.json({ liked: true });
    }
  } catch (error) {
    console.error('[toggleLike Error]:', error);
    res.status(500).json({ error: 'Erro ao processar curtida' });
  }
};

export const toggleSave = async (req: AuthRequest, res: Response) => {
  try {
    const { id: log_id } = req.params;
    const user_id = req.userId!;

    const existingSave = await prisma.savedPost.findUnique({
      where: { user_id_log_id: { user_id, log_id } },
    });

    if (existingSave) {
      await prisma.savedPost.delete({ where: { id: existingSave.id } });
      return res.json({ saved: false });
    } else {
      await prisma.savedPost.create({ data: { user_id, log_id } });
      return res.json({ saved: true });
    }
  } catch (error) {
    console.error('[toggleSave Error]:', error);
    res.status(500).json({ error: 'Erro ao processar save' });
  }
};

export const addComment = async (req: AuthRequest, res: Response) => {
  try {
    const { id: log_id } = req.params;
    const user_id = req.userId!;
    const { text } = req.body;

    if (!text) return res.status(400).json({ error: 'Texto é obrigatório' });

    const comment = await prisma.comment.create({
      data: { text, user_id, log_id },
      include: { user: { select: { name: true, username: true, avatar_url: true } } }
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error('[addComment Error]:', error);
    res.status(500).json({ error: 'Erro ao adicionar comentário' });
  }
};

export const getComments = async (req: AuthRequest, res: Response) => {
  try {
    const { id: log_id } = req.params;

    const comments = await prisma.comment.findMany({
      where: { log_id },
      include: { user: { select: { name: true, username: true, avatar_url: true } } },
      orderBy: { created_at: 'asc' }
    });

    res.json(comments);
  } catch (error) {
    console.error('[getComments Error]:', error);
    res.status(500).json({ error: 'Erro ao buscar comentários' });
  }
};