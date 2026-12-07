import { useEffect, useState } from 'react';
import Hero from '../components/home/Hero';
import Services from '../components/home/Services';
import FeaturedPortfolio from '../components/home/FeaturedPortfolio';
import StatsCounter from '../components/home/StatsCounter';
import Testimonials from '../components/home/Testimonials';
import AnnouncementBanner from '../components/home/AnnouncementBanner';
import CTABanner from '../components/home/CTABanner';
import TeamSection from '../components/about/TeamSection';
import { portfolioService } from '../services/portfolioService';
import { testimonialService } from '../services/testimonialService';
import { announcementService } from '../services/announcementService';
import { teamService } from '../services/teamService';
import { FALLBACK_TEAM } from '../data/teamData';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [team, setTeam] = useState(FALLBACK_TEAM);

  useEffect(() => {
    portfolioService.getAll({ featured: true }).then((r) => setFeatured(r.data || [])).catch(() => {});
    testimonialService.getAll().then((r) => setTestimonials(r.data || [])).catch(() => {});
    announcementService.getAll({ active: true }).then((r) => setAnnouncements(r.data || [])).catch(() => {});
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
      <AnnouncementBanner announcements={announcements} />
      <CTABanner />
    </div>
  );
}
