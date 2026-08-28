import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

export const searchGooglePlaces = async (req: AuthRequest, res: Response) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'A query de busca é obrigatória.' });
    }

    if (!GOOGLE_API_KEY) {
      // Fallback para testes sem chave da API configurada
      return res.json([
        {
          type: 'PLACE',
          google_place_id: 'mock_1_' + Date.now(),
          title: `[Mock] ${query} - Opção 1`,
          address: 'Endereço fictício para testes, 123',
        },
        {
          type: 'PLACE',
          google_place_id: 'mock_2_' + Date.now(),
          title: `[Mock] ${query} - Opção 2`,
          address: 'Outro endereço fictício, 456',
        }
      ]);
    }

    // Chamada para a Text Search API do Google
    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query as string)}&key=${GOOGLE_API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK') {
      return res.status(400).json({ error: 'Nenhum local encontrado ou erro na API.', googleStatus: data.status });
    }

    // Mapeamos os dados do Google para ficarem idênticos aos campos da nossa tabela Activity
    const results = data.results.map((place: any) => ({
      type: 'PLACE',
      google_place_id: place.place_id,
      title: place.name,
      address: place.formatted_address,
      latitude: place.geometry?.location?.lat,
      longitude: place.geometry?.location?.lng,
      // Se houver foto, podemos montar a URL, caso contrário fica null
      image_url: place.photos && place.photos.length > 0 
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${place.photos[0].photo_reference}&key=${GOOGLE_API_KEY}`
        : null
    }));

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Erro interno ao buscar locais.' });
  }
};