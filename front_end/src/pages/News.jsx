import { useNewsPage } from "../hooks/useNewsPage";
import NewsList from "../components/news/NewsList";
import Loader from "../components/common/Loader";
import SectionTitle from "../components/common/SectionTitle";

export default function News() {
  const { posts, loading } = useNewsPage();

  return (
    <div className="py-12 lg:py-16">
      <div className="px-4 sm:px-6 lg:px-8 lg:mx-16 xl:mx-20 2xl:mx-[5rem]">
        <SectionTitle subtitle="Updates & Events" title="Latest News" />
      </div>
      {loading ? <Loader /> : <NewsList posts={posts} />}
    </div>
  );
}
