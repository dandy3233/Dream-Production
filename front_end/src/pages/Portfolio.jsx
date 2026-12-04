import { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { portfolioService } from '../services/portfolioService';
import FilterTabs from '../components/portfolio/FilterTabs';
import PortfolioGrid from '../components/portfolio/PortfolioGrid';
import Lightbox from '../components/portfolio/Lightbox';
import VideoModal from '../components/portfolio/VideoModal';
import Loader from '../components/common/Loader';
import SectionTitle from '../components/common/SectionTitle';

export default function Portfolio() {
  const [category, setCategory] = useState('ALL');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [videoItem, setVideoItem] = useState(null);

  const { data, loading } = useFetch(
    () => portfolioService.getAll(category !== 'ALL' ? { category } : {}),
    [category]
  );
  const items = data || [];

  const handlePreview = (item) => {
    if (item.mediaType === 'VIDEO') setVideoItem(item);
    else setLightboxItem(item);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <SectionTitle subtitle="Our Work" title="Portfolio" />
      <FilterTabs active={category} onChange={setCategory} />
      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <p className="text-center text-slateBrand py-16">No items in this category yet.</p>
      ) : (
        <PortfolioGrid items={items} onPreview={handlePreview} />
      )}
      <Lightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
      <VideoModal item={videoItem} onClose={() => setVideoItem(null)} />
    </div>
  );
}
