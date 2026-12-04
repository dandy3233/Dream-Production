import { useEffect, useState } from 'react';
import Hero from '../components/home/Hero';
import Services from '../components/home/Services';
import FeaturedPortfolio from '../components/home/FeaturedPortfolio';
import StatsCounter from '../components/home/StatsCounter';
import Testimonials from '../components/home/Testimonials';
import LatestNews from '../components/home/LatestNews';
import CTABanner from '../components/home/CTABanner';
import TeamSection from '../components/about/TeamSection';
import { portfolioService } from '../services/portfolioService';
import { testimonialService } from '../services/testimonialService';
import { newsService } from '../services/newsService';
import { teamService } from '../services/teamService';
import { FALLBACK_TEAM } from '../data/teamData';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [news, setNews] = useState([]);
  const [team, setTeam] = useState(FALLBACK_TEAM);

  useEffect(() => {
    portfolioService.getAll({ featured: true }).then((r) => setFeatured(r.data || [])).catch(() => {});
    testimonialService.getAll().then((r) => setTestimonials(r.data || [])).catch(() => {});
    newsService.getAll({ published: true }).then((r) => setNews(r.data || [])).catch(() => {});
    teamService
      .getAll()
      .then((r) => {
        if (r.data && r.data.length > 0) setTeam(r.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-offwhite">
      <Hero />
      <StatsCounter />
      <Services />
      {/* <FeaturedPortfolio items={featured} /> */}
      <TeamSection team={team.slice(0, 4)} ctaTo="/team" ctaLabel="Work with our team" />
      <Testimonials items={testimonials} />
      <LatestNews posts={news} />
      <CTABanner />
    </div>
  );
}
