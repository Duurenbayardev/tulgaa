// app/tours/[id]/page.tsx
"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import Header from "@/components/Header";
import { allTours } from "../../data/tours";

export default function TourDetailPage() {
    const params = useParams();
    const tourId = parseInt(params.id as string);
    const tour = allTours.find(t => t.id === tourId);

    const [selectedTab, setSelectedTab] = useState("tanishuulga");
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: true,
        align: "center",
    });
    const [currentSlide, setCurrentSlide] = useState(0);

    // If tour not found, show 404
    if (!tour) {
        notFound();
    }

    // Auto-scroll for carousel
    useEffect(() => {
        if (!emblaApi) return;
        const interval = setInterval(() => {
            if (emblaApi.canScrollNext()) {
                emblaApi.scrollNext();
            } else {
                emblaApi.scrollTo(0);
            }
        }, 4000);
        return () => clearInterval(interval);
    }, [emblaApi]);

    // Update current slide on change
    useEffect(() => {
        if (!emblaApi) return;
        emblaApi.on("select", () => {
            setCurrentSlide(emblaApi.selectedScrollSnap());
        });
    }, [emblaApi]);

    const tabs = [
        { id: "tanishuulga", label: "Танилцуулга" },
        { id: "nemelt", label: "Нэмэлт мэдээлэл" },
        { id: "hotelever", label: "Хөтөлбөр" },
        { id: "bagtsan", label: "Багтсан зүйлс" },
        { id: "zurag", label: "Зураг" },
        { id: "unelgee", label: "Үнэлгээ" }
    ];

    return (
        <div className="min-h-screen bg-[#f5f8f5] font-sans antialiased">
            <Header currentPage="tours" />

            <main className="pt-20">
                {/* Progress Bar - 4 Steps */}
                <div className="bg-white border-b border-[#e8eee8] px-4 sm:px-6 lg:px-8 py-4">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-center justify-between max-w-2xl mx-auto">
                            {["Аялал сонгох", "Захиалах", "Баталгаажуулалт", "Төлбөр төлөх"].map((step, index) => (
                                <div key={index} className="flex items-center gap-2 sm:gap-4 flex-1">
                                    <div className="flex flex-col items-center flex-1">
                                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-all duration-300 ${index === 0
                                            ? 'bg-[#1a3a1a] text-white ring-4 ring-[#1a3a1a]/20'
                                            : 'bg-[#e8eee8] text-[#8a9a8a]'
                                            }`}>
                                            {index + 1}
                                        </div>
                                        <span className={`text-[9px] sm:text-xs font-medium mt-1.5 text-center tracking-wide ${index === 0 ? 'text-[#1a3a1a]' : 'text-[#8a9a8a]'
                                            }`}>
                                            {step}
                                        </span>
                                    </div>
                                    {index < 3 && (
                                        <div className={`h-0.5 flex-1 mx-1 sm:mx-2 ${index === 0 ? 'bg-[#1a3a1a]' : 'bg-[#e8eee8]'
                                            }`} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Image Carousel */}
                <div className="relative overflow-hidden" ref={emblaRef}>
                    <div className="flex">
                        {tour.images.map((img, index) => (
                            <div key={index} className="min-w-full h-[40vh] sm:h-[50vh] md:h-[60vh] relative flex-shrink-0">
                                <Image
                                    src={img}
                                    alt={`${tour.title} - ${index + 1}`}
                                    fill
                                    className="object-cover"
                                    priority={index === 0}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0f2a0f]/60 via-transparent to-transparent" />
                            </div>
                        ))}
                    </div>

                    {/* Carousel Dots */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                        {tour.images.map((_, index) => (
                            <button
                                key={index}
                                className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'bg-white w-6' : 'bg-white/40 hover:bg-white/70'
                                    }`}
                                onClick={() => emblaApi?.scrollTo(index)}
                            />
                        ))}
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Left Column - Tour Info */}
                        <div className="flex-1">
                            {/* Title & Meta */}
                            <div className="bg-white rounded-2xl border border-[#e0ece0] p-6 mb-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-[10px] font-medium text-[#2a5a2a] tracking-wider uppercase bg-[#e8f0e8] px-3 py-1 rounded-full">
                                                {tour.destination}
                                            </span>
                                            <span className="text-[10px] text-[#8a9a8a]">•</span>
                                            <span className="text-[10px] text-[#5a6a5a]">{tour.daysDisplay}</span>
                                        </div>
                                        <h1 className="text-2xl sm:text-3xl font-medium text-[#1a2e1a] tracking-wide">
                                            {tour.title}
                                        </h1>
                                        <p className="text-sm text-[#5a6a5a] mt-2 flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            {tour.location}
                                        </p>
                                        <div className="flex items-center gap-4 mt-3">
                                            <div className="flex items-center gap-1 text-sm text-[#5a6a5a]">
                                                <span className="text-[#f59e0b]">★★★★★</span>
                                                <span className="ml-1 font-medium text-[#1a2e1a]">{tour.rating}</span>
                                                <span className="text-[#8a9a8a]">({tour.reviews} үнэлгээ)</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        <button className="p-2.5 rounded-full border border-[#e0ece0] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors">
                                            <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.368-2.684 3 3 0 00-5.368 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                            </svg>
                                        </button>
                                        <button className="p-2.5 rounded-full border border-[#e0ece0] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors">
                                            <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="bg-white rounded-2xl border border-[#e0ece0] overflow-hidden mb-6">
                                <div className="flex overflow-x-auto border-b border-[#e8eee8]">
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setSelectedTab(tab.id)}
                                            className={`px-4 sm:px-6 py-3.5 text-xs sm:text-sm font-medium whitespace-nowrap tracking-wide transition-colors duration-200 border-b-2 ${selectedTab === tab.id
                                                ? 'border-[#1a3a1a] text-[#1a3a1a]'
                                                : 'border-transparent text-[#5a6a5a] hover:text-[#1a3a1a]'
                                                }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Tab Content */}
                                <div className="p-6">
                                    {selectedTab === "tanishuulga" && (
                                        <div>
                                            <h3 className="text-lg font-medium text-[#1a2e1a] mb-3">Аяллын тухай</h3>
                                            <p className="text-sm text-[#5a6a5a] leading-relaxed">{tour.description}</p>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                                                <div className="bg-[#f5f8f5] rounded-xl p-3 text-center">
                                                    <p className="text-2xl font-medium text-[#1a3a1a]">{tour.days}</p>
                                                    <p className="text-[10px] text-[#5a6a5a] uppercase tracking-wider">Өдөр</p>
                                                </div>
                                                <div className="bg-[#f5f8f5] rounded-xl p-3 text-center">
                                                    <p className="text-2xl font-medium text-[#1a3a1a]">{tour.nights}</p>
                                                    <p className="text-[10px] text-[#5a6a5a] uppercase tracking-wider">Шөнө</p>
                                                </div>
                                                <div className="bg-[#f5f8f5] rounded-xl p-3 text-center">
                                                    <p className="text-2xl font-medium text-[#1a3a1a]">{tour.included.length}</p>
                                                    <p className="text-[10px] text-[#5a6a5a] uppercase tracking-wider">Үйлчилгээ</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    {selectedTab === "nemelt" && (
                                        <div>
                                            <h3 className="text-lg font-medium text-[#1a2e1a] mb-3">Нэмэлт мэдээлэл</h3>
                                            <ul className="space-y-3 text-sm text-[#5a6a5a]">
                                                {tour.additionalInfo.map((info, idx) => (
                                                    <li key={idx} className="flex items-start gap-3">
                                                        <span className="text-[#1a3a1a] font-medium">✓</span>
                                                        <span>{info}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {selectedTab === "hotelever" && (
                                        <div className="space-y-6">
                                            <h3 className="text-lg font-medium text-[#1a2e1a]">Аяллын хөтөлбөр</h3>
                                            {tour.itinerary.map((day, idx) => (
                                                <div key={idx} className="border-l-2 border-[#d4e0d4] pl-4">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <span className="text-xs font-medium text-[#2a5a2a] tracking-wider">{day.day}</span>
                                                        <span className="text-sm font-medium text-[#1a2e1a]">{day.title}</span>
                                                    </div>
                                                    {day.items.length > 0 ? (
                                                        <div className="space-y-2 ml-1">
                                                            {day.items.map((item, itemIdx) => (
                                                                <div key={itemIdx} className="text-sm text-[#5a6a5a]">
                                                                    <p className="font-medium text-[#1a2e1a]">{item.time}</p>
                                                                    {item.desc && <p className="mt-0.5">{item.desc}</p>}
                                                                    {item.detail && <p className="mt-1 text-xs text-[#6a7a6a]">{item.detail}</p>}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-sm text-[#5a6a5a] italic">Дэлгэрэнгүй мэдээлэл байхгүй</p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {selectedTab === "bagtsan" && (
                                        <div>
                                            <h3 className="text-lg font-medium text-[#1a2e1a] mb-3">Багтсан зүйлс</h3>
                                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#5a6a5a]">
                                                {tour.included.map((item, idx) => (
                                                    <li key={idx} className="flex items-center gap-2">✓ {item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {selectedTab === "zurag" && (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                            {tour.images.map((img, idx) => (
                                                <div key={idx} className="aspect-square rounded-xl overflow-hidden bg-[#e8eee8] relative">
                                                    <Image src={img} alt={`Gallery ${idx + 1}`} fill className="object-cover" />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {selectedTab === "unelgee" && (
                                        <div>
                                            <h3 className="text-lg font-medium text-[#1a2e1a] mb-3">Үнэлгээ</h3>
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="text-4xl font-medium text-[#1a2e1a]">{tour.rating}</div>
                                                <div>
                                                    <div className="text-[#f59e0b]">★★★★★</div>
                                                    <span className="text-sm text-[#5a6a5a]">{tour.reviews} үнэлгээ</span>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span>5 ★</span>
                                                    <div className="flex-1 h-2 bg-[#e8eee8] rounded-full overflow-hidden">
                                                        <div className="h-full bg-[#1a3a1a] rounded-full" style={{ width: '85%' }} />
                                                    </div>
                                                    <span className="text-[#5a6a5a]">85%</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span>4 ★</span>
                                                    <div className="flex-1 h-2 bg-[#e8eee8] rounded-full overflow-hidden">
                                                        <div className="h-full bg-[#1a3a1a] rounded-full" style={{ width: '10%' }} />
                                                    </div>
                                                    <span className="text-[#5a6a5a]">10%</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span>3 ★</span>
                                                    <div className="flex-1 h-2 bg-[#e8eee8] rounded-full overflow-hidden">
                                                        <div className="h-full bg-[#1a3a1a] rounded-full" style={{ width: '3%' }} />
                                                    </div>
                                                    <span className="text-[#5a6a5a]">3%</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Booking Card */}
                        <div className="lg:w-96 flex-shrink-0">
                            <div className="bg-white rounded-2xl border border-[#e0ece0] p-6 sticky top-24 shadow-sm">
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-3xl font-bold text-[#1a3a1a]">{tour.priceDisplay}</span>
                                    <span className="text-sm text-[#8a9a8a]">/ хүн</span>
                                </div>
                                <p className="text-xs text-[#5a6a5a] mb-4">Нэмэлт зардалгүй, бүрэн багц</p>

                                <div className="space-y-3 mb-5">
                                    <div className="flex items-center gap-3 text-sm text-[#5a6a5a]">
                                        <svg className="w-4 h-4 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span>{tour.date}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-[#5a6a5a]">
                                        <svg className="w-4 h-4 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>{tour.daysDisplay}, {tour.nights} шөнө</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-[#5a6a5a]">
                                        <svg className="w-4 h-4 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span>{tour.location}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 mb-5 p-3 bg-[#f5f8f5] rounded-xl">
                                    <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    <span className="text-sm text-[#5a6a5a]">Үнэ тогтвортой, нэмэлт хураамжгүй</span>
                                </div>

                                <a
                                    href="/checkout"
                                    className="block w-full text-center px-6 py-3.5 bg-[#1a3a1a] text-white text-sm font-medium rounded-xl hover:bg-[#2a4a2a] transition-all shadow-sm hover:shadow-md hover:scale-[1.02] tracking-wide"
                                >
                                    Захиалах
                                </a>
                                <p className="text-center text-[10px] text-[#8a9a8a] mt-2">Хүсэлт илгээхэд ямар нэгэн төлбөр гарахгүй</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#e0ece0] py-8 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#5a6a5a] tracking-wide">
                    <p>© 2026 Монгол Аялал — curated travel experiences</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="hover:text-[#1a4a1a] transition-colors">Нууцлал</a>
                        <a href="#" className="hover:text-[#1a4a1a] transition-colors">Нөхцөл</a>
                        <a href="#" className="hover:text-[#1a4a1a] transition-colors">Холбоо барих</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}