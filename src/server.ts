import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import { prisma } from './lib/prisma';
import activityRoutes from './routes/activity.routes';
import logRoutes from './routes/log.routes';
import followRoutes from './routes/follow.routes';
import watchlistRoutes from './routes/watchlist.routes';

// Nas importações:
import placesRoutes from './routes/places.routes';
import userRoutes from './routes/user.routes';
import { collectionRoutes } from './routes/collection.routes';
import { authMiddleware } from './middlewares/auth.middleware';

const app = express();

app.use(cors());
app.use(express.json());

import path from 'path';
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Rota de teste básica
app.get('/ping', (req, res) => {
  res.json({ message: 'Pong! A API do Date & Mate está online. 🚀' });
});

// Rota de teste conectada ao Banco de Dados (Lista os usuários)
app.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
});

// Busca os dados do usuário autenticado atual
app.get('/users/me', authMiddleware, async (req: any, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, name: true, username: true, email: true, avatar_url: true, bio: true }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Erro interno ao buscar usuário' });
  }
});

// Conecte as rotas
app.use('/auth', authRoutes);
app.use('/activities', activityRoutes);
app.use('/logs', logRoutes);
app.use('/follows', followRoutes);
app.use('/watchlist', watchlistRoutes);
app.use('/places', placesRoutes);
app.use('/users', userRoutes);
app.use('/collections', collectionRoutes);

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT} 🚀`);
});
// Restart trigger 2