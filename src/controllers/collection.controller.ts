import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createCollection = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description } = req.body;
    const userId = req.userId!;

    const collection = await prisma.collection.create({
      data: {
        title,
        description,
        user_id: userId,
      }
    });

    res.status(201).json(collection);
  } catch (error) {
    console.error('[createCollection Error]:', error);
    res.status(500).json({ error: 'Erro ao criar a coleção.' });
  }
};

export const getUserCollections = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const collections = await prisma.collection.findMany({
      where: { user_id: userId },
      include: { activities: true },
      orderBy: { created_at: 'desc' }
    });

    res.json(collections);
  } catch (error: any) {
    console.error('[getUserCollections Error]:', error);
    res.status(500).json({ error: 'Erro ao buscar as coleções do usuário.', details: error.message, stack: error.stack });
  }
};

export const addActivityToCollection = async (req: AuthRequest, res: Response) => {
  try {
    const { id: collectionId } = req.params;
    const { activityId } = req.body;

    const updatedCollection = await prisma.collection.update({
      where: { id: collectionId },
      data: {
        activities: {
          connect: { id: activityId }
        }
      },
      include: { activities: true }
    });

    res.json(updatedCollection);
  } catch (error) {
    console.error('[addActivityToCollection Error]:', error);
    res.status(500).json({ error: 'Erro ao adicionar atividade à coleção.' });
  }
};
