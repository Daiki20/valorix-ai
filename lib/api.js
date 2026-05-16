export const API_CONFIG = {
  sstats: {
    baseUrl: "https://api.sstats.net",
    apiKey: process.env.SSTATS_API_KEY,
  },
  news: {
    baseUrl: "https://newsapi.org/v2",
    apiKey: process.env.NEWS_API_KEY,
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
  },
};