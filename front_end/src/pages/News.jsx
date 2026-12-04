import { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { newsService } from '../services/newsService';
import NewsCard from '../components/news/NewsCard';
import NewsSidebar from '../components/news/NewsSidebar';
import Pagination from '../components/news/Pagination';
import Loader from '../components/common/Loader';
import SectionTitle from '../components/common/SectionTitle';

const PAGE_SIZE = 6;

export default function News() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const { data, loading } = useFetch(() => newsService.getAll({ published: true }), []);
  const all = data || [];

  const filtered = all.filter((p) => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || p.category === category;
    return matchSearch && matchCat;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <SectionTitle subtitle="Updates & Events" title="Latest News" />
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <div className="mb-6">
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search articles..."
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          {loading ? (
            <Loader />
          ) : paged.length === 0 ? (
            <p className="text-slateBrand py-10 text-center">No articles found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {paged.map((post) => <NewsCard key={post.id} post={post} />)}
            </div>
          )}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
        <div className="lg:w-64 shrink-0">
          <NewsSidebar
            categories={['All', ...new Set(all.map((p) => p.category).filter(Boolean))]}
            onSelectCategory={(c) => { setCategory(c); setPage(1); }}
          />
        </div>
      </div>
    </div>
  );
}
