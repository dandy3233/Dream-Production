import { Link } from 'react-router-dom';
import { LuArrowRight as ArrowRight, LuCalendar as Calendar } from 'react-icons/lu';
import SectionTitle from '../common/SectionTitle';
import { formatDate } from '../../utils/formatDate';
import { FALLBACK_NEWS } from '../../data/newsData';

export default function LatestNews({ posts = [] }) {
  const display = (posts.length ? posts : FALLBACK_NEWS).slice(0, 3);

  return (
    <section className="py-16 sm:py-20 bg-offwhite">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <SectionTitle subtitle="Updates &amp; Events" title="Latest News" align="left" />
          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brandBlue hover:text-navy mb-12 transition"
          >
            All Articles
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {display.map((post) => (
            <Link
              key={post.id}
              to={posts.length ? `/news/${post.slug}` : '/news'}
              className="group bg-white border border-slate-200/80 rounded-2xl p-6 hover:shadow-md hover:border-gold/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-xs font-semibold uppercase">
                  {post.category}
                </span>
                <h3 className="font-bold text-lg text-navy mt-3 mb-2 group-hover:text-brandBlue transition-colors">
                  {post.title}
                </h3>
                <p className="text-sm text-slateBrand line-clamp-2 mb-5">{post.excerpt}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-slateBrand pt-4 border-t border-slate-200/70">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gold" />
                  {formatDate(post.publishedAt)}
                </span>
                <span className="font-semibold text-navy group-hover:text-gold transition-colors">
                  Read More →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
