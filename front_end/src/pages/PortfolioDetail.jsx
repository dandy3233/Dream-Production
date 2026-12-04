import { useParams, Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { portfolioService } from '../services/portfolioService';
import Loader from '../components/common/Loader';
import BackButton from '../components/common/BackButton';

export default function PortfolioDetail() {
  const { slug } = useParams();
  const { data: item, loading, error } = useFetch(() => portfolioService.getOne(slug), [slug]);

  if (loading) return <Loader />;
  if (error || !item) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold text-navy mb-5">Project Not Found</h2>
      <BackButton to="/portfolio" label="Back to Portfolio" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-6">
        <BackButton to="/portfolio" label="Back to Portfolio" />
      </div>
      <span className="text-xs font-semibold uppercase tracking-wider text-gold">{item.category}</span>
      <h1 className="text-4xl font-extrabold text-navy mt-2 mb-4">{item.title}</h1>
      {item.client && <p className="text-slateBrand text-sm mb-2">Client: <strong>{item.client}</strong></p>}

      <div className="rounded-2xl overflow-hidden bg-slate-900 aspect-video mb-8">
        {item.mediaType === 'VIDEO' ? (
          <video src={item.mediaUrl} controls className="w-full h-full" />
        ) : (
          <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
        )}
      </div>

      {item.description && (
        <div className="prose max-w-none text-slate-700 mb-10">
          <p>{item.description}</p>
        </div>
      )}
    </div>
  );
}
