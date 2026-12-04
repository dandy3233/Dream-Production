import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';

export default function NewsCard({ post }) {
  return (
    <article className="bg-white rounded-2xl border overflow-hidden shadow-sm flex flex-col">
      {post.coverUrl && <img src={post.coverUrl} alt={post.title} className="h-48 w-full object-cover" />}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-semibold text-brandBlue uppercase">{post.category}</span>
          <h3 className="text-lg font-bold text-navy mt-1 mb-2">{post.title}</h3>
          <p className="text-sm text-slateBrand mb-4">{post.excerpt}</p>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>{formatDate(post.publishedAt)}</span>
          <Link to={`/news/${post.slug}`} className="text-navy font-semibold hover:text-gold">
            Read More →
          </Link>
        </div>
      </div>
    </article>
  );
}
