import { Link } from 'react-router-dom';
import {
  LuEye,
  LuTarget,
  LuSparkles,
  LuCamera,
  LuStar,
  LuFilm,
} from 'react-icons/lu';
import { CORE_VALUES, WHY_CHOOSE_US, MILESTONES } from '../data/aboutData';

export default function About() {
  return (
    <div className="bg-offwhite">
      {/* 01 / OUR STORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-0.5 bg-gold rounded-full" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                01 / OUR STORY
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-navy leading-[1.12] tracking-tight mb-6">
              Crafting Ethiopia’s Visual Legacy
            </h1>
            <p className="text-slateBrand text-sm sm:text-base leading-relaxed mb-4">
              Established in Metu, Oromia, Ethiopia, Dream Production is dedicated to
              delivering high-quality filmmaking, photography, and visual storytelling.
              Built on a passion for creativity and excellence, the company has developed
              into a professional production house and training academy committed to
              nurturing creative talent and showcasing Ethiopian stories to the world.
            </p>
            <p className="text-slateBrand text-sm sm:text-base leading-relaxed mb-8">
              We bridge commercial excellence with creative education — producing compelling
              campaigns, documentaries, and visual art while mentoring the next generation of East
              African directors, cinematographers, and photographers.
            </p>

            {/* 3 Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-navy">53+</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slateBrand mt-1">
                  Commercials &amp; Films
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-brandBlue">4+</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slateBrand mt-1">
                  Academy Graduates
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-navy">2+</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slateBrand mt-1">
                  Years of Storytelling
                </div>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-navy via-[#002868] to-slate-900 aspect-[4/3] shadow-lg relative flex items-center justify-center">
              <div className="text-center text-white/80 p-8">
                <LuFilm className="w-16 h-16 text-gold mx-auto mb-3 opacity-80" />
                <p className="font-heading font-bold text-lg text-white">On-Set Production &amp; Academy</p>
                <p className="text-xs text-white/65 mt-1">Metu, Oromia, Ethiopia</p>
              </div>
            </div>

            {/* Overlapping Navy Card */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 bg-navy text-white rounded-2xl p-5 shadow-xl max-w-xs border border-white/10">
              <div className="flex items-center gap-2 text-gold text-[10px] font-bold uppercase tracking-widest mb-1.5">
                <LuStar className="w-3.5 h-3.5 fill-gold" />
                <span>Academy &amp; Studio</span>
              </div>
              <p className="text-xs text-white/85 leading-relaxed">
                Empowering creators with industry-standard cinema gear and hands-on mentorship.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Vision & Our Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-7 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-navy text-gold flex items-center justify-center mb-4">
              <LuEye className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-navy mb-2">Our Vision</h2>
            <p className="text-sm text-slateBrand leading-relaxed">
              To be East Africa’s leading creative hub where visual storytelling, technical mastery,
              and cultural authenticity converge to inspire global audiences.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-7 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-brandBlue/10 text-brandBlue flex items-center justify-center mb-4">
              <LuTarget className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-navy mb-2">Our Mission</h2>
            <p className="text-sm text-slateBrand leading-relaxed">
              To deliver cinematic production services for brands and institutions while equipping
              aspiring Ethiopian filmmakers and photographers with practical, career-ready skills.
            </p>
          </div>
        </div>
      </section>

      {/* 02 / CORE VALUES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-0.5 bg-gold rounded-full" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              02 / CORE VALUES
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
            Principles That Guide Every Frame
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CORE_VALUES.map(({ Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="w-10 h-10 rounded-xl bg-brandBlue/10 text-brandBlue flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-navy mb-2">{title}</h3>
              <p className="text-xs text-slateBrand leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 03 / WHY CHOOSE US + 04 / OUR JOURNEY (Deep Navy Band) */}
      <section className="bg-navy text-white py-16 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left: Why Choose Us */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-0.5 bg-gold rounded-full" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                  03 / WHY CHOOSE US
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Where Production Meets Education
              </h2>
              <p className="text-sm text-white/75 mt-3 leading-relaxed">
                Unlike traditional schools or isolated agencies, Dream Production operates as a
                living studio. Students learn inside active commercial workflows, and clients
                benefit from a deeply skilled creative house.
              </p>
            </div>

            <div className="space-y-4">
              {WHY_CHOOSE_US.map(({ Icon, title, desc }) => (
                <div
                  key={title}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-start gap-3.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center text-gold shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{title}</h3>
                    <p className="text-xs text-white/70 mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Our Journey Timeline */}
          <div className="lg:col-span-7">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-0.5 bg-gold rounded-full" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                  05 / OUR JOURNEY
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">Our Journey in Ethiopia</h2>
            </div>

            <div className="relative pl-6 border-l border-gold/30 space-y-5">
              {MILESTONES.map((m) => (
                <div key={m.year} className="relative">
                  <span className="inline-block bg-gold text-navy text-[11px] font-extrabold px-2.5 py-0.5 rounded-full mb-2">
                    {m.year}
                  </span>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <h3 className="font-bold text-sm text-white mb-1">{m.title}</h3>
                    <p className="text-xs text-white/70 leading-relaxed">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Card */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy">
              Ready to Start Your Visual Journey?
            </h2>
            <p className="text-sm text-slateBrand mt-1">
              Enroll in our upcoming academy cohort or book our production team for your next
              campaign.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/register"
              className="bg-gold text-navy font-semibold px-5 py-3 rounded-xl text-sm hover:brightness-95 transition"
            >
              Apply to Academy
            </Link>
            <Link
              to="/contact"
              className="bg-navy text-white font-semibold px-5 py-3 rounded-xl text-sm hover:bg-brandBlue transition"
            >
              Contact Studio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
