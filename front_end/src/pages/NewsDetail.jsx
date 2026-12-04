import { useParams, Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { newsService } from '../services/newsService';
import { formatDate } from '../utils/formatDate';
import Loader from '../components/common/Loader';
import BackButton from '../components/common/BackButton';

export default function NewsDetail() {
  const { slug } = useParams();
  const { data: post, loading } = useFetch(() => newsService.getOne(slug), [slug]);

  if (loading) return <Loader />;
  if (!post) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold text-navy mb-5">Article Not Found</h2>
      <BackButton to="/news" label="Back to News" />
    </div>
  );

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-6">
        <BackButton to="/news" label="Back to News" />
      </div>
      <span className="text-xs font-semibold uppercase tracking-wider text-gold">{post.category}</span>
      <h1 className="text-4xl font-extrabold text-navy mt-2 mb-4">{post.title}</h1>
      <div className="flex items-center gap-3 text-sm text-slateBrand mb-6">
        <span>{post.authorName}</span>
        <span>·</span>
        <span>{formatDate(post.publishedAt)}</span>
      </div>
      {post.coverUrl && (
        <img
          src={post.coverUrl}
          alt={post.title}
          className="w-full rounded-2xl object-cover h-72 mb-8"
        />
      )}
      <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
        {post.content}
      </div>
      <div className="flex gap-3 mt-10 pt-6 border-t">
        <span className="text-sm text-slateBrand">Share:</span>
        {['Twitter/X', 'Facebook', 'Telegram'].map((s) => (
          <span key={s} className="text-sm text-brandBlue hover:underline cursor-pointer">{s}</span>
        ))}
      </div>
    </article>
  );
}
