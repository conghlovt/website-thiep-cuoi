import { getGuideArticles } from '../../../services/catalogService';

/** A real async module boundary; no artificial loading timer or new API. */
export function getSupportArticles() {
  const articles = getGuideArticles();
  if (!Array.isArray(articles) || articles.some(article => !article.id || !Array.isArray(article.steps))) {
    throw new Error('Invalid guide data');
  }
  return articles;
}
