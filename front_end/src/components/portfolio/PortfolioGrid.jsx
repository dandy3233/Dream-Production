import { Link } from 'react-router-dom';
import { LuPlay as Play } from 'react-icons/lu';

export default function PortfolioGrid({ items = [], onPreview }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => (
        <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border group">
          <div
            onClick={() => onPreview?.(item)}
            className="relative aspect-video bg-slate-900 cursor-pointer flex items-center justify-center"
          >
            {item.thumbnailUrl ? (
              <img src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white/50 text-sm">{item.category}</span>
            )}
            {item.mediaType === 'VIDEO' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Play className="w-10 h-10 text-gold" />
              </div>
            )}
          </div>
          <div className="p-4">
            <span className="text-xs font-semibold text-brandBlue uppercase">{item.category}</span>
            <Link to={`/portfolio/${item.slug}`} className="block font-bold text-navy mt-1 hover:text-brandBlue">
              {item.title}
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
