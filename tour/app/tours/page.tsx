"use client";

import Header from "@/components/Header";
import Image from "next/image";
import { useState, useMemo } from "react";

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
    const [expandedCategories, setExpandedCategories] = useState<string[]>(["Бүгд"]);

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

    // Tour data - expanded with more choices
    const allTours = [
        {
            id: 1,
            destination: "Egypt",
            title: "ЕГИПЕТ УЛСЫН АЯЛАЛ",
            date: "2026.09.02 – 09.08",
            price: 6590000,
            priceDisplay: "6,590,000₮",
            days: 7,
            daysDisplay: "7 өдөр",
            tag: null,
            type: "Гадаад аялал",
            bgGradient: "from-[#f0e8d8] to-[#d4b896]",
            month: "Есдүгээр сар",
            country: "Египет",
        },
        {
            id: 2,
            destination: "China",
            title: "МАЛЧДЫН ТУРШЛАГА СУДЛАХ АЯЛАЛ",
            date: "2026.10.29 – 11.03",
            price: 990000,
            priceDisplay: "990,000₮",
            days: 6,
            daysDisplay: "6 өдөр",
            tag: "Захиалгат",
            type: "Дотоод аялал",
            bgGradient: "from-[#e8f0e8] to-[#b0d0b0]",
            month: "Аравдугаар сар",
            country: "Хятад",
        },
        {
            id: 3,
            destination: "China",
            title: "ЖИНИН - ДАТУН - ХӨХ ХОТЫН АЯЛАЛ",
            date: "2026.08.29 – 09.03",
            price: 990000,
            priceDisplay: "990,000₮",
            days: 6,
            daysDisplay: "6 өдөр",
            tag: null,
            type: "Дотоод аялал",
            bgGradient: "from-[#e8eaf0] to-[#b0bcd4]",
            month: "Наймдугаар сар",
            country: "Хятад",
        },
        {
            id: 4,
            destination: "Indonesia",
            title: "БАЛИ АРЛЫН АЯЛАЛ",
            date: "2026.09.07 – 09.15",
            price: 5590000,
            priceDisplay: "5,590,000₮",
            days: 9,
            daysDisplay: "9 өдөр",
            tag: "Premium",
            type: "Гадаад аялал",
            bgGradient: "from-[#e8f4f0] to-[#a8d4c4]",
            month: "Есдүгээр сар",
            country: "Индонез",
        },
        {
            id: 5,
            destination: "China",
            title: "НИСЛЭГТЭЙ АЯЛАЛ",
            date: "2026.09.02 – 09.08",
            price: 6590000,
            priceDisplay: "6,590,000₮",
            days: 7,
            daysDisplay: "7 өдөр",
            tag: "Medical Check-up",
            type: "Дотоод аялал",
            bgGradient: "from-[#f0ece8] to-[#d4c8b8]",
            month: "Есдүгээр сар",
            country: "Хятад",
        },
        {
            id: 6,
            destination: "China",
            title: "ЖИНИН - ОРДОС - ХӨХ ХОТЫН АЯЛАЛ",
            date: "2026.09.02 – 09.08",
            price: 6590000,
            priceDisplay: "6,590,000₮",
            days: 7,
            daysDisplay: "7 өдөр",
            tag: "Захиалгат",
            type: "Дотоод аялал",
            bgGradient: "from-[#e8ecf0] to-[#b0c4d4]",
            month: "Есдүгээр сар",
            country: "Хятад",
        },
        {
            id: 7,
            destination: "Japan",
            title: "ТОКИО ХОТЫН АЯЛАЛ",
            date: "2026.11.05 – 11.15",
            price: 8750000,
            priceDisplay: "8,750,000₮",
            days: 11,
            daysDisplay: "11 өдөр",
            tag: "Premium",
            type: "Гадаад аялал",
            bgGradient: "from-[#e8eaf0] to-[#c8d4e0]",
            month: "Арваннэгдүгээр сар",
            country: "Япон",
        },
        {
            id: 8,
            destination: "Mongolia",
            title: "ГОВЬ ЦӨЛИЙН АЯЛАЛ",
            date: "2026.07.15 – 07.22",
            price: 1850000,
            priceDisplay: "1,850,000₮",
            days: 8,
            daysDisplay: "8 өдөр",
            tag: null,
            type: "Дотоод аялал",
            bgGradient: "from-[#f0e8d8] to-[#d4c8b8]",
            month: "Долдугаар сар",
            country: "Монгол",
        },
        {
            id: 9,
            destination: "Thailand",
            title: "ПХУКЕТ АРЛЫН АЯЛАЛ",
            date: "2026.12.01 – 12.10",
            price: 7250000,
            priceDisplay: "7,250,000₮",
            days: 10,
            daysDisplay: "10 өдөр",
            tag: null,
            type: "Гадаад аялал",
            bgGradient: "from-[#e8f4e8] to-[#c8dcc8]",
            month: "Арванхоёрдугаар сар",
            country: "Тайланд",
        },
        {
            id: 10,
            destination: "South Korea",
            title: "СӨУЛИЙН СОЁЛЫН АЯЛАЛ",
            date: "2026.10.10 – 10.18",
            price: 4250000,
            priceDisplay: "4,250,000₮",
            days: 9,
            daysDisplay: "9 өдөр",
            tag: null,
            type: "Гадаад аялал",
            bgGradient: "from-[#f0ece8] to-[#d8d0c8]",
            month: "Аравдугаар сар",
            country: "Солонгос",
        },
        {
            id: 11,
            destination: "Mongolia",
            title: "ХӨВСГӨЛ НУУРЫН АЯЛАЛ",
            date: "2026.08.05 – 08.12",
            price: 2150000,
            priceDisplay: "2,150,000₮",
            days: 8,
            daysDisplay: "8 өдөр",
            tag: null,
            type: "Дотоод аялал",
            bgGradient: "from-[#e8f4f0] to-[#c8dcd4]",
            month: "Наймдугаар сар",
            country: "Монгол",
        },
        {
            id: 12,
            destination: "France",
            title: "ПАРИС ХОТЫН АЯЛАЛ",
            date: "2026.09.20 – 09.30",
            price: 9850000,
            priceDisplay: "9,850,000₮",
            days: 11,
            daysDisplay: "11 өдөр",
            tag: "Premium",
            type: "Гадаад аялал",
            bgGradient: "from-[#e8e8f0] to-[#c8c8dc]",
            month: "Есдүгээр сар",
            country: "Франц",
        },
        {
            id: 13,
            destination: "Mongolia",
            title: "МОРИН АЯЛАЛ - ТЭРЭЛЖ",
            date: "2026.08.15 – 08.16",
            price: 350000,
            priceDisplay: "350,000₮",
            days: 2,
            daysDisplay: "2 өдөр",
            tag: null,
            type: "Морин аялал",
            bgGradient: "from-[#e8f4e8] to-[#c8dcc8]",
            month: "Наймдугаар сар",
            country: "Монгол",
        },
        {
            id: 14,
            destination: "Mongolia",
            title: "МОТО АЯЛАЛ - ГОВЬ",
            date: "2026.07.20 – 07.25",
            price: 850000,
            priceDisplay: "850,000₮",
            days: 6,
            daysDisplay: "6 өдөр",
            tag: null,
            type: "Мото аялал",
            bgGradient: "from-[#f0e8d8] to-[#d4b896]",
            month: "Долдугаар сар",
            country: "Монгол",
        },
        {
            id: 15,
            destination: "Mongolia",
            title: "ХҮҮХДИЙН АЯЛАЛ - ХӨВСГӨЛ",
            date: "2026.08.10 – 08.14",
            price: 450000,
            priceDisplay: "450,000₮",
            days: 5,
            daysDisplay: "5 өдөр",
            tag: "Гэр бүл",
            type: "Хүүхдийн аялал",
            bgGradient: "from-[#e8f0f4] to-[#c8d4dc]",
            month: "Наймдугаар сар",
            country: "Монгол",
        },
    ];

    // Months for dropdown
    const months = [
        "Нэгдүгээр сар", "Хоёрдугаар сар", "Гуравдугаар сар",
        "Дөрөвдүгээр сар", "Тавдугаар сар", "Зургадугаар сар",
        "Долдугаар сар", "Наймдугаар сар", "Есдүгээр сар",
        "Аравдугаар сар", "Арваннэгдүгээр сар", "Арванхоёрдугаар сар",
    ];

    // Countries for dropdown
    const countries = [
        "Монгол", "Хятад", "Япон", "Солонгос",
        "Египет", "Индонез", "Тайланд", "Вьетнам",
        "Франц", "Итали", "Испани", "Турк",
    ];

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
        return allTours.filter((tour) => {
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

            // Duration filter
            const matchesDuration = tour.days <= duration;

            // Price filter
            const matchesPrice = tour.price <= price;

            return matchesSearch && matchesCategory && matchesMonth &&
                matchesCountry && matchesDuration && matchesPrice;
        });
    }, [searchQuery, activeCategory, activeSubCategory, activeNestedCategory, selectedMonth, selectedCountry, duration, price]);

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
                                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a9a8a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Хайх: Тэрэлж, Хөвсгөл, Япон..."
                                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 transition-all bg-[#f8faf8] font-normal"
                                />
                            </div>
                            <button className="px-5 py-2.5 bg-[#1a3a1a] text-white text-sm font-normal rounded-xl hover:bg-[#2a4a2a] transition-colors whitespace-nowrap tracking-wide">
                                Хайх
                            </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-[#5a6a5a] font-normal">
                            <span>Англиал</span>
                            <span className="text-[#c8d4c8]">|</span>
                            <span className="text-[#1a3a1a] font-medium">{getCategoryDisplay()}</span>
                            {searchQuery && (
                                <span className="ml-2 text-[#2a5a2a] bg-[#e8f0e8] px-2 py-0.5 rounded-full text-xs">
                                    {filteredTours.length} аялал
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Mobile Filter Toggle */}
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="lg:hidden w-full mb-4 flex items-center justify-between px-4 py-2.5 border border-[#e8eee8] rounded-xl bg-white hover:border-[#b8ccb8] transition-colors"
                    >
                        <span className="text-sm font-normal text-[#1a2e1a]">Ангилал</span>
                        <svg className={`w-5 h-5 text-[#2a5a2a] transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Filters Sidebar */}
                        <aside className={`lg:w-80 flex-shrink-0 ${isFilterOpen ? 'block' : 'hidden lg:block'}`}>
                            <div className="bg-white rounded-2xl border border-[#e8eee8] p-6 sticky top-24 shadow-sm">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-base font-medium text-[#1a2e1a] tracking-wide">Шүүлтүүр</h2>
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
                                        className="text-xs font-normal text-[#8a9a8a] hover:text-[#1a3a1a] transition-colors tracking-wide"
                                    >
                                        Цэвэрлэх
                                    </button>
                                </div>

                                {/* Category Menu - Exact structure as requested */}
                                <div className="space-y-1 mb-6">
                                    <h3 className="text-sm font-medium text-[#1a2e1a] mb-2 tracking-wide">Ангилал</h3>

                                    {categories.map((category) => {
                                        const isExpanded = expandedCategories.includes(category.name);
                                        const isActive = activeCategory === category.name;

                                        return (
                                            <div key={category.name} className="border-b border-[#f0f4f0] pb-2 last:border-0 last:pb-0">
                                                <button
                                                    onClick={() => {
                                                        toggleCategory(category.name);
                                                        setActiveCategory(category.name);
                                                        setActiveSubCategory("");
                                                        setActiveNestedCategory("");
                                                    }}
                                                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm font-normal tracking-wide flex items-center justify-between ${isActive && !activeSubCategory && !activeNestedCategory
                                                        ? 'bg-[#e8f0e8] text-[#1a3a1a] font-medium'
                                                        : 'text-[#4a5a4a] hover:bg-[#f5f8f5]'
                                                        }`}
                                                >
                                                    <span>{category.name}</span>
                                                    <span className={`text-[10px] text-[#8a9a8a] transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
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
                                                                        ? 'text-[#1a3a1a] font-medium bg-[#f0f5f0]'
                                                                        : 'text-[#5a6a5a] hover:bg-[#f5f8f5]'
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
                                                                                    ? 'text-[#1a3a1a] font-medium bg-[#f0f5f0]'
                                                                                    : 'text-[#6a7a6a] hover:bg-[#f5f8f5]'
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
                                    <h3 className="text-sm font-medium text-[#1a2e1a] mb-2 tracking-wide">Аялах сар</h3>
                                    <select
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(e.target.value)}
                                        className="w-full px-3 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 transition-all bg-white text-[#1a2e1a] appearance-none font-normal tracking-wide"
                                    >
                                        <option value="">Бүх сар</option>
                                        {months.map((month) => (
                                            <option key={month} value={month}>{month}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Travel Location - Dropdown */}
                                <div className="mb-4">
                                    <h3 className="text-sm font-medium text-[#1a2e1a] mb-2 tracking-wide">Аялах газар</h3>
                                    <select
                                        value={selectedCountry}
                                        onChange={(e) => setSelectedCountry(e.target.value)}
                                        className="w-full px-3 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 transition-all bg-white text-[#1a2e1a] appearance-none font-normal tracking-wide"
                                    >
                                        <option value="">Бүх улс</option>
                                        {countries.map((country) => (
                                            <option key={country} value={country}>{country}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Duration - Single Slider */}
                                <div className="mb-5 pt-4 border-t border-[#f0f4f0]">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-sm font-medium text-[#1a2e1a] tracking-wide">Ургэлжлэх хугацаа</h3>
                                        <span className="text-sm font-medium text-[#1a3a1a]">{duration} хоног хүртэл</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max="30"
                                        value={duration}
                                        onChange={(e) => setDuration(parseInt(e.target.value))}
                                        className="w-full h-2 bg-[#e8eee8] rounded-lg appearance-none cursor-pointer accent-[#1a3a1a]"
                                    />
                                    <div className="flex justify-between mt-1 text-xs text-[#8a9a8a] font-normal tracking-wide">
                                        <span>1 хоног</span>
                                        <span>30 хоног</span>
                                    </div>
                                </div>

                                {/* Price - Single Slider */}
                                <div className="mb-5 pt-4 border-t border-[#f0f4f0]">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-sm font-medium text-[#1a2e1a] tracking-wide">Үнэ</h3>
                                        <span className="text-sm font-medium text-[#1a3a1a]">{formatPrice(price)}₮ хүртэл</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="50000"
                                        max="20000000"
                                        step="10000"
                                        value={price}
                                        onChange={(e) => setPrice(parseInt(e.target.value))}
                                        className="w-full h-2 bg-[#e8eee8] rounded-lg appearance-none cursor-pointer accent-[#1a3a1a]"
                                    />
                                    <div className="flex justify-between mt-1 text-xs text-[#8a9a8a] font-normal tracking-wide">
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
                                    className="w-full mt-2 py-2.5 text-sm font-normal text-[#1a3a1a] border border-[#d4e0d4] rounded-xl hover:bg-[#f5f8f5] transition-colors tracking-wide"
                                >
                                    Шүүлтүүр цэвэрлэх
                                </button>
                            </div>
                        </aside>

                        {/* Tour Listings */}
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-5">
                                <p className="text-sm font-normal text-[#5a6a5a] tracking-wide">{filteredTours.length} аялал олдлоо</p>
                                <div className="flex items-center gap-2 text-sm text-[#4a5a4a] font-normal tracking-wide">
                                    <span>Эрэмбэлэх:</span>
                                    <select className="bg-transparent border-none focus:outline-none font-medium text-[#1a2e1a] text-sm">
                                        <option>Сүүлд нэмсэн</option>
                                        <option>Үнээр өсөх</option>
                                        <option>Үнээр буурах</option>
                                    </select>
                                </div>
                            </div>

                            {/* Tour Cards */}
                            <div className="space-y-4">
                                {filteredTours.map((tour) => (
                                    <div
                                        key={tour.id}
                                        className="group flex flex-col sm:flex-row rounded-2xl border border-[#e8eee8] overflow-hidden hover:border-[#b8ccb8] hover:shadow-[0_4px_16px_rgba(26,58,26,0.06)] transition-all duration-300"
                                    >
                                        {/* Image/Color block */}
                                        <div className={`sm:w-48 md:w-56 aspect-[4/3] sm:aspect-auto bg-gradient-to-br ${tour.bgGradient} relative overflow-hidden flex-shrink-0`}>
                                            <div className="absolute inset-0 flex items-center justify-center text-[#2a5a2a]/10 text-5xl font-light">
                                                ✦
                                            </div>
                                            {tour.tag && (
                                                <span className={`absolute top-3 right-3 text-[9px] font-medium tracking-wide px-2.5 py-1 rounded-full ${tour.tag === 'Premium'
                                                    ? 'bg-[#1a3a1a] text-white'
                                                    : tour.tag === 'Medical Check-up'
                                                        ? 'bg-[#2a5a2a] text-white'
                                                        : 'bg-white/80 text-[#2a5a2a]'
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
                                                    <span className="text-[10px] font-medium text-[#2a5a2a] tracking-wider uppercase">
                                                        {tour.destination}
                                                    </span>
                                                    <span className="w-4 h-px bg-[#d4e0d4]" />
                                                    <span className="text-[10px] text-[#8a9a8a] font-normal tracking-wide">{tour.daysDisplay}</span>
                                                </div>

                                                <h3 className="text-base font-medium text-[#1a2e1a] tracking-wide leading-tight">
                                                    {tour.title}
                                                </h3>

                                                <div className="flex items-center gap-2 mt-1.5 text-xs text-[#5a6a5a] font-normal tracking-wide">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <span>{tour.date}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#e8eee8]">
                                                <span className="text-lg font-medium text-[#1a3a1a] tracking-wide">{tour.priceDisplay}</span>
                                                <button className="text-sm font-normal text-[#1a3a1a] hover:text-white px-4 py-1.5 rounded-full border border-[#d4e0d4] hover:bg-[#1a3a1a] hover:border-[#1a3a1a] transition-all duration-300 tracking-wide">
                                                    Захиалах
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Load More */}
                            {filteredTours.length > 0 && (
                                <div className="text-center mt-8">
                                    <button className="inline-flex items-center gap-2 text-sm font-normal text-[#1a3a1a] tracking-[0.05em] border-b border-[#d4e0d4] hover:border-[#1a3a1a] pb-1 transition-colors">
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
                                    <h3 className="text-lg font-medium text-[#1a2e1a]">Аялал олдсонгүй</h3>
                                    <p className="text-sm text-[#5a6a5a] mt-1">Шүүлтүүрээ өөрчилж дахин хайх</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#e8eee8] py-8 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-normal text-[#5a6a5a] tracking-wide">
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