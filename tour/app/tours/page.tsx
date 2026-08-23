"use client";

import Header from "@/components/Header";
import Image from "next/image";
import Link from "next/link";
import { useState, useMemo, useEffect } from "react";
import { fetchTours } from "@/lib/db";
import type { Tour } from "@/lib/types";

export default function ToursPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedMonth, setSelectedMonth] = useState("");
    const [selectedCountry, setSelectedCountry] = useState("");
    const [duration, setDuration] = useState(30);
    const [price, setPrice] = useState(20000000);
    const [activeCategory, setActiveCategory] = useState("Бүгд");
    const [activeSubCategory, setActiveSubCategory] = useState("");
    const [activeNestedCategory, setActiveNestedCategory] = useState("");
    const [sortBy, setSortBy] = useState("recent");
    const [expandedCategories, setExpandedCategories] = useState<string[]>(["Бүгд"]);
    const [tours, setTours] = useState<Tour[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load tours from Supabase
    useEffect(() => {
        fetchTours()
            .then(setTours)
            .catch((err) => setError(err?.message ?? "Аяллууд ачаалахад алдаа гарлаа"))
            .finally(() => setLoading(false));
    }, []);

    // Category data - exact structure as requested
    const categories = [
        {
            name: "Бүгд",
            subcategories: [
                { name: "Гадаад аялал" },
                {
                    name: "Дотоод аялал",
                    nested: ["Үнэгүй аялал", "Морин аялал", "Мото аялал", "Хүүхдийн аялал"]
                },
            ],
        },
        {
            name: "Өдрийн аялал",
            subcategories: [
                { name: "Морин аялал" },
                { name: "Хүүхдийн аялал" },
            ],
        },
    ];

    // Months for dropdown
    const months = [
        "Нэгдүгээр сар", "Хоёрдугаар сар", "Гуравдугаар сар",
        "Дөрөвдүгээр сар", "Тавдугаар сар", "Зургадугаар сар",
        "Долдугаар сар", "Наймдугаар сар", "Есдүгээр сар",
        "Аравдугаар сар", "Арваннэгдүгээр сар", "Арванхоёрдугаар сар",
    ];

    // Get unique countries from tours data
    const countries = useMemo(() => {
        const countrySet = new Set(tours.map(tour => tour.country));
        return Array.from(countrySet).sort();
    }, [tours]);

    // Get unique months from tours data
    const availableMonths = useMemo(() => {
        const monthSet = new Set(tours.map(tour => tour.month));
        return Array.from(monthSet).sort();
    }, [tours]);

    // Toggle category expansion
    const toggleCategory = (categoryName: string) => {
        setExpandedCategories(prev =>
            prev.includes(categoryName)
                ? prev.filter(name => name !== categoryName)
                : [...prev, categoryName]
        );
    };

    // Filter tours based on all criteria
    const filteredTours = useMemo(() => {
        return tours.filter((tour) => {
            // Search filter
            const matchesSearch = tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tour.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tour.country.toLowerCase().includes(searchQuery.toLowerCase());

            // Category filter - exact structure matching
            let matchesCategory = true;

            if (activeCategory === "Бүгд") {
                if (activeSubCategory === "Гадаад аялал") {
                    matchesCategory = tour.type === "Гадаад аялал";
                } else if (activeSubCategory === "Дотоод аялал") {
                    if (activeNestedCategory) {
                        matchesCategory = tour.type === activeNestedCategory;
                    } else {
                        matchesCategory = tour.type === "Дотоод аялал" ||
                            tour.type === "Морин аялал" ||
                            tour.type === "Мото аялал" ||
                            tour.type === "Хүүхдийн аялал" ||
                            tour.type === "Үнэгүй аялал";
                    }
                } else {
                    matchesCategory = true;
                }
            } else if (activeCategory === "Өдрийн аялал") {
                if (activeSubCategory) {
                    matchesCategory = tour.type === activeSubCategory;
                } else {
                    matchesCategory = tour.type === "Морин аялал" || tour.type === "Хүүхдийн аялал";
                }
            } else {
                matchesCategory = true;
            }

            // Month filter
            const matchesMonth = selectedMonth ? tour.month === selectedMonth : true;

            // Country filter
            const matchesCountry = selectedCountry ? tour.country === selectedCountry : true;

            // Duration filter (using days from data)
            const matchesDuration = tour.days <= duration;

            // Price filter
            const matchesPrice = tour.price <= price;

            return matchesSearch && matchesCategory && matchesMonth &&
                matchesCountry && matchesDuration && matchesPrice;
        });
    }, [tours, searchQuery, activeCategory, activeSubCategory, activeNestedCategory, selectedMonth, selectedCountry, duration, price]);

    // Sort tours based on selected order
    const sortedTours = useMemo(() => {
        const result = [...filteredTours];
        if (sortBy === "price-asc") {
            result.sort((a, b) => a.price - b.price);
        } else if (sortBy === "price-desc") {
            result.sort((a, b) => b.price - a.price);
        } else {
            // "Сүүлд нэмсэн" — newest first by id
            result.sort((a, b) => b.id - a.id);
        }
        return result;
    }, [filteredTours, sortBy]);

    // Format price for display
    const formatPrice = (value: number) => {
        return value.toLocaleString();
    };

    // Get current category display name
    const getCategoryDisplay = () => {
        if (activeNestedCategory) return activeNestedCategory;
        if (activeSubCategory) return activeSubCategory;
        return activeCategory;
    };

    // Smooth scroll to top function
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-white font-sans antialiased">
            {/* Fixed Header */}
            <Header currentPage="tours" />

            {/* Main Content */}
            <main className="pt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Search Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="flex-1 relative">
                                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2a6f97]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Хайх: Тэрэлж, Хөвсгөл, Япон..."
                                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 transition-all bg-[#f2f8fc] font-normal"
                                />
                            </div>
                            <button className="px-5 py-2.5 bg-[#014f86] text-white text-sm font-normal rounded-xl hover:bg-[#2a6f97] transition-colors whitespace-nowrap tracking-wide">
                                Хайх
                            </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-[#2c7da0] font-normal">
                            <span>Англиал</span>
                            <span className="text-[#2a6f97]">|</span>
                            <span className="text-[#014f86] font-medium">{getCategoryDisplay()}</span>
                            {searchQuery && (
                                <span className="ml-2 text-[#2a6f97] bg-[#e3f1fa] px-2 py-0.5 rounded-full text-xs">
                                    {filteredTours.length} аялал
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Mobile Filter Toggle */}
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="lg:hidden w-full mb-4 flex items-center justify-between px-4 py-2.5 border border-[#dbeaf5] rounded-xl bg-white hover:border-[#89c2d9] transition-colors"
                    >
                        <span className="text-sm font-normal text-[#014f86]">Ангилал</span>
                        <svg className={`w-5 h-5 text-[#2a6f97] transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Filters Sidebar */}
                        <aside className={`lg:w-80 flex-shrink-0 ${isFilterOpen ? 'block' : 'hidden lg:block'}`}>
                            <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 sticky top-24 shadow-sm">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-base font-medium text-[#014f86] tracking-wide">Шүүлтүүр</h2>
                                    <button
                                        onClick={() => {
                                            setSelectedMonth("");
                                            setSelectedCountry("");
                                            setDuration(30);
                                            setPrice(20000000);
                                            setSearchQuery("");
                                            setActiveCategory("Бүгд");
                                            setActiveSubCategory("");
                                            setActiveNestedCategory("");
                                            setExpandedCategories(["Бүгд"]);
                                        }}
                                        className="text-xs font-normal text-[#2a6f97] hover:text-[#014f86] transition-colors tracking-wide"
                                    >
                                        Цэвэрлэх
                                    </button>
                                </div>

                                {/* Category Menu - Exact structure as requested */}
                                <div className="space-y-1 mb-6">
                                    <h3 className="text-sm font-medium text-[#014f86] mb-2 tracking-wide">Ангилал</h3>

                                    {categories.map((category) => {
                                        const isExpanded = expandedCategories.includes(category.name);
                                        const isActive = activeCategory === category.name;

                                        return (
                                            <div key={category.name} className="border-b border-[#f2f8fc] pb-2 last:border-0 last:pb-0">
                                                <button
                                                    onClick={() => {
                                                        toggleCategory(category.name);
                                                        setActiveCategory(category.name);
                                                        setActiveSubCategory("");
                                                        setActiveNestedCategory("");
                                                    }}
                                                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm font-normal tracking-wide flex items-center justify-between ${isActive && !activeSubCategory && !activeNestedCategory
                                                        ? 'bg-[#e3f1fa] text-[#014f86] font-medium'
                                                        : 'text-[#2c7da0] hover:bg-[#f2f8fc]'
                                                        }`}
                                                >
                                                    <span>{category.name}</span>
                                                    <span className={`text-[10px] text-[#2a6f97] transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                                                        ▾
                                                    </span>
                                                </button>

                                                {isExpanded && (
                                                    <div className="ml-4 mt-1 space-y-1">
                                                        {category.subcategories.map((sub) => (
                                                            <div key={sub.name}>
                                                                <button
                                                                    onClick={() => {
                                                                        setActiveCategory(category.name);
                                                                        setActiveSubCategory(sub.name);
                                                                        setActiveNestedCategory("");
                                                                    }}
                                                                    className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors text-sm font-normal tracking-wide ${activeSubCategory === sub.name && !activeNestedCategory
                                                                        ? 'text-[#014f86] font-medium bg-[#f2f8fc]'
                                                                        : 'text-[#2c7da0] hover:bg-[#f2f8fc]'
                                                                        }`}
                                                                >
                                                                    {sub.name}
                                                                </button>

                                                                {/* Nested categories for Дотоод аялал */}
                                                                {sub.nested && activeSubCategory === sub.name && (
                                                                    <div className="ml-4 mt-1 space-y-1">
                                                                        {sub.nested.map((nested) => (
                                                                            <button
                                                                                key={nested}
                                                                                onClick={() => {
                                                                                    setActiveCategory(category.name);
                                                                                    setActiveSubCategory(sub.name);
                                                                                    setActiveNestedCategory(nested);
                                                                                }}
                                                                                className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors text-sm font-normal tracking-wide ${activeNestedCategory === nested
                                                                                    ? 'text-[#014f86] font-medium bg-[#f2f8fc]'
                                                                                    : 'text-[#2a6f97] hover:bg-[#f2f8fc]'
                                                                                    }`}
                                                                            >
                                                                                {nested}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Travel Month - Dropdown */}
                                <div className="mb-4">
                                    <h3 className="text-sm font-medium text-[#014f86] mb-2 tracking-wide">Аялах сар</h3>
                                    <select
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                        className="w-full px-3 py-2.5 text-sm border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 transition-all bg-white text-[#014f86] appearance-none font-normal tracking-wide"
                                    >
                                        <option value="">Бүх сар</option>
                                        {months.map((month) => (
                                            <option key={month} value={month}>{month}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Travel Location - Dropdown */}
                                <div className="mb-4">
                                    <h3 className="text-sm font-medium text-[#014f86] mb-2 tracking-wide">Аялах газар</h3>
                                    <select
                                        value={selectedCountry}
                                        onChange={(e) => setSelectedCountry(e.target.value)}
                                        className="w-full px-3 py-2.5 text-sm border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 transition-all bg-white text-[#014f86] appearance-none font-normal tracking-wide"
                                    >
                                        <option value="">Бүх улс</option>
                                        {countries.map((country) => (
                                            <option key={country} value={country}>{country}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Duration - Single Slider */}
                                <div className="mb-5 pt-4 border-t border-[#f2f8fc]">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-sm font-medium text-[#014f86] tracking-wide">Ургэлжлэх хугацаа</h3>
                                        <span className="text-sm font-medium text-[#014f86]">{duration} хоног хүртэл</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max="30"
                                        value={duration}
                                        onChange={(e) => setDuration(parseInt(e.target.value))}
                                        className="w-full h-2 bg-[#dbeaf5] rounded-lg appearance-none cursor-pointer accent-[#014f86]"
                                    />
                                    <div className="flex justify-between mt-1 text-xs text-[#2a6f97] font-normal tracking-wide">
                                        <span>1 хоног</span>
                                        <span>30 хоног</span>
                                    </div>
                                </div>

                                {/* Price - Single Slider */}
                                <div className="mb-5 pt-4 border-t border-[#f2f8fc]">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-sm font-medium text-[#014f86] tracking-wide">Үнэ</h3>
                                        <span className="text-sm font-medium text-[#014f86]">{formatPrice(price)}₮ хүртэл</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="50000"
                                        max="20000000"
                                        step="10000"
                                        value={price}
                                        onChange={(e) => setPrice(parseInt(e.target.value))}
                                        className="w-full h-2 bg-[#dbeaf5] rounded-lg appearance-none cursor-pointer accent-[#014f86]"
                                    />
                                    <div className="flex justify-between mt-1 text-xs text-[#2a6f97] font-normal tracking-wide">
                                        <span>50,000₮</span>
                                        <span>20,000,000₮</span>
                                    </div>
                                </div>

                                {/* Clear Filters Button */}
                                <button
                                    onClick={() => {
                                        setSelectedMonth("");
                                        setSelectedCountry("");
                                        setDuration(30);
                                        setPrice(20000000);
                                        setSearchQuery("");
                                        setActiveCategory("Бүгд");
                                        setActiveSubCategory("");
                                        setActiveNestedCategory("");
                                        setExpandedCategories(["Бүгд"]);
                                    }}
                                    className="w-full mt-2 py-2.5 text-sm font-normal text-[#014f86] border border-[#a9d6e5] rounded-xl hover:bg-[#f2f8fc] transition-colors tracking-wide"
                                >
                                    Шүүлтүүр цэвэрлэх
                                </button>
                            </div>
                        </aside>

                        {/* Tour Listings */}
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-5">
                                <p className="text-sm font-normal text-[#2c7da0] tracking-wide">{filteredTours.length} аялал олдлоо</p>
                                <div className="flex items-center gap-2 text-sm text-[#2c7da0] font-normal tracking-wide">
                                    <span>Эрэмбэлэх:</span>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="bg-transparent border-none focus:outline-none font-medium text-[#014f86] text-sm cursor-pointer"
                                    >
                                        <option value="recent">Сүүлд нэмсэн</option>
                                        <option value="price-asc">Үнээр өсөх</option>
                                        <option value="price-desc">Үнээр буурах</option>
                                    </select>
                                </div>
                            </div>

                            {/* Tour Cards */}
                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 mb-4">
                                    {error}
                                </div>
                            )}
                            {loading ? (
                                <div className="space-y-4">
                                    {Array.from({ length: 3 }).map((_, i) => (
                                        <div key={i} className="flex flex-col sm:flex-row rounded-2xl border border-[#dbeaf5] overflow-hidden animate-pulse">
                                            <div className="sm:w-48 md:w-56 aspect-[4/3] sm:aspect-auto bg-[#e3f1fa] flex-shrink-0" />
                                            <div className="flex-1 p-5 space-y-3">
                                                <div className="h-3 w-20 bg-[#e3f1fa] rounded" />
                                                <div className="h-4 w-2/3 bg-[#e3f1fa] rounded" />
                                                <div className="h-3 w-1/3 bg-[#e3f1fa] rounded" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                            <>
                            <div className="space-y-4">
                                {sortedTours.map((tour) => (
                                    <Link
                                        key={tour.id}
                                        href={`/tours/${tour.id}`}
                                        onClick={scrollToTop}
                                        className="group flex flex-col sm:flex-row rounded-2xl border border-[#dbeaf5] overflow-hidden hover:border-[#89c2d9] hover:shadow-[0_4px_16px_rgba(1,79,134,0.06)] transition-all duration-300 cursor-pointer"
                                    >
                                        {/* Image block */}
                                        <div className="sm:w-48 md:w-56 aspect-[4/3] sm:aspect-auto bg-gradient-to-br from-[#e3f1fa] to-[#a9d6e5] relative overflow-hidden flex-shrink-0">
                                            {tour.images[0] && (
                                                <div
                                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                                                    style={{ backgroundImage: `url(${tour.images[0]})` }}
                                                />
                                            )}
                                            <div className="absolute inset-0 flex items-center justify-center text-[#2a6f97]/10 text-5xl font-light">
                                                ✦
                                            </div>
                                            {tour.tag && (
                                                <span className={`absolute top-3 right-3 text-[9px] font-medium tracking-wide px-2.5 py-1 rounded-full ${tour.tag === 'Premium'
                                                    ? 'bg-[#014f86] text-white'
                                                    : tour.tag === 'Medical Check-up'
                                                        ? 'bg-[#2a6f97] text-white'
                                                        : 'bg-white/80 text-[#2a6f97]'
                                                    }`}>
                                                    {tour.tag}
                                                </span>
                                            )}
                                            {tour.type && (
                                                <span className="absolute bottom-3 left-3 text-[9px] font-normal text-white/70 bg-black/20 backdrop-blur-sm px-2 py-0.5 rounded tracking-wide">
                                                    {tour.type}
                                                </span>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-[10px] font-medium text-[#2a6f97] tracking-wider uppercase">
                                                        {tour.destination}
                                                    </span>
                                                    <span className="w-4 h-px bg-[#a9d6e5]" />
                                                    <span className="text-[10px] text-[#2a6f97] font-normal tracking-wide">{tour.daysDisplay}</span>
                                                </div>

                                                <h3 className="text-base font-medium text-[#014f86] tracking-wide leading-tight group-hover:text-[#2a6f97] transition-colors">
                                                    {tour.title}
                                                </h3>

                                                <div className="flex items-center gap-2 mt-1.5 text-xs text-[#2c7da0] font-normal tracking-wide">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <span>{tour.date}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#dbeaf5]">
                                                <span className="text-lg font-medium text-[#014f86] tracking-wide">{tour.priceDisplay}</span>
                                                <span className="text-sm font-normal text-[#014f86] hover:text-white px-4 py-1.5 rounded-full border border-[#a9d6e5] hover:bg-[#014f86] hover:border-[#014f86] transition-all duration-300 tracking-wide group-hover:bg-[#014f86] group-hover:text-white group-hover:border-[#014f86]">
                                                    Дэлгэрэнгүй
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Load More */}
                            {filteredTours.length > 0 && (
                                <div className="text-center mt-8">
                                    <button className="inline-flex items-center gap-2 text-sm font-normal text-[#014f86] tracking-[0.05em] border-b border-[#a9d6e5] hover:border-[#014f86] pb-1 transition-colors">
                                        Цааш үзэх
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                        </svg>
                                    </button>
                                </div>
                            )}

                            {/* No results message */}
                            {filteredTours.length === 0 && (
                                <div className="text-center py-12">
                                    <div className="text-5xl mb-4">🔍</div>
                                    <h3 className="text-lg font-medium text-[#014f86]">Аялал олдсонгүй</h3>
                                    <p className="text-sm text-[#2c7da0] mt-1">Шүүлтүүрээ өөрчилж дахин хайх</p>
                                </div>
                            )}
                            </>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#dbeaf5] py-8 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-normal text-[#2c7da0] tracking-wide">
                    <p>© 2026 Тулга Тоур — curated travel experiences</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="hover:text-[#014f86] transition-colors">Нууцлал</a>
                        <a href="#" className="hover:text-[#014f86] transition-colors">Нөхцөл</a>
                        <a href="#" className="hover:text-[#014f86] transition-colors">Холбоо барих</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}