import { Link } from 'react-router-dom';
import { LuArrowRight as ArrowRight, LuSparkles as Sparkles } from 'react-icons/lu';

export default function CTABanner() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-gradient-to-br from-navy via-[#002868] to-brandBlue rounded-3xl p-8 sm:p-12 md:p-14 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 shadow-xl">
          {/* Subtle decorative glow */}
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-white/10 blur-3xl" />

          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold bg-white/10 border border-white/15 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Production House &amp; Academy
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mt-4 mb-3">
              Start your story with Dream Production
            </h2>
            <p className="text-white/80 text-sm sm:text-base leading-relaxed">
              Ready to film your next commercial project or launch your creative career? Reserve your
              seat in Cinematography or Photography, or book our studio today.
            </p>
          </div>

          <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-gold text-navy font-bold px-7 py-3.5 rounded-xl shadow-lg hover:brightness-105 hover:-translate-y-0.5 transition-all duration-200"
            >
              Enroll Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center border border-white/35 text-white font-semibold px-6 py-3.5 rounded-xl hover:bg-white/10 hover:border-white/60 transition-all duration-200"
            >
              Book Studio
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
