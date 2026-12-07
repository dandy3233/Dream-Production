import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LuArrowRight as ArrowRight,
  LuCalendar as Calendar,
  LuMegaphone as Megaphone,
  LuUser as User,
  LuSparkles as Sparkles,
} from 'react-icons/lu';
import { formatDate } from '../../utils/formatDate';
import { FALLBACK_NEWS } from '../../data/newsData';
import { resolveNewsImage } from '../../hooks/useNewsPage';

export default function LatestNews({ posts = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const sourcePosts = posts.length ? posts : FALLBACK_NEWS;
  const isLive = posts.length > 0;

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(sourcePosts.map((p) => p.category).filter(Boolean))
    );
    return ['All', ...unique];
  }, [sourcePosts]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return sourcePosts;
    return sourcePosts.filter((p) => p.category === activeCategory);
  }, [sourcePosts, activeCategory]);

  const featured = filtered[0];
  const secondary = filtered.slice(1, 4);

  const getPostLink = (post) =>
    isLive ? `/news/${post.slug || post.id}` : '/news';

  return (
    <section className="relative py-16 sm:py-24 bg-gradient-to-b from-offwhite via-white to-offwhite overflow-hidden">
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-brandBlue/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 w-96 h-96 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 border border-gold/30 text-navy text-xs font-semibold uppercase tracking-wider mb-3">
              <Megaphone className="w-3.5 h-3.5 text-gold" />
              <span>Updates &amp; Events</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-navy tracking-tight">
              Latest Announcements
            </h2>
            <p className="text-sm sm:text-base text-slateBrand mt-2 max-w-2xl">
              Stay up to date with academy cohorts, production showcases, workshops, and official studio announcements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-navy text-white shadow-sm'
                    : 'bg-white text-slateBrand border border-slate-200 hover:border-navy/30 hover:text-navy'
                }`}
              >
                {cat}
              </button>
            ))}
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brandBlue/10 text-brandBlue hover:bg-brandBlue hover:text-white text-xs font-semibold transition-all duration-200 ml-1"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Bento Announcement Layout */}
        {featured && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Featured Spotlight Card */}
            <Link
              to={getPostLink(featured)}
              className={`group relative rounded-3xl overflow-hidden bg-navy text-white shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between min-h-[360px] ${
                secondary.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
              }`}
            >
              {/* Background Image + Gradient Overlay */}
              {featured.coverUrl ? (
                <img
                  src={resolveNewsImage(featured.coverUrl)}
                  alt={featured.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-navy via-[#002B70] to-[#00153A]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/75 to-navy/25" />

              {/* Top Badges */}
              <div className="relative z-10 p-6 sm:p-8 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold text-navy text-xs font-bold uppercase tracking-wide shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  Featured
                </span>
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-medium text-white">
                  {featured.category}
                </span>
              </div>

              {/* Bottom Content */}
              <div className="relative z-10 p-6 sm:p-8 pt-12">
                <div className="flex flex-wrap items-center gap-4 text-xs text-white/75 mb-3">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gold" />
                    {formatDate(featured.publishedAt)}
                  </span>
                  {featured.authorName && (
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-gold" />
                      {featured.authorName}
                    </span>
                  )}
                </div>

                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-white leading-snug mb-3 group-hover:text-gold transition-colors">
                  {featured.title}
                </h3>

                <p className="text-sm sm:text-base text-white/80 line-clamp-2 mb-6 max-w-2xl">
                  {featured.descriptionOne || featured.excerpt}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/15">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-gold group-hover:gap-3 transition-all">
                    Read Full Announcement
                    <ArrowRight className="w-4 h-4" />
                  </span>

                  {Array.isArray(featured.tags) && featured.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {featured.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] text-white/85"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Link>

            {/* Secondary Announcement Stack */}
            {secondary.length > 0 && (
              <div className="lg:col-span-5 flex flex-col gap-4">
                {secondary.map((post) => (
                  <Link
                    key={post.id}
                    to={getPostLink(post)}
                    className="group flex-1 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 hover:shadow-md hover:border-brandBlue/40 hover:-translate-y-0.5 transition-all duration-300 flex gap-4 items-center"
                  >
                    {post.coverUrl ? (
                      <img
                        src={resolveNewsImage(post.coverUrl)}
                        alt={post.title}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0 bg-slate-100"
                      />
                    ) : (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gradient-to-br from-navy to-brandBlue text-white flex flex-col items-center justify-center shrink-0 p-2 text-center">
                        <Megaphone className="w-5 h-5 text-gold mb-1" />
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80 line-clamp-1">
                          {post.category}
                        </span>
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-[11px] font-semibold uppercase">
                          {post.category}
                        </span>
                        <span className="text-[11px] text-slate-400 inline-flex items-center gap-1 shrink-0">
                          <Calendar className="w-3 h-3 text-gold" />
                          {formatDate(post.publishedAt)}
                        </span>
                      </div>

                      <h4 className="font-heading font-bold text-base text-navy line-clamp-1 group-hover:text-brandBlue transition-colors">
                        {post.title}
                      </h4>

                      <p className="text-xs text-slateBrand line-clamp-2 mt-1 mb-2">
                        {post.descriptionOne || post.excerpt}
                      </p>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy group-hover:text-brandBlue group-hover:gap-2 transition-all">
                        Read More
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
