import { useParams } from "react-router-dom";
import NewsSearch from "../components/news/NewsSearch";
import NewsCategories from "../components/news/NewsCategories";
import RecentPosts from "../components/news/RecentPosts";
import NewsTags from "../components/news/NewsTags";
import NewsContent from "../components/news/NewsContent";
import { useNewsPage, useSingleNews } from "../hooks/useNewsPage";
import Loader from "../components/common/Loader";
import BackButton from "../components/common/BackButton";

export default function NewsDetail() {
  const { slug } = useParams();
  const { post: singlePost, loading: singleLoading } = useSingleNews(slug);
  const { posts, categories, tags, recentPosts, loading: blogLoading } = useNewsPage();

  if (singleLoading || blogLoading) {
    return <Loader />;
  }

  const post =
    singlePost ||
    posts.find(
      (p) => String(p.slug) === String(slug) || String(p._id) === String(slug)
    );

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-navy mb-5">News Not Found</h2>
        <BackButton to="/news" label="Back to News" />
      </div>
    );
  }

  return (
    <div className="flex flex-col pt-10 lg:pt-20 mb-6 lg:mb-16">
      <main className="px-4 py-12 sm:px-6 lg:px-8 lg:mx-16 xl:mx-20 2xl:mx-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-6 xl:gap-8 2xl:gap-11">
          {/* Main Content */}
          <div className="w-full lg:w-[70%]">
            <NewsContent post={post} />
          </div>

          {/* Sidebar */}
          <aside className="w-full space-y-11 lg:w-[31%]">
            <NewsSearch />
            <NewsCategories categories={categories} />
            <RecentPosts posts={recentPosts} />
            <NewsTags tags={tags} />
          </aside>
        </div>
      </main>
    </div>
  );
}
