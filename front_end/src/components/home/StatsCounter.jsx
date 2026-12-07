import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FaUsers, FaGraduationCap, FaBriefcase, FaAward, FaCamera, FaStar } from 'react-icons/fa';
import { LuTrendingUp as TrendingUp } from 'react-icons/lu';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import api from '../../services/api';
import { FALLBACK_STATS } from '../../data/statsData';

const ICON_MAP = {
  graduation: FaGraduationCap,
  users:      FaUsers,
  film:       FaBriefcase,
  sparkles:   TrendingUp,
  award:      FaAward,
  camera:     FaCamera,
  star:       FaStar,
};

const formatNumber = (num) => {
  if (num >= 1_000_000_000)
    return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  if (num >= 1_000_000)
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000)
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return num.toString();
};

function CounterItem({ label, target, suffix, icon, active }) {
  const [count, setCount] = useState(0);
  const Icon = ICON_MAP[icon] || TrendingUp;

  useEffect(() => {
    if (!active) return;
    let start = 0;
    const duration = 900;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [active, target]);

  return (
    <div className="group bg-white rounded-xl border border-slate-100 shadow-[0_4px_20px_rgba(0,31,84,0.06)] hover:shadow-[0_8px_28px_rgba(0,119,204,0.12)] hover:-translate-y-0.5 transition-all duration-300 px-5 py-5 flex items-center gap-4">
      {/* Icon */}
      <div className="shrink-0 text-brandBlue group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-9 h-9 sm:w-10 sm:h-10" />
      </div>

      {/* Number + Label */}
      <div className="min-w-0">
        <p className="text-2xl sm:text-3xl font-extrabold text-navy leading-none tracking-tight">
          {formatNumber(count)}
          {suffix && <span className="text-brandBlue">{suffix}</span>}
        </p>
        <p className="text-xs sm:text-sm text-slateBrand mt-1 font-medium leading-tight">
          {label}
        </p>
      </div>
    </div>
  );
}

export default function StatsCounter() {
  const { ref, isVisible } = useScrollAnimation(0.2);
  const { data: apiStats = [] } = useQuery({
    queryKey: ['stats', 'COUNTER'],
    queryFn: async () => {
      const res = await api.get('/stats', { params: { placement: 'COUNTER' } });
      return Array.isArray(res.data?.data) ? res.data.data : [];
    },
  });
  const stats = apiStats.length > 0 ? apiStats : FALLBACK_STATS;

  return (
    <section ref={ref} className="bg-offwhite py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {stats.map((s) => (
          <CounterItem key={s.id || s.label} {...s} active={isVisible} />
        ))}
      </div>
    </section>
  );
}
