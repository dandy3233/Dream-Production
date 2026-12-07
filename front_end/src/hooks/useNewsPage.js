import { useMemo } from 'react';
import { useFetch } from './useFetch';
import { newsService } from '../services/newsService';
import { API_HOST } from '../utils/constants';

export function resolveNewsImage(url) {
  if (!url) return '/Dlogo.png';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_HOST}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function formatNewsDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatLongNewsDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function normalizeNewsPost(post) {
  if (!post) return null;
  const paragraphs = (post.content || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const images = Array.isArray(post.images)
    ? post.images.map(resolveNewsImage).filter(Boolean)
    : [];

  const tags = Array.isArray(post.tags)
    ? post.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  return {
    ...post,
    _id: String(post.id || post._id || post.slug),
    routeKey: post.slug || post.id || post._id,
    imageCover: resolveNewsImage(post.coverUrl || post.imageCover),
    images,
    tags,
    author: post.authorName || post.author || 'Dream Production',
    happenedOn: post.publishedAt || post.happenedOn || post.createdAt,
    catagory: post.category || post.catagory || 'General',
    descriptionOne: post.descriptionOne ?? post.excerpt ?? paragraphs[0] ?? '',
    descriptionTwo:
      post.descriptionTwo ??
      (paragraphs.length > 1 ? paragraphs.slice(1).join('\n\n') : ''),
    discriptionThree: post.discriptionThree ?? post.descriptionThree ?? '',
    discriptionFour: post.discriptionFour ?? post.descriptionFour ?? '',
  };
}

export function useNewsPage() {
  const { data, loading, error } = useFetch(
    () => newsService.getAll({ published: true }),
    []
  );

  const posts = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    return list.map(normalizeNewsPost).filter(Boolean);
  }, [data]);

  const categories = useMemo(() => {
    const counts = new Map();
    posts.forEach((p) => {
      const name = p.catagory || 'General';
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [posts]);

  const recentPosts = useMemo(() => posts.slice(0, 4), [posts]);

  const tags = useMemo(() => {
    const set = new Set();
    posts.forEach((p) => {
      if (p.catagory) set.add(p.catagory);
      if (Array.isArray(p.tags)) {
        p.tags.forEach((t) => t && set.add(t));
      }
    });
    return Array.from(set);
  }, [posts]);

  return { posts, categories, recentPosts, tags, loading, error };
}

export function useSingleNews(idOrSlug) {
  const { data, loading, error } = useFetch(
    () => (idOrSlug ? newsService.getOne(idOrSlug) : Promise.resolve(null)),
    [idOrSlug]
  );

  const post = useMemo(() => normalizeNewsPost(data), [data]);
  return { post, loading, error };
}

export function useNewsSearch(term) {
  const { posts, loading } = useNewsPage();

  const data = useMemo(() => {
    const q = (term || '').trim().toLowerCase();
    if (q.length < 3) return [];
    return posts.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        (p.content || '').toLowerCase().includes(q) ||
        (p.catagory || '').toLowerCase().includes(q)
    );
  }, [posts, term]);

  return { data, isFetching: loading };
}
