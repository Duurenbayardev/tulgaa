"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Header from "../components/Header"

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  // Hero destinations data with 3 different images
  const heroDestinations = [
    {
      id: 1,
      title: "Говийн гайхамшиг",
      subtitle: "Цөлийн дундах нууцлаг адал явдал",
      image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1920&q=80",
    },
    {
      id: 2,
      title: "Тэнгэрийн хаалга",
      subtitle: "Жанжиажи эшүүд нислэгтэй аялал",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlwWiRDES5yKwMAVscOpbWCnU0isZh-DnikTyz21-xfynhyOq60921wL0&s=10",
    },
    {
      id: 3,
      title: "Хөвсгөлийн эрдэнэ",
      subtitle: "Цэнхэр нуурын эргээс эхлэх аялал",
      image: "https://natureroamers.com/wp-content/uploads/2026/07/scenic-mountain-travel-destinations-1.jpg",
    },
  ];

  // Sample travel packages data with diverse colors
  const travelPackages = [
    {
      id: 1,
      destination: "Хятад",
      title: "БЭЙДАЙХЭ ХОТЫН АЯЛАЛ",
      date: "2026.08.29 - 09.04",
      price: "950,000₮",
      discountPrice: "690,000₮",
      days: "7 өдөр",
      tag: "Хямдралтай",
      bgGradient: "from-[#e8f0e8] to-[#a8c8a8]",
      accentColor: "#1a5a1a",
      tagColor: "bg-[#1a5a1a]",
    },
    {
      id: 2,
      destination: "Хятад",
      title: "ХӨХ ХОТЫН АЯЛАЛ",
      date: "2026.08.21 - 08.25",
      price: "Захиалах",
      days: "5 өдөр",
      tag: null,
      bgGradient: "from-[#f0e8d8] to-[#d4b896]",
      accentColor: "#8a6a3a",
    },
    {
      id: 3,
      destination: "Хятад",
      title: "ЖИНИН - ЛИНХУ - ХӨХ ХОТЫН АЯЛАЛ",
      subtitle: "(ШИНЖИЛГЭЭ БАГТСАН)",
      date: "2026.08.22 - 08.28",
      price: "850,000₮",
      days: "7 өдөр",
      tag: "Шинэ",
      bgGradient: "from-[#e8eaf0] to-[#b0bcd4]",
      accentColor: "#4a5a8a",
      tagColor: "bg-[#4a5a8a] text-white",
    },
    {
      id: 4,
      destination: "Хятад",
      title: "ШАНХАЙ ХОТЫН АЯЛАЛ",
      date: "2026.09.05 - 09.12",
      price: "1,100,000₮",
      discountPrice: "890,000₮",
      days: "8 өдөр",
      tag: "Хямдралтай",
      bgGradient: "from-[#e8f4f0] to-[#a8d4c4]",
      accentColor: "#1a6a5a",
      tagColor: "bg-[#1a6a5a]",
    },
    {
      id: 5,
      destination: "Хятад",
      title: "БЭЭЖИН ХОТЫН АЯЛАЛ",
      date: "2026.09.10 - 09.16",
      price: "980,000₮",
      days: "7 өдөр",
      tag: null,
      bgGradient: "from-[#f0ece8] to-[#d4c8b8]",
      accentColor: "#8a6a4a",
    },
  ];

  // Popular destinations data with diverse colors
  const popularDestinations = [
    {
      name: "ГОВЬ",
      title: "ГОВЬ ЦӨЛИЙН АЯЛАЛ",
      price: "1,200,000₮",
      days: "10 өдөр",
      bgGradient: "from-[#f0e8d8] to-[#d4b896]",
    },
    {
      name: "АЛТАЙ",
      title: "АЛТАЙ ТАВАН БОГД",
      price: "1,450,000₮",
      days: "12 өдөр",
      bgGradient: "from-[#e8eaf0] to-[#b0bcd4]",
    },
    {
      name: "ХӨВСГӨЛ",
      title: "ХӨВСГӨЛ НУУРЫН АЯЛАЛ",
      price: "980,000₮",
      days: "8 өдөр",
      bgGradient: "from-[#e8f4f0] to-[#a8d4c4]",
    },
    {
      name: "ТЭНГЭР",
      title: "ТЭНГЭРИЙН ЦЭГ",
      price: "1,100,000₮",
      days: "9 өдөр",
      bgGradient: "from-[#e8e0e8] to-[#c8b8c8]",
    },
    {
      name: "ОРХОН",
      title: "ОРХОН ХҮНДИЙН АЯЛАЛ",
      price: "760,000₮",
      days: "6 өдөр",
      bgGradient: "from-[#e8f0e8] to-[#b0d0b0]",
    },
    {
      name: "ХАНГАЙ",
      title: "ХАНГАЙ НУТГИЙН АЯЛАЛ",
      price: "820,000₮",
      days: "7 өдөр",
      bgGradient: "from-[#e8ecf0] to-[#b0c4d4]",
    },
  ];

  // Embla Carousel for Recommended Travels
  const [emblaRefRecommended, emblaApiRecommended] = useEmblaCarousel({
    slidesToScroll: 1,
    align: "start",
    loop: true,
    breakpoints: {
      "(min-width: 768px)": { slidesToScroll: 2, align: "start" },
      "(min-width: 1024px)": { slidesToScroll: 3, align: "start" },
    },
  });

  // Embla Carousel for Popular Destinations
  const [emblaRefPopular, emblaApiPopular] = useEmblaCarousel({
    slidesToScroll: 1,
    align: "start",
    loop: true,
    breakpoints: {
      "(min-width: 640px)": { slidesToScroll: 2, align: "start" },
      "(min-width: 1024px)": { slidesToScroll: 4, align: "start" },
    },
  });

  // Handle scroll for header transparency
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      // Set isScrolled to true when scrolled past 50px
      setIsScrolled(scrollPosition > 50);
    };

    // Initial check
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-scroll for Hero - Fade effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroDestinations.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [heroDestinations.length]);

  // Auto-scroll for Recommended
  useEffect(() => {
    if (!emblaApiRecommended) return;
    const interval = setInterval(() => {
      if (emblaApiRecommended.canScrollNext()) {
        emblaApiRecommended.scrollNext();
      } else {
        emblaApiRecommended.scrollTo(0);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [emblaApiRecommended]);

  // Auto-scroll for Popular
  useEffect(() => {
    if (!emblaApiPopular) return;
    const interval = setInterval(() => {
      if (emblaApiPopular.canScrollNext()) {
        emblaApiPopular.scrollNext();
      } else {
        emblaApiPopular.scrollTo(0);
      }
    }, 4500);
    return () => clearInterval(interval);
  }, [emblaApiPopular]);

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      <Header currentPage="home" />

      {/* Hero Section - Full Screen with Fading Background */}
      <section className="relative w-full h-screen overflow-hidden">
        {/* Background Image - Fading */}
        <div className="absolute inset-0 bg-[#1a2e1a]">
          {heroDestinations.map((dest, index) => (
            <div
              key={dest.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentHeroIndex ? "opacity-100" : "opacity-0"
                }`}
            >
              <Image
                src={dest.image}
                alt={dest.title}
                fill
                className="object-cover"
                priority={index === 0}
              />
            </div>
          ))}
          {/* Gradient Overlay - stays constant */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a2e1a]/40 via-[#1a2e1a]/20 to-[#1a2e1a]/70 pointer-events-none" />
          <div className="absolute inset-0 bg-[#1a2e1a]/10 pointer-events-none" />
        </div>

        {/* Centered Content - Fading text */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-6 max-w-4xl mx-auto">
          {/* Decorative elements */}
          <div className="flex items-center gap-6 mb-8">
            <div className="w-12 h-px bg-white/40" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-12 h-px bg-white/40" />
          </div>

          <div className="relative w-full">
            {heroDestinations.map((dest, index) => (
              <div
                key={dest.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentHeroIndex ? "opacity-100" : "opacity-0"
                  }`}
              >
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-[0.01em] text-white leading-tight drop-shadow-lg">
                  {dest.title}
                </h1>
                <p className="text-base sm:text-lg md:text-xl font-light text-white/80 tracking-[0.08em] mt-3 max-w-2xl drop-shadow mx-auto">
                  {dest.subtitle}
                </p>
              </div>
            ))}
            {/* Invisible spacer to maintain height */}
            <div className="opacity-0">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light tracking-[0.15em] text-white leading-tight drop-shadow-lg">
                {heroDestinations[0].title}
              </h1>
              <p className="text-base sm:text-lg md:text-xl font-light text-white/80 tracking-[0.08em] mt-3 max-w-2xl drop-shadow mx-auto">
                {heroDestinations[0].subtitle}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
            <a
              href="#"
              className="group flex items-center gap-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/30 px-7 py-3 text-white font-light tracking-[0.1em] text-sm hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              <span>Хөтөлбөр үзэх</span>
              <svg
                className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* Scroll indicator - stays fixed */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-white/40 text-[10px] tracking-[0.2em] uppercase font-light">Доош</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent" />
        </div>

        {/* Dot indicators */}

      </section>

      {/* Recommended Travels Section - Carousel */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="mb-12">
            <span className="inline-block text-[10px] tracking-[0.2em] uppercase text-[#2a5a2a] font-medium border-b border-[#d4e0d4] pb-2">
              Санал болгох
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium text-[#1a2e1a] mt-3 tracking-wide">
              ЭРЭЛТТЭЙ АЯЛАЛ
            </h2>
            <p className="text-sm font-medium text-[#5a6a5a] mt-1">
              Аялагчдын хамгийн их үзэж буй хөтөлбөрүүд.
            </p>
          </div>

          {/* Embla Carousel */}
          <div className="overflow-hidden" ref={emblaRefRecommended}>
            <div className="flex -mx-3">
              {travelPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="min-w-[85%] sm:min-w-[45%] lg:min-w-[30%] px-3 flex-shrink-0"
                >
                  <div className="group rounded-2xl border border-[#e8eee8] overflow-hidden hover:border-[#b8ccb8] hover:shadow-[0_8px_32px_rgba(26,58,26,0.08)] transition-all duration-300 hover:-translate-y-1">
                    {/* Colored background */}
                    <div
                      className={`aspect-[4/3] bg-gradient-to-br ${pkg.bgGradient} relative overflow-hidden`}
                    >
                      <div className="absolute inset-0 flex items-center justify-center text-[#2a5a2a]/10 text-7xl font-light">
                        ✦
                      </div>
                      {pkg.tag && (
                        <span
                          className={`absolute top-4 right-4 text-[10px] font-medium tracking-wide px-3 py-1 rounded-full ${pkg.tag === "Хямдралтай"
                            ? "bg-[#1a3a1a] text-white"
                            : "bg-white/80 text-[#2a5a2a]"
                            }`}
                        >
                          {pkg.tag}
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-medium text-[#2a5a2a] tracking-wider uppercase">
                          {pkg.destination}
                        </span>
                        <span className="w-4 h-px bg-[#d4e0d4]" />
                      </div>

                      <h3 className="text-base font-medium text-[#1a2e1a] tracking-wide leading-tight">
                        {pkg.title}
                      </h3>
                      {pkg.subtitle && (
                        <p className="text-xs font-medium text-[#5a6a5a] mt-0.5">
                          {pkg.subtitle}
                        </p>
                      )}

                      <div className="flex items-center gap-2 mt-3 text-xs text-[#5a6a5a]">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <span>{pkg.date}</span>
                      </div>

                      <div className="flex items-end justify-between mt-4 pt-4 border-t border-[#e8eee8]">
                        <div>
                          {pkg.discountPrice ? (
                            <>
                              <span className="text-lg font-medium text-[#1a3a1a]">
                                {pkg.discountPrice}
                              </span>
                              <span className="text-xs text-[#8a9a8a] line-through ml-2">
                                {pkg.price}
                              </span>
                            </>
                          ) : (
                            <span
                              className={`text-lg font-medium ${pkg.price === "Захиалах"
                                ? "text-[#2a5a2a]"
                                : "text-[#1a3a1a]"
                                }`}
                            >
                              {pkg.price}
                            </span>
                          )}
                          <span className="block text-[10px] text-[#8a9a8a] tracking-wider font-medium">
                            {pkg.days}
                          </span>
                        </div>
                        <button className="group/btn text-sm font-medium text-[#1a3a1a] hover:text-white px-4 py-1.5 rounded-full border border-[#d4e0d4] hover:bg-[#1a3a1a] hover:border-[#1a3a1a] transition-all duration-300">
                          Захиалах
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* View All Button */}
          <div className="text-center mt-10">
            <a
              href="/tours"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1a3a1a] tracking-[0.05em] border-b border-[#d4e0d4] hover:border-[#1a3a1a] pb-1 transition-colors"
            >
              Бүх аяллыг харах
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* Popular Destinations Section - Dark Green Background */}
      <section className="py-20 px-6 bg-gradient-to-b from-[#0f2a0f] to-[#1a3a1a]">
        <div className="max-w-7xl mx-auto">
          {/* Section Header - White text */}
          <div className="mb-12">
            <span className="inline-block text-[10px] tracking-[0.2em] uppercase text-[#7a9a7a] font-medium border-b border-[#2a4a2a] pb-2">
              Онцлох
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium text-white mt-3 tracking-wide">
              ТҮГЭЭМЭЛ АЯЛАЛ
            </h2>
            <p className="text-sm font-medium text-[#8aaa8a] mt-1">
              Монголын хамгийн үзэсгэлэнтэй газрууд
            </p>
          </div>

          {/* Embla Carousel */}
          <div className="overflow-hidden" ref={emblaRefPopular}>
            <div className="flex -mx-3">
              {popularDestinations.map((dest) => (
                <div
                  key={dest.name}
                  className="min-w-[85%] sm:min-w-[45%] lg:min-w-[22%] px-3 flex-shrink-0"
                >
                  <div className="group rounded-2xl border border-[#2a4a2a] overflow-hidden hover:border-[#4a7a4a] hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all duration-300 hover:-translate-y-1 bg-white/5 backdrop-blur-sm">
                    {/* Colored background */}
                    <div
                      className={`aspect-[4/3] bg-gradient-to-br ${dest.bgGradient} relative overflow-hidden opacity-90`}
                    >
                      <div className="absolute inset-0 flex items-center justify-center text-[#2a5a2a]/10 text-7xl font-light">
                        ✦
                      </div>
                      <div className="absolute top-4 left-4">
                        <span className="text-[10px] font-medium text-[#1a3a1a]/70 tracking-wider uppercase bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded">
                          {dest.name}
                        </span>
                      </div>
                    </div>

                    {/* Content - White text */}
                    <div className="p-5">
                      <h3 className="text-base font-medium text-white tracking-wide leading-tight">
                        {dest.title}
                      </h3>

                      <div className="flex items-center gap-2 mt-2 text-xs text-[#8aaa8a]">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span>{dest.days}</span>
                      </div>

                      <div className="flex items-end justify-between mt-4 pt-4 border-t border-[#2a4a2a]">
                        <span className="text-lg font-medium text-[#aaccaa]">
                          {dest.price}
                        </span>
                        <button className="group/btn text-sm font-medium text-[#8aaa8a] hover:text-white px-4 py-1.5 rounded-full border border-[#2a4a2a] hover:bg-white/10 hover:border-[#4a7a4a] transition-all duration-300">
                          Дэлгэрэнгүй
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block text-[10px] tracking-[0.2em] uppercase text-[#2a5a2a] font-medium border-b border-[#d4e0d4] pb-2">
              Онцлог
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium text-[#1a2e1a] mt-4 tracking-wide">
              БИДНИЙ ҮЙЛЧИЛГЭЭ
            </h2>
            <p className="text-sm font-medium text-[#5a6a5a] mt-2 max-w-md mx-auto">
              Таны аяллыг тохижуулах бүрэн боломжууд
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Тансаг зочид буудал",
                desc: "Гэр, зочид буудал, амралтын газрууд",
                icon: "🏕️",
              },
              {
                title: "Хувийн аялал",
                desc: "Мэргэжлийн хөтөч, жолоочтой аялал",
                icon: "🚙",
              },
              {
                title: "Соёлын арга хэмжээ",
                desc: "Наадам, ёс заншлын тусгай үзүүлбэр",
                icon: "🎭",
              },
              {
                title: "Агаарын аялал",
                desc: "Говь, Алтайн нуруугаар нисэх",
                icon: "✈️",
              },
            ].map((item) => (
              <div key={item.title}
                className="group p-6 rounded-2xl border border-[#e8eee8] hover:border-[#b8ccb8] hover:shadow-[0_4px_24px_rgba(26,58,26,0.06)] transition-all duration-300 hover:-translate-y-1 bg-white"
              >
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="font-medium text-[#1a2e1a] tracking-wide">
                  {item.title}
                </h3>
                <p className="text-sm font-medium text-[#5a6a5a] mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-[#f8fbf8]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="w-12 h-px bg-[#1a3a1a]/20" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#1a3a1a]/20" />
            <div className="w-12 h-px bg-[#1a3a1a]/20" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-medium text-[#1a2e1a] tracking-wide">
            Монголын аяллыг эхлүүлэх үү?
          </h3>
          <p className="text-sm font-medium text-[#5a6a5a] mt-2 max-w-md mx-auto">
            Бид таны хүссэн аяллыг төлөвлөж, мартагдашгүй туршлага бэлэглэе.
          </p>
          <a
            href="#"
            className="inline-block mt-8 rounded-full bg-[#1a3a1a] px-10 py-3.5 text-sm font-medium text-white tracking-[0.05em] hover:bg-[#2a4a2a] transition-all shadow-sm hover:shadow-md hover:scale-105"
          >
            Аяллаа төлөвлөх
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e8eee8] py-8 px-6 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#5a6a5a] tracking-wide">
          <p>© 2026 Монгол Аялал — curated travel experiences</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-[#1a4a1a] transition-colors">
              Нууцлал
            </a>
            <a href="#" className="hover:text-[#1a4a1a] transition-colors">
              Нөхцөл
            </a>
            <a href="#" className="hover:text-[#1a4a1a] transition-colors">
              Холбоо барих
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}