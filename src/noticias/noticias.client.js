const axios = require('axios');
const env = require('../config/env');
const mockData = require('../utils/mockData');

class NoticiasClient {
  /**
   * Buscar noticias usando el proveedor configurado
   * @param {string} query 
   * @returns {Promise<array>}
   */
  async getNoticias(query) {
    const provider = env.NEWS_PROVIDER;

    if (provider === 'mock') {
      return mockData.getMockNews(query);
    }

    if (provider === 'newsapi') {
      return this._getNewsAPI(query);
    }

    if (provider === 'gnews') {
      return this._getGNews(query);
    }

    throw new Error(`Proveedor de noticias no soportado: ${provider}`);
  }

  /**
   * Obtener noticias de NewsAPI
   */
  async _getNewsAPI(query) {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&apiKey=${env.NEWS_API_KEY}&language=es&sortBy=publishedAt`;
    try {
      const response = await axios.get(url);
      const articles = response.data.articles || [];
      return articles.slice(0, 10).map(art => ({
        titulo: art.title,
        descripcion: art.description || '',
        url: art.url,
        imagen: art.urlToImage || 'https://images.unsplash.com/photo-1504370805625-d32c54b16100?auto=format&fit=crop&w=600&q=80',
        fuente: art.source?.name || 'NewsAPI',
        publicadoEn: art.publishedAt
      }));
    } catch (error) {
      console.error('Error al llamar a NewsAPI:', error.response?.data || error.message);
      const err = new Error(error.response?.data?.message || 'Error al obtener noticias de NewsAPI');
      err.statusCode = error.response?.status || 500;
      throw err;
    }
  }

  /**
   * Obtener noticias de GNews
   */
  async _getGNews(query) {
    const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&token=${env.NEWS_API_KEY}&lang=es`;
    try {
      const response = await axios.get(url);
      const articles = response.data.articles || [];
      return articles.slice(0, 10).map(art => ({
        titulo: art.title,
        descripcion: art.description || '',
        url: art.url,
        imagen: art.image || 'https://images.unsplash.com/photo-1504370805625-d32c54b16100?auto=format&fit=crop&w=600&q=80',
        fuente: art.source?.name || 'GNews',
        publicadoEn: art.publishedAt
      }));
    } catch (error) {
      console.error('Error al llamar a GNews:', error.response?.data || error.message);
      const err = new Error(
        error.response?.data?.errors 
          ? Object.values(error.response.data.errors).join(', ') 
          : 'Error al obtener noticias de GNews'
      );
      err.statusCode = error.response?.status || 500;
      throw err;
    }
  }
}

module.exports = new NoticiasClient();
