"use client";

import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Link from "next/link";
import Header from "../components/Header";
import { fetchTours, fetchSiteSettings, isSupabaseConfigured } from "@/lib/db";
import type { SiteSettings, Tour } from "@/lib/types";

const DEFAULT_HERO_SLIDES = [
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

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [tours, setTours] = useState<Tour[]>([]);
  const [toursLoading, setToursLoading] = useState(true);
  const [toursError, setToursError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [imageLoad, setImageLoad] = useState({ key: "", settled: 0 });
  const [imagesTimedOut, setImagesTimedOut] = useState(false);
  const [isAppReady, setIsAppReady] = useState(false);
  const [isLoaderRemoved, setIsLoaderRemoved] = useState(false);

  // Hero slides: admin-picked tours first, then any remaining tours,
  // and finally the built-in defaults when no tours exist at all.
  const heroDestinations = useMemo(() => {
    if (tours.length === 0) return DEFAULT_HERO_SLIDES;
    const byId = new Map(tours.map((t) => [t.id, t]));
    const picked: Tour[] = [];
    const seen = new Set<number>();
    for (const id of settings?.heroTourIds ?? []) {
      if (seen.has(id)) continue;
      const t = byId.get(id);
      if (t) {
        seen.add(id);
        picked.push(t);
      }
    }
    const used = new Set(picked.map((t) => t.id));
    const rest = tours.filter((t) => !used.has(t.id) && t.images.length > 0);
    const chosen = [...picked, ...rest].filter((t) => t.images.length > 0).slice(0, 3);
    if (chosen.length === 0) return DEFAULT_HERO_SLIDES;
    return chosen.map((t) => ({
      id: t.id,
      title: t.title,
      subtitle: t.location || t.country || t.destination,
      image: t.images[0],
    }));
  }, [tours, settings]);

  // Get all unique destinations from tours data for popular destinations
  const popularDestinations = useMemo(() => {
    // Get unique countries with their best tour
    const uniqueCountries = new Map();

    tours.forEach(tour => {
      if (!uniqueCountries.has(tour.country) ||
        (tour.rating && tour.rating > (uniqueCountries.get(tour.country)?.rating || 0))) {
        uniqueCountries.set(tour.country, {
          id: tour.id,
          destination: tour.destination,
          title: tour.title,
          price: tour.priceDisplay,
          days: tour.daysDisplay,
          image: tour.images[0] || "",
          tag: tour.tag,
          rating: tour.rating || 4.5,
          date: tour.date,
          type: tour.type,
        });
      }
    });

    return Array.from(uniqueCountries.values()).slice(0, 6);
  }, [tours]);

  // Get first 6 tours for recommended section
  const recommendedTours = useMemo(() => {
    return tours.slice(0, 6);
  }, [tours]);

  // Unique hero image URLs that the intro overlay waits on.
  const heroImageUrls = useMemo(
    () =>
      Array.from(new Set(heroDestinations.map((d) => d.image))).filter(
        Boolean
      ),
    [heroDestinations]
  );
  const heroImagesKey = useMemo(() => heroImageUrls.join("\n"), [heroImageUrls]);
  const settledImageCount =
    imageLoad.key === heroImagesKey ? imageLoad.settled : 0;
  const heroImagesReady =
    heroImageUrls.length === 0 ||
    imagesTimedOut ||
    settledImageCount >= heroImageUrls.length;
  const loadProgress =
    heroImageUrls.length === 0
      ? 100
      : Math.min(
          100,
          Math.round((settledImageCount / heroImageUrls.length) * 100)
        );

  // Preload the hero images so the intro overlay slides away only
  // once everything on the page is actually visible.
  useEffect(() => {
    let cancelled = false;
    let settled = 0;
    // Safety net: never hold the page hostage to a hung request.
    const fallback = setTimeout(() => setImagesTimedOut(true), 10000);
    heroImageUrls.forEach((url) => {
      const img = new window.Image();
      img.onload = img.onerror = () => {
        if (cancelled) return;
        settled += 1;
        setImageLoad({ key: heroImagesKey, settled });
        if (settled === heroImageUrls.length) clearTimeout(fallback);
      };
      img.src = url;
    });
    return () => {
      cancelled = true;
      clearTimeout(fallback);
    };
  }, [heroImageUrls, heroImagesKey]);

  // Load tours + settings from Supabase
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    fetchTours()
      .then((data) => {
        if (!cancelled) setTours(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setToursError(err instanceof Error ? err.message : "Аяллууд ачаалахад алдаа гарлаа");
        }
      })
      .finally(() => {
        if (!cancelled) setToursLoading(false);
      });
    fetchSiteSettings()
      .then((s) => {
        if (!cancelled) setSettings(s);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setSettingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Slide the overlay up once data and hero images have finished loading.
  useEffect(() => {
    const dataReady =
      !isSupabaseConfigured || (!toursLoading && !settingsLoading);
    if (!dataReady || !heroImagesReady || isAppReady) return;
    const t = setTimeout(() => setIsAppReady(true), 400);
    return () => clearTimeout(t);
  }, [heroImagesReady, isAppReady, settingsLoading, toursLoading]);

  // Lock scrolling under the overlay, then drop it from the DOM
  // after the slide-up transition finishes.
  useEffect(() => {
    document.body.style.overflow = isAppReady ? "" : "hidden";
    if (!isAppReady) return;
    const t = setTimeout(() => setIsLoaderRemoved(true), 1100);
    return () => clearTimeout(t);
  }, [isAppReady]);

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
      "(min-width: 768px)": { slidesToScroll: 2, align: "start" },
      "(min-width: 1024px)": { slidesToScroll: 3, align: "start" },
    },
  });

  // Handle scroll for header transparency
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 50);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-scroll for Hero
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

  // Smooth scroll to top function
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      {/* Intro overlay — slides up once everything is loaded */}
      {!isLoaderRemoved && (
        <div
          aria-hidden={isAppReady}
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#013a63] transition-transform duration-1000 ease-in-out ${
            isAppReady ? "-translate-y-full" : "translate-y-0"
          }`}
        >
          <div className="flex items-center gap-6 mb-8">
            <div className="w-12 h-px bg-white/40" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-12 h-px bg-white/40" />
          </div>
          <p className="text-white text-2xl sm:text-3xl font-light tracking-[0.35em] uppercase">
            Тулга Тoур
          </p>
          <div className="mt-10 w-48 h-px bg-white/15 overflow-hidden">
            <div
              className="h-full bg-white/80 transition-all duration-500 ease-out"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
          <span className="mt-4 text-white/50 text-xs tracking-[0.25em] tabular-nums">
            {loadProgress}%
          </span>
        </div>
      )}

      <Header currentPage="home" />

      {/* Hero Section */}
      <section className="relative w-full h-screen overflow-hidden">
        <div className="absolute inset-0 bg-[#014f86]">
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
          <div className="absolute inset-0 bg-gradient-to-b from-[#014f86]/20 via-[#014f86]/5 to-[#014f86]/45 pointer-events-none" />
          <div className="absolute inset-0 bg-[#014f86]/5 pointer-events-none" />
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-6 max-w-4xl mx-auto">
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
            <Link
              href="/tours"
              onClick={scrollToTop}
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
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-white/40 text-[10px] tracking-[0.2em] uppercase font-light">Доош</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent" />
        </div>
      </section>

      {/* Recommended Travels Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <span className="inline-block text-[10px] tracking-[0.2em] uppercase text-[#2a6f97] font-medium border-b border-[#a9d6e5] pb-2">
              Санал болгох
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium text-[#014f86] mt-3 tracking-wide">
              ЭРЭЛТТЭЙ АЯЛАЛ
            </h2>
            <p className="text-sm font-medium text-[#2c7da0] mt-1">
              Аялагчдын хамгийн их үзэж буй хөтөлбөрүүд.
            </p>
          </div>

          {toursError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {toursError}
            </div>
          )}
          {!isSupabaseConfigured && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
              Supabase тохируулагдаагүй байна — .env.local файлд түлхүүрүүгээ оруулна уу.
            </div>
          )}
          {toursLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-[#dbeaf5] overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-[#e3f1fa]" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 bg-[#e3f1fa] rounded" />
                    <div className="h-4 w-3/4 bg-[#e3f1fa] rounded" />
                    <div className="h-3 w-1/2 bg-[#e3f1fa] rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
          <div className="overflow-hidden" ref={emblaRefRecommended}>
            <div className="flex -mx-3">
              {recommendedTours.map((tour) => (
                <Link
                  key={tour.id}
                  href={`/tours/${tour.id}`}
                  onClick={scrollToTop}
                  className="min-w-[85%] sm:min-w-[45%] lg:min-w-[30%] px-3 flex-shrink-0 group"
                >
                  <div className="rounded-2xl border border-[#dbeaf5] overflow-hidden hover:border-[#89c2d9] hover:shadow-[0_8px_32px_rgba(1,79,134,0.08)] transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                    <div className="aspect-[4/3] bg-gradient-to-br from-[#e3f1fa] to-[#a9d6e5] relative overflow-hidden">
                      {tour.images[0] && (
                        <div
                          className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                          style={{ backgroundImage: `url(${tour.images[0]})` }}
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center text-[#2a6f97]/10 text-7xl font-light">
                        ✦
                      </div>
                      {tour.tag && (
                        <span className={`absolute top-4 right-4 text-[10px] font-medium tracking-wide px-3 py-1 rounded-full ${tour.tag === "Premium"
                          ? "bg-[#014f86] text-white"
                          : "bg-white/80 text-[#2a6f97]"
                          }`}>
                          {tour.tag}
                        </span>
                      )}
                      <span className="absolute bottom-3 left-3 text-[10px] font-medium text-white/80 bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded">
                        {tour.daysDisplay}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-medium text-[#2a6f97] tracking-wider uppercase">
                          {tour.destination}
                        </span>
                        <span className="w-4 h-px bg-[#a9d6e5]" />
                      </div>

                      <h3 className="text-base font-medium text-[#014f86] tracking-wide leading-tight group-hover:text-[#2a6f97] transition-colors">
                        {tour.title}
                      </h3>

                      <div className="flex items-center gap-2 mt-3 text-xs text-[#2c7da0]">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{tour.date}</span>
                      </div>

                      <div className="flex items-end justify-between mt-4 pt-4 border-t border-[#dbeaf5]">
                        <span className="text-lg font-medium text-[#014f86]">
                          {tour.priceDisplay}
                        </span>
                        <span className="text-sm font-medium text-[#014f86] hover:text-white px-4 py-1.5 rounded-full border border-[#a9d6e5] hover:bg-[#014f86] hover:border-[#014f86] transition-all duration-300">
                          Захиалах
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          )}

          <div className="text-center mt-10">
            <Link
              href="/tours"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#014f86] tracking-[0.05em] border-b border-[#a9d6e5] hover:border-[#014f86] pb-1 transition-colors"
            >
              Бүх аяллыг харах
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Destinations Section - Same cards as Recommended but dark themed */}
      <section className="py-20 px-6 bg-gradient-to-b from-[#013a63] to-[#014f86]">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <span className="inline-block text-[10px] tracking-[0.2em] uppercase text-[#89c2d9] font-medium border-b border-[#2a6f97] pb-2">
              Онцлох
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium text-white mt-3 tracking-wide">
              ТҮГЭЭМЭЛ АЯЛАЛ
            </h2>
            <p className="text-sm font-medium text-[#89c2d9] mt-1">
              Монгол, Ази, Европын хамгийн үзэсгэлэнтэй газрууд
            </p>
          </div>

          {toursLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-[#2a6f97] overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-[#014f86]" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 bg-[#014f86] rounded" />
                    <div className="h-4 w-3/4 bg-[#014f86] rounded" />
                    <div className="h-3 w-1/2 bg-[#014f86] rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : popularDestinations.length === 0 && !toursError ? (
            <p className="text-center text-sm text-[#89c2d9] py-10">Одоогоор аялал бүртгэлгүй байна.</p>
          ) : (
          <div className="overflow-hidden" ref={emblaRefPopular}>
            <div className="flex -mx-3">
              {popularDestinations.map((dest) => (
                <Link
                  key={dest.id}
                  href={`/tours/${dest.id}`}
                  onClick={scrollToTop}
                  className="min-w-[85%] sm:min-w-[45%] lg:min-w-[30%] px-3 flex-shrink-0 group"
                >
                  <div className="rounded-2xl border border-[#2a6f97] overflow-hidden hover:border-[#468faf] hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all duration-300 hover:-translate-y-1 cursor-pointer bg-white/5 backdrop-blur-sm">
                    {/* Image block - Same as recommended but darker overlay */}
                    <div className="aspect-[4/3] bg-gradient-to-br from-[#e3f1fa] to-[#a9d6e5] relative overflow-hidden">
                      {dest.image && (
                        <div
                          className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                          style={{ backgroundImage: `url(${dest.image})` }}
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center text-[#2a6f97]/10 text-7xl font-light">
                        ✦
                      </div>
                      {/* Dark overlay for better text contrast */}
                      <div className="absolute inset-0 bg-black/20" />

                      {dest.tag && (
                        <span className={`absolute top-4 right-4 text-[10px] font-medium tracking-wide px-3 py-1 rounded-full ${dest.tag === "Premium"
                          ? "bg-amber-400 text-[#014f86]"
                          : "bg-white/20 backdrop-blur-sm text-white border border-white/20"
                          }`}>
                          {dest.tag}
                        </span>
                      )}
                      <span className="absolute bottom-3 left-3 text-[10px] font-medium text-white/90 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded">
                        {dest.days}
                      </span>
                    </div>

                    {/* Content - Same structure as recommended but dark themed */}
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-medium text-[#89c2d9] tracking-wider uppercase">
                          {dest.destination || dest.country}
                        </span>
                        <span className="w-4 h-px bg-[#2a6f97]" />
                      </div>

                      <h3 className="text-base font-medium text-white tracking-wide leading-tight group-hover:text-[#a9d6e5] transition-colors">
                        {dest.title}
                      </h3>

                      <div className="flex items-center gap-2 mt-3 text-xs text-[#89c2d9]">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{dest.date || "2026"}</span>
                      </div>

                      <div className="flex items-end justify-between mt-4 pt-4 border-t border-[#2a6f97]">
                        <span className="text-lg font-medium text-[#a9d6e5]">
                          {dest.price}
                        </span>
                        <span className="text-sm font-medium text-[#89c2d9] hover:text-white px-4 py-1.5 rounded-full border border-[#2a6f97] hover:bg-white/10 hover:border-[#468faf] transition-all duration-300">
                          Дэлгэрэнгүй
                        </span>
                      </div>
                    </div>
                  </div>
                 </Link>
               ))}
             </div>
           </div>
          )}

          <div className="text-center mt-10">
            <Link
              href="/tours"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#89c2d9] hover:text-white tracking-[0.05em] border-b border-[#2a6f97] hover:border-[#468faf] pb-1 transition-colors"
            >
              Бүх аяллыг харах
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block text-[10px] tracking-[0.2em] uppercase text-[#2a6f97] font-medium border-b border-[#a9d6e5] pb-2">
              Онцлог
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium text-[#014f86] mt-4 tracking-wide">
              БИДНИЙ ҮЙЛЧИЛГЭЭ
            </h2>
            <p className="text-sm font-medium text-[#2c7da0] mt-2 max-w-md mx-auto">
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
                className="group p-6 rounded-2xl border border-[#dbeaf5] hover:border-[#89c2d9] hover:shadow-[0_4px_24px_rgba(1,79,134,0.06)] transition-all duration-300 hover:-translate-y-1 bg-white"
              >
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="font-medium text-[#014f86] tracking-wide">
                  {item.title}
                </h3>
                <p className="text-sm font-medium text-[#2c7da0] mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-[#f2f8fc]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="w-12 h-px bg-[#014f86]/20" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#014f86]/20" />
            <div className="w-12 h-px bg-[#014f86]/20" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-medium text-[#014f86] tracking-wide">
            Монголын аяллыг эхлүүлэх үү?
          </h3>
          <p className="text-sm font-medium text-[#2c7da0] mt-2 max-w-md mx-auto">
            Бид таны хүссэн аяллыг төлөвлөж, мартагдашгүй туршлага бэлэглэе.
          </p>
          <Link
            href="/tours"
            onClick={scrollToTop}
            className="inline-block mt-8 rounded-full bg-[#014f86] px-10 py-3.5 text-sm font-medium text-white tracking-[0.05em] hover:bg-[#2a6f97] transition-all shadow-sm hover:shadow-md hover:scale-105"
          >
            Аяллаа төлөвлөх
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#dbeaf5] py-8 px-6 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#2c7da0] tracking-wide">
          <p>© 2026 Тулга Тур — curated travel experiences</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-[#014f86] transition-colors">
              Нууцлал
            </a>
            <a href="#" className="hover:text-[#014f86] transition-colors">
              Нөхцөл
            </a>
            <a href="#" className="hover:text-[#014f86] transition-colors">
              Холбоо барих
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}