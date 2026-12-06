import type { GuideArticle } from '../../../types/domain';
import { SUPPORT_ARTICLE_KEYWORDS, SUPPORT_TOPICS } from './supportCopy';

export function normalizeSupportSearch(value: string): string {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
}

export function readSupportFilters(params: URLSearchParams) {
  const query = (params.get('q') || '').slice(0, 120).trim();
  const topic = SUPPORT_TOPICS.find(item => item.id === params.get('topic'))?.id || '';
  return { query, topic };
}

export function filterSupportArticles(articles: readonly GuideArticle[], query: string, topic: string): GuideArticle[] {
  const category = SUPPORT_TOPICS.find(item => item.id === topic)?.category;
  const phrase = normalizeSupportSearch(query);
  const terms = phrase.split(' ').filter(Boolean);
  return articles.map((article, index) => {
    const title = normalizeSupportSearch(article.title);
    const keywords = normalizeSupportSearch((SUPPORT_ARTICLE_KEYWORDS[article.id] || []).join(' '));
    const haystack = normalizeSupportSearch([article.title, article.summary, article.category, ...article.steps, article.proTip, keywords].join(' '));
    const matched = (!category || article.category === category) && terms.every(term => haystack.includes(term));
    const score = !phrase ? 0 : title.includes(phrase) ? 3 : keywords.includes(phrase) ? 2 : 1;
    return { article, index, matched, score };
  }).filter(item => item.matched).sort((a, b) => b.score - a.score || a.index - b.index).map(item => item.article);
}
