import express from 'express';
import authRoutes from './routes/auth.routes';
import { prisma } from './lib/prisma';
import activityRoutes from './routes/activity.routes';
import logRoutes from './routes/log.routes';
import followRoutes from './routes/follow.routes';
import watchlistRoutes from './routes/watchlist.routes';
// Nas importações:
import placesRoutes from './routes/places.routes';

const app = express();


app.use(express.json());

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

// Conecte a rota
app.use('/auth', authRoutes);

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT} 🚀`);
});

app.use('/activities', activityRoutes);

app.use('/logs', logRoutes);

app.use('/follows', followRoutes);

app.use('/watchlist', watchlistRoutes);

app.use('/places', placesRoutes);