import { Link } from 'react-router-dom';
import { LuMegaphone as Megaphone, LuCalendar as Calendar, LuArrowRight as ArrowRight } from 'react-icons/lu';
import { useFetch } from '../hooks/useFetch';
import { announcementService } from '../services/announcementService';
import { formatDate } from '../utils/formatDate';
import Loader from '../components/common/Loader';
import SectionTitle from '../components/common/SectionTitle';

export default function Announcements() {
  const { data, loading } = useFetch(
    () => announcementService.getAll({ active: true }),
    []
  );
  const items = Array.isArray(data) ? data : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <SectionTitle subtitle="Official Notices" title="Announcements" />

      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slateBrand">
          <Megaphone className="w-10 h-10 text-[#0E8CE0] mx-auto mb-3" />
          <p className="font-medium text-navy">No active announcements right now.</p>
          <p className="text-sm mt-1">Check back soon for new updates.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {items.map((item) => {
            const hasCustomLink =
              item.linkUrl && item.linkUrl !== '/announcements';
            const isExternal = hasCustomLink && /^https?:\/\//i.test(item.linkUrl);

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-navy to-brandBlue text-gold flex items-center justify-center shrink-0 shadow-sm">
                    <Megaphone className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <span className="px-3 py-0.5 rounded-full bg-brandBlue/10 text-brandBlue text-xs font-bold uppercase tracking-wider">
                        {item.title || 'ANNOUNCEMENT'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-gold" />
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                      {item.message}
                    </p>
                  </div>
                </div>

                {hasCustomLink && (
                  <div className="shrink-0">
                    {isExternal ? (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-brandBlue text-white text-sm font-semibold transition"
                      >
                        {item.buttonLabel || 'Learn More'}
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    ) : (
                      <Link
                        to={item.linkUrl}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-brandBlue text-white text-sm font-semibold transition"
                      >
                        {item.buttonLabel || 'Learn More'}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
