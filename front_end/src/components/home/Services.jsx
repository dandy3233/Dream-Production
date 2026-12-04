import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { workData } from '../../data/HomePageData';
import { HiChevronRight } from 'react-icons/hi';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { Link } from 'react-router-dom';

export default function Services() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const totalSlides = workData.features.length;
  const slidesPerView = 4;
  const totalPages = Math.ceil(totalSlides / slidesPerView);
  const currentPage = Math.floor(activeIndex / slidesPerView);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const itemsPerSlide = 5;
  const featureGroups = [];
  for (let i = 0; i < workData.features.length; i += itemsPerSlide) {
    featureGroups.push(workData.features.slice(i, i + itemsPerSlide));
  }

  return (
    <section id="services" className="py-12 md:py-20 lg:py-24 xl:py-28 lg:px-8 xl:px-14 bg-white overflow-hidden">
      <style>
        {`
          .mobile-dots .swiper-pagination-bullet {
            background-color: rgba(0, 119, 204, 0.25) !important;
            opacity: 1 !important;
            width: 10px !important;
            height: 10px !important;
            margin: 0 2px !important;
            display: inline-block;
            border-radius: 50%;
            transition: all 0.3s ease;
          }
          .mobile-dots .swiper-pagination-bullet-active {
            background-color: #001F54 !important;
            width: 10px !important;
            height: 10px !important;
            transform: scale(1.25);
            box-shadow: 0 2px 6px rgba(0,31,84,0.3);
          }
        `}
      </style>

      <div className="px-6 lg:px-0">
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-12 lg:gap-[20px] xl:gap-[180px]">
          {/* LEFT CONTENT */}
          <div className="space-y-6 lg:space-y-10 lg:ml-2 xl:ml-20">
            <div className="space-y-8">
              <span className="text-gold font-bold uppercase tracking-[0.2em] text-sm xl:text-base block">
                {workData.subtitle}
              </span>
              <h2 className="text-3xl sm:text-3xl lg:text-[38px] xl:text-[38px] font-bold text-navy leading-snug sm:leading-[1.4] lg:leading-[1.35] xl:leading-[1.35] tracking-tight text-balance">
                {workData.title}
              </h2>
              <p className="text-slateBrand text-base lg:text-[18px] leading-relaxed max-w-2xl">
                {workData.description1}
              </p>
              <p className="text-slateBrand text-base lg:text-[18px] leading-relaxed max-w-2xl">
                {workData.description2}
              </p>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 bg-navy text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-brandBlue transition-all shadow-sm"
            >
              <span>Read More</span>
              <HiChevronRight className="w-5 h-5 text-gold" />
            </Link>
          </div>

          {/* RIGHT SLIDER SECTION */}
          <div className="w-full">
            {isMobile ? (
              <div className="relative">
                <Swiper
                  direction="horizontal"
                  slidesPerView={1}
                  spaceBetween={20}
                  pagination={{
                    clickable: true,
                    el: '.mobile-dots',
                    bulletActiveClass: 'swiper-pagination-bullet-active',
                  }}
                  onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                  modules={[Autoplay, Pagination]}
                  className="w-full"
                >
                  {featureGroups.map((group, idx) => (
                    <SwiperSlide key={idx}>
                      <div className="flex flex-col gap-3">
                        {group.map((item) => (
                          <FeatureCard key={item.id} feature={item} isMobile={true} />
                        ))}
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>

                <div className="mobile-dots flex justify-center gap-0 mt-8" />
              </div>
            ) : (
              <div className="flex items-center gap-8 w-full">
                <div className="flex-1 h-[510px]">
                  <Swiper
                    direction="vertical"
                    slidesPerView={4}
                    spaceBetween={18}
                    loop={true}
                    autoplay={{ delay: 3000 }}
                    onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                    modules={[Autoplay]}
                    className="h-full w-full"
                  >
                    {workData.features.map((feature, index) => (
                      <SwiperSlide key={feature.id}>
                        <FeatureCard
                          feature={feature}
                          isMobile={false}
                          stagger={index % 2 !== 0}
                          isActive={activeIndex === index}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>

                {/* THE PROGRESS LINE & NAV BUTTON (DESKTOP ONLY) */}
                <div className="flex flex-col items-center lg:pt-10 gap-3 h-[480px]">
                  <div className="flex flex-col gap-1 items-center my-1">
                    {Array.from({ length: totalPages }).map((_, dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`rounded-full transition-all duration-300 ${
                          dotIdx === currentPage
                            ? 'w-2.5 h-2.5 bg-navy shadow-md scale-125'
                            : 'w-2 h-2 bg-brandBlue/25'
                        }`}
                      />
                    ))}
                  </div>

                  <span className="text-sm font-bold text-gold">
                    {String(activeIndex + 1).padStart(2, '0')}
                  </span>

                  <div className="w-[4px] h-full bg-slate-200/70 relative rounded-full overflow-hidden">
                    <div
                      className="absolute top-0 left-0 w-full bg-gold transition-all duration-500 ease-out"
                      style={{ height: `${((activeIndex + 1) / totalSlides) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slateBrand/50">0{totalSlides}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ feature, isMobile, stagger = false }) {
  const Icon = feature.icon;
  return (
    <div
      className={`
      bg-white py-5 px-6 lg:py-6 lg:px-6 xl:px-8
      shadow-[0_12px_35px_rgba(0,31,84,0.08)] 
      border-l-[6px] border-gold 
      rounded-r-xl lg:w-[80%] 2xl:w-[78%]
      flex items-center gap-5 
      transition-all duration-300 ease-out
      ${!isMobile && stagger ? 'lg:ml-20 xl:ml-40' : 'lg:ml-0'}
    `}
    >
      <div className="text-brandBlue text-2xl lg:text-[30px] flex-shrink-0">
        <Icon />
      </div>
      <p className="text-navy w-full font-bold text-base lg:text-[18px] leading-snug">
        {feature.text}
      </p>
    </div>
  );
}

FeatureCard.propTypes = {
  feature: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    icon: PropTypes.elementType.isRequired,
    text: PropTypes.string.isRequired,
  }).isRequired,
  isMobile: PropTypes.bool.isRequired,
  stagger: PropTypes.bool,
  isActive: PropTypes.bool,
};
