import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const createActivity = async (req: Request, res: Response) => {
  try {
    const { type, title, description, google_place_id, address, latitude, longitude } = req.body;
    let image_url = req.body.image_url;

    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
    }

    // Se for um PLACE, verifica a estratégia de cache da documentação para não duplicar
    if (type === 'PLACE' && google_place_id) {
      const existingPlace = await prisma.activity.findUnique({
        where: { google_place_id }
      });

      if (existingPlace) {
        return res.status(200).json({ 
          message: 'Local já existe no banco (Cache hit)', 
          activity: existingPlace 
        });
      }
    }

    const activity = await prisma.activity.create({
      data: {
        type,
        title,
        description,
        google_place_id,
        address,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        image_url
      }
    });

    res.status(201).json({ message: 'Atividade criada com sucesso!', activity });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar atividade.' });
  }
};

export const listActivities = async (req: Request, res: Response) => {
  try {
    const activities = await prisma.activity.findMany({
      orderBy: { created_at: 'desc' }
    });
    
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar atividades.' });
  }
};